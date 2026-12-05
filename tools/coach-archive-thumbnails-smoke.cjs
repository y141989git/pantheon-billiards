const assert=require('node:assert/strict');
const {chromium}=require(process.env.PW||'playwright');
const origin=process.env.APP||'http://127.0.0.1:8875/';
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME});
 try{
  for(const [width,height] of [[1440,940],[390,810]]){
   const page=await browser.newPage({viewport:{width,height},serviceWorkers:'block'});
   await page.addInitScript(()=>{
    const position={striker:'cue',heading:1,rules:'free',balls:[{id:'cue',x:1.04,y:1.35,color:'yellow'},{id:'one',x:1.69,y:1.15,color:'white'}]};
    const base={position,target:'one',source:'suggestion',rating:'good',note:'Проверить ход битка.',createdAt:1796471200000};
    localStorage.setItem('onbill-coach-feedback-v1',JSON.stringify([
     {...base,id:'row-self',kind:'self',pocket:'BM',label:'Свояк Б → 1'},
     {...base,id:'row-other',kind:'object',pocket:'TM',label:'Чужой Б → 1'},
     {...base,id:'row-unknown',kind:'self',pocket:'',label:'Свояк Б → 1 без цели'}
    ]));
   });
   await page.goto(origin+'#lab');
   await page.locator('#labCoachArchiveOpen').evaluate(e=>e.click());
   const dialog=page.getByRole('dialog',{name:'База обучения'});
   await dialog.waitFor();
   const self=dialog.locator('article').nth(0),object=dialog.locator('article').nth(1),unknown=dialog.locator('article').nth(2);
   assert.equal(await self.locator('.coachArchiveKind').innerText(),'Свой');
   assert.equal(await object.locator('.coachArchiveKind').innerText(),'Чужой');
   const bg=loc=>loc.evaluate(e=>getComputedStyle(e).backgroundColor);
   assert.notEqual(await bg(self.getByRole('button',{name:'В симулятор'})),await bg(object.getByRole('button',{name:'В симулятор'})));
   const route=(loc,kind)=>loc.locator('[data-coach-route="'+kind+'"]');
   assert.notEqual(await route(self,'self').getAttribute('stroke'),await route(object,'object').getAttribute('stroke'));
   assert.ok(await route(self,'approach').getAttribute('stroke-dasharray'));
   assert.equal(await unknown.locator('[data-coach-route]').count(),1);
   assert.match(await unknown.locator('figcaption').innerText(),/луза не указана/);
   assert.match(await self.locator('figcaption').innerText(),/не повтор/);
   assert.ok(await self.locator('svg').evaluate(e=>e.getBoundingClientRect().width>=255));
   assert.ok(await dialog.evaluate(e=>e.scrollWidth<=e.clientWidth));
   assert.ok(await self.locator('.coachArchiveNote').evaluate((e)=>parseFloat(getComputedStyle(e).fontSize)<parseFloat(getComputedStyle(e.closest('article').querySelector('strong')).fontSize)));
   await page.close();
  }
  console.log('Archive thumbnails: desktop and phone, self/object arrows and colors, unknown pocket fallback, no overflow');
 }finally{await browser.close();}
})().catch(err=>{console.error(err);process.exitCode=1;});
