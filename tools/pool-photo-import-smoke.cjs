const assert=require('node:assert/strict');
const {chromium}=require(process.env.PW||'playwright');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME||undefined,args:['--no-sandbox']});
 try{
  for(const touch of [false,true]){
   const page=await browser.newPage({viewport:touch?{width:420,height:840}:{width:1220,height:860},isMobile:touch,hasTouch:touch,serviceWorkers:'block'});
   page.setDefaultTimeout(8500);
   const errors=[],sent=[];page.on('pageerror',e=>errors.push(e.message));
   page.on('request',r=>{if(!['GET','HEAD'].includes(r.method()))sent.push(r.url());});
   await page.goto(process.env.APP||'http://127.0.0.1:8080/');
   await page.locator('#onbPoolPhotoOpen').click();
   const dialog=page.locator('#onbPoolPhotoDialog'),canvas=dialog.locator('canvas'),status=dialog.locator('[data-pool-photo-status]');
   assert.match(await dialog.textContent(),/Автораспознавание номеров и полос пока недоступно/);
   const png=await page.evaluate(()=>{
    const g=document.createElement('canvas');g.width=800;g.height=430;
    const c=g.getContext('2d');c.fillStyle='#483036';c.fillRect(0,0,800,430);
    c.fillStyle='#215d8a';c.fillRect(50,40,700,350);
    for(const [x,y,color] of [[200,181,'#fff7e8'],[548,255,'#d32936']]){
     c.fillStyle=color;c.beginPath();c.arc(x,y,8,0,Math.PI*2);c.fill();
    }
    return g.toDataURL('image/png').split(',')[1];
   });
   await dialog.locator('input[type=file]').setInputFiles({name:'Стол пула.png',mimeType:'image/png',buffer:Buffer.from(png,'base64')});
   await canvas.waitFor();
   const use=dialog.getByRole('button',{name:'В симулятор пула'});
   assert(!await use.isEnabled());
   const zoom=dialog.getByRole('button',{name:'Увеличить ×2'});
   const sample=await canvas.boundingBox();await zoom.click();
   assert((await canvas.boundingBox()).width>sample.width*1.9);
   await dialog.getByRole('button',{name:'Весь снимок'}).click();
   const clickAt=async(x,y)=>{
    const r=await canvas.boundingBox(),position={x:x/800*r.width,y:y/430*r.height};
    if(touch)await canvas.tap({position});else await canvas.click({position});
   };
   for(const p of [[50,40],[750,40],[750,390],[50,390]])await clickAt(...p);
   assert.match(await status.textContent(),/Отмечено: 0/);
   await clickAt(200,181);assert(await use.isEnabled());
   const pick=dialog.getByRole('combobox',{name:'Номер шара'});
   await pick.selectOption('11');
   await clickAt(202,181);assert.match(await status.textContent(),/пересекаются/);
   await clickAt(548,255);assert.match(await status.textContent(),/Отмечено: 2/);
   await use.click();
   await page.waitForFunction(()=>!document.querySelector('#onbPoolPhotoDialog').open&&document.querySelector('#poolWorkspace').dataset.simulator==='true');
   assert.deepEqual(await page.locator('#poolObjects [data-pool-ball]').evaluateAll(els=>els.map(e=>e.dataset.poolBall)),['0','11']);
   const matrix=await page.locator('#poolObjects [data-pool-ball="11"]').evaluate(e=>{const m=e.transform.baseVal.getItem(0).matrix;return[m.e,m.f]});
   assert(Math.hypot(matrix[0]-(52+(548-50)*684/700),matrix[1]-(53+(255-40)*342/350))<3,matrix.join(' '));
   assert.deepEqual(errors,[]);assert.deepEqual(sent,[]);
   console.log(touch?'touch':'desktop','local Pool-only photo, zoom, manual №11, collision rejected, accurate transfer, no network upload');
   await page.close();
  }
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exit(1)});
