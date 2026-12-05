const assert=require('node:assert/strict');
const {chromium}=require(process.env.PW||'playwright');
const app=process.env.APP||'http://127.0.0.1:8080/';
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME||undefined,args:['--no-sandbox']});
 try{
  for(const touch of [false,true]){
   const page=await browser.newPage({viewport:touch?{width:880,height:400}:{width:1440,height:900},
    isMobile:touch,hasTouch:touch,serviceWorkers:'block'});
   const errors=[];page.on('pageerror',e=>errors.push(e.message));
   await page.goto(app+'#lab');
   const arrange=async pot=>{
    await page.evaluate(async pot=>{
     const {field}=await import('./table.js?v=117');
     const to=(x,y)=>[field.x+x*field.w/3.5,field.y+y*field.h/1.75];
     const layout=pot?{cue:to(1.75,.68),one:to(1.75,.43)}:{cue:to(1.10,.68)};
     sessionStorage.setItem('pantheon-lab-reload-v1',JSON.stringify({layout,initial:layout,heading:-Math.PI/2,mode:'free',
      power:pot?3.7:.8,striker:'cue',target:pot?'one':'',side:0,vertical:0,reality:'exact'}));
    },pot);
    await page.reload();
    const full=page.locator('#labFullscreen');
    if(await full.isVisible())await full.click();
    await page.locator('#labStrike').waitFor({state:'visible'});
   };
   await arrange(true);await page.locator('#labStrike').click();
   const live=page.locator('#labLiveReplay'),settled=page.locator('#labRailReplay');
   const speed=button=>button.locator('.labRailSpeed');
   await speed(live).waitFor({state:'visible'});
   const value=+await live.getAttribute('data-pocket-entry-speed');
   assert(value>3&&value<4.5);
   const read=value.toFixed(2).replace('.',',')+' м/с';
   assert.equal(await speed(live).innerText(),read);
   assert.match(await live.getAttribute('aria-label'),/Slow Mo · скорость на входе в лузу/);
   await speed(settled).waitFor({state:'visible',timeout:25000});
   assert.equal(await settled.getAttribute('data-rail-pocket'),'TM');
   assert.equal(await speed(settled).innerText(),read);
   assert.match(await settled.getAttribute('aria-label'),/скорость на входе в лузу/);
   const clear=await settled.evaluate(button=>({button:button.getBoundingClientRect().width,content:button.scrollWidth}));
   assert(clear.content<=clear.button);
   await arrange(false);
   await page.locator('#labStrike').click();
   await live.waitFor({state:'visible'});
   assert.equal(await speed(live).isVisible(),false);
   assert.equal(await settled.getAttribute('data-pocket-entry-speed'),null);
   assert.deepEqual(errors,[]);
   console.log(touch?'touch':'desktop',read,'live and settled; non-pot has no speed');
   await page.close();
  }
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exit(1)});
