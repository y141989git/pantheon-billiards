import test from 'node:test';
import assert from 'node:assert/strict';
import {contactCameraPitch,resolveReplayFollow,sideReplayScene,sideSpinFrame} from '../replay-side-spin.js';
import {makeReplayTimeline,replayWorldAt} from '../replay-timeline.js';
import {frenchSpinPosition} from '../french-spin.js';
import {projectSideMarker} from '../side-projection.js';

const radius=.0335,q=[1,0,0,0],TAU=2*Math.PI;
const state={id:'cue',radius,q,vx:1,vy:0,rx:0,ry:0,wz:0};
const close=(a,b)=>assert.ok(Math.abs(a-b)<1e-8,`${a} vs ${b}`);
test('side replay classifies actual forward/back, side and transverse angular rates',()=>{
 for(const [delta,kind] of [
  [{rx:.40},'forward'],[{rx:-.40},'back'],[{wz:.40},'side'],
  [{ry:-.40},'diagonal'],[{rx:-.40,wz:.40},'mixed'],[{ry:.4,wz:.4},'mixed']
 ])assert.equal(sideSpinFrame({...state,...delta}).kind,kind);
 const one=sideSpinFrame({...state,vx:0,vy:-2,rx:.4,ry:.2,wz:-.5});
 close(one.longitudinal,-.2/(TAU*radius));
 close(one.cross,.4/(TAU*radius));
 close(one.side,-.5/(TAU*radius));
 close(one.total,Math.hypot(.2,.4,.5)/(TAU*radius));
});
test('stationary or missing motion is not interpreted as draw or side from artwork',()=>{
 const idle=sideSpinFrame({...state,vx:0,wz:.3},1);
 assert.equal(idle.kind,'stationary');
 assert.equal(idle.longitudinal,null);
 assert.equal(idle.cross,null);
 assert.equal(idle.heading,1);
 assert.ok(idle.side>0);
 const absent=sideSpinFrame({...state,rx:undefined});
 assert.equal(absent.kind,'unknown');
 assert.equal(absent.orientation,q);
 assert.equal(sideSpinFrame({...state,q:[0,0,0,0]}).orientation,null);
});
test('scrubbed replay supplies its actual angular state and changing quaternion in both directions',()=>{
 const t=makeReplayTimeline({balls:[{id:'cue',x:.8,y:.7},{id:'one',x:2.6,y:.7}],striker:'cue',params:{},
  execution:{angle:0,power:1.55,side:.28,vertical:-.45},orientations:{cue:q}});
 const a=replayWorldAt(t,.025).balls[0],b=replayWorldAt(t,.11).balls[0];
 const v=sideSpinFrame(a),later=sideSpinFrame(b),rewound=sideSpinFrame(replayWorldAt(t,.025).balls[0]);
 assert.equal(v.kind,'mixed');
 assert.ok(v.longitudinal<0);
 assert.ok(Math.abs(v.side)>.05);
 assert.deepEqual(v.orientation,a.q);
 assert.notDeepEqual(v.orientation,later.orientation);
 assert.notDeepEqual(projectSideMarker(v.orientation,[0,0,1],v.heading),projectSideMarker(later.orientation,[0,0,1],later.heading));
 assert.deepEqual(rewound,v);
});

const object={...state,id:'one',x:.82,y:.4,vx:0};
const striker={...state,x:.7,y:.4};
const cueView={snap:{striker:'cue',target:'one',heading:0,goalKind:'self'},
 sightAngle:0,execution:{angle:0},sideCueOrigin:{x:striker.x,y:striker.y,radius},
 beforeTip:{side:.2,vertical:-.25},tip:{side:.2,vertical:-.25}};
