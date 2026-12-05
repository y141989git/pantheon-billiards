import test from 'node:test';
import assert from 'node:assert/strict';
import {POCKET_ASSIST_SPAN,easePocketHeading,guidedPocketHeading,relevantPocketPots} from '../pocket-aim-assist.js';

test('pocket detent progresses continuously, slows near the centre, and makes no snap outside it',()=>{
 const span=POCKET_ASSIST_SPAN;
 let old=-Infinity;
 for(let i=-25;i<=25;i++){
  const input=i*span/20,output=easePocketHeading(input,0);
  assert.ok(output>old);old=output;
  if(Math.abs(input)>=span||input===0)assert.ok(Math.abs(output-input)<1e-12);
  else assert.ok(Math.abs(output)<Math.abs(input));
 }
 const center=Math.PI-.001;
 const wrapped=easePocketHeading(-Math.PI+.001,center);
 const delta=Math.atan2(Math.sin(wrapped-center),Math.cos(wrapped-center));
 assert.ok(delta>0&&delta<.002,'wrap across ±π still eases around same center');
});

test('one verified anchor per pocket per gesture, with ordinary aim after leaving and after invalidating the setup',()=>{
 const g={},p={key:'setup',heading:0,pocket:'TM'};
 assert.equal(guidedPocketHeading(0,g,null,'setup'),0);
 assert.equal(guidedPocketHeading(0,g,p,'setup'),0);
 const moved=guidedPocketHeading(.006,g,{...p,heading:.004},'setup');
 assert.equal(moved,easePocketHeading(.006,0));
 assert.ok(Math.abs(guidedPocketHeading(.025,g,p,'setup')-.025)<1e-12);
 assert.ok(Math.abs(guidedPocketHeading(.004,g,p,'other')-.004)<1e-12);
 const second={...p,heading:.22,pocket:'TR'};
 assert.equal(guidedPocketHeading(.22,g,second,'setup'),.22);
 assert.equal(g.anchor.pocket,'TR');
});

test('only the cue and measured first object are tinted; secondary pot and guessed target cannot attract aim',()=>{
 const pots=[{id:'three',pocket:'BL'},{id:'one',pocket:'BM'},{id:'cue',pocket:'TM'}];
 assert.deepEqual([...relevantPocketPots(pots,'cue','one').keys()],['one','cue']);
 assert.deepEqual([...relevantPocketPots(pots,'cue',null).keys()],['cue']);
 assert.equal(relevantPocketPots(undefined,'cue','one').size,0);
});

test('close verified pocket gives a stronger smooth detent, and a fresh miss releases it',async()=>{
 const {POCKET_ASSIST_NEAR_SPAN}=await import('../pocket-aim-assist.js');
 const p={key:'s',heading:0,pocket:'BM'},g={};
 const far=guidedPocketHeading(.004,{},p,'s');
 const near=guidedPocketHeading(.004,g,{...p,near:true},'s');
 assert.ok(near>0&&near<far);
 const over=POCKET_ASSIST_NEAR_SPAN+.002;
 assert.ok(Math.abs(guidedPocketHeading(over,g,{...p,near:true,heading:.007},'s')-over)<1e-12);
 const miss=guidedPocketHeading(.003,g,{...p,pocket:null},'s');
 assert.ok(Math.abs(miss-.003)<1e-12);
 assert.equal(g.anchor,null);
 const eps=1e-6,L=POCKET_ASSIST_NEAR_SPAN;
 const delta=guidedPocketHeading(L-eps,{}, {...p,near:true},'s');
 assert.ok(Math.abs(delta-(L-eps))<1e-8);
});

import {pocketEntryPredictions} from '../pocket-entry.js';
import {MODEL,makeWorld,run,strike} from '../physics-russian.js';
import {equipmentPhysics} from '../equipment-profiles.js';
import {pocketProfileParams} from '../pocket-profiles.js';
import {cueStopZone} from '../stop-zone.js';

