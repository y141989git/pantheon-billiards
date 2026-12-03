import {test} from 'node:test';
import assert from 'node:assert/strict';
import {initialReplayZoom,saveReplayZoom,replayZoomCamera} from '../replay-zoom.js';
import {makeWorld,step,strike} from '../physics-russian.js';

test('Slow Mo magnifier is on by default and remembers explicit off',()=>{
 const data=new Map(),store={getItem:k=>data.get(k),setItem:(k,v)=>data.set(k,v)};
 assert.equal(initialReplayZoom(store),true);
 saveReplayZoom(store,false);
 assert.equal(initialReplayZoom(store),false);
 saveReplayZoom(store,true);
 assert.equal(initialReplayZoom(store),true);
 assert.equal(initialReplayZoom({getItem(){throw Error()}}),true);
});

test('real straight-in replay shows distinct actual ball contact and pocket mouth',()=>{
 const world=makeWorld([{id:'cue',x:1.75,y:.93},{id:'one',x:1.75,y:.36}],{});
 strike(world,'cue',-Math.PI/2,1,0,0);
 const before=JSON.stringify(world),camera=replayZoomCamera(),seen=new Map();
 assert.equal(camera(world),null);
 assert.equal(JSON.stringify(world),before);
 while(world.running){
  step(world);
  const focus=camera(world);
  if(focus)seen.set(focus.kind,focus);
 }
 assert.deepEqual([...seen.keys()],['contact','pocket']);
 const impact=world.events.find(e=>e.kind==='ball');
 const mouth=world.pockets.find(p=>p.id==='TM');
 assert.deepEqual(seen.get('contact').center,[impact.x,impact.y]);
 assert.deepEqual(seen.get('pocket').center,[mouth.x,mouth.y]);
 assert.equal(seen.get('pocket').id,'one');
});

test('contact clusters hold the camera, and a known missed pocket stays reviewable',()=>{
 const world={time:.25,running:true,events:[
  {kind:'ball',time:.1,x:1,y:1},{kind:'ball',time:.2,x:2,y:1}],
  balls:[{id:'x',x:.1,y:.1}],pockets:[]};
 const camera=replayZoomCamera();
 assert.deepEqual(camera(world).center,[1,1]);
 world.time=.5;
 assert.equal(camera(world),null);
 assert.equal(camera(world,{id:'x',center:[0,0],time:null,contactTime:.1}).kind,'miss');
 assert.equal(camera({...world,events:[]},null),null);
});
