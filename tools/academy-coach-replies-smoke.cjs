const assert = require('node:assert/strict');
const { chromium } = require(process.env.PLAYWRIGHT_REQUIRE || 'playwright');
const app = process.env.APP_URL || 'http://127.0.0.1:8769/';
(async () => {
 const browser = await chromium.launch(process.env.CHROMIUM_PATH ? {executablePath:process.env.CHROMIUM_PATH} : {});
 try {
  for (const width of [1440,390]) {
   const page = await browser.newPage({viewport:{width,height:900},serviceWorkers:'block'});
   await page.goto(app+'academy.html#yura-comments');
   const comment=page.locator('#yura-aim-after-tip');
   const block=comment.getByRole('complementary',{name:'Ответ тренера OnBill'});
   await block.waitFor();
   assert.equal(await comment.locator('.yura-launch').count(),1);
   const up=block.getByRole('button',{name:'👍 Полезно'}),down=block.getByRole('button',{name:'👎 Не согласен'});
   await up.click();
   assert.equal(await up.getAttribute('aria-pressed'),'true');
   await page.reload();
   await up.waitFor();
   assert.equal(await up.getAttribute('aria-pressed'),'true');
   await down.click();
   assert.equal(await up.getAttribute('aria-pressed'),'false');
   assert.equal(await down.getAttribute('aria-pressed'),'true');
   const [download]=await Promise.all([page.waitForEvent('download'),page.getByRole('button',{name:'Скачать оценки тренера'}).click()]);
   assert.match(download.suggestedFilename(),/\.json$/u);
   await down.click();
   assert.equal(await down.getAttribute('aria-pressed'),'false');
   assert.equal(await page.getByRole('button',{name:'Скачать оценки тренера'}).count(),0);
   const next={replies:[{cardId:'aim-after-tip',id:'same-pocket-room',revision:2,kind:'clarify',body:'Обновление ответа без перезагрузки'}]};
   await page.route('**/academy-coach-replies.local.json',r=>r.fulfill({json:next}));
   await page.evaluate(()=>window.dispatchEvent(new Event('focus')));
   await block.getByText(next.replies[0].body).waitFor();
   assert.equal(await up.getAttribute('aria-pressed'),'false');
   assert.equal(await page.locator('#yura-corner-choice .yura-coach-reply').count(),0);
   await page.locator('#yura-comment-search').fill('обновление ответа');
   assert.equal(await page.locator('.yura-comment:not([hidden])').count(),1);
   assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=document.documentElement.clientWidth));
   await page.close();
  }
  console.log('Coach replies: desktop and phone, vote, reload, export, live refresh, search passed');
 } finally {await browser.close();}
})().catch(err=>{console.error(err);process.exitCode=1;});

