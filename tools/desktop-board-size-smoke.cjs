const assert = require('node:assert/strict');
const { chromium } = require(process.env.PLAYWRIGHT_REQUIRE || 'playwright');
const url = (process.env.APP_URL || 'http://127.0.0.1:18801/').split('#')[0] + '#lab';

(async () => {
  const browser = await chromium.launch(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {});
  try {
    for (const [width, height] of [[1440, 900], [1440, 690], [1024, 640], [840, 540]]) {
      const page = await browser.newPage({ viewport: { width, height }, serviceWorkers: 'block' });
      page.setDefaultTimeout(8000);
      const errors = [];
      page.on('pageerror', e => errors.push(e.message));
      await page.goto(url,{waitUntil:'domcontentloaded'});
      await page.locator('#labTable').waitFor();
      await page.waitForFunction(() => document.querySelector('#labPanel').classList.contains('labWindowDesk'));
      const settle = () => page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
      await settle();
      const bounds = await page.evaluate(() => {
        const rect = s => document.querySelector(s).getBoundingClientRect();
        return {
          boardBottom: rect('#labTable').bottom, forceTop: rect('.labPullShot').top,
          toolsTop: rect('#labGameTools').top, cutTop: rect('#labCutPanel').top,
          tipTop: rect('#labTipPopup').top, scrollWidth: document.scrollingElement.scrollWidth,
          viewportWidth: document.documentElement.clientWidth
        };
      });
      assert.ok(bounds.forceTop >= bounds.boardBottom, JSON.stringify(bounds));
      assert.ok(bounds.toolsTop >= bounds.boardBottom && bounds.cutTop >= bounds.toolsTop && bounds.tipTop >= bounds.toolsTop, JSON.stringify(bounds));
      assert.ok(bounds.scrollWidth <= bounds.viewportWidth, JSON.stringify(bounds));
      const scale = () => page.locator('#labTable').evaluate(e => Math.hypot(e.getScreenCTM().a, e.getScreenCTM().b));
      const windowScale = await scale();
      await page.locator('#labCutPanel').scrollIntoViewIfNeeded();
      assert.ok(await page.evaluate(() => scrollY > 0));
      assert.equal(await scale(), windowScale);
      await page.locator('#labFullscreen').click();
      await page.waitForFunction(() => document.body.classList.contains('labImmersive'));
      await settle();
      assert.ok(Math.abs((await scale() - windowScale)*764) < 3, `${width}×${height}: fullscreen size differs`);
      await page.locator('#labFocusExit').click();
      await page.waitForFunction(() => document.querySelector('#labPanel').classList.contains('labWindowDesk'));
      await settle();
      assert.equal(await scale(), windowScale);
      assert.deepEqual(errors, []);
      console.log(`${width}×${height}: equal playing surfaces, window controls below, no horizontal overflow`);
      await page.close();
    }
  } finally { await browser.close(); }
})().catch(err => { console.error(err); process.exitCode = 1; });
