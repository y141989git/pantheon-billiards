const assert=require('node:assert/strict');
const {chromium}=require(process.env.PLAYWRIGHT_REQUIRE||'playwright');
const origin=process.env.APP_URL||'http://127.0.0.1:18847/';
const url=new URL('?shot-power-smoke#lab',origin).href;
(async()=>{
 const browser=await chromium.launch(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{});
 try{
  const open=()=>browser.newPage({viewport:{width:1440,height:900},serviceWorkers:'block',reducedMotion:'reduce'});
  const basic=await open(),errors=[];
  basic.on('pageerror',err=>errors.push(err.message));
  const read=page=>page.evaluate(()=>{
   const strike=document.querySelector('#labStrike'),fill=document.querySelector('#labPullFill');
   const css=getComputedStyle(strike);
   return {force:Number(document.querySelector('#labPower').value),bar:getComputedStyle(fill).backgroundColor,
    accent:strike.style.getPropertyValue('--shot-power-color'),button:css.backgroundColor,
    fillGradient:getComputedStyle(fill).backgroundImage,buttonGradient:css.backgroundImage,
    segments:[...document.querySelectorAll('#labPowerTrack > span')].map(e=>getComputedStyle(e).backgroundImage),

    disabled:strike.disabled,opacity:css.opacity,ink:css.color,outline:css.outlineWidth};
  });
  const choose=(page,value)=>page.evaluate(value=>{
   const input=document.querySelector('#labPower');input.value=value;input.dispatchEvent(new Event('input',{bubbles:true}));
  },value);
  const agree=sample=>{
   assert.equal(sample.bar,sample.button,JSON.stringify(sample));
   assert.equal(sample.opacity,'1');
  };
  await basic.goto(url);
  const table=basic.locator('#labTable'),power=basic.locator('#labPull'),strike=basic.locator('#labStrike');
  await table.waitFor();
  for(const [force,hex] of [[0,'#9bd8f6'],[1,'#9bd8f6'],[1.4,'#247849'],[2.5,'#247849'],[3,'#e1b12b'],[3.5,'#902d47'],[4.5,'#902d47']]){
   await choose(basic,force);
   const v=await read(basic);assert.equal(v.accent,hex);agree(v);
  }
  assert.equal(await basic.locator('#labPowerTrack > span').count(),9);
  const full=await read(basic);
  const colours=['rgb(199, 235, 255)','rgb(155, 216, 246)','rgb(36, 120, 73)','rgb(225, 177, 43)','rgb(144, 45, 71)'];
  assert.match(full.fillGradient,/linear-gradient\(to left/);
  const locations=colours.map(c=>full.fillGradient.indexOf(c));
  assert.ok(locations.every((x,i)=>x>=0&&(!i||x>locations[i-1])),full.fillGradient);
  assert.match(full.buttonGradient,/^linear-gradient\(164deg,/);
  assert.ok(full.segments[0].includes(colours[0])&&full.segments[8].includes(colours[4]));
  await choose(basic,2.85);
  const partial=await read(basic);
  assert.ok(partial.fillGradient.includes(colours[2])&&!partial.fillGradient.includes(colours[3]));
  assert.ok(partial.segments[5].includes(colours[2])&&partial.segments[6]==='none');
  if(process.env.PALETTE_SCREENSHOT_DIR){
   await choose(basic,4.0);
   await power.locator('..').screenshot({path:process.env.PALETTE_SCREENSHOT_DIR+'/power-gradient-light.png'});
   await basic.evaluate(()=>document.documentElement.dataset.theme='dark');
   await power.locator('..').screenshot({path:process.env.PALETTE_SCREENSHOT_DIR+'/power-gradient-dark.png'});
   await basic.evaluate(()=>document.documentElement.dataset.theme='light');
  }
  await choose(basic,1);await table.focus();await basic.keyboard.press('ArrowUp');
  assert.ok((await read(basic)).force>1);
  assert.notEqual((await read(basic)).accent,'#9bd8f6');
  await strike.focus();
  assert.ok(parseFloat((await read(basic)).outline)>=2);
  await power.scrollIntoViewIfNeeded();
  const p=await power.boundingBox();
  await basic.mouse.move(p.x+p.width*.80,p.y+p.height/2);
  await basic.mouse.down();assert.equal((await read(basic)).accent,'#9bd8f6');
  await basic.mouse.move(p.x+p.width*.15,p.y+p.height/2,{steps:8});
  const dragged=await read(basic);assert.equal(dragged.accent,'#902d47');agree(dragged);
  await basic.mouse.up();assert.deepEqual((await read(basic)).force,dragged.force);

  const dt=new Date('2026-01-01T00:00:00Z');
  await basic.clock.install({time:dt});await basic.clock.pauseAt(new Date(+dt+1000));
  await table.focus();await basic.keyboard.down('Space');
  await basic.clock.runFor(280);
  const soft=await read(basic);assert.ok(soft.force<1);assert.equal(soft.accent,'#9bd8f6');agree(soft);
  await basic.clock.runFor(1500);
  const strong=await read(basic);assert.ok(strong.force>3.5);assert.equal(strong.accent,'#902d47');agree(strong);
  assert.ok(strong.fillGradient.includes(colours[0])&&strong.fillGradient.includes(colours[4]));
  await basic.keyboard.up('Space');
  assert.equal((await read(basic)).accent,strong.accent);
  assert.equal((await read(basic)).disabled,true);
  assert.notEqual((await read(basic)).button,strong.button,'the disabled button remains muted, not brighter');
  assert.equal((await read(basic)).opacity,'1');
  assert.deepEqual(errors,[]);
  await basic.close();

  const preset=await open();
  await preset.goto(new URL('?academyShot=stop-medium',origin).href);
  await preset.locator('#labTable').waitFor();
  assert.equal((await read(preset)).force,2.16);assert.equal((await read(preset)).accent,'#247849');
  await preset.clock.install({time:dt});await preset.clock.pauseAt(new Date(+dt+1000));
  const pointerButton=preset.locator('#labStrike');
  await pointerButton.scrollIntoViewIfNeeded();
  const b=await pointerButton.boundingBox();
  await preset.mouse.move(b.x+b.width/2,b.y+b.height/2);
  await preset.mouse.down();await preset.clock.runFor(280);
  const pointerSoft=await read(preset);assert.ok(pointerSoft.force<1);agree(pointerSoft);
  await preset.clock.runFor(1030);
  const pointerMid=await read(preset);assert.ok(pointerMid.force>2.5&&pointerMid.force<3.5,JSON.stringify(pointerMid));agree(pointerMid);
  await preset.clock.runFor(340);
  const pointerStrong=await read(preset);assert.ok(pointerStrong.force>3.5);agree(pointerStrong);
  await preset.mouse.up();
  assert.equal((await read(preset)).accent,pointerStrong.accent);
  await preset.close();

  const touch=await browser.newPage({viewport:{width:844,height:390},isMobile:true,hasTouch:true,serviceWorkers:'block',reducedMotion:'reduce'});
  await touch.goto(url);
  await touch.locator('#labTable').waitFor();
  await touch.locator('#labFullscreen').tap();
  await touch.waitForFunction(()=>document.body.classList.contains('labImmersive'));
  await touch.locator('#labQuietToggleMobile').tap();
  const quiet=touch.locator('#labQuietStrike #labStrike');
  await quiet.waitFor();
  for(const [force,hex] of [[.7,'#9bd8f6'],[2.5,'#247849'],[3,'#e1b12b'],[3.7,'#902d47']]){
   await choose(touch,force);const v=await read(touch);
   assert.equal(v.accent,hex);agree(v);
  }
  await touch.close();
  console.log('Selected, dragged, keyboard and mouse charge, muted disabled, preset and compact table-only power colours: passed.');
 }finally{await browser.close();}
})().catch(err=>{console.error(err);process.exitCode=1;});
