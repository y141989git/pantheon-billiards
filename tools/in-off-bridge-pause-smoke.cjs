const assert=require('node:assert/strict');
const {chromium}=require(process.env.PLAYWRIGHT_REQUIRE||'playwright');
const url=(process.env.APP_URL||'http://127.0.0.1:18835/')+'?test=in-off-pause#lab';
(async()=>{
 const browser=await chromium.launch(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{});
 try{
  async function measure(kind){
   const page=await browser.newPage({viewport:{width:1440,height:900},serviceWorkers:'block',reducedMotion:'reduce'});
   const errors=[];page.on('pageerror',err=>errors.push(err.message));
   const table=page.locator('#labTable'),status=page.locator('#labStatus');
   await page.goto(url,{waitUntil:'domcontentloaded'});
   await table.waitFor();
   await page.evaluate(kind=>{
    localStorage.setItem('onbill-session-type-v1','training');
    const layout={cue:[224,225],one:[385,250]};
    sessionStorage.setItem('pantheon-lab-reload-v1',JSON.stringify({layout,initial:layout,heading:.19,
     mode:'free',power:2.16,striker:'cue',target:'one',side:.10,vertical:0,reality:'exact',
     goalKind:kind,goalTarget:'one',goalPocket:'BM'}));
   },kind);
   await page.goto(url.replace('in-off-pause','in-off-pause-'+kind),{waitUntil:'domcontentloaded'});
   await table.waitFor();
   const clockStart=new Date("2026-01-01T00:00:00Z");
   await page.clock.install({time:clockStart});
   await page.clock.pauseAt(new Date(+clockStart+1000));
   const stick=page.locator('#lab-stick'),pose=()=>stick.getAttribute('transform');
   const cue=page.locator('#lab-cue'),startCue=await cue.getAttribute('transform');
   await table.focus();await page.keyboard.press('Space');
   const startPose=await pose();
   await page.clock.runFor(64);
   const preparationPose=await pose();
   assert.equal(await cue.getAttribute('transform'),startCue);
   let live=64,launch;
   while(live<1600){
    const text=await status.textContent();
    launch=text?.match(/Начальная скорость ([\d.]+)/)?.[1];
    if(launch)break;
    await page.clock.runFor(8);live+=8;
   }
   assert.ok(launch,await status.textContent());
   await page.clock.runFor(20);
   await page.keyboard.press('r');
   for(let i=0;i<130&&await table.getAttribute('data-replay-phase')!=='setup';i++)await page.clock.runFor(8);
   assert.equal(await table.getAttribute('data-replay-phase'),'setup',await status.textContent());
   let pre=0;
   while(pre<1900&&await table.getAttribute('data-replay-phase')==='setup'){
    await page.clock.runFor(8);pre+=8;
   }
   assert.equal(await table.getAttribute('data-replay-phase'),'flight',await status.textContent());
   assert.deepEqual(errors,[]);
   await page.close();
   return {live,pre,launch,holdingAt64:preparationPose===startPose};
  }
  const ordinary=await measure('object'),self=await measure('self');
  assert.equal(ordinary.holdingAt64,false,JSON.stringify(ordinary));
  assert.equal(self.holdingAt64,true,JSON.stringify(self));
  assert.equal(ordinary.launch,self.launch);
  for(const delta of [self.live-ordinary.live,self.pre-ordinary.pre])assert.ok(Math.abs(delta-140)<=20,JSON.stringify({ordinary,self}));
  console.log({ordinary,self});
 }finally{await browser.close();}
})().catch(err=>{console.error(err);process.exitCode=1;});
