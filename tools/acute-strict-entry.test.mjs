import test from 'node:test';
import assert from 'node:assert/strict';
import {POCKET_INTERIORS_EXPERIMENTAL,ballEnergy,cutAim,makeWorld,predict,run} from '../physics-russian.js';
import {equipmentPhysics} from '../equipment-profiles.js';
import {pocketProfileParams} from '../pocket-profiles.js';

const settings={...equipmentPhysics({ballSet:'super-pro-67'}),...pocketProfileParams('strict'),
 rubberCompression:.002,cueElevation:0,squirtDegrees:1.8,swerveElevation:3.2,railPowerLimit:true};
const pot=w=>w.events.find(e=>e.kind==='pocket'&&e.ids[0]==='one');
const jaws=(w,id)=>w.events.filter(e=>e.kind==='jaw'&&e.ids[0]==='one'&&e.pocket===id);
const rear=(w,id)=>w.events.find(e=>e.kind==='pocket-wall'&&e.ids[0]==='one'&&e.pocket===id&&e.surface==='back');
const ballOf=w=>w.balls.find(b=>b.id==='one');

// Approximate reconstruction of the submitted lower-left corner example.
// A narrow angular sweep identified the false-capture region; these are
// deterministic regression coordinates, not claimed video measurements.
function repro(force,{mirror=false,mixed=false,opts={}}={}){
 const x=x=>mirror?settings.width-x:x,
   a=[x(1.46),1.2081422],b=[x(.274),1.6978211],
   angle=cutAim(a,b,mixed?.034:.0335,(mixed?-.348:-.341)*(mirror?-1:1),.0335).angle;
 const layout=[{id:'cue',x:a[0],y:a[1],...(mixed?{ballSet:'premier-68'}:{})},{id:'one',x:b[0],y:b[1]}];
 return predict(layout,'cue',angle,force,-.367,0,{...settings,...opts}).world;
}

test('strict acute rattle at training power rebounds instead of becoming a soft pot',()=>{
 for(const mirror of [false,true])for(const mixed of [false,true]){
  const id=mirror?'BR':'BL';
  const w=repro(mixed?2.5:2.2,{mirror,mixed});
  assert.equal(pot(w),undefined);
  assert(jaws(w,id).length>=2);
  const event=rear(w,id);
  assert(event&&event.impact>0);
  assert.equal(w.termination,'rest');
  assert.equal(w.mixedBallGeometry,mixed);
  const p=w.pockets.find(p=>p.id===id),b=ballOf(w),normal=m=>m.vx*p.nx+m.vy*p.ny;
  assert(normal(event.before.one)>0&&normal(event.after.one)<0);
  assert(ballEnergy({...b,...event.after.one},w.c)<=ballEnergy({...b,...event.before.one},w.c)+1e-12);
  assert((b.x-event.x)*p.nx+(b.y-event.y)*p.ny<-.01,'unaccepted center returns toward cloth');
 }
});

test('the same acute direction can still pot with a stronger stroke',()=>{
 for(const mirror of [false,true])for(const mixed of [false,true]){
  const id=mirror?'BR':'BL',w=repro(3.8,{mirror,mixed}),e=pot(w);
  assert.equal(e?.pocket,id);
  assert(jaws(w,id).length>=2);
  assert(e.mouthSpeed>1.5);
  assert(e.captureDepth>.025);
 }
});

test('only strict corners use the support change; normal and practice presets keep their usual capture',()=>{
 const legacy=repro(2.5,{mixed:true,opts:{pocketProfile:'normal'}}); // same exact widths, prior gate
 const regular=repro(2.5,{mixed:true,opts:pocketProfileParams('normal')});
 const loose=repro(2.5,{mixed:true,opts:pocketProfileParams('worn')});
 for(const w of [legacy,regular,loose])assert.equal(pot(w)?.pocket,'BL');
 assert(pot(legacy).mouthSpeed<.5);
});

test('a centered soft ball still drops into the strict corner',()=>{
 const w=makeWorld([{id:'one',x:.1,y:settings.height-.1}],settings);
 const p=w.pockets.find(p=>p.id==='BL'),b=ballOf(w),speed=.42;
 Object.assign(b,{vx:speed*p.nx,vy:speed*p.ny,rx:speed*p.nx,ry:speed*p.ny});
 w.running=true;run(w);
 assert.equal(pot(w)?.pocket,'BL');
 assert.equal(jaws(w,'BL').length,0);
 assert(pot(w).mouthSpeed<.5);
});

test('both trace-free planning and the optional interior use the live outcome',()=>{
 const hidden=repro(2.2,{opts:{recordVisuals:false}}),opts={pocketInterior:POCKET_INTERIORS_EXPERIMENTAL};
 const interior=repro(2.2,{opts}),strong=repro(3.8,{opts});
 assert(!pot(hidden)&&!pot(interior));
 assert(rear(hidden,'BL')&&rear(interior,'BL'));
 assert.equal(pot(strong)?.pocket,'BL');
 assert(pot(strong)?.overflight?.startSpeed>1.5);
});