const board=(balls,events=[],time=0)=>({balls,events,time,c:{cueElevation:0}});
test('scene projects both real centres and radii at one physical scale before contact',()=>{
 const world=board([striker,object]);
 const scene=sideReplayScene(world,cueView);
 assert.equal(scene.focus.ball,striker);
 assert.equal(scene.partner.ball,object);
 close(scene.partner.r,scene.focus.r);
 close((scene.focus.x-scene.partner.x)/scene.scale,object.x-striker.x);
 close(scene.focus.y+scene.focus.r,scene.partner.y+scene.partner.r);
 assert.ok(scene.partner.x>3&&scene.focus.x<225);
 const after=sideReplayScene(board([{...striker,x:.753},object],
  [{kind:'ball',ids:['cue','one'],time:.25}],.25),cueView,'cue');
 close((after.focus.x-after.partner.x)/after.scale,2*radius);
});
test('side cue uses replay gap and tip height, with no second hit and no cue for hand throws',()=>{
 const world=board([striker,object]);
 const setup=gap=>sideReplayScene(world,{...cueView,pre:{gap,elapsed:20}});
 const far=setup(70),near=setup(0);
 close(far.stick.x-near.stick.x,.070*near.scale);
 close(near.stick.y,near.focus.y+.25*near.focus.r);
 assert.equal(near.stick.phase,'setup');
 close(near.stick.x,sideReplayScene(world,cueView).stick.x);
 const flight=sideReplayScene(board([striker,object],[],.064),cueView);
 assert.equal(flight.stick,null);
 assert.equal(sideReplayScene(world,{...cueView,execution:{handThrow:{vx:1}}}).stick,null);
});
test('confirmed first contact overrides the planned ball; auto stays on striker on a svoyak',()=>{
 const actual={...object,id:'actual'};
 const early=sideReplayScene(board([striker,object,actual]),{...cueView,confirmedContact:{target:'actual',time:.08}});
 assert.equal(early.partner.ball,actual);
 const events=[{kind:'ball',ids:['cue','actual'],time:.08}];
 const still={...striker,x:2,vx:0,wz:.2},moving={...actual,vx:2};
 const knownEvents=[...events,{kind:'pocket',ids:['cue'],time:.7}];
 const late=sideReplayScene(board([still,object,moving],events,.6),{...cueView,knownEvents});
 assert.equal(late.focus.ball,still);
 assert.equal(late.partner,null);
 const potted={...still,potted:true};
 const after=sideReplayScene(board([potted,object,moving],[...events,{kind:'pocket',ids:['cue'],time:.7}],.8),cueView);
 assert.equal(after.ball,potted);
 assert.equal(after.focus,null);
 assert.equal(sideReplayScene(board([potted,object,moving],events,.8),cueView,'object').focus.ball,moving);
});

test('solver-backed French svoyak keeps the real striker through rebound and scored pocket',()=>{
 const f=frenchSpinPosition('super-pro-67','BR','follow');
 const t=makeReplayTimeline({balls:f.layout,striker:'cue',params:f.params,
  execution:{angle:f.angle,power:f.power,vertical:f.vertical,side:f.side}});
 const hit=t.events.find(e=>e.kind==='ball'),pot=t.events.find(e=>e.kind==='pocket'&&e.ids[0]==='cue');
 assert.ok(hit&&pot&&pot.time>hit.time);
 const view={snap:{striker:'cue',target:'one',heading:f.angle},knownEvents:t.events};
 const before=sideReplayScene(replayWorldAt(t,hit.time-.002),view);
 assert.equal(before.partner.ball.id,'one');
 assert.equal(Math.hypot(before.partner.ball.vx,before.partner.ball.vy),0);
 const impact=sideReplayScene(replayWorldAt(t,hit.time+.003),view);
 assert.equal(impact.reached,true);
 assert.equal(impact.ball.id,'cue');
 assert.equal(impact.partner.ball.id,'one');
 const after=sideReplayScene(replayWorldAt(t,pot.time+.004),view);
 assert.equal(after.ball.id,'cue');
 assert.equal(after.ball.potted,true);
 assert.equal(after.focus,null);
});

test('fixed size and cue tracking reveal a physically separated pair in a glancing pass',()=>{
 const cue={...striker,x:1,y:.3};
 const far={...object,x:1.64,y:.38}, passing={...object,x:1.006,y:.375};
 const start=sideReplayScene(board([cue,far],[],.03),cueView);
 const near=sideReplayScene(board([cue,passing],[],.12),cueView);
 assert.equal(start.partner,null);
 assert.equal(start.focus.r,near.focus.r);
 assert.equal(start.focus.x,near.focus.x);
 assert.equal(near.overlap,false);
 assert.ok(near.pitch>.8);
 assert.ok(Math.hypot(near.focus.x-near.partner.x,near.focus.y-near.partner.y)>=near.focus.r+near.partner.r);
 assert.equal(near.reached,false);
 assert.equal(near.nearImpact,false);
 assert.ok(near.surfaceGap>.008);
 assert.notEqual(near.focus.depth,near.partner.depth);
});
test('auto handover waits for actual contact and follows the first object even if it did not score',()=>{
 const knownEvents=[{kind:'ball',ids:['cue','one'],time:.2},{kind:'pocket',ids:['one'],time:.7}];
 const view={...cueView,knownEvents,snap:{...cueView.snap,goalKind:'object'}};
 const a={...striker,x:.75}, b={...object,x:.83};
 assert.equal(sideReplayScene(board([a,b],[],.199),view).focus.ball.id,'cue');
 const at=sideReplayScene(board([a,b],knownEvents.slice(0,1),.2),view);
 assert.equal(at.focus.ball.id,'one');
 assert.equal(at.partner.x,127);
 const later=sideReplayScene(board([a,{...b,x:1.3}],knownEvents.slice(0,1),.35),view);
 assert.equal(later.focus.ball.id,'one');assert.equal(later.focus.x,127);
 assert.equal(later.focus.r,at.focus.r);
 assert.equal(sideReplayScene(board([a,{...b,potted:true}],knownEvents,.75),view).focus,null);
 assert.equal(sideReplayScene(board([a,b],knownEvents.slice(0,1),.2),{...view,knownEvents:knownEvents.slice(0,1)}).focus.ball.id,'one');
});


