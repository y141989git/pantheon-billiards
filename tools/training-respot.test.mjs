import test from 'node:test';
import assert from 'node:assert/strict';
import {planTrainingRespot,trainingPlacementPose,TRAINING_RESPOT_MS} from '../training-respot.js';

const keys=['cue','one','two','ball3','ball4'];
const field={x:56,y:48,w:700,h:350};
const radius=6.7;
const before=Object.freeze({cue:[280,190],one:[470,275]});
const opts={keys,field,radius,before,striker:'cue',potted:['one'],still:{cue:[220,244]}};

test('a foreign pot keeps the chosen cue and places a different safe target',()=>{
 const s=planTrainingRespot(opts);
 assert.equal(s.striker,'cue');assert.equal(s.target,'two');assert.equal(s.self,false);
 assert.equal(s.id,s.target);
 assert.ok(Math.hypot(s.spot[0]-220,s.spot[1]-244)>2*radius);
 assert.deepEqual(opts.still,{cue:[220,244]});
 assert.deepEqual(before,{cue:[280,190],one:[470,275]});
 assert.deepEqual(planTrainingRespot({...opts,before:{one:[250,170],two:[390,250]},still:{one:[220,244]},
  striker:'one',potted:['two']}).striker,'one');
});
test('a self pot replaces the chosen cue away from an occupied spot and aims at the survivor',()=>{
 const s=planTrainingRespot({...opts,striker:'one',potted:['one'],still:{cue:[field.x+field.w/4,field.y+field.h/2]}});
 assert.equal(s.id,'one');assert.equal(s.striker,'one');assert.equal(s.target,'cue');assert.equal(s.self,true);
 assert.ok(Math.hypot(s.spot[0]-field.x-field.w/4,s.spot[1]-field.y-field.h/2)>2*radius);
 for(const [coordinate,edge,extent] of [[s.spot[0],field.x,field.w],[s.spot[1],field.y,field.h]]){
  assert.ok(coordinate>=edge+4*radius&&coordinate<=edge+extent-4*radius);
 }
});
test('training continuation requires two original balls and exactly one real pot',()=>{
 for(const changed of [{before:{}},{before:{...before,two:[500,95]}},{potted:[]},
  {potted:['cue','one'],still:{}},{potted:['two']},{potted:['one'],still:{cue:[220,244],two:[500,180]}},
  {still:{}},{striker:'ball3'},{still:{cue:[NaN,40]}}]){
  assert.equal(planTrainingRespot({...opts,...changed}),null,JSON.stringify(changed));
 }
});
test('the placement snaps to the real coordinate as the hand withdraws',()=>{
 const start=trainingPlacementPose(0,radius), contact=trainingPlacementPose(TRAINING_RESPOT_MS*.6,radius),end=trainingPlacementPose(TRAINING_RESPOT_MS,radius);
 assert.ok(!start.landed&&start.dy<-radius&&start.scale>1);
 assert.ok(contact.landed&&!contact.done&&contact.handOpacity>0);
 assert.deepEqual([contact.dx,Math.abs(contact.dy),contact.scale],[0,0,1]);
 assert.ok(end.landed&&end.done);
 assert.equal(end.handOpacity,0);
 assert.ok(end.handDx>contact.handDx);
});
