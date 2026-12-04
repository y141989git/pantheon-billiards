import test from 'node:test';
import assert from 'node:assert/strict';
import {compareFastDoubleRail} from './volodin-mironova-5714.mjs';
test('fast double rail improves in part but is not reproduced by the candidate cap',()=>{
 const {observed,cases}=compareFastDoubleRail(),base=cases.find(x=>x.relief===0&&x.roll===1&&x.side===0),
 trial=cases.find(x=>x.relief===.5&&x.roll===1&&x.side===0);
 assert.equal(observed.intermediateSpeed,null);
 assert.ok(trial.fit.speed-base.fit.speed>.15);
 assert.ok(observed.after.speed-trial.fit.speed>.6);
 assert.ok(Math.max(...cases.map(x=>x.fit.speed))<observed.after.speed-.20);
 assert.ok(cases.every(x=>x.remainingEnergy<=1));
});
