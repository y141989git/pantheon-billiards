const {chromium}=require(process.env.PW||'playwright'),assert=require('node:assert/strict');
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROME||undefined,args:['--no-sandbox']});
 for(const [width,height] of [[880,400],[740,320],[393,852]]){
  const p=await b.newPage({viewport:{width,height},hasTouch:true,isMobile:true});
  const errors=[];p.on('pageerror',e=>errors.push(e.message));p.setDefaultTimeout(7500);
  await p.goto((process.env.APP||'http://127.0.0.1:8080/')+'#lab');
  await p.getByRole('button',{name:'Горизонтальный режим симулятора'}).tap();
  const strike=p.locator('#labTipPopup>#labStrike'),meter=p.locator('#labPhoneCharge');await strike.waitFor();
  await p.waitForFunction(()=>document.getElementById('labStrike').dataset.phoneForce);
  assert.match(await strike.getAttribute('data-phone-force'),/^Сила 2,5$/);
  assert(!(await p.locator('#labMouseStrokePanel').isVisible()));assert(!(await p.locator('#labPull').isVisible()));
  assert(!(await meter.isVisible()));
  const r=await strike.boundingBox(),x=Math.round(r.x+r.width/2),y=Math.round(r.y+r.height/2),cdp=await p.context().newCDPSession(p);
  const touch=(type)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchStart'?[{x,y}]:[]});
  await touch('touchStart');assert(!(await meter.isVisible()));
  await meter.waitFor();await p.waitForTimeout(560);
  const charge=await meter.boundingBox(),force=Number(await p.locator('#labPower').inputValue());
  console.log(width,height,'force',force,'meter',Math.round(charge.x),Math.round(charge.y));
  assert(force>0&&force<2.5);
  assert(charge.x>=0&&charge.y>=0&&charge.x+charge.width<=width+.1&&charge.y+charge.height<=height+.1);
  if(width>height)assert(charge.y+charge.height<y);else assert(charge.x>x); // CSS rotated, local up points right
  await touch('touchEnd');assert(!(await meter.isVisible()));
  assert.match(await strike.getAttribute('data-phone-force'),/^Сила \d/);
  assert.deepEqual(errors,[]);
  await p.close();
 }
 await b.close();
})().catch(e=>{console.error(e);process.exit(1)});
