const assert = require('node:assert/strict');
const {chromium} = require(process.env.PLAYWRIGHT_REQUIRE || 'playwright');
const url=(process.env.APP_URL || 'http://127.0.0.1:18792/')+'?five-pocket-modes#lab';

(async()=>{
 const browser=await chromium.launch(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{});
 try{
  const page=await browser.newPage({viewport:{width:1440,height:900},serviceWorkers:'block',reducedMotion:'reduce'});
  page.setDefaultTimeout(16000);
  const errors=[];page.on('pageerror',e=>{errors.push(e.message);console.error(e.stack);});
  await page.addInitScript(()=>{
   if(sessionStorage.getItem('fivePocketTest'))return;
   sessionStorage.setItem('fivePocketTest','1');
   localStorage.setItem('onbill-session-type-v1','training');
   const xy=(x,y)=>[52+684*x/3.5,53+342*y/1.75];
   const before={cue:xy(.88,.88),one:xy(1.72,1.01)};
   sessionStorage.setItem('pantheon-lab-reload-v1',JSON.stringify({layout:before,initial:before,heading:0,
    mode:'free',power:2.5,striker:'cue',target:'',side:-.2,vertical:-.3,reality:'exact'}));
  });
  await page.goto(url,{waitUntil:'domcontentloaded'});
  const table=page.locator('#labTable'),menu=page.locator('#labPocketPlans'),status=page.locator('#labStatus');
  const ball=table.locator('#lab-one'),pocket=table.locator('[data-pocket-hit=BM]');
  await table.waitFor();
  await page.locator('#labFullscreen').click();
  await page.waitForFunction(()=>document.body.classList.contains('labImmersive'));
  const transforms=()=>page.evaluate(()=>['#lab-cue','#lab-one'].map(s=>document.querySelector(s).getAttribute('transform')));
  const start=await transforms();
  await ball.click();
  await pocket.click();
  await page.keyboard.press('Backquote');
  await menu.waitFor();
  const b=await menu.boundingBox(),s=await table.boundingBox(),c=await ball.boundingBox(),p=await pocket.boundingBox();
  assert.ok(b.x>=s.x+s.width-1 && b.x>=c.x+c.width && b.x>=p.x+p.width,JSON.stringify({b,s,c,p}));
  assert.deepEqual(await menu.locator('[data-pocket-plan-number]').evaluateAll(nodes=>nodes.map(n=>n.dataset.pocketPlanNumber)),['1','2','3','4','5']);
  await page.keyboard.press('4');
  await menu.waitFor({state:'hidden',timeout:25000});
  assert.match(await status.textContent(),/бегущим винтом/);
  assert.match(await page.locator('#labSpinValue').textContent(),/Оттяжка.*Правый винт/);
  assert.deepEqual(await transforms(),start);
  await page.keyboard.press('Space');
  await page.waitForFunction(()=>!document.querySelector('#labNext').disabled,null,{timeout:16000});
  assert.match(await page.locator('#labPocketReport').textContent(),/Луза 5/);
  await page.keyboard.press('3');
  await page.waitForFunction(()=>document.querySelector('#labStatus').textContent.includes('обратным винтом'));
  assert.match(await page.locator('#labSpinValue').textContent(),/Левый винт/);
  assert.deepEqual(await transforms(),start);
  await page.keyboard.press('2');
  await page.waitForFunction(()=>document.querySelector('#labStatus').textContent.includes('без бокового винта'));
  assert.doesNotMatch(await page.locator('#labSpinValue').textContent(),/[Лл]евый|[Пп]равый/);
  await page.keyboard.press('5');
  await menu.waitFor();
  assert.match(await menu.locator('[role=status]').textContent(),/необычные траектории/);
  await page.keyboard.press('Escape');
  await menu.waitFor({state:'hidden'});
  await page.locator('#labClear').evaluate(e=>e.click());
  const empty=await transforms();
  await table.focus();
  for(const key of ['1','2','3','4','5','Numpad2'])await page.keyboard.press(key);
  assert.deepEqual(await transforms(),empty);
  assert.ok(await menu.isHidden());
  await page.keyboard.press('Backquote');
  await page.waitForFunction(()=>document.querySelector('#labStatus').textContent.includes('Удар выставлен.'),null,{timeout:16000});
  assert.notDeepEqual(await transforms(),empty);
  assert.ok(await menu.isHidden());
  assert.deepEqual(errors,[]);
  console.log('Right dock; five numbered rows; 4 pots with right draw; 3 restores to opposite spin; 2 uses no side; 5 starts unusual search.');
 }finally{await browser.close();}
})().catch(err=>{console.error(err);process.exitCode=1;});
