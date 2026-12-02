import test from 'node:test';import assert from 'node:assert/strict';import {sample,validate,at} from './exercises.js';
test('valid scenario',()=>assert.equal(validate(sample).id,109));test('interpolation',()=>assert.ok(Math.abs(at(sample,1.3).balls.cue[0]-(394+sample.frames[2].balls.cue[0])/2)<1e-8));test('pocket visibility after contact',()=>{assert.equal(at(sample,2.59).balls.one[2],true);assert.equal(at(sample,2.6).balls.one[2],false)});test('invalid chronology',()=>{const e=structuredClone(sample);e.frames[1].t=0;assert.throws(()=>validate(e))});test('bounds',()=>{const e=structuredClone(sample);e.frames[0].balls.cue[0]=-1;assert.throws(()=>validate(e))});
import {equipment,field,ballRadius,cornerTips,middleTips,scale,tableMarkup} from './table.js';import {matches,exerciseTags} from './exercises.js';
test('exact scale and 2:1 field',()=>{assert.equal(field.w/field.h,2);assert.ok(Math.abs(2*ballRadius/scale-equipment.ballDiameter)<1e-10)});
test('pocket throats in scale',()=>{for(const [tips,mm] of [[cornerTips,72],[middleTips,82]])assert.ok(Math.abs(Math.hypot(tips[0][0]-tips[1][0],tips[0][1]-tips[1][1])/scale-mm)<1e-10)});
test('legacy tag and search',()=>{const e=structuredClone(sample);delete e.tags;assert.deepEqual(exerciseTags(e),['клап-штос']);assert.equal(matches(e,'клапштос','клап-штос'),true);assert.equal(matches(e,'','накат'),false);assert.equal(matches(e,'109',''),true)});
test('unknown tag rejected',()=>{const e=structuredClone(sample);e.tags=['other'];assert.throws(()=>validate(e))});
test('table markup includes all balls and zone',()=>{const s=tableMarkup(['cue','one','two']);for(const id of ['cue','one','two','zone','path'])assert.ok(s.includes('id="'+id+'"'));assert.ok(!s.includes('NaN'));});
import {impactCenter,collision,quadratic,shotAt} from './motion.js';
test('cue appears for yellow then white and disappears',()=>{assert.equal(shotAt(sample,.4).ball,'cue');assert.equal(shotAt(sample,3.8).ball,'two');assert.equal(shotAt(sample,2).ball,'cue')});
test('quadratic bend and endpoints',()=>{assert.deepEqual(quadratic([0,0],[10,0],[5,4],.5),[5,2]);assert.deepEqual(quadratic([0,0],[10,0],[5,4],1),[10,0])});
test('contact is exactly one diameter between centers',()=>{for(const [a,b] of [[sample.frames[2].balls.cue,sample.frames[2].balls.one],[sample.frames[6].balls.two,sample.frames[6].balls.cue]])assert.ok(Math.abs(Math.hypot(a[0]-b[0],a[1]-b[1])-2*ballRadius)<1e-8)});
test('stun ideal tangent and mirrored cut',()=>{const r=collision([1,0],[0,0],[1,-.5]),l=collision([1,0],[0,0],[1,.5]);assert.ok(r.cue[1]>0&&l.cue[1]<0);assert.ok(Math.abs(r.cue[0]*r.object[0]+r.cue[1]*r.object[1])<1e-9)});
test('legacy scenario without shots and curves',()=>{const e=structuredClone(sample);delete e.shots;for(const f of e.frames)delete f.curves;assert.equal(validate(e).id,109);assert.equal(shotAt(e,0),null)});
test('invalid shot rejected',()=>{const e=structuredClone(sample);e.shots[0].ball='invalid';assert.throws(()=>validate(e))});
import {playbackTimeline,strokePhase,BRIDGE,NEAR,FOLLOW,FOLLOW_TIME,playerViewBox} from './motion.js';
import {playerMarkup} from './player.js';
test('one approach, pause, final backswing and contact',()=>{assert.equal(strokePhase(0).gap,BRIDGE);assert.equal(strokePhase(.28).gap,NEAR);assert.equal(strokePhase(.4).gap,NEAR);assert.equal(strokePhase(.8).gap,BRIDGE);assert.equal(strokePhase(1).gap,0)});
test('follow-through 2.5 diameters',()=>{assert.ok(Math.abs(FOLLOW/(2*ballRadius)-2.5)<1e-9);assert.ok(Math.abs(strokePhase(1,FOLLOW_TIME).gap+FOLLOW)<1e-8)});
test('playback extends preparation without changing source',()=>{const before=JSON.stringify(sample),e=playbackTimeline(sample);assert.equal(JSON.stringify(sample),before);assert.ok(Math.abs(e.shots[0].hit-e.shots[0].start-3.2)<1e-8);assert.ok(Math.abs(e.shots[1].hit-e.shots[1].start-3.2)<1e-8);assert.ok(Math.abs(e.frames[2].t-e.frames[1].t-1)<1e-8);assert.deepEqual(at(e,e.shots[0].hit).balls.cue.slice(0,2),sample.frames[0].balls.cue);assert.equal(shotAt(e,e.shots[1].start+.1).ball,'two')});
test('stick tip at impact and player anchor fixed',()=>{const e=playbackTimeline(sample),s=e.shots[0],a=shotAt(e,s.start),b=shotAt(e,s.hit),c=shotAt(e,s.hit+FOLLOW_TIME);assert.equal(a.ox,b.ox);assert.equal(a.oy,b.oy);assert.ok(Math.hypot(b.x-b.ox,b.y-b.oy)<1e-8);assert.ok(Math.abs(Math.hypot(c.x-c.ox,c.y-c.oy)-FOLLOW)<1e-8)});
test('player illustration and stable framing',()=>{assert.ok(playerMarkup().includes('id="playerGrip"'));const v=playerViewBox(sample).split(' ').map(Number);assert.equal(v.length,4);assert.ok(v.every(Number.isFinite));assert.ok(v[2]>=788&&v[3]>=448);});

