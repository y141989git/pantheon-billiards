const assert=require('node:assert/strict');
const {chromium}=require(process.env.PLAYWRIGHT_REQUIRE||'playwright');
const url=(process.env.APP_URL||'http://127.0.0.1:8769/')+'?test=modes#lab';
(async()=>{
 const b=await chromium.launch(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{});
 try{
  for(const [width,height] of [[840,540],[1024,640],[1138,710],[1440,900]]){
   const p=await b.newPage({viewport:{width,height},serviceWorkers:'block'});p.setDefaultTimeout(9000);
   await p.goto(url,{waitUntil:'domcontentloaded'});
   await p.locator('#labFullscreen').click();
   await p.waitForFunction(()=>document.body.classList.contains('labImmersive'));
   for(const mode of ['realistic','exact']){
    await p.locator('#labFocusBar [data-reality='+mode+']').click();
    const d=await p.locator('#labFocusBar').evaluate(bar=>{
     const buttons=[...bar.querySelectorAll('button[data-reality],button[data-session-type]')].filter(e=>e.getClientRects().length);
     const ranges=buttons.map(e=>{
      const b=e.getBoundingClientRect(),r=new Range();r.selectNodeContents(e);
      return {text:e.textContent.trim(),outside:[...r.getClientRects()].some(t=>t.width>0&&(t.left<b.left-.5||t.right>b.right+.5||t.top<b.top-.5||t.bottom>b.bottom+.5)),
       left:b.left,right:b.right};
     });
     return {ranges,width:document.documentElement.clientWidth};
    });
    assert.ok(d.ranges.some(x=>x.text==='Идеал'),JSON.stringify(d));
    assert.deepEqual(d.ranges.filter(x=>x.outside||x.right>d.width+1||x.left<0),[],JSON.stringify(d));
   }
   console.log(width+'×'+height+': mode labels fit in both selected states');
   await p.close();
  }
 }finally{await b.close();}
})().catch(err=>{console.error(err);process.exitCode=1;});
