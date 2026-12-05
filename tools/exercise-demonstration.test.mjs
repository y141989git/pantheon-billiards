import test from 'node:test';
import assert from 'node:assert/strict';
import {sample} from '../exercises.js';
import {field,scale} from '../table.js';
import {makeWorld,strike,run} from '../physics-russian.js';
import {pocketProfileParams} from '../pocket-profiles.js';
import {planRollThroughDemo,rollThroughDemoScored,manualRollThroughProgress} from '../exercise-demonstration.js';
const toMeters=([x,y])=>[(x-field.x)/scale/1000,(y-field.y)/scale/1000];
const initial=Object.entries(sample.frames[0].balls).map(([id,p])=>{const [x,y]=toMeters(p);return {id,x,y};});
const [minX,minY]=toMeters([sample.zone.x,sample.zone.y]);
const [maxX,maxY]=toMeters([sample.zone.x+sample.zone.w,sample.zone.y+sample.zone.h]);
const zone=({x,y})=>x>=minX&&x<=maxX&&y>=minY&&y<=maxY;
const params={...pocketProfileParams('normal'),railCueAssist:true,railPowerLimit:true};
function play(layout,plan){const w=makeWorld(layout,params);strike(w,plan.id,plan.angle,plan.power,plan.vertical,plan.side);return run(w);}
test('Klapstos with follow pots both balls sequentially using settled real layout',()=>{
  const plan1=planRollThroughDemo(0,initial,params,zone);assert.ok(plan1);assert.ok(plan1.vertical>0);
  const a=play(initial,plan1);
  assert.ok(rollThroughDemoScored(a,0));
  const settled=a.balls.filter(b=>!b.potted);
  assert.ok(zone(settled.find(b=>b.id==='cue')));
  const plan2=planRollThroughDemo(1,settled,params);
  assert.equal(plan2?.id,'two');
  assert.ok(rollThroughDemoScored(play(settled,plan2),1));
});
test('wrong pocket and extra potted balls cannot be reported as a successful stage',()=>{
  assert.equal(rollThroughDemoScored({potted:['one'],events:[{kind:'pocket',pocket:'BL',ids:['one']}]},0),false);
  assert.equal(rollThroughDemoScored({potted:['one','cue'],events:[{kind:'pocket',pocket:'TL',ids:['one']}]},0),false);
});

test('manual progression switches only after the required balls physically drop',()=>{
 const first=play(initial,planRollThroughDemo(0,initial,params,zone));
 assert.equal(manualRollThroughProgress(0,first,{striker:'cue'}),1);
 assert.equal(manualRollThroughProgress(0,first,{striker:'two'}),0);
 assert.equal(manualRollThroughProgress(0,first,{striker:'cue',execution:{handThrow:true}}),0);
 const missed={...first,events:first.events.map(e=>e.kind==='pocket'?{...e,pocket:'TR'}:e)};
 assert.equal(manualRollThroughProgress(0,missed,{striker:'cue'}),0);
 const settled=first.balls.filter(b=>!b.potted);
 const second=play(settled,planRollThroughDemo(1,settled,params));
 assert.equal(manualRollThroughProgress(1,second,{striker:'two'}),2);
 assert.equal(manualRollThroughProgress(1,first,{striker:'cue'}),1);
});
