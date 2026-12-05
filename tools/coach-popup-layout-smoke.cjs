const assert=require('node:assert/strict');
const {chromium}=require(process.env.PW||'playwright');
const origin=process.env.APP||'http://127.0.0.1:8875/';
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME});
 try{
  for(const [width,height,theme] of [[1024,666,'dark'],[1440,940,'light']]){
   const page=await browser.newPage({viewport:{width,height},serviceWorkers:'block'});
   await page.addInitScript(theme=>{
    const layout={ball11:[470,322],ball10:[278,348],ball4:[215,101],ball6:[201,222],ball7:[211,218],ball8:[631,112],ball9:[313,306]};
    localStorage.setItem('onbill-session-type-v1','training');
    localStorage.setItem('onbill-aim-assist-v1','on');
    localStorage.setItem('pantheon-theme-v1',theme);
    if(!sessionStorage.getItem('pantheon-lab-reload-v1'))sessionStorage.setItem('pantheon-lab-reload-v1',JSON.stringify({layout,initial:layout,heading:0,mode:'free',power:2,
     striker:'ball11',target:'ball10',side:0,vertical:0,reality:'exact',immersive:true}));
   },theme);
   await page.goto(origin+'#lab');
   await page.waitForFunction(()=>document.documentElement.dataset.onbillAppReady==='true');
   await page.locator('#labStriker').evaluate(e=>{e.value='ball10';e.dispatchEvent(new Event('change'));});
   const coach=page.locator('#labCoachFeedback');
   await coach.locator('[data-coach-choose]').first().waitFor({timeout:15000});
   const data=await coach.evaluate(e=>{
    const r=e.getBoundingClientRect(),table=document.querySelector('#labTable').getBoundingClientRect(),pocket=document.querySelector('#labTable [data-pocket-shape=TR]').getBoundingClientRect();
    return {coachLeft:r.left,coachTop:r.top,width:r.width,tableRight:table.right,pocketRight:pocket.right,
     theme:document.documentElement.dataset.theme,shadow:getComputedStyle(e).boxShadow,overflow:e.scrollWidth-e.clientWidth};
   });
   assert.equal(data.theme,theme);
   assert.ok(data.coachLeft>=data.tableRight+2,data);
   assert.ok(data.coachLeft>data.pocketRight,data);
   assert.ok(data.overflow<=1,data);
   assert.match(data.shadow,theme==='dark'?/189, 232, 255/:/16, 37, 59/);
   const title=coach.locator('header strong');
   await title.dblclick();
   await coach.locator('[data-coach-choose]').first().waitFor({state:'hidden'});
   assert.equal(await coach.getAttribute('data-popup-collapsed'),'');
   await title.dblclick();
   await coach.locator('[data-coach-choose]').first().waitFor();
   const gr=await title.boundingBox();
   await page.mouse.move(gr.x+10,gr.y+8);await page.mouse.down();await page.mouse.move(gr.x-46,gr.y+40,{steps:5});await page.mouse.up();
   assert.ok((await coach.boundingBox()).x<data.coachLeft-25);
   await page.locator('#labThemeFull').click();
   const popup=page.locator('#labClothMenu');
   await popup.waitFor();
   assert.equal(await popup.evaluate(e=>getComputedStyle(e).boxShadow),data.shadow);
   console.log(width+'×'+height,theme,JSON.stringify(data));
   await page.close();
  }
 }finally{await browser.close();}
})().catch(err=>{console.error(err);process.exitCode=1;});
