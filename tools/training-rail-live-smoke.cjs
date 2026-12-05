// Run against a locally served OnBill without a previously installed service worker.
const {chromium}=require(process.env.PLAYWRIGHT_REQUIRE||'playwright');
const assert=require('node:assert/strict');
const url=process.env.APP_URL||'http://127.0.0.1:8813/';
(async()=>{
 const browser=await chromium.launch(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{});
 try{
  for(const mobile of [false,true]){
   const page=await browser.newPage({viewport:mobile?{width:390,height:844}:{width:1440,height:900},
    isMobile:mobile,hasTouch:mobile,serviceWorkers:'block',reducedMotion:'reduce'});
   const errors=[];page.on('pageerror',err=>{errors.push(err.message);console.error(err.message);});
   const click=el=>mobile?el.tap({timeout:5000}):el.click({timeout:5000});
   await page.goto(url+'?rail-test=setup#lab',{waitUntil:'domcontentloaded'});
   const table=page.locator('#labTable');
   await table.waitFor({state:'visible',timeout:8000});
   await page.evaluate(()=>{
    localStorage.setItem('onbill-session-type-v1','training');
    const to=(x,y)=>[52+684*x/3.5,53+342*y/1.75],layout={cue:to(1,.65),one:to(1.04,.34)};
    sessionStorage.setItem('pantheon-lab-reload-v1',JSON.stringify({layout,initial:layout,heading:-Math.PI/2,
     mode:'free',power:1.05,striker:'cue',target:'',side:.24,vertical:0,reality:'exact'}));
   });
   await page.goto(url+'?rail-test=loaded#lab',{waitUntil:'domcontentloaded'});
   await table.waitFor({state:'visible',timeout:8000});
   const live=table.locator('[data-training-rail-track=live]'),replay=table.locator('[data-training-rail-track=replay]'),selector='[data-training-rail-contact]',
    pin=live.locator(selector).first(),card=page.locator('#labTrainingRailReview'),status=page.locator('#labStatus');
   assert.equal(await live.locator(selector).count(),0);
   await table.focus();await page.keyboard.press('Space');
   await page.waitForFunction(()=>document.querySelector('#labStatus').textContent.includes('Начальная скорость'));
   await pin.waitFor({state:'visible',timeout:12000});
   assert.match(await status.textContent(),/Начальная скорость/,'first pin appears before the shot finishes');
   const hit=pin.locator('[data-rail-dot=hit]').first();
   if(!mobile)await click(hit);
   else {
    await live.locator(selector).nth(1).waitFor({state:'visible',timeout:8000});
    await click(hit);
   }
   await card.waitFor({state:'visible',timeout:5000});
   const values=await card.locator('tbody tr').allTextContents();
   assert.match(values[0],/Скорость.+м\/с.+м\/с/);
   assert.equal(values.length,2);
   assert.match(values[1],/Вращение.+об\/с.+Боковое/);
   assert.match(await card.textContent(),/Углы от перпендикуляра/);
   assert.match(await card.textContent(),/не число накопленных оборотов/);
   assert.match(await card.locator('h3').textContent(),/Борт 1 · верхний длинный/);
   assert.match(await card.locator('[data-rail-diagram-value=in]').textContent(),/^[\d,]+°$/);
   assert.match(await card.locator('[data-rail-diagram-value=out]').textContent(),/^[\d,]+°$/);
   assert.equal(await card.locator('tbody td').first().evaluate(e=>getComputedStyle(e).verticalAlign),'top');
   assert.ok(await card.locator('[data-rail-diagram-value=in]').evaluate(e=>parseFloat(getComputedStyle(e).fontSize)>=25));
   assert.match(await card.locator('[data-rail-angle-direction=in]').textContent(),/вправо|влево|вверх|вниз/);
   assert.equal(await card.locator('.railAngleToggle').evaluate(e=>{
    const text=([...e.childNodes]).find(n=>n.nodeType===3&&n.textContent.includes('Показать'));
    const range=document.createRange();range.selectNodeContents(text);
    return range.getClientRects().length;
   }),1,'angle overlay toggle stays on one line');

   const mini=card.locator('[data-rail-diagram]');
   assert.equal(await mini.locator('[data-rail-diagram-cushion]').count(),1);
   const arrows=el=>el.evaluate(g=>{
    const i=g.querySelector('line[data-rail-angle-ray=in]'),o=g.querySelector('line[data-rail-angle-ray=out]'),n=g.querySelector('[data-rail-angle-normal]');
    return [i.x2.baseVal.value,i.y2.baseVal.value,o.x1.baseVal.value,o.y1.baseVal.value,n.x1.baseVal.value,n.y1.baseVal.value];
   });
   const correct=([ix,iy,ox,oy,nx,ny])=>ix===ox&&ix===nx&&iy===oy&&iy===ny;
   assert.ok(correct(await arrows(mini)),'entrance ends and exit starts at the cushion normal');
   if(!mobile){
    await card.locator('[data-rail-angle-toggle]').check();
    assert.ok(correct(await arrows(table.locator('[data-rail-angle-overlay]'))));
    const geometry=await table.locator('[data-rail-angle-overlay]').evaluate(g=>{
     const measured=['[data-rail-angle-normal]','line[data-rail-angle-ray=in]','line[data-rail-angle-ray=out]'].map(s=>{
      const n=g.querySelector(s);
      return Math.hypot(n.x2.baseVal.value-n.x1.baseVal.value,n.y2.baseVal.value-n.y1.baseVal.value);
     });
     return {measured,dash:getComputedStyle(g.querySelector('[data-rail-angle-normal]')).strokeDasharray};
    });
    assert.ok(geometry.measured.every(v=>v>90),JSON.stringify(geometry));
    assert.notEqual(geometry.dash,'none');
    assert.match(await card.locator('[data-rail-compression]').textContent(),/^[\d,]+ мм/);
    await card.locator('[data-rail-contact-slow]').evaluate(btn=>btn.click());
    const stage=card.locator('[data-rail-contact-stage]');
    assert.equal(await stage.isVisible(),true);
    assert.equal(await stage.locator('[data-rail-contact-phase]').textContent(),'Касание');
    assert.match(await stage.textContent(),/Длительность касания движок не моделирует/);

    const grip=await card.locator('h3').boundingBox(),initial=await card.boundingBox();
    await page.mouse.move(grip.x+20,grip.y+7);await page.mouse.down();
    await page.mouse.move(grip.x-118,grip.y-62,{steps:10});await page.mouse.up();
    const moved=await card.boundingBox();
    assert.ok(moved.x<initial.x-70&&moved.y<initial.y-35,JSON.stringify({initial,moved}));
    assert.ok(await card.locator('[data-rail-angle-toggle]').isChecked());
   }

   await page.waitForFunction(()=>!document.querySelector('#labNext').disabled,null,{timeout:16000});
   const desc=await live.locator(selector).evaluateAll(els=>els.map(e=>e.getAttribute('aria-label')));
   assert.equal(desc.length,2,JSON.stringify(desc));
   assert.ok(desc.some(d=>d.includes('биток'))&&desc.some(d=>d.includes('Белый 1')),JSON.stringify(desc));
   // Click outside the card, near the unmarked lower left rail.
   const spot=await table.evaluate(svg=>new DOMPoint(36,405).matrixTransform(svg.getScreenCTM()).toJSON());
   if(mobile)await page.touchscreen.tap(spot.x,spot.y);else await page.mouse.click(spot.x,spot.y);
   await card.waitFor({state:'hidden',timeout:4000});
   if(!mobile){
    await pin.focus();await page.keyboard.press('Space');await card.waitFor({state:'visible',timeout:4000});
    assert.equal(await page.locator('#labNext').isDisabled(),false,'Space on a pin must not start a new shot');
    await page.keyboard.press('Escape');
    assert.equal(await pin.evaluate(node=>document.activeElement===node),true);
    const slow=page.locator('#labReplay');
    await click(slow);
    await page.waitForFunction(()=>document.querySelector('#labTable').dataset.replayPhase==='setup',null,{timeout:5000});
    assert.equal(await pin.isVisible(),false);
    assert.equal(await replay.locator(selector).count(),0);
    await replay.locator(selector).first().waitFor({state:'visible',timeout:16000});
    assert.equal(await pin.isVisible(),false);
    await click(slow);
    await pin.waitFor({state:'visible',timeout:8000});
    assert.equal(await replay.locator(selector).first().isVisible(),false);
    assert.deepEqual(await live.locator(selector).evaluateAll(els=>els.map(e=>e.getAttribute('aria-label'))),desc);
    const game=page.locator('.labToolbarSession [data-session-type=game]');
    await click(game);
    assert.equal(await pin.isVisible(),false);
    // Reproduce the screenshot's right-short-rail hit, travelling up both
    // before and after the bounce. Labels must follow their actual rays.
    await page.evaluate(()=>{
     localStorage.setItem('onbill-session-type-v1','training');
     const xy=(x,y)=>[52+684*x/3.5,53+342*y/1.75], layout={cue:xy(2.92,.93),one:xy(.75,.85)};
     sessionStorage.setItem('pantheon-lab-reload-v1',JSON.stringify({layout,initial:layout,heading:-.55,
      mode:'free',power:1.75,striker:'cue',target:'',side:0,vertical:0,reality:'exact'}));
    });
    await page.goto(url+'?rail-test=right#lab',{waitUntil:'domcontentloaded'});
    await table.waitFor({state:'visible',timeout:8000});
    await table.focus();await page.keyboard.press('Space');
    const right=live.locator('[data-rail-number="2"]').first();
    await right.locator('[data-rail-dot=hit]').first().click({timeout:12000});
    assert.match(await card.locator('h3').textContent(),/Борт 2 · правый короткий/);
    await card.locator('[data-rail-angle-toggle]').check();
    const relative=await table.locator('[data-rail-angle-overlay]').evaluate(g=>{
     const n=g.querySelector('[data-rail-angle-normal]').y1.baseVal.value;
     return ['in','out'].map(k=>Number(g.querySelector('[data-rail-angle-label='+k+']').getAttribute('y'))-n);
    });
    assert.ok(relative[0]>0&&relative[1]<0,JSON.stringify(relative));
   }
   assert.deepEqual(errors,[]);
   console.log(mobile?'390px touch: passed':'Desktop live / post-shot / replay: passed');
   await page.close();
  }
 }finally{await browser.close();}
})().catch(err=>{console.error(err);process.exitCode=1;});
