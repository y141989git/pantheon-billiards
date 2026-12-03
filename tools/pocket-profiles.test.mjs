import test from 'node:test';
import assert from 'node:assert/strict';
import {equipmentPhysics} from '../equipment-profiles.js';
import {roundedPocketJaw} from '../pocket-jaws.js';
import {MODEL,cutAim,makeWorld,pocketGeometry,step,strike,strikeAtSpeed} from '../physics-russian.js';
import {DEFAULT_POCKET_PROFILE,POCKET_PROFILE_ORDER,POCKET_PROFILES,getPocketProfile,normalizePocketProfile,pocketProfileParams} from '../pocket-profiles.js';

const ball67=equipmentPhysics({ballSet:'super-pro-67'});
function play(fixture,profile){
 const w=makeWorld(fixture.layout,{...ball67,...pocketProfileParams(profile),railCueAssist:true,maxTime:2});
 const send=fixture.speed===undefined?strike:strikeAtSpeed;
 send(w,'cue',fixture.angle,fixture.speed??fixture.power,fixture.vertical??0,fixture.side??0);
 while(w.running)step(w);
 const first=w.events.find(e=>e.kind==='ball');
 assert.ok(first?.ids.includes('cue')&&first.ids.includes('one'),'must first strike the named object ball');
 return w.events.some(e=>e.kind==='pocket'&&e.pocket===fixture.pocket&&e.ids.includes(fixture.ball));
}
const outcomes=fixtures=>POCKET_PROFILE_ORDER.map(profile=>fixtures.map(fixture=>play(fixture,profile)));

test('pocket profiles preserve baseline, with real fillets only in worn profile',()=>{
 assert.equal(DEFAULT_POCKET_PROFILE,'normal');
 assert.equal(normalizePocketProfile('not-a-profile'),'normal');
 assert.equal(normalizePocketProfile(Object.create(null)),'normal');
 assert.equal(getPocketProfile('normal').corner,MODEL.corner);
 assert.equal(getPocketProfile('normal').middle,MODEL.middle);
 assert.ok(Object.isFrozen(POCKET_PROFILES));
 for(const [id,corner,middle] of [['strict',71,81],['normal',72,82],['worn',79,90]]){
  const params=pocketProfileParams(id);
  assert.deepEqual(params,{pocketProfile:id,corner:corner/1000,middle:middle/1000,...(id==='worn'?{jawRound:.0035}:{})});
  const w=makeWorld([],{...ball67,...params}),g=pocketGeometry(w.c);
  assert.equal(w.c.radius,ball67.radius);
  assert.equal(w.c.jawFlare,MODEL.jawFlare);
  assert.equal(w.c.jawDepth,MODEL.jawDepth);
  assert.equal(w.c.railRestitution,MODEL.railRestitution);
  for(const p of g)assert.equal(2*p.m,p.id.endsWith('M')?middle/1000:corner/1000);
 }
});

test('same oblique corner cuts: normal admits one more real object-ball shot than strict, worn one more than normal',()=>{
 // Approach is 25 degrees from the long cushion. The cue hits the white
 // head-on; only the lateral offset of the same approach differs.
 const angle=-155*Math.PI/180,u=[Math.cos(angle),Math.sin(angle)];
 const fixture=offset=>{
  const d=.47,apex=.025455844,x=apex-u[0]*d+u[1]*offset,y=apex-u[1]*d-u[0]*offset;
  return {layout:[{id:'cue',x:x-.23*u[0],y:y-.23*u[1]},{id:'one',x,y}],angle,speed:1.8,pocket:'TL',ball:'one'};
 };
 assert.deepEqual(outcomes([0,-.001,-.003,-.008].map(fixture)),[
  [true,false,false,false],[true,true,false,false],[true,true,true,false]
 ]);
});

test('same bottom-middle draw in-offs: physical aperture changes whether the cue ball falls',()=>{
 const layout=[{id:'cue',x:2.365,y:1.56},{id:'one',x:1.77,y:1.365},{id:'two',x:.76,y:.85}];
 const fixture=cut=>({layout,angle:cutAim([2.365,1.56],[1.77,1.365],ball67.radius,cut).angle,
  power:3.45,vertical:-.6,side:.25,pocket:'BM',ball:'cue'});
 assert.deepEqual(outcomes([-.301,-.294,-.309,-.4].map(fixture)),[
  [true,false,false,false],[true,true,false,false],[true,true,true,false]
 ]);
});

test('worn-only analytic lip extrema retain the actual 79/90 mm throat and match simulator contacts',()=>{
 const cfg={...MODEL,...pocketProfileParams('worn')},w=makeWorld([],cfg);
 assert.equal(getPocketProfile('worn').label,'Ведро');
 assert.equal(w.railsGeometry.filter(r=>r.kind==='rail').length,6);
 for(const p of w.pockets){
  const pair=[-1,1].map(sign=>{
   const lip=roundedPocketJaw(p,sign,cfg),{points,tip,railTangent,jawTangent,rear}=lip;
   assert.equal(points[0],railTangent);
   assert.equal(points.at(-2),jawTangent);
   assert.equal(points.at(-1),rear);
   assert.ok(points.includes(tip));
   const toMouth=pt=>sign*((pt[0]-p.x)*p.tx+(pt[1]-p.y)*p.ty);
   assert.ok(Math.abs(toMouth(tip)-p.m)<1e-12);
   assert.ok(points.every(pt=>toMouth(pt)>=p.m-1e-12));
   assert.ok(w.railsGeometry.some(g=>g.kind==='rail'&&[0,2].some(i=>g.s[i]===railTangent[0]&&g.s[i+1]===railTangent[1])));
   for(let i=1;i<points.length;i++){
    const expected=[...points[i-1],...points[i]];
    assert.ok(w.railsGeometry.some(g=>g.pocket===p.id&&g.s.every((v,k)=>v===expected[k])));
   }
   for(let i=1;i<points.length-1;i++){
    const a=points[i-1],b=points[i],c=points[i+1],ux=b[0]-a[0],uy=b[1]-a[1],vx=c[0]-b[0],vy=c[1]-b[1];
    assert.ok(Math.abs(Math.atan2(ux*vy-uy*vx,ux*vx+uy*vy))<Math.PI/12+1e-12);
   }
   return tip;
  });
  assert.ok(Math.abs(Math.hypot(pair[0][0]-pair[1][0],pair[0][1]-pair[1][1])-2*p.m)<1e-12);
 }
 const normal=makeWorld([],pocketProfileParams('normal')).railsGeometry;
 assert.deepEqual(normal,makeWorld([]).railsGeometry);
 assert.deepEqual(normal,makeWorld([],{...pocketProfileParams('normal'),jawRound:.0035}).railsGeometry);
 assert.equal(makeWorld([],pocketProfileParams('strict')).railsGeometry.length,18);
});
