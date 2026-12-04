import test from 'node:test';
import assert from 'node:assert/strict';
import {fitLinear,fitSamePhase} from './contact-phase-fit.mjs';
test('uses elapsed timestamp, not frame number, for uneven cadence',()=>{
 const r=fitLinear([[.01,.02,.03],[.045,.09,.135],[.1,.2,.3]]);
 assert.ok(Math.abs(r.speed-Math.hypot(2,3))<1e-12);
 assert.ok(r.residualM<1e-12);
 assert.equal(fitLinear([[1,0,0],[1,1,1]]),null);
});
const trace=[[0,0,0],[.1,.1,0],[.2,.2,0],[.3,.1,0],[.4,0,0]];
test('interpolates exact timestamp without borrowing from a different phase',()=>{
 assert.ok(Math.abs(fitSamePhase(trace,[.03,.15],0,.25).fit.speed-1)<1e-12);
 assert.equal(fitSamePhase(trace,[.03,.25],0,.25).reason,'crosses-next-event');
 assert.equal(fitSamePhase(trace,[.03,.21],0,.25).reason,'missing-trace-samples');
 assert.equal(fitSamePhase(trace,[.03,.15],undefined,Infinity).reason,'phase-not-reached');
});
import {readFileSync} from 'node:fs';
import {compareHoldout} from './holdout-compare.mjs';
test('14:02 holdout improves pre-contact timing but surfaces a wrong event sequence',()=>{
 const fixture=JSON.parse(readFileSync(new URL('./fixtures/match-fast-holdout-07-1402.json',import.meta.url)));
 const a=compareHoldout(fixture);
 const [lo,hi]=fixture.meta.ballContactS.map(t=>t-fixture.meta.estimatedReleaseS);
 assert.ok(a.baseline.hitTime>hi);
 assert.ok(a.experimental.hitTime>lo&&a.experimental.hitTime<hi);
 assert.ok(Math.abs(a.experimental.windows.launchEarly.fit.speed-6.55)<.25);
 assert.equal(a.experimental.windows.cueResidual.reason,'crosses-next-event');
 assert.ok(['changed-event-order','different-cushion'].includes(a.experimental.windows.cueAfterRail.reason));
 assert.ok(!a.experimental.potted.includes('target'));
});
test('29:07 match holdout: a faster launch improves early time but does not close the cushion gap',()=>{
 const fixture=JSON.parse(readFileSync(new URL('./fixtures/match-fast-holdout-06-2907.json',import.meta.url)));
 const a=compareHoldout(fixture);
 assert.ok(a.experimental.hitTime>.216&&a.experimental.hitTime<.25);
 assert.ok(a.baseline.hitTime>.30);
 assert.ok(Math.abs(a.experimental.windows.launchEarly.fit.speed-7.24)<.35);
 assert.ok(a.experimental.windows.cueAfterContact.fit.speed>3.25);
 assert.ok(a.observed.cueAfterRight.speed-a.experimental.windows.cueAfterRight.fit.speed>.5);
 assert.equal(a.experimental.windows.cueAfterLeft.reason,'phase-not-reached');
 assert.ok(!a.experimental.potted.includes('target'));
});
test('10:22 real near-pocket miss stays a miss, but jaw is not inferred from outcome alone',()=>{
 const fixture=JSON.parse(readFileSync(new URL('./fixtures/match-fast-holdout-03-1022.json',import.meta.url)));
 const a=compareHoldout(fixture);
 assert.ok(a.baseline.hitTime>.30);
 assert.ok(a.experimental.hitTime>.216&&a.experimental.hitTime<.25);
 assert.ok(a.experimental.windows.launchEarly.fit.speed>6.4);
 assert.equal(a.experimental.windows.objectApproach.reason,'crosses-next-event');
 assert.ok(!a.experimental.potted.includes('target'));
 const firstCushion=a.experimental.physicalEvents.find(e=>e.ids.includes('target')&&e.kind!=='ball');
 assert.equal(firstCushion.kind,'rail');
});
