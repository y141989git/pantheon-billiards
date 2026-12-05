const assert=require('node:assert/strict'),{chromium}=require(process.env.PW||'playwright');
const origin=process.env.APP||'http://127.0.0.1:8769/';
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME,args:['--no-sandbox']});
 try{
  const p=await browser.newPage({viewport:{width:1440,height:940},serviceWorkers:'block'});p.setDefaultTimeout(22000);
  const errors=[];p.on('pageerror',e=>errors.push(e.message));
  const court={cue:[.70,.47],two:[.24,.16],ball4:[1.49,.74],ball5:[1.73,.23],ball6:[2.38,1.22]};
  const plan=await import('../pocket-shot-planner.js');
  const balls=Object.entries(court).map(([id,[x,y]])=>({id,x,y}));
  const shot=plan.planPocketShots({balls,strikerId:'cue',targetId:'two',pocketId:'TL',force:1.5,tip:{side:0,vertical:.2},
   aim:Math.atan2(.16-.47,.24-.70),autoKind:'object',gameKey:'russian',onlyTarget:true}).object;
  assert(shot);
  await p.addInitScript(({court,shot})=>{
   const layout=Object.fromEntries(Object.entries(court).map(([id,[x,y]])=>[id,[52+x*684/3.5,53+y*342/1.75]]));
   localStorage.setItem('onbill-session-type-v1','training');localStorage.setItem('onbill-table-cue-mode-v1','off');
   sessionStorage.setItem('pantheon-lab-reload-v1',JSON.stringify({layout,initial:layout,mode:'masters',workspaceMode:'masters',
    masterColors:{cue:'white'},masterSource:'Фото стола',photoPractice:{rules:'free',detected:false},
    heading:shot.aim,power:shot.force,striker:'cue',target:'two',side:shot.tip.side,vertical:shot.tip.vertical,reality:'exact',immersive:true}));
  },{court,shot});
  await p.goto(origin+'#lab');await p.waitForFunction(()=>document.documentElement.dataset.onbillAppReady==='true');
  await p.locator('#labStrike').click();
  await p.waitForFunction(()=>document.querySelector('#labStatus').textContent.includes('Начальная скорость'));
  await p.locator('#labSpeedMode').evaluate(e=>{e.checked=true;e.dispatchEvent(new Event('change'));});
  await p.locator('#labTable').focus();await p.keyboard.press('Space');
  await p.locator('#labCoachFeedback [data-coach-choose]').first().waitFor();
  await p.waitForFunction(()=>/прицел, сила и точка выставлены|отыгрыш выставлен/.test(document.querySelector('#labStatus').textContent));
  assert.notEqual(await p.locator('#labTarget').inputValue(),'');
  assert.equal(await p.locator('#lab-two').isVisible(),false);
  assert.deepEqual(errors,[]);
  console.log('a potted ball from photo remains removed, and next verified shot aims at a real ball');
 }finally{await browser.close();}
})().catch(err=>{console.error(err);process.exit(1);});
