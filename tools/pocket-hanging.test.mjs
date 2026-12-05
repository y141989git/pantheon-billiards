import test from 'node:test';
import assert from 'node:assert/strict';
import {makeWorld,run,strikeAtSpeed} from '../physics-russian.js';
import {pocketProfileParams} from '../pocket-profiles.js';
import {equipmentPhysics} from '../equipment-profiles.js';
import {dupletBank,tripletBank,unintendedPocketPot,flukePots,hangingBalls} from '../shot-outcome.js';
import {diagnoseMiss} from '../miss-review.js';
import {replayPocketResolution,replayResolutionReached} from '../replay-zoom.js';

function roll(profile,radius,id,offset,speed,angle) {
 const c={...equipmentPhysics({ballSet:radius===.0335?'super-pro-67':'premier-68'}),...pocketProfileParams(profile),maxTime:4};
 const p=makeWorld([],c).pockets.find(q=>q.id===id);
 const x=p.x-.048*p.nx+offset*p.tx,y=p.y-.048*p.ny+offset*p.ty;
 const w=makeWorld([{id:'one',x,y}],c),b=w.balls[0];
 b.rx=b.vx=speed*(p.nx*Math.cos(angle)+p.tx*Math.sin(angle));
 b.ry=b.vy=speed*(p.ny*Math.cos(angle)+p.ty*Math.sin(angle));
 w.running=true;
 return run(w);
}

test('real jaw collisions can leave a playable ball on the supporting shelf',()=>{
 const cases=[
  ['strict',.0335,'TL',-.020,.40,.40],
  ['strict',.034,'TM',-.025,.16,.40],
  ['normal',.0335,'TM',-.023,.18,.30],
  ['normal',.034,'TL',-.023,.16,.50],
  ['worn',.0335,'TL',-.025,.18,.40],
  ['worn',.034,'TM',-.025,.20,.20],
 ];
 for (const [profile,radius,pocket,...motion] of cases) {
  const w=roll(profile,radius,pocket,...motion),b=w.balls[0];
  assert.equal(w.termination,'rest');
  assert.equal(b.potted,false);
  assert.ok(w.events.filter(e=>e.kind==='jaw'&&e.pocket===pocket).length>=2);
  assert.deepEqual(w.potted,[]);
  assert.deepEqual(hangingBalls(w).map(q=>[q.id,q.pocket,q.x,q.y]),[['one',pocket,b.x,b.y]]);
  assert.deepEqual(flukePots(w.events,{reality:'realistic',intent:{nominal:[]}}),[]);
  const review=diagnoseMiss(w,{reality:'realistic',striker:'one',intent:{ball:'one',pocket}});
  assert.match(review.reason,/остался в створе лузы/);
  assert.deepEqual(review.center,[b.x,b.y]);
  const exact={reality:'exact',striker:'one',intent:{ball:'one',pocket}};
  const detail=diagnoseMiss(w,exact);
  assert.equal(detail.kind,'hang');
  const resolution=replayPocketResolution(w,exact,detail);
  assert.equal(resolution.kind,'hang');
  assert.deepEqual(resolution.settled,[b.x,b.y]);
  assert.ok(replayResolutionReached(resolution,w.events));


  // A new shot uses the final unpotted coordinates, as the UI does.
  const p=w.pockets.find(q=>q.id===pocket);
  const nx=(p.x-b.x)*p.tx+(p.y-b.y)*p.ty;
  const cueX=b.x-.20*p.nx+nx*p.tx,cueY=b.y-.20*p.ny+nx*p.ty;
  const next=makeWorld([{id:'cue',x:cueX,y:cueY},b],w.c);
  strikeAtSpeed(next,'cue',Math.atan2(b.y-cueY,b.x-cueX),.7);
  run(next);
  assert.ok(next.events.some(e=>e.kind==='ball'&&e.ids.includes('one')&&e.ids.includes('cue')));
  assert.deepEqual(next.potted,['one']);
  assert.deepEqual(hangingBalls(next),[]);
 }
});

