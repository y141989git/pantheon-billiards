import {test} from 'node:test';
import assert from 'node:assert/strict';
import {sideShotMotion,sideBallProjection} from '../side-projection.js';
import {aimedBallDistance} from '../cue-stroke.js';
test('side camera shows a draw returning after exiting its frame',()=>{
 const points=[[0,0],[.8,0],[1.35,0],[.5,0],[-.2,0]];
 const frames=points.map(p=>sideBallProjection(sideShotMotion(p,[0,0],0,.0335),250,300,800));
 assert.deepEqual(frames.map(f=>f.visible),[true,true,false,true,true]);
 assert.ok(frames[4].x>frames[0].x);
});
test('side camera clips lateral exits and pocketed balls without hiding in-frame object balls',()=>{
 const a=sideShotMotion([.57,.026],[0,0],0,.0335);
 assert.ok(sideBallProjection(a,250,300,800).visible);
 assert.ok(!sideBallProjection({...a,lateral:.12},250,300,800).visible);
 assert.ok(!sideBallProjection({...a,potted:true},250,300,800).visible);
});
test('57 cm between centres uses actual selected ball diameter',()=>{
 const distance=diameter=>aimedBallDistance([0,0],[.57,0],1,diameter);
 assert.ok(Math.abs(distance(.067).centimetres-57)<1e-8);
 assert.equal(distance(.067).diameters.toFixed(1),'8.5');
 assert.equal(distance(.068).diameters.toFixed(1),'8.4');
});
