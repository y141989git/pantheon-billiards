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
