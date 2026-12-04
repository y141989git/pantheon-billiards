import test from 'node:test';
import assert from 'node:assert/strict';
import {railBridgeGeometry,railBridgeHandMarkup,railBridgeLoopMarkup,railBridgeSideMarkup} from '../rail-bridge.js';
const config={width:3.5,height:1.75,radius:.0335,corner:.072,middle:.082};
const cue=(x,y=.875,angle=0,bridge=.25,side=0)=>railBridgeGeometry([x,y],angle,side,bridge,config);
test('rail bridge uses 0–10 cm ball-surface gap for open; farther uses closed',()=>{
 assert.equal(cue(config.radius).kind,'open');
 assert.equal(cue(config.radius+.10).kind,'open');
 assert.equal(cue(config.radius+.10001).kind,'closed');
 assert.equal(cue(config.radius+.15).kind,'closed');
 for(const d of [3,3.5,4])assert.equal(cue(d*2*config.radius).kind,'closed');
 assert.equal(cue(4.01*2*config.radius),null);
});
test('rail grip appears only when the cue points inward and the manual bridge reaches the rail',()=>{
 assert.equal(cue(.08,.875,Math.PI),null);
 assert.equal(cue(.08,.875,Math.PI/2),null);
 assert.equal(cue(.08,.875,Math.PI/2-.025),null);
 assert.equal(cue(.24,.875,0,.15),null);
 assert.equal(cue(.24,.875,0,.25).kind,'closed');
 assert.equal(cue(.9,.875,0,.4),null);
 const g=cue(.13,.875,Math.PI/4,.25,.5);
 assert.equal(g.kind,'open');
 // The support is on the actual shifted cue axis rather than underneath the center of the ball.
 const v=(.5*config.radius);
 assert.ok(Math.abs((g.point[1]-.875-(g.point[0]-.13))/Math.SQRT2-v)<1e-10);
 assert.ok(g.point[0]<=0&&g.point[0]>=-.056000001);
 assert.ok(g.faceDistance<g.setback&&g.setback<=.25);
});
test('opposite rails mirror, pocket mouths and jaws are not used as supports',()=>{
 const left=cue(.16),right=cue(3.5-.16,.875,Math.PI);
 assert.equal(left.edge,'left');
 assert.equal(right.edge,'right');
 assert.ok(Math.abs(left.point[0]+right.point[0]-3.5)<1e-10);
 assert.equal(cue(1,.18,Math.PI/2).edge,'top');
 assert.equal(cue(1,1.75-.18,-Math.PI/2).edge,'bottom');
 assert.equal(cue(1.75,.10,Math.PI/2),null);
 assert.equal(cue(.12,.05),null);
 assert.equal(cue(.05,.05,Math.PI/4),null);
});
test('open bridge has separate fingers; closed has a separate loop drawn over shaft, with matching side art',()=>{
 const open=railBridgeHandMarkup(.195,'open'),closed=railBridgeHandMarkup(.195,'closed');
 for(const name of ['index','middle','ring','little','thumb'])assert.match(open,new RegExp('data-rail-finger="'+name+'"'));
 assert.match(closed,/data-rail-bridge-art="closed"/);
 assert.doesNotMatch(closed,/data-rail-finger="index"/);
 assert.match(railBridgeLoopMarkup(.195),/data-rail-bridge-index-loop/);
 assert.match(railBridgeSideMarkup('closed'),/data-rail-side-index/);
 assert.match(railBridgeSideMarkup('open'),/data-rail-side-fingers/);
 assert.notEqual(open,closed);
});
