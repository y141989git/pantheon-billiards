import test from 'node:test';
import assert from 'node:assert/strict';
import {report} from './oblique-cushion-trial.mjs';
test('bounded exploratory correction is rejected when fitted angle does not transfer',()=>{
 const {report:entries}=report();
 const fit=entries.filter(e=>e.role==='fit'),holdouts=entries.filter(e=>e.role==='holdout');
 assert.equal(fit.length,1);
 assert.equal(holdouts.length,3);
 assert.ok(fit[0].trial.vectorError<fit[0].baseline.vectorError);
 assert.ok(holdouts.filter(e=>e.trial.vectorError>e.baseline.vectorError).length>=2);
 assert.ok(holdouts.some(e=>e.trial.vectorError<e.baseline.vectorError));
 for(const e of entries)for(const key of ['trial','baseline'])assert.ok(e[key].postEnergy<=1);
});