test('a clean pot, a lip rejection and a non-jaw rest stay distinct from hanging',()=>{
 const centered=roll('normal',.0335,'TM',0,.5,0);
 assert.deepEqual(centered.potted,['one']);
 assert.ok(!centered.events.some(e=>e.kind==='jaw'));
 assert.deepEqual(hangingBalls(centered),[]);
 const rejected=roll('normal',.0335,'TM',.022,.5,0);
 assert.equal(rejected.termination,'rest');
 assert.deepEqual(rejected.potted,[]);
 assert.ok(rejected.events.some(e=>e.kind==='jaw'));
 assert.ok(rejected.balls[0].y>0);
 assert.deepEqual(hangingBalls(rejected),[]);
 const near=roll('normal',.0335,'TM',0,.134,0);
 assert.deepEqual(near.potted,[]);
 assert.ok(!near.events.some(e=>e.kind==='jaw'));
 assert.deepEqual(hangingBalls(near),[]);
 const aim={reality:'exact',striker:'one',intent:{ball:'one',pocket:'TM'}};
 const why=diagnoseMiss(near,aim);
 assert.equal(why?.kind,'near');
 assert.equal(replayPocketResolution(near,aim,why).kind,'near');

 const limit=roll('strict',.0335,'TL',-.020,.40,.40);
 limit.termination='time-limit';
 assert.deepEqual(hangingBalls(limit),[]);
});

test('duplet requires one cushion on the potted object after its last ball contact',()=>{
 const hit={kind:'ball',ids:['cue','one']},rail={kind:'rail',ids:['one']},jaw={kind:'jaw',ids:['one']};
 const pot={kind:'pocket',ids:['one'],pocket:'TM'};
 assert.equal(dupletBank([hit,rail,jaw,pot],pot,'cue'),rail);
 for(const events of [[hit,jaw,pot],[hit,pot],[hit,rail,rail,pot],[hit,rail,hit,pot],[rail,pot],[hit,{kind:'rail',ids:['two']},pot]])
  assert.equal(dupletBank(events,pot,'cue'),null);
 assert.equal(dupletBank([hit,rail,pot],pot,'one'),null);
});

test('triplet requires exactly two cushions after the last contact, never a scratch',()=>{
 const hit={kind:'ball',ids:['cue','one']},rail={kind:'rail',ids:['one']},other={kind:'rail',ids:['one']},jaw={kind:'jaw',ids:['one']},pot={kind:'pocket',ids:['one'],pocket:'BL'};
 assert.equal(tripletBank([hit,rail,other,jaw,pot],pot,'cue'),other);
 for(const events of [[rail,other,pot],[hit,rail,jaw,pot],[hit,rail,other,rail,pot],[hit,rail,hit,other,pot]])assert.equal(tripletBank(events,pot,'cue'),null);
 const c={kind:'rail',ids:['cue']},self={kind:'pocket',ids:['cue'],pocket:'BL'};
 assert.equal(tripletBank([hit,c,c,self],self,'cue'),c);
 assert.equal(tripletBank([c,c,self],self,'cue'),null);
});

test('fluke phrase refers to the unintended pocket, not a different ball in the called pocket',()=>{
 const pot={kind:'pocket',ids:['two'],pocket:'BL'};
 assert.equal(unintendedPocketPot(pot,{goalPocket:'TM'}),true);
 assert.equal(unintendedPocketPot(pot,{intent:{ball:'one',pocket:'BL'}}),false);
 assert.equal(unintendedPocketPot(pot,{pocketVariant:{id:'TR'},intent:{nominal:[{pocket:'BL'}]}}),true);
 assert.equal(unintendedPocketPot(pot,{intent:{nominal:[{pocket:'BL'},{pocket:'BR'}]}}),false);
 assert.equal(unintendedPocketPot(pot,{}),false);
});
