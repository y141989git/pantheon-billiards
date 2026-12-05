const assert=require('node:assert/strict');
const {chromium}=require(process.env.PLAYWRIGHT_REQUIRE||'playwright');
const url=(process.env.APP_URL||'http://127.0.0.1:8769/')+'academy.html#yura-comments';
(async()=>{
 const browser=await chromium.launch(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{});
 try{
  for(const width of [1440,390,320]){
   const page=await browser.newPage({viewport:{width,height:900},colorScheme:'dark',serviceWorkers:'block'});
   await page.addInitScript(()=>localStorage.setItem('pantheon-theme-v1','dark'));
   await page.goto(url,{waitUntil:'domcontentloaded'});
   const section=page.locator('#yura-comments'),terms=section.locator('.yura-comment:not([hidden])');
   await terms.first().waitFor({timeout:8000});
   assert.ok(await terms.count()>=45);
   const full=await terms.count();
   assert.equal(await terms.locator('svg.yura-table-picture').count(),full);
   assert.equal(await terms.locator('button.yura-launch').count(),full);
   const input=section.locator('input');
   await input.fill('свояк в середину');
   assert.equal(await terms.count(),2);
   await input.fill('15:58');
   assert.equal(await terms.count(),1);
   assert.match(await terms.first().textContent(),/Сталев/);
   await input.fill('неизвестное слово');
   assert.equal(await terms.count(),0);
   await input.clear();
   assert.equal(await terms.count(),full);
   await page.locator('#academyMenuToggle').click();
   await page.locator('#academyMenu [href="#methods"]').click();
   await page.locator('#methods').waitFor();
   await page.locator('#academyMenuToggle').click();
   await page.locator('#academyMenu [href="#official-rules"]').click();
   await page.locator('#official-rules').waitFor();
   assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=document.documentElement.clientWidth));
   assert.equal(await page.evaluate(()=>getComputedStyle(document.documentElement).colorScheme),'light');
   assert.equal(await page.evaluate(()=>localStorage.getItem('pantheon-theme-v1')),'dark');
   if(width===1440){
     await page.locator('#yura-middle-running .yura-launch').scrollIntoViewIfNeeded();
     const before=await page.evaluate(()=>[location.href,scrollY]);
     await page.locator('#yura-middle-running .yura-launch').click();
     const frame=page.frameLocator('#academy-simulator iframe');
     await frame.locator('body.labImmersive #labTable').waitFor();
     assert.equal(await page.evaluate(()=>document.fullscreenElement?.id),'academy-simulator');
     const expected=await page.evaluate(async()=>((await (await fetch('./academy-yura-notes.local.json')).json()).cards.find(c=>c.id==='middle-running').position.power));
     assert.equal(await frame.locator('#labPower').inputValue(),String(expected));
     await frame.locator('#labTable').focus();
     await page.keyboard.press('Escape');
     await page.locator('#academy-simulator').waitFor({state:'hidden'});
     const after=await page.evaluate(()=>[location.href,scrollY]);
     assert.equal(after[0],before[0]);
     assert.ok(Math.abs(after[1]-before[1])<=2);
   }
   console.log(width+': light Academy, '+full+' structured comments, filtering and navigation passed');
   await page.close();
  }
 }finally{await browser.close();}
})().catch(err=>{console.error(err);process.exitCode=1;});
