import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {releases} from '../history.js';
test('the site and simulator display the same release as the latest notes and offline cache', () => {
 const latest=releases.at(-1).version;
 const html=readFileSync(new URL('../index.html',import.meta.url),'utf8');
 const sw=readFileSync(new URL('../sw.js',import.meta.url),'utf8');
 assert.equal(html.match(/<span class="headerVersion"[^>]*>([^<]*)/)[1],latest);
 assert.equal(html.match(/<span class="labVersion" id="labRelease">v([^<]*)/)[1],latest);
 assert.equal(html.match(/<footer>© 2026 OnBill[^<]*· v([^<]*)/)[1],latest);
 assert.ok(sw.includes('CACHE=\'pantheon-billiards-v'+latest+'-'));
});
