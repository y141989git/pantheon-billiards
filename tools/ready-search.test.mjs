import {test} from 'node:test';
import assert from 'node:assert/strict';
import {matchesReadySearch as matches} from '../ready-setups.js';
test('search combines title, keywords and numbered exercises',()=>{
 assert.ok(matches('клап-штос №109','Клапштос с подкатом',109));
 assert.ok(matches('пул борт','борт для пула'));
 assert.ok(matches('тяжелый','тяжёлый'));
 assert.ok(matches('винт железо', 'под железо',['винт','угол']));
 assert.equal(matches('№10','№109'),false);
 assert.equal(matches('свояк','чужой без винта'),false);
});
