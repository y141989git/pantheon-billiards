import test from 'node:test';
import assert from 'node:assert/strict';
import {readyCards,planReadyInsertion} from '../ready-setups.js';
import {equipmentPhysics} from '../equipment-profiles.js';
import {firstAimContact,makeWorld,MODEL,run,strike} from '../physics-russian.js';
import {keys} from '../exercises.js';

const defaults=ballSet=>({...MODEL,...equipmentPhysics({ballSet}),railCueAssist:true,squirtDegrees:0,cueElevation:0,swerveElevation:3.2});
test('ready cards keep table geometry and distinct IDs for 67/68 mm',()=>{
 for(const ballSet of ['super-pro-67','premier-68']){
  const c=defaults(ballSet);
  for(const d of readyCards.slice(1)){
   const current=Object.freeze([{id:'cue',x:.8,y:.9},{id:'one',x:2.7,y:1.55}].map(Object.freeze));
   const added=planReadyInsertion(d.id,c,current,keys,()=>.999).added;
   assert.ok(added,d.id);assert.equal(new Set([...current,...added].map(b=>b.id)).size,2+added.length);
   for(const p of added){
    assert.ok(p.x>=c.radius&&p.x<=c.width-c.radius&&p.y>=c.radius&&p.y<=c.height-c.radius,d.id);
    for(const q of [...current,...added].filter(q=>q!==p))assert.ok(Math.hypot(p.x-q.x,p.y-q.y)>2*c.radius,d.id);
   }
  }
 }
});
test('occupied preset chooses a geometric reflection; no legal alternatives or insufficient balls refuses atomically',()=>{
 const c=defaults('super-pro-67');
 const first=planReadyInsertion('half-top',c,[],keys);
 const blocked=first.added.map(b=>({...b}));
 const next=planReadyInsertion('half-top',c,blocked,keys);
 assert.ok(next.alternate);
 assert.ok(next.added[0].x!==first.added[0].x||next.added[0].y!==first.added[0].y);
 const nowhere=[0,1,2,3].map((n)=>{
  const {x,y}=first.added[0];return {id:keys[n],x:n%2?c.width-x:x,y:n>1?c.height-y:y};
 });
 assert.deepEqual(planReadyInsertion('half-top',c,nowhere,keys),{error:'space'});
 assert.deepEqual(planReadyInsertion('scatter',c,keys.slice(0,11).map(id=>({id,x:1,y:1})),keys),{error:'shelf'});
});
test('authored pair recipes pot the intended ball in both equipment sets; half-ball and stop-shot preserve distinct behaviours',()=>{
 for(const ballSet of ['super-pro-67','premier-68']){
  const c=defaults(ballSet);
  for(const d of readyCards.filter(x=>!['exercises','scatter'].includes(x.id))){
   const s=planReadyInsertion(d.id,c,[],keys,()=>.999);
   const p=s.preset;
   const hit=firstAimContact(Object.fromEntries(s.added.map(b=>[b.id,[b.x,b.y]])),'cue',p.heading,c.radius);
   assert.equal(hit.id,'one',d.id);
   if(d.id.startsWith('half'))assert.ok(Math.abs(hit.overlap-.5)<.00001,d.id);
   const w=makeWorld(s.added,{...c,maxTime:5,recordTrails:false});
   strike(w,'cue',p.heading,p.power,p.vertical,p.side);run(w);
   const expected=s.kind==='self'?'cue':'one';
   assert.ok(w.events.some(e=>e.kind==='pocket'&&e.pocket===s.pocket&&e.ids.includes(expected)),ballSet+' '+d.id);
   if(d.id.startsWith('stop')){
    const [x,y]=w.events.find(e=>e.kind==='ball').centers.cue;
    assert.ok(Math.hypot(w.balls[0].x-x,w.balls[0].y-y)<.005,d.id);
   }
  }
 }
});
