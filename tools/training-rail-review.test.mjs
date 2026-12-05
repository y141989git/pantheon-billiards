import test from 'node:test';
import assert from 'node:assert/strict';
import {makeWorld,run,strikeAtSpeed} from '../physics-russian.js';
import {groupRailContacts,railReviewContacts,railPinPosition,railSpeedTrend,railRotationTrend,railAngleRays,railArrowLength,RAIL_NAMES} from '../training-rail-review.js';

const approx=(a,b,tolerance=1e-10)=>assert.ok(Math.abs(a-b)<=tolerance,`${a} != ${b}`);
test('actual straight-cushion pre/post velocities, angles and rev/s with the striking ball radius',()=>{
 const radius=.0335,world=makeWorld([{id:'cue',x:1,y:.28,radius}],{rubberCompression:.001});
 strikeAtSpeed(world,'cue',-1.1,2.8,-.2,.65);
 run(world);
 const event=world.events.find(e=>e.kind==='rail'),[first]=railReviewContacts(world);
 assert.ok(first&&event);
 assert.equal(first.rail,'top');
 assert.deepEqual(first.point,[event.x,0]);
 assert.equal(first.time,event.time);
 approx(first.compressionMm,event.compression*1000);
 const r=world.balls[0].radius;
 assert.equal(r,radius);
 for(const [name,state,sign] of [['before',event.before.cue,-1],['after',event.after.cue,1]]){
  const {vx,vy,rx,ry,wz}=state,speed=Math.hypot(vx,vy),v=first[name];
  approx(v.speed,speed);
  approx(v.angle,Math.atan2(Math.abs(vx),vy*sign)*180/Math.PI);
  approx(v.spin,Math.hypot(rx,ry,wz)/(2*Math.PI*r));
  approx(v.side,wz/(2*Math.PI*r));
  approx(v.forward,(rx*vx+ry*vy)/speed/(2*Math.PI*r));
  approx(v.cross,(-rx*vy+ry*vx)/speed/(2*Math.PI*r));
 }
 assert.notEqual(first.before.side,0);
 assert.notEqual(first.before.side,first.after.side);
 assert.ok(first.before.speed>first.after.speed);
});
test('uses each ball’s real radius and excludes jaws, ball collisions and unknown motion data',()=>{
 const src={vx:1,vy:0,rx:1,ry:0,wz:.5},dst={...src,vx:-.8};
 const event=(id,kind,time)=>({ids:[id],kind,time,nx:-1,ny:0,x:3.47,y:.8,before:{[id]:src},after:{[id]:dst}});
 const w={c:{width:3.5,height:1.75},balls:[{id:'cue',radius:.034},{id:'one',radius:.028575}],
  events:[event('cue','jaw',1),event('one','ball',2),event('cue','rail',3),event('one','rail',4),event('wrong','rail',5),{...event('one','rail',6),after:{}}]};
 const out=railReviewContacts(w);
 assert.deepEqual(out.map(c=>[c.id,c.number,c.rail,c.point]),[['cue',1,'right',[3.5,.8]],['one',2,'right',[3.5,.8]]]);
 assert.ok(out[1].before.spin>out[0].before.spin);
 assert.equal(out[0].compressionMm,null);
 assert.equal(out[0].before.angle,0);
 assert.equal(out[0].after.angle,0);
 assert.equal(out[0].before.forward,-out[0].after.forward);
 assert.deepEqual(railReviewContacts(null),[]);
});
test('a shared pin keeps the distinct contacts and never groups two different cushions',()=>{
 const make=(rail,x,y,number)=>({rail,point:[x,y],number});
 const entries=[make('top',100,53,1),make('top',101,53,2),make('top',127,53,3),make('left',101,54,4)];
 const actual=groupRailContacts(entries,p=>p);
 assert.deepEqual(actual.map(x=>x.contacts.map(c=>c.number)),[[1,2],[3],[4]]);
});

test('incremental telemetry neither emits prior contacts nor renumbers new contacts as one',()=>{
 const world=makeWorld([{id:'cue',x:1,y:.65},{id:'one',x:1.04,y:.34}]);
 strikeAtSpeed(world,'cue',-Math.PI/2,1.9,0,.24);
 run(world);
 const contacts=railReviewContacts(world),first=world.events.findIndex(e=>e.kind==='rail');
 assert.ok(contacts.length>=2);
 assert.deepEqual(railReviewContacts(world,{from:first+1,count:1}),contacts.slice(1));
 assert.deepEqual(new Set(contacts.map(c=>c.id)),new Set(['cue','one']));
});

test('left/right and up/down derive from pre/post tangential velocity, not side-spin sign',()=>{
 const state=(vx,vy)=>({vx,vy,rx:0,ry:0,wz:.2}),world={c:{width:3.5,height:1.75},balls:[{id:'cue',radius:.034}],events:[
  {ids:['cue'],kind:'rail',time:.2,nx:0,ny:1,x:1,y:.034,before:{cue:state(.4,-1)},after:{cue:state(-.1,.8)}},
  {ids:['cue'],kind:'rail',time:.3,nx:1,ny:0,x:.034,y:.5,before:{cue:state(-1,-.3)},after:{cue:state(.8,.3)}}
 ]};
 const [top,left]=railReviewContacts(world);
 assert.deepEqual([top.before.direction,top.after.direction,left.before.direction,left.after.direction],
  ['вправо','влево','вверх','вниз']);
 assert.equal(top.before.side,top.after.side);
});

