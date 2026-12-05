const {chromium}=require(process.env.PLAYWRIGHT_REQUIRE||'playwright');
const assert=require('node:assert/strict');
const base=new URL(process.env.APP_URL||'http://127.0.0.1:18829/');
const url=path=>new URL(path,base).href;
const reload='pantheon-lab-reload-v1';

(async()=>{
 const browser=await chromium.launch(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{});
 try{
  const open=()=>browser.newPage({viewport:{width:1440,height:900},serviceWorkers:'block',reducedMotion:'reduce'});
  const desk=page=>page.waitForFunction(()=>document.body.classList.contains('labImmersive')&&!document.querySelector('#labPanel').hidden);
  const scene=page=>page.evaluate(()=>[
   document.querySelector('#labPower').value,document.querySelector('#labAngle').value,
   ...['cue','one'].map(id=>document.getElementById('lab-'+id).getAttribute('transform'))
  ]);
  const refresh=async page=>{
   const refresh=page.locator('#labFullscreenVersion [data-lab-site-reload]');
   await refresh.waitFor();
   await Promise.all([page.waitForNavigation({waitUntil:'domcontentloaded'}),refresh.click()]);
   await desk(page);
  };
  for(const [source,back] of [['./#manual','#manual'],['./academy.html#lesson','academy.html#lesson']]){
   const page=await open(),errors=[];
   page.on('pageerror',e=>errors.push(e.message));
   await page.goto(url(source));
   await page.locator(source.includes('academy')?'.actions a[href*="academyShot=stop-medium"]:not([href*="play=1"])':'#manual a[href*="academyShot=stop-medium"]').click();
   await desk(page);
   assert.equal(new URL(page.url()).hash,'#lab');
   assert.equal(new URL(page.url()).searchParams.get('academyShot'),null);
   const before=await scene(page);
   assert.equal(Number(before[0]),2.16);
   await refresh(page);
   assert.deepEqual(await scene(page),before);
   assert.equal(await page.evaluate(()=>document.fullscreenElement),null);
   await page.keyboard.press('Escape');
   if(source.includes('academy')){
    await page.waitForURL('**/academy.html#lesson');
   }else{
    await page.waitForFunction(()=>!document.querySelector('#manual').hidden);
    assert.ok(page.url().endsWith(back));
   }
   assert.deepEqual(errors,[]);
   console.log(source+' launch → refresh → Escape to same origin: passed');
   await page.close();
  }

  const stale=await open();
  // Some headless hosts do not implement native fullscreen. Model the
  // browser API on this page so the application's exit path always runs.
  await stale.addInitScript(()=>{
   let active=null;
   Object.defineProperty(Document.prototype,'fullscreenEnabled',{configurable:true,get:()=>true});
   Object.defineProperty(Document.prototype,'fullscreenElement',{configurable:true,get:()=>active});
   Element.prototype.requestFullscreen=function(){active=this;return Promise.resolve();};
   Document.prototype.exitFullscreen=function(){active=null;document.dispatchEvent(new Event('fullscreenchange'));return Promise.resolve();};
  });
  await stale.goto(url('./#lab'));
  await stale.locator('#labFullscreen').click();
  await desk(stale);
  const before=await scene(stale);
  assert.equal(await stale.evaluate(()=>!!document.fullscreenElement),true);
  await stale.evaluate(()=>{
   history.replaceState(history.state,'',location.pathname+'#exercises');
   sessionStorage.setItem('onbill-test-exit-count','0');
   document.addEventListener('onbill:exercise-exit',()=>sessionStorage.setItem('onbill-test-exit-count','1'));
   // Deterministically simulate the native fullscreen exit occurring in
   // the old document between canonical-route update and reload.
   const replace=history.replaceState;
   history.replaceState=function(...args){
    replace.apply(this,args);
    if(document.fullscreenElement){
     Object.defineProperty(document,'fullscreenElement',{configurable:true,value:null});
     document.dispatchEvent(new Event('fullscreenchange'));
    }
   };
  });
  await refresh(stale);
  assert.equal(new URL(stale.url()).hash,'#lab');
  assert.deepEqual(await scene(stale),before);
  assert.equal(await stale.evaluate(()=>sessionStorage.getItem('onbill-test-exit-count')),'0');
  console.log('stale exercise hash + native exit race: passed');
  await stale.close();

  const quiet=await open();
  await quiet.goto(url('./#lab'));
  await quiet.locator('#labFullscreen').click();
  await desk(quiet);
  await quiet.locator('#labQuietToggle').evaluate(button=>button.click());
  assert.equal(await quiet.locator('#labPanel.labQuiet').count(),1);
  await quiet.locator('#labQuietMenu').click();
  await Promise.all([quiet.waitForNavigation({waitUntil:'domcontentloaded'}),quiet.locator('#labFocusMenu [data-focus-action=labRefresh]').click()]);
  await desk(quiet);
  assert.equal(await quiet.locator('#labPanel.labQuiet').count(),1);
  console.log('full-screen table-only mode restored: passed');
  await quiet.close();

  const network=await open();
  let failed=0,docs=0,permanent=false;
  network.on('request',req=>{if(req.isNavigationRequest()&&req.frame()===network.mainFrame())docs++;});
  await network.route('**/physics-russian.js?v=245',r=>permanent||failed===0?(failed++,r.abort('connectionreset')):r.continue());
  await network.addInitScript(({key})=>{
   // Supply a snapshot (as if submitted by the old simulator document)
   // exactly once; a startup retry must not lose it.
   if(sessionStorage.getItem('onbill-test-seeded'))return;
   sessionStorage.setItem('onbill-test-seeded','true');
   sessionStorage.setItem(key,JSON.stringify({layout:{cue:[244,250],one:[409,250]},immersive:true,mode:'free',striker:'cue',target:'one',power:1.75,heading:.31,reality:'exact'}));
  },{key:reload});
  await network.goto(url('./?restore=transient#lab'));
  await desk(network);
  assert.equal(failed,1);assert.equal(docs,2);
  assert.equal((await scene(network))[0],'1.75');
  assert.equal(await network.evaluate(()=>sessionStorage.getItem('onbill-load-retry-v1')),null);
  permanent=true;docs=0;
  await network.goto(url('./?restore=permanent#lab'));
  await network.locator('#onbillStartupError').waitFor();
  assert.equal(await network.locator('#catalog').isVisible(),false);
  assert.equal(docs,2);
  await network.waitForTimeout(700);
  assert.equal(docs,2,'a persistent error must not cause a reload loop');
  permanent=false;
  await network.getByRole('button',{name:'Попробовать снова'}).click();
  await network.locator('#labTable').waitFor();
  console.log('dependency reset: one automatic retry preserved the session; persistent error gives manual retry');
 }finally{await browser.close();}
})().catch(err=>{console.error(err);process.exitCode=1;});
