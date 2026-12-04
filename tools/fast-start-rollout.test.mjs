import test from 'node:test';
import assert from 'node:assert/strict';
import {fastStartRollout} from './fast-start-rollout.mjs';

test('a measured-speed cue with slight draw can preserve the 4.5-traverse target without artificial damping',()=>{
 const {standard,center,controlled,traverseM}=fastStartRollout();
 assert.ok(standard.launchMps<5.4&&standard.launchMps>5);
 assert.equal(center.launchMps,6.5);
 assert.ok(center.traverses>5.7);
 assert.equal(controlled.launchMps,6.5);
 assert.ok(controlled.early.speedMps>6.25);
 assert.ok(controlled.early.distanceM>standard.early.distanceM);
 assert.ok(Math.abs(controlled.rolloutM-4.5*traverseM)<.045);
 assert.ok(controlled.tipOffsetMm< -9 && controlled.tipOffsetMm> -13);
 assert.equal(controlled.railHits,4);
 assert.equal(controlled.termination,'rest');
});
test('unreachable target gives no profile, not hidden braking',()=>{
 assert.equal(fastStartRollout({targetTraverses:8}).controlled,null);
 assert.throws(()=>fastStartRollout({launchMps:0}),RangeError);
});
