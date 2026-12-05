const {chromium}=require(process.env.PW||'playwright'),assert=require('node:assert/strict');
const url=process.env.APP||'http://127.0.0.1:8080/';
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROME||undefined,args:['--no-sandbox']});
 const p=await b.newPage({viewport:{width:1280,height:840}}),errors=[];p.setDefaultTimeout(7500);p.on('pageerror',e=>errors.push(e.message));
 for(const [hash,selector] of [['#lab','#labTable'],['#pool','#poolTable']]){
  await p.goto(url+hash);
  const numbers=p.locator(selector+' [data-peek-ball-number]:visible');
  await p.locator(selector).waitFor();
  assert.equal(await numbers.count(),0);
  await p.keyboard.down('y');
  assert((await numbers.count())>=2);
  assert((await numbers.allTextContents()).includes('Б'));
  assert((await numbers.allTextContents()).includes('1'));
  await p.keyboard.up('y');
  assert.equal(await numbers.count(),0);
 }
 await p.goto(url+'#lab');
 await p.keyboard.down('y');
 await p.evaluate(()=>window.dispatchEvent(new Event('blur')));
 assert.equal(await p.locator('#labTable [data-peek-ball-number]:visible').count(),0);
 await p.keyboard.up('y');
 await p.locator('header .onbSearchButton').click();
 const input=p.locator('.onbSearchDialog input');
 await input.press('y');
 assert.equal(await input.inputValue(),'y');
 assert.equal(await p.locator('#labTable [data-peek-ball-number]:visible').count(),0);
 assert.deepEqual(errors,[]);
 console.log('Both boards; hold, release, blur, typing isolation passed');
 await b.close();
})().catch(e=>{console.error(e);process.exit(1)});
