const assert=require('node:assert/strict');
const {chromium}=require(process.env.PLAYWRIGHT_REQUIRE||'playwright');
const url=(process.env.APP_URL||'http://127.0.0.1:18823/')+'?test=popup-drag#lab';

(async()=>{
 const browser=await chromium.launch(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{});
 try{
  const page=await browser.newPage({viewport:{width:1440,height:900},serviceWorkers:'block',reducedMotion:'reduce'});
  const errors=[];page.on('pageerror',err=>errors.push(err.message));
  await page.goto(url,{waitUntil:'domcontentloaded'});
  await page.locator('#labTable').waitFor();
  const rect=async(locator)=>locator.evaluate(n=>n.getBoundingClientRect().toJSON());
  const titlePoint=async(head)=>{
   const {x,y,width,height}=await rect(head);
   return [x+Math.min(width/2,80),y+height/2];
  };
  async function dragPopup(popup,head,dx=-100,dy=35){
   await popup.waitFor();await head.waitFor();await head.scrollIntoViewIfNeeded();
   const before=await rect(popup),[x,y]=await titlePoint(head);
   await page.mouse.move(x,y);await page.mouse.down();
   await page.mouse.move(x+dx,y+dy,{steps:10});await page.mouse.up();
   assert.ok(await popup.isVisible(),'dragging must not close a popup');
   const after=await rect(popup);
   assert.ok(Math.abs(after.x-before.x)>35,`did not move: ${await popup.getAttribute('id')}`);
   assert.equal(await popup.evaluate(n=>Object.hasOwn(n.dataset,'popupMoved')),true);
   assert.ok(after.x>=-1&&after.right<=page.viewportSize().width+1,JSON.stringify(after));
   return before;
  }
  async function closed(popup){
   await popup.waitFor({state:'hidden'});
   assert.equal(await popup.evaluate(n=>Object.hasOwn(n.dataset,'popupMoved')),false);
  }
  const rectangle=page.locator('#labTable [data-pocket-hit=TM]');
  const plans=page.locator('#labPocketPlans'),head=plans.locator('.labPlanHeading strong');
  await rectangle.dblclick({force:true});
  await plans.waitFor();
  const initial=await dragPopup(plans,head,-146,46);
  assert.equal(await plans.evaluate(n=>n.matches(':modal')),true,'native dialog stays modal');
  const [resetX,resetY]=await titlePoint(head);await page.mouse.dblclick(resetX,resetY);
  assert.ok(Math.abs((await rect(plans)).x-initial.x)<1,'title double click resets position');
  await dragPopup(plans,head,-134,49);
  await page.keyboard.press('Escape');
  await closed(plans);
  await rectangle.dblclick({force:true});
  await plans.waitFor();
  assert.ok(Math.abs((await rect(plans)).x-initial.x)<1,'reopening must use anchor again');
  await plans.getByRole('button',{name:'Закрыть варианты удара'}).click();await closed(plans);

  await page.locator('#labSettingsToggle').click();
  const settings=page.locator('#labExtras');
  await dragPopup(settings,settings.locator('.labExtrasHead strong'),-86,25);
  await settings.locator('#labCushionPreset').selectOption('worn');
  assert.equal(await settings.locator('#labCushionPreset').inputValue(),'worn');
  await settings.locator('#labExtrasClose').click();await closed(settings);

  await page.locator('#labClothToggle').click();
  const cloth=page.locator('#labClothMenu');
  await dragPopup(cloth,cloth.locator('.labExtrasHead strong'),-84,40);
  await cloth.locator('#labClothClose').click();await closed(cloth);

  await page.locator('#labPositionArchive').click();
  const archive=page.locator('#labPositionDialog');
  await dragPopup(archive,archive.locator('.labExtrasHead strong'),115,30);
  await archive.locator('#labArchiveClose').click();await closed(archive);
  await page.locator('#labMixedToggle').click();
  const mixed=page.locator('#labMixedShelf');
  await dragPopup(mixed,mixed.locator('.labMixedHead h2'),-110,55);
  await mixed.locator('#labMixedClose').click();await closed(mixed);

  await page.locator('.labGameNav [data-lab-music]').click();
  const sounds=page.locator('#labSoundPanel');
  await dragPopup(sounds,sounds.locator('.labSoundHead h2'),99,27);
  await sounds.getByRole('button',{name:'Закрыть звуки'}).click();await closed(sounds);

  await page.locator('#labTable').focus();await page.keyboard.press('f');
  await page.waitForFunction(()=>document.body.classList.contains('labImmersive'));
  await rectangle.dblclick({force:true});
  await dragPopup(plans,head,-146,46);
  await page.keyboard.press('Escape');
  await closed(plans);
  assert.equal(await page.evaluate(()=>document.body.classList.contains('labImmersive')),true);

  assert.deepEqual(errors,[]);

  const mobile=await browser.newPage({viewport:{width:390,height:844},serviceWorkers:'block',isMobile:true,hasTouch:true});
  await mobile.goto(url,{waitUntil:'domcontentloaded'});
  const mobilePocket=mobile.locator('#labTable [data-pocket-hit=TM]');
  await mobilePocket.tap({force:true});await mobilePocket.tap({force:true});
  const mobilePlans=mobile.locator('#labPocketPlans');
  await mobilePlans.waitFor();
  const mobileRect=await rect(mobilePlans);
  assert.ok(mobileRect.x>=0&&mobileRect.right<=390&&mobileRect.bottom<=844,JSON.stringify(mobileRect));
  assert.equal(await mobilePlans.evaluate(n=>Object.hasOwn(n.dataset,'popupMoved')),false);
  await mobilePlans.getByRole('button',{name:'Закрыть варианты удара'}).tap();
  await closed(mobilePlans);
  console.log('Pocket variants (mouse drag, restore, Esc, close), settings, table appearance, archive, mixed balls, sounds, fullscreen and touch pocket menu: passed.');
 }finally{await browser.close();}
})().catch(err=>{console.error(err);process.exitCode=1;});
