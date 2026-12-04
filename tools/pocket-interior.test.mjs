import test from 'node:test';
import assert from 'node:assert/strict';
import {
 makeWorld,run,step,strikeAtSpeed,ballEnergy,POCKET_INTERIORS_EXPERIMENTAL
} from '../physics-russian.js';
import {equipmentPhysics} from '../equipment-profiles.js';
import {MIXED_PROFILES} from '../mixed-balls.js';
import {POCKET_PROFILE_ORDER,pocketProfileParams} from '../pocket-profiles.js';

const sizes=['pool-57','super-pro-67','premier-68'];
const near=(a,b,tol=1e-10)=>assert.ok(Math.abs(a-b)<=tol,`${a} vs ${b}`);
const spec=ballSet=>{
 const {radius,mass}=MIXED_PROFILES[ballSet];
 return {ballSet,radius,mass};
};
const ballAt=(p,id,set,d,t)=>({id,x:p.x+p.nx*d+p.tx*t,y:p.y+p.ny*d+p.ty*t,...spec(set)});
const params=(c={})=>({...equipmentPhysics(),...pocketProfileParams('normal'),maxTime:6,...c});
function prepare(set,{offset=0,speed=2.4,angle=0,spin=0,id='TM',config={},optIn=true,other=false}={}){
 const c=params({...(optIn?{pocketInterior:POCKET_INTERIORS_EXPERIMENTAL}:{}),...config});
 const p=makeWorld([],c).pockets.find(p=>p.id===id);
 const balls=[ballAt(p,'one',set,-.23,offset)];
 if(other)balls.push({id:'two',x:.8,y:.8,...spec(set)});
 const w=makeWorld(balls,c),b=w.balls[0];
 strikeAtSpeed(w,b.id,Math.atan2(p.ny,p.nx)+angle,speed,0,spin);
 if(other){w.balls[1].vx=1;w.balls[1].rx=1;}
 return {p,w,b};
}
const fire=(set,o)=>{const a=prepare(set,o);run(a.w);return a;};
const surfaces=w=>w.events.filter(e=>e.surface).map(e=>e.surface);
const outcomes=w=>w.events.map(e=>e.kind);
function assertWall(e,b){
 assert.equal(e.ballRadius,b.radius);
 assert.ok(e.normalImpulseNs>0);
 const vin=e.before[b.id],vout=e.after[b.id];
 near(e.normalImpulseNs,b.mass*((vout.vx-vin.vx)*e.nx+(vout.vy-vin.vy)*e.ny));
 assert.ok(e.speedBefore>e.speedAfter);
 const E=state=>ballEnergy({...b,...state});
 assert.ok(E(vout)<E(vin));
 for(const k of ['inAngle','outAngle','axialRPMBefore','axialRPMAfter','wallDepth','wallOffset'])assert(Number.isFinite(e[k]),k);
}

test('identical line in the Russian middle pocket separates 57.15, 67 and 68 mm',()=>{
 const reports=sizes.map(set=>fire(set,{offset:.012,speed:2.4}));
 assert.deepEqual(reports.map(({b})=>b.radius),[.028575,.0335,.034]);
 const [pool,pro,premier]=reports.map(({w})=>w);
 assert.deepEqual(outcomes(pool),['pocket-wall','pocket']);
 assert.deepEqual(surfaces(pool),['back']);
 assert.ok(pro.events.some(e=>e.kind==='jaw'&&e.surface==='jaw-right'));
 assert.deepEqual(pro.potted,['one']);
 assert.ok(premier.events.some(e=>e.kind==='jaw'&&e.surface==='jaw-right'));
 assert.deepEqual(premier.potted,[]);
 assert.equal(premier.termination,'rest');
 assert.ok(premier.balls[0].y>0); // playable, not deleted from the scene
});

test('each ball radius reaches its own rear contact plane; slow entries never hit the rear',()=>{
 for(const profile of POCKET_PROFILE_ORDER)for(const id of ['TM','TR'])for(const set of sizes){
  const config=pocketProfileParams(profile);
  const strong=fire(set,{speed:2.4,id,config}), gentle=fire(set,{speed:.8,id,config});
  assert.deepEqual(gentle.w.potted,['one']);
  assert.deepEqual(outcomes(gentle.w),['pocket']);
  assert.equal(gentle.w.events[0].iron,false);
  assert.deepEqual(outcomes(strong.w),['pocket-wall','pocket']);
  const [wall,fall]=strong.w.events,b=strong.b,p=strong.p;
  assert.equal(wall.surface,'back');assert.equal(wall.pocket,id);assert.equal(fall.pocket,id);assert.equal(fall.iron,true);
  assertWall(wall,b);
  near(wall.wallDepth,p.depth);
  near(fall.captureDepth,p.depth-b.radius);
  near(wall.contactPoint[0]-wall.x,p.nx*b.radius);near(wall.contactPoint[1]-wall.y,p.ny*b.radius);
  assert.ok(wall.after.one.vx*p.nx+wall.after.one.vy*p.ny<0);
  assert.ok(Math.hypot(wall.after.one.vx,wall.after.one.vy)>0);
  assert.deepEqual(fall.before.one,wall.after.one);
  assert.ok(fall.entrySpeed>gentle.w.events[0].entrySpeed);
  assert.equal(strong.w.balls[0].vx,0);assert.equal(strong.w.balls[0].vy,0);
 }
});

