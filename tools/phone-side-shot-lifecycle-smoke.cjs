const assert=require('node:assert/strict');
const {chromium}=require(process.env.PW||'playwright');
const app=process.env.APP||'http://127.0.0.1:8080/';
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME||undefined,args:['--no-sandbox']});
 try{
  for(const {target,active} of [{target:true,active:'target'},{target:false,active:'striker'}]){
   const page=await browser.newPage({viewport:{width:1280,height:850},serviceWorkers:'block'});
   const errors=[];page.on('pageerror',e=>errors.push(e.message));
   await page.goto(app+'#lab');
   await page.evaluate(async target=>{
    const {field}=await import('./table.js?v=117');
    const to=(x,y)=>[field.x+x*field.w/3.5,field.y+y*field.h/1.75];
    const layout={cue:to(1,.8),...(target?{one:to(1.12,.8)}:{})};
    sessionStorage.setItem('pantheon-lab-reload-v1',JSON.stringify({layout,initial:layout,heading:0,mode:'free',power:3.7,striker:'cue',target:target?'one':'',side:0,vertical:0,reality:'exact'}));
   },target);
   await page.reload();
   const side=page.locator('#labMouseStroke');
   const tip=side.locator('[data-cue-motion]');
   const ball=side.locator('[data-cue-ball]');
   const moving=side.locator('[data-side-model='+active+']');
   await page.locator('#labFullscreen').click();
   await tip.waitFor({state:'visible'});
   await moving.waitFor({state:'visible'});
   const x0=Number(await ball.getAttribute('cx'));
   await page.evaluate(()=>{
    const side=document.querySelector('#labMouseStroke'),visible=n=>n&&getComputedStyle(n).display!=='none';
    const trace=globalThis.sideLifecycleFrames=[];
    const id=setInterval(()=>{
     const cue=side.querySelector('[data-cue-motion]'),ball=side.querySelector('[data-cue-ball]');
     const number=(x,k)=>+x.getAttribute(k);
     trace.push({cue:visible(cue),ball:visible(ball),
      ghost:visible(side.querySelector('[data-cue-origin]')),
      x:number(ball,'cx'),r:number(ball,'r'),
      margin:Math.hypot(+cue.dataset.tipX-number(ball,'cx'),+cue.dataset.tipY-number(ball,'cy'))-number(ball,'r'),
      contact:visible(side.querySelector('[data-contact-line]'))});
    },12);
    setTimeout(()=>clearInterval(id),6500);
   });
   await page.locator('#labStrike').click();
   await tip.waitFor({state:'hidden',timeout:5500});
   await moving.waitFor({state:'hidden',timeout:5500});
   assert.equal(await side.locator('[data-cue-origin]').isVisible(),false);
   assert.equal(await side.locator('[data-cue-grip]').isVisible(),false);
   const trace=await page.evaluate(()=>sideLifecycleFrames);
   const flight=trace.filter(f=>Math.abs(f.x-x0)>.1||!f.contact);
   assert(flight.length>1);
   assert(flight.every(f=>!f.ghost));
   assert(flight.some(f=>!f.cue));
   assert(flight.filter(f=>f.ball&&f.cue).every(f=>f.margin>=-.03),JSON.stringify(flight.filter(f=>f.ball&&f.cue)));
   // Recover the original position, proving the cue is not permanently hidden.
   await page.keyboard.press('q');
   await tip.waitFor({state:'visible',timeout:3000});
   await moving.waitFor({state:'visible',timeout:3000});
   assert.deepEqual(errors,[]);
   console.log(target?'near object ball':'striker only',flight.length,'flight frames; no ghost, natural exit, new aim');
   await page.close();
  }
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exit(1)});
