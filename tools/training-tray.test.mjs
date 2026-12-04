import test from 'node:test';
import assert from 'node:assert/strict';
import {createTrainingTray,trayPairAvailable,traySlotName} from '../training-tray.js';

const keys=['cue','one','two',...Array.from({length:13},(_,i)=>'ball'+(i+3))];
function fill(tray,layout){
 for(let i=0;i<8;i++){
  const id=tray.candidate(i,layout,keys);
  assert.ok(id);
  assert.equal(tray.place(i,id),true);
  layout[id]=[i,i];
 }
}
test('four pairs draw only unused physical balls without replacing anything on the table',()=>{
 const t=createTrainingTray(),layout={cue:[48,82],one:[200,150]};
 assert.equal(t.start(layout),false);
 assert.equal(t.candidate(3,layout,['cue','one']),null);
 fill(t,layout);
 assert.deepEqual(layout.cue,[48,82]);
 assert.deepEqual(layout.one,[200,150]);
 assert.equal(new Set(t.view().ids).size,8);
 assert.equal(t.place(1,t.view().ids[0]),false);
 assert.equal(t.candidate(1,layout,keys),null);
 assert.equal(t.start(layout),true);
 assert.equal(traySlotName(6),'Б4');
 assert.equal(traySlotName(7),'Ц4');
});
test('resolve each assigned cue shot including a miss; unrelated strokes and missing balls handled separately',()=>{
 const t=createTrainingTray(),layout={};
 fill(t,layout);assert.ok(t.start(layout));
 const p=t.active();assert.ok(p.cue);
 assert.equal(t.finish('ball15',[]),false);
 assert.equal(t.finish(p.cue,[]),true);
 assert.deepEqual(t.view().results,['miss']);
 assert.equal(t.view().index,1);
 const missing=t.active().target;delete layout[missing];
 assert.equal(trayPairAvailable(t.active(),layout),false);
 assert.equal(t.candidate(3,layout,keys),missing);
 assert.equal(t.skip(),true);
 assert.equal(t.finish(t.active().cue,[t.active().target]),true);
 assert.equal(t.finish(t.active().cue,[]),true);
 assert.equal(t.active(),null);
 assert.equal(t.start(layout),false);
 layout[missing]=[0,0];
 assert.equal(t.start(layout),true);
 assert.equal(t.view().index,0);
});
