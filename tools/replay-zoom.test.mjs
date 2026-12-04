import {test} from 'node:test';
import assert from 'node:assert/strict';
import {initialReplayZoom,saveReplayZoom,replayZoomCamera,replayZoomCameras,replayZoomCenter,replayPocketResolution,replayResolutionReached,firstReplayImpact,positionReplayLenses,CONTACT_LEAD,pinnedContactFrame} from '../replay-zoom.js';
import {makeWorld,step,strike,MODEL} from '../physics-russian.js';

test('Slow Mo magnifier is on by default and remembers explicit off',()=>{
 const data=new Map(),store={getItem:k=>data.get(k),setItem:(k,v)=>data.set(k,v)};
 assert.equal(initialReplayZoom(store),true);
 saveReplayZoom(store,false);
 assert.equal(initialReplayZoom(store),false);
 saveReplayZoom(store,true);
 assert.equal(initialReplayZoom(store),true);
 assert.equal(initialReplayZoom({getItem(){throw Error()}}),true);
});
const straight=[{id:'cue',x:1.75,y:.93},{id:'one',x:1.75,y:.36}];
const shot={striker:'cue',target:'one'};
function started(balls,angle,power){
 const w=makeWorld(balls,MODEL);
 strike(w,'cue',angle,power,0,0);
 return w;
}
function compare(balls,angle,power,known=true,review=null){
 const source=started(balls,angle,power);
 while(source.running)step(source);
 const world=started(balls,angle,power),camera=replayZoomCamera(),seen=new Map(),src=known?{events:source.events,shot}:{shot};
 while(world.running){
  step(world);
  const focus=camera(world,review,undefined,src);
  if(focus){
   const row=seen.get(focus.kind)??[];
   row.push({time:world.time,focus});
   seen.set(focus.kind,row);
  }
 }
 return {source,world,seen};
}

test('real distant contact does not cut away from the target-ball pocket replay',()=>{
 const {source,world,seen}=compare(straight,-Math.PI/2,1);
 const impact=source.events.find(e=>e.kind==='ball'),p=source.pockets.find(p=>p.id==='TM');
 assert.ok(impact);
 assert.deepEqual([...seen.keys()],['approach','pocket']);
 assert.ok(seen.get('approach')[0].time>impact.time);
 assert.deepEqual(seen.get('pocket')[0].focus.center,[p.x,p.y]);
 assert.equal(seen.get('pocket')[0].focus.id,'one');
 assert.deepEqual(world.events,source.events);
});

test('nearby real ball contact and both jaws precede object-ball entry in one steady shot',()=>{
 const balls=[{id:'cue',x:1.76,y:.24},{id:'one',x:1.76,y:.14}];
 const {source,seen}=compare(balls,-Math.PI/2,1.4);
 const contact=source.events.find(e=>e.kind==='ball'),jaws=source.events.filter(e=>e.kind==='jaw');
 const pot=source.events.find(e=>e.kind==='pocket'&&e.ids[0]==='one');
 assert.ok(contact&&jaws.length>=2&&pot);
 const near=seen.get('near-contact')[0].focus;
 assert.deepEqual([...seen.keys()],['approach','near-contact','jaw','pocket']);
 assert.deepEqual(near.points.slice(1),contact.ids.map(id=>contact.centers[id]));
 for(const kind of ['jaw','pocket']){
  const phase=seen.get(kind)[0];
  assert.deepEqual(phase.focus.center,near.center);
  assert.deepEqual(phase.focus.points,near.points);
  assert.ok(phase.time>=(kind==='jaw'?jaws[0]:pot).time);
 }
 const shifted=replayZoomCenter(near,.45,.34,source.c.radius);
 assert.notDeepEqual(shifted,near.center);
 assert.ok([near.center,...near.points].every(p=>Math.abs(p[1]-shifted[1])+source.c.radius<.17));
 assert.deepEqual(replayZoomCenter(near,.17,.10,source.c.radius),near.center);
 assert.equal(compare(balls,-Math.PI/2,1.4,false).seen.has('jaw'),true);
});

test('real expelled object ball shows its jaw but never shows a pot in the lens',()=>{
 const balls=[{id:'cue',x:1.77,y:.24},{id:'one',x:1.77,y:.14}];
 const {source,seen}=compare(balls,-Math.PI/2,1.4);
 assert.ok(source.events.some(e=>e.kind==='jaw'&&e.ids[0]==='one'));
 assert.ok(!source.potted.includes('one'));
 assert.ok(seen.has('jaw'));
 assert.ok(!seen.has('pocket'));
});

test('completed shot without a pocket or jaw keeps the general contact fallback',()=>{
 const balls=[{id:'cue',x:1.05,y:.75},{id:'one',x:1.22,y:.75}];
 const {source,seen}=compare(balls,0,.32);
 assert.deepEqual(source.events.map(e=>e.kind),['ball']);
 assert.deepEqual([...seen.keys()],['contact']);
});

