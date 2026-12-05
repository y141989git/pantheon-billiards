import test from 'node:test';
import assert from 'node:assert/strict';
import {crowdReaction} from '../crowd-reaction.js';
const contact={kind:'ball',ids:['cue','one'],centers:{cue:[.50,.50],one:[.56,.5]},x:.53,y:.50};
const pot=(id='one',pocket='BR',x=1.5,y=.7)=>({kind:'pocket',ids:[id],pocket,x,y});
const rail=(x,y)=>({kind:'rail',ids:['one'],x,y});
const world=(events=[contact,pot()],distance=1,extra={})=>({termination:'rest',events,c:{width:3.5},balls:[{id:'one',distance},{id:'cue',distance:.8}],...extra});
const shot={striker:'cue',expectedTarget:'one'};
const call={...shot,goalTarget:'one',goalKind:'object',goalPocket:'BR'};
test('expected clean direct pot snaps; measured long planned travel claps',()=>{
 assert.equal(crowdReaction(world(),shot),'snap');
 assert.equal(crowdReaction(world(undefined,2.7),call),'clap');
 assert.equal(crowdReaction(world(undefined,2.7),shot),'snap');
 assert.equal(crowdReaction(world(undefined,2.7),{...shot,crowdAim:{ball:'one',pocket:'BR'}}),'clap');
 assert.equal(crowdReaction(world(undefined,2.7),{...shot,crowdAim:{ball:'one',pocket:'TL'}}),null);
});
test('called two-rail pocket cheers; a wrong pocket or lucky bank stays quiet',()=>{
 const bank=world([contact,rail(1,0),rail(3,1.75),pot()]);
 assert.equal(crowdReaction(bank,call),'clap');
 assert.equal(crowdReaction(world([{...rail(1,0),ids:['cue']},contact,rail(3,1.75),pot()]),call),'clap');
 assert.equal(crowdReaction(bank,shot),null);
 assert.equal(crowdReaction(world([contact,pot('one','TL')]),call),null);
 assert.equal(crowdReaction(world([contact,pot('other')]),call),null);
});
test('clean called long in-off cheers, but a delayed scratch suppresses the entire shot',()=>{
 const inoff=world([contact,pot('cue','BR',3.3,1.65)]);
 assert.equal(crowdReaction(inoff,{...call,goalKind:'self'}),'clap');
 assert.equal(crowdReaction(world([contact,pot(),pot('cue','BL')]),call),null);
 assert.equal(crowdReaction(world([pot('cue')]),{...call,goalKind:'self'}),null);
});
test('suppresses faults, unstable termination and throws',()=>{
 assert.equal(crowdReaction(world(),shot,{foul:true}),null);
 assert.equal(crowdReaction(world([contact,pot(),{kind:'cueContact'}]),shot),null);
 assert.equal(crowdReaction(world(undefined,1,{termination:'time-limit'}),shot),null);
 assert.equal(crowdReaction(world(),{...shot,execution:{handThrow:true}}),null);
});

test('each real capture gets one default reaction, even an unplanned object pot',async()=>{
 const {crowdReactionForCapture}=await import('../crowd-reaction.js');
 const close=pot('one'),fluke=pot('other','TL'),w=world([contact,close,fluke]);
 assert.equal(crowdReactionForCapture(w,shot,close),'snap');
 assert.equal(crowdReactionForCapture(w,shot,fluke),'snap');
 assert.equal(crowdReactionForCapture(w,shot,fluke,{foul:true}),null);
 assert.equal(crowdReactionForCapture(w,shot,contact),null);
});
