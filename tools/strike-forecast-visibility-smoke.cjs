const assert=require('node:assert/strict');
const {chromium}=require(process.env.PW||'playwright');
const origin=process.env.APP||'http://127.0.0.1:8875/';
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME});
 try{
  const page=await browser.newPage({viewport:{width:1250,height:850},serviceWorkers:'block'});
  await page.addInitScript(()=>{
   const xy=(x,y)=>[52+x*684/3.5,53+y*342/1.75];
   const layout={cue:xy(.88,.52),one:xy(1.05,1.30)};
   sessionStorage.setItem('pantheon-lab-reload-v1',JSON.stringify({layout,initial:layout,mode:'free',immersive:true,
    power:1.41,heading:1.37,striker:'cue',target:'one',side:-.35,vertical:.42,reality:'exact'}));
  });
  await page.goto(origin+'#lab');
  const board=page.locator('#labTable');
  const guides='#labTable [data-central-shot-guide], #labTable [data-guide-route]';
  await page.locator('#labGuideMode').evaluate(e=>{e.value='full';e.dispatchEvent(new Event('change'));});
  await board.locator('[data-guide-route]').first().waitFor({state:'visible'});
  const seen=await page.evaluate(guides=>new Promise(resolve=>{
   const counts=[];
   const list=()=>Array.from(document.querySelectorAll(guides)).filter(el=>getComputedStyle(el).display!=='none').length;
   document.querySelector('#labStrike').click();
   function watch(){counts.push(list());if(counts.length===9)resolve(counts);else requestAnimationFrame(watch);}
   requestAnimationFrame(watch);
  }),guides);
  assert.deepEqual(seen,Array(9).fill(0));
  console.log('Forecast guides visible before aiming, absent across first nine rendered stroke frames');
 }finally{await browser.close();}
})().catch(err=>{console.error(err);process.exitCode=1;});
