import test from 'node:test';
import assert from 'node:assert/strict';
import {cushionAngleHistory,describeContact} from '../shot-analysis.js';
import {makeWorld,strike,step} from '../physics-russian.js';
test('lists real rail entry and exit angles for the selected ball; excludes jaws and other balls',()=>{
 const w=makeWorld([{id:'cue',x:1,y:.6}]);
 strike(w,'cue',-.83,2,0,.45);
 for(let i=0;i<3000&&w.running;i++)step(w);
 const i=w.events.findIndex(e=>e.kind==='rail');
 assert.ok(i>=0);
 const e=w.events[i],angles=cushionAngleHistory([{...e,kind:'jaw'},...w.events,{...e,ids:['other']}],'cue');
 assert.ok(angles.length);
 assert.deepEqual(angles[0],{index:i+1,time:e.time,inAngle:e.inAngle,outAngle:e.outAngle});
 assert.notEqual(e.inAngle,e.outAngle);
 assert.ok(describeContact(e,x=>x).some(([key])=>key==='Углы к нормали'));
});
