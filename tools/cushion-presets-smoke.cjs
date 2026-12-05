const {chromium}=require(process.env.PLAYWRIGHT_REQUIRE||'playwright');
const assert=require('node:assert/strict');
const url=(process.env.APP_URL||'http://127.0.0.1:18797/')+'?cushion-test#lab';

(async()=>{
 const browser=await chromium.launch(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{});
 try{
  const page=await browser.newPage({viewport:{width:1440,height:900},serviceWorkers:'block',reducedMotion:'reduce'});
  const errors=[];page.on('pageerror',err=>{errors.push(err.message);console.error(err.stack);});
  await page.goto(url);
  const preset=page.locator('#labCushionPreset'),settings=page.locator('#labSettingsToggle'),table=page.locator('#labTable');
  const raw=page.locator('#labRail'),distance=page.locator('#labDistance'),status=page.locator('#labStatus');
  await table.waitFor();
  assert.equal(await preset.inputValue(),'normal');
  assert.equal(Number(await raw.inputValue()),.82);
  async function loadShot(){
   await page.evaluate(()=>{
    localStorage.setItem('onbill-session-type-v1','training');
    const before={cue:[52+684*.43/3.5,53+342*.7/1.75],one:[52+684*2/3.5,53+342*1.25/1.75]};
    sessionStorage.setItem('pantheon-lab-reload-v1',JSON.stringify({layout:before,initial:before,heading:Math.PI,
     mode:'free',power:1.55,striker:'cue',target:'',side:0,vertical:0,reality:'exact'}));
   });
   await page.goto(url.replace('cushion-test','cushion-test='+Date.now()),{waitUntil:'domcontentloaded'});await table.waitFor({timeout:8000});
  }
  async function choose(next,coefficient){
   await settings.click();
   await preset.waitFor();
   await preset.selectOption(next);
   assert.equal(Number(await raw.inputValue()),coefficient);
   assert.equal(await page.locator('#labClothRoll').inputValue(),'0.018');
   await page.locator('#labExtrasClose').click();
   await loadShot();
   assert.equal(await preset.inputValue(),next);
  }
  const results=[];
  for(const [next,coef] of [['worn',.70],['normal',.82],['tournament',.88]]){
   await choose(next,coef);
   await page.evaluate(()=>document.querySelector('#labPredict').click());
   await page.waitForFunction(()=>document.querySelector('#labStatus').textContent.startsWith('Прогноз:'));
   const measure=async()=>Number((await distance.textContent()).match(/([\d.]+) м/)[1]);
   const predicted=await measure();
   assert.match(await page.locator('#labBounceReport').textContent(),/Отражение/);
   await table.focus();await page.keyboard.press('Space');
   await page.waitForFunction(()=>!document.querySelector('#labNext').disabled,null,{timeout:16000});
   const actual=await measure();
   assert.equal(actual,predicted);
   const pin=table.locator('[data-training-rail-track=live] [data-rail-dot=hit]').first();
   await pin.click();
   const values=await page.locator('#labTrainingRailReview tbody tr').filter({hasText:'Скорость'}).textContent();
   const speeds=Array.from(values.matchAll(/([\d,]+) м\/с/g),m=>Number(m[1].replace(',','.')));
   assert.equal(speeds.length,2,values);
   results.push({next,path:actual,in:speeds[0],out:speeds[1]});
  }
  assert.ok(results[0].path<results[1].path&&results[1].path<results[2].path,JSON.stringify(results));
  assert.ok(results[0].out<results[1].out&&results[1].out<results[2].out,JSON.stringify(results));
  assert.equal(new Set(results.map(r=>r.in)).size,1);
  assert.deepEqual(errors,[]);
  console.log(results);
 }finally{await browser.close();}
})().catch(err=>{console.error(err);process.exitCode=1;});
