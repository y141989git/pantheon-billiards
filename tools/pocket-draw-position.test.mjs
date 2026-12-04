import test from 'node:test';
import assert from 'node:assert/strict';
import {planPocketShots} from '../pocket-shot-planner.js';
import {makeWorld,strike,step} from '../physics-russian.js';

// Approximate positions from a user-reported simulator layout; no match footage used.
const points={cue:[290,520],thirteen:[122,389],fourteen:[213,336],eight:[252,328],ten:[252,309],five:[336,457],four:[378,455],fifteen:[347,116],one:[533,335],two:[555,335],three:[533,357],six:[511,335],seven:[533,314],nine:[576,335]};
const balls=Object.entries(points).map(([id,[x,y]])=>({id,x:(x-63)/940*3.5,y:(y-100)/470*1.75}));
const base={balls,strikerId:'cue',targetId:'thirteen',force:2.7,tip:{side:0,vertical:0},aim:-2.48,physicsOptions:{radius:.0335,railCueAssist:true,squirtDegrees:1.8}};

test('screenshot-like position: real foreign and follow to TL, left draw to BL',()=>{
 const top=planPocketShots({...base,pocketId:'TL'});
 assert.equal(top.object?.targetId,'fourteen');
 assert.equal(top.inOffThick?.targetId,'thirteen');
 assert.ok(top.inOffThick.tip.vertical>.25);
 const bottom=planPocketShots({...base,pocketId:'BL'});
 const draw=bottom.inOffThick;
 assert.equal(draw?.targetId,'thirteen');
 assert.ok(draw.tip.vertical<-.3&&draw.tip.side<-.2);
 for(const [plan,pocket,id] of [[top.object,'TL','fourteen'],[top.inOffThick,'TL','cue'],[draw,'BL','cue']]){
  assert.equal(plan.force,Math.round(plan.force*100)/100);
  const w=makeWorld(balls,base.physicsOptions);
  strike(w,'cue',plan.aim,plan.force,plan.tip.vertical,plan.tip.side);
  for(let n=0;n<4000&&w.running;n++)step(w);
  assert.ok(w.events.some(e=>e.kind==='pocket'&&e.pocket===pocket&&e.ids.includes(id)));
 }
});
