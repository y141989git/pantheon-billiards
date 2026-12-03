import test from 'node:test';
import assert from 'node:assert/strict';
import {CUE_DEFAULT,CUE_MASS_MIN_KG,CUE_MASS_MAX_KG,normalizeCueMass,cueTransferRatio} from '../cue-equipment.js';
import {DEFAULT_BALL_SET,equipmentPhysics} from '../equipment-profiles.js';
import {MODEL,speedForPower,makeWorld,strike,strikeAtSpeed,strikeAtImpulse} from '../physics-russian.js';

test('cue profile clamps finite masses and handles invalid or absent input',()=>{
 assert.equal(CUE_DEFAULT.massKg,.700);
 assert.equal(normalizeCueMass(.3),CUE_MASS_MIN_KG);
 assert.equal(normalizeCueMass(1),CUE_MASS_MAX_KG);
 for(const invalid of [NaN,Infinity,-Infinity,undefined,null,'0.750']){
  assert.equal(normalizeCueMass(invalid),CUE_DEFAULT.massKg);
 }
});
test('nominal cue exactly preserves both calibrated ball sets and the old engine scale',()=>{
 for(const ballSet of [undefined,DEFAULT_BALL_SET,'premier-68']){
  const c=ballSet?equipmentPhysics({ballSet}):MODEL;
  for(const power of [0,.5,2.1,3.8,4]){
   const ref=speedForPower(power);
   const historical=ballSet?MODEL.mass*ref/c.mass:ref;
   assert.equal(speedForPower(power,1,c),historical);
   assert.equal(speedForPower(power,1,{...c,cueMass:CUE_DEFAULT.massKg}),historical);
  }
 }
});
const model=equipmentPhysics({ballSet:DEFAULT_BALL_SET});
const layout=[{id:'cue',x:.8,y:.7}];
const reduced=(cue,ball)=>cue*ball/(cue+ball);
test('equal cue speed transfers impulse by the reduced-mass ratio',()=>{
 const power=3.8,nominal=.700,light=.600,heavy=.800;
 const launch=mass=>strike(makeWorld(layout,{...model,cueMass:mass}),'cue',0,power);
 assert.ok(launch(light)<launch(nominal)&&launch(nominal)<launch(heavy));
 for(const mass of [light,nominal,heavy]){
  const expected=reduced(mass,model.mass)/reduced(nominal,model.mass);
  assert.ok(Math.abs(cueTransferRatio(mass,model.mass)-expected)<1e-14);
  assert.ok(Math.abs(launch(mass)/launch(nominal)-expected)<1e-14);
 }
});
test('recorded launch speed and recorded impulse ignore the cue mass setting',()=>{
 for(const launch of [
  w=>strikeAtSpeed(w,'cue',.9,2.4,.15,-.31),
  w=>strikeAtImpulse(w,'cue',.9,.620,.15,-.31)
 ]){
  const light=makeWorld(layout,{...model,cueElevation:14,cueMass:.600});
  const heavy=makeWorld(layout,{...model,cueElevation:14,cueMass:.800});
  assert.equal(launch(light),launch(heavy));
  assert.deepEqual(light.balls,heavy.balls);
 }
});
