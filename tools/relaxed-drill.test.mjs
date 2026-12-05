import test from 'node:test';
import assert from 'node:assert/strict';
import {planRelaxedDrill,verifyRelaxedShot,canLaunchRelaxedDrill,relaxedDrillAdvance} from '../relaxed-drill.js';
const rng=seed=>()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
const ball={id:'cue',x:.8,y:.7};

test('Only an idle two-ball Russian training layout with no explicit selection owns Ё',()=>{
 const base={balls:[ball,{id:'one'}],training:true,free:true};
 assert.equal(canLaunchRelaxedDrill(base),true);
 for(const override of [{selected:true},{pocket:true},{busy:true},{training:false},{free:false},{unsupported:true},{balls:[ball]},{balls:[{id:'one'},{id:'two'}]},{balls:[ball,{id:'one'},{id:'two'}]}])
  assert.equal(canLaunchRelaxedDrill({...base,...override}),false);
});
test('Advancing keeps the identical settled cue; rest required, and potted cue explicitly respots',()=>{
 const end={...ball,x:1.02};
 const args={settled:[end],previous:[ball]};
 assert.equal(relaxedDrillAdvance({...args,queued:true}).cue,end);
 assert.equal(relaxedDrillAdvance({...args,scored:true}).shoot,false);
 assert.equal(relaxedDrillAdvance({...args,queued:true}).shoot,true);
 assert.equal(relaxedDrillAdvance({...args,queued:true,rest:false}),null);
 assert.equal(relaxedDrillAdvance(args),null);
 assert.deepEqual(relaxedDrillAdvance({...args,settled:[],scored:true}),{cue:ball,respot:true,shoot:false});
});
test('Verified openings vary the object position but do not move the cue',()=>{
 let history=[];
 for(let i=0;i<5;i++){
  const p=planRelaxedDrill(ball,'one',{},history,rng(40+i),'object');
  assert.ok(p);
  assert.deepEqual(p.cue,ball);
  assert.ok(verifyRelaxedShot(p));
  assert.ok(history.every(h=>Math.hypot(h.point[0]-p.point[0],h.point[1]-p.point[1])>=.085));
  history.push(p);
 }
 assert.ok(history.some((p,i)=>i>0&&p.pocket!==history[0].pocket));
});
test('A direct verified svoyak seed is supported without relaxing the physics predicate',()=>{
 const p=planRelaxedDrill({id:'cue',x:2.3,y:.25},'one',{},[],rng(4),'self');
 assert.equal(p?.kind,'self');
 assert.ok(verifyRelaxedShot(p));
});
test('A duplet is accepted only with one actual object-ball cushion before its pot',()=>{
 const p=planRelaxedDrill({id:'cue',x:.8,y:1.3599999999999999},'one',{},[],rng(7),'bank');
 assert.equal(p?.kind,'bank');
 assert.ok(verifyRelaxedShot(p));
 assert.equal(verifyRelaxedShot({...p,kind:'object'}),false);
});
