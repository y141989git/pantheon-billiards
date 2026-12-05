const fs=require('node:fs/promises'),http=require('node:http'),path=require('node:path'),assert=require('node:assert/strict');
const pw=require(process.env.PW||'playwright');
const prod=process.env.HOME+'/Projects/onbill-video-exercises-preview';
const local=new Set(['academy-yura-notes.local.json','match-reviews-local.json']);
const base=path.join(__dirname,'..');
const server=http.createServer(async(req,res)=>{
 const name=new URL(req.url,'http://localhost').pathname.slice(1);
 if(!name){res.setHeader('content-type','text/html');return res.end('<title>Launch capture</title>');}
 try{
  res.setHeader('content-type',name.endsWith('.html')?'text/html; charset=utf-8':name.endsWith('.css')?'text/css; charset=utf-8':name.endsWith('.json')?'application/json':name.endsWith('.svg')?'image/svg+xml':'text/javascript; charset=utf-8');
  res.end(await fs.readFile(local.has(name)?path.join(prod,name):path.join(base,name)));
 }catch{res.statusCode=404;res.end();}
});
(async()=>{
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
 const b=await pw.chromium.launch({executablePath:process.env.CHROME,args:['--no-sandbox']});
 try{
  const p=await b.newPage({viewport:{width:390,height:844},serviceWorkers:'block'}),url='http://127.0.0.1:'+server.address().port;
  const errors=[];p.on('pageerror',err=>errors.push(err.message));
  await p.addInitScript(()=>{localStorage.setItem('pantheon-theme-v1','dark');localStorage.setItem('onbill-coach-feedback-v1',JSON.stringify([{id:'feedback-test',createdAt:1700000000000,rating:'good',position:{striker:'cue',balls:[{id:'cue',x:.5,y:.6}]},label:'Проверенный вариант',note:'Биток остался в игре'}]));});
  await p.goto(url+'/coach-profile.html');
  await p.waitForFunction(()=>document.getElementById('coach-rules-list').children.length===6);
  await p.locator('#coach-video-list li').first().waitFor();
  assert.equal(await p.locator('#coach-good-count').textContent(),'1');
  assert.equal(await p.locator('html').getAttribute('data-theme'),'dark');
  assert.equal(await p.locator('h1').textContent(),'ИИ-тренер OnBill');
  assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);
  await p.getByRole('button',{name:/Проверить в симуляторе: Дальний чужой/}).click();
  await p.waitForURL(/#lab$/);
  const snapshot=await p.evaluate(()=>JSON.parse(sessionStorage.getItem('pantheon-lab-reload-v1')));
  assert.equal(snapshot.power,3.25);assert.equal(snapshot.target,'two');
  const fallback=await b.newPage({viewport:{width:1280,height:800},serviceWorkers:'block'});
  await fallback.route('**/*local.json*',route=>route.fulfill({status:404}));
  await fallback.goto(url+'/coach-profile.html');
  assert.equal(await fallback.locator('#coach-rules-list article').count(),3);
  assert.equal(await fallback.locator('#coach-good-count').textContent(),'0');
  assert.equal(await fallback.locator('#coach-video-list').isVisible(),false);
  assert.deepEqual(errors,[]);
  console.log('OnBill profile: dark mobile, complete local examples, local feedback, actual video notes, snapshot launch and public fallback passed');
 }finally{await b.close();}
})().catch(err=>{console.error(err);process.exitCode=1;}).finally(()=>server.close());
