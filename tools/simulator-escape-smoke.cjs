const assert=require('node:assert/strict');
const {chromium}=require(process.env.PLAYWRIGHT_REQUIRE||'playwright');
const root=process.env.APP_URL||'http://127.0.0.1:8769/';
(async()=>{
 const browser=await chromium.launch(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{});
 try{
  const page=await browser.newPage({viewport:{width:1440,height:900},serviceWorkers:'block'});
  page.setDefaultTimeout(9000);
  await page.addInitScript(()=>{
   const to=(x,y)=>[52+x*684/3.5,53+y*342/1.75],layout={cue:to(1.77,.93),one:to(1.77,.14)};
   localStorage.setItem('onbill-session-type-v1','training');
   sessionStorage.setItem('pantheon-lab-reload-v1',JSON.stringify({layout,initial:layout,heading:-Math.PI/2,mode:'free',power:3,
    striker:'cue',target:'one',side:0,vertical:0,reality:'exact'}));
  });
  await page.goto(root+'#lab');
  const table=page.locator('#labTable'),review=page.locator('#labMissReview'),cut=page.locator('#labCutPanel'),tip=page.locator('#labTipLarge');
  const on=()=>page.evaluate(()=>document.body.classList.contains('labImmersive'));
  await table.focus();await page.keyboard.press('f');await page.waitForFunction(()=>document.body.classList.contains('labImmersive'));
  const checkGeometry=()=>Promise.all([table,cut,tip].map(c=>c.boundingBox()));
  const before=await checkGeometry();
  await table.focus();await page.keyboard.press('Space');await review.waitFor({state:'visible',timeout:17000});
  assert.equal(await review.getAttribute('data-outcome'),'miss');
  assert.match(await review.textContent(),/Почему не забил/);
  assert.equal(await review.evaluate(el=>getComputedStyle(el).position),'fixed');
  const during=await checkGeometry();
  for(let i=0;i<before.length;i++)for(const p of ['x','y','width','height'])assert.ok(Math.abs(before[i][p]-during[i][p])<=2,JSON.stringify({before,during}));
  const replayRail=page.locator('#labRailReplay');
  await page.keyboard.press('Escape');
  await review.waitFor({state:'hidden'});assert.equal(await on(),true);
  assert.ok(await replayRail.isVisible(),'closing just the toast leaves the actual replay available');

  const ready=page.locator('#labReadyCatalog');
  await page.locator('#labReadyToggle').evaluate(el=>el.click());await ready.waitFor();
  await page.keyboard.press('Escape');await ready.waitFor({state:'hidden'});assert.equal(await on(),true);
  const clothes=page.locator('#labClothMenu');
  await page.locator('#labClothToggle').evaluate(el=>el.click());await clothes.waitFor();
  await page.keyboard.press('Escape');await clothes.waitFor({state:'hidden'});assert.equal(await on(),true);
  const anchor=page.locator('#labAnchorMenu');
  await page.locator('[data-pocket-hit=BR]').click({button:'right'});await anchor.waitFor();
  await page.keyboard.press('Escape');await anchor.waitFor({state:'hidden'});assert.equal(await on(),true);

  await replayRail.click();const dock=page.locator('#labReplayDock');await dock.waitFor();
  const menu=page.locator('#labReplaySideLens details').first();
  await menu.locator('summary').click();assert.ok(await menu.getAttribute('open')!==null);
  await page.keyboard.press('Escape');assert.equal(await menu.getAttribute('open'),null);assert.ok(await dock.isVisible());
  await page.keyboard.press('Escape');await dock.waitFor({state:'hidden'});assert.equal(await on(),true);assert.ok(await review.isHidden());
  await page.keyboard.press('Escape');await page.waitForFunction(()=>!document.body.classList.contains('labImmersive'));
  console.log('Miss popup keeps table, cut and tip stable; Escape closes popup, catalog, appearance, rail menu and replay before fullscreen.');
 }finally{await browser.close();}
})().catch(err=>{console.error(err);process.exitCode=1;});
