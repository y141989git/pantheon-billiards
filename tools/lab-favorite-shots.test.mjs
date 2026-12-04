import test from 'node:test';
import assert from 'node:assert/strict';
import {favoriteSnapshot,favoriteSignature} from '../lab-favorite-shots.js';
import {recordShot,HISTORY_LIMIT} from '../workspace-state.js';

const keys=['cue','one','two'];
const shot={layout:{cue:[120,150],one:[268,230]},striker:'cue',target:'one',heading:.23,
 side:.1,vertical:.2,power:2.5,ballSet:'super-pro-67',params:{roll:.019,slide:.20},
 execution:{angle:.231,power:2.54,side:.09,vertical:.22,seed:80,params:{slide:.21,roll:.02}}};
test('favorite only accepts a replayable confirmed launch',()=>{
 assert.equal(favoriteSnapshot({before:shot},keys),shot);
 assert.equal(favoriteSnapshot({before:{...shot,cancelled:true}},keys),null);
 assert.equal(favoriteSnapshot({before:{...shot,execution:null}},keys),null);
 assert.equal(favoriteSnapshot({before:{...shot,striker:'two'}},keys),null);
 const handThrow={vx:.31,vy:-.8,curve:.02,spin:.2};
 const hand={...shot,execution:{angle:.34,power:0,side:0,vertical:0,handThrow}};
 assert.equal(favoriteSnapshot({before:hand},keys),hand);
 assert.equal(favoriteSnapshot({before:{...hand,execution:{...hand.execution,handThrow:{vx:0,vy:0,curve:0,spin:0}}}},keys),null);
});
test('deduplicate identical actual strokes, but keep a different variation or starting point',()=>{
 const clone=structuredClone(shot);
 clone.historyId='another event';clone.execution.seed=200;clone.params={slide:.20,roll:.019};
 assert.equal(favoriteSignature(clone),favoriteSignature(shot));
 const altered=structuredClone(shot);altered.execution.power=2.541;
 assert.notEqual(favoriteSignature(shot),favoriteSignature(altered));
 const moved=structuredClone(shot);moved.layout.one[1]++;
 assert.notEqual(favoriteSignature(shot),favoriteSignature(moved));
});
test('a saved snapshot remains replayable once normal history evicts it',()=>{
 let history=recordShot([], {before:shot,after:shot});
 const saved=structuredClone(favoriteSnapshot(history.at(-1),keys));
 for(let n=0;n<HISTORY_LIMIT;n++)history=recordShot(history,{before:{...shot,historyId:'later-'+n},after:shot});
 assert.ok(history.every(e=>e.before.historyId));
 assert.deepEqual(saved,shot);
});

import {favoriteOutcome} from '../favorite-shot-kind.js';
const contact=(...ids)=>({kind:'ball',ids});
const rail=id=>({kind:'rail',ids:[id]});
const jaw=id=>({kind:'jaw',ids:[id]});
const pot=id=>({kind:'pocket',ids:[id],pocket:'tl'});
test('favorite kinds follow actual contacts and pots, not the aimed ball',()=>{
 const hit=contact('cue','one');
 const check=(kind,events)=>assert.equal(favoriteOutcome(events,'cue','rest').kind,kind);
 check('object',[hit,jaw('one'),pot('one')]);
 check('self',[hit,rail('cue'),pot('cue')]);
 check('third',[hit,contact('one','two'),pot('two')]);
 check('duplet',[hit,rail('one'),pot('one')]);
 check('abricol',[rail('cue'),hit,pot('cue')]);
 check('abricol',[rail('cue'),hit,pot('one')]);
 check('scratch',[rail('cue'),pot('cue')]);
 check('miss',[hit,rail('cue')]);
 assert.deepEqual(favoriteOutcome([hit,pot('one'),pot('cue')],'cue','rest').pots,
  [{kind:'object',pocket:'tl'},{kind:'self',pocket:'tl'}]);
 assert.equal(favoriteOutcome([hit],'cue','time-limit').kind,'unknown');
});
