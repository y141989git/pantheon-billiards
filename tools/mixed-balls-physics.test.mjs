import test from 'node:test';
import assert from 'node:assert/strict';
import {
 MODEL,resolveBallEquipment,makeWorld,strike,strikeAtSpeed,strikeAtImpulse,step,run,
 ballEnergy,firstAimContact,pocketAim,predict,solvePocket
} from '../physics-russian.js';

const small={radius:.028575,mass:.165,ballSet:'pool-57'},large={radius:.034,mass:.280,ballSet:'premier-68'};
const near=(actual,expected,tol=1e-9)=>assert.ok(Math.abs(actual-expected)<=tol,`${actual} ≠ ${expected}`);
const firstEvent=(w,kind)=>{
 while(w.running&&!w.events.some(e=>e.kind===kind))step(w);
 return w.events.find(e=>e.kind===kind);
};

test('world resolves named and explicit equipment in SI, including rotational inertia',()=>{
 const w=makeWorld([
  {id:'premium',x:1,y:.3,ballSet:'premier-68'},
  {id:'pro',x:1,y:.5,ballSet:'super-pro-67'},
  {id:'pool',x:1,y:.7,...small},
  {id:'legacy',x:1,y:.9}
 ],{radius:.034,mass:.281});
 assert.equal(w.mixedBallGeometry,true);assert.equal(w.mixedBallEquipment,true);
 for(const [ball,r,m] of [[w.balls[0],.034,.280],[w.balls[1],.0335,.256],[w.balls[2],.028575,.165],[w.balls[3],.034,.281]]){
  assert.equal(ball.radius,r);assert.equal(ball.mass,m);near(ball.inertia,.4*m*r*r);
 }
 assert.equal(w.balls[2].ballSet,'pool-57');
 assert.deepEqual(resolveBallEquipment({radius:NaN,mass:-1},MODEL),{mass:MODEL.mass,radius:MODEL.radius,inertia:.4*MODEL.mass*MODEL.radius*MODEL.radius});
 const single=makeWorld([{id:'cue',x:1,y:1}]);
 assert.equal(single.mixedBallGeometry,false);assert.equal(single.mixedBallEquipment,false);
});

test('both directions of unequal head-on impact preserve momentum and satisfy restitution at sum of radii',()=>{
 for(const [striker,target] of [[small,large],[large,small]]){
  const w=makeWorld([{id:'cue',x:.5,y:.875,...striker},{id:'one',x:1,y:.875,...target}],{slide:0,roll:0,ballFriction:0});
  strikeAtSpeed(w,'cue',0,2);
  const event=firstEvent(w,'ball');
  assert.ok(event);const {cue,one}=event.centers;
  near(one[0]-cue[0],striker.radius+target.radius,2e-8);
  near(event.x-cue[0],striker.radius,2e-8);
  near(one[0]-event.x,target.radius,2e-8);
  near(striker.mass*event.after.cue.vx+target.mass*event.after.one.vx,2*striker.mass);
  near(event.after.one.vx-event.after.cue.vx,MODEL.restitution*2);
  assert.ok(event.energyAfter<event.energyBefore);
  assert.equal(event.after.cue.vx<0,striker.mass<target.mass);
 }
});

test('oblique mixed contact exchanges tangential momentum and uses each solid sphere inertia',()=>{
 const w=makeWorld([{id:'cue',x:.5,y:.83,...small},{id:'one',x:1,y:.875,...large}],{slide:0,roll:0,spinDecay:0});
 strikeAtSpeed(w,'cue',0,2,.25,.35);
 const ev=firstEvent(w,'ball');
 assert.ok(ev&&ev.energyAfter<ev.energyBefore);
 for(const key of ['vx','vy'])near(small.mass*ev.after.cue[key]+large.mass*ev.after.one[key],small.mass*ev.before.cue[key]+large.mass*ev.before.one[key]);
 const deltaA=ev.after.cue.wz-ev.before.cue.wz,deltaB=ev.after.one.wz-ev.before.one.wz;
 assert.ok(Math.abs(deltaA)>1e-4);
 // The trace stores R·omega, so dividing by R gives the physical speed.
 const [a,b]=w.balls;
 near(a.inertia*deltaA/(a.radius*a.radius),b.inertia*deltaB/(b.radius*b.radius));
});

