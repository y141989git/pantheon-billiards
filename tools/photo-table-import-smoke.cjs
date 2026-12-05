const {chromium}=require(process.env.PW||'playwright'),assert=require('node:assert/strict');
const url=process.env.APP||'http://127.0.0.1:8080/';
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROME||undefined,args:['--no-sandbox']});
 for(const [width,height,manual] of [[1280,860,false],[393,852,true]]){
  const p=await b.newPage({viewport:{width,height},hasTouch:manual,isMobile:manual});p.setDefaultTimeout(8500);
  const errors=[],writes=[];p.on('pageerror',e=>errors.push(e.message));p.on('request',r=>{if(!['GET','HEAD'].includes(r.method()))writes.push(r.url());});
  await p.goto(url);await p.locator('#onbTablePhotoPick').waitFor();
  assert.equal(await p.locator('#onbTablePhotoHistory').count(),0);
  assert(!(await p.locator('#labPhotoUploadHistory').isVisible()));
  const readList=()=>p.evaluate(async()=> (await import('./photo-table-history.js?v=270')).listTablePhotos());
  const openHistory=async()=>{
   if(manual)await p.locator('#labMenuToggle').tap();else await p.locator('#labFocusMenuOpen').click();
   await p.locator('#labFocusMenu [data-focus-action="labPhotoUploadHistory"]').click();
   await p.locator('#onbPhotoHistoryPane').waitFor();
  };
  await p.locator('#onbTablePhotoFile').setInputFiles({name:'Нечитаемый.png',mimeType:'image/png',buffer:Buffer.from('bad picture')});
  await p.waitForFunction(()=>document.querySelector('#onbPhotoStatus').textContent.includes('Не удалось прочитать'));
  assert.deepEqual(await readList(),[]);
  await p.locator('#onbPhotoClose').click();
  await p.evaluate(async()=>{const h=await import('./photo-table-history.js?v=270');await h.saveTablePhoto(new Blob(['old draft']),{name:'Старый черновик'});});

  const png=await p.evaluate(manual=>{
   const c=document.createElement('canvas');c.width=960;c.height=510;const x=c.getContext('2d');
   x.fillStyle='#39291e';x.fillRect(0,0,960,510);x.fillStyle='#1b8c58';x.fillRect(80,55,800,400);
   for(const [a,b,s] of [[240,210,manual?'#f7ebc7':'#ecc62b'],[525,230,'#f7ebc7'],[690,320,'#faf1d4']]){x.beginPath();x.arc(a,b,7.6,0,Math.PI*2);x.fillStyle=s;x.fill();}
   return c.toDataURL('image/png').split(',')[1];
  },manual);
  if(manual){
   await p.locator('#onbTablePhotoFile').setInputFiles({name:'Незавершённое.png',mimeType:'image/png',buffer:Buffer.from(png,'base64')});
   await p.locator('#onbPhotoCanvas').waitFor();
   assert.equal((await readList()).length,1); // only the seeded legacy draft
   await p.locator('#onbPhotoClose').tap();
  }
  const opened=p.waitForFunction(()=>document.body.classList.contains('labImmersive'));
  await p.locator('#onbTablePhotoFile').setInputFiles({name:manual?'Белые на сукне.png':'Цветной биток.png',mimeType:'image/png',buffer:Buffer.from(png,'base64')});
  if(manual){
   const canvas=p.locator('#onbPhotoCanvas');await canvas.waitFor();
   assert.match(await p.locator('#onbPhotoStatus').textContent(),/Укажите биток/);
   assert(!(await p.locator('#onbPhotoUse').isEnabled()));
   const r=await canvas.boundingBox();
   await canvas.tap({position:{x:240/960*r.width,y:210/510*r.height}});
   await p.locator('#onbPhotoUse').tap();
  }
  if(!manual){await p.locator('#onbPhotoUse').waitFor();await p.locator('#onbPhotoUse').click();}
  try{await opened;}catch(e){console.error('upload:',await p.locator('#onbPhotoStatus').textContent());throw e;}
  assert.equal(await p.locator('#labStriker option').count(),3);
  await p.waitForFunction(async()=> (await (await import('./photo-table-history.js?v=270')).listTablePhotos()).some(x=>x.layout&&x.thumbnail));
  await openHistory();
  assert.equal(await p.locator('#onbPhotoHistoryRows li').count(),1);
  await p.waitForFunction(()=>document.querySelector('#onbPhotoHistoryRows img')?.naturalWidth>0);
  assert((await p.locator('#onbPhotoHistoryRows time').getAttribute('datetime'))?.length>10);
  await p.getByRole('button',{name:'Открыть фото',exact:true}).click();
  await p.locator('#onbPhotoCanvas').waitFor();
  assert.match(await p.locator('#onbPhotoStatus').textContent(),/Восстановленная расстановка/);
  await p.locator('#onbPhotoUse').click();
  await p.waitForFunction(()=>document.body.classList.contains('labImmersive'));
  assert.equal(await p.locator('#labStriker option').count(),3);
  if(manual)await p.locator('#labExitFullscreen').tap();else await p.keyboard.press('Escape');
  await p.reload();
  if(manual)await p.locator('#labFullscreen').tap();else await p.locator('#labFullscreen').click();
  await openHistory();
  await p.getByRole('button',{name:'Открыть фото',exact:true}).waitFor();
  await p.locator('#onbPhotoHistoryRows').getByRole('button',{name:'В симулятор',exact:true}).click();
  await p.waitForFunction(()=>document.body.classList.contains('labImmersive')&&!document.getElementById('onbPhotoDialog').open);
  assert.equal(await p.locator('#labStriker option').count(),3);
  assert.equal((await readList()).length,2);
  assert.deepEqual(errors,[]);assert.deepEqual(writes,[]);
  console.log(width,height,manual?'manual cue':'automatic cue','photo to simulator, history after reload, no upload');
  await p.close();
 }
 await b.close();
})().catch(e=>{console.error(e);process.exit(1)});
