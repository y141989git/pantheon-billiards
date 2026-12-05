import test from 'node:test';
import assert from 'node:assert/strict';
import {MODEL,POCKET_INTERIORS_EXPERIMENTAL,makeWorld,run,strike,strikeAtSpeed} from '../physics-russian.js';

test('standard scoring attaches a separate speed at the mouth crossing, not the deeper capture speed',()=>{
 const layout=[{id:'cue',x:1.75,y:.68},{id:'one',x:1.75,y:.43}];
 const c={...MODEL,maxTime:6};
 const go=(config)=>{
  const w=makeWorld(layout,{...c,...config});
  strike(w,'cue',-Math.PI/2,3.7);run(w);return w;
 };
 const standard=go(),fast=go({recordVisuals:false}),experimental=go({pocketInterior:POCKET_INTERIORS_EXPERIMENTAL});
 const pot=w=>w.events.find(e=>e.kind==='pocket');
 assert.equal(pot(standard).pocket,'TM');assert.deepEqual(pot(standard).ids,['one']);
 assert.ok(pot(standard).mouthSpeed>pot(standard).entrySpeed);
 assert.equal(standard.events.some(e=>e.kind==='pocket-entry'),false);
 assert.equal(pot(standard).overflight,undefined);
 assert.equal(pot(fast).mouthSpeed,undefined);
 assert.deepEqual(standard.balls.map(({x,y,potted})=>({x,y,potted})),fast.balls.map(({x,y,potted})=>({x,y,potted})));
 assert.equal(pot(standard).mouthSpeed,pot(experimental).overflight.startSpeed);
 assert.ok(pot(experimental).overflight.startSpeed>pot(experimental).overflight.endSpeed);
});

test('a shot initialized beyond the mouth never invents an entry speed',()=>{
 const w=makeWorld([{id:'one',x:1.75,y:-.005}],MODEL);
 strikeAtSpeed(w,'one',-Math.PI/2,2.4,0,0);run(w);
 const pot=w.events.find(e=>e.kind==='pocket');
 assert.ok(pot);assert.ok(Number.isFinite(pot.entrySpeed));assert.equal(pot.mouthSpeed,undefined);
});

test('a non-pot cannot return a pocket mouth reading',()=>{
 const w=makeWorld([{id:'cue',x:1.10,y:.68}],MODEL);
 strike(w,'cue',-Math.PI/2,.8);run(w);assert.deepEqual(w.potted,[]);
 assert.equal(w.events.some(e=>'mouthSpeed' in e),false);
});
