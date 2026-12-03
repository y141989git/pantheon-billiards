import test from 'node:test';
import assert from 'node:assert/strict';
import {gestureVelocity,launchFromHand,scatterForSandbox,MAX_HAND_SPEED} from '../sandbox-throw.js';
import {makeWorld,step,MODEL,ballEnergy} from '../physics-russian.js';
import {keys} from '../exercises.js';

test('recent drag becomes table-space velocity; a pause places rather than launches',()=>{
 const points=[{x:0,y:0,t:100},{x:20,y:10,t:130},{x:40,y:20,t:160}];
 const [x,y]=gestureVelocity(points,165,200);
 assert.ok(x>2&&x<2.3);assert.ok(Math.abs(y-x/2)<1e-8);
 assert.equal(gestureVelocity(points,270,200),null);
 assert.equal(gestureVelocity(points.slice(0,1),105,200),null);
 assert.equal(Math.hypot(...gestureVelocity(points,165,10)).toFixed(4),MAX_HAND_SPEED.toFixed(4));
});
test('throws any ball through the regular solver; sends and rebounds through collisions',()=>{
 const w=makeWorld([{id:'one',x:.60,y:.60},{id:'cue',x:1.08,y:.60}],{recordSpeed:true});
 const speed=launchFromHand(w,'one',3.1,0);
 assert.equal(speed,3.1);assert.equal(w.speedTrace.id,'one');assert.equal(w.balls[1].vx,0);
 for(let i=0;i<3400&&w.running;i++)step(w);
 assert.ok(w.events.some(e=>e.kind==='ball'&&e.ids.includes('one')&&e.ids.includes('cue')));
 assert.ok(w.events.some(e=>e.kind==='rail'&&e.ids.includes('cue')));
});
test('left and right arcs emerge from transient cloth slip, with no extra energy injection',()=>{
 function shot(curve){
  const w=makeWorld([{id:'one',x:.55,y:.875}]);const b=w.balls[0];
  launchFromHand(w,b.id,2.5,0,curve);
  assert.equal(b.vy,0);const initial=ballEnergy(b,w.c);
  for(let i=0;i<380;i++)step(w);
  return {y:b.y,energy:ballEnergy(b,w.c),initial};
 }
 const straight=shot(0),left=shot(-1),right=shot(1);
 assert.ok(left.y<.81&&right.y>.94);assert.ok(Math.abs(straight.y-.875)<1e-6);
 assert.ok(Math.abs((right.y-.875)-(.875-left.y))<1e-8);
 assert.ok(left.energy<left.initial&&right.energy<right.initial);
});
test('scatter selects 16 non-overlapping positions inside all cushions',()=>{
 for(let s=1;s<20;s++){
  let j=s;const rand=()=>((j=Math.imul(1664525,j)+1013904223|0)>>>0)/4294967296;
  const balls=scatterForSandbox(keys,MODEL,rand);
  assert.equal(new Set(balls.map(b=>b.id)).size,16);
  for(const [i,a] of balls.entries()){
   assert.ok(a.x>.1&&a.x<3.4&&a.y>.1&&a.y<1.65);
   for(const b of balls.slice(i+1))assert.ok(Math.hypot(a.x-b.x,a.y-b.y)>.068);
  }
 }
});
