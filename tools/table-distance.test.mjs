import test from 'node:test';
import assert from 'node:assert/strict';
import {formatTableDistance} from '../table-distance.js';
import {formatSideDistance} from '../side-projection.js';
test('table readouts use centimetres through one metre, then metres', () => {
 assert.equal(formatTableDistance(.57), '57 см');
 assert.equal(formatTableDistance(.998), '99,8 см');
 assert.equal(formatTableDistance(1), '100 см');
 assert.equal(formatTableDistance(1.75), '1,75 м');
 assert.equal(formatTableDistance(2), '2 м');
 assert.equal(formatTableDistance(null), '—');
 assert.equal(formatSideDistance(.57,.57/.067), '57 см (8,5 шаров)');
 assert.equal(formatSideDistance(1.75,1.75/.067), '1,75 м (26,1 шаров)');
});
