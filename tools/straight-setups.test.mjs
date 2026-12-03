import test from 'node:test';
import assert from 'node:assert/strict';
import {straightSetup,STRAIGHT_SETUPS} from '../straight-setups.js';
import {BALL_SETS,equipmentPhysics} from '../equipment-profiles.js';
import {pocketGeometry,makeWorld,strike,run} from '../physics-russian.js';

for(const ballSet of Object.keys(BALL_SETS))for(const id of Object.keys(STRAIGHT_SETUPS)){
 test(id+' Is collinear and pots cleanly · '+ballSet,()=>{
  const config=equipmentPhysics({ballSet}),s=straightSetup(id,config),[cue,object]=s.balls,p=s.preset;
  const target=pocketGeometry(config).find(p=>p.id===s.pocket);
  const a=[object.x-cue.x,object.y-cue.y],b=[target.x-object.x,target.y-object.y];
  assert.ok(Math.abs(a[0]*b[1]-a[1]*b[0])<1e-13);
  assert.ok(a[0]*b[0]+a[1]*b[1]>0);
  assert.ok(Math.abs(Math.atan2(a[1],a[0])-p.heading)<1e-13);
  assert.equal(p.side,0);assert.equal(p.vertical,0);
  assert.ok(s.balls.every(b=>b.x>config.radius&&b.x<config.width-config.radius&&b.y>config.radius&&b.y<config.height-config.radius));
  if(id==='middle-up'||id==='middle-down')assert.equal(cue.x,config.width/2);
  const w=makeWorld(s.balls,config);
  strike(w,'cue',p.heading,p.power,p.vertical,p.side);
  run(w);
  assert.equal(w.contacts,1);
  assert.deepEqual(w.events.filter(e=>e.kind==='pocket').map(e=>[e.ids[0],e.pocket]),[['one',s.pocket]]);
  const toObjectPot=w.events.slice(0,w.events.findIndex(e=>e.kind==='pocket'));
  assert.ok(!toObjectPot.some(e=>e.kind==='jaw'||e.kind==='rail'));
 });
}
test('no inherited properties or arbitrary pocket aliases',()=>{
 assert.equal(straightSetup('__proto__',equipmentPhysics()),null);
 assert.equal(straightSetup('TM',equipmentPhysics()),null);
});
