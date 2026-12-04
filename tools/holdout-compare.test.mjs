import assert from 'node:assert/strict';
import test from 'node:test';
import {readFileSync} from 'node:fs';
import {compareHoldout} from './holdout-compare.mjs';
const fixture=JSON.parse(readFileSync(new URL('./fixtures/match-fast-holdout-06-2907.json',import.meta.url)));
test('spin hypotheses keep measured launch direction and mark unobserved input',()=>{
 const tips=[{vertical:0,side:0},{vertical:-.25,side:-.25},{vertical:.25,side:.25}];
 const {early, experimental, tipHypotheses}=compareHoldout(fixture,{tipHypotheses:tips});
 for(const row of tipHypotheses){
  assert.ok(Math.abs(row.initial.heading-early.direction)<1e-9);
  assert.equal(row.launch,experimental.launch);
  assert.equal(row.status,'hypothesis, not observed');
 }
 assert.equal(tipHypotheses[0].hitTime,experimental.hitTime);
 assert.deepEqual(tipHypotheses[0].windows,experimental.windows);
 assert.ok(tipHypotheses[1].initial.wz>0);
 assert.ok(tipHypotheses[2].initial.wz<0);
 assert.throws(()=>compareHoldout(fixture,{tipHypotheses:[{vertical:.6,side:.6}]}),/\.65/);
});

test('launch-window fit uses pre-contact speed only, not residual or pocket',()=>{
 const f=JSON.parse(readFileSync(new URL('./fixtures/match-fast-holdout-07-11941.json',import.meta.url)));
 const unfit=compareHoldout(f);
 const fit=compareHoldout(f,{fitLaunchWindow:true});
 assert.equal(fit.launchFit.window,'launchEarly');
 assert.ok(fit.launchFit.error<.02);
 assert.ok(fit.experimental.launch>unfit.experimental.launch);
 assert.equal(fit.baseline.launch,unfit.baseline.launch);
 const newData=structuredClone(f);newData.windows.cueAfter.points[1][1]+=.25;
 const alternate=compareHoldout(newData,{fitLaunchWindow:true});
 assert.deepEqual(alternate.launchFit,fit.launchFit,'later samples never steer launch tuning');
});
