const {chromium}=require(process.env.PW||'playwright');
const assert=require('node:assert/strict');
(async()=>{
 const b=await chromium.launch(process.env.CHROME?{executablePath:process.env.CHROME}:{});
 try{
  const p=await b.newPage({viewport:{width:1450,height:950},serviceWorkers:'block'});
  const errors=[];p.on('pageerror',e=>errors.push(e.message));
  await p.goto((process.env.APP||'http://127.0.0.1:8874/')+'#lab');
  await p.waitForFunction(()=>document.documentElement.dataset.onbillAppReady==='true');
  const rate=p.locator('#labReplayRate'),lens=p.locator('#labLensRate');
  assert.equal(Number(await rate.inputValue()),.5);
  assert.deepEqual(await rate.locator('option').evaluateAll(o=>o.map(x=>Number(x.value))),[.5,.25,.1]);
  await p.locator('#labStrike').click();
  await p.locator('#labReplay:enabled').waitFor({state:'visible',timeout:15000});
  await p.locator('#labReplay').click();
  await p.waitForFunction(()=>!document.querySelector('#labLensPause').disabled,{},{timeout:10000});
  assert.equal(Number(await lens.inputValue()),.5);
  const quarter=await rate.locator('option').filter({hasText:'0,25'}).getAttribute('value');
  await lens.selectOption(quarter);
  await p.waitForFunction(()=>Number(document.querySelector('#labReplayRate').value)===.25);
  assert.deepEqual(errors,[]);
  console.log('Slow Mo default 0.5x, UI and real replay controls, 0.25x change PASS');
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exit(1)});
