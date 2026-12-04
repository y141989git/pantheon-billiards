import test from 'node:test';
import assert from 'node:assert/strict';
import {keys} from '../exercises.js';
import {equipmentPhysics} from '../equipment-profiles.js';
import {makeWorld,pyramidLayout,strike,step} from '../physics-russian.js';
import {AUTO_PYRAMID_GOAL,autoPyramidBreak,autoPyramidProgress,planAutoPyramid} from '../auto-pyramid.js';

function play(layout,plan,options){
 const w=makeWorld(layout,options);
 strike(w,plan.striker,plan.angle,plan.power,plan.vertical,plan.side);
 while(w.running)step(w);
 return w;
}

test('standard ideal full rack has a real break and reaches 15 with no replacements',()=>{
 const options={...equipmentPhysics(),railPowerLimit:true,recordVisuals:false,recordTrails:false};
 let balls=pyramidLayout(keys,options),score=0,shots=0,dry=0;
 assert.equal(balls.length,16);
 while(score<AUTO_PYRAMID_GOAL&&shots<26){
  const plan=shots?planAutoPyramid([balls,options,dry]):autoPyramidBreak(balls);
  assert.ok(plan,'a live table needs a real shot, not a forced pot');
  const w=play(balls,plan,options);
  assert.ok(w.contacts>0,JSON.stringify(plan));
  if(!shots){assert.equal(plan.kind,'break');assert.ok(w.contacts>=5);}
  if(plan.pocket)assert.ok(w.events.some(e=>e.kind==='pocket'&&e.pocket===plan.pocket&&e.ids.includes(plan.pot??plan.target)));
  score=autoPyramidProgress(score,w.potted);
  dry=w.potted.length?0:dry+1;
  balls=w.balls.filter(b=>!b.potted);
  assert.ok(score===16-balls.length||score===15&&balls.length===0);
  shots++;
 }
 assert.equal(score,15);assert.equal(balls.length,1);
});

test('one ball ends search; scorer counts only distinct physical pots per shot',()=>{
 assert.equal(planAutoPyramid([[{id:'one',x:.8,y:.8}]]),null);
 assert.equal(autoPyramidProgress(4,['cue','cue','two']),6);
 assert.equal(autoPyramidProgress(14,['four','five']),15);
});

test('realistic seeded first five shots use sampled execution and actual pots',async()=>{
 const {sampleExecution}=await import('../risk-model.js');
 const options={...equipmentPhysics(),railPowerLimit:true,recordVisuals:false,recordTrails:false};
 let balls=pyramidLayout(keys,options),score=0,dry=0;
 for(let shot=0;shot<5;shot++){
  const plan=shot?planAutoPyramid([balls,options,dry]):autoPyramidBreak(balls);
  assert.ok(plan);
  const e=sampleExecution(plan.angle,plan.power,plan.vertical,plan.side,2245+shot,true);
  assert.notEqual(e.angle,plan.angle);
  const w=play(balls,{...plan,...e},{...options,...e.params});
  assert.ok(w.contacts>0,JSON.stringify(plan));
  score=autoPyramidProgress(score,w.potted);
  dry=w.potted.length?0:dry+1;
  balls=w.balls.filter(b=>!b.potted);
  assert.equal(score,16-balls.length);
 }
 assert.ok(score>0);
});
