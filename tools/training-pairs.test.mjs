import test from 'node:test';
import assert from 'node:assert/strict';
import {createTrainingPairs,pairAvailable} from '../training-pairs.js';

test('train with distinct bitoks on one table, advance only on the assigned ball with the assigned striker',()=>{
 const d=createTrainingPairs();
 assert.equal(d.start(),false);
 assert.equal(d.save('cue','cue'),false);
 assert.equal(d.save('cue','one'),true);
 assert.equal(d.save('cue','one'),false);
 assert.equal(d.save('two','ball3'),true);
 assert.equal(d.start(),true);
 assert.equal(d.save('two','one'),false);
 assert.deepEqual(d.active(),{cue:'cue',target:'one'});
 assert.equal(d.finish('cue',[]),false);
 assert.equal(d.finish('cue',['ball3']),false);
 assert.equal(d.finish('two',['one']),false);
 assert.equal(d.finish('cue',['one']),true);
 assert.deepEqual(d.active(),{cue:'two',target:'ball3'});
 assert.equal(d.finish('two',['ball3']),true);
 assert.equal(d.active(),null);
 assert.deepEqual(d.view().results,['potted','potted']);
 assert.equal(d.start(),true);
 assert.equal(d.view().index,0);
});

test('edit and reorder pairs, resume after pause, and explicitly skip a missing pair',()=>{
 const d=createTrainingPairs();
 d.save('cue','one');d.save('two','ball3');d.save('ball4','ball5');
 assert.equal(d.move(0,1),true);
 assert.equal(d.save('cue','ball6',1),true);
 assert.equal(d.remove(2),true);
 assert.equal(d.start(),true);
 assert.equal(pairAvailable(d.active(),{two:[0,0]}),false);
 assert.equal(d.skip(),true);
 assert.equal(d.pause(),true);
 assert.equal(d.active(),null);
 assert.equal(d.start(),true);
 assert.deepEqual(d.active(),{cue:'cue',target:'ball6'});
 assert.equal(pairAvailable(d.active(),{cue:[0,0],ball6:[1,1]}),true);
 assert.deepEqual(d.view().results,['skipped']);
});
