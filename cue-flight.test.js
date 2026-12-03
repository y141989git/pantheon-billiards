import {test} from 'node:test';
import assert from 'node:assert/strict';
import {startCueFlight,advanceCueFlight,horizontalContactReach} from './cue-flight.js';
test('flat cue has exact zero flight and retains the entire cloth time step',()=>{
  const result=advanceCueFlight(startCueFlight(0,.15),.012);
  assert.equal(result.height,0); assert.equal(result.air,0);
  assert.equal(result.cloth,.012); assert.equal(result.landed,false);
});
test('flight is parabolic and makes cloth traction resume only after landing',()=>{
  const f=startCueFlight(2,.2),atPeak=advanceCueFlight(f,f.duration/2);
  assert.ok(Math.abs(atPeak.height-f.peak)<1e-12);
  assert.equal(atPeak.cloth,0);
  const step=advanceCueFlight(atPeak.flight,.25);
  assert.equal(step.height,0); assert.ok(step.landed);
  assert.ok(Math.abs(step.cloth+step.air-.25)<1e-12);
  assert.equal(advanceCueFlight(step.flight,.01).landed,false);
});
test('a raised ball needs a 3D contact and can geometrically clear another ball',()=>{
  assert.equal(horizontalContactReach(0,.034),.068);
  assert.ok(horizontalContactReach(.04,.034)<.068);
  assert.equal(horizontalContactReach(.075,.034),0);
});
