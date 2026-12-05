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
test('the drawn bridge saddle rests on the wooden rail for all four faces',()=>{
 const shots=[[.08,.87,0,-1,0],[3.42,.87,Math.PI,1,0],[1,.08,Math.PI/2,0,-1],[1,1.67,-Math.PI/2,0,1]];
 for(const [x,y,a,nx,ny] of shots){
  const g=railBridgeGeometry([x,y],a,0,.25,config);
  assert.ok(g&&g.fingerPoint);
  const wood=(nx?g.fingerPoint[0]-(nx>0?config.width:0):g.fingerPoint[1]-(ny>0?config.height:0))*(nx||ny);
  assert.ok(wood>=.08&&wood<=.09,g.edge);
  assert.equal(g.kind,'open');
 }
 assert.match(railBridgeHandMarkup(.195,'open'),/data-rail-hand-orientation="knuckles-up"/);
 assert.match(railBridgeHandMarkup(.195,'open'),/data-rail-hand-back/);
 assert.match(railBridgeHandMarkup(.195,'open'),/data-rail-knuckles/);
});

test('open bridge has separate fingers; closed has a separate loop drawn over shaft, with matching side art',()=>{
 const open=railBridgeHandMarkup(.195,'open'),closed=railBridgeHandMarkup(.195,'closed');
 for(const name of ['index','middle','ring','little','thumb'])assert.match(open,new RegExp('data-rail-finger="'+name+'"'));
 assert.match(open,/data-rail-palm/);assert.match(open,/data-rail-wrist/);
 assert.match(closed,/data-rail-bridge-art="closed"/);
 assert.doesNotMatch(closed,/data-rail-finger="index"/);
 assert.match(railBridgeLoopMarkup(.195),/data-rail-bridge-index-loop/);
 assert.match(railBridgeSideMarkup('closed'),/data-rail-side-index/);
 assert.match(railBridgeSideMarkup('open'),/data-rail-side-fingers/);
 assert.match(railBridgeSideMarkup('open'),/data-rail-side-wrist/);
 assert.notEqual(open,closed);
});

import {makeWorld,strikeAtSpeed} from '../physics-russian.js';
test('the 3.5 cap is for an actual close cushion stance, not parallel or open-table shots',()=>{
 const near={id:'cue',x:.040,y:.8},off={...near,x:.09},mouth={...near,x:.04,y:.04};
 for(const [ball,angle,expected] of [[near,0,3.5],[off,0,4.5],[near,Math.PI/2,4.5],[mouth,0,4.5]]){
  assert.equal(tightRailPower(ball,angle,0,config),expected);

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
 const top=upperBridgeTopMarkup(.195),side=upperBridgeSideMarkup();
 assert.match(top,/data-upper-bridge-top/);
 assert.match(top,/data-upper-palm/);
 assert.equal([...top.matchAll(/data-upper-finger=/g)].length,5);
 assert.match(side,/data-upper-bridge-side/);
 assert.match(side,/data-upper-side-palm/);
 assert.match(side,/data-upper-side-saddle/);
});

import {chargeDistance,chargeTravel,preparedStrokePlan,preparedStrokeAt} from '../cue-stroke.js';
import {createReplayPreshot} from '../replay-preshot.js';

test('very tight open bridge is a full palm on the actual cue line with its own short travel',()=>{
 const left=cue(.045),right=cue(3.5-.045,.875,Math.PI),ordinary=cue(.07);
 assert.equal(ordinary.tight,false);assert.equal(ordinary.maxBackswing,null);
 for(const g of [left,right,cue(.045,.875,.48,.25,.4),cue(.045,.875,1.30,.32)]){
  assert.equal(g.kind,'open');assert.equal(g.tight,true);
  assert.ok(g.maxBackswing>=.025&&g.maxBackswing<=.095);
  assert.ok(g.setback-g.maxBackswing>=.0069999);
 }
 assert.equal(left.maxBackswing.toFixed(5),right.maxBackswing.toFixed(5));
 const top=railBridgeHandMarkup(.195,'open',true),side=railBridgeSideMarkup('open',true);
 assert.match(top,/data-rail-palm/);assert.match(top,/data-rail-index-saddle/);assert.match(side,/data-rail-side-index-saddle/);
 for(const finger of ['index','middle','ring','little','thumb'])assert.match(top,new RegExp('data-rail-finger="'+finger+'"'));
 assert.doesNotMatch(railBridgeHandMarkup(.195,'open'),/data-rail-tight-hand/);
});

test('tight bridge limits charge, the warm-up and automatic approach, and Slow Mo without changing normal travel',()=>{
 const max=cue(.041).maxBackswing*1000;
 assert.ok(chargeDistance(3.5,250)>max);
 assert.equal(chargeTravel(3.5,1000,5,250,max),max);
 const plan=preparedStrokePlan(3.5,4,125,250,max);
 assert.equal(plan.travel,max);
 assert.equal(plan.from,max);
 for(let t=0;t<=plan.contactMs;t+=7)assert.ok(preparedStrokeAt(plan,t)<=max+1e-8);
 const replay=createReplayPreshot({power:3.5,speed:4,bridgeMM:250,maxTravel:max});
 for(let t=0;t<=replay.duration;t+=7){replay.seek(t);assert.ok(replay.gap<=max);}
 replay.seek(replay.duration);assert.equal(replay.gap,0);
});
