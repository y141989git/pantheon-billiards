import test from 'node:test';
import assert from 'node:assert/strict';
import {equipmentPhysics} from '../equipment-profiles.js';
import {cutAim,makeWorld,strike,step,pocketGeometry} from '../physics-russian.js';
import {cueStopZone} from '../stop-zone.js';
import {nearPocketPreviewMisses,pocketEntryPredictions,previewMissReason} from '../pocket-entry.js';

test('adjacent 53% jaw miss and 57% pot are distinguished by full nominal replay',()=>{
 const pixels={ball15:[520,538],one:[800,380],two:[1229,414],ball3:[1476,478],ball4:[801,610],
    ball5:[707,632],ball6:[694,763],ball7:[360,703],ball8:[408,721]};
 const balls=Object.entries(pixels).map(([id,[x,y]])=>({id,x:(x-95)/1415*3.5,y:(y-146)/710*1.75}));
 const cfg=equipmentPhysics({ballSet:'super-pro-67'}),pair=['ball15','one'];
 const angles=[-.47,-.43].map(offset=>cutAim([balls[0].x,balls[0].y],[balls[1].x,balls[1].y],cfg.radius,offset).angle);
 for(const [i,angle] of angles.entries()){
  const w=makeWorld(balls,cfg);strike(w,'ball15',angle,3.31,.0125/cfg.radius,0);
  while(w.running)step(w);
  const hits=pocketEntryPredictions(w.events),misses=nearPocketPreviewMisses(w,'ball15');
  const miss=previewMissReason(misses,hits,null,pair);
  const stop=cueStopZone(balls,'ball15',angle,3.31,.0125/cfg.radius,0,cfg,false,'one');
  assert.deepEqual(stop.nearPocketMisses.map(({kind,id,pocket})=>[kind,id,pocket]),misses.map(({kind,id,pocket})=>[kind,id,pocket]));
  if(i===0){
   assert.deepEqual([miss.id,miss.pocket,miss.kind],['ball15','TM','jaw']);
   assert.ok(hits.some(e=>e.id==='ball4'),'an incidental third-ball pot must not suppress the relevant cue miss');
  }else{
   assert.equal(miss,null);
   assert.ok(hits.some(e=>e.id==='ball15'&&e.pocket==='TM'));
  }
 }
});

test('rejects unfinished aim, unrelated ball and departing endpoint; reports an actual short roll',()=>{
 const c=equipmentPhysics(),pockets=pocketGeometry(c),p=pockets.find(p=>p.id==='TM');
 const ball={id:'cue',x:p.x,y:p.y+.07,potted:false,distance:.30};
 const events=[{kind:'jaw',ids:['unrelated'],pocket:'TM'}];
 const src={c,balls:[ball],pockets,events,termination:'rest'};
 assert.deepEqual(nearPocketPreviewMisses({...src,termination:'time-limit'},'cue',{cue:[[p.x,p.y+.10]]}),[]);
 assert.deepEqual(nearPocketPreviewMisses(src,'cue',{cue:[[p.x,p.y+.03]]}),[]);
 const misses=nearPocketPreviewMisses(src,'cue',{cue:[[p.x,p.y+.10]]});
 assert.deepEqual(misses.map(x=>[x.kind,x.pocket]),[['short','TM']]);
 assert.equal(previewMissReason(misses,[{id:'one',pocket:'TR'}],null,['cue','one']),null);
 assert.equal(previewMissReason(misses,[{id:'one',pocket:'TR'}],{id:'cue',pocket:'TM'},['cue','one'])?.kind,'short');
});