test('oblique 35% draw shot meets the other sphere with no visual penetration',()=>{
 const cut=.65,depth=cut*2*radius,distance=.781;
 const t=makeReplayTimeline({balls:[{id:'cue',x:.8,y:.7},{id:'one',x:.8+Math.sqrt(distance**2-depth**2),y:.7+depth}],
  striker:'cue',params:{radius},execution:{angle:0,power:2.5,side:0,vertical:-.0125/radius}});
 const hit=t.events.find(e=>e.kind==='ball');
 assert.ok(hit);
 const view={snap:{striker:'cue',target:'one',heading:0,goalKind:'self'},knownEvents:t.events};
 const incoming=sideReplayScene(replayWorldAt(t,.02),view);
 assert.equal(incoming.pitch,0);
 const spin=sideSpinFrame(incoming.ball);
 assert.equal(spin.kind,'back');
 assert.equal(spin.sliding,true);
 close(spin.side,0);
 for(const offset of [-.018,-.008,-.001,.001,.008,.018,.035]){
  const frame=replayWorldAt(t,hit.time+offset),scene=sideReplayScene(frame,view,'cue'),{focus,partner}=scene;
  assert.ok(focus&&partner);
  close(focus.r,incoming.focus.r);
  assert.equal(scene.ball.id,'cue');
  assert.equal(partner.ball,frame.balls[1]);
  const gap=Math.hypot(focus.x-partner.x,focus.y-partner.y)-focus.r-partner.r;
  assert.ok(gap>=-.75,'Screen overlap '+gap+'px at '+offset+' s');
  if(Math.abs(offset)<.002)assert.ok(scene.pitch>.75);
 }
});

test('near-contact camera tilt is zero on a square hit or clearly distinct silhouettes',()=>{
 assert.equal(contactCameraPitch(48,0,48),0);
 assert.equal(contactCameraPitch(52,30,48),0);
 assert.ok(contactCameraPitch(34,34,48)>1.2);
});


test('follow choices always start with striker, then respect confirmed own pocket or explicit mode',()=>{
 const first={kind:'ball',ids:['cue','one'],time:.2};
 const future={kind:'pocket',ids:['cue'],time:.8};
 const a={...striker,x:.75},b={...object,x:.83};
 const view={...cueView,knownEvents:[first,future]};
 for(const mode of ['auto','cue','object']){
  const before=resolveReplayFollow(board([a,b],[first],.199),view,mode);
  assert.equal(before.followed,'cue');
  assert.equal(before.contact.reached,false);
  assert.equal(resolveReplayFollow(board([a,b],[first],.21),{...view,pre:{gap:10}},mode).followed,'cue');
 }
 const after=board([a,b],[first],.21);
 assert.equal(resolveReplayFollow(after,view,'auto').followed,'cue');
 assert.equal(resolveReplayFollow(after,view,'cue').followed,'cue');
 assert.equal(resolveReplayFollow(after,view,'object').followed,'one');
 let selected=resolveReplayFollow(after,{...view,knownEvents:[first],resolution:{kind:'near',id:'cue'}},'auto');
 assert.equal(selected.followed,'one');
 assert.equal(selected.ball,b);
 assert.equal(selected.contact.reached,true);
 assert.equal(selected.striker,'cue');
 const actual={...b,id:'wrong-planned-ball'};
 selected=resolveReplayFollow(board([a,b,actual],[{...first,ids:['cue',actual.id]}],.22),{...view,knownEvents:[first]},'object');
 assert.equal(selected.followed,actual.id);
 const scratchWithoutContact=board([{...a,potted:true},b],[future],.8);
 assert.equal(resolveReplayFollow(scratchWithoutContact,view,'object').followed,'cue');
});
