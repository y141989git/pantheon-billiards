// Run against locally served OnBill; set INJECT_READY_CSS=1 for a preview
// whose index has not yet been wired with ready-layout.css.
const {chromium}=require(process.env.PLAYWRIGHT_REQUIRE||'playwright');
const assert=require('node:assert/strict');

(async()=>{
 const browser=await chromium.launch(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{});
 const url=process.env.APP_URL||'http://127.0.0.1:8809/';
 try{
  for(const [width,height,touch] of [[1440,900,false],[390,844,true],[844,390,true],[320,680,true]]){
   const page=await browser.newPage({viewport:{width,height},isMobile:touch,hasTouch:touch,serviceWorkers:'block'});
   const errors=[];page.on('pageerror',e=>errors.push(e.message));
   if(process.env.INJECT_READY_CSS)await page.route(u=>u.pathname===new URL(url).pathname,async route=>{
    const response=await route.fetch();
    const html=(await response.text()).replace('</head>','<link rel="stylesheet" href="ready-layout.css?v=1"></head>');
    await route.fulfill({response,body:html});
   });
   const click=locator=>touch?locator.tap({timeout:8000}):locator.click({timeout:8000});
   const fill=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('pantheon-free-table-v1')).layout);
   const dialog=page.locator('#labReadyCatalog'),table=page.locator('#labTable'),ready=page.locator('#labReadyToggle'),
    all=page.locator('#labReadyAll'),cards=dialog.locator('#labReadyCards'),list=dialog.getByRole('button',{name:'Списком'}),
    grid=dialog.getByRole('button',{name:'Плитками'}),closer=dialog.locator('.labReadyCatalogClose'),add=dialog.locator('#labReadyAddExisting');
   const go=async()=>{
    if(page.url()===url+'#lab')await page.reload();else await page.goto(url+'#lab');
    await table.waitFor({state:'visible',timeout:8000});
    if(touch&&await page.locator('#labFullscreen').isVisible())await click(page.locator('#labFullscreen'));
   };
   const mode=async(view,columns)=>{
    assert.equal(await cards.getAttribute('data-view'),view);
    assert.equal(await list.getAttribute('aria-pressed'),String(view==='list'));
    assert.equal(await grid.getAttribute('aria-pressed'),String(view==='grid'));
    assert.equal(await cards.evaluate(el=>getComputedStyle(el).gridTemplateColumns.split(' ').length),columns);
    const card=cards.locator('[data-ready-card]').first();
    const image=await card.locator('svg').boundingBox(),text=await card.locator('.labReadyCardText').boundingBox();
    if(view==='list')assert.ok(image.x+image.width<text.x,`${width} list: ${JSON.stringify({image,text})}`);
    else assert.ok(image.y+image.height<=text.y,`${width} grid: ${JSON.stringify({image,text})}`);
    const [frame,toggle,close]=await Promise.all([dialog.boundingBox(),grid.boundingBox(),closer.boundingBox()]);
    assert.ok(toggle.x>frame.x+frame.width/2&&toggle.y-frame.y<17&&toggle.x+toggle.width<close.x);
    assert.ok(frame.x>=0&&frame.y>=0&&frame.x+frame.width<=width+1&&frame.y+frame.height<=height+1);
   };
   const search=dialog.getByRole('searchbox',{name:'Поиск по расстановкам и упражнениям'});
   async function searchExercises(){
    await click(ready);
    assert.ok(await cards.locator('[data-ready-card]').count()>10);
    await search.fill('клап-штос верхнюю');
    assert.equal(await cards.locator('[data-ready-card="stop-top"]').count(),1);
    assert.equal(await cards.locator('[data-ready-card="stop-bottom"]').count(),0);
    await click(grid);
    assert.equal(await cards.getAttribute('data-view'),'grid');
    assert.equal(await cards.locator('[data-ready-card="stop-top"]').count(),1);
    await click(list);
    await search.fill('кщввю');
    assert.match(await dialog.locator('.labReadySearchCount').textContent(),/Ничего не найдено/);
    await click(dialog.getByRole('button',{name:'Очистить поиск'}));
    assert.equal(await search.inputValue(),'');
    await search.fill('№109 подкатом');
    const exercise=cards.locator('[data-ready-exercise="109"]');
    assert.equal(await exercise.count(),1);
    assert.equal(await exercise.locator('svg').count(),1);
    await add.check();
    assert.equal(await exercise.isDisabled(),true);
    await add.uncheck();
    await click(exercise);
    await dialog.waitFor({state:'hidden',timeout:8500});
    try{await page.locator('#labSource').filter({hasText:/109.*Клапштос с подкатом/}).waitFor({state:'attached',timeout:4500});}catch(e){console.error(width,await page.locator('#labSource').textContent(),errors);throw e;}
   }
   const tileColumns=touch?(width<=350?1:2):3;
   await go();
   await click(ready);
   assert.equal(await closer.evaluate(el=>el===document.activeElement),true);
   assert.ok(await cards.locator('[data-ready-card] svg').count()>10);
   await mode('list',1);
   if(!touch){
    await grid.focus();
    await page.keyboard.press('Space');
   }else await click(grid);
   await mode('grid',tileColumns);
   assert.equal(await dialog.isVisible(),true,'changing view never loads a position');
   const old=await fill();
   await click(add);
   const half=cards.locator('[data-ready-card="half-top"]');
   await click(half);
   await dialog.waitFor({state:'hidden',timeout:8000});
   const populated=await fill();
   assert.equal(Object.keys(populated).length,Object.keys(old).length+2);
   for(const [key,point] of Object.entries(old))assert.deepEqual(populated[key],point);
   if(!touch){
    await all.waitFor({state:'visible',timeout:8000});
    await click(all);
   }else await click(ready);
   await mode('grid',tileColumns);
   assert.equal(await add.isChecked(),true);
   await click(closer);
   await go();
   await click(ready);
   await mode('grid',tileColumns);
   await click(list);
   await mode('list',1);
   if(await add.isChecked())await click(add);
   await click(cards.locator('[data-ready-card="stop-top"]'));
   await dialog.waitFor({state:'hidden',timeout:8000});
   assert.deepEqual(Object.keys(await fill()).sort(),['cue','one']);
   assert.deepEqual(errors,[]);
   console.log(`${width}×${height}: passed`);
   await searchExercises();
   await page.close();
  }
 }finally{await browser.close();}
})().catch(err=>{console.error(err);process.exitCode=1;});
