const {chromium,devices}=require(process.env.PLAYWRIGHT_REQUIRE||'playwright');
const assert=require('node:assert/strict');
const box=async p=>await p.locator('#labTable').evaluate(e=>{
 const r=e.getBoundingClientRect(),x=Math.max(2,Math.min(innerWidth-2,r.x+r.width/2)),y=Math.max(2,Math.min(innerHeight-2,r.y+r.height/2)),hit=document.elementFromPoint(x,y);
 return {width:r.width,height:r.height,top:r.top,bottom:r.bottom,view:innerHeight,seen:!!hit?.closest('#labTable')};
});
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
 try{
 for(const kind of ['desktop','portrait']){
  const c=await b.newContext(kind==='portrait'?{...devices['Pixel 7'],colorScheme:'dark',serviceWorkers:'block'}:{viewport:{width:1440,height:825},colorScheme:'dark',serviceWorkers:'block'});
  const p=await c.newPage(),errs=[];p.on('pageerror',e=>errs.push(e.message));
  await p.goto((process.env.APP_URL||'http://127.0.0.1:8769/')+'#lab');
  await p.locator('#labTable').waitFor();
  await p.locator('[data-session-type=auto]:visible').first().click({force:true});
  await p.locator('#labAutoPyramidStart').click();
  await p.waitForTimeout(300);
  const a=await box(p);assert.ok(a.seen,kind+' at start: '+JSON.stringify(a));
  await p.waitForFunction(()=>document.querySelector('#labAutoPyramidPhase').textContent.includes('Разбой-свояк'),{},{timeout:20000});
  await p.waitForTimeout(600);
  const q=await box(p);assert.ok(q.seen,kind+' during strike: '+JSON.stringify(q));assert.deepEqual(errs,[]);
  console.log(kind,a,q);
  await c.close();
 }
 }finally{await b.close();}
})().catch(err=>{console.error(err);process.exitCode=1;});
