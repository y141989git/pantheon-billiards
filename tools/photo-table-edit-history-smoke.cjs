const {chromium}=require(process.env.PW||'playwright'),assert=require('node:assert/strict');
const url=process.env.APP||'http://127.0.0.1:8080/';
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROME||undefined,args:['--no-sandbox']});
 try{
  const p=await b.newPage({viewport:{width:1280,height:860}});p.setDefaultTimeout(7500);
  await p.addInitScript(()=>{
   const proto=CanvasRenderingContext2D.prototype,clear=proto.clearRect,arc=proto.arc;
   proto.clearRect=function(...args){if(this.canvas.id==='onbPhotoCanvas')window.photoMarks=[];return clear.apply(this,args);};
   proto.arc=function(x,y,r,...args){if(this.canvas.id==='onbPhotoCanvas')window.photoMarks?.push([x,y,r]);return arc.call(this,x,y,r,...args);};
  });
  await p.goto(new URL('#simulator',url).href);
  const photo=colored=>p.evaluate((colored)=>{
   const c=document.createElement('canvas');c.width=960;c.height=510;const x=c.getContext('2d');
   x.fillStyle='#39291e';x.fillRect(0,0,960,510);x.fillStyle='#1b8c58';x.fillRect(80,55,800,400);
   for(const [a,b,s] of [[240,210,colored?'#ebc92e':'#f7ebc7'],[525,230,'#f7ebc7'],[690,320,'#faf1d4']]){x.beginPath();x.arc(a,b,7.6,0,Math.PI*2);x.fillStyle=s;x.fill();}
   return c.toDataURL('image/png').split(',')[1];
  },colored);
  const upload=async(colored)=>p.locator('#onbTablePhotoFile').setInputFiles({name:colored?'Цветной биток.png':'Правка углов.png',mimeType:'image/png',buffer:Buffer.from(await photo(colored),'base64')});
  assert(await p.locator('#onbTablePhotoPick').isVisible(),'Upload is visible on the showroom');
  await upload(false);
  const canvas=p.locator('#onbPhotoCanvas');await canvas.waitFor();
  const marks=()=>p.evaluate(()=>photoMarks.map(([x,y])=>[x,y]));
  const within=(a,b,tol=2)=>Math.hypot(a[0]-b[0],a[1]-b[1])<=tol;
  const same=(a,b)=>a.length===b.length&&a.every((v,i)=>within(v,b[i]));
  const start=await marks();assert.equal(start.length,7);
  const use=p.locator('#onbPhotoUse'),summary=p.locator('#onbPhotoSummary'),rules=p.locator('#onbPhotoRules');
  assert.equal(await summary.textContent(),'Найдено шаров: 3. Биток не найден');
  assert.equal(await use.isEnabled(),true,'White-only layout launches without choosing a cue');
  assert((await use.boundingBox()).y<(await canvas.boundingBox()).y);
  await rules.selectOption('free');await rules.dispatchEvent('keydown',{key:'Enter',bubbles:true});
  assert(await canvas.isVisible(),'Enter while editing must not launch');
  await p.evaluate(async()=>{
   const {canonicalPhotoLayout}=await import('./photo-table-import.js');
   const {photoPointToTable,tablePointToPhoto}=await import('./photo-table-vision.js');
   const old=[{x:865,y:435},{x:90,y:450},{x:115,y:90},{x:825,y:70}];
   const cue={x:240,y:190},target={x:700,y:230};
   const balls=[cue,target].map((q,i)=>({id:'test'+i,color:'white',...photoPointToTable(q.x,q.y,old)}));
   const data=canonicalPhotoLayout({balls,striker:'test0',heading:Math.PI},old);
   if(!data||!(data.layout.balls[0].x<data.layout.balls[1].x))throw Error('legacy photo left/right inversion');
   if(Math.cos(data.layout.heading)<.97)throw Error('legacy heading inversion');
   for(const [i,b] of data.layout.balls.entries()){
    const at=tablePointToPhoto(b.x,b.y,data.corners),q=[cue,target][i];
    if(Math.hypot(at.x-q.x,at.y-q.y)>.001)throw Error('legacy projection changed image coordinates');
   }
  });
  async function at([x,y]){const r=await canvas.boundingBox();return [r.x+x/960*r.width,r.y+y/510*r.height];}
  async function tap(pt){await p.mouse.click(...await at(pt));}
  async function drag(a,b){await p.mouse.move(...await at(a));await p.mouse.down();await p.mouse.move(...await at(b),{steps:12});await p.mouse.up();}
  const undo=p.locator('#onbPhotoUndo'),redo=p.locator('#onbPhotoRedo');
  await p.locator('#onbPhotoTool').selectOption('move');
  const target=[start[5][0]+55,start[5][1]+25];
  await drag(start[5],target);assert(within((await marks())[5],target));
  await undo.click();assert(same(await marks(),start),'one undo restores the whole ball drag');
  await redo.click();assert(within((await marks())[5],target));
  await undo.click();
  const updatedCorner=[start[0][0]-10,start[0][1]+12];
  await drag(start[0],updatedCorner);
  const after=await marks();assert(within(after[0],updatedCorner));assert(same(after.slice(1),start.slice(1)));
  await undo.click();assert(same(await marks(),start),'one undo restores the whole corner drag');
  await redo.click();assert(same(await marks(),after));
  await drag(after[0],[500,420]); // proposed concave corner, must be rejected
  const limited=await marks();assert(!within(limited[0],[500,420]));assert(same(limited.slice(4),after.slice(4)));
  await undo.click();assert(same(await marks(),after));
  await p.locator('#onbPhotoCorners').click();
  for(const point of [[78,457],[882,457],[880,54],[80,54]])await tap(point);
  const reversed=await marks();
  assert(within(reversed[0],[80,54])&&within(reversed[1],[880,54])&&within(reversed[2],[882,457])&&within(reversed[3],[78,457]));
  assert(same(reversed.slice(4),after.slice(4)),'retapping mouths keeps previous photo-space locations');
  await undo.click();assert.equal((await marks()).length,3);
  await redo.click();assert(same(await marks(),reversed));
  await canvas.focus();await p.keyboard.press('Enter');
  await p.waitForFunction(()=>document.body.classList.contains('labImmersive'));
  assert.equal(await p.locator('#labStriker option').count(),3);
  await p.reload();await upload(true);await canvas.waitFor();
  assert.equal(await summary.textContent(),'Найдено шаров: 3. Биток: жёлтый');
  await use.click();
  await p.waitForFunction(()=>document.body.classList.contains('labImmersive'));
  assert.equal(await p.locator('#labStriker option').count(),3);
  assert.equal(await p.locator('#labStriker').inputValue(),'cue');
  console.log('Photo count, colored cue, white-only entry by Enter, control focus, top button, undo/redo and image geometry verified.');
 } finally {await b.close();}
})().catch(e=>{console.error(e);process.exit(1)});
