import test from 'node:test';
import assert from 'node:assert/strict';
import {planPocketShots} from '../pocket-shot-planner.js';
import {equipmentPhysics} from '../equipment-profiles.js';
import {makeWorld,strike,run} from '../physics-russian.js';

const physicsOptions={...equipmentPhysics(),railCueAssist:true,railPowerLimit:true,rubberCompression:.002,
 squirtDegrees:1.8,cueElevation:0,cueMass:.7,swerveElevation:3.2};
const setup=(cue,object,other)=>[
 {id:'cue',x:cue[0],y:cue[1]},
 {id:'two',x:object[0],y:object[1]},
 ...(other?[{id:'one',x:other[0],y:other[1]}]:[])
];
const args={strikerId:'cue',pocketId:'TL',force:2.95,tip:{side:0,vertical:0},aim:0,
 physicsOptions,autoKind:'object'};
function verify(balls,plan,target='two',pocket='TL'){
 assert.ok(plan,'the pocket menu must have a verified direct plan');
 assert.equal(plan.targetId,target);
 const w=makeWorld(balls,physicsOptions);
 strike(w,'cue',plan.aim,plan.force,plan.tip.vertical,plan.tip.side);
 run(w);
 const first=w.events.find(e=>e.kind==='ball');
 assert.deepEqual(first?.ids,['cue',target]);
 assert.deepEqual(w.potted,[target]);
 assert.equal(w.events.find(e=>e.kind==='pocket'&&e.ids[0]===target)?.pocket,pocket);
 return w;
}

test('object menu finds the missed narrow fixed-power cut with or without a selected ball',()=>{
 for(const onlyTarget of [false,true]){
  const balls=setup([1.75,1.035],[1.296,.877],onlyTarget?[.46,.65]:null);
  const p=planPocketShots({...args,balls,onlyTarget,targetId:onlyTarget?'two':null}).object;
  verify(balls,p);
  assert.equal(p.force,args.force);
  assert.deepEqual(p.tip,args.tip);
 }
});
test('a locked object cannot silently become an obstructing closer ball',()=>{
 const balls=setup([1.75,1.035],[1.296,.875],[1.63,.9982]);
 assert.equal(planPocketShots({...args,balls,onlyTarget:true,targetId:'two'}).object,null);
});
test('underpowered diagonal can offer a separately verified force for a distant object pot',()=>{
 const balls=setup([3.11,1.53],[2.60,1.284]);
 const p=planPocketShots({...args,balls,force:.45}).object;
 const w=verify(balls,p);
 assert.ok(p.force>.65);
 assert.ok(w.events.find(e=>e.kind==='pocket').time>2);
});

test('automatic trainer object tries the selected cue full tip below at 2.5',()=>{
 const balls=setup([1.32,.90],[.74,.50]);
 for(const diameter of [.0125,.01265]){
  const p=planPocketShots({...args,balls,onlyTarget:true,targetId:'two',objectCueTipDiameter:diameter}).object;
  verify(balls,p);
  assert.equal(p.force,2.5);
  assert.deepEqual(p.tip,{side:0,vertical:-diameter/physicsOptions.radius});
 }
});
test('automatic trainer object falls back to the existing stroke if its lower point is inaccessible',()=>{
 const balls=setup([1.73,1.675],[1.75,.866]);
 const tip={side:0,vertical:.56},aim=-Math.PI/2,force=2.4;
 const p=planPocketShots({...args,balls,onlyTarget:true,targetId:'two',objectCueTipDiameter:.0125,
  pocketId:'TM',tip,aim,force}).object;
 verify(balls,p,'two','TM');
 assert.equal(p.force,force);
 assert.deepEqual(p.tip,tip);
});


test('a long automatic foreign uses 3–3.5; a clear short corner and middle roll at 1.5',()=>{
 for(const [layout,pocketId,force,top] of [
  [[[1.75,1.035],[1.296,.877]],'TL',3.25,false],
  [[[.70,.47],[.24,.16]],'TL',1.5,true],
  [[[1.49,.74],[1.73,.23]],'TM',1.5,true]
 ]){
  const balls=setup(...layout);
  const p=planPocketShots({...args,balls,onlyTarget:true,targetId:'two',objectCueTipDiameter:.0125,pocketId}).object;
  verify(balls,p,'two',pocketId);
  assert.equal(p.force,force);
  assert.equal(p.tip.vertical>0,top);
 }
});
