import test from 'node:test';
import assert from 'node:assert/strict';
import {coachReviewShot,prepareCoachReview,findCoachReviewMiss,coachReviewOpenPot} from '../coach-review-shot.js';
const balls=[{id:'cue',x:.70,y:.47},{id:'two',x:.24,y:.16}];
const attack={kind:'object',striker:'cue',target:'two',pocket:'TL',angle:-2.54399709808626,power:1.5,side:0,vertical:.2};
const proposal={...attack,kind:'safety',pocket:null,power:.2,vertical:0};
test('same initial table: trainer safety, intended attack and deterministic near miss',()=>{
 const review=prepareCoachReview(balls,{}, {proposal,attack});
 assert.equal(review.riskOf,'user');
 assert.equal(review.main.world.potted.length,0);
 assert.equal(review.main.world.events.find(e=>e.kind==='ball').ids.includes('two'),true);
 const miss=findCoachReviewMiss(balls,{},review.risk);
 assert.ok(miss?.deltaAngle);
 assert.equal(miss.world.potted.length,0);
 assert.notDeepEqual(miss.world.balls.map(b=>[b.x,b.y]),review.main.world.balls.map(b=>[b.x,b.y]));
 const exposed=coachReviewOpenPot(miss.world,'cue','free');
 assert.equal(exposed?.target,'cue');
 assert.equal(exposed?.pocket,'TL');
 assert.equal(coachReviewOpenPot(miss.world,'cue','moscow')?.striker==='two',false);
});
test('a reply cannot invent a pot, and a bad payload cannot open a simulated shot',()=>{
 assert.equal(coachReviewShot({...attack,power:Infinity}),null);
 assert.equal(coachReviewShot({...attack,pocket:'HOME'}),null);
 assert.equal(coachReviewShot({...attack,side:.50,vertical:.50}),null);
 assert.equal(prepareCoachReview(balls,{}, {proposal:{...attack,angle:0},attack}),null);
 assert.equal(prepareCoachReview(balls,{}, {proposal})?.risk,null);
});
