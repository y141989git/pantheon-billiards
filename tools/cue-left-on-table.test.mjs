import test from 'node:test';
import assert from 'node:assert/strict';
import {makeWorld,step,run,strike,ballEnergy} from '../physics-russian.js';
import {setTableCue,removeTableCue,tableCueActive} from '../cue-left-on-table.js';

const hits=w=>w.events.filter(e=>e.kind==='cueContact');
const tableCue={tip:[1.3,.875],rear:[.4,.875]};
function moving(x,y,vx,vy,layout=[{id:'one',x,y}],time=.33){
 const w=makeWorld(layout,{maxTime:time});const b=w.balls[0];
 Object.assign(b,{vx,vy,rx:vx*.65,ry:vy*.65,wz:.20});w.running=true;
 return w;
}

test('absent and never-active optional cue leave trajectories and events bit-identical',()=>{
 const make=()=>{const w=makeWorld([{id:'cue',x:1.55,y:.88},{id:'one',x:1.94,y:.86}]);strike(w,'cue',0,2.4,-.31,.2);return w;};
 const plain=make(),inactive=make();
 assert.ok(setTableCue(inactive,{...tableCue,activeAt:100,removedAt:101}));
 run(plain);run(inactive);
 assert.deepEqual(inactive.balls,plain.balls);
 assert.deepEqual(inactive.events,plain.events);
 assert.equal(inactive.time,plain.time);
 assert.equal(hits(plain).length,0);
});
test('a rolling ball hits the tip and shaft on opposite normals; contact loses energy',()=>{
 for(const item of [{xy:[1.58,.875],v:[-2.2,0],part:'tip',at:[1.30625,.875],axis:'vx'},
                    {xy:[.82,.60],v:[0,2.2],part:'shaft',at:[.82,.865],axis:'vy'}]){
  const w=moving(...item.xy,...item.v),ball=w.balls[0];setTableCue(w,tableCue);
  let before;
  while(w.running&&!hits(w).length){before=ballEnergy(ball,w.c);step(w);}
  const e=hits(w)[0];
  assert.ok(e,item.part);
  assert.equal(e.part,item.part);
  assert.equal(e.ids[0],'one');
  assert.ok(e.impact>1.5&&e.speedAfter<e.speedBefore);
  assert.ok(Math.hypot(e.contactX-item.at[0],e.contactY-item.at[1])<.003);
  assert.ok(ball[item.axis]*item.v[item.axis==='vx'?0:1]<0);
  assert.ok(ballEnergy(ball,w.c)<before);
  assert.ok(e.nx*e.recoil.x+e.ny*e.recoil.y<0);
  assert.ok(e.recoil.duration>0);
 }
});
test('strength scales rebound and visual recoil; finite shaft does not extend beyond the ends',()=>{
 const measure=speed=>{const w=moving(1.42,.875,-speed,0);setTableCue(w,tableCue);run(w);return hits(w)[0];};
 const a=measure(1.25),b=measure(3.1);
 assert.ok(b.impact>a.impact&&b.speedAfter>a.speedAfter&&Math.hypot(b.recoil.x,b.recoil.y)>Math.hypot(a.recoil.x,a.recoil.y));
 const w=moving(1.65,.60,0,2);
 setTableCue(w,tableCue);run(w);assert.deepEqual(hits(w),[]);
});
test('initial departing overlap does not trigger a phantom impact, returning draw does',()=>{
 const w=makeWorld([{id:'cue',x:1.3,y:.875},{id:'one',x:1.56,y:.875}],{maxTime:.72});
 strike(w,'cue',0,2.4,-.6);
 setTableCue(w,{...tableCue,tip:[1.36,.875],activeAt:.025,strikerId:'cue'});
 run(w);
 const first=w.events.find(e=>e.kind==='ball'),cue=hits(w)[0];
 assert.ok(first&&cue&&cue.time>first.time);
 assert.ok(cue.time>.30&&cue.time<.50);
 assert.equal(cue.ids[0],'cue');
 assert.equal(cue.part,'tip');
});
test('identified simulation-time removal is deterministic and prevents later contacts',()=>{
 const at=.03;
 const create=()=>{const w=moving(1.58,.875,-2.2,0);setTableCue(w,tableCue);return w;};
 const dynamic=create(),preset=create();
 while(dynamic.time<.02)step(dynamic);
 assert.ok(removeTableCue(dynamic,at));
 assert.ok(tableCueActive(dynamic,.029));
 assert.equal(tableCueActive(dynamic,at),null);
 setTableCue(preset,{...tableCue,removedAt:at});
 run(dynamic);run(preset);
 assert.deepEqual(hits(dynamic),[]);
 assert.deepEqual(dynamic.balls,preset.balls);
 assert.deepEqual(dynamic.events,preset.events);
});

import {tableCueLiftPose,TABLE_CUE_LIFT_SECONDS} from '../cue-table-visual.js';

test('cue lift pivots at the rear before the grip rises and retreats',()=>{
 const tip=[500,220],rear=[200,220],scale=200;
 const start=tableCueLiftPose(tip,rear,0,scale);
 const early=tableCueLiftPose(tip,rear,TABLE_CUE_LIFT_SECONDS*.25,scale);
 const later=tableCueLiftPose(tip,rear,TABLE_CUE_LIFT_SECONDS*.85,scale);
 assert.deepEqual(start.tip,tip);
 assert.deepEqual(early.rear,rear);
 assert.ok(early.tip[1]<tip[1]-3);
 assert.equal(early.opacity,1);
 assert.ok(later.rear[0]<rear[0]&&later.rear[1]<rear[1]);
 assert.ok(later.opacity<.6);
 assert.equal(tableCueLiftPose(tip,rear,TABLE_CUE_LIFT_SECONDS,scale).opacity,0);
});

import {tableCueTransferPose,TABLE_CUE_TRANSFER_SECONDS} from '../cue-table-visual.js';

test('cue transfer starts exactly at the lifted pose and settles at the new tip and grip',()=>{
 const from={tip:[400,240],rear:[90,240]},to={tip:[550,300],rear:[550,-10]},scale=200;
 const lifted=tableCueLiftPose(from.tip,from.rear,TABLE_CUE_LIFT_SECONDS,scale);
 const start=tableCueTransferPose(from,to,0,scale);
 assert.deepEqual(start.rear,lifted.rear);
 assert.deepEqual(start.tip,lifted.tip);
 const midway=tableCueTransferPose(from,to,TABLE_CUE_TRANSFER_SECONDS*.62,scale);
 assert.equal(midway.phase,'settling');
 const end=tableCueTransferPose(from,to,TABLE_CUE_TRANSFER_SECONDS,scale);
 for(const key of ['tip','rear'])for(let i=0;i<2;i++)assert.ok(Math.abs(end[key][i]-to[key][i])<1e-8);
});
