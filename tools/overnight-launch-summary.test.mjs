import test from 'node:test';
import assert from 'node:assert/strict';
import {summarize} from './overnight-launch-summary.mjs';
test('overnight launch summary compares only the same measured live phase',()=>{
 const r=summarize();
 assert.equal(r.fastAtLeast6Mps.count,5);
 assert.ok(r.fastAtLeast6Mps.profileMeanAbsPct<4);
 assert.ok(r.fastAtLeast6Mps.baselineMeanAbsPct>20);
 assert.equal(r.cases.find(x=>x.id==='07').launchWindow,null);
 assert.ok(r.cases.some(c=>c.windows.some(w=>Boolean(w.profile.noComparison||w.baseline.noComparison))));
});
