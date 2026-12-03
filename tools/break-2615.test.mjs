import test from 'node:test';
import assert from 'node:assert/strict';
import {MATCH_BREAK,matchBreakSetup,strikeExecution,matchBreakMotion} from '../break-2615.js';
import {lowerRightBreakSetup,probeLowerRightBreak} from '../break-2615.js';
import {pocketProfileParams,DEFAULT_POCKET_PROFILE} from '../pocket-profiles.js';
import {equipmentPhysics} from '../equipment-profiles.js';
import {keys} from '../exercises.js';
import {makeWorld,step} from '../physics-russian.js';
import {preparedStrokePlan,preparedStrokeAt} from '../cue-stroke.js';

test('match break meets the upper base ball first and takes top then left cushion with the proposed tip point',()=>{
 const c={...equipmentPhysics(),squirtDegrees:1.8,swerveElevation:3.2,railCueAssist:true,recordSpeed:true};
 const {balls,target,preset}=matchBreakSetup(keys,c);
 assert.equal(balls.length,16);assert.equal(target,'ball15');
 assert.ok(Math.abs(preset.side/preset.vertical-1/Math.sqrt(3))<1e-6);
 const w=makeWorld(balls,c);
 const speed=strikeExecution(w,'cue',{...preset,angle:preset.heading,recordedSpeed:MATCH_BREAK.launchSpeed});
 assert.equal(speed,MATCH_BREAK.launchSpeed);
 while(w.running&&w.time<1.2)step(w);
 const e=w.events.filter(x=>x.ids.includes('cue'));
 assert.deepEqual(e[0].ids,['cue',target]);assert.equal(e[0].kind,'ball');
 assert.ok(e[0].time>.37&&e[0].time<.48);
 const pre=Math.hypot(e[0].before.cue.vx,e[0].before.cue.vy);
 const after=Math.hypot(e[0].after.cue.vx,e[0].after.cue.vy);
 assert.ok(pre>=4.6&&pre<=4.8);assert.ok(after>=1.9&&after<=2.2);
 assert.equal(e[1].kind,'rail');assert.ok(e[1].y<.04);
 assert.equal(e[2].kind,'rail');assert.ok(e[2].x<.04);
});
test('recorded break motion lengthens the draw without overshooting the support',()=>{
 const p=matchBreakMotion(preparedStrokePlan(4.5,5.05,5,200),330);
 assert.equal(p.travel,325);assert.equal(p.backMs,650);
 assert.equal(preparedStrokeAt(p,p.warmupMs+p.backMs+p.holdMs/2),325);
 assert.equal(preparedStrokeAt(p,p.contactMs),0);
});

test('strong training break rotates the whole rack and pots the cue cleanly in the lower right',()=>{
 const c={...equipmentPhysics(),...pocketProfileParams(DEFAULT_POCKET_PROFILE),squirtDegrees:1.8,swerveElevation:3.2,railCueAssist:true};
 const spec=lowerRightBreakSetup(keys,c),ref=matchBreakSetup(keys,c);
 for(const [i,b] of spec.balls.entries()){
  assert.equal(b.x+ref.balls[i].x,c.width);assert.equal(b.y+ref.balls[i].y,c.height);
 }
 assert.equal(spec.preset.vertical,0);assert.equal(spec.preset.power,4.5);
 const result=probeLowerRightBreak(spec,c);
 assert.ok(result.speed>5.20&&result.speed<5.27);
 assert.equal(result.contact.ids[1],'ball15');
 assert.equal(result.pot.pocket,'BR');
 assert.equal(result.pot.iron,true);
 assert.deepEqual(result.events.map(e=>e.kind),['ball','pocket']);
 const atFour=probeLowerRightBreak({...spec,preset:{...spec.preset,power:4}},c);
 assert.ok(atFour.speed>4.55&&atFour.speed<4.63);assert.notEqual(atFour.pot?.pocket,'BR');
});

test('break presentation accelerates close to contact without changing launch calibration',()=>{
 const p=matchBreakMotion(preparedStrokePlan(4.5,5.05,5,200),330);
 const speeds=interval=>(preparedStrokeAt(p,p.contactMs-interval)-preparedStrokeAt(p,p.contactMs))/interval;
 assert.ok(speeds(55)>2.35&&speeds(55)<2.7);
 assert.ok(speeds(55)>p.travel/p.forwardMs);
});

test('68-mm training break has its own calibrated aim',()=>{
 const c={...equipmentPhysics({ballSet:'premier-68'}),...pocketProfileParams(DEFAULT_POCKET_PROFILE),squirtDegrees:1.8,swerveElevation:3.2,railCueAssist:true};
 const spec=lowerRightBreakSetup(keys,c),result=probeLowerRightBreak(spec,c);
 assert.equal(c.ballSet,'premier-68');
 assert.ok(result.speed>4.76&&result.speed<4.81);
 assert.equal(result.contact.ids[1],'ball15');
 assert.equal(result.pot.pocket,'BR');
 assert.deepEqual(result.events.map(e=>e.kind),['ball','pocket']);
});