test('angled mirrored approaches can touch first lip then opposite inner side; spin changes their response',()=>{
 for(const m of [-1,1]){
  const {w,b,p}=fire('super-pro-67',{speed:1.9,offset:m*.021,angle:-m*.05});
  const first=m<0?'left':'right',opposite=m<0?'right':'left';
  assert.deepEqual(surfaces(w),['jaw-'+first,'inside-'+opposite]);
  assert.deepEqual(outcomes(w),['jaw','jaw','pocket']);
  for(const e of w.events.filter(e=>e.kind==='jaw')){
   assertWall(e,b);
   assert.equal(e.pocket,p.id);
   assert.equal(Math.sign(e.wallOffset),e.surface.endsWith('left')?-1:1);
   assert.equal(e.wallDepth>=p.supportDepth,e.surface.startsWith('inside-'));
  }
  assert.ok(w.events[0].time<w.events[1].time&&w.events[1].time<=w.events[2].time);
 }
 const spins=[-.22,.22].map(spin=>fire('super-pro-67',{speed:1.9,offset:-.021,angle:.05,spin}));
 const wall=({w})=>w.events.find(e=>e.surface==='inside-right');
 const [a,b]=spins.map(wall);
 assert.ok(a.axialRPMBefore>0&&b.axialRPMBefore<0);
 assert.ok(Math.abs(a.outAngle-b.outAngle)>.001);
 assert.ok(Math.abs(a.tangentialImpulseNs-b.tangentialImpulseNs)>1e-6);
});

test('rear contact and falling are distinct events; capture keeps the ball immutable as play continues',()=>{
 const {w,b}=prepare('pool-57',{other:true});
 while(w.running&&!b.potted)step(w);
 assert.deepEqual(outcomes(w),['pocket-wall','pocket']);
 const saved=[b.x,b.y,b.distance,...b.q],clock=w.time;
 assert.ok(w.running);
 run(w);
 assert.ok(w.time>clock+.5);
 assert.deepEqual([b.x,b.y,b.distance,...b.q],saved);
 assert.deepEqual(w.potted,['one']);
 assert.deepEqual(w.events.filter(e=>e.ids.includes(b.id)).map(e=>e.kind),['pocket-wall','pocket']);
});

test('legacy mode has original no-wall event schema; unknown profile falls back without numerical drift',()=>{
 const options={offset:.012,speed:2.4,optIn:false};
 for(const set of sizes){
  const a=fire(set,options).w,b=fire(set,{...options,config:{pocketInterior:'unsupported'}}).w;
  assert.deepEqual(a.balls,b.balls);assert.deepEqual(a.events,b.events);
  assert.deepEqual(a.potted,b.potted);
  assert.ok(a.events.every(e=>!e.surface&&e.kind!=='pocket-wall'));
 }
});

test('renderable cavity segments agree with solver contact points and normals',async()=>{
 const {pocketInteriorSurfaces}=await import('../physics-russian.js');
 for(const id of ['TM','TR','BL','BM']){
  const {p}=prepare('super-pro-67',{id});
  const shapes=pocketInteriorSurfaces(p),back=shapes[2];
  assert.deepEqual(shapes.map(s=>s.surface),['inside-left','inside-right','back']);
  assert.deepEqual(shapes[0].end,back.start);assert.deepEqual(shapes[1].end,back.end);
  for(const {start,end,normal} of shapes){
   near(Math.hypot(...normal),1);
   near((end[0]-start[0])*normal[0]+(end[1]-start[1])*normal[1],0);
  }
  const {w}=fire('super-pro-67',{id});
  const contact=w.events.find(e=>e.kind==='pocket-wall'),[x,y]=contact.contactPoint;
  near(x,(back.start[0]+back.end[0])/2);near(y,(back.start[1]+back.end[1])/2);
 }
 const {w,p}=fire('super-pro-67',{speed:1.9,offset:-.021,angle:.05}),contact=w.events.find(e=>e.surface==='inside-right');
 const {start,normal}=pocketInteriorSurfaces(p).find(x=>x.surface===contact.surface);
 near(contact.nx,normal[0]);near(contact.ny,normal[1]);
 near((contact.contactPoint[0]-start[0])*normal[0]+(contact.contactPoint[1]-start[1])*normal[1],0,2e-8);
});
