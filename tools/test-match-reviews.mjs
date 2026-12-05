import assert from 'node:assert/strict';
import {test} from 'node:test';
import {clock,matches,sampleStats} from '../match-reviews-data.js';

test('match episodes are uniquely addressable and score snapshots preserve chronology',()=>{
 assert.ok(matches.length>=2);
 assert.equal(new Set(matches.map(m=>m.id)).size,matches.length);
 for(const m of matches){
  assert.equal(new Set(m.episodes.map(e=>e.id)).size,m.episodes.length);
  for(const series of [m.episodes,m.scoreboard]){
   let before=-1;
   for(const row of series){
    assert.ok(row.time>before && row.time<m.duration);
    before=row.time;
   }
  }
 }
});

test('bank is one ball, points are not balls, missing statistics are unknown',()=>{
 const m=matches.find(x=>x.id==='corona-2020');
 const stal=sampleStats(m,'stalev'), mir=sampleStats(m,'mironova');
 assert.equal(stal.self,1);
 assert.equal(stal.object,null); // unverified red at 15:42 is not counted from a +2 scoreboard change
 assert.equal(mir.object,1);
 assert.equal(mir.miss,1);
 assert.equal(mir.error,null);
 assert.deepEqual(m.scoreboard.at(-1).points,[4,8]);
 assert.equal(m.scoreboard.at(-1).games,undefined);
 assert.ok(Object.values(sampleStats(matches[1],'mironova')).every(x=>x===null));
});

test('source clocks retain an hour and never round out of the selected second',()=>{
 assert.equal(clock(942.4),'15:42');
 assert.equal(clock(4335),'1:12:15');
});