import {guideAt,HOLD_TIME} from './motion.js';
test('guide changes only before each impact',()=>{const e=playbackTimeline(sample),[a,b]=e.shots;assert.deepEqual(guideAt(e,0),sample.guide);assert.deepEqual(guideAt(e,a.hit),[]);assert.deepEqual(guideAt(e,b.start-.1),[]);assert.deepEqual(guideAt(e,b.start),[sample.frames[5].balls.two,b.aim]);assert.deepEqual(guideAt(e,b.hit),[])});
test('stance stays through pocket and settle until next stroke',()=>{const e=playbackTimeline(sample),[a,b]=e.shots;const pocket=e.frames.find(f=>f.balls.one[2]===false);assert.equal(shotAt(e,pocket.t+.99).ball,'cue');assert.equal(shotAt(e,b.start-.001).ball,'cue');assert.equal(shotAt(e,b.start).ball,'two');assert.equal(shotAt(e,e.frames.at(-1).t).ball,'two');assert.ok(e.frames.at(-1).t-e.frames.at(-2).t>=HOLD_TIME-1e-8)});
test('extra hold freezes all balls and keeps source unchanged',()=>{const e=playbackTimeline(sample);const [a,b]=e.shots;assert.deepEqual(at(e,b.start-.8).balls,at(e,b.start-.2).balls);assert.equal(sample.frames.at(-1).t,6.3);assert.ok(e.frames.every((f,i)=>!i||f.t>e.frames[i-1].t))});
test('schematic player is unfilled with dashed outlines',()=>{const s=playerMarkup();assert.ok(s.includes('fill="none"'));assert.ok(s.includes('stroke-dasharray="6 4"'))});

import {cueLength,cueMarkup} from './table.js';import {stancePose} from './player.js';
test('1550 mm cue on common table scale',()=>{assert.equal(equipment.cueLength,1550);assert.ok(Math.abs(cueLength/scale-1550)<1e-9);assert.ok(cueMarkup().includes('M-1550'));assert.ok(cueMarkup().includes('id="stick"'))});
test('shoes clear the table frame for each shot',()=>{const e=playbackTimeline(sample);for(const s of e.shots){const shot=shotAt(e,s.start),p=stancePose(shot,scale);for(const [x,y] of [p.leftWorld,p.rightWorld])assert.ok(x<12-28||x>776+28||y<13-28||y>435+28);const next=stancePose(shotAt(e,s.hit),scale);assert.deepEqual(next.left,p.left);assert.deepEqual(next.right,p.right);assert.notEqual(next.gripX,p.gripX)}});

import {contactAt} from './motion.js';
test('contact diagrams are shot-specific and disappear on impact',()=>{const e=playbackTimeline(sample),[a,b]=e.shots;assert.deepEqual(contactAt(e,a.start).point,[0,.15]);assert.equal(contactAt(e,a.hit),null);assert.deepEqual(contactAt(e,b.start).point,[0,0]);assert.equal(contactAt(e,b.start).tentative,true);assert.equal(contactAt(e,b.hit),null)});
test('contact point outside the ball is rejected',()=>{const e=structuredClone(sample);e.shots[0].tipPoint=[1,1];assert.throws(()=>validate(e))});
