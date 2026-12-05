const assert=require('node:assert/strict');
const {chromium}=require(process.env.PLAYWRIGHT_REQUIRE||'playwright');
const url=new URL('french-jaw-exercise.html',process.env.APP_URL||'http://127.0.0.1:18839/').href;
(async()=>{
 const browser=await chromium.launch(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{});
 try{
  for(const [ball,size,power] of [['super-pro-67','67','3.97'],['premier-68','68','4']]){
   const page=await browser.newPage({viewport:{width:1440,height:900},colorScheme:'dark',serviceWorkers:'block',reducedMotion:'reduce'});
   const errors=[];page.on('pageerror',err=>errors.push(err.message));
   await page.addInitScript(ball=>{localStorage.setItem('onbill-ball-set-v1',ball);localStorage.setItem('onbill-session-type-v1','training');},ball);
   await page.goto(url);
   const table=page.locator('#table'),outcome=page.locator('#outcome'),play=page.locator('#play');
   await table.locator('.trajectory').first().waitFor();
   assert.equal(await table.locator('[data-ball]').count(),2);
   assert.equal(await page.evaluate(()=>getComputedStyle(document.documentElement).colorScheme),'light');
   assert.match(await page.locator('#method').textContent(),new RegExp(size+' мм'));
   assert.match(await page.locator('#facts').textContent(),/Зазор между шарами/);
   assert.equal(await table.locator('.trajectory').count(),3);
   assert.match(await page.locator('#legend').textContent(),/Обратный винт · забит.*Без бокового · не забит.*Противоположный винт · не забит/);
   await play.click();await page.waitForFunction(()=>document.querySelector('#table').dataset.motion==='finished');
   assert.match(await outcome.textContent(),/Биток забит. Касаний губок: 3/);
   const open=page.locator('#open-sim');await open.scrollIntoViewIfNeeded();
   const scroll=await page.evaluate(()=>scrollY);await open.click();
   const frame=page.frameLocator('#academy-simulator iframe'),sim=frame.locator('body.labImmersive #labTable');
   await sim.waitFor();
   assert.equal(await page.evaluate(()=>document.fullscreenElement?.id),'academy-simulator');
   assert.equal(await frame.locator('#labPower').inputValue(),power);
   assert.equal(await frame.locator('#labPotted').textContent(),'0');
   assert.equal(await frame.locator('#labPocketProfile').inputValue(),'normal');
   assert.equal(await frame.locator('#labRubberCompression').inputValue(),'.002');
   const start=await frame.locator('#lab-cue').getAttribute('transform');
   await page.waitForTimeout(300);
   assert.equal(await frame.locator('#lab-cue').getAttribute('transform'),start);
   await sim.focus();await page.keyboard.press('Space');
   await frame.locator('#labPotted:text-is("1")').waitFor({state:'attached',timeout:13000});
   await sim.focus();await page.keyboard.press('Escape');
   await page.locator('#academy-simulator').waitFor({state:'hidden'});
   assert.equal(page.url(),url);
   assert.ok(Math.abs((await page.evaluate(()=>scrollY))-scroll)<=2);
   assert.deepEqual(errors,[]);
   console.log(size+'mm: centered setup, exact interactive results, prepared fullscreen, manual pot and Escape passed');
   await page.close();
  }
  const mobile=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true,colorScheme:'dark',serviceWorkers:'block'});
  await mobile.goto(url);
  await mobile.locator('#table .trajectory').first().waitFor();
  assert.equal(await mobile.evaluate(()=>document.documentElement.scrollWidth),390);
  await mobile.getByRole('radio',{name:'Одинаковый подвод к губке'}).check();
  await mobile.getByRole('button',{name:'Проиграть выбранный вариант'}).tap();
  await mobile.waitForFunction(()=>document.querySelector('#table').dataset.motion==='finished');
  assert.match(await mobile.locator('#outcome').textContent(),/Биток забит. Касаний губок: 4/);
  console.log('390px: light theme and isolated jaw replay passed');
 }finally{await browser.close();}
})().catch(err=>{console.error(err);process.exitCode=1;});
