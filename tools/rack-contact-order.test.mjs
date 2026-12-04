import test from 'node:test';
import assert from 'node:assert/strict';
import {equipmentPhysics} from '../equipment-profiles.js';
import {keys} from '../exercises.js';
import {makeWorld,step,strikeAtSpeed,triangleTemplate} from '../physics-russian.js';

function snapshot(layout,striker,params,angle){
 const w=makeWorld(layout,params);
 strikeAtSpeed(w,striker,angle,5.1,0,0);
 for(let i=0;i<1000&&w.running;i++)step(w);
 assert.ok(w.contacts>=15);
 return new Map(w.balls.map(b=>[b.id,[b.x,b.y,b.vx,b.vy,b.wz,b.potted]]));
}

for(const ballSet of ['super-pro-67','premier-68']){
 test('full rack physics is independent of serialization and ball labels ('+ballSet+')',()=>{
  const params=equipmentPhysics({ballSet});
  const center=params.height/2;
  const layout=[{id:'cue',x:.43,y:center+.012},...triangleTemplate(keys.filter(k=>k!=='cue'),[2.15,center],0,params)];
  const baseline=snapshot(layout,'cue',params,0);
  const variants=[
   [...layout].reverse(),
   [...layout].sort((a,b)=>a.y-b.y||b.x-a.x)
  ];
  for(const rows of variants){
   const returned=snapshot(rows,'cue',params,0);
   for(const [id,b] of baseline)assert.deepEqual(returned.get(id),b,id);
  }
  const relabelled=variants[0].map((b,i)=>({...b,id:'test-'+i}));
  const renamed=snapshot(relabelled,relabelled.find(b=>b.x===.43).id,params,0);
  for(let i=0;i<relabelled.length;i++)assert.deepEqual(renamed.get(relabelled[i].id),baseline.get(variants[0][i].id));
 });
}
