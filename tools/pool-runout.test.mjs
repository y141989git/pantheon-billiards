import test from 'node:test';
import assert from 'node:assert/strict';
import {evaluatePoolRunoutShot,planPoolRunout,validRunoutLayout} from '../pool-runout.js';
const demo={0:[390,220],3:[394,135],4:[580,112],8:[634,331]};
test('plans and replays full series, eight is last and every pot uses the called pocket',()=>{
 const before=structuredClone(demo),r=planPoolRunout(demo);
 assert.equal(r.status,'complete');assert.equal(r.steps.at(-1).id,8);
 assert.deepEqual(new Set(r.steps.map(s=>s.id)),new Set([3,4,8]));
 let at=demo;
 for(const s of r.steps){const end=evaluatePoolRunoutShot(at,s);assert.ok(end);assert.ok(end.layout[0]);assert.equal(end.layout[s.id],undefined);assert.equal(s.checksTotal,4);assert.ok(s.checksPassed>=0&&s.checksPassed<=4);at=end.layout;}
 assert.deepEqual(Object.keys(at),['0']);assert.deepEqual(demo,before);
});
test('stripes ignores solids but never accepts a solid instead of the selected object',()=>{
 const at={0:[390,220],11:[394,135],12:[580,112],8:[634,331],5:[120,200]};
 const result=planPoolRunout(at,{group:'stripes',strategy:'balanced'});
 assert.equal(result.status,'complete');assert.deepEqual(new Set(result.steps.map(s=>s.id)),new Set([11,12,8]));
 for(const s of result.steps)assert.notEqual(s.id,5);
});
test('invalid layouts, wrong call and early eight do not produce a full result; search respects budget',()=>{
 assert.equal(validRunoutLayout({0:[390,220],8:[390,220]}),false);
 assert.equal(planPoolRunout({0:[390,220],2:[500,90]}).status,'invalid');
 const shot=planPoolRunout(demo).steps[0];assert.equal(evaluatePoolRunoutShot(demo,{...shot,pocket:'BR'}),null);
 assert.equal(evaluatePoolRunoutShot(demo,{...shot,id:8}),null);
 const result=planPoolRunout(demo,{budget:1});assert.ok(result.tested<=1);assert.notEqual(result.status,'complete');
});