test('equal calibrated power and delivered impulse use the selected cue ball mass',()=>{
 const launch=profile=>{
  const w=makeWorld([{id:'cue',x:1,y:.875,...profile}],{});
  return {power:strike(w,'cue',0,2),impulse:strikeAtImpulse(w,'cue',0,.4)};
 };
 const a=launch(small),b=launch(large);
 near(a.power*small.mass,b.power*large.mass);
 near(a.impulse*small.mass,.4);near(b.impulse*large.mass,.4);
 assert.ok(a.power>b.power);
});

test('per-ball angular speed scales with radius given the same rolling or rim speed',()=>{
 const turn=spec=>{
  const w=makeWorld([{id:'cue',x:1,y:.875,...spec}],{slide:0,roll:0,spinDecay:0});
  strikeAtSpeed(w,'cue',0,1);
  const b=w.balls[0];b.rx=1;step(w);
  near(b.distance,.001);near(ballEnergy(b,w.c),.7*b.mass);
  return 2*Math.atan2(b.q[2],b.q[0]);
 };
 assert.ok(turn(small)>turn(large));
 // The normalized Euler update uses tan(theta/2)=omega*dt/2.
 near(Math.tan(turn(small)/2)/Math.tan(turn(large)/2),large.radius/small.radius);
});

test('cushion center contact tracks each radius even with unrelated default radius',()=>{
 for(const profile of [small,large]){
  const w=makeWorld([{id:'cue',x:1,y:.24,...profile},{id:'still',x:2,y:.8,...small}],{radius:.026});
  strikeAtSpeed(w,'cue',-Math.PI/2,1.3);
  const hit=firstEvent(w,'rail');assert.ok(hit);
  near(hit.y,profile.radius,2e-8);
  assert.ok(hit.after.cue.vy>0&&hit.speedAfter<hit.speedBefore);
 }
});

test('small ball clears the same Russian mouth that a 68 mm ball hits at the jaw',()=>{
 const simulate=spec=>{
  const w=makeWorld([{id:'cue',x:1.75+.012,y:.35,...spec}],{maxTime:1.2});
  strikeAtSpeed(w,'cue',-Math.PI/2,1.3);run(w);
  return w.events;
 };
 const clear=simulate(small),blocked=simulate(large);
 assert.equal(clear[0].kind,'pocket');assert.equal(clear[0].pocket,'TM');
 assert.ok(blocked.some(e=>e.kind==='jaw'&&e.pocket==='TM'));
 assert.ok(!blocked.some(e=>e.kind==='pocket'));
});

test('physical forecast matches the live mixed run, and analytic contact can use pair radii',()=>{
 const entries=[{id:'cue',x:.55,y:.6,...small},{id:'one',x:1.1,y:.664,...large}],params={maxTime:1};
 const layout=Object.fromEntries(entries.map(b=>[b.id,[b.x,b.y]])),radii={cue:small.radius,one:large.radius};
 assert.equal(firstAimContact(layout,'cue',0,.034)?.id,'one');
 assert.equal(firstAimContact(layout,'cue',0,.034,radii),null);
 const miss=predict(entries,'cue',0,2,0,0,params);
 assert.equal(miss.world.contacts,0);
 const lined=[entries[0],{...entries[1],y:.6}];
 const forecast=predict(lined,'cue',0,2,0,0,params);
 const live=makeWorld(lined,params);strike(live,'cue',0,2);run(live);
 assert.ok(live.contacts>0);assert.deepEqual(forecast.world.balls,live.balls);
 assert.deepEqual(forecast.world.events,live.events);
 const potSetup=[{id:'cue',x:1.75,y:.8,...large},{id:'one',x:1.75,y:.3,...small}];
 const coords=Object.fromEntries(potSetup.map(b=>[b.id,[b.x,b.y]]));
 const aim=pocketAim(coords,'cue','one',[1.75,0],.034,{cue:large.radius,one:small.radius});
 near(aim.ghost[1],.3+large.radius+small.radius);
 const plan=solvePocket(potSetup,'cue','one','TM',aim.angle,2,0,0);
 assert.ok(plan);
 assert.ok(predict(potSetup,'cue',plan.angle,plan.power).world.potted.includes('one'));
});
