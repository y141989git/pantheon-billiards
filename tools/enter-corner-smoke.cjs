const assert=require('node:assert/strict');
const {chromium}=require(process.env.PLAYWRIGHT_REQUIRE||'playwright');
(async()=>{
 const browser=await chromium.launch(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{});
 const root=process.env.APP_URL||'http://127.0.0.1:8769/';
 try{
  async function load({center=false,explicit=false,power=1.11,rail=false}={}){
   const p=await browser.newPage({viewport:{width:1440,height:950},serviceWorkers:'block'});p.setDefaultTimeout(7500);
   await p.addInitScript(({center,explicit,power,rail})=>{
    const xy=(x,y)=>[52+x*684/3.5,53+y*342/1.75],y=center ? .9 : .625;
    const layout=rail?{cue:xy(1.73,1.675),ball3:xy(1.75,.866)}:{cue:xy(.475,.900),ball3:xy(2.205,y)};
    const source={layout,initial:layout,heading:rail?Math.atan2(.866-1.675,1.75-1.73):Math.atan2(y-.900,1.73),mode:'free',power,
     striker:'cue',target:'ball3',side:0,vertical:rail ? .56 : 0,reality:'exact'};
    if(explicit)Object.assign(source,{goalTarget:'ball3',goalPocket:'TR',goalKind:'object'});
    sessionStorage.setItem('pantheon-lab-reload-v1',JSON.stringify(source));
   },{center,explicit,power,rail});
   await p.goto(root+'#lab');await p.locator('#labTable circle').first().waitFor({state:'attached'});
   await p.locator('#labTable').focus();return p;
  }
  const p=await load();
  const strike=await p.locator('#labShotCounter').textContent();
  await p.keyboard.press('Enter');
  await p.locator('#labStatus').filter({hasText:'Настройки изменены'}).waitFor();
  const status=await p.locator('#labStatus').textContent();console.log(status);
  assert.match(status,/Луза 3.*12,5 мм ниже центра/);
  assert.equal(await p.locator('#labTarget').inputValue(),'ball3');
  assert.equal(await p.locator('#labPower').inputValue(),'2.5');
  assert.match(await p.locator('#labTipMM').textContent(),/-12[.,]5 мм по вертикали/);
  assert.equal(await p.locator('#labShotCounter').textContent(),strike);
  await p.keyboard.press('Space');
  await p.locator('#labStatus').filter({hasText:/Забито/i}).waitFor({timeout:17000});
  assert.match(await p.locator('#labPocketReport').textContent(),/Луза 3/i);
  await p.close();
  const exact=await load({explicit:true,power:1.5});
  await exact.keyboard.press('Enter');
  await exact.locator('#labStatus').filter({hasText:'Сила и точка не изменены'}).waitFor();
  assert.equal(await exact.locator('#labPower').inputValue(),'1.5');
  await exact.close();
  const rail=await load({rail:true,power:2.4});
  await rail.keyboard.press('Enter');
  await rail.locator('#labStatus').filter({hasText:'Сила и точка не изменены'}).waitFor();
  assert.match(await rail.locator('#labStatus').textContent(),/Луза 2/);
  assert.equal(await rail.locator('#labPower').inputValue(),'2.4');
  await rail.close();
  const explicit=await load({explicit:true});
  await explicit.keyboard.press('Enter');
  await explicit.locator('#labStatus').filter({hasText:'Небольшой поправки не хватило'}).waitFor();
  assert.equal(await explicit.locator('#labPower').inputValue(),'1.11');
  await explicit.close();
  const cross=await load({center:true});
  await cross.keyboard.press('Enter');
  await cross.locator('#labStatus').filter({hasText:'нет подходящей лузы'}).waitFor();
  assert.equal(await cross.locator('#labPower').inputValue(),'1.11');
  console.log('TR preferred pots; rail uses fallback; exact stays unchanged; explicit lock strict; middle of short rail not inferred');
 }finally{await browser.close();}
})().catch(err=>{console.error(err);process.exit(1);});
