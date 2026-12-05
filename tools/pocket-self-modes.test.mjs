import test from 'node:test';
import assert from 'node:assert/strict';
import {planPocketSelfModes,pocketSpinSide} from '../pocket-shot-planner.js';
import {makeWorld,strike,step,pocketGeometry} from '../physics-russian.js';

const layout=[{id:'cue',x:.88,y:.88},{id:'one',x:1.72,y:1.01}];
const cfg={radius:.0335,mass:.256,railCueAssist:true,squirtDegrees:1.8,railPowerLimit:true};
const args={balls:layout,strikerId:'cue',targetId:'one',pocketId:'BM',force:2.16,
 tip:{side:0,vertical:0},aim:.15,physicsOptions:cfg};
const tags=['inOffNoSide','inOffReverse','inOffRunning'];

function verified(plan,balls,sign){
 assert.ok(plan);
 assert.equal(plan.targetId,'one');
 assert.equal(Math.sign(plan.tip.side),sign);
 const w=makeWorld(balls,cfg);
 strike(w,'cue',plan.aim,plan.force,plan.tip.vertical,plan.tip.side);
 while(w.running&&w.time<5.5&&!w.potted.includes('cue'))step(w);
 const impacts=w.events.filter(e=>e.kind==='ball'&&e.ids.includes('cue'));
 assert.equal(impacts.length,1);
 assert.ok(impacts[0].ids.includes('one'));
 if(sign)assert.equal(Math.sign(impacts[0].before.cue.wz),-sign);
 else assert.equal(Math.abs(impacts[0].before.cue.wz),0);
 assert.ok(w.events.some(e=>e.kind==='pocket'&&e.pocket==='BM'&&e.ids.includes('cue')));
 assert.ok(!w.events.some(e=>e.kind==='rail'&&e.ids.includes('cue')));
}

test('bottom-middle screenshot: no-side, reverse-left, running-right draw each physically pots',()=>{
 const partial=[];
 const plans=planPocketSelfModes(args,(k,p)=>partial.push([k,p]));
 assert.deepEqual(partial.map(([k])=>k),tags);
 assert.ok(plans.inOffRunning.tip.vertical<0);
 assert.ok(plans.inOffNoSide.tip.vertical<0,'vertical spin remains free in the no-side option');
 for(let i=0;i<tags.length;i++)verified(plans[tags[i]],layout,[0,-1,1][i]);
});

test('mirroring the same shot swaps handedness, not the categories, and honours requested mode',()=>{
 const mirrored=layout.map(b=>({...b,x:3.5-b.x}));
 const plans=planPocketSelfModes({...args,balls:mirrored,aim:Math.PI-args.aim,selfModes:['inOffRunning']});
 assert.ok(plans.inOffRunning.tip.vertical<0);
 assert.equal(plans.inOffReverse,null);
 assert.equal(plans.inOffNoSide,null);
 verified(plans.inOffRunning,mirrored,-1);
});

test('a blocked or ambiguous route never substitutes the wrong target or spin side',()=>{
 const blocker={id:'two',x:1.12,y:.916};
 const nullPlans=Object.fromEntries(tags.map(k=>[k,null]));
 assert.deepEqual(planPocketSelfModes({...args,balls:[...layout,blocker]}),nullPlans);
 assert.deepEqual(planPocketSelfModes({...args,targetId:'missing'}),nullPlans);
 const p=pocketGeometry(cfg).find(p=>p.id==='BM');
 assert.equal(pocketSpinSide({x:p.x,y:.4},{x:p.x,y:1},p),0);
 assert.deepEqual(planPocketSelfModes({...args,selfModes:tags.slice(1),
   balls:[{id:'cue',x:p.x,y:.4},{id:'one',x:p.x,y:1}]}),nullPlans);
});