test('contact clusters hold the camera, and a known missed pocket stays reviewable',()=>{
 const world={time:.25,running:true,events:[
  {kind:'ball',time:.1,x:1,y:1},{kind:'ball',time:.2,x:2,y:1}],
  balls:[{id:'x',x:.1,y:.1}],pockets:[]};
 const camera=replayZoomCamera(),trace={events:world.events};
 assert.deepEqual(camera(world,null,undefined,trace).center,[1,1]);
 world.time=.5;
 assert.equal(camera(world,null,undefined,trace),null);
 assert.equal(camera(world,{id:'x',center:[0,0],time:null,contactTime:.1}).kind,'miss');
 assert.equal(camera({...world,events:[]},null),null);
});

test('the dual views hand off a real shot without changing its event timeline',()=>{
 const balls=[{id:'cue',x:1.76,y:.24},{id:'one',x:1.76,y:.14}];
 const source=started(balls,-Math.PI/2,1.4);
 while(source.running)step(source);
 const world=started(balls,-Math.PI/2,1.4),camera=replayZoomCameras();
 const seen={approach:false,contact:false,both:false,pocket:false};
 const hit=source.events.find(e=>e.kind==='ball'),pot=source.events.find(e=>e.kind==='pocket');
 while(world.running){
  step(world);
  const {contact,pocket}=camera(world,null,undefined,{events:source.events,shot});
  if(contact?.kind==='contact-approach'){
   seen.approach=true;
   assert.ok(world.time<hit.time&&world.time>=Math.max(0,hit.time-CONTACT_LEAD));
  }
  if(contact?.kind==='contact'){
   seen.contact=true;
   assert.ok(world.time>=hit.time);
   assert.deepEqual(contact.points,hit.ids.map(id=>hit.centers[id]));
   assert.ok(Number.isInteger(contact.percent));
  }
  if(contact&&pocket){seen.both=true;assert.notDeepEqual(contact.center,pocket.center);}
  if(pocket?.kind==='pocket'){seen.pocket=true;assert.ok(world.time>=pot.time);}
 }
 assert.deepEqual(seen,{approach:true,contact:true,both:true,pocket:true});
 assert.deepEqual(world.events,source.events);
});

test('history with no terminal pocket event and a departed ball never shows a phantom entry',()=>{
 const camera=replayZoomCameras();
 const world={time:.1,events:[{kind:'ball',time:.1,x:1,y:.5,ids:['cue','one']}],balls:[],pockets:[]};
 assert.equal(camera(world).contact.kind,'contact');
 assert.equal(camera(world).pocket,null);
 world.time=1;
 assert.deepEqual(camera(world),{contact:null,pocket:null});
});

test('a cue ball entering on its own does not invent a ball-to-ball impact pane',()=>{
 const world=started([{id:'cue',x:1.75,y:.36}],-Math.PI/2,1);
 const camera=replayZoomCameras();
 let entered=false;
 while(world.running){
  step(world);const {contact,pocket}=camera(world);
  assert.equal(contact,null);
  entered||=pocket?.kind==='pocket';
 }
 assert.equal(entered,true);
});

test('a wrong pocket pot is not substituted for an explicitly called pocket',()=>{
 const world=started(straight,-Math.PI/2,1);
 while(world.running)step(world);
 const events=world.events;
 assert.ok(events.some(e=>e.kind==='pocket'&&e.pocket==='TM'));
 world.time=events.find(e=>e.kind==='pocket').time;
 const otherCall={...shot,goalTarget:'one',goalPocket:'BL'};
 assert.equal(replayZoomCameras()(world,null,undefined,{events,shot:otherCall}).pocket,null);
});

test('automatic replay end waits for the actual pot after both jaw contacts',()=>{
 const balls=[{id:'cue',x:1.76,y:.24},{id:'one',x:1.76,y:.14}];
 const {source}=compare(balls,-Math.PI/2,1.4);
 const decision=replayPocketResolution(source,shot);
 assert.equal(decision.kind,'pocket');
 const idx=source.events.findIndex(e=>e.kind==='pocket'&&e.ids[0]==='one');
 assert.ok(idx>2);
 assert.equal(replayResolutionReached(decision,source.events.slice(0,idx)),false);
 assert.equal(replayResolutionReached(decision,source.events.slice(0,idx+1)),true);
});

