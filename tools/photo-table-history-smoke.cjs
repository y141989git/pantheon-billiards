const {chromium} = require(process.env.PW || 'playwright');
const assert = require('node:assert/strict');
const base = process.env.APP || 'http://127.0.0.1:8080/';
(async () => {
  const browser = await chromium.launch({executablePath: process.env.CHROME || undefined, headless: true});
  try {
    const ctx = await browser.newContext();
    const page = await ctx.newPage();
    await page.goto(new URL('photo-table-history.js', base).href);
    const saved = await page.evaluate(async () => {
      const history = await import(location.href);
      const first = await history.saveTablePhoto(new File([new Uint8Array([1, 3, 7, 8])], 'parlor.png', {type:'image/png'}));
      await new Promise(resolve => setTimeout(resolve, 15));
      const second = await history.saveTablePhoto(new Blob(['second'], {type:'image/webp'}));
      await history.updateTablePhoto(first.id, {corners: [[0, 0], [100, 0], [100, 70], [0, 70]], layout: {balls:[{id:'cue', x:1, y:.7}]}});
      await history.updateTablePhoto(first.id, {layout: null});
      let rejected;
      try { await history.updateTablePhoto(second.id, {layout() {}}); }
      catch (error) { rejected = error.name; }
      return {first, second, rejected};
    });
    assert.equal(saved.rejected, 'DataCloneError');
    await page.reload();
    const inspected = await page.evaluate(async id => {
      const history = await import(location.href);
      const list = await history.listTablePhotos();
      const first = await history.readTablePhoto(id);
      const body = Array.from(new Uint8Array(await first.blob.arrayBuffer()));
      const meta = list.find(record => record.id === id);
      await history.deleteTablePhoto(id);
      return {list, body, meta, gone: await history.readTablePhoto(id), remaining: await history.listTablePhotos()};
    }, saved.first.id);
    assert.deepEqual(inspected.list.map(x => x.id), [saved.second.id, saved.first.id]);
    assert(inspected.list.every(x => !('blob' in x)));
    assert.equal(inspected.meta.name, 'parlor.png');
    assert.deepEqual(inspected.meta.corners, [[0, 0], [100, 0], [100, 70], [0, 70]]);
    assert.equal(inspected.meta.layout, null);
    assert.deepEqual(inspected.body, [1, 3, 7, 8]);
    assert.equal(inspected.gone, null);
    assert.deepEqual(inspected.remaining.map(x => x.id), [saved.second.id]);
    const freshPage = await browser.newPage();
    await freshPage.goto(new URL('photo-table-history.js', base).href);
    const otherBrowserProfile = await freshPage.evaluate(async () => (await import(location.href)).listTablePhotos());
    assert.deepEqual(otherBrowserProfile, []);
    console.log('Photo history persists after reload, separates original blobs, preserves bytes, and deletes atomically.');
  } finally {
    await browser.close();
  }
})().catch(error => { console.error(error); process.exitCode = 1; });
