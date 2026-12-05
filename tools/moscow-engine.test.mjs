import test from 'node:test';
import assert from 'node:assert/strict';
import {planAutoPyramid,autoPyramidBreak} from '../auto-pyramid.js';
import {makeWorld,strike,step,pyramidLayout} from '../physics-russian.js';
import {equipmentPhysics} from '../equipment-profiles.js';
import {moscowCuePlacement,moscowOutcome,moscowRestartHouse} from '../moscow-pyramid.mjs';
function play(balls,p,house,options={}){
 const w=makeWorld(balls,options);strike(w,p.striker,p.angle,p.power,p.vertical,p.side);while(w.running)step(w);
 return {world:w,outcome:moscowOutcome(w.events,w.balls,house,w.c.width)};
}
test('AI is restricted to fixed cue and outside object; actual simulation verifies lawful contact',()=>{
 const balls=[{id:'cue',x:.65,y:.45},{id:'one',x:1.75,y:.165},{id:'two',x:.40,y:.6}];
 const p=planAutoPyramid([balls,{},0,'moscow','left']);
 assert(p);assert.equal(p.striker,'cue');assert.equal(p.target,'one');assert.equal(play(balls,p,'left').outcome.legal,true);
});
test('Moscow opening cue pot counts one replacement with both standard ball sets',()=>{
 for(const ballSet of ['super-pro-67','premier-68']){
  const options={...equipmentPhysics({ballSet}),railPowerLimit:true,railCueAssist:true,
    squirtDegrees:1.8,rubberCompression:.002,corner:.072,recordVisuals:false,recordTrails:false};
  const rack=pyramidLayout(['cue',...Array.from({length:15},(_,i)=>'ball'+i)],options);
  rack[0].x-=.0001;
  const b=autoPyramidBreak(rack,options);assert(b,ballSet);rack[0].y=b.cueStart[1];
  const {world,outcome}=play(rack,b,'left',options);
  assert.equal(outcome.legal,true);
  assert.equal(outcome.cuePotted,true);
  assert.ok(outcome.replacement);
  const remaining=world.balls.filter(x=>!x.potted&&x.id!==outcome.replacement);
  assert.equal(outcome.points,15-remaining.length);
  const house=moscowRestartHouse(remaining,world.c.width);
  assert.ok(moscowCuePlacement(remaining,world.c,house));
 }
});

test('from house, a verified medium-pace in-off beats a narrow long direct pot',()=>{
 const options={...equipmentPhysics(),railPowerLimit:true,railCueAssist:true,
  squirtDegrees:1.8,rubberCompression:.002,corner:.072,recordVisuals:false,recordTrails:false};
 const balls=[{id:'cue',x:.66,y:.22},{id:'one',x:1.57,y:.82},{id:'two',x:2.05,y:1}];
 const low={striker:'cue',angle:.5131560347157151,power:1.45,vertical:0,side:0};
 const long=play(balls,low,'left',options);
 assert.ok(long.world.events.some(e=>e.kind==='pocket'&&e.ids.includes('two')&&e.pocket==='BR'));
 assert.ok(!play(balls,{...low,angle:low.angle+.001},'left',options).outcome.points);
 // Mirror across the long axis: both middle pockets must be considered.
 for(const mirror of [false,true]){
  const layout=mirror?balls.map(b=>({...b,y:options.height-b.y})):balls;
  const plan=planAutoPyramid([layout,options,0,'moscow','left']);
  assert.equal(plan.kind,'self');
  assert.equal(plan.striker,'cue');assert.equal(plan.target,'one');assert.equal(plan.pocket,mirror?'TM':'BM');
  assert.ok(plan.power>=2.2);
  for(const d of [0,-.001,.001]){
   const shot=play(layout,{...plan,angle:plan.angle+d},'left',options);
   assert.equal(shot.outcome.legal,true);
   assert.equal(shot.outcome.cuePotted,true);
   assert.equal(shot.outcome.points,1);
  }
 }
});
