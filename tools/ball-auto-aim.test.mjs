import test from 'node:test';
import assert from 'node:assert/strict';
import {planBallAutoAim} from '../pocket-shot-planner.js';
import {makeWorld,strike,step} from '../physics-russian.js';

test('automatic aim confirms the selected ball and uses the nearest viable pocket',()=>{
 const balls=[{id:'cue',x:.65,y:.30},{id:'one',x:.285,y:.18},{id:'two',x:.105,y:1.55}];
 const cfg={railCueAssist:true};
 const args={balls,strikerId:'cue',targetId:'one',force:2.2,tip:{side:0,vertical:0},aim:-2.7,physicsOptions:cfg};
 const visited=[];const r=planBallAutoAim(args,id=>visited.push(id));
 assert.deepEqual(visited,['TL']);
 assert.equal(r?.pocketId,'TL');
 assert.equal(r.kind,'object');
 assert.equal(r.plan.targetId,'one');
 const world=makeWorld(balls,cfg);strike(world,'cue',r.plan.aim,r.plan.force,r.plan.tip.vertical,r.plan.tip.side);
 for(let i=0;i<4000&&world.running;i++)step(world);
 assert.ok(world.events.some(e=>e.kind==='pocket'&&e.pocket==='TL'&&e.ids.includes('one')));
 assert.equal(planBallAutoAim({...args,targetId:'missing'}),null);
 assert.equal(planBallAutoAim({...args,targetId:'cue'}),null);
});

test('visual-free verification has exactly the same ball motion and contacts',()=>{
 const balls=[{id:'cue',x:1.75,y:1.23},{id:'one',x:1.75,y:.48},{id:'two',x:2.4,y:.65}];
 const regular=makeWorld(balls),fast=makeWorld(balls,{recordVisuals:false});
 for(const w of [regular,fast]){
  strike(w,'cue',-Math.PI/2,2.4,.15,.25);
  while(w.running)step(w);
 }
 const motion=({id,x,y,vx,vy,rx,ry,wz,potted})=>({id,x,y,vx,vy,rx,ry,wz,potted});
 assert.deepEqual(fast.balls.map(motion),regular.balls.map(motion));
 const outcomes=w=>w.events.map(({kind,ids,time,pocket,x,y,impact})=>({kind,ids,time,pocket,x,y,impact}));
 assert.deepEqual(outcomes(fast),outcomes(regular));
 assert.ok(regular.events.some(e=>e.kind==='ball'));
});

test('foreign and in-off searches verify different scoring balls on the same pair',()=>{
 const balls=[{id:'cue',x:.95,y:.85},{id:'one',x:.265,y:.28},{id:'two',x:.105,y:1.55}];
 const cfg={railCueAssist:true};
 const args={balls,strikerId:'cue',targetId:'one',force:2.2,tip:{side:0,vertical:0},
  aim:Math.atan2(.28-.85,.265-.95),physicsOptions:cfg};
 for(const [preference,id] of [['object','one'],['self','cue']]){
  const shot=planBallAutoAim({...args,preference});
  assert.equal(shot?.pocketId,'TL');
  assert.equal(shot.plan.targetId,'one');
  assert.equal(shot.kind==='object',preference==='object');
  const w=makeWorld(balls,cfg);
  strike(w,'cue',shot.plan.aim,shot.plan.force,shot.plan.tip.vertical,shot.plan.tip.side);
  while(w.running)step(w);
  assert.ok(w.events.some(e=>e.kind==='pocket'&&e.pocket===shot.pocketId&&e.ids.includes(id)));
 }
});
