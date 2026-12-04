import test from 'node:test';
import assert from 'node:assert/strict';
import {actualReplayPot,makeReplayTimeline,replayWorldAt} from '../replay-timeline.js';
import {makeWorld,step,setTableCue} from '../physics-russian.js';
import {strikeExecution} from '../break-2615.js';

const shot={
 balls:[{id:'cue',x:1.75,y:1.23},{id:'one',x:1.75,y:.48}],
 striker:'cue',params:{roll:.018},
 execution:{angle:-Math.PI/2,power:2.4,vertical:.15,side:0}
};
test('confirmed middle pot takes priority over an inferred corner',()=>{
 const data=makeReplayTimeline(shot);
 const actual=actualReplayPot(data,data.events,{...shot,target:'one',goalKind:'object',goalPocket:'TR',goalTarget:'one'});
 assert.equal(actual?.pocket,'TM');
 assert.equal(actual?.id,'one');
 assert.equal(actualReplayPot(data,[],shot),null);
});
test('scrubbing restores exact spin, ball coordinates and event prefix without mutating its checkpoints',()=>{
 const data=makeReplayTimeline(shot),direct=makeWorld(shot.balls,shot.params);
 strikeExecution(direct,shot.striker,shot.execution);
 for(let i=0;i<817&&direct.running;i++)step(direct);
 const end=replayWorldAt(data,data.duration),start=replayWorldAt(data,0),mid=replayWorldAt(data,.817);
 assert.equal(start.events.length,0);
 assert.ok(end.potted.includes('one'));
 assert.deepEqual(mid.balls,direct.balls);
 assert.deepEqual(mid.events,direct.events);
 assert.deepEqual(replayWorldAt(data,.817).balls,mid.balls);
});
test('an actual svoyak still chooses its destination when the target is another ball',()=>{
 const pockets=[{id:'TR',x:3.5,y:0},{id:'BM',x:1.75,y:1.75}];
 const pot={kind:'pocket',pocket:'BM',ids:['cue'],time:1};
 assert.equal(actualReplayPot({pockets},[pot],{...shot,target:'one'})?.pocket,'BM');
});
