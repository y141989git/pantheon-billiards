const assert=require('node:assert/strict');
const pw=require(process.env.PLAYWRIGHT_REQUIRE||'playwright');
(async()=>{
const browser=await pw.chromium.launch(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{});
for (const mode of ['exact','realistic']){
 const p=await browser.newPage({viewport:{width:1440,height:825}});p.on('pageerror',console.error);
 await p.goto((process.env.APP_URL||'http://127.0.0.1:8769/')+'#lab');
 await p.locator('#labTable').waitFor();
 await p.locator('[data-session-type=auto]:visible').first().click({force:true});
 await p.locator('#labAutoPyramidReality').selectOption(mode);
 await p.locator('#labAutoPyramidStart').click();
 await p.waitForFunction(()=>document.querySelector('#labAutoPyramidPhase').textContent.includes('Разбой-свояк'),{},{timeout:20000});
 console.log(mode,await p.locator('#labAutoPyramidPhase').textContent(),await p.locator('#labPower').inputValue());
 await p.locator('#labAutoPyramidPause').click();
 await p.waitForFunction(()=>!document.querySelector('#labAutoPyramidSkip').disabled);
 await p.locator('#labAutoPyramidSkip').click();
 await p.waitForFunction(()=>document.querySelector('#labAutoPyramidPhase').textContent.includes('Пауза после удара 1'),{},{timeout:20000});
 const score=await p.locator('#labAutoPyramidScore').textContent();
 console.log(mode,'finished',score,await p.locator('#labPocketReport').textContent());
 if(mode==='exact'){
  assert.notEqual(score,'0 / 15');
  assert.match(await p.locator('#labPocketReport').textContent(),/Биток →/i);
 }
 await p.close();
}
await browser.close();
})().catch(e=>{console.error(e);process.exit(1)});
