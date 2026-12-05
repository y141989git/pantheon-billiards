const assert=require('node:assert/strict'),{chromium}=require(process.env.PW||'playwright');
const local=process.env.APP||'http://127.0.0.1:8769/';
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME,args:['--no-sandbox']});
 const {MODEL,pocketAim,pocketGeometry}=await import('../physics-russian.js');
 // Approximate centers on the report. Use the actual geometric pot axis so
 // the same fixture can compare assist on/off without different initial aim.
 const balls={cue:[1.594,.9466],one:[1.012,.5489]},p=pocketGeometry(MODEL).find(p=>p.id==='TL');
 const shot=pocketAim(balls,'cue','one',[p.x,p.y],.0335);
 assert.equal(shot.error,undefined);
 const angle=shot.angle??Math.atan2(shot.ghost[1]-balls.cue[1],shot.ghost[0]-balls.cue[0]);
 for(const key of ['ArrowLeft','ArrowRight']){
  let bare=0;
  for(const on of [false,true]){
   const page=await browser.newPage({viewport:{width:1440,height:920},serviceWorkers:'block'});page.setDefaultTimeout(12000);
   const errors=[];page.on('pageerror',e=>errors.push(e.message));
   await page.addInitScript(({balls,angle,on})=>{
    const xy=([x,y])=>[52+x*684/3.5,53+y*342/1.75],layout=Object.fromEntries(Object.entries(balls).map(([id,a])=>[id,xy(a)]));
    localStorage.setItem('onbill-aim-assist-v1',on?'on':'off');
    localStorage.setItem('onbill-guide-mode-v2','full');localStorage.setItem('onbill-session-type-v1','training');
    sessionStorage.setItem('pantheon-lab-reload-v1',JSON.stringify({layout,initial:layout,heading:angle,power:2.5,mode:'free',striker:'cue',target:'one',side:0,vertical:0,reality:'exact',immersive:true}));
   },{balls,angle,on});
   await page.goto(local+'#lab');await page.waitForFunction(()=>document.documentElement.dataset.onbillAppReady==='true');
   await page.locator('#labTable').focus();
   const angleNow=()=>page.locator('#labTable [data-turn="front"]').evaluate(n=>{
    const v=k=>Number(n.getAttribute(k));
    return Math.atan2(v('y2')-v('y1'),v('x2')-v('x1'))*180/Math.PI;
   }),initial=await angleNow();
   await page.keyboard.press(key);
   const delta=Math.abs(await angleNow()-initial);
   if(!on)bare=delta;
   else{
    assert(delta>0&&delta<bare*.72,`near pocket should slow ${key}: ${delta} vs ${bare}`);
    await page.keyboard.down(key);await page.waitForTimeout(1000);await page.keyboard.up(key);
    const passed=Math.abs(await angleNow()-initial);
    assert(passed>bare*4,`hold must pass the pocket: ${passed} vs ${bare}`);
    console.log(key,'tap',delta.toFixed(5),'instead of',bare.toFixed(5),'and hold exits by',passed.toFixed(4),'degrees');
   }
   assert.deepEqual(errors,[]);await page.close();
  }
 }
 await browser.close();
})().catch(err=>{console.error(err);process.exit(1);});
