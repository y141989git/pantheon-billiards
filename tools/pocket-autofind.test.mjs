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
  assert.deepEqual([...svg.matchAll(/data-pocket-number="(\w+)"[^>]*>(\d)<\/text>/g)]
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

test('pocket candidates respect the explicit ball instead of the geometric first contact', () => {
  const balls=[{id:'cue',x:.8,y:.65},{id:'one',x:.18,y:.18},{id:'two',x:.28,y:.18}];
  const base={balls,strikerId:'cue',pocketId:'TL',force:2.5,tip:{side:0,vertical:0},
    aim:Math.atan2(-.47,-.52),physicsOptions:{railCueAssist:true}};
  assert.equal(planPocketShots(base).object?.targetId,'one');
  const locked=planPocketShots({...base,targetId:'two',onlyTarget:true});
  assert.equal(locked.object,null);
  assert.ok(Object.values(locked).every(plan=>!plan||plan.targetId==='two'));
  assert.equal(planPocketShots({...base,targetId:'one',onlyTarget:true}).object?.targetId,'one');
});

test('screenshot reconstruction verifies right-upper half-ish in-off from White 10 to BR', () => {
  const pixels={cue:[558,286],ball10:[796,330],ball13:[694,344],ball12:[684,248],
    ball3:[662,226],ball6:[688,179],ball2:[217,158],ball5:[209,345],ball7:[231,412],
    ball8:[400,380],ball9:[554,391]};
  // Approximate map of the supplied simulator screenshot to 3.50 × 1.75 m.
  const balls=Object.entries(pixels).map(([id,[x,y]])=>({id,x:(x-55)/800*3.5,y:(y-86)/400*1.75}));
  const physicsOptions=equipmentPhysics({ballSet:'super-pro-67'});
  const aim=Math.atan2(balls[1].y-balls[0].y,balls[1].x-balls[0].x);
  const plans=planPocketShots({balls,strikerId:'cue',targetId:'ball10',onlyTarget:true,pocketId:'BR',
    force:3.89,tip:{side:.5075,vertical:.3194},aim,physicsOptions});
  const p=plans.inOffThick;
  assert.ok(p);
  assert.equal(p.targetId,'ball10');
  assert.ok(p.tip.side>0&&p.tip.vertical>0);
  assert.equal(p.toleranceHits,2);
  assert.equal(p.jaws,0);
  const w=makeWorld(balls,physicsOptions);
  strike(w,'cue',p.aim,p.force,p.tip.vertical,p.tip.side);
  for(let i=0;i<6500&&w.running;i++)step(w);
  const first=w.events.find(e=>e.kind==='ball'),{vx,vy}=first.before.cue;
  assert.deepEqual(first.ids,['cue','ball10']);
  const offset=Math.abs(vx*first.normal[1]-vy*first.normal[0])/Math.hypot(vx,vy);
  assert.ok(offset>.35&&offset<.58,offset);
  assert.ok(w.events.some(e=>e.kind==='pocket'&&e.pocket==='BR'&&e.ids.includes('cue')));
});
