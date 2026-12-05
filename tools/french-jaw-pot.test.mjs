import test from 'node:test';
import assert from 'node:assert/strict';
import {frenchSpinPosition} from '../french-spin.js';
import {makeWorld,strike,run} from '../physics-russian.js';
import {frenchJawPot,scoringJaw} from '../shot-outcome.js';
for(const side of ['BL','BR'])test('engine French with two-ball contact and jaw pot '+side,()=>{
 const s=frenchSpinPosition('super-pro-67',side,'follow'),w=makeWorld(s.layout,s.params);
 strike(w,'cue',s.angle,s.power,s.vertical,s.side);run(w);
 const pot=w.events.find(e=>e.kind==='pocket');
 assert.equal(pot.pocket,side);
 assert.equal(pot.ids[0],'cue');
 assert.equal(frenchJawPot(w,pot,{striker:'cue',side:s.side}),scoringJaw(w.events,pot));
 assert.equal(scoringJaw(w.events,pot)?.kind,'jaw');
 assert.equal(frenchJawPot(w,pot,{striker:'cue',side:0}),null);
});
test('jaw replay requires the same ball, same pocket, continuous scoring approach',()=>{
 const jaw={kind:'jaw',ids:['one'],pocket:'BR',time:1},pot={kind:'pocket',ids:['one'],pocket:'BR',time:1.15};
 assert.equal(scoringJaw([jaw,pot],pot),jaw);
 assert.equal(scoringJaw([{...jaw,ids:['cue']},pot],pot),null);
 assert.equal(scoringJaw([{...jaw,pocket:'BL'},pot],pot),null);
 assert.equal(scoringJaw([jaw,{kind:'rail',ids:['one']},pot],pot),null);
 const other={kind:'ball',ids:['one','three'],time:1.1};
 assert.equal(scoringJaw([jaw,other,pot],pot),null);
 assert.equal(scoringJaw([jaw],pot),null);
});
