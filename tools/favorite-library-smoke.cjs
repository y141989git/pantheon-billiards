const assert=require('node:assert/strict'),{chromium}=require(process.env.PW||'playwright');
const origin=process.env.APP||'http://127.0.0.1:8875/';
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME,args:['--no-sandbox']});
 try{
  const p=await browser.newPage({viewport:{width:1360,height:940},serviceWorkers:'block',reducedMotion:'reduce'});p.setDefaultTimeout(13000);
  const errors=[];p.on('pageerror',e=>errors.push(e.message));
  const legacy={id:'legacy-before-user-update',savedAt:1780100000000,shot:{historyId:'legacy',layout:{cue:[275,218],one:[385,218]},
   striker:'cue',target:'one',heading:0,power:2.5,side:0,vertical:0,ballSet:'super-pro-67',reality:'exact',
   params:{},execution:{angle:0,power:2.5,side:0,vertical:0},favoriteResult:{kind:'object'}}};
  await p.addInitScript(record=>{
   if(sessionStorage.getItem('favorite-test-seeded'))return;
   sessionStorage.setItem('favorite-test-seeded','1');
   localStorage.setItem('onbill-favorite-shots-v1',JSON.stringify([record]));
  },legacy);
  await p.goto(origin+'#favorites');await p.waitForFunction(()=>document.documentElement.dataset.onbillAppReady==='true');
  const dialog=p.locator('#labFavoriteShotsDialog'),card=dialog.locator('[data-favorite-id]');
  await dialog.waitFor();
  assert.equal(await card.count(),1);
  assert.equal(await card.getAttribute('data-favorite-id'),legacy.id);
  const pic=card.locator('img.labFavoriteShotPreview');
  await p.waitForFunction(()=>document.querySelector('.labFavoriteShotPreview')?.naturalWidth>0);
  assert.match(decodeURIComponent(await pic.getAttribute('src')),/favorite-art-.+white/);
  const stored=await p.evaluate(()=>new Promise((resolve,reject)=>{
   const open=indexedDB.open('onbill-personal-library',1);open.onerror=reject;open.onsuccess=()=>{
    const r=open.result.transaction('collections','readonly').objectStore('collections').get('favorite-shots');r.onsuccess=()=>resolve(r.result);
   };
  }));
  assert.equal(stored.entries[0].id,legacy.id);assert.match(stored.entries[0].thumbnail,/<svg/);
  await p.evaluate(()=>localStorage.removeItem('onbill-favorite-shots-v1'));
  await p.reload();await p.waitForFunction(()=>document.documentElement.dataset.onbillAppReady==='true');
  await p.evaluate(()=>{location.hash='#favorites';});await dialog.waitFor();assert.equal(await card.count(),1);
  await card.locator('.labFavoriteShotPlay').click();
  const status=p.locator('#labStatus');
  assert.match(await status.textContent(),/через 1 секунду/);
  assert.match(await p.locator('#lab-cue').getAttribute('transform'),/275 218/);
  await p.waitForTimeout(500);
  assert.match(await status.textContent(),/через 1 секунду/);
  await p.waitForFunction(()=>document.querySelector('#labStatus').textContent.includes('Начальная скорость'));
  assert.deepEqual(errors,[]);
  console.log('legacy favorite preserved; thumbnail in IndexedDB; opens via menu route and delayed until after 500ms');
 }finally{await browser.close();}
})().catch(err=>{console.error(err);process.exit(1);});
