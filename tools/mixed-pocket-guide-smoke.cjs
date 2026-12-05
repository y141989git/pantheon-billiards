const assert=require('node:assert/strict'),{chromium}=require(process.env.PW||'playwright');
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROME,args:['--no-sandbox']});
 const p=await b.newPage({viewport:{width:1440,height:920},serviceWorkers:'block'});p.setDefaultTimeout(10000);
 const errors=[];p.on('pageerror',e=>errors.push(e.message));
 await p.addInitScript(()=>{
   const x=(x,y)=>[52+x*684/3.5,53+y*342/1.75],layout={cue:x(1.280,.411),ball8:x(.775,1.552),ball10:x(1.153,1.511),ball11:x(2.133,1.376),ball12:x(1.514,.489)};
   localStorage.setItem('onbill-session-type-v1','training');localStorage.setItem('onbill-guide-mode-v1','off');
   sessionStorage.setItem('pantheon-lab-reload-v1',JSON.stringify({layout,initial:layout,heading:2.031,power:4.4,mode:'free',striker:'cue',target:'ball8',side:.221,vertical:.37,reality:'exact',immersive:true,mixedBalls:{cue:{profile:'premier-68',cue:true,finish:'wornBurgundy'}}}));
 });
 await p.goto((process.env.APP||'http://127.0.0.1:8769/')+'#lab');
 await p.waitForFunction(()=>document.documentElement.dataset.onbillAppReady==='true');
 const mode=()=>p.locator('#labGuideMode').inputValue(), count=()=>p.locator('#labTable [data-guide-route]').count();
 const ru=()=>p.locator('#labTable').dispatchEvent('keydown',{key:'л',code:'KeyK',bubbles:true,cancelable:true});
 await p.locator('#labTable').focus();assert.equal(await mode(),'off');assert.equal(await count(),0);
 await ru();assert.equal(await mode(),'short');await p.locator('#labTable [data-guide-route]').first().waitFor({state:'attached'});
 const short=await p.locator('#labTable [data-guide-route]').first().getAttribute('points');
 await ru();assert.equal(await mode(),'full');
 await p.waitForFunction(()=>document.querySelectorAll('#labTable [data-guide-route]').length>=2);
 const full=await p.locator('#labTable [data-guide-route]').first().getAttribute('points');
 assert.notEqual(short,full);
 const overlaps=await p.evaluate(async()=>{
  const svg=document.querySelector('#labTable'),txt=svg.querySelector('[data-table-cut-label]'),ghost=svg.querySelector('[data-self-contact-ghost]');
  const {guideIntersectsLabel}=await import('./cut-label-layout.js?v=280');
  const box=txt.getBBox(),bb={l:box.x,r:box.x+box.width,t:box.y,b:box.y+box.height};
  const routes=[...svg.querySelectorAll('[data-guide-route]')];
  const crossing=routes.some(v=>{const ps=Array.from(v.points).map(p=>[p.x,p.y]);return ps.slice(1).some((q,i)=>guideIntersectsLabel([ps[i],q],bb));});
  if(ghost.style.display==='none')return [crossing,false];
  const x=+ghost.getAttribute('cx'),y=+ghost.getAttribute('cy'),r=+ghost.getAttribute('r');
  return [crossing,Math.hypot(Math.max(bb.l-x,0,x-bb.r),Math.max(bb.t-y,0,y-bb.b))<r];
 });
 assert.deepEqual(overlaps,[false,false]);
 await p.keyboard.press('l');assert.equal(await mode(),'off');
 assert.deepEqual(errors,[]);console.log('mixed short/full arrows, Russian Л and English L, cut label clear of ghost/route');
 await b.close();
})().catch(err=>{console.error(err);process.exit(1)});
