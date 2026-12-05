const {chromium}=require(process.env.PW||'playwright'),assert=require('node:assert/strict');
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROME||undefined,args:['--no-sandbox']});
 try{
  for(const [width,height,touch] of [[1280,860,false],[393,852,true]]){
   const p=await b.newPage({viewport:{width,height},hasTouch:touch,isMobile:touch});p.setDefaultTimeout(8500);
   // Isolate the editor contract: the detector knows two centers in a possibly incomplete group.
   await p.route('**/photo-table-vision.js?*',async route=>{
    const response=await route.fetch(),body=await response.text();
    await route.fulfill({response,body:body.replace(/\bexport\s+function\s+detectTableBalls\s*\(/,'function realDetectTableBalls(')+`
      export function detectTableBalls(){return {confidence:'high',striker:'cue',
        balls:[{id:'cue',x:.7,y:.72,color:'yellow'},{id:'ball1',x:.767,y:.72,color:'white'},{id:'ball2',x:2.5,y:.74,color:'white'}],
        clusters:[{x:.7665,y:.72,radius:.19,count:2,uncertain:true}]};}`});
   });
   const errors=[];p.on('pageerror',e=>errors.push(e.message));
   await p.goto(process.env.APP||'http://127.0.0.1:8080/');
   const png=await p.evaluate(()=>{
    const c=document.createElement('canvas');c.width=960;c.height=510;const x=c.getContext('2d');
    x.fillStyle='#39291e';x.fillRect(0,0,960,510);x.fillStyle='#1b8c58';x.fillRect(80,55,800,400);
    for(const [a,b,s] of [[240,220,'#ecc62b'],[255,220,'#f7ebc7'],[270,220,'#f7ebc7'],[651,224,'#faf1d4']]){x.beginPath();x.arc(a,b,7.6,0,Math.PI*2);x.fillStyle=s;x.fill();}
    return c.toDataURL('image/png').split(',')[1];
   });
   await p.locator('#onbTablePhotoFile').setInputFiles({name:'Скопление.png',mimeType:'image/png',buffer:Buffer.from(png,'base64')});
   const canvas=p.locator('#onbPhotoCanvas'),action=p.locator('#onbPhotoUse');
   const zone=p.locator('#onbPhotoClusterButtons button').first();
   await zone.waitFor();assert.match(await zone.textContent(),/отмечено 2/);
   assert(!(await action.isEnabled()));await p.keyboard.press('Enter');assert(await canvas.isVisible());
   const before=await canvas.evaluate(el=>el.toDataURL());
   await zone.click();assert.equal(await zone.getAttribute('aria-pressed'),'true');
   assert.notEqual(await canvas.evaluate(el=>el.toDataURL()),before);
   const clusterInfo=await p.evaluate(async()=>{
    const {detectTableCorners,tablePointToPhoto}=await import('/photo-table-vision.js?v=fixture-test');
    const c=document.createElement('canvas');c.width=960;c.height=510;
    const x=c.getContext('2d');x.fillStyle='#39291e';x.fillRect(0,0,960,510);x.fillStyle='#1b8c58';x.fillRect(80,55,800,400);
    const corners=detectTableCorners(x.getImageData(0,0,960,510));
    const pt=tablePointToPhoto(.846,.72,corners),center=tablePointToPhoto(.7665,.72,corners);
    const [xx,yy]=Array.isArray(pt)?pt:[pt.x,pt.y], [cx,cy]=Array.isArray(center)?center:[center.x,center.y];
    return {x:(xx-Math.max(0,cx-960*.11))/(960*.22),y:(yy-Math.max(0,cy-510*.11))/(510*.22)};
   });
   const r=await canvas.boundingBox(),pos={x:r.width*clusterInfo.x,y:r.height*clusterInfo.y};
   await p.locator('#onbPhotoReviewed').check();assert(await action.isEnabled());
   await p.locator('#onbPhotoTool').selectOption('add');
   if(touch)await canvas.tap({position:pos});else await canvas.click({position:pos});
   assert.match(await zone.textContent(),/отмечено 3/);
   assert(!(await action.isEnabled()));
   await p.locator('#onbPhotoUndo').click();assert.match(await zone.textContent(),/отмечено 2/);
   await p.locator('#onbPhotoRedo').click();assert.match(await zone.textContent(),/отмечено 3/);
   await p.getByRole('button',{name:'Весь стол',exact:true}).click();
   assert.equal(await zone.getAttribute('aria-pressed'),'false');
   await p.locator('#onbPhotoReviewed').check();await canvas.focus();await p.keyboard.press('Enter');
   await p.waitForFunction(()=>document.body.classList.contains('labImmersive'));
   assert.equal(await p.locator('#labStriker option').count(),4);
   await p.waitForFunction(async()=> (await (await import('/photo-table-history.js?v=271')).listTablePhotos()).some(x=>x.layout?.balls?.length===4));
   assert.deepEqual(errors,[]);console.log(width,height,'cluster review, zoomed editing, Enter, persisted 4 balls');await p.close();
  }
 }finally{await b.close()}
})().catch(err=>{console.error(err);process.exit(1)});
