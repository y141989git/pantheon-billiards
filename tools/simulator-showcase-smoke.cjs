const assert=require('node:assert/strict'),{chromium}=require(process.env.PW||'playwright');
const origin=process.env.APP||'http://127.0.0.1:8769/';
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME,args:['--no-sandbox']});
 try{
  const p=await browser.newPage({viewport:{width:1440,height:940},serviceWorkers:'block'});p.setDefaultTimeout(16000);
  const errors=[];p.on('pageerror',e=>errors.push(e.message));
  await p.goto(origin+'academy.html#lesson');
  await p.getByRole('button',{name:'Меню сайта',exact:true}).waitFor();
  await p.evaluate(()=>scrollTo(0,1250));
  const top=await p.locator('header[data-onbill-site-header]').boundingBox();
  assert(top&&Math.abs(top.y)<3,JSON.stringify(top));
  const topNav=p.locator('header[data-onbill-site-header] .onbUnifiedSimulators a');
  await topNav.click();
  const landing=p.locator('#simulatorLanding'),lab=p.locator('#labPanel');
  await landing.waitFor();assert(!await lab.isVisible());
  assert.equal(await p.locator('#poolPanel').isVisible(),false);
  assert.match(await landing.textContent(),/Русский бильярд/);
  assert.match(await landing.textContent(),/Американский пул/);
  assert(await landing.locator('article').count()>3);
  assert.match(p.url(),/#simulator$/);
  await p.locator('#labFullscreen').click();
  await p.locator('body.labImmersive').waitFor();
  assert(!await landing.isVisible());assert(await lab.isVisible());
  await p.keyboard.press('Escape');
  await landing.waitFor();
  await p.locator('#onbPoolFullscreen').click();
  await p.locator('body.poolImmersive').waitFor();
  assert(!await landing.isVisible());
  await p.locator('#poolExitFullscreen').click();
  await landing.waitFor();
  assert.deepEqual(errors,[]);
  console.log('sticky Academy header, no tabletop on showcase, Russian/pool fullscreen and return');
 }finally{await browser.close();}
})().catch(err=>{console.error(err);process.exit(1);});
