import test from 'node:test';
import assert from 'node:assert/strict';
import {compareVolodinStorozhenko} from './volodin-storozhenko-2419.mjs';

test('slow near-normal PTS sample cannot uniquely identify rotation',()=>{
 const d=compareVolodinStorozhenko();
 assert.ok(Math.abs(d.before.speed-1.14)<.02);
 assert.ok(Math.abs(d.after.speed-.59)<.02);
 assert.ok(Math.abs(d.bySpin[0].after.speed-d.after.speed)<.06);
 assert.ok(d.bySpin[2].after.speed-d.after.speed>.18);
 assert.match(d.timing,/not a strict/);
});
