const assert=require('node:assert/strict');
const {chromium}=require(process.env.PLAYWRIGHT_REQUIRE||'playwright');
(async()=>{
 const browser=await chromium.launch(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{});
 try{
  for(const ballSet of ['super-pro-67','premier-68']){
  const p=await browser.newPage({viewport:{width:1440,height:900},serviceWorkers:'block'});
  await p.addInitScript(ballSet=>{localStorage.setItem('onbill-session-type-v1','training');localStorage.setItem('onbill-ball-set-v1',ballSet);},ballSet);
  await p.goto(new URL('academy.html#yura-comments',process.env.APP_URL||'http://127.0.0.1:8769/').href);
  await p.locator('#yura-object-standard-half-tip .yura-launch').click();
  const f=p.frameLocator('#academy-simulator iframe'),s=f.locator('#labTable');
  await s.waitFor();assert.equal(await f.locator('#labPower').inputValue(),'2.5');
  assert.match(await f.locator('#labTipMM').textContent(),/12[,.][567]/);
  assert.equal(await f.locator('#labPotted').textContent(),'0');
  await s.focus();await p.keyboard.press('Space');
  await f.locator('#labPotted:text-is("1")').waitFor({state:'attached'});
  await f.locator('#labStatus:text-matches("Белый 2|Забито","i")').waitFor({state:'attached'});
  await s.focus();await p.keyboard.press('Escape');
  await p.locator('#academy-simulator').waitFor({state:'hidden'});
  await p.close();
  console.log(ballSet+': coach card loads 2.5 and the full-tip exercise, then #2 pots');
  }
 }finally{await browser.close();}
})().catch(err=>{console.error(err);process.exitCode=1;});
