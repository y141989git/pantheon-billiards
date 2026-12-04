import test from 'node:test';
import assert from 'node:assert/strict';
import {MODEL,MAX_POWER,MATCH_FAST_POWER_PROFILE as fast,speedForPower,makeWorld,strike,strikeAtSpeed,step} from '../physics-russian.js';
import {equipmentPhysics} from '../equipment-profiles.js';
import {calibrationReport,independentReplay} from './match-fast-power.mjs';
const layout=[{id:'cue',x:1.3,y:.875},{id:'object',x:1.65,y:.88}];
for(const ballSet of ['super-pro-67','premier-68']){
 const equipment=equipmentPhysics({ballSet});
 const experimental={...equipment,powerProfile:fast};
 test(ballSet+': exact identity through 3.5 and monotonic launch above',()=>{
  for(let n=0;n<=350;n++)assert.equal(speedForPower(n/100,1,equipment),speedForPower(n/100,1,experimental));
  let previous=speedForPower(3.5,1,experimental);
  for(let n=351;n<=450;n++){
   const v=speedForPower(n/100,1,experimental);
   assert.ok(v>previous);
   previous=v;
  }
  assert.ok(Math.abs(previous*equipment.mass-.256*8.1)<1e-12);
  assert.equal(speedForPower(5,1,experimental),previous);
 });
 test(ballSet+': unchanged trajectories at 3.5, replay and measured m/s input',()=>{
  for(const [input,strikeFn] of [[3.5,strike],[7.7,strikeAtSpeed]]){
   const [a,b]=[equipment,experimental].map(p=>{
    const w=makeWorld(layout,p); strikeFn(w,'cue',0,input,-.5,.15);
    while(w.running)step(w);
    return w;
   });
   for(const key of ['events','potted','balls','termination'])assert.deepEqual(b[key],a[key]);
  }
 });
}
test('research profile does not reinterpret legacy-mass fixtures',()=>{
 assert.equal(speedForPower(MAX_POWER,1,{...MODEL,powerProfile:fast}),speedForPower(MAX_POWER));
});
test('match replay: improves measured speeds without treating all results as calibrated',()=>{
 const r=calibrationReport(),v=r['volodin-grankin'],k=r['karaneev-zaytsev'];
 assert.ok(Math.abs(v.adjusted.pre-v.observed.pre)<.06);
 assert.ok(Math.abs(v.adjusted.windows.objectEarly.speed-v.observed.windows.objectEarly.speed)<.3);
 assert.ok(v.adjusted.events.some(([kind,id,pocket])=>kind==='pocket'&&id==='object'&&pocket==='TM'));
 assert.ok(Math.abs(k.adjusted.windows.objectEarly.speed-k.observed.windows.objectEarly.speed)<.06);
 assert.ok(Math.abs(k.adjusted.windows.objectLater.speed-k.observed.windows.objectLater.speed)<.25);
 assert.deepEqual(k.adjusted.potted,[]);
 assert.ok(Math.abs(v.adjusted.windows.cueResidual.heading-v.observed.windows.cueResidual.heading)>15);
});

test('independent video episode: time to contact is checked separately from the pocket',()=>{
 const {expectedContactS:[lo,hi],standard,adjusted}=independentReplay();
 assert.ok(standard.contactTime>hi);
 assert.ok(adjusted.contactTime>=lo&&adjusted.contactTime<=hi);
 assert.deepEqual(adjusted.potted,[], 'the angle/rail/jaw disagreement remains visible');
});

test('mixed 57 mm cue uses its normal impulse even when the trial is enabled',()=>{
 const mixed=[{id:'cue',x:1.2,y:.875,ballSet:'pool-57',mass:.165,radius:.028575}];
 const equipment=equipmentPhysics({ballSet:'super-pro-67'});
 const worlds=[equipment,{...equipment,powerProfile:fast}].map(params=>makeWorld(mixed,params));
 assert.equal(strike(worlds[0],'cue',0,4.5),strike(worlds[1],'cue',0,4.5));
 assert.deepEqual(worlds[0].balls,worlds[1].balls);
});