test('pins move outwards to the seam for each skin without changing the contact',()=>{
 const top={rail:'top',point:[.4,0]},left={rail:'left',point:[0,.9]};
 const bottom={rail:'bottom',point:[.4,1.75]},right={rail:'right',point:[3.5,.9]};
 const px=([x,y])=>[52+200*x,53+200*y];
 for(const [skin,w] of [['standard',15],['liverpool-iii',11.2],['match-tv',10.5],['legend-corona',10.5],['start-classic',12]]){
  assert.deepEqual(railPinPosition(top,px,skin),[132,53-w]);
  assert.deepEqual(railPinPosition(bottom,px,skin),[132,403+w]);
  assert.deepEqual(railPinPosition(left,px,skin),[52-w,233]);
  assert.deepEqual(railPinPosition(right,px,skin),[752+w,233]);
 }
 assert.deepEqual(top.point,[.4,0]);
});

test('speed arrows report down, up, or unchanged at the precision shown',()=>{
 assert.equal(railSpeedTrend(.82,.66),'down');
 assert.equal(railSpeedTrend(.66,.82),'up');
 assert.equal(railSpeedTrend(.824,.821),'same');
});

test('rotation arrows use magnitude, not the signed direction of spin',()=>{
 assert.equal(railRotationTrend(-16.7,-13.0),'down');
 assert.equal(railRotationTrend(-5,-9),'up');
 assert.equal(railRotationTrend(-9,9),'same');
});

test('clockwise rail numbers are independent of contact count',()=>{
 assert.deepEqual(Object.entries(RAIL_NAMES),[
  ['top','Борт 1 · верхний длинный'],['right','Борт 2 · правый короткий'],
  ['bottom','Борт 3 · нижний длинный'],['left','Борт 4 · левый короткий']
 ]);
});
test('right-rail hit travelling upwards: cyan incoming segment is below and points to impact, gold is above and leaves it',()=>{
 const state=(vx,vy)=>({angle:Math.atan2(Math.abs(vy),Math.abs(vx))*180/Math.PI,speed:Math.hypot(vx,vy),velocity:[vx,vy]});
 const [incoming,outgoing]=railAngleRays({rail:'right',before:state(1.485,-1.216),after:state(-1.20,-.66)});
 assert.equal(incoming.kind,'in');assert.equal(outgoing.kind,'out');
 assert.ok(incoming.ray[0]<0&&incoming.ray[1]>0);
 assert.ok(outgoing.ray[0]<0&&outgoing.ray[1]<0);
 approx(incoming.ray[0]*incoming.motion[0]+incoming.ray[1]*incoming.motion[1],-1);
 approx(outgoing.ray[0]*outgoing.motion[0]+outgoing.ray[1]*outgoing.motion[1],1);
});

test('readable table arrows grow with desired length and stop short of the opposite edge',()=>{
 const field=[0,0,700,350];
 assert.equal(railArrowLength([350,0],[0,1],field,130),130);
 assert.equal(railArrowLength([350,0],[0,1],field,500),339);
 assert.ok(railArrowLength([10,0],[-.707,.707],field,500)<15);
});

test('actual radius and mass give normal impulse, energy and starting clearance',()=>{
 const radius=.0335,mass=.285,w=makeWorld([{id:'cue',x:1,y:.3,radius,mass}],{recordTrails:true});
 strikeAtSpeed(w,'cue',-Math.PI/2,2.4,0,0);run(w);
 const [row]=railReviewContacts(w),u=row.before.normalSpeed,v=row.after.normalSpeed;
 approx(row.approach.metres,.3-radius);
 approx(row.approach.diameters,(.3-radius)/(2*radius));
 assert.equal(row.approach.from,'start');
 approx(row.normalEnergy,.5*mass*u*u);
 approx(row.normalImpulse,mass*(u+v));
 approx(row.returnRatio,v/u);
 assert.equal(row.compressionMm,0);
 const [withoutTrace]=railReviewContacts({...w,trails:null},{starts:{cue:[1,.3]}});
 assert.deepEqual(withoutTrace,row);
});

test('the approach clearance updates from the previous collision of the same ball',()=>{
 const r=.034,src={vx:0,vy:-2,rx:0,ry:0,wz:0},dst={...src,vy:1};
 const w={c:{width:3.5,height:1.75},balls:[{id:'one',radius:r,mass:.280}],events:[
  {kind:'ball',time:.2,ids:['cue','one'],centers:{one:[.5,.4]}},
  {kind:'ball',time:.21,ids:['cue','two'],centers:{two:[1,1]}},
  {kind:'rail',time:.4,ids:['one'],nx:0,ny:1,x:.5,y:r,before:{one:src},after:{one:dst},compression:0}]};
 const [c]=railReviewContacts(w,{from:2,starts:{one:[.5,.8]}});
 assert.equal(c.approach.from,'contact');approx(c.approach.metres,.4-r);
 approx(c.normalEnergy,.56);approx(c.normalImpulse,.84);approx(c.returnRatio,.5);
});
