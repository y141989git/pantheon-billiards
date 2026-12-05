const assert=require('node:assert/strict');
const {chromium}=require(process.env.PLAYWRIGHT_REQUIRE||'playwright');
const origin=process.env.APP_URL||'http://127.0.0.1:18856/';
(async()=>{
 const browser=await chromium.launch(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{});
 try{
 for(const [width,height,touch,quiet] of [[1440,900,false,false],[390,844,true,false],[1440,900,false,true]]){
  const page=await browser.newPage({viewport:{width,height},hasTouch:touch,isMobile:touch,serviceWorkers:'block',reducedMotion:'reduce'});
  const errors=[];page.on('pageerror',err=>errors.push(err.message));
  const setup=new URL('?cut-card=setup#lab',origin);
  await page.goto(setup.href);await page.locator('#labTable').waitFor();
  await page.evaluate(()=>{
   localStorage.setItem('onbill-cut-projection-v1','level');
   const layout={cue:[130,203],one:[592,207]};
   sessionStorage.setItem('pantheon-lab-reload-v1',JSON.stringify({layout,initial:layout,heading:Math.atan2(4,462)+.009,
    mode:'free',power:2.16,striker:'cue',target:'one',side:0,vertical:0,reality:'exact'}));
  });
  await page.goto(new URL('?cut-card=view#lab',origin).href);await page.locator('#labTable').waitFor();
  if(quiet){
   await page.locator('#labFullscreen').evaluate(e=>e.click());
   await page.locator('#labQuietToggle').evaluate(e=>e.click());
  }
  const card=page.locator(quiet?'#labQuietCut':'#labCutPanel');
  const graphic=page.locator(quiet?'#labQuietCutGraphic':'#labCutGraphic');
  const cut=page.locator(quiet?'#labQuietCutValue':'#labCutValue');
  const distance=card.locator('.labCutDistanceValue'),projection=card.locator('.labCutProjection');
  const bounds=async l=>l.evaluate(e=>e.getBoundingClientRect().toJSON());
  const geometry=async()=>[await card.evaluate(e=>[e.offsetWidth,e.offsetHeight]),await graphic.evaluate(e=>{
   const r=e.getBoundingClientRect();return [r.width,r.height];
  })];
  const size=await geometry();
  assert.equal(await graphic.getAttribute('data-cut-view'),'level');
  const distanceText=await distance.textContent();
  assert.match(distanceText,/^2,3\d м$/);
  for(const [view,radius] of [['depth',25],['level',32]]){
   const label=projection.locator('label').filter({has:page.locator('input[value='+view+']')});
   if(touch)await label.tap();else await label.click();
   assert.equal(await graphic.getAttribute('data-cut-view'),view);
   assert.equal(Number(await graphic.locator('circle[id]').getAttribute('r')),radius);
   if(view==='depth'){
    const objectR=Number(await graphic.locator('circle:not([id])').getAttribute('r'));
    assert.ok(objectR>10,objectR);
   }
   assert.deepEqual(await geometry(),size,'toggling projection must not resize the card or graphic');
   assert.match(await cut.textContent(),/^\d+%$/);
   assert.equal(await distance.textContent(),distanceText);
   const [c,d,outer,toggles,pctFont,toggleFont]=await Promise.all([
     bounds(cut),bounds(distance),bounds(card),bounds(projection),
     cut.evaluate(e=>parseFloat(getComputedStyle(e).fontSize)),
     projection.locator('label').first().evaluate(e=>parseFloat(getComputedStyle(e).fontSize))
   ]);
   assert.ok(d.top>=c.bottom-.2&&Math.abs(d.right-c.right)<8,JSON.stringify({c,d}));
   assert.ok(d.right<=outer.right+1&&toggles.bottom<=outer.bottom+1);
   assert.ok(pctFont>=15&&toggleFont<=11&&pctFont>toggleFont);
   if(view==='depth'&&process.env.CUT_SCREENSHOT_DIR&&quiet){
    await card.screenshot({path:process.env.CUT_SCREENSHOT_DIR+'/onbill-cut-card-depth.png'});
   }
  }
  assert.deepEqual(errors,[]);
  console.log(width+'px '+(quiet?'quiet':'regular')+': stable card '+JSON.stringify(size[0])+' and readable projection');
  await page.close();
 }
 }finally{await browser.close();}
})().catch(err=>{console.error(err);process.exitCode=1;});
