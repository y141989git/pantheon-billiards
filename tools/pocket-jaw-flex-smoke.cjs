const {chromium}=require(process.env.PLAYWRIGHT_REQUIRE||'playwright');
(async()=>{
 const browser=await chromium.launch(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{});
 try {
 const page=await browser.newPage({viewport:{width:1440,height:900}});
 const errors=[];page.on('pageerror',err=>errors.push(err.message));
 await page.goto((process.env.APP_URL||'http://127.0.0.1:8769/')+'#lab');
 await page.evaluate(async()=>{
  const {field}=await import('./table.js?v=256');
  const to=(x,y)=>[field.x+x*field.w/3.5,field.y+y*field.h/1.75];
  const layout={cue:to(1.77,.93),one:to(1.77,.14)};
  sessionStorage.setItem('pantheon-lab-reload-v1',JSON.stringify({layout,initial:layout,heading:-Math.PI/2,mode:'free',power:3,striker:'cue',target:'one',side:0,vertical:0,reality:'exact'}));
 });
 await page.reload();
 await page.evaluate(()=>{
  window.liveJawFrames=[];
  const main=document.getElementById('labTable');
  new MutationObserver(rs=>{
   for(const r of rs)if(r.attributeName==='data-jaw-flex')window.liveJawFrames.push({side:r.target.dataset.jawFlex,d:r.target.querySelector('[data-pocket-surface]').getAttribute('d')});
  }).observe(main,{subtree:true,attributes:true,attributeFilter:['data-jaw-flex']});
 });
 await page.locator('#labTable').focus();await page.keyboard.press('Space');
 const button=page.locator('#labRailReplay[data-replay-outcome="miss"]');
 await button.waitFor({state:'visible',timeout:17000});
 const normal=await page.evaluate(()=>window.liveJawFrames);
 if(!normal.some(f=>f.side==='1')||!normal.some(f=>f.side===undefined)||normal.find(f=>f.side==='1').d===normal.find(f=>f.side===undefined).d)throw Error('main view jaw did not locally flex and recover');
 console.log('normal view: right jaw deformed and recovered');
 await page.evaluate(()=>{
  window.jawFrames=[];
  const pane=document.getElementById('labMissLensTable');
  new MutationObserver(rs=>{
   for(const r of rs)if(r.attributeName==='data-jaw-flex')window.jawFrames.push({side:r.target.dataset.jawFlex,d:r.target.querySelector('[data-pocket-surface]').getAttribute('d')});
  }).observe(pane,{subtree:true,attributes:true,attributeFilter:['data-jaw-flex']});
 });
 await button.click();
 await page.waitForFunction(()=>window.jawFrames.some(f=>f.side==='1'),null,{timeout:10000});
 await page.waitForFunction(()=>window.jawFrames.some(f=>f.side===undefined));
 const frames=await page.evaluate(()=>window.jawFrames);
 if(frames.find(f=>f.side==='1').d===frames.find(f=>f.side===undefined).d)throw Error('jaw outline did not move');
 if(errors.length)throw Error(errors.join('\n'));
 console.log('deformed the actual right pocket cavity and recovered; no page errors');
 } finally {await browser.close();}
})().catch(err=>{console.error(err);process.exit(1)});
