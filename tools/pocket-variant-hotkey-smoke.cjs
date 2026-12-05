const assert=require('node:assert/strict');
const {chromium}=require(process.env.PLAYWRIGHT_REQUIRE||'playwright');
const base=process.env.APP_URL||'http://127.0.0.1:8769/';
const position=(x,y)=>[(x-121)*3.5/807,(y-105)*1.75/402];
const foreign={cue:position(587,176),one:position(420,307),offset:0,power:2.5,vertical:0,pocket:6,key:'1'};
const self={cue:position(534,383),one:position(713,129),offset:.43,power:2.7,vertical:.65,pocket:3,key:'2'};

(async()=>{
 const {cutAim}=await import('../physics-russian.js');
 const browser=await chromium.launch(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{});
 try{
  async function load(shot,withTarget=true){
   const page=await browser.newPage({viewport:{width:1440,height:950},serviceWorkers:'block'});
   page.setDefaultTimeout(7500);
   const heading=cutAim(shot.cue,shot.one,.0335,shot.offset).angle;
   await page.addInitScript(({shot,withTarget,heading})=>{
    const xy=([x,y])=>[52+x*684/3.5,53+y*342/1.75],layout={cue:xy(shot.cue)};
    if(withTarget)layout.one=xy(shot.one);
    localStorage.setItem('onbill-session-type-v1','training');
    sessionStorage.setItem('pantheon-lab-reload-v1',JSON.stringify({layout,initial:layout,heading,power:shot.power,
     striker:'cue',target:'',side:0,vertical:shot.vertical,reality:'exact'}));
   },{shot,withTarget,heading});
   await page.goto(base+'#lab');
   await page.waitForFunction(()=>document.documentElement.dataset.onbillAppReady==='true');
   await page.locator('#labTable').focus();
   return page;
  }
  for(const shot of [foreign,self]){
   const page=await load(shot);
   await page.keyboard.press(shot.key);
   await page.locator('#labPlanTitle').filter({hasText:'Луза '+shot.pocket}).waitFor({state:'attached'});
   await page.close();
  }
  const override=await load(foreign);
  await override.locator('[data-pocket-hit="TM"]').focus();
  await override.keyboard.press('1');
  await override.locator('#labPlanTitle').filter({hasText:'Луза 2'}).waitFor({state:'attached'});
  await override.close();
  const shifted=await load(foreign);
  await shifted.keyboard.press('Shift+1');
  await shifted.waitForTimeout(150);
  assert.equal(await shifted.locator('#labPocketPlans').evaluate(el=>el.open),false);
  await shifted.close();
  const empty=await load(foreign,false);
  await empty.keyboard.press('1');
  await empty.waitForTimeout(150);
  assert.equal(await empty.locator('#labPocketPlans').evaluate(el=>el.open),false);
  console.log('Pocket variants: #6 foreign, #3 self, manual override, Shift combo and empty table PASS');
 }finally{await browser.close();}
})().catch(err=>{console.error(err);process.exit(1);});
