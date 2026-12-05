const {chromium}=require(process.env.PW || "playwright"),assert=require('node:assert/strict');
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROME||undefined,args:['--no-sandbox']});
 for(const [mode,hold] of [['tap',45],['hold',765],['cancel',100],['unavailable',50],['mouse',50]]){
  const touch=mode!=='mouse',page=await b.newPage({viewport:touch?{width:880,height:400}:{width:1280,height:850},isMobile:touch,hasTouch:touch});page.setDefaultTimeout(7000);
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.addInitScript(mode=>{window.pulses=[];Object.defineProperty(navigator,'vibrate',{configurable:true,value:mode==='unavailable'?undefined:n=>{window.pulses.push(n);return true;}});},mode);
  await page.goto((process.env.APP||'http://127.0.0.1:8080/')+'#lab');
  if(touch)await page.locator('#labFullscreen').tap();else await page.locator('#labFullscreen').click();
  const button=page.locator('#labStrike');await button.waitFor({state:'visible'});
  const box=await button.boundingBox(),x=Math.round(box.x+box.width/2),y=Math.round(box.y+box.height/2);
  const session=await page.context().newCDPSession(page);
  const calls=()=>page.evaluate(()=>window.pulses);
  const power=()=>page.locator('#labPower').evaluate(n=>+n.value);
  const p0=await power(),m0=await page.locator('#labTable [data-ball=cue]').first().getAttribute('transform');
  if(touch)await session.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y}]});
  else{await page.mouse.move(x,y);await page.mouse.down();}
  assert.deepEqual(await calls(),touch&&mode!=='unavailable'?[12]:[]);
  await page.waitForTimeout(hold);
  if(touch)await session.send('Input.dispatchTouchEvent',{type:mode==='cancel'?'touchCancel':'touchEnd',touchPoints:[]});
  else await page.mouse.up();
  assert.deepEqual(await calls(),mode==='cancel'?[12]:touch&&mode!=='unavailable'?[12,22]:[]);
  if(mode==='hold')assert(Math.abs(p0-await power())>.1);
  if(mode==='tap')assert.equal(await power(),p0);
  await page.waitForTimeout(720);
  if(mode==='cancel')assert.equal(await page.locator('#labTable [data-ball=cue]').first().getAttribute('transform'),m0);
  else {try{await page.waitForFunction(m0=>document.querySelector('#labTable [data-ball=cue]').getAttribute('transform')!==m0,m0,{timeout:3500});}
  catch(e){console.error(mode,await page.locator('#labStatus').textContent(),await page.locator('#labPanel').getAttribute('class'),errors);throw e;}}
  assert.deepEqual(errors,[]);
  console.log(mode,await calls(),p0,await power());await page.close();
 }
 await b.close();
})().catch(e=>{console.error(e);process.exit(1)});
