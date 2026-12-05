import test from 'node:test';
import assert from 'node:assert/strict';
import {planCoachPyramid} from '../auto-pyramid.js';
import {equipmentPhysics} from '../equipment-profiles.js';
import {pocketProfileParams} from '../pocket-profiles.js';
import {predict} from '../physics-russian.js';

// Pixel centers approximated from the supplied image; no private image stored.
const balls=[[362,417],[292,257],[152,493],[308,378],[237,328],[249,320],[712,204],[400,244],[323,463],[533,434]]
 .map(([x,y],i)=>({id:'b'+(i+2),x:3.5*(x-75)/752,y:1.75*(y-139)/375}));
const config={...equipmentPhysics({ballSet:'super-pro-67'}),...pocketProfileParams('normal'),
 rubberCompression:.002,cueElevation:0,squirtDegrees:1.8,swerveElevation:3.2,railPowerLimit:true};
const code=x=>[x.striker,x.target,x.pocket,x.kind];
test('post-pot free coach ranks a short alien and a distinct verified in-off',()=>{
 const choices=planCoachPyramid([balls,config,'free']);
 assert.deepEqual(choices.map(code),[['b5','b9','TM','object'],['b9','b2','BM','self']]);
 const alt=choices[1];
 assert(alt.side>0&&alt.vertical>0);
 const inOff=predict(balls,alt.striker,alt.angle,alt.power,alt.vertical,alt.side,config).world;
 const contact=inOff.events.find(e=>e.kind==='ball');
 const {vx,vy}=contact.before[alt.striker], [nx,ny]=contact.normal;
 const overlap=1-Math.abs(vx*ny-vy*nx)/Math.hypot(vx,vy);
 assert(Math.abs(overlap-.5)<=.045,'the verified standard in-off uses half-ball contact');
 for(const d of [-.0012,.0012]){
  const trial=predict(balls,alt.striker,alt.angle+d,alt.power,alt.vertical,alt.side,config).world;
  assert(trial.events.some(e=>e.kind==='pocket'&&e.pocket===alt.pocket&&e.ids.includes(alt.striker)));
 }
 for(const plan of choices){
  const w=predict(balls,plan.striker,plan.angle,plan.power,plan.vertical,plan.side,config).world;
  const first=w.events.find(e=>e.kind==='ball');
  assert.deepEqual(new Set(first.ids),new Set([plan.striker,plan.target]));
  assert.deepEqual(w.events.filter(e=>e.kind==='pocket').map(e=>[...e.ids,e.pocket]),
   [[plan.kind==='self'?plan.striker:plan.target,plan.pocket]]);
  assert.equal(w.termination,'rest');
 }
});
test('existing negative local rating excludes exactly the matching tactical choice',()=>{
 const [first]=planCoachPyramid([balls,config,'free']);
 const alternatives=planCoachPyramid([balls,config,'free',null,[code(first)]]);
 assert(alternatives.length>0&&alternatives.length<=2);
 assert(alternatives.every(x=>code(x).join()!==code(first).join()));
});
test('empty table and an illegal Moscow pair do not invent a choice',()=>{
 assert.deepEqual(planCoachPyramid([[balls[0]],config]),[]);
 assert.deepEqual(planCoachPyramid([balls,config,'moscow']),[]);
});
test('without an allowed pot, recommend a simulated safety rather than an arbitrary direction',()=>{
 const a={id:'a',x:.2,y:.35},b={id:'b',x:.4,y:.62};
 const declined=['TL','TM','TR','BL','BM','BR'].flatMap(p=>['object','self'].flatMap(kind=>[['a','b',p,kind],['b','a',p,kind]]));
 const [shot]=planCoachPyramid([[a,b],config,'free',null,declined]);
 assert.equal(shot?.kind,'safety');
 assert.equal(shot.pocket,null);
 const w=predict([a,b],shot.striker,shot.angle,shot.power,shot.vertical,shot.side,config).world;
 assert.equal(w.termination,'rest');
 assert.deepEqual(w.potted,[]);
 assert.deepEqual(w.events.filter(e=>e.kind==='ball').map(e=>[...e.ids].sort()),[['a','b']]);
 const cue=w.balls.find(x=>x.id===shot.striker),other=w.balls.find(x=>x.id===shot.target);
 assert(Math.hypot(cue.x-other.x,cue.y-other.y)>=.48);
});

test('after cue change keep #10, find a gentle-cut object and the active top-right in-off into #1',()=>{
 const table=[[530,832,'ball10'],[418,394,'ball4'],[391,615,'ball6'],[412,603,'ball7'],[1156,415,'ball8'],[593,759,'ball9'],[869,786,'ball11']]
  .map(([x,y,id])=>({id,x:(x-130)/1212*3.5,y:(y-310)/606*1.75}));
 const shotOptions=planCoachPyramid([table,config,'free',null,[],'ball10']);
 assert.equal(shotOptions.length,2);
 assert(shotOptions.every(s=>s.striker==='ball10'));
 assert.equal(shotOptions[0].kind,'object');
 assert(shotOptions[0].power>=3&&shotOptions[0].power<=3.5);
 const arc=shotOptions.find(s=>s.railArc);
 assert.equal(arc?.target,'ball4');assert.equal(arc.pocket,'TL');
 assert(arc.side>0&&arc.vertical>0&&arc.power>=3.25);
 const w=predict(table,arc.striker,arc.angle,arc.power,arc.vertical,arc.side,config).world;
 assert.deepEqual(w.events.find(e=>e.kind==='ball')?.ids,['ball10','ball4']);
 assert.deepEqual(w.events.filter(e=>e.kind==='pocket').map(e=>[...e.ids,e.pocket]),[['ball10','TL']]);
 assert.equal(w.termination,'rest');

});

test('own preferred pair re-ranks a verified in-off over the default alien',()=>{
 const normal=planCoachPyramid([balls,config,'free']);
 const own=normal.find(p=>p.kind==='self');assert(own);
 const record={position:{rules:'free',striker:own.striker,balls},target:own.target,pocket:own.pocket,kind:'self',rating:'correction'};
 const learned=planCoachPyramid([balls,config,'free',null,[],null,[record]]);
 assert.deepEqual(code(learned[0]),code(own));
 const p=learned[0],w=predict(balls,p.striker,p.angle,p.power,p.vertical,p.side,config).world;
 assert.deepEqual(w.events.filter(e=>e.kind==='pocket').map(e=>[...e.ids,e.pocket]),[[p.striker,p.pocket]]);
});

test('praise transfers to a similar renamed pair, not an unrelated or illegal shot',async()=>{
 const {coachShotPreferences}=await import('../coach-shot-preferences.js');
 const {pocketGeometry,MODEL}=await import('../physics-russian.js');
 const pockets=pocketGeometry(MODEL),p=pockets.find(p=>p.id==='TL');
 const a={id:'one',x:1.04,y:.72},b={id:'two',x:.51,y:.35};
 const prior=coachShotPreferences([{rating:'good',position:{rules:'free',striker:a.id,balls:[a,b]},target:b.id,kind:'object',pocket:p.id}],pockets,'free');
 assert(prior({...a,id:'ball5',x:1.08},{...b,id:'ball6',x:.54},p,'object').weight>.65);
 assert.equal(prior({...a,id:'ball5',x:2.6},{...b,id:'ball6'},p,'object').weight,0);
 assert.equal(prior(a,b,p,'self').weight,0);
});
