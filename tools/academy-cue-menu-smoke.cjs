const assert=require('node:assert/strict');
const {chromium}=require(process.env.PLAYWRIGHT_REQUIRE||'playwright');
const url=new URL('academy.html',process.env.APP_URL||'http://127.0.0.1:18843/').href;
(async()=>{
 const browser=await chromium.launch(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{});
 try{
  for(const [width,touch] of [[1440,false],[390,true],[320,true]]){
   const page=await browser.newPage({viewport:{width,height:844},isMobile:touch,hasTouch:touch,serviceWorkers:'block'});
   await page.goto(url);
   const button=page.getByRole('button',{name:'Разделы Академии',exact:true});
   const menu=page.locator('#academyMenu'),site=page.getByRole('button',{name:'Меню сайта',exact:true});
   const click=loc=>touch?loc.tap():loc.click();
   assert.equal(await button.getAttribute('aria-expanded'),'false');
   await menu.waitFor({state:'hidden'});
   assert.equal(await button.locator('svg radialGradient').count(),2);
   await click(button);
   assert.equal(await button.getAttribute('aria-expanded'),'true');
   const expected=[['Упражнения','#masters-training'],['Мои комментарии','#yura-comments'],
    ['Методички','#methods'],['Официальные правила','#official-rules'],['Словечки','#words']];
   for(const [text,hash] of expected){
    const link=menu.getByRole('link',{name:text});
    assert.equal(await link.getAttribute('href'),hash);
    assert.ok(await link.isVisible(),text);
   }
   const rect=await menu.boundingBox();
   assert.ok(rect.x>=0&&rect.x+rect.width<=width,JSON.stringify(rect));
   assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),width);
   assert.equal(await page.getByRole('link',{name:'К симулятору',exact:true}).getAttribute('href'),'./#lab');
   await click(menu.getByRole('link',{name:'Мои комментарии'}));
   await page.waitForURL('**/academy.html#yura-comments');
   await menu.waitFor({state:'hidden'});
   assert.equal(await button.getAttribute('aria-expanded'),'false');
   if(!touch){
    await button.focus();
    await page.keyboard.press('Enter');
    assert.equal(await menu.locator('[aria-current=location]').getAttribute('href'),'#yura-comments');
    assert.equal(await page.evaluate(()=>document.activeElement?.hash),'#yura-comments');
    await page.keyboard.press('ArrowDown');
    assert.equal(await page.evaluate(()=>document.activeElement?.hash),'#methods');
    await page.keyboard.press('End');
    assert.equal(await page.evaluate(()=>document.activeElement?.hash),'#words');
    await page.keyboard.press('Escape');
    assert.equal(await menu.isHidden(),true);
    assert.equal(await page.evaluate(()=>document.activeElement.id),'academyMenuToggle');
    await click(site);
    assert.equal(await site.getAttribute('aria-expanded'),'true');
    await click(button);
    assert.equal(await site.getAttribute('aria-expanded'),'false');
    assert.equal(await menu.isVisible(),true);
    await page.locator('#academy-title').click();
    assert.equal(await menu.isHidden(),true);
   }
   console.log(width+'px Academy cue-ball menu: passed');
   await page.close();
  }
 }finally{await browser.close();}
})().catch(err=>{console.error(err);process.exitCode=1;});
