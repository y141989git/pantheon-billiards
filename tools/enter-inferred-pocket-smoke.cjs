const assert=require('node:assert/strict');
const {chromium}=require(process.env.PLAYWRIGHT_REQUIRE||'playwright');
(async()=>{
 const browser=await chromium.launch(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{});
 const root=process.env.APP_URL||'http://127.0.0.1:8769/';
 try{
  let p;const errs=[];
  async function load(shot){
   if(p)await p.close();
   p=await browser.newPage({viewport:{width:1440,height:950},serviceWorkers:'block'});
   p.setDefaultTimeout(7500);p.on('pageerror',e=>errs.push(e.message));
   await p.addInitScript(s=>{
    const xy=(x,y)=>[52+x*684/3.5,53+y*342/1.75],layout={cue:xy(1.75,1.035),two:xy(1.296,.875)};
    const source={layout,initial:layout,heading:Math.atan2(.875-1.035,1.296-1.75),mode:'free',power:2.95,
     striker:'cue',target:'two',side:0,vertical:0,reality:'exact'};
    sessionStorage.setItem('pantheon-lab-reload-v1',JSON.stringify({...source,...s}));
   },shot);
   await p.goto(root+'#lab');await p.locator('#labTable circle').first().waitFor({state:'attached'});
   await p.locator('#labTable').focus();
  }
  await load({});
  const old=await p.locator('#labAngle').inputValue(),tip=await p.locator('#labTipMM').textContent();
  const strike=await p.locator('#labShotCounter').textContent();
  const started=Date.now();
  await p.keyboard.press('Enter');
  await p.locator('#labStatus').filter({hasText:'попадание подтверждено расчётом'}).waitFor().catch(async e=>{console.error(await p.locator('#labStatus').textContent());throw e});
  const status=await p.locator('#labStatus').textContent();console.log(Date.now()-started+' ms (browser round trip)',status);
  assert.match(status,/выбрана.*Луза 1/i);
  assert.equal(await p.locator('#labTarget').inputValue(),'two');
  assert.equal(await p.locator('#labPower').inputValue(),'2.95');
  assert.equal(await p.locator('#labTipMM').textContent(),tip);
  assert.equal(await p.locator('#labShotCounter').textContent(),strike);
  assert.ok(Math.abs(+await p.locator('#labAngle').inputValue()- +old)>.05);
  await p.keyboard.press('Space');
  await p.locator('#labStatus').filter({hasText:/Забито/i}).waitFor({timeout:17000});
  assert.match(await p.locator('#labPocketReport').textContent(),/Луза 1/i);
  await load({heading:0});
  await p.keyboard.press('Enter');
  await p.locator('#labStatus').filter({hasText:'Наведитесь кием'}).waitFor();
  assert.equal(await p.locator('#labAngle').inputValue(),'0');
  await load({goalTarget:'two',goalPocket:'BR',goalKind:'object'});
  await p.keyboard.press('Enter');
  await p.locator('#labStatus').filter({hasText:/Небольшой поправки не хватило/}).waitFor();
  assert.equal(await p.locator('#labAngle').inputValue(),old);
  await load({});
  await p.route('**/pocket-plan-worker.js?v=enter2',async route=>{
   await new Promise(resolve=>setTimeout(resolve,400));await route.continue();
  });
  const oldCount=await p.locator('#labShotCounter').textContent();
  await p.keyboard.press('Enter');await p.keyboard.press('Space');
  await p.locator('#labStatus').filter({hasText:'Нажмите удар после подтверждения'}).waitFor();
  await p.locator('#labStatus').filter({hasText:'попадание подтверждено расчётом'}).waitFor();
  assert.equal(await p.locator('#labShotCounter').textContent(),oldCount);
  await p.keyboard.press('Space');
  await p.locator('#labStatus').filter({hasText:/Забито/i}).waitFor({timeout:17000});
  assert.deepEqual(errs,[]);
  console.log('Auto TL, Space pot, no aimed ball, explicit BR no fallback passed');
 }finally{await browser.close();}
})().catch(err=>{console.error(err);process.exit(1);});
