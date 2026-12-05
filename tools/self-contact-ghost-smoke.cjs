const assert=require('node:assert/strict');
const {chromium}=require(process.env.PW||'playwright');
const app=process.env.APP||'http://127.0.0.1:8080/';
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME||undefined,args:['--no-sandbox']});
 try{
  for(const touch of [false,true]){
   const page=await browser.newPage({viewport:touch?{width:880,height:400}:{width:1050,height:683},
    isMobile:touch,hasTouch:touch,serviceWorkers:'block'});
   const errors=[];page.on('pageerror',e=>{console.error(e);errors.push(e.message);});
   await page.goto(app+'#lab');
   const arrange=async({blocked=false,low=false,object=false,actual=true}={})=>{
    if(await page.evaluate(()=>document.body.classList.contains('labImmersive')))await page.keyboard.press('Escape');
    await page.evaluate(async({blocked,low,object,actual})=>{
     const {field}=await import('./table.js?v=117');
     const {cutAim}=await import('./physics-russian.js?v=271-mouth');
     const to=(x,y)=>[field.x+x*field.w/3.5,field.y+y*field.h/1.75];
     const fromShot=(x,y)=>to((x-121)*3.5/807,(y-105)*1.75/402);
     const cue=actual?fromShot(534,383):to(1,.8),one=actual?fromShot(713,129):to(1.6,.8);
     const aim=cutAim(cue,one,.0335*field.w/3.5,.43);
     const layout={cue,one,...(actual?{ball3:fromShot(843,456)}:{})};
     if(blocked)layout.two=[cue[0]+100*Math.cos(aim.angle),cue[1]+100*Math.sin(aim.angle)];
     sessionStorage.setItem('pantheon-lab-reload-v1',JSON.stringify({layout,initial:layout,heading:aim.angle,mode:'free',
      power:low ? .05 : 2.7,striker:'cue',target:'one',side:0,vertical:.55,reality:'exact',pocketKind:object?'object':'self',
      goalTarget:'one',goalPocket:'TR',goalKind:object?'object':'self',immersive:true}));
    },{blocked,low,object,actual});
    await page.reload();
    await page.waitForFunction(()=>document.body.classList.contains('labImmersive'));
   };
   await arrange();
   const ghost=page.locator('[data-self-contact-ghost]');
   await ghost.waitFor({state:'visible'});
   const metrics=await ghost.evaluate(g=>{
    const p=g.ownerSVGElement, h=p.querySelector('[data-aim-handle]'),target=p.querySelector('[data-ball=one]');
    const mt=target.transform.baseVal.getItem(0).matrix;
    return {ghost:[+g.getAttribute('cx'),+g.getAttribute('cy')],target:[mt.e,mt.f],r:+g.getAttribute('r'),
     color:g.getAttribute('fill'),dash:g.getAttribute('stroke-dasharray'),op:+g.getAttribute('fill-opacity'),
     overlap:+g.dataset.contactOverlap,selected:g.dataset.contactTarget,
     handle:[+h.getAttribute('cx'),+h.getAttribute('cy')],label:p.querySelector('text[data-aim-overlay]').textContent};
   });
   assert.equal(metrics.selected,'one');
   assert(metrics.overlap>=56&&metrics.overlap<=58,JSON.stringify(metrics));
   assert.equal(metrics.label,metrics.overlap+'%');
   assert.equal(metrics.dash,'2 2');assert(metrics.op<.5);
   assert.deepEqual(metrics.handle,metrics.ghost);
   assert(Math.abs(Math.hypot(metrics.ghost[0]-metrics.target[0],metrics.ghost[1]-metrics.target[1])-2*metrics.r)<.65,JSON.stringify(metrics));
   await arrange({blocked:true});await page.waitForTimeout(500);
   assert.equal(await ghost.isVisible(),false);
   assert.equal(await page.locator('text[data-aim-overlay]').isVisible(),false);
   await arrange({low:true});await page.waitForTimeout(500);
   assert.equal(await ghost.isVisible(),false);
   await arrange({object:true});await page.waitForTimeout(350);
   assert.equal(await ghost.isVisible(),false);
   assert.equal(await page.locator('[data-aim-handle]').isVisible(),true);
   assert.deepEqual(errors,[]);
   console.log(touch?'touch':'desktop',metrics);
   await page.close();
  }
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exit(1)});
