import test from 'node:test';
import assert from 'node:assert/strict';
import {equipmentPhysics} from '../equipment-profiles.js';
import {makeWorld, strike, step} from '../physics-russian.js';
import {planPocketShots} from '../pocket-shot-planner.js';
import {createPhysicsClient} from '../physics-client.js';
import {tableMarkup} from '../table.js';

const screenshotBalls=[{id:'cue',x:3.3027,y:1.7075},{id:'one',x:.2732,y:1.6224}];
for(const {force,targetId,delayed} of [
 {force:1.09,targetId:null,delayed:false},{force:.98,targetId:'one',delayed:true}
]){
 test(`67 mm screenshot reconstruction: direct object pot in BL at force ${force}`, () => {
  // Approximate centres read from the screenshot and mapped to 3.50 × 1.75 m.
  const balls=screenshotBalls,physicsOptions={...equipmentPhysics(),railCueAssist:true};
  const tip={side:0,vertical:0};
  let early;
  const plans=planPocketShots({balls,strikerId:'cue',targetId,pocketId:'BL',
    gameKey:'russian',force,tip,aim:-3.1063,physicsOptions},p=>{assert.equal(early,undefined);early=p;});
  assert.ok(early);
  assert.deepEqual(plans.object,early);
  assert.equal(early.targetId,'one');
  assert.equal(early.force,force);
  assert.deepEqual(early.tip,tip);

  const w=makeWorld(balls,physicsOptions);
  strike(w,'cue',early.aim,early.force,early.tip.vertical,early.tip.side);
  for(let i=0;i<6500&&w.running;i++)step(w);
  const pot=w.events.find(e=>e.kind==='pocket'&&e.ids.includes('one'));
  assert.equal(pot?.pocket,'BL');
  if(delayed)assert.ok(pot.time>4&&pot.time<6.5);
  assert.equal(w.events.find(e=>e.kind==='ball').ids.join(','),'cue,one');
  assert.equal(w.events.some(e=>e.kind==='rail'&&e.ids.includes('one')&&e.time<pot.time),false);
 });
}

test('working table defaults to non-interactive clockwise rim labels', () => {
  const svg=tableMarkup([],{free:true,models:true});
  assert.deepEqual([...svg.matchAll(/data-pocket-number="(\w+)"[^>]*>Луза (\d)<\/text>/g)]
    .map(m=>m.slice(1)),[['TL','1'],['TM','2'],['TR','3'],['BR','4'],['BM','5'],['BL','6']]);
  assert.match(svg,/<g aria-hidden="true" pointer-events="none" data-pocket-label-layer=""[^>]+><text data-pocket-number="TL"/);
});

test('physics client delivers worker progress without resolving, and ignores stale messages after cancel',async () => {
  const workers=[];
  const client=createPhysicsClient(()=>{
    const worker={postMessage(data){this.id=data.id;},terminate(){this.terminated=true;}};
    workers.push(worker);
    return worker;
  });
  const reports=[];
  const first=client.request('plan',{},value=>reports.push(value));
  const w=workers[0];
  w.onmessage({data:{id:w.id,progress:{object:'verified'}}});
  assert.equal(client.busy,true);
  assert.deepEqual(reports,[{object:'verified'}]);
  client.cancel();
  assert.deepEqual(await first,{cancelled:true});
  assert.equal(w.terminated,true);
  w.onmessage({data:{id:w.id,progress:{object:'late'}}});
  assert.equal(reports.length,1);
  const second=client.request('plan',{});
  const w2=workers[1];
  w2.onmessage({data:{id:w2.id,ok:true,value:{object:'new'}}});
  assert.deepEqual(await second,{cancelled:false,value:{object:'new'}});
});
