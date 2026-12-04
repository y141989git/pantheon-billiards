import test from 'node:test';
import assert from 'node:assert/strict';
import {report,fastCushionSpinSensitivity,cushionCases,trialCushion} from './oblique-cushion-trial.mjs';
test('bounded exploratory correction is rejected when fitted angle does not transfer',()=>{
 const {report:entries}=report();
 const fit=entries.filter(e=>e.role==='fit'),holdouts=entries.filter(e=>e.role==='holdout');
 assert.equal(fit.length,1);
 assert.equal(holdouts.length,6);
 assert.ok(fit[0].trial.vectorError<fit[0].baseline.vectorError);
 assert.ok(holdouts.filter(e=>e.trial&&e.trial.vectorError>e.baseline.vectorError).length>=2);
 assert.ok(holdouts.some(e=>e.trial&&e.trial.vectorError<e.baseline.vectorError));
 for(const e of entries)for(const key of ['trial','baseline'])if(e[key])assert.ok(e[key].postEnergy<=1);
});

test('independent fast lower cushion still loses too much simulated speed',()=>{
 const d=report().report.find(e=>e.id==='zverev-volodin-2033-B');
 assert.ok(Math.abs(d.observedSpeed-3.37)<.02);
 assert.ok(d.baseline.speed<d.observedSpeed-.18);
 assert.ok(d.trial.angleError<d.baseline.angleError);
 assert.ok(d.trial.speed<d.baseline.speed);
});

test('stress test does not mistake unknown spin for measured spin',()=>{
 const d=fastCushionSpinSensitivity();
 assert.equal(d.count,231);
 assert.ok(d.maxSpeed.speed<d.observedSpeed-.18);
 assert.ok(d.maxSpeed.postEnergy<=1);
});
