import test from 'node:test';
import assert from 'node:assert/strict';
import {compareMeasuredBreak} from './karaneev-zaytsev-2919.mjs';

test('edge break reproduces cue rebound but does not identify the exact strike',()=>{
 const d=compareMeasuredBreak();
 assert.ok(Math.abs(d.observed.early.speed-5.08)<.02);
 assert.ok(Math.abs(d.observed.post.speed-2.11)<.02);
 const q=d.cases.find(c=>c.tip===0&&c.aimCorrection===0&&c.ballSet==='super-pro-67'&&c.rackGeometry==='raw');
 assert.equal(q.first,d.observed.likelyFirst);
 assert.ok(Math.abs(q.post.fit.speed-d.observed.post.speed)<.10);
 assert.ok(Math.abs(q.post.fit.direction-d.observed.post.direction)<2);
 assert.ok(d.cases.some(c=>c.first!==q.first));
 assert.ok(d.cases.some(c=>c.post.reason==='crosses-next-event'));
});
