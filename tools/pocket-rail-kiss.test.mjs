import test from 'node:test';
import assert from 'node:assert/strict';
import {planPocketSelfModes} from '../pocket-shot-planner.js';
import {makeWorld,strike,step,POCKET_INTERIORS_EXPERIMENTAL} from '../physics-russian.js';

const config={radius:.0335,mass:.256,squirtDegrees:1.8,railCueAssist:true,railPowerLimit:true};
const layout=[{id:'cue',x:2.1507,y:.7544},{id:'two',x:2.6587,y:.0497},{id:'one',x:2.6832,y:1.184}];
const args={balls:layout,strikerId:'cue',targetId:null,pocketId:'TR',gameKey:'russian',force:2.5,
  tip:{side:0,vertical:0},aim:Math.atan2(layout[1].y-layout[0].y,layout[1].x-layout[0].x),
  physicsOptions:config,selfModes:['inOffReverse']};
function checkShot(a,spin){
  const plan=planPocketSelfModes(a).inOffReverse;
  assert.ok(plan?.cushionKiss);
  assert.ok(plan.force>=4);
  assert.equal(Math.sign(plan.tip.side),spin);
  assert.ok(plan.tip.vertical>0);
  assert.equal(plan.targetId,'two');
  const w=makeWorld(a.balls,a.physicsOptions);
  strike(w,'cue',plan.aim,plan.force,plan.tip.vertical,plan.tip.side);
  while(w.running)step(w);
  const hits=w.events.filter(e=>e.kind==='ball'&&e.ids.includes('cue'));
  assert.equal(hits.length,2);
  assert.ok(hits.every(e=>e.ids.includes(plan.targetId)));
  assert.ok(w.events.some(e=>e.kind==='rail'&&e.ids.includes(plan.targetId)&&hits[0].time<e.time&&e.time<hits[1].time));
  assert.ok(w.events.some(e=>e.kind==='jaw'&&e.ids.includes('cue')&&e.pocket===a.pocketId));
  assert.deepEqual(w.events.filter(e=>e.kind==='pocket').map(e=>[e.ids[0],e.pocket]),[['cue',a.pocketId]]);
}
test('pocket selected alone: a left follow cushion kiss pots cue at pocket 3',()=>checkShot(args,-1));
test('mirrored cushion kiss uses right follow and keeps the called corner',()=>checkShot({...args,
  balls:layout.map(b=>({...b,x:3.5-b.x})),pocketId:'TL',aim:Math.PI-args.aim},1));
test('selecting a different ball does not quietly substitute the aimed cushion ball',()=>{
  assert.equal(planPocketSelfModes({...args,targetId:'one'}).inOffReverse?.cushionKiss??false,false);
});
