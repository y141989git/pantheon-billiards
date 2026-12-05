const assert=require('node:assert/strict'),{chromium}=require(process.env.PW||'playwright');
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROME,args:['--no-sandbox']});
 for(const key of ['1','2','3','4']){
  const p=await b.newPage({viewport:{width:1440,height:920},serviceWorkers:'block'});p.setDefaultTimeout(10000);
  const errors=[];p.on('pageerror',e=>errors.push(e.message));
  await p.addInitScript(()=>{
   const x=(x,y)=>[52+x*684/3.5,53+y*342/1.75],layout={cue:x(1.462,1.203),ball8:x(.274,1.690),ball9:x(1.139,1.509),ball10:x(2.134,1.372),ball11:x(1.518,.485)};
   const heading=Math.atan2(1.690-1.203,.274-1.462);
   localStorage.setItem('onbill-session-type-v1','training');
   sessionStorage.setItem('pantheon-lab-reload-v1',JSON.stringify({layout,initial:layout,heading,power:2.5,mode:'free',striker:'cue',target:'ball8',side:0,vertical:-.36,reality:'exact',immersive:true,mixedBalls:{cue:{profile:'premier-68',cue:true,finish:'wornBurgundy'}}}));
  });
  await p.goto((process.env.APP||'http://127.0.0.1:8769/')+'#lab');
  await p.waitForFunction(()=>document.documentElement.dataset.onbillAppReady==='true');
  await p.locator('#labTable [data-ball="ball8"]').click();
  await p.locator('#labTable').focus();
  await p.keyboard.press(key);
  await p.locator('#labPlanTitle').filter({hasText:'Луза 6'}).waitFor({state:'attached'});
  assert.equal(await p.locator('#labPocketPlans [data-pocket-plan-number]').count(),5);
  const notice=p.locator('#labRailNotice');assert.match(await notice.textContent(),/Анализирую варианты/);
  const bounds=await notice.evaluate(n=>({visible:!n.hidden,top:parseFloat(n.style.getPropertyValue('--replay-rail-top')),h:parseFloat(n.style.getPropertyValue('--replay-rail-height')),seam:parseFloat(n.style.getPropertyValue('--replay-rail-seam'))}));
  assert(bounds.visible&&Math.abs(bounds.top+bounds.h/2-bounds.seam)<2);
  assert.deepEqual(errors,[]);
  console.log('actual mixed geometry, key',key,'=> #6, analysis on seam');
  await p.close();
 }await b.close();
})().catch(err=>{console.error(err);process.exit(1)});
