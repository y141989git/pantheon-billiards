const {chromium}=require(process.env.PLAYWRIGHT_REQUIRE||'playwright');
const assert=require('node:assert/strict');

(async()=>{
 const browser=await chromium.launch(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{});
 try{
  const page=await browser.newPage({viewport:{width:1440,height:900},serviceWorkers:'block',reducedMotion:'reduce'});
  page.setDefaultTimeout(9000);
  const errors=[];
  page.on('pageerror',err=>errors.push(err.message));
  await page.addInitScript(()=>{
   localStorage.setItem('onbill-session-type-v1','training');
   const layout={cue:[52+684*.9/3.5,53+342*.875/1.75]};
   sessionStorage.setItem('pantheon-lab-reload-v1',JSON.stringify({layout,initial:layout,heading:0,mode:'free',
    power:.15,striker:'cue',target:'',side:0,vertical:0,reality:'exact'}));
  });
  const url=(process.env.APP_URL||'http://127.0.0.1:18961/')+'#lab';
  const table=page.locator('#labTable'),settings=page.locator('#labSettingsToggle'),closeSettings=page.locator('#labExtrasClose');
  const group=page.getByRole('group',{name:'Профиль движка'}),base=group.getByRole('radio',{name:'Базовый'}),
   trial=group.getByRole('radio',{name:'Легенда Короны · опыт'});
  const clothes=page.locator('#labClothRoll'),raw=page.locator('#labRoll');
  const pickCloth=async value=>{
   await page.locator('#labClothToggle').click();
   await clothes.selectOption(value);
   await page.locator('#labClothClose').click();
  };
  async function checkProfile(value){
   assert.equal(Number(await raw.inputValue()),value);
   assert.equal(await clothes.inputValue(),String(value));
   assert.equal(await base.isChecked(),value===.018);
   assert.equal(await trial.isChecked(),value===.0073);
  }
  async function shoot(){
   const readShots=()=>JSON.parse(localStorage.getItem('pantheon-shots-v1')||'[]');
   const old=await page.evaluate(readShots);
   await table.focus();
   await page.keyboard.press('Space');
   await page.waitForFunction(count=>JSON.parse(localStorage.getItem('pantheon-shots-v1')||'[]').length>count,old.length,{timeout:16000});
   const shot=(await page.evaluate(readShots)).at(-1);
   return {roll:shot.before.params.roll,power:shot.before.power,rail:shot.before.params.railRestitution,slide:shot.before.params.slide,
    pocket:shot.before.params.pocketProfile,meters:(shot.after.layout.cue[0]-shot.before.layout.cue[0])*3.5/684};
  }
  await page.goto(url);
  await settings.click();
  await group.waitFor();
  await checkProfile(.018);
  assert.match(await group.textContent(),/Изменено только трение качения/);
  assert.equal(await group.getByRole('link').getAttribute('href'),'./engine-compare.html');
  await closeSettings.click();
  const standard=await shoot();

  await settings.click();
  await trial.check();
  await checkProfile(.0073);
  await page.reload();
  await settings.click();
  await checkProfile(.0073);
  await closeSettings.click();
  const experimental=await shoot();
  assert.equal(standard.roll,.018);
  assert.equal(experimental.roll,.0073);
  for(const key of ['power','rail','slide','pocket'])assert.equal(experimental[key],standard[key]);
  assert.ok(experimental.meters>standard.meters+.2,JSON.stringify({standard,experimental}));

  await pickCloth('0.013');
  await settings.click();
  await checkProfile(.013);
  assert.match(await group.getByRole('status').textContent(),/Ни один из этих профилей не выбран/);
  await closeSettings.click();

  const match=page.locator('#labMatchProfile');
  const matchChange=(el,checked)=>{el.checked=checked;el.dispatchEvent(new Event('change'));};
  await match.evaluate(matchChange,true);
  await settings.click();
  assert.ok(await trial.isDisabled());
  assert.equal(await base.isChecked(),false);
  assert.equal(await trial.isChecked(),false);
  assert.match(await group.getByRole('status').textContent(),/профиль матча/);
  await closeSettings.click();
  await match.evaluate(matchChange,false);

  await pickCloth('0.0073');
  await table.focus();
  await page.keyboard.press('f');
  await page.waitForFunction(()=>document.body.classList.contains('labImmersive'));
  await page.locator('#labFocusMenuOpen').click();
  await page.locator('#labFocusEngineProfiles').click();
  await group.waitFor();
  await checkProfile(.0073);
  await base.check();
  await checkProfile(.018);
  assert.ok(await page.evaluate(()=>document.body.classList.contains('labImmersive')));
  await page.reload();
  await settings.click();
  await checkProfile(.018);
  assert.deepEqual(errors,[]);
  console.log({standard,experimental,profile:'window, fullscreen, appearance, no false state, reload'});
 }finally{await browser.close();}
})().catch(err=>{console.error(err);process.exitCode=1;});
