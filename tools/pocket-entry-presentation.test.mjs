import test from 'node:test';
import assert from 'node:assert/strict';
import {makePocketDrop,pocketDropFrame} from '../pocket-drop.js';
import {MODEL,POCKET_INTERIORS_EXPERIMENTAL,makeWorld,pocketGeometry,strike,run} from '../physics-russian.js';
import {field,scale,pocketVisualGeometry} from '../table.js';
import {pocketOverflightLabel,pocketEventAudio} from '../pocket-entry-presentation.js';

test('clean entrance reports its physically travelled path, not a fictional wall hit',()=>{
 const pot={kind:'pocket',overflight:{distanceM:.041,contacts:[],hadJawContact:false}};
 assert.equal(pocketOverflightLabel(pot),'Чистый вход · пролёт 4,1 см');
 assert.deepEqual([{kind:'pocket-entry'},pot].map(pocketEventAudio),[null,'pocket']);
 assert.equal(pocketOverflightLabel({kind:'pocket'}),'');
});

test('mouth jaw, internal wall and drop have separate events, without a duplicated rear impact',()=>{
 const jaw={kind:'jaw',surface:'jaw-right'},wall={kind:'pocket-wall',surface:'back'};
 const afterJaw={kind:'pocket',overflight:{distanceM:.021,hadJawContact:true,contacts:[jaw]}};
 const deep={kind:'pocket',iron:true,overflight:{distanceM:.08,hadJawContact:true,contacts:[jaw,wall]}};
 assert.equal(pocketOverflightLabel(afterJaw),'После губки · пролёт 2,1 см');
 assert.equal(pocketOverflightLabel(deep),'Под железо · пролёт 8 см');
 assert.deepEqual([jaw,wall,deep].map(e=>pocketEventAudio(e)??e.kind),['jaw','iron','pocket']);
 assert.equal(pocketEventAudio({kind:'pocket',iron:true}),'iron');
});

test('recorded rear collision without a painted rim has no visual extension',()=>{
 const p={id:'TR',x:3.5,y:0,nx:1,ny:0,tx:0,ty:1,depth:.087};
 const impact={kind:'pocket-wall',surface:'back'};
 const capture={kind:'pocket',iron:true,x:3.553,y:0,entrySpeed:2,overflight:{contacts:[impact]}};
 const drop=makePocketDrop(capture,p,b=>[b.x*200,b.y*200],.25,100,.034);
 assert.equal(drop.travel,0);
 assert.deepEqual(drop.from,drop.wall);
 assert.ok(drop.settle[0]<drop.wall[0]);
 assert.equal(pocketEventAudio(capture,true),'pocket');
});

test('recorded under-iron pot meets the drawn rim on all six pockets and recoils before shrinking',()=>{
 const c={...MODEL,pocketInterior:POCKET_INTERIORS_EXPERIMENTAL},units=1000*scale;
 const coords=b=>[field.x+b.x*units,field.y+b.y*units];
 for(const p of pocketGeometry(c)){
  const w=makeWorld([{id:'cue',x:p.x-p.nx*.30,y:p.y-p.ny*.30}],c);
  strike(w,'cue',Math.atan2(p.ny,p.nx),4);run(w);
  const event=w.events.find(e=>e.kind==='pocket'),walls=w.events.filter(e=>e.kind==='pocket-wall'&&e.surface==='back');
  assert.equal(event.pocket,p.id);assert.equal(event.iron,true);assert.equal(walls.length,1);
  const drop=makePocketDrop(event,p,coords,.25,0,c.radius,pocketVisualGeometry(p.id,c));
  assert.ok(drop.travel>0,p.id);
  assert.ok(Math.abs(Math.hypot(drop.wall[0]-drop.wallContact[0],drop.wall[1]-drop.wallContact[1])-(c.radius*units-.35))<.08,p.id);
  const atWall=pocketDropFrame(drop,drop.travel),recoil=pocketDropFrame(drop,drop.travel+drop.hold*.95);
  const fall=pocketDropFrame(drop,drop.travel+drop.hold+drop.fall*.5);
  assert.equal(atWall.phase,'iron');assert.equal(atWall.scale,1);assert.deepEqual(atWall.point,drop.wall);
  assert.equal(recoil.scale,1);assert.ok(Math.hypot(recoil.point[0]-drop.wall[0],recoil.point[1]-drop.wall[1])/units>=.0019);
  assert.ok(Math.hypot(recoil.point[0]-drop.wall[0],recoil.point[1]-drop.wall[1])/units<=.0032);
  assert.equal(fall.phase,'sink');assert.ok(fall.scale<1);assert.deepEqual(fall.point,drop.settle);
 }
});

test('quiet two-jaw pot shows a readable fall after the original contacts',()=>{
 const c={...MODEL};
 const w=makeWorld([{id:'cue',x:1.76,y:.24},{id:'one',x:1.76,y:.14}],c);
 strike(w,'cue',-Math.PI/2,.8,0,0);run(w);
 const events=w.events.filter(e=>e.ids.includes('one'));
 const pot=events.find(e=>e.kind==='pocket'),jaws=events.filter(e=>e.kind==='jaw');
 assert.equal(jaws.length,2);
 assert.ok(jaws[0].nx*jaws[1].nx<0&&jaws[1].time<pot.time);
 assert.equal(pot.pocket,'TM');assert.equal(pot.iron,false);
 assert.ok(pot.entrySpeed<.6);
 const p=pocketGeometry(c).find(p=>p.id===pot.pocket);
 const coords=b=>[b.x*200,b.y*200],drop=makePocketDrop(pot,p,coords,.5,0,c.radius);
 const frames=[.25,.5,.75,.9].map(t=>pocketDropFrame(drop,drop.travel+drop.fall*t));
 assert.ok(frames.every(f=>f.phase==='sink'&&!f.clip));
 assert.ok(frames[0].scale>.9&&frames[0].opacity>.89);
 assert.ok(frames[1].depthM>.025&&frames[1].opacity>=.49);
 assert.ok(frames[2].depthM>frames[1].depthM*2&&frames[3].depthM>frames[2].depthM);
 assert.equal(pocketDropFrame(drop,drop.duration),null);
 assert.deepEqual(events.filter(e=>e.kind==='pocket').map(e=>e.pocket),['TM']);
});
