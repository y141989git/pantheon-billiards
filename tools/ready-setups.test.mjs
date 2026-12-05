import {existsSync,readFileSync} from 'node:fs';
import vm from 'node:vm';
import test from 'node:test';
import assert from 'node:assert/strict';
import {readyCards,planReadyInsertion} from '../ready-setups.js';
import {READY_VARIANTS,planReadyVariant,variantScene,verifyReadyVariant} from '../ready-variants.js';
import {variantSeeds} from '../ready-variant-seeds.js';
import {normalizePracticeHistory,rememberPracticePosition} from '../practice-layout.js';
import {equipmentPhysics} from '../equipment-profiles.js';
import {POCKET_PROFILE_ORDER,pocketProfileParams} from '../pocket-profiles.js';
import {makePocketDrop,pocketDropFrame} from '../pocket-drop.js';
import {field,scale,pocketVisualGeometry} from '../table.js';
import {firstAimContact,makeWorld,MODEL,run,strike} from '../physics-russian.js';
import {keys} from '../exercises.js';

const defaults=ballSet=>({...MODEL,...equipmentPhysics({ballSet}),railCueAssist:true,squirtDegrees:0,cueElevation:0,swerveElevation:3.2});
test('ready cards keep table geometry and distinct IDs for 67/68 mm',()=>{
 for(const ballSet of ['super-pro-67','premier-68']){
  const c=defaults(ballSet);
  for(const d of readyCards.slice(1).filter(d=>d.variant!=='checked')){
   const current=Object.freeze([{id:'cue',x:.8,y:.9},{id:'one',x:2.7,y:1.55}].map(Object.freeze));
   const added=planReadyInsertion(d.id,c,current,keys).added;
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
 assert.deepEqual(planReadyInsertion('scatter',c,keys.map(id=>({id,x:1,y:1})),keys),{error:'shelf'});
});
test('authored pair recipes pot the intended ball in both equipment sets; half-ball and stop-shot preserve distinct behaviours',()=>{
 for(const ballSet of ['super-pro-67','premier-68']){
  const c=defaults(ballSet);
  for(const d of readyCards.filter(x=>x.variant!=='checked'&&!['exercises','scatter'].includes(x.id))){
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

test('iron drill contrasts hard rear-rim contact with a soft drop along exactly the same line',()=>{
 const coords=b=>[field.x+b.x*scale*1000,field.y+b.y*scale*1000];
 for(const ballSet of ['super-pro-67','premier-68'])for(const profile of POCKET_PROFILE_ORDER){
  const c={...defaults(ballSet),...pocketProfileParams(profile)};
  const s=planReadyInsertion('iron-finish',c,[],keys);
  const {heading,vertical,side,power}=s.preset;
  assert.equal(power,4.5);assert.equal(side,0);assert.equal(s.pocket,'TR');
  let priorDepth;
  for(const force of [1,power]){
   const w=makeWorld(s.added,c);
   strike(w,'cue',heading,force,vertical,side);run(w);
   const p=w.pockets.find(p=>p.id===s.pocket),pot=w.events.filter(e=>e.kind==='pocket');
   assert.equal(pot.length,1);const [event]=pot;
   assert.deepEqual(event.ids,['one']);assert.equal(event.pocket,p.id);
   assert.equal(event.iron,force===power);
   assert.ok(!w.events.some(e=>e.kind==='jaw'&&e.ids.includes('one')));
   const d=makePocketDrop(event,p,coords,.25,0,c.radius,pocketVisualGeometry(p.id,c));
   if(force!==power){priorDepth=event.captureDepth;assert.equal(d.hold,0);continue;}
   assert.ok(event.captureDepth>priorDepth);
   assert.ok(Math.abs(event.backWallDepth-(p.depth-c.radius))<1e-10);
   assert.ok(d.travel>0);
   const approach=pocketDropFrame(d,d.travel/2),rim=pocketDropFrame(d,d.travel);
   const falling=pocketDropFrame(d,d.travel+d.hold+d.fall/2);
   assert.ok(approach.phase==='approach'&&approach.scale===1&&approach.opacity===1&&!approach.clip);
   assert.ok(rim.phase==='iron'&&rim.scale===1&&rim.opacity===1&&!rim.clip);
   assert.deepEqual(rim.point,d.wall);
   assert.ok(falling.phase==='sink'&&falling.scale<1&&falling.opacity<1&&!falling.clip);
  }
 }
});

test('every rotating recipe is proven with both ball sets under the standard cue setting',()=>{
 for(const ballSet of ['super-pro-67','premier-68']){
  const c={...defaults(ballSet),squirtDegrees:1.8};
  for(const id of Object.keys(READY_VARIANTS)){
   assert.ok(variantSeeds[id].length>=3,id);
   for(const [index,seed] of variantSeeds[id].entries()){
    assert.ok(verifyReadyVariant(id,variantScene(id,seed,c),c),ballSet+' '+id+' recipe '+index);
   }
   const first=planReadyVariant(id,c,[],keys);
   const second=planReadyVariant(id,c,[],keys,first.selection);
   assert.ok(first.added&&second.added,id);
   assert.notEqual(first.selection.index,second.selection.index,id);
   assert.notDeepEqual(first.added,second.added,id);
  }
 }
});
test('a verified variant allocates from the shelf and never hits old balls en route to its classified pot',()=>{
 const c={...defaults('super-pro-67'),squirtDegrees:1.8};
 for(const id of Object.keys(READY_VARIANTS)){
  const first=planReadyVariant(id,c,[],keys),start=first.added[0];
  const old=Object.freeze([{id:'cue',x:start.x,y:start.y},{id:'one',x:.42,y:1.30}].map(Object.freeze));
  const result=planReadyVariant(id,c,old,keys,first.selection);
  assert.ok(result.added,id);
  assert.deepEqual(result.added.map(b=>b.id),['two','ball3']);
  assert.ok(verifyReadyVariant(id,result,c,[...old,...result.added],'two','ball3'),id);
 }
 const all=keys.slice(0,-1).map((id,i)=>({id,x:.12+.14*i,y:.32}));
 assert.deepEqual(planReadyVariant('any-object',c,all,keys),{error:'shelf'});
});

test('any-own and any-object generate a diverse, nonrepeating sequence across reloads',()=>{
 let seed=4912;
 const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
 for(const [id,ballSet] of [['any-object','premier-68'],['any-self','super-pro-67']]){
  const c={...defaults(ballSet),squirtDegrees:1.8};let history=[],previous=null;
  const scenes=[];
  for(let i=0;i<16;i++){
   const s=planReadyVariant(id,c,[],keys,previous,history,rand);
   assert.ok(s.verified,id+' '+i+' '+s.error);
   assert.ok(!history.some(h=>h.signature===s.signature),id+' reused '+s.signature);
   for(const earlier of scenes){
    const d=s.balls.map((b,j)=>Math.hypot(b.x-earlier.balls[j].x,b.y-earlier.balls[j].y));
    assert.ok(d[0]>=.094||d[1]>=.074,'a few millimetres do not make a new drill');
   }
   assert.equal(s.preset.side,0);
   if(id==='any-self')assert.ok(Math.abs(s.preset.vertical-.0125/c.radius)<1e-10);
   else if(s.preset.vertical!==0){
    assert.ok(Math.abs(s.preset.vertical+.0125/c.radius)<1e-10);
    assert.equal(s.preset.power,2.5);
   }
   assert.ok(verifyReadyVariant(id,s,c));
   scenes.push(s);history=rememberPracticePosition(history,s);previous=s.selection;
   if(i===7){history=normalizePracticeHistory(JSON.parse(JSON.stringify(history)));previous=null;}
  }
  assert.equal(new Set(scenes.map(s=>s.pocket)).size,6,id);
  const lengths=scenes.map(({balls:[a,b]})=>Math.hypot(a.x-b.x,a.y-b.y));
  assert.ok(Math.max(...lengths)-Math.min(...lengths)>.65,id+' distance variation');
 }
});

test('generated foreign practice verifies the current full tip below at 2.5 when available',()=>{
 const c={...defaults('super-pro-67'),squirtDegrees:1.8,cueTipDiameter:.01265};
 let seed=4912;const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
 const plan=planReadyVariant('any-object',c,[],keys,null,[],random);
 assert.ok(plan.verified);
 assert.equal(plan.preset.power,2.5);
 assert.equal(plan.preset.side,0);
 assert.equal(plan.preset.vertical,-.01265/c.radius);
 assert.ok(verifyReadyVariant('any-object',plan,c));
});
test('service worker parses and includes the versioned rotating catalog and its worker',()=>{
 const script=readFileSync(new URL('../sw.js',import.meta.url),'utf8');
 const listened=[];
 const files=vm.runInNewContext(script+'\n;FILES',{self:{addEventListener:name=>listened.push(name)}});
 for(const name of ['install','activate','fetch'])assert.ok(listened.includes(name));
 assert.equal(new Set(files).size,files.length);
 for(const name of ['ready-variants.js','ready-variant-seeds.js','practice-worker.js','ready-setups.js']){
  const asset=files.find(x=>x.startsWith('./'+name+'?v='));
  assert.ok(asset,name);
  assert.ok(existsSync(new URL('../'+asset.split('?')[0],import.meta.url)),name);
 }
});

test('any table position varies ball counts and keeps every placed ball away from existing obstacles',()=>{
 let seed=814;
 const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
 for(const ballSet of ['super-pro-67','premier-68']){
  const c=defaults(ballSet),initial=Object.freeze([{id:'cue',x:1,y:.8},{id:'one',x:2,y:.8}].map(Object.freeze));
  let lastCount=null;const counts=new Set(),positions=new Set();
  for(let i=0;i<30;i++){
   const s=planReadyInsertion('scatter',c,initial,keys,{random,lastCount});
   assert.ok(s.added&&!s.preset);
   assert.ok(s.added.length>=2&&s.added.length<=keys.length-initial.length);
   assert.notEqual(s.added.length,lastCount);
   lastCount=s.added.length;counts.add(lastCount);
   const pos=JSON.stringify(s.added);
   assert.ok(!positions.has(pos));positions.add(pos);
   for(const p of s.added)for(const q of [...initial,...s.added])if(q!==p)
    assert.ok(Math.hypot(p.x-q.x,p.y-q.y)>=2*c.radius);
  }
  assert.ok(counts.size>=7);
  const almostFull=keys.slice(0,-1).map((id,i)=>({id,x:.12+.14*i,y:.32}));
  assert.equal(planReadyInsertion('scatter',c,almostFull,keys,{random}).added.length,1);
 }
});
