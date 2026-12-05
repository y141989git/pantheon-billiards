import test from 'node:test';
import assert from 'node:assert/strict';
import {normalizeAiReality,aiShotReality,preserveAiRun} from '../ai-match-state.js';
test('mixed is the default, resolves to real solver modes and never overrides explicit settings',()=>{
 assert.equal(normalizeAiReality(undefined),'mixed');
 assert.equal(aiShotReality('exact',{kind:'creative'},0),'exact');
 assert.equal(aiShotReality('realistic',{kind:'break-self'},1),'realistic');
 assert.equal(aiShotReality('mixed',{kind:'self',power:2.8},.15),'realistic');
 assert.equal(aiShotReality('mixed',{kind:'self',power:2.8},.87),'exact');
 assert.equal(aiShotReality('mixed',{kind:'break-self',power:4.4},.38),'exact');
 assert.equal(aiShotReality('mixed',{kind:'creative',power:4.4},.38),'realistic');
});
test('only a still-playable saved match resumes; other practice positions stay independent',()=>{
 assert.equal(preserveAiRun({score:2,complete:false},{mode:'pyramid',ballsRemaining:10}),true);
 assert.equal(preserveAiRun({score:2,complete:false},{mode:'free',ballsRemaining:10}),false);
 assert.equal(preserveAiRun({score:8,complete:true},{mode:'pyramid',ballsRemaining:10}),false);
 assert.equal(preserveAiRun({score:2,complete:false},{mode:'pyramid',ballsRemaining:1}),false);
});