// Approximate positions from the reported thin cut, not claimed match
// measurements. Only heading varies among the four physical forecasts.
const layout=[{id:'cue',x:1.0202903946388682,y:.37109375},{id:'one',x:1.4542069992553983,y:.6015625}];
const seeded=Math.atan2(62.5,161),params={...MODEL,...equipmentPhysics(),...pocketProfileParams('normal'),railCueAssist:true,squirtDegrees:1.8};
test('nominal thin cut reports the actual near or far lip, no mark on clean or miss',()=>{
 const results=[.23,.21,.25,0].map(deg=>{
  const angle=seeded+deg*Math.PI/180;
  const w=makeWorld(layout,params);
  strike(w,'cue',angle,2.21);run(w);
  const hits=pocketEntryPredictions(w.events,{pockets:w.pockets,balls:w.balls,layout});
  const viaPreview=cueStopZone(layout,'cue',angle,2.21,0,0,params,false,'one');
  assert.deepEqual(viaPreview.pockets,hits);
  const hit=hits.find(x=>x.id==='one'&&x.pocket==='BM');
  if(hit?.jawContact){
   const last=w.events.findLast(e=>e.kind==='jaw'&&e.pocket==='BM'&&e.ids.includes('one'));
   const r=w.balls.find(b=>b.id==='one').radius-(last.compression??0)+1e-8;
   assert.ok(Math.hypot(hit.jawContact.point[0]+last.nx*r-last.x,hit.jawContact.point[1]+last.ny*r-last.y)<1e-8);
  }
  return hit;
 });
 assert.equal(results[0].jawContact.relation,'near');assert.equal(results[0].jawContact.side,'right');
 assert.equal(results[1].jawContact.relation,'far');assert.equal(results[1].jawContact.side,'left');
 assert.equal(results[2].entry,'clean');assert.equal(results[2].jawContact,undefined);
 assert.equal(results[3],undefined);
});

test('inside wall, any later ball/rail contact and a miss cannot become an exterior lip hint',()=>{
 const w=makeWorld(layout,params),p=w.pockets.find(p=>p.id==='BM'),r=w.balls[1].radius;
 const dot=(d,t)=>[p.x+p.nx*d+p.tx*t,p.y+p.ny*d+p.ty*t];
 const event=(point,surface)=>({kind:'jaw',pocket:p.id,ids:['one'],surface,contactPoint:point,nx:1,ny:0});
 const inside=event(dot(.020,p.m),'inside-right'),legacyInside=event(dot(.020,p.m));
 const lip=event(dot(.001,p.m),'jaw-right');
 const pot={kind:'pocket',pocket:p.id,ids:['one']},rail={kind:'rail',ids:['one']};
 const geom={layout,pockets:w.pockets,balls:w.balls};
 for(const events of [[inside,pot],[legacyInside,pot],[lip,rail,pot],[lip,{kind:'ball',ids:['cue','one']},pot]]){
  assert.equal(pocketEntryPredictions(events,geom)[0]?.jawContact,undefined);
 }
 assert.equal(pocketEntryPredictions([lip],geom).length,0);
 assert.equal(pocketEntryPredictions([lip,inside,pot],geom)[0].jawContact.side,'right');
 assert.ok(r>.03);
});

import {pocketMouthBrake,brakeKeyboardPocketStep,pocketEntryLabel} from '../pocket-aim-assist.js';

test('keyboard slows throughout the throat and releases without freezing, both directions',()=>{
 const middle={x:1.75,y:0,nx:0,ny:-1,tx:1,ty:0,m:.041};
 const origin=[1.75,.8];
 const factor=a=>pocketMouthBrake(origin,[Math.sin(a),-Math.cos(a)],[middle],.0335);
 assert(factor(0)<.2&&factor(.026)>factor(0)&&factor(.15)===1);
 assert.equal(factor(-.026),factor(.026));
 assert.equal(pocketMouthBrake(origin,[0,1],[middle],.0335),1);
 for(const sign of [-1,1]){
  const tap=brakeKeyboardPocketStep(0,.01*sign,factor);
  assert(Math.abs(tap)<.002&&Math.sign(tap)===sign);
  let a=-.07*sign;
  for(let i=0;i<130;i++){
   const next=brakeKeyboardPocketStep(a,a+.006*sign,factor);
   assert((next-a)*sign>0);
   a=next;
  }
  assert(a*sign>.07,'hold must pass both sides of the throat');
 }
 const coarse=brakeKeyboardPocketStep(-.055,.055,factor);
 assert(coarse<.015&&coarse>-.055,'a single larger tap cannot jump across the throat');
});

test('pocket entry labels use actual lip contact, not a hint from a path',()=>{
 assert.equal(pocketEntryLabel({entry:'jaw',jawContact:{relation:'near'}}),'Через ближнюю губку');
 assert.equal(pocketEntryLabel({entry:'jaw',jawContact:{relation:'far'},iron:true}),'Через дальнюю губку');
 assert.equal(pocketEntryLabel({entry:'clean',iron:true}),'Под железо, без губок');
 assert.equal(pocketEntryLabel({entry:'clean'}),'Чистый вход');
 assert.equal(pocketEntryLabel(null),'');
});
