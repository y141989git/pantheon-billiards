import test from 'node:test';
import assert from 'node:assert/strict';
import {createTrainingTray,trayPairAvailable,traySlotName,trainingTrayPreferredSpot} from '../training-tray.js';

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
 assert.equal(traySlotName(7),'П4');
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
 assert.equal(t.start(layout),true);
 assert.equal(t.view().index,0);
 assert.equal(t.view().total,3); // Replay only the three still-complete pairs.
 layout[missing]=[0,0];
});

test('two or three complete pairs start in stable slot order, excluding partial and empty pairs',()=>{
 const t=createTrainingTray(),layout={};
 const put=i=>{const id=t.candidate(i,layout,keys);assert.ok(t.place(i,id));layout[id]=[i,i];};
 for(const i of [0,1,2,4,5])put(i);
 assert.deepEqual(t.completePairs(layout),[0,2]);
 assert.equal(t.start(layout),true);
 assert.deepEqual([t.view().index,t.view().attempt,t.view().total],[0,0,2]);
 assert.equal(t.candidate(3,layout,keys),null); // A started queue cannot acquire a third pair.
 t.finish(t.active().cue,[]);
 assert.deepEqual([t.view().index,t.view().attempt],[2,1]);
 assert.equal(t.pause(),true);
 assert.equal(t.start(layout),true);
 assert.deepEqual([t.view().index,t.view().attempt,t.view().total],[2,1,2]);
 t.finish(t.active().cue,[t.active().target]);
 assert.equal(t.view().phase,'complete');
 put(3);
 assert.deepEqual(t.completePairs(layout),[0,1,2]);
 assert.equal(t.start(layout),true);
 assert.equal(t.view().total,3);
 assert.equal(t.view().index,0);
});

test('default click positioning keeps each numbered pair in a separated lane',()=>{
 const f={x:52,y:53,w:684,h:342},spot=i=>trainingTrayPreferredSpot(i,f);
 for(let i=0;i<8;i+=2){
  const cue=spot(i),target=spot(i+1);
  assert.equal(cue[0],target[0]);
  assert.ok(cue[1]>target[1]);
  if(i>=2)assert.equal(cue[0]-spot(i-2)[0],f.w/4);
  assert.ok(cue[0]>f.x&&cue[0]<f.x+f.w);
 }
});
