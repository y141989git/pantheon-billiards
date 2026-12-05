const assert=require('node:assert/strict');
const {chromium}=require(process.env.PLAYWRIGHT_REQUIRE||'playwright');
const root=process.env.APP_URL||'http://127.0.0.1:8769/';
(async()=>{
 const browser=await chromium.launch(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{});
 try{
 for(const [width,height,file] of [[1440,800,'#lab'],[390,844,'#lab'],[390,844,'academy.html']]){
  const page=await browser.newPage({viewport:{width,height},colorScheme:'dark',serviceWorkers:'block',reducedMotion:'reduce'});
  await page.goto(root+file);
  const menu=page.locator('.onbSiteMenu'),toggle=page.getByRole('button',{name:'Меню сайта'});
  if(file==='#lab'){
   assert.equal(await page.locator('.siteTagline').textContent(),'ИИ-симулятор бильярда');
   assert.equal(await toggle.evaluate(el=>getComputedStyle(el).color),'rgb(255, 255, 255)');
  }
  assert.equal(await toggle.locator('svg circle').count(),0);
  await toggle.focus();await page.keyboard.press('ArrowDown');await menu.waitFor();
  assert.equal(await menu.evaluate(el=>getComputedStyle(el).colorScheme),'light');
  assert.match(await menu.evaluate(el=>getComputedStyle(el).backgroundImage),/linear-gradient/);
  const links=menu.getByRole('link');
  assert.equal(await links.count(),8);
  assert.match(await page.evaluate(()=>document.activeElement?.textContent),/Онлайн-академия/);
  await page.keyboard.press('ArrowDown');
  assert.match(await page.evaluate(()=>document.activeElement?.textContent),/Симулятор/);
  await page.keyboard.press('End');
  assert.match(await page.evaluate(()=>document.activeElement?.textContent),/Официальные правила/);
  await page.keyboard.press('Escape');
  assert.ok(await menu.isHidden());
  assert.equal(await toggle.evaluate(el=>document.activeElement===el),true);
  await toggle.click();await menu.waitFor();await menu.getByRole('link',{name:'Настройки'}).hover();
  assert.notEqual(await menu.getByRole('link',{name:'Настройки'}).evaluate(el=>getComputedStyle(el).backgroundColor),'rgba(0, 0, 0, 0)');
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=document.documentElement.clientWidth));
  await page.close();
 }
 console.log('Light global menu, desktop/mobile label, pointer and keyboard states: passed');
 }finally{await browser.close();}
})().catch(err=>{console.error(err);process.exitCode=1;});
