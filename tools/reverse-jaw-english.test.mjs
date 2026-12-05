import test from 'node:test';
import assert from 'node:assert/strict';
import {ballEnergy,makeWorld,pocketGeometry,run,step,strike} from '../physics-russian.js';
import {equipmentPhysics} from '../equipment-profiles.js';
import {pocketProfileParams} from '../pocket-profiles.js';
import {frenchSpinPosition} from '../french-spin.js';

const settings={...equipmentPhysics(),...pocketProfileParams('normal'),rubberCompression:.002,recordVisuals:false};
const fixtures=[
 {pocket:'BL',inSpeed:.45,sideOffset:.033,angle:-18,spin:-.55},
 {pocket:'BM',inSpeed:.85,sideOffset:.0225,angle:-6,spin:-.55},
 {pocket:'BM',inSpeed:1.1,sideOffset:.0315,angle:-12,spin:-.28},
];
const cue=w=>w.balls.find(b=>b.id==='cue');
const firstJaw=w=>w.events.find(e=>e.kind==='jaw'&&e.ids[0]==='cue');
const normalDepth=(e,p)=>(e.x-p.x)*p.nx+(e.y-p.y)*p.ny;
const near=(a,b,tol=1e-8)=>assert.ok(Math.abs(a-b)<tol,`${a} vs ${b}`);

function controlled(s,spin,mirror=false,params={}){
 const p=pocketGeometry(settings).find(p=>p.id===s.pocket),a=s.angle*Math.PI/180;
 const x=p.x+p.tx*s.sideOffset-p.nx*.095,y=p.y+p.ty*s.sideOffset-p.ny*.095;
 const vx=s.inSpeed*(p.nx*Math.cos(a)+p.tx*Math.sin(a)),vy=s.inSpeed*(p.ny*Math.cos(a)+p.ty*Math.sin(a));
 const sign=mirror?-1:1;
 const world=makeWorld([{id:'cue',x:mirror?settings.width-x:x,y}],{...settings,...params});
 Object.assign(cue(world),{vx:sign*vx,vy,rx:sign*.8*vx,ry:.8*vy,wz:sign*spin});
 world.running=true;run(world);return world;
}

function checkPocket(w,pocket,first){
 const events=w.events.filter(e=>e.ids[0]==='cue'&&e.time>=first.time-1e-8);
 const pot=events.find(e=>e.kind==='pocket');
 assert.ok(pot&&pot.pocket===pocket,'target pocket must be physically captured');
 assert.ok(pot.time-first.time>.025);
 assert.equal(pot.iron,false);
 const p=w.pockets.find(p=>p.id===pocket);
 near(normalDepth(pot,p),pot.captureDepth);
 assert.ok(pot.captureDepth>=p.supportDepth&&pot.captureDepth<p.supportDepth+.002,
   'capture must happen immediately past the support plane, not deep inside by an assist');
 assert.ok(Math.abs(pot.entryOffset)<=p.m+p.flare*pot.captureDepth/p.depth-cue(w).radius+1e-5,
   'the actual centre must clear the opening at capture');
 for(const jaw of events.filter(e=>e.kind==='jaw')){
   const b=cue(w),before=jaw.before.cue,after=jaw.after.cue;
   assert.ok(ballEnergy({...b,...after},w.c)<=ballEnergy({...b,...before},w.c)+1e-9);
   assert.ok(jaw.speedAfter<=.90*jaw.speedBefore+1e-9);
 }
 return pot;
}

for(const s of fixtures)test(`${s.pocket}: only reverse axial sign pockets at ${s.inSpeed} m/s, including mirror`,()=>{
 for(const mirrored of [false,true]){
  const pocket=mirrored&&s.pocket==='BL'?'BR':s.pocket;
  const reverse=controlled(s,s.spin,mirrored),zero=controlled(s,0,mirrored),opposite=controlled(s,-s.spin,mirrored);
  assert.deepEqual(zero.potted,[]);
  assert.deepEqual(opposite.potted,[]);
  const impact=firstJaw(reverse);
  assert.equal(impact.pocket,pocket);
  checkPocket(reverse,pocket,impact);
  assert.ok(impact.tangentBefore*impact.sideBefore<0);
  assert.ok(Math.abs(impact.contactSlip)>Math.abs(impact.tangentBefore));
  for(const other of [firstJaw(zero),firstJaw(opposite)]){
   assert.equal(other.pocket,pocket);
   for(const k of ['time','x','y','nx','ny','speedBefore','impact','tangentBefore','inAngle'])near(other[k],impact[k]);
   for(const k of ['vx','vy','rx','ry'])near(other.before.cue[k],impact.before.cue[k]);
  }
 }
});

test('with jaw friction removed, equal and opposite spin have no directional benefit',()=>{
 const s=fixtures[1],a=controlled(s,s.spin,false,{jawFriction:0}),b=controlled(s,-s.spin,false,{jawFriction:0});
 assert.deepEqual(a.potted,b.potted);
 assert.deepEqual(a.events.map(e=>[e.kind,e.time,e.x,e.y,e.outAngle]),b.events.map(e=>[e.kind,e.time,e.x,e.y,e.outAngle]));
});

test('actual French in-off carries reverse spin from a ball impact; setting only that spin to zero at arrival prevents the pot',()=>{
 for(const corner of ['BL','BR']){
  const s=frenchSpinPosition('super-pro-67',corner,'follow'),w=makeWorld(s.layout,s.params);
  strike(w,'cue',s.angle,s.power,s.vertical,s.side);
  let snapshot,impact;
  while(w.running){
   snapshot=structuredClone(w);step(w);
   impact=firstJaw(w);if(impact)break;
  }
  assert.equal(impact.pocket,corner);
  assert.ok(w.events.some(e=>e.kind==='ball'&&e.ids.includes('cue')&&e.ids.includes('one')&&e.time<impact.time));
  assert.ok(impact.tangentBefore*impact.sideBefore<0);
  run(w);checkPocket(w,corner,impact);
  cue(snapshot).wz=0;run(snapshot);
  const control=firstJaw(snapshot);
  for(const k of ['time','x','y','impact','tangentBefore','speedBefore'])near(control[k],impact[k]);
  assert.ok(!snapshot.potted.includes('cue'));
 }
});
