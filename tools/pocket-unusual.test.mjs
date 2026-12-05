import test from 'node:test';
import assert from 'node:assert/strict';
import {planUnusualPocketShot as plan} from '../pocket-unusual.js';
import {makeWorld,strike,run} from '../physics-russian.js';

function args(positions,pocketId,physicsOptions={}) {
  return {balls:positions.map(([id,x,y])=>({id,x,y})),strikerId:'cue',targetId:'one',onlyTarget:true,pocketId,gameKey:'russian',physicsOptions};
}
function play(sim,hit,side=hit.tip.side){
  const world=makeWorld(sim.balls,sim.physicsOptions);
  strike(world,sim.strikerId,hit.aim,hit.force,hit.tip.vertical,side);
  return run(world);
}
function verify(sim, hit, kind, count) {
  assert.ok(hit,'bank must be found using the real physics');
  assert.equal(hit.kind,kind);
  assert.equal(hit.targetId,'one');
  assert.equal(hit.rails,count);
  const pottedBall=kind==='self'?'cue':'one';
  assert.equal(hit.pottedBallId,pottedBall);
  const world=play(sim,hit);
  const contacts=world.events.filter(e=>e.kind==='ball');
  assert.deepEqual(new Set(contacts[0]?.ids),new Set(['cue','one']));
  const pots=world.events.filter(e=>e.kind==='pocket');
  assert.equal(pots.length,1);
  assert.equal(pots[0].pocket,sim.pocketId);
  assert.deepEqual(pots[0].ids,[pottedBall]);
  assert.equal(contacts.filter(e=>e.time<pots[0].time).length,1);
  const rails=world.events.filter(e=>e.kind==='rail'&&e.time>contacts[0].time&&e.time<pots[0].time&&e.ids.includes(pottedBall));
  assert.equal(rails.length,count);
  assert.ok(rails.every(e=>Math.min(Math.abs(e.nx),Math.abs(e.ny))<=.001&&e.impact>=.065));
  assert.deepEqual(world.potted,[pottedBall]);
}

test('unusual search can prefer a strong-spin three-rail object bank and is deterministic',()=>{
  const sim=args([['cue',.5,.25],['one',1.1,.8]],'BM');
  const hit=plan(sim);
  verify(sim,hit,'object',3);
  assert.ok(hit.tip.side>=.46);
  assert.deepEqual(plan(sim),hit);
});
test('finds a strong-spin two-rail in-off, preserving the selected ball as first contact',()=>{
  const sim=args([['cue',1.5,.9],['one',2,1.25]],'BM');
  const hit=plan(sim);
  verify(sim,hit,'self',2);
  assert.ok(hit.tip.side>=.46);
});
test('falls back to a real one-rail in-off in the selected pocket',()=>{
  const sim=args([['cue',1.5,.9],['one',2,1.25]],'TR');
  const hit=plan(sim);
  verify(sim,hit,'self',1);
  assert.ok(hit.tip.side<=-.46);
});
test('spin-only fallback is an actual legal pot and fails without lateral spin',()=>{
  const sim=args([['cue',.6,.3],['one',1.25,.84]],'TR');
  const hit=plan(sim);
  verify(sim,hit,'self',0);
  assert.equal(hit.unusualKind,'spin');
  assert.ok(Math.abs(hit.tip.side)>=.46);
  assert.ok(!play(sim,hit,0).potted.includes('cue'));
});
test('a neutral two-cushion object bank remains a valid fallback',()=>{
  const sim=args([['cue',.65,.4],['one',1.07,.59]],'BR');
  verify(sim,plan(sim),'object',2);
});
test('does not replace a locked or missing object or plan for Pool',()=>{
  const sim=args([['cue',.5,.25],['one',1.1,.8]],'BM');
  assert.equal(plan({...sim,targetId:'other'}),null);
  assert.equal(plan({...sim,targetId:null}),null);
  assert.equal(plan({...sim,gameKey:'pool'}),null);
  assert.equal(plan({...sim,pocketId:'bad'}),null);
});
test('rejects a first-contact blocker instead of calling a combination a bank',()=>{
  const sim=args([['cue',.5,.25],['one',1.1,.8],['block',.59,.333]],'BM');
  assert.equal(plan(sim),null);
});
test('replays a proposed in-off with an additional ball on the full board',()=>{
  const sim=args([['cue',1.5,.9],['one',2,1.25],['extra',.13,.34]],'BM');
  verify(sim,plan(sim),'self',2);
});
