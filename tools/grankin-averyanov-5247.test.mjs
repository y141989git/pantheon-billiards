import test from 'node:test';
import assert from 'node:assert/strict';
import {compareChainRailPot} from './grankin-averyanov-5247.mjs';

test('compound contact agrees on rail order without supplying a false rail input speed',()=>{
 const d=compareChainRailPot(),q=d.cases.find(q=>q.window==='wide'&&q.roll===1&&q.side===0);
 const [early,late]=d.observed.contact;
 assert.equal(d.observed.cIsolatedIncoming,null);
 assert.ok(q.contact>=early&&q.cRail>=q.contact&&q.cRail<=late);
 assert.ok(Math.abs(q.cPost.fit.speed-d.observed.cAfter.speed)<.10);
 assert.equal(d.observed.actualPocket,'BR');
 assert.equal(q.potted,null);
});
