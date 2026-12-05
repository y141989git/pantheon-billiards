const assert=require('node:assert/strict');
const {chromium}=require(process.env.PLAYWRIGHT_REQUIRE||'playwright');
const url=(process.env.APP_URL||'http://127.0.0.1:8769/')+'?test=french-jaw#lab';
(async()=>{
 const b=await chromium.launch(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{});
 try{
  const p=await b.newPage({viewport:{width:1440,height:900},serviceWorkers:'block',reducedMotion:'reduce'});p.setDefaultTimeout(16000);
  const errors=[];p.on('pageerror',e=>{errors.push(e.message);console.error(e.message);});
  await p.addInitScript(()=>{
   if(sessionStorage.getItem('testedFrenchJaw'))return;
   sessionStorage.setItem('testedFrenchJaw','1');
   localStorage.setItem('onbill-session-type-v1','training');
   const xy=(x,y)=>[52+x*684/3.5,53+y*342/1.75],layout={cue:xy(3.4663,1.565),one:xy(3.4663,1.64)};
   sessionStorage.setItem('pantheon-lab-reload-v1',JSON.stringify({layout,initial:layout,mode:'free',heading:Math.PI/2,
    power:2.8,striker:'cue',target:'one',side:.53,vertical:.35,reality:'exact',goalKind:'self',goalTarget:'one',goalPocket:'BR',
    params:{roll:.018,slide:.20,pocketProfile:'normal',railRestitution:.82,squirtDegrees:0,cueElevation:0,rubberCompression:0}}));
  });
  await p.goto(url,{waitUntil:'domcontentloaded'});
  const board=p.locator('#labTable'),tag=p.locator('#labDupletTag'),replay=p.locator('#labRailReplay');
  await board.waitFor();await board.focus();await p.keyboard.press('Space');
  await tag.waitFor();
  assert.match(await tag.textContent(),/Француз!/);
  await p.waitForFunction(()=>document.querySelector('#labRailReplay').dataset.jawPot==='true'&&!document.querySelector('#labRailReplay').hidden);
  assert.match(await replay.textContent(),/см\. в Slow Mo/);
  assert.equal(await replay.getAttribute('data-rail-pocket'),'BR');
 assert.equal(await replay.getAttribute('data-speed-near'),'right');
 const hint=p.locator('#labRailLiftCue');
 await hint.waitFor();
 const bounds=await p.evaluate(()=>{
  const a=document.querySelector('#labRailReplay'),h=document.querySelector('#labRailLiftCue');
  const box=e=>e.getBoundingClientRect(),r=box(a),n=box(h),speed=box(a.querySelector('.labRailSpeed')),title=box(a.querySelector('.labRailReplayCaption'));
  const board=document.querySelector('#labTable'),edge=new DOMPoint(736,395).matrixTransform(board.getScreenCTM());
  return {r:r.height,n:n.height,clear:r.right<n.left||n.right<r.left||r.bottom<n.top||n.bottom<r.top,
   speed:speed.left,title:title.right,wood:Math.min(r.top,n.top)>=edge.y};
 });
 assert(bounds.r<=22&&bounds.n<=22&&bounds.clear&&bounds.speed>=bounds.title&&bounds.wood,JSON.stringify(bounds));
  await p.waitForTimeout(5400);
  assert.equal(await replay.isVisible(),true,'scored jaw replay is not dismissed by the ordinary pot timeout');
  await replay.click();
  await p.waitForFunction(()=>document.querySelector('#labTable').dataset.replayPhase==='flight');
  await p.waitForFunction(()=>document.querySelector('#labMissLens').dataset.lensPocket==='BR');
  assert.deepEqual(errors,[]);
  console.log('French tag and persistent scored-jaw Slow Mo are verified through the lower-right game replay.');
 }finally{await b.close();}
})().catch(err=>{console.error(err);process.exitCode=1;});
