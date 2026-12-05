import test from 'node:test';
import assert from 'node:assert/strict';
import {createReplayPreshot} from '../replay-preshot.js';

test('starts with cue at aim; presentation pauses before pulling back and reaches zero at contact',()=>{
 const pre=createReplayPreshot({power:3.7,speed:4.1,gap:7,bridgeMM:250,rate:.25});
 assert.equal(pre.gap,7);
 for(let i=0;i<=400;i+=20)pre.advance(i);
 assert.equal(pre.gap,7);
 let far=0,ready=false;
 for(let i=420;i<1900;i+=20){ready=pre.advance(i);far=Math.max(far,pre.gap);if(ready)break;}
 assert.ok(far>150);
 assert.ok(ready);
 assert.equal(pre.gap,0);
});
test('pause and late browser frames do not jump over cue presentation',()=>{
 const pre=createReplayPreshot({power:1,speed:1.9});
 pre.advance(0);pre.advance(20);pre.pause();pre.advance(60_020);
 assert.equal(pre.gap,5);
 assert.equal(pre.ready,false);
 pre.advance(200_000);
 assert.equal(pre.ready,false);
 assert.equal(pre.gap,5);
});

test('replay preserves the longer setup and reaches contact for an in-off',()=>{
 const args={power:2.16,speed:2.4,gap:5,bridgeMM:250,rate:.25};
 const ordinary=createReplayPreshot(args),self=createReplayPreshot({...args,bridgePauseMs:140});
 assert(self.duration>ordinary.duration+140);
 self.seek(480);assert.equal(self.gap,5);self.seek(self.duration-30);assert(self.gap>0);self.seek(self.duration);assert.equal(self.gap,0);
 const match=createReplayPreshot({...args,power:4.5,matchBreak:true});
 assert.equal(createReplayPreshot({...args,power:4.5,matchBreak:true,bridgePauseMs:140}).duration,match.duration);
});
