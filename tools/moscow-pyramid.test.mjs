import test from 'node:test';
import assert from 'node:assert/strict';
import {insideMoscowHouse,moscowRestartHouse,validMoscowPlacement,moscowCuePlacement,moscowContact,moscowOutcome} from '../moscow-pyramid.mjs';
const c={width:3.5,height:1.75,radius:.0335},W=c.width;
const ball=(id,x,y=.875)=>({id,x,y});
const hit=(object,cueX,x)=>({kind:'ball',ids:['cue',object],centers:{cue:[cueX,.875],[object]:[x,.875]}});
const pot=id=>({kind:'pocket',ids:[id]});
const rail={kind:'rail',ids:['cue']};

test('house line is outside, and opposite house is temporary only while all remaining objects are in original house',()=>{
 assert.equal(insideMoscowHouse(.875,'left',W),false);
 assert.equal(insideMoscowHouse(2.625,'right',W),false);
 assert.equal(moscowRestartHouse([ball('cue',3),ball('one',.50),ball('two',.87)],W),'right');
 assert.equal(moscowRestartHouse([ball('cue',3),ball('one',.875)],W),'left');
});
test('placement stays in the chosen house and avoids other balls',()=>{
 const blockers=[ball('one',W*.18),ball('two',.4)];
 const left=moscowCuePlacement(blockers,c,'left'),right=moscowCuePlacement(blockers,c,'right');
 assert.notDeepEqual(left,[W*.18,.875]);
 assert.equal(validMoscowPlacement(W*.18,.875,blockers,c,'left'),false);
 assert.equal(validMoscowPlacement(...left,blockers,c,'left'),true);
 assert.equal(validMoscowPlacement(...right,blockers,c,'right'),true);
 assert.equal(validMoscowPlacement(...right,blockers,c,'left'),false);
});
test('actual events reject premature in-house contact; rail then valid outside contact counts',()=>{
 assert.equal(moscowContact([hit('one',.7,.76),hit('two',1.05,1.1)],'left',W).index,-1);
 assert.equal(moscowContact([rail,hit('one',.9,.86),hit('two',1.05,1.1)],'left',W).index,2);
 assert.equal(moscowContact([rail,hit('one',.9,.86)],'left',W).index,-1);
 assert.equal(moscowContact([rail,hit('one',2.50,2.60)],'right',W).index,1);
 assert.equal(moscowContact([pot('cue'),hit('one',1,1.05)],'left',W).index,-1);
 assert.equal(moscowContact([hit('one',.7,.76)],null,W).index,0);
});
test('after contact ordinary pot scores; valid self scores once by removing a surviving object',()=>{
 const after=[ball('one',.2),ball('two',.3),{...ball('three',1.2),potted:true}];
 assert.deepEqual(moscowOutcome([hit('three',1.05,1.11),pot('three'),pot('cue'),pot('cue')],after,'left',W),
  {legal:true,reason:null,points:2,objects:['three'],replacement:'one',cuePotted:true});
 assert.equal(moscowOutcome([hit('three',1.05,1.11),pot('three')],after,'left',W).points,1);
 assert.equal(moscowOutcome([hit('one',.7,.76),pot('cue')],after,'left',W).points,0);
 assert.equal(moscowOutcome([hit('three',1.05,1.11),pot('three'),pot('cue')],after.slice(2),'left',W).points,1);
});
