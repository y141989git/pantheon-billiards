import test from 'node:test';
import assert from 'node:assert/strict';
import {railBridgeGeometry,railBridgeHandMarkup,railBridgeLoopMarkup,railBridgeSideMarkup,tightRailPower,upperBridgeGeometry,upperBridgeTopMarkup,upperBridgeSideMarkup} from '../rail-bridge.js';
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
 for(const name of ['index','middle','ring','little'])assert.match(open,new RegExp('data-rail-finger="'+name+'"'));
 assert.doesNotMatch(open,/data-rail-finger="thumb"/);
 assert.match(closed,/data-rail-bridge-art="closed"/);
 assert.doesNotMatch(closed,/data-rail-finger="index"/);
 assert.match(railBridgeLoopMarkup(.195),/data-rail-bridge-index-loop/);
 assert.match(railBridgeSideMarkup('closed'),/data-rail-side-index/);
 assert.match(railBridgeSideMarkup('open'),/data-rail-side-fingers/);
 assert.notEqual(open,closed);
});

import {makeWorld,strike,strikeAtSpeed} from '../physics-russian.js';
test('the 3.5 cap is for an actual close cushion stance, not parallel or open-table shots',()=>{
 const near={id:'cue',x:.040,y:.8},off={...near,x:.09},mouth={...near,x:.04,y:.04};
 for(const [ball,angle,expected] of [[near,0,3.5],[off,0,4.5],[near,Math.PI/2,4.5],[mouth,0,4.5]]){
  assert.equal(tightRailPower(ball,angle,0,config),expected);
  const a=makeWorld([ball],{...config,railPowerLimit:true});
  const b=makeWorld([ball],config);
  assert.equal(strike(a,'cue',angle,4.5),strike(b,'cue',angle,expected));
 }
 const historic=makeWorld([near],{...config,railPowerLimit:true});
 assert.equal(strikeAtSpeed(historic,'cue',0,8),8);
});
test('upper bridge starts beyond one or two blockers or refuses an unsafe pose',()=>{
 const cue={id:'cue',x:1.75,y:.8};
 const a={id:'a',x:1.64,y:.8},b={id:'b',x:1.50,y:.8},away={id:'c',x:1.45,y:.8};
 for(const group of [[a],[a,b]]){
  const g=upperBridgeGeometry(cue,0,0,.25,[cue,...group],config);
  assert.equal(g.kind,'upper');assert.equal(g.blocked,false);assert.ok(g.setback<=.30);
  assert.ok(group.every(b=>g.point[0]<b.x-config.radius));
 }
 assert.equal(upperBridgeGeometry(cue,0,0,.40,[cue,a,away],config).blocked,true);
 assert.equal(upperBridgeGeometry(cue,0,0,.25,[cue,{...a,y:.98}],config),null);
 assert.match(upperBridgeTopMarkup(.195),/data-upper-bridge-top/);
 assert.match(upperBridgeSideMarkup(),/data-upper-bridge-side/);
});
