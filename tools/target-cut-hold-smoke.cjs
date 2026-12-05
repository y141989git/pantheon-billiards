const assert=require('node:assert/strict');
const {chromium}=require(process.env.PLAYWRIGHT_REQUIRE||'playwright');
const url=(process.env.APP_URL||'http://127.0.0.1:18831/')+'?test=target-lock#lab';
(async()=>{
 const browser=await chromium.launch(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{});
 try{
  const page=await browser.newPage({viewport:{width:1440,height:900},serviceWorkers:'block',reducedMotion:'reduce'});
  const errors=[];page.on('pageerror',err=>{errors.push(err.message);console.error(err.stack);});
  const table=page.locator('#labTable');
  const layout={cue:[230,210],one:[400,260],two:[310,150]};
  const wanted=-.42;
  async function load(side=0){
   await page.goto(url,{waitUntil:'domcontentloaded'});
   await table.waitFor();
   await page.evaluate(async({layout,wanted,side})=>{
    const ph=await import('./physics-russian.js?v=245'),S=684/3.5,r=.0335;
    const cfg={radius:r,mass:.256,ballSet:'super-pro-67',squirtDegrees:1.8,railCueAssist:true};
    const balls=Object.entries(layout).map(([id,[x,y]])=>({id,x:(x-52)/S,y:(y-53)/S}));
    const cue=balls[0],one=balls[1],a=ph.cutAim([cue.x,cue.y],[one.x,one.y],r,wanted);
    const heading=ph.compensateCueHeading(cue,a.angle,Math.hypot(a.ghost[0]-cue.x,a.ghost[1]-cue.y),2.16,0,side,cfg);
    localStorage.setItem('onbill-session-type-v1','training');
    sessionStorage.setItem('pantheon-lab-reload-v1',JSON.stringify({layout,initial:layout,heading,
     mode:'free',power:2.16,striker:'cue',target:'one',side,vertical:0,reality:'exact',params:cfg}));
   },{layout,wanted,side});
   await page.goto(url.replace('target-lock','target-lock-'+Date.now()),{waitUntil:'domcontentloaded'});
   await table.waitFor();
   await table.focus();
  }
  async function scene(integrate=false){
   return await page.evaluate(async integrate=>{
    const s=JSON.parse(localStorage.getItem('pantheon-free-table-v1'));
    const a=s.angle*Math.PI/180,ph=await import('./physics-russian.js?v=245'),S=684/3.5,r=.0335;
    const hit=integrate?ph.cueApproachContact(Object.entries(s.layout).map(([id,[x,y]])=>({id,x:(x-52)/S,y:(y-53)/S})),
     s.striker,a,Number(s.power),s.vertical,s.side,{radius:r,mass:.256,ballSet:'super-pro-67',squirtDegrees:1.8,railCueAssist:true}):
     ph.firstAimContact(s.layout,s.striker,a,r*S);
    return {...s,offset:hit?.offset,first:hit?.id,cutLabel:document.querySelector('#labCutValue').textContent};
   },integrate);
  }
  const screen=async([x,y])=>table.evaluate((svg,[x,y])=>{
   const p=new DOMPoint(x,y).matrixTransform(svg.getScreenCTM());return [p.x,p.y];
  },[x,y]);
  const move=async p=>page.mouse.move(...await screen(p),{steps:10});
  const drag=async(from,to)=>{await move(from);await page.mouse.down();await move(to);await page.mouse.up();};
  await load();
  const before=await scene();
  await page.keyboard.down('x');
  assert.equal(await table.getAttribute('data-target-aim-lock'),'one');
  await move([440,310]);
  assert.deepEqual((await scene()).layout,before.layout,'hover alone must not move any ball');
  await drag(layout.two,[295,125]);
  assert.deepEqual((await scene()).layout,before.layout,'off-target drag must not move or select that ball');
  await drag(layout.one,[450,315]);
  const moved=await scene();
  assert.ok(Math.hypot(moved.layout.one[0]-450,moved.layout.one[1]-315)<.01,JSON.stringify(moved.layout));
  assert.deepEqual(moved.layout.cue,before.layout.cue);
  assert.deepEqual(moved.layout.two,before.layout.two);
  assert.equal(moved.target,'one');assert.equal(moved.first,'one');
  assert.ok(Math.abs(moved.offset-before.offset)<.00001);
  assert.ok(Math.abs(moved.angle-before.angle)>5);
  assert.equal(moved.cutLabel,before.cutLabel);
  // A target drag aiming behind the blocker must leave a valid, unblocked
  // position and never silently switch the selected target.
  await drag(moved.layout.one,[390,90]);
  const blocked=await scene();
  assert.equal(blocked.first,'one');assert.equal(blocked.target,'one');
  assert.ok(Math.hypot(blocked.layout.one[0]-390,blocked.layout.one[1]-90)>2);
  assert.ok(Math.abs(blocked.offset-before.offset)<.00001);
  await move(blocked.layout.one);await page.mouse.down();
  await page.keyboard.up('x');assert.equal(await table.getAttribute('data-target-aim-lock'),null);
  await move([470,260]);await page.mouse.up();
  assert.deepEqual((await scene()).layout,blocked.layout,'releasing X mid-drag must end the gesture');
  assert.equal(await page.locator('#labPocketPlans').evaluate(el=>el.open),false);
  assert.equal(await page.locator('#labNext').isDisabled(),true);

  await load(.44);
  const spinBefore=await scene(true);
  assert.equal(spinBefore.first,'one');
  // Key dispatch uses the actual Russian keyboard glyph, not a Latin alias.
  await table.evaluate(t=>t.dispatchEvent(new KeyboardEvent('keydown',{key:'ч',code:'KeyX',bubbles:true})));
  assert.equal(await table.getAttribute('data-target-aim-lock'),'one');
  await drag(layout.one,[450,315]);
  await table.evaluate(t=>t.dispatchEvent(new KeyboardEvent('keyup',{key:'ч',code:'KeyX',bubbles:true})));
  const spinAfter=await scene(true);
  assert.equal(spinAfter.first,'one');
  assert.ok(Math.hypot(spinAfter.layout.one[0]-450,spinAfter.layout.one[1]-315)<.01,JSON.stringify(spinAfter.layout));
  assert.deepEqual(spinAfter.layout.cue,spinBefore.layout.cue);
  assert.ok(Math.abs(spinAfter.offset-spinBefore.offset)<.009,`${spinBefore.offset} vs ${spinAfter.offset}`);
  assert.equal(spinAfter.side,spinBefore.side);assert.equal(spinAfter.power,spinBefore.power);
  assert.equal(await table.getAttribute('data-target-aim-lock'),null);
  assert.deepEqual(errors,[]);
  console.log('X / Ч: fixed cue and signed cut, target-only drag, blocked position, key release, and actual spin trajectory passed.');
 }finally{await browser.close();}
})().catch(err=>{console.error(err);process.exitCode=1;});
