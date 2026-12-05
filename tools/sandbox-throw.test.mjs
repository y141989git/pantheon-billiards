import test from 'node:test';
import assert from 'node:assert/strict';
import {gestureVelocity,elasticLaunch,gestureRotation,launchFromHand,scatterForSandbox,sandboxMotion,sandboxScatterAction,launchSandboxAction,arrestSandboxBall,MAX_HAND_SPEED} from '../sandbox-throw.js';
import {makeWorld,step,MODEL,ballEnergy} from '../physics-russian.js';
import {makeReplayTimeline,replayWorldAt} from '../replay-timeline.js';
import {keys} from '../exercises.js';

test('recent drag becomes table-space velocity; a pause places rather than launches',()=>{
 const points=[{x:0,y:0,t:100},{x:20,y:10,t:130},{x:40,y:20,t:160}];
 const [x,y]=gestureVelocity(points,165,200);
 assert.ok(x>2&&x<2.3);assert.ok(Math.abs(y-x/2)<1e-8);
 assert.equal(gestureVelocity(points,270,200),null);
 assert.equal(gestureVelocity(points.slice(0,1),105,200),null);
 assert.equal(Math.hypot(...gestureVelocity(points,165,10)).toFixed(4),MAX_HAND_SPEED.toFixed(4));
});
test('8–20 ms flicks launch without treating tremor, repeats or a held ending as fresh motion',()=>{
 const one={x:100,y:50,t:100};
 for(const elapsed of [8,12,16,20]){
  const end={x:104,y:48,t:100+elapsed};
  const v=gestureVelocity([one,end,{...end,t:122}],123,200);
  assert.ok(v&&v[0]>.6&&v[0]<1.1,elapsed);
  assert.equal(v[1],-v[0]/2);
 }
 const end={x:104,y:48,t:110};
 assert.equal(gestureVelocity([one,end,{...end,t:214}],215,200),null);
 assert.equal(gestureVelocity([one,{x:100.7,y:50.4,t:112}],114,200),null);
 assert.equal(gestureVelocity([one,{x:140,y:40,t:104}],105,200),null);
 const v=gestureVelocity([one,{x:1100,y:50,t:110}],111,200);
 assert.equal(Math.hypot(...v),MAX_HAND_SPEED);
});
test('elastic release travels opposite the pull, grows monotonically, and caps',()=>{
 assert.equal(elasticLaunch(1,-1,200),null);
 assert.equal(elasticLaunch(0,0,200),null);
 assert.equal(elasticLaunch(40,20,0),null);
 assert.equal(elasticLaunch(Infinity,20,200),null);
 const a=elasticLaunch(5,-2,200),b=elasticLaunch(30,-12,200),c=elasticLaunch(160,-64,200);
 assert.ok(a[0]<0&&a[1]>0);
 assert.ok(Math.abs(a[1]/a[0]+.4)<1e-10);
 assert.ok(Math.hypot(...a)<Math.hypot(...b));
 assert.ok(Math.abs(Math.hypot(...c)-MAX_HAND_SPEED)<1e-12);
 const d=elasticLaunch(-30,12,200);
 assert.deepEqual(d,b.map(v=>-v));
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


const circle = (direction,radius=14) => Array.from({length:25},(_,i)=>{
 const a=direction*2*Math.PI*i/24;
 return {x:Math.cos(a)*radius,y:Math.sin(a)*radius,t:i*22};
});
test('coherent circle turns clockwise or counterclockwise, not an ordinary or paused swipe',()=>{
 for(const dir of [1,-1]){
  const points=circle(dir),got=gestureRotation(points,532,195);
  assert.equal(Math.sign(got.spin),dir);
  assert.ok(Math.abs(got.spin)>.8 && got.inPlace);
  assert.equal(gestureRotation(points,652,195).spin,0);
 }
 const straight=Array.from({length:12},(_,i)=>({x:i*5,y:i*2,t:i*23}));
 assert.equal(gestureRotation(straight,260,195).spin,0);
 const arc=[...circle(1).slice(0,17)];
 assert.equal(Math.sign(gestureRotation(arc,352,195).spin),1);
 assert.equal(gestureRotation(arc,352,195).inPlace,false);
});
test('a closed circular gesture rotates in place, and a curved release combines the same solver with motion',()=>{
 for(const dir of [-1,1]){
  const w=makeWorld([{id:'cue',x:1.75,y:.88}]);
  assert.equal(launchFromHand(w,'cue',0,0,0,dir),0);
  assert.ok(w.running);
  const ball=w.balls[0],spin=ball.wz,orientation=ball.q.slice();
  assert.equal(Math.sign(spin),dir);
  for(let i=0;i<60;i++)step(w);
  assert.ok(Math.abs(ball.wz)<Math.abs(spin));
  assert.notDeepEqual(ball.q,orientation);
  assert.equal(ball.x,1.75);
  assert.equal(ball.y,.88);
  assert.equal(launchFromHand(w,'cue',2,0,dir*.6,dir),2);
  assert.equal(Math.sign(ball.wz),dir);
  assert.equal(ball.vx,2);
 }
});


test('scatter rolls all supplied balls, and saved throws retain unrelated motion in replay',()=>{
 const rng=seed=>()=>((seed=Math.imul(seed,1664525)+1013904223|0)>>>0)/4294967296;
 const balls=scatterForSandbox(['one','cue','two'],MODEL,rng(13));
 const action=sandboxScatterAction(balls,rng(8)),different=sandboxScatterAction(balls,rng(9)),w=makeWorld(balls);
 assert.deepEqual(balls.map(b=>b.id),['one','cue','two']);
 assert.notDeepEqual(action,different);
 launchSandboxAction(w,action.id,action.h);
 assert.equal(w.running,true);
 assert.ok(w.balls.every(b=>Math.hypot(b.vx,b.vy)>=.55));
 for(let k=0;k<200;k++)step(w);
 assert.ok(w.balls.every((b,i)=>Math.hypot(b.x-balls[i].x,b.y-balls[i].y)>.045));
 arrestSandboxBall(w.balls[0]);
 assert.equal(w.balls[0].vx,0);
 assert.equal(w.balls[0].wz,0);
 const moved=w.balls.map(({id,x,y})=>({id,x,y}));
 const h={vx:.8,vy:.32,curve:0,spin:0,motion:sandboxMotion(w.balls,action.id)};
 const after=makeWorld(moved);
 launchSandboxAction(after,action.id,h);
 for(let k=0;k<200;k++)step(after);
 const timeline=makeReplayTimeline({balls:moved,striker:action.id,params:{},execution:{handThrow:h}});
 const frame=replayWorldAt(timeline,after.time);
 for(const [i,b] of frame.balls.entries())assert.ok(Math.hypot(b.x-after.balls[i].x,b.y-after.balls[i].y)<1e-8);
});
