const assert=require('node:assert/strict');
const {chromium}=require(process.env.PLAYWRIGHT_REQUIRE||'playwright');
const base=process.env.APP_URL||'http://127.0.0.1:8769/';
(async()=>{
 const browser=await chromium.launch(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{});
 try{
 for(const goal of ['miss','hit']){
  const page=await browser.newPage({viewport:{width:1440,height:900},serviceWorkers:'block'});
  page.setDefaultTimeout(7500);
  await page.addInitScript(goal=>{
   if(!location.search.includes('camera-fixture'))return;
   const to=(x,y)=>[52+x*684/3.5,53+y*342/1.75],miss=goal==='miss';
   const layout={cue:to(1.75,.470),one:to(miss?1.825:1.75,miss?1.10357:1.108)};
   localStorage.setItem('onbill-session-type-v1','training');
   sessionStorage.setItem('pantheon-lab-reload-v1',JSON.stringify({layout,initial:layout,mode:'free',striker:'cue',target:'one',
    power:1.9,heading:Math.PI/2,side:0,vertical:miss?-12.1/33.5:0,goalKind:miss?'self':'object',goalPocket:'BM',
    goalTarget:'one',pocketKind:miss?'self':'object',reality:'exact',params:{rubberCompression:.002,pocketProfile:'normal'}}));
  },goal);
  await page.goto(base+'?camera-fixture='+goal+'#lab');
  const table=page.locator('#labTable'), side=page.locator('#labReplaySideLens'),seek=page.locator('#labLensSeek');
  await table.focus();
  await page.locator('#labReplayZoom').evaluate(el=>{el.checked=true;el.dispatchEvent(new Event('change'));});
  await page.keyboard.press('Space');
  await page.waitForFunction(()=>!document.querySelector('#labReplay').disabled&&
   !document.querySelector('#labStrike').disabled,null,{timeout:10000});
  if(goal==='miss'&&process.env.VERIFY_FOUL){
   assert.match(await page.locator('#labStatus').textContent(),/штраф.*биток.*не коснулся/i);
  }
  await page.locator('#labReplay').click();
  await side.waitFor();
  await page.waitForFunction(()=>Number(document.querySelector('#labReplaySideLens').dataset.replayTime)>.030&&
   !document.querySelector('#labLensSeek').disabled);
  await page.locator('#labLensPause').click();
  const t=Number(await side.getAttribute('data-replay-time'));
  const lead=Math.round(Number(await seek.inputValue())-t*1000);
  async function at(offset){
   await seek.evaluate((el,n)=>{el.value=n;el.dispatchEvent(new Event('input',{bubbles:true}));el.dispatchEvent(new Event('change',{bubbles:true}));},lead+offset);
   await page.waitForFunction(offset=>Math.abs(Number(document.querySelector('#labReplaySideLens').dataset.replayTime)-offset/1000)<.004,offset);
  }
  const main=side.locator('[data-side-ball]');
  await at(30);
  const ballRadius=await main.getAttribute('data-side-radius');
  assert.equal(await main.getAttribute('data-ball-id'),'cue');
  if(goal==='miss'){
   let found=false;
   for(const ms of [298,285,312,270,325,255,340,355,375,400]){
    await at(ms);
    if(await side.getAttribute('data-side-projection-overlap')===''){found=true;break;}
   }
   if(!found)console.error(await side.evaluate(el=>({html:el.querySelector('[data-side-orbs]').outerHTML,text:el.innerText})));
   assert.ok(found,'replay shows silhouettes crossing in the no-contact fixture');
   assert.equal(await side.locator('[data-side-overlap]').getAttribute('display'),'inline');
   assert.match(await side.locator('[data-side-perspective]').textContent(),/зазор \d+,\d мм/);
   assert.equal(await side.getAttribute('data-replay-stage'),'flight');
   if(process.env.VERIFY_FOUL){
    const lens=page.locator('#labContactLens');
    assert.match((await lens.locator('figcaption').textContent())+' '+(await lens.locator('figcaption').getAttribute('title')),/Касания шаров не было/);
   }
   await page.screenshot({path:'/tmp/onbill-no-contact-side-replay.png'});
  }else{
   await at(355);
   assert.equal(await side.getAttribute('data-replay-stage'),'after-contact');
   assert.equal(await main.getAttribute('data-ball-id'),'one');
  }
  assert.equal(await main.getAttribute('data-side-radius'),ballRadius);
  await at(30);assert.equal(await main.getAttribute('data-ball-id'),'cue');
  console.log(goal+': real Slow Mo flight, physical depth / camera follow, fixed sphere size and rewind passed');
  await page.close();
 }
 }finally{await browser.close();}
})().catch(err=>{console.error(err);process.exitCode=1;});
