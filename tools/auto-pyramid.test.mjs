import test from 'node:test';
import assert from 'node:assert/strict';
import {keys} from '../exercises.js';
import {equipmentPhysics} from '../equipment-profiles.js';
import {makeWorld,pyramidLayout,strike,step} from '../physics-russian.js';
import {AUTO_PYRAMID_GOAL,autoPyramidBreak,autoPyramidProgress,planAutoPyramid} from '../auto-pyramid.js';

function play(layout,plan,options){
 const positioned=plan.cueStart?layout.map(b=>b.id==='cue'?{...b,x:plan.cueStart[0],y:plan.cueStart[1]}:b):layout;
 const w=makeWorld(positioned,options);
 strike(w,plan.striker,plan.angle,plan.power,plan.vertical,plan.side);
 while(w.running)step(w);
 return w;
}

test('standard ideal full rack has a real break and reaches 15 with no replacements',()=>{
 const options={...equipmentPhysics(),railPowerLimit:true,recordVisuals:false,recordTrails:false};
 let balls=pyramidLayout(keys,options),score=0,shots=0,dry=0;
 assert.equal(balls.length,16);
 while(score<AUTO_PYRAMID_GOAL&&shots<26){
  const plan=shots?planAutoPyramid([balls,options,dry]):autoPyramidBreak(balls,options);
  assert.ok(plan,'a live table needs a real shot, not a forced pot');
  const w=play(balls,plan,options);
  assert.ok(w.contacts>0,JSON.stringify(plan));
  if(!shots){assert.equal(plan.kind,'break-self');assert.ok(w.contacts>=5);
   assert.ok(['TR','BR'].includes(plan.pocket));assert.ok(w.potted.includes('cue'));}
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
  const plan=shot?planAutoPyramid([balls,options,dry]):autoPyramidBreak(balls,options,true);
  assert.ok(plan);
  const e=sampleExecution(plan.angle,plan.power,plan.vertical,plan.side,options,2245+shot,true);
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

test('the opening verifies the nominated first contact and a direct cue pot on both ball sets',()=>{
 for(const ballSet of ['super-pro-67','premier-68'])for(const corner of [.071,.072,.079]){
  const options={...equipmentPhysics({ballSet}),railPowerLimit:true,railCueAssist:true,
    squirtDegrees:1.8,rubberCompression:.002,corner,recordVisuals:false,recordTrails:false};
  const balls=pyramidLayout(keys,options),plan=autoPyramidBreak(balls,options,true);
  assert.ok(plan,ballSet+'/'+corner);
  const w=play(balls,plan,options),events=w.events.filter(e=>e.ids.includes('cue'));
  const pocketAt=events.findIndex(e=>e.kind==='pocket');
  assert.equal(events[pocketAt]?.pocket,plan.pocket);
  assert.deepEqual(events.slice(0,pocketAt).filter(e=>e.kind==='ball').map(e=>e.ids.find(x=>x!=='cue')),[plan.target]);
  assert.ok(!events.slice(0,pocketAt).some(e=>e.kind==='rail'));
  assert.ok(Math.abs(plan.cueStart[1]-options.height/2)>.15);
  assert.equal(balls.find(b=>b.id==='cue').y,options.height/2);
 }
});
