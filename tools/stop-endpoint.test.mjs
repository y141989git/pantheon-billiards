import test from 'node:test';
import assert from 'node:assert/strict';
import {equipmentPhysics} from '../equipment-profiles.js';
import {makeWorld,strike,step} from '../physics-russian.js';
import {cueStopZone} from '../stop-zone.js';
import {stopMarker} from '../stop-display.js';

// Approximate reconstruction of the simulator screenshot, not a match
// recording or an experimental friction calibration.
const to=(x,y)=>[(x-126)*3.5/1340,(y-225)*1.75/672];
const [a,b]=[to(277,355),to(1046,452)];
const layout=[{id:'one',x:a[0],y:a[1]},{id:'two',x:b[0],y:b[1]}];
const angle=Math.atan2(100,743),power=2.68,side=8.9/33.5,vertical=-17.7/33.5;
const config={...equipmentPhysics(),squirtDegrees:1,swerveElevation:3.2,railCueAssist:true};

test('draw shot reconstructed from screenshot: exact displayed stops equal full independent rollout',()=>{
 const w=makeWorld(layout,config),speed=strike(w,'one',angle,power,vertical,side);
 assert.ok(speed>3.1&&speed<3.4);
 let cuePathAtContact=null;
 while(w.running){step(w);if(cuePathAtContact===null&&w.events.some(e=>e.kind==='ball'))cuePathAtContact=w.balls[0].distance;}
 const hit=w.events.find(e=>e.kind==='ball');
 assert.ok(Math.hypot(hit.before.one.vx,hit.before.one.vy)>1.05);
 assert.ok(Math.hypot(hit.after.one.vx,hit.after.one.vy)<.4);
 assert.ok(Math.hypot(hit.after.two.vx,hit.after.two.vy)>1);
 assert.ok(w.balls[0].distance-cuePathAtContact>.45&&w.balls[0].distance-cuePathAtContact<.60);
 const preview=cueStopZone(layout,'one',angle,power,vertical,side,config,false,'two');
 assert.equal(w.termination,'rest');assert.equal(preview.rest,true);
 for(const ball of w.balls){
  const route=preview.trajectories.find(r=>r.id===ball.id);
  assert.deepEqual(stopMarker(route,{contact:true,radius:w.c.radius}),{point:[ball.x,ball.y],radius:w.c.radius});
  assert.equal(stopMarker(route,{contact:true,stale:true}),null);
 }
});
