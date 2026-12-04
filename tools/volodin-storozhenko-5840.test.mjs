import test from 'node:test';
import assert from 'node:assert/strict';
import {compareMiddlePocket} from './volodin-storozhenko-5840.mjs';
test('matching remaining speed alone does not match the path after contact',()=>{
 const {observed,cases}=compareMiddlePocket(),zero=cases.find(c=>c.tip===0),draw=cases.find(c=>c.tip===-.2);
 assert.equal(zero.pot.pocket,observed.outcome.pocket);
 assert.ok(Math.abs(zero.cue.fit.speed-observed.cue.speed)<.06);
 assert.ok(Math.abs(zero.cue.fit.direction-observed.cue.direction)>30);
 assert.ok(Math.abs(draw.cue.fit.direction-observed.cue.direction)<8);
 assert.ok(observed.target.speed-draw.target.fit.speed>.20);
 assert.equal(observed.outcome.tip,null);
});
