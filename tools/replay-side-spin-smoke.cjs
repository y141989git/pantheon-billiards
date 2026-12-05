const {chromium}=require(process.env.PLAYWRIGHT_REQUIRE||'playwright');
const assert=require('node:assert/strict');
const url=process.env.APP_URL||'http://127.0.0.1:8815/';
(async()=>{
 const browser=await chromium.launch(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{});
 try{
  for(const [width,height,touch,desk] of [[1440,900,false,false],[390,844,true,false],[844,390,true,true]]){
   const page=await browser.newPage({viewport:{width,height},isMobile:touch,hasTouch:touch,serviceWorkers:'block'});
   const errors=[];page.on('pageerror',e=>{errors.push(e.message);console.error(e.message);});
   const click=el=>touch?el.tap({timeout:8000}):el.click({timeout:8000});
   await page.goto(url+'?spin-test=setup#lab',{waitUntil:'domcontentloaded'});
   const table=page.locator('#labTable');
   await table.waitFor({state:'visible',timeout:8000});
   await page.evaluate(()=>{
    const to=(x,y)=>[52+x*684/3.5,53+y*342/1.75],layout={cue:to(.8,.7),one:to(2.6,.7)};
    localStorage.setItem('onbill-session-type-v1','training');
    sessionStorage.setItem('pantheon-lab-reload-v1',JSON.stringify({layout,initial:layout,heading:0,mode:'free',
     power:1.55,striker:'cue',target:'one',side:.28,vertical:-.45,reality:'exact'}));
   });
   await page.goto(url+'?spin-test=loaded#lab',{waitUntil:'domcontentloaded'});
   if(process.env.INJECT_SIDE_CSS)await page.addStyleTag({url:new URL('replay-side-spin.css?v=1',url).href});
   await table.waitFor({state:'visible',timeout:8000});
   await page.locator('#labReplayZoom').evaluate(el=>{el.checked=true;el.dispatchEvent(new Event('change'));});
   if(desk){
    await click(page.locator('#labFullscreen'));
    await page.waitForFunction(()=>document.body.classList.contains('labImmersive')&&document.querySelector('#labPanel').classList.contains('labLandscape'));
   }
   const side=page.locator('#labReplaySideLens'),pocket=page.locator('#labMissLens'),contact=page.locator('#labContactLens'),replay=page.locator('#labReplay'),
    seek=page.locator('#labLensSeek'),pause=page.locator('#labLensPause'),play=page.locator('#labLensPlay'),selection=page.locator('#labReplaySideBall');
   assert.equal(await side.isVisible(),false);
   await table.focus();await page.keyboard.press('Space');
   await page.waitForFunction(()=>!document.querySelector('#labReplay').disabled,null,{timeout:10000});
   await click(replay);
   for(const lens of [pocket,contact,side])await lens.waitFor({state:'visible',timeout:10000});
   await page.waitForFunction(()=>{
    const lens=document.querySelector('#labReplaySideLens'),input=document.querySelector('#labLensSeek');
    return Number(lens.dataset.replayTime)>.025&&!input.disabled;
   },null,{timeout:10000});
   await click(pause);
   const orb=()=>side.locator('[data-side-markers] circle').evaluateAll(nodes=>nodes.map(n=>[n.getAttribute('cx'),n.getAttribute('cy'),n.getAttribute('display')]));
   const t=Number(await side.getAttribute('data-replay-time')),ms=Number(await seek.inputValue()),lead=Math.round(ms-t*1000);
   assert.ok(lead>=0);
   await page.waitForTimeout(100);
   assert.equal(Number(await side.getAttribute('data-replay-time')),t,'side camera pauses with the shot');
   const seekTo=async offset=>{
    await seek.evaluate((el,n)=>{el.value=n;el.dispatchEvent(new Event('input',{bubbles:true}));el.dispatchEvent(new Event('change',{bubbles:true}));},lead+offset);
    await page.waitForFunction(target=>Math.abs(Number(document.querySelector('#labReplaySideLens').dataset.replayTime)-target)<.003,offset/1000,{timeout:4000});
   };
   const seekRaw=async ms=>{
    await seek.evaluate((el,n)=>{el.value=n;el.dispatchEvent(new Event('input',{bubbles:true}));el.dispatchEvent(new Event('change',{bubbles:true}));},ms);
   };
   const stick=side.locator('[data-side-stick]'),targetBall=side.locator('[data-side-partner]');
   await seekRaw(20);
   await page.waitForFunction(()=>document.querySelector('#labReplaySideLens [data-side-stick]').dataset.cuePhase==='setup');
   assert.equal(await side.getAttribute('data-replay-time'),'0');
   assert.equal(await targetBall.getAttribute('display'),'none','far target starts out of this fixed side field');
   const startGap=Number(await stick.getAttribute('data-cue-gap-mm'));
   await seekRaw(Math.floor(lead*.63));
   await page.waitForFunction(g=>Number(document.querySelector('#labReplaySideLens [data-side-stick]').dataset.cueGapMm)>g+3,startGap);
   const maxGap=Number(await stick.getAttribute('data-cue-gap-mm'));
   await seekRaw(lead-7);
   await page.waitForFunction(g=>Number(document.querySelector('#labReplaySideLens [data-side-stick]').dataset.cueGapMm)<g/4,maxGap);
   await seekTo(45);
   assert.equal(await stick.getAttribute('display'),'none');
   assert.equal(await targetBall.getAttribute('display'),'none');
   assert.equal(await side.getAttribute('data-ball'),'cue');
   assert.equal(await side.getAttribute('data-spin-kind'),'mixed');
   assert.ok(Number(await side.getAttribute('data-roll-rps'))<0);
   assert.ok(Math.abs(Number(await side.getAttribute('data-side-rps')))>.1);
   assert.equal(await side.getAttribute('data-orientation-available'),'');
   assert.match(await side.textContent(),/Оттяжка|оттяжка/);
   assert.match(await side.textContent(),/Боковое/);
   const first=await orb(),radius=await side.locator('[data-side-ball]').getAttribute('data-side-radius');
   await seekTo(145);
   assert.notDeepEqual(await orb(),first,'sphere dots move with the integrator quaternion');
   assert.equal(await side.getAttribute('data-replay-time'),await contact.getAttribute('data-replay-time'));
   assert.equal(await side.getAttribute('data-replay-time'),await pocket.getAttribute('data-replay-time'));
   await seekTo(45);assert.deepEqual(await orb(),first,'backward scrub restores the same surface orientation');
   const contactTime=await page.evaluate(async () => {
    const {makeReplayTimeline}=await import('./replay-timeline.js');
    const {equipmentPhysics}=await import('./equipment-profiles.js');
    const timeline=makeReplayTimeline({
     balls:[{id:'cue',x:.8,y:.7},{id:'one',x:2.6,y:.7}],striker:'cue',
     params:equipmentPhysics(),execution:{angle:0,power:1.55,side:.28,vertical:-.45}
    });
    return timeline.events.find(e=>e.kind==='ball').time;
   });
   // The live profile adds cue squirt; seek around the actual app event,
   // allowing nearby times rather than treating a reference as live data.
   await seekTo(Math.floor(contactTime*1000)-65);
   assert.equal(await targetBall.getAttribute('data-ball-id'),'one');
   assert.equal(await side.locator('[data-side-ball]').getAttribute('data-side-radius'),radius,'camera never changes sphere size');
   await seekTo(Math.ceil(contactTime*1000)+75);
   await page.waitForFunction(()=>document.querySelector('#labReplaySideLens').dataset.replayStage==='after-contact');
   assert.equal(await side.getAttribute('data-ball'),'cue');
   await seekTo(45);
   const sideMenu=side.locator('.labReplayPaneSettings summary');
   if(await sideMenu.count())await click(sideMenu);
   await selection.selectOption('one');
   assert.equal(await side.getAttribute('data-ball'),'one');
   assert.equal(await side.getAttribute('data-spin-kind'),'none');
   await selection.selectOption('');
   assert.equal(await side.getAttribute('data-ball'),'cue');
   await click(play);
   await page.waitForFunction(()=>Number(document.querySelector('#labReplaySideLens').dataset.replayTime)>.08,null,{timeout:5000});
   const b=await side.boundingBox(),dock=await page.locator('#labReplayDock').boundingBox();
   assert.ok(b.width>60&&b.x>=dock.x-1&&b.x+b.width<=dock.x+dock.width+1,JSON.stringify({b,dock}));
   await click(page.locator(await sideMenu.count()?'#labMissLensClose':'#labContactLensClose'));
   await side.waitFor({state:'hidden',timeout:5000});
   assert.deepEqual(errors,[]);
   console.log(width+'×'+height+': actual Slow Mo, pause, scrub, q and ball selection passed');
   await page.close();
  }
 }finally{await browser.close();}
})().catch(err=>{console.error(err);process.exitCode=1;});
