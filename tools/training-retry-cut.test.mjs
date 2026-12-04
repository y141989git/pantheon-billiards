import test from 'node:test';
import assert from 'node:assert/strict';
import {MODEL,cutAim,pocketAim,pocketGeometry,makeWorld,strike,step} from '../physics-russian.js';
import {firstShotContact,trainingRetryCut,trainingRetryGoal} from '../miss-review.js';

const start={cue:[1.03,1.08],one:[1.5,.23]},balls=Object.entries(start).map(([id,[x,y]])=>({id,x,y}));
const goal={striker:'cue',expectedTarget:'one',target:'one',goalPocket:'TM',goalTarget:'one'};
const p=pocketGeometry(MODEL).find(p=>p.id==='TM'),ideal=pocketAim(start,'cue','one',[p.x,p.y],MODEL.radius).offset;
function play(shotBalls,angle,power=2.1){
 const w=makeWorld(shotBalls,MODEL);strike(w,'cue',angle,power);while(w.running)step(w);return w;
}
const angle=offset=>cutAim(start.cue,start.one,MODEL.radius,offset).angle;

for(const [delta,word] of [[-.16,'перерезал'],[.10,'недорезал']]){
 test('training retry labels a real signed-cut miss correctly: '+word,()=>{
  const w=play(balls,angle(ideal+delta));
  const result=trainingRetryCut(w,goal,start);
  const measured=firstShotContact(w,'cue').cut;
  assert.equal(result.pocket,'TM');
  assert.equal(result.text,'Прошлая резка: '+Math.round((1-Math.abs(measured))*100)+'% · '+word);
  assert.notEqual(result.text,'Прошлая резка: '+Math.round((1-Math.abs(ideal))*100)+'% · '+word);
  assert.equal(trainingRetryCut(w,{striker:'cue',target:'one'},start),null,'other observed pockets are not a called target');
 });
}

test('relevant jaw and no contact are real events, not estimates of thick or thin cut',()=>{
 const jawStart={cue:[1.77,.93],one:[1.77,.14]};
 const w=play(Object.entries(jawStart).map(([id,[x,y]])=>({id,x,y})),-Math.PI/2,3);
 assert.match(trainingRetryCut(w,goal,jawStart).text,/100% · касание губки/);
 const short=play(balls,angle(ideal),.04);
 assert.match(trainingRetryCut(short,goal,start).text,/не измерена · не было касания/);
 const other={kind:'pocket',ids:['one'],pocket:'TR'};
 assert.match(trainingRetryCut({...w,events:[...w.events,other]},goal,jawStart).text,/другая луза/);
 assert.equal(trainingRetryCut({...w,events:[...w.events,{...other,pocket:'TM'}]},goal,jawStart),null);
 assert.equal(trainingRetryGoal({striker:'cue',target:'one',intent:{nominal:[
  {id:'cue',pocket:'TM'},{id:'one',pocket:'BR'}]}}),null);
});
