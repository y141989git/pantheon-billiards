const assert=require('node:assert/strict');
const {chromium}=require(process.env.PW||'playwright');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME||undefined,args:['--no-sandbox']});
 try{
  for(const touch of [false,true]){
   const page=await browser.newPage({viewport:touch?{width:880,height:400}:{width:1440,height:900},isMobile:touch,hasTouch:touch,serviceWorkers:'block'});
   page.setDefaultTimeout(12000);
   const errors=[];page.on('pageerror',e=>errors.push(e.message));
   await page.goto((process.env.APP||'http://127.0.0.1:8080/')+'#lab');
   await page.evaluate(async()=>{
    const {field}=await import('./table.js?v=285'),to=(x,y)=>[field.x+x*field.w/3.5,field.y+y*field.h/1.75];
    const layout={cue:to(1.76,.24),one:to(1.76,.14)};
    sessionStorage.setItem('pantheon-lab-reload-v1',JSON.stringify({layout,initial:layout,heading:-Math.PI/2,mode:'free',
     power:.8,striker:'cue',target:'one',side:0,vertical:0,reality:'exact',immersive:true}));
   });
   await page.reload();
   await page.locator('#labReplayZoom').evaluate(el=>{el.checked=true;el.dispatchEvent(new Event('change'));});
   assert.equal(await page.locator('#labReplayDock').getAttribute('data-cue-eye'),'');
   await page.locator('#labStrike').click();
   const settled=page.locator('#labRailReplay');await settled.waitFor();
   assert.equal(await settled.getAttribute('data-rail-pocket'),'TM');
   const lens=page.locator('#labReplayCueEyeLens');
   await page.evaluate(()=>{
    const lens=document.querySelector('#labReplayCueEyeLens');
    window.cueEyeAudit={frames:[],phase:false};
    new MutationObserver(()=>{
     if(lens.hidden)return;
     const active=[...lens.querySelectorAll('[data-cue-eye-orbs] [data-ball-id][display="inline"]')];
     const aperture=lens.querySelector('[data-pocket-id=TM]')?.getAttribute('d');
     if(aperture)window.cueEyeAudit.frames.push({focus:lens.dataset.cueEyeFollow,aperture,
      visible:active.map(el=>el.dataset.ballId),cue:!!lens.querySelector('[data-cue-eye-stick]').getAttribute('d')});
     if(active.some(el=>el.dataset.ballId==='one'&&el.dataset.pocketPhase==='sink')){
      const lining=[...lens.querySelectorAll('[data-cue-eye-lining]')].find(el=>el.getAttribute('d')?.length>5);
      if(lining)window.cueEyeAudit.phase=true;
     }
    }).observe(lens,{attributes:true,subtree:true});
   });
   await settled.click();await lens.waitFor();
   assert.match(await lens.locator('figcaption').innerText(),/Вид из-под кия/);
   assert(await lens.evaluate(el=>el.previousElementSibling.id==='labReplaySideLens'));
   const boxes=await lens.evaluate(el=>{
    const b=el.getBoundingClientRect(),dock=el.parentNode.getBoundingClientRect();
    const range=el.parentNode.querySelector('#labLensSeek').getBoundingClientRect();
    return {b:b.toJSON(),dock:dock.toJSON(),range:range.toJSON()};
   });
   assert(boxes.b.width>55&&boxes.b.x>=boxes.dock.x-2&&boxes.b.right<=boxes.dock.right+2&&boxes.range.width>55,JSON.stringify(boxes));
   await page.waitForFunction(()=>window.cueEyeAudit.phase);
   const frames=await page.evaluate(()=>window.cueEyeAudit.frames);
   assert(frames.some(f=>f.focus==='cue'&&f.cue&&f.visible.includes('one')&&f.visible.includes('cue')));
   assert(frames.some(f=>f.focus==='one'&&!f.cue&&f.visible.includes('one')));
   assert(new Set(frames.map(f=>f.aperture)).size>5);
   assert.deepEqual(errors,[]);
   console.log(touch?'touch':'desktop',frames.length,'frames, actual collision/pot in TM, aperture moves, existing sink sample visible');
   await page.close();
  }
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exit(1)});
