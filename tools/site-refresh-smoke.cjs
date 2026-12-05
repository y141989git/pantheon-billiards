const {chromium}=require(process.env.PLAYWRIGHT_REQUIRE||'playwright');
const assert=require('node:assert/strict');
const url=process.env.APP_URL||'http://127.0.0.1:8811/';
(async()=>{
 const browser=await chromium.launch(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{});
 try{
  for(const [width,height,touch,desk] of [[760,900,false,false],[1440,900,false,true],[844,390,true,true],[390,844,true,true]]){
   const page=await browser.newPage({viewport:{width,height},isMobile:touch,hasTouch:touch,serviceWorkers:'block'});
   const errors=[];page.on('pageerror',e=>{errors.push(e.message);console.error(e.message);});
   const click=el=>touch?el.tap({timeout:8000}):el.click({timeout:8000});
   await page.goto(url+'#lab',{waitUntil:'domcontentloaded'});
   const table=page.locator('#labTable'),body=page.locator('body'),status=page.locator('#labStatus');
   await table.waitFor({state:'visible',timeout:8000});
   const data=await page.evaluate(()=>{
    document.querySelector('#labAngle').value='123';
    document.querySelector('#labAngle').dispatchEvent(new Event('input'));
    document.querySelector('#labPower').value='1.75';
    document.querySelector('#labPower').dispatchEvent(new Event('input'));
    return [document.querySelector('#labAngle').value,document.querySelector('#labPower').value,
     document.querySelector('#lab-cue').getAttribute('transform'),document.querySelector('#lab-one').getAttribute('transform')];
   });
   if(desk){
    await click(page.locator('#labFullscreen'));
    await page.waitForFunction(()=>document.body.classList.contains('labImmersive'));
   }
   const version=page.locator(desk?'#labFullscreenVersionNumber':'#labRelease');
   const refresh=page.locator(desk?'#labFullscreenVersion [data-lab-site-reload]':'.labGameBrand [data-lab-site-reload]');
   await refresh.waitFor({state:'visible',timeout:8000});
   const [b,v]=await Promise.all([refresh.boundingBox(),version.boundingBox()]);
   if(desk&&touch&&height>width){
    // OnBill rotates the entire fullscreen portrait desk. Logical "below"
    // becomes left on the physically portrait test viewport.
    assert.ok(b.x+b.width<=v.x+.5&&Math.abs(b.y-v.y)<=1&&b.height<120,JSON.stringify({b,v,width,height}));
   }else{
    assert.ok(b.y>=v.y+v.height-.5,JSON.stringify({b,v,width,height}));
    assert.ok(Math.abs(b.x-v.x)<=1&&b.width<120,JSON.stringify({b,v}));
   }
   if(width===1440){
    await table.focus();
    await page.keyboard.press('Space');
    await page.waitForFunction(()=>document.querySelector('#labFullscreenVersion [data-lab-site-reload]').disabled);
    await page.waitForFunction(()=>!document.querySelector('#labFullscreenVersion [data-lab-site-reload]').disabled,{timeout:15000});
    // Verify a fresh restore of the post-shot scene.
    data.splice(0,4,...await page.evaluate(()=>[document.querySelector('#labAngle').value,document.querySelector('#labPower').value,
      document.querySelector('#lab-cue').getAttribute('transform'),document.querySelector('#lab-one').getAttribute('transform')]));
   }
   await Promise.all([page.waitForNavigation({waitUntil:'domcontentloaded',timeout:10000}),click(refresh)]);
   await table.waitFor({state:'visible',timeout:8000});
   assert.deepEqual(await page.evaluate(()=>[document.querySelector('#labAngle').value,document.querySelector('#labPower').value,
    document.querySelector('#lab-cue').getAttribute('transform'),document.querySelector('#lab-one').getAttribute('transform')]),data);
   assert.equal(await body.evaluate(el=>el.classList.contains('labImmersive')),desk);
   if(desk)assert.equal(await page.evaluate(()=>document.fullscreenElement),null);
   assert.match(await status.textContent(),desk?/рабочий стол симулятора восстановлен/:/расстановка сохранена/);
   assert.deepEqual(errors,[]);
   console.log(width+'×'+height+(desk?' desk':' window')+': passed');
   await page.close();
  }
 }finally{await browser.close();}
})().catch(err=>{console.error(err);process.exitCode=1;});