test('automatic replay end waits for the last decisive jaw on a confirmed reject',()=>{
 const balls=[{id:'cue',x:1.77,y:.93},{id:'one',x:1.77,y:.14}];
 const {source}=compare(balls,-Math.PI/2,3);
 assert.ok(!source.potted.includes('one'));
 const decision=replayPocketResolution(source,{...shot,intent:{ball:'one',pocket:'TM'}});
 assert.equal(decision.kind,'jaw');
 assert.equal(decision.time,source.events.filter(e=>e.kind==='jaw'&&e.ids[0]==='one').at(-1).time);
 assert.ok(source.time-decision.time>4);
 assert.equal(replayResolutionReached(decision,source.events),true);
 // A tentative (not called) goal can name the wrong ball during an early replay.
 const fallback=replayPocketResolution(source,shot,{id:'cue',pocket:'BL'});
 assert.equal(fallback.kind,'jaw');assert.equal(fallback.pocket,'TM');
 assert.equal(replayResolutionReached(fallback,source.events),true);
 assert.equal(replayPocketResolution(source,{...shot,intent:{ball:'cue',pocket:'BL'}}),null);
});

test('automatic replay end does not stop at a remote rail, tangential pass or uncalled rail',()=>{
 const pocket={id:'TM',x:1.75,y:0},near={kind:'rail',ids:['one'],time:.2,x:1.85,y:.035,before:{one:{vx:0,vy:-1}}};
 const called={...shot,intent:{ball:'one',pocket:'TM'}},world=e=>({events:[e],pockets:[pocket],termination:'rest'});
 assert.equal(replayPocketResolution(world(near),shot),null);
 assert.equal(replayPocketResolution(world({...near,x:2.1}),called),null);
 assert.equal(replayPocketResolution(world({...near,before:{one:{vx:1,vy:0}}}),called),null);
 const d=replayPocketResolution(world(near),called);
 assert.equal(d.kind,'miss');
 assert.equal(replayResolutionReached(d,[near]),true);
});

test('the first relevant impact saves actual centres and measured overlap',()=>{
 const r=.034;
 const hit={kind:'ball',time:.25,ids:['cue','one'],x:1.75,y:1,
  centers:{cue:[1.75,1.02],one:[1.75,.952]},before:{cue:{vx:0,vy:-2}}};
 assert.deepEqual(firstReplayImpact([{...hit,time:.10,ids:['two','three']},hit],'cue',r),
  {kind:'contact',time:.25,center:[1.75,1],centers:hit.centers,points:[[1.75,1.02],[1.75,.952]],target:"one",targetSpeed:null,percent:100});
 const saved=firstReplayImpact([hit],'cue',r);
 const world={time:.050,running:true,c:{radius:r},events:[],balls:[],pockets:[]};
 const camera=replayZoomCameras();
 assert.equal(camera(world,null,undefined,{shot,firstContact:saved}).contact.kind,'contact-approach');
 assert.equal(replayZoomCameras()(world,null,undefined,{shot}).contact,null);
});

test('two camera panes keep separate lanes and prioritize leaving balls and cue clear',()=>{
 const width=760,height=400,panes={contact:{width:260,height:175},pocket:{width:260,height:175}};
 const obstacles=[{x:170,y:212,r:22},{x:210,y:308,r:15},{x:565,y:90,r:25}];
 const cue={a:{x:415,y:311},b:{x:630,y:320},r:7,weight:1.55};
 const choose=positionReplayLenses(width,height,panes,[...obstacles,cue]),{contact,pocket}=choose;
 assert.ok(contact.x+panes.contact.width<pocket.x);
 for(const [role,p] of Object.entries(choose)){
  const {width:w,height:h}=panes[role];
  for(const ball of obstacles)assert.ok(Math.hypot(Math.max(p.x-ball.x,0,ball.x-p.x-w),Math.max(p.y-ball.y,0,ball.y-p.y-h))>=ball.r);
 }
 assert.ok(pocket.y+panes.pocket.height<cue.a.y-cue.r);
 assert.deepEqual(positionReplayLenses(width,height,panes,[...obstacles,cue],choose),choose);
});

test('contact magnifier keeps stationary target exact and preserves the touching pair geometry',()=>{
 const marker={center:[1.003,-.03],centers:{cue:[1.004,-.064],one:[1.002,.003]},targetSpeed:0};
 const anchor={id:'one',point:[1,0]};
 const pinned=pinnedContactFrame(marker,anchor,.0335);
 assert.deepEqual(pinned.centers.one,[1,0]);
 const between=m=>Math.hypot(m.centers.cue[0]-m.centers.one[0],m.centers.cue[1]-m.centers.one[1]);
 assert.ok(Math.abs(between(pinned)-between(marker))<1e-12);
 assert.deepEqual(marker.centers.one,[1.002,.003]);
 const moving={...marker,targetSpeed:.10};
 assert.equal(pinnedContactFrame(moving,anchor,.0335),moving);
 assert.equal(pinnedContactFrame(marker,{id:'one',point:[1.1,0]},.0335),marker);
});
