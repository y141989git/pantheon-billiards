const assert=require('node:assert/strict'),{chromium}=require(process.env.PW||'playwright');
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROME,args:['--no-sandbox']});
 for(const touch of [false,true]){
  const p=await b.newPage({viewport:touch?{width:880,height:400}:{width:1440,height:900},hasTouch:touch,isMobile:touch,serviceWorkers:'block'});p.setDefaultTimeout(14000);
  const errors=[];p.on('pageerror',e=>errors.push(e.message));
  const app=process.env.APP||'http://127.0.0.1:8769/';
  await p.goto(app+'#lab');
  await p.waitForFunction(()=>document.documentElement.dataset.onbillAppReady==='true');
  await p.evaluate(async()=>{
   const {field}=await import('./table.js?v=279'),to=(x,y)=>[field.x+x*field.w/3.5,field.y+y*field.h/1.75];
   const layout={cue:to(1.75,.68),one:to(1.75,.43)};
   sessionStorage.setItem('pantheon-lab-reload-v1',JSON.stringify({layout,initial:layout,heading:-Math.PI/2,mode:'free',power:3.7,striker:'cue',target:'one',side:0,vertical:0,reality:'exact',immersive:true}));
  });
  await p.reload();await p.waitForFunction(()=>document.documentElement.dataset.onbillAppReady==='true');
  await p.locator('#labReplayZoom').evaluate(e=>{e.checked=true;e.dispatchEvent(new Event('change'));});
  await p.locator('#labStrike').click();await p.locator('#labRailReplay').click();
  const pocket=p.locator('#labMissLens'),contact=p.locator('#labContactLens'),side=p.locator('#labReplaySideLens'),eye=p.locator('#labReplayCueEyeLens');
  await pocket.waitFor();await contact.waitFor();await side.waitFor();await eye.waitFor();
  assert.equal(await pocket.locator('summary').textContent(),'Луза');
  const metrics=await pocket.evaluate(e=>{
   const title=e.querySelector('.labReplayPaneHead').getBoundingClientRect(),cam=e.querySelector('svg').getBoundingClientRect(),read=e.querySelector('.labPocketReplayReadouts');
   return {title:title.height,cam:cam.height,recordsTop:read.getBoundingClientRect().top,imageBottom:cam.bottom};
  });
  assert(metrics.title<=23&&metrics.cam>=54,JSON.stringify(metrics));
  if(metrics.recordsTop)assert(metrics.recordsTop>=metrics.imageBottom-.5);
  await pocket.locator('[data-replay-pane-close]').click();
  await pocket.waitFor({state:'hidden'});assert(await contact.isVisible());
  await p.locator('[data-replay-restore-panes]').click();await pocket.waitFor();
  assert.equal(await p.locator('#labReplayDock [data-replay-pane-close]').count(),4);
  await eye.locator('summary').click();assert.equal(await eye.locator('details').getAttribute('open'),'');
  await eye.locator('summary').click();
  const markerKinds=await p.evaluate(async()=>{
   const root=document.querySelector('#labReplayDock'),m=new Set();
   for(let i=0;i<60;i++){
    for(const n of root.querySelectorAll('[data-replay-mark-kind]')){
     const ball=n.closest('[data-ball-id]')?.dataset.ballId;
     if(ball)m.add(ball+':'+n.dataset.replayMarkKind);
    }
    await new Promise(r=>requestAnimationFrame(r));
   }
   return [...m];
  });
  assert(markerKinds.some(x=>x==='cue:dot'),markerKinds.join(','));
  assert(!markerKinds.includes('one:dot'),markerKinds.join(','));
  assert(markerKinds.some(x=>x==='one:number'),markerKinds.join(','));
  assert.deepEqual(errors,[]);
  console.log(touch?'touch':'desktop',metrics,markerKinds);
  await p.close();
 }await b.close();
})().catch(err=>{console.error(err);process.exit(1)});
