import test from 'node:test';import assert from 'node:assert/strict';import {sample,validate,at} from './exercises.js';
test('valid scenario',()=>assert.equal(validate(sample).id,109));test('interpolation',()=>assert.ok(Math.abs(at(sample,1.3).balls.cue[0]-(394+sample.frames[2].balls.cue[0])/2)<1e-8));test('pocket visibility after contact',()=>{assert.equal(at(sample,2.59).balls.one[2],true);assert.equal(at(sample,2.6).balls.one[2],false)});test('invalid chronology',()=>{const e=structuredClone(sample);e.frames[1].t=0;assert.throws(()=>validate(e))});test('bounds',()=>{const e=structuredClone(sample);e.frames[0].balls.cue[0]=-1;assert.throws(()=>validate(e))});
import {equipment,field,ballRadius,cornerTips,middleTips,scale,tableMarkup} from './table.js';import {matches,exerciseTags} from './exercises.js';
test('exact scale and 2:1 field',()=>{assert.equal(field.w/field.h,2);assert.ok(Math.abs(2*ballRadius/scale-equipment.ballDiameter)<1e-10)});
test('pocket throats in scale',()=>{for(const [tips,mm] of [[cornerTips,72],[middleTips,82]])assert.ok(Math.abs(Math.hypot(tips[0][0]-tips[1][0],tips[0][1]-tips[1][1])/scale-mm)<1e-10)});
test('legacy tag and search',()=>{const e=structuredClone(sample);delete e.tags;assert.deepEqual(exerciseTags(e),['клап-штос']);assert.equal(matches(e,'клапштос','клап-штос'),true);assert.equal(matches(e,'','накат'),false);assert.equal(matches(e,'109',''),true)});
test('unknown tag rejected',()=>{const e=structuredClone(sample);e.tags=['other'];assert.throws(()=>validate(e))});
test('table markup includes all balls and zone',()=>{const s=tableMarkup(['cue','one','two']);for(const id of ['cue','one','two','zone','path'])assert.ok(s.includes('id="'+id+'"'));assert.ok(!s.includes('NaN'));});
test('table skins preserve all six standard mouth outlines',()=>{
  const svg=tableMarkup(['cue','one'],{free:true,models:true});
  const paths=[...svg.matchAll(/data-pocket-surface="1" d="([^"]+)"/g)].map(m=>m[1]);
  const skins=['standard','liverpool','match-tv','start','legend-corona'];
  assert.equal(paths.length,6*skins.length);
  for(let i=0;i<paths.length;i+=skins.length){
    for(let j=1;j<skins.length;j++)assert.equal(paths[i+j],paths[i],skins[j]);
  }
  assert.equal((svg.match(/data-pocket-shape=/g)||[]).length,6);
  assert.ok(svg.includes('id="liverpool-felt"'));
  assert.ok(svg.includes('data-table-decor="match-tv" display="none"'));
  assert.ok(svg.includes('id="match-tv-oak"'));
  assert.equal((svg.match(/data-match-tv-cushion=/g)||[]).length,6);
  assert.ok(svg.includes('data-table-decor="start-classic" display="none"'));
  assert.ok(svg.includes('data-rail-furniture="legend-corona"'));
  assert.ok(svg.includes('id="legend-corona-felt"'));
  assert.equal((svg.match(/data-legend-corona-cushion=/g)||[]).length,6);
  assert.equal((svg.match(/data-legend-corona-pocket-rim=/g)||[]).length,6);
  assert.equal((svg.match(/data-felt-wear-pocket=/g)||[]).length,6);
  assert.ok(!tableMarkup(['cue'],{free:true}).includes('liverpool-felt'));
});
import {impactCenter,collision,quadratic,shotAt} from './motion.js';
test('cue appears for yellow then white and disappears',()=>{assert.equal(shotAt(sample,.4).ball,'cue');assert.equal(shotAt(sample,3.8).ball,'two');assert.equal(shotAt(sample,2).ball,'cue')});
test('quadratic bend and endpoints',()=>{assert.deepEqual(quadratic([0,0],[10,0],[5,4],.5),[5,2]);assert.deepEqual(quadratic([0,0],[10,0],[5,4],1),[10,0])});
test('contact is exactly one diameter between centers',()=>{for(const [a,b] of [[sample.frames[2].balls.cue,sample.frames[2].balls.one],[sample.frames[6].balls.two,sample.frames[6].balls.cue]])assert.ok(Math.abs(Math.hypot(a[0]-b[0],a[1]-b[1])-2*ballRadius)<1e-8)});
test('stun ideal tangent and mirrored cut',()=>{const r=collision([1,0],[0,0],[1,-.5]),l=collision([1,0],[0,0],[1,.5]);assert.ok(r.cue[1]>0&&l.cue[1]<0);assert.ok(Math.abs(r.cue[0]*r.object[0]+r.cue[1]*r.object[1])<1e-9)});
test('legacy scenario without shots and curves',()=>{const e=structuredClone(sample);delete e.shots;for(const f of e.frames)delete f.curves;assert.equal(validate(e).id,109);assert.equal(shotAt(e,0),null)});
test('invalid shot rejected',()=>{const e=structuredClone(sample);e.shots[0].ball='invalid';assert.throws(()=>validate(e))});
import {playbackTimeline,strokePhase,BRIDGE,NEAR,FOLLOW,FOLLOW_TIME,playerViewBox} from './motion.js';
import {playerMarkup} from './player.js';
test('one approach, pause, final backswing and contact',()=>{assert.equal(strokePhase(0).gap,BRIDGE);assert.equal(strokePhase(.28).gap,NEAR);assert.equal(strokePhase(.4).gap,NEAR);assert.ok(Math.abs(strokePhase(.8).gap-BRIDGE)<1e-8);assert.equal(strokePhase(1).gap,0)});
test('follow-through 2.5 diameters',()=>{assert.ok(Math.abs(FOLLOW/(2*ballRadius)-2.5)<1e-9);assert.ok(Math.abs(strokePhase(1,FOLLOW_TIME).gap+FOLLOW)<1e-8)});
test('playback extends preparation without changing source',()=>{const before=JSON.stringify(sample),e=playbackTimeline(sample);assert.equal(JSON.stringify(sample),before);assert.ok(Math.abs(e.shots[0].hit-e.shots[0].start-3.2)<1e-8);assert.ok(Math.abs(e.shots[1].hit-e.shots[1].start-3.2)<1e-8);assert.ok(Math.abs(e.frames[2].t-e.frames[1].t-shotProfile(sample,sample.shots[0]).travelFactor)<1e-8);assert.deepEqual(at(e,e.shots[0].hit).balls.cue.slice(0,2),sample.frames[0].balls.cue);assert.equal(shotAt(e,e.shots[1].start+.1).ball,'two')});
test('stick tip at impact and player anchor fixed',()=>{const e=playbackTimeline(sample),s=e.shots[0],a=shotAt(e,s.start),b=shotAt(e,s.hit),c=shotAt(e,s.hit+shotProfile(e,s).followTime);assert.equal(a.ox,b.ox);assert.equal(a.oy,b.oy);assert.ok(Math.hypot(b.x-b.ox,b.y-b.oy)<1e-8);assert.ok(Math.abs(Math.hypot(c.x-c.ox,c.y-c.oy)-FOLLOW)<1e-8)});
test('player illustration and stable framing',()=>{assert.ok(playerMarkup().includes('id="playerGrip"'));const v=playerViewBox(sample).split(' ').map(Number);assert.equal(v.length,4);assert.ok(v.every(Number.isFinite));assert.ok(v[2]>=788&&v[3]>=448);});

import {guideAt,HOLD_TIME} from './motion.js';
test('guide changes only before each impact',()=>{const e=playbackTimeline(sample),[a,b]=e.shots;assert.deepEqual(guideAt(e,0),sample.guide);assert.deepEqual(guideAt(e,a.hit),[]);assert.deepEqual(guideAt(e,b.start-.1),[]);assert.deepEqual(guideAt(e,b.start),[sample.frames[5].balls.two,b.aim]);assert.deepEqual(guideAt(e,b.hit),[])});
test('stance stays through pocket and settle until next stroke',()=>{const e=playbackTimeline(sample),[a,b]=e.shots;const pocket=e.frames.find(f=>f.balls.one[2]===false);assert.equal(shotAt(e,pocket.t+.99).ball,'cue');assert.equal(shotAt(e,b.start-.001).ball,'cue');assert.equal(shotAt(e,b.start).ball,'two');assert.equal(shotAt(e,e.frames.at(-1).t).ball,'two');assert.ok(e.frames.at(-1).t-e.frames.at(-2).t>=HOLD_TIME-1e-8)});
test('extra hold freezes all balls and keeps source unchanged',()=>{const e=playbackTimeline(sample);const [a,b]=e.shots;assert.deepEqual(at(e,b.start-.8).balls,at(e,b.start-.2).balls);assert.equal(sample.frames.at(-1).t,6.3);assert.ok(e.frames.every((f,i)=>!i||f.t>e.frames[i-1].t))});
test('athlete is an unfilled dashed human outline',()=>{const s=playerMarkup();assert.equal((s.match(/fill="none"/g)||[]).length,2);assert.ok(s.includes('stroke-dasharray="27 16"'));for(const id of ['playerHead','playerBody','playerPelvis','playerLegs','playerBridge','playerGrip'])assert.ok(s.includes('id="'+id+'"'));assert.ok(!s.includes('Gradient'));});

import {cueLength,cueMarkup} from './table.js';import {stancePose} from './player.js';
test('1550 mm cue on common table scale',()=>{assert.equal(equipment.cueLength,1550);assert.ok(Math.abs(cueLength/scale-1550)<1e-9);assert.ok(cueMarkup().includes('M-1550'));assert.ok(cueMarkup().includes('id="stick"'))});
test('shoes clear the table frame for each shot',()=>{const e=playbackTimeline(sample);for(const s of e.shots){const shot=shotAt(e,s.start),p=stancePose(shot,scale);for(const [x,y] of [p.leftWorld,p.rightWorld])assert.ok(x<12-28||x>776+28||y<13-28||y>435+28);const next=stancePose(shotAt(e,s.hit),scale);assert.deepEqual(next.left,p.left);assert.deepEqual(next.right,p.right);assert.notEqual(next.gripX,p.gripX)}});

import {contactAt} from './motion.js';
test('contact diagrams are shot-specific and disappear on impact',()=>{const e=playbackTimeline(sample),[a,b]=e.shots;assert.deepEqual(contactAt(e,a.start).point,[0,.15]);assert.equal(contactAt(e,a.hit),null);assert.deepEqual(contactAt(e,b.start).point,[0,0]);assert.equal(contactAt(e,b.start).tentative,true);assert.equal(contactAt(e,b.hit),null)});
test('contact point outside the ball is rejected',()=>{const e=structuredClone(sample);e.shots[0].tipPoint=[1,1];assert.throws(()=>validate(e))});

import {basicInOff,builtIns,mergeLibrary,attemptCount} from './exercises.js';import {guideSegmentsAt} from './motion.js';
test('basic in-off has exact half-ball cut and both contacts',()=>{const e=validate(basicInOff),a=e.frames[0].balls.cue,b=e.frames[2].balls.cue,o=e.frames[2].balls.one,h=e.frames[4].balls.two,k=e.frames[4].balls.one;const u=[b[0]-a[0],b[1]-a[1]],n=[o[0]-b[0],o[1]-b[1]];assert.ok(Math.abs(Math.abs(u[0]*n[1]-u[1]*n[0])/Math.hypot(...u)/(2*ballRadius)-.5)<1e-8);assert.ok(Math.abs(Math.hypot(...n)-2*ballRadius)<1e-8);assert.ok(Math.abs(Math.hypot(k[0]-h[0],k[1]-h[1])-2*ballRadius)<1e-8);assert.equal(e.frames.at(-1).balls.cue[2],false);assert.equal(e.frames.at(-1).balls.two[2],false)});
test('built-ins merge without losing old exercises and in-off tag is automatic',()=>{assert.equal(builtIns.length,2);assert.equal(mergeLibrary([sample]).length,2);assert.ok(exerciseTags({...basicInOff,tags:[]}).includes('свояк'));assert.equal(attemptCount(basicInOff),10);assert.equal(attemptCount(sample),5);assert.equal(guideSegmentsAt(basicInOff,0).length,3);assert.equal(guideSegmentsAt(basicInOff,.8).length,0)});

import {powerProfile,shotProfile,POWER_PROFILES} from './motion.js';
test('four increasing strength profiles with shorter working stroke times',()=>{assert.equal(powerProfile(1.25).level,1);assert.equal(powerProfile(2).level,2);assert.equal(powerProfile(3).level,3);assert.equal(powerProfile(4).level,4);for(let i=1;i<4;i++){assert.ok(POWER_PROFILES[i].backswing>POWER_PROFILES[i-1].backswing);assert.ok(POWER_PROFILES[i].forwardTime<POWER_PROFILES[i-1].forwardTime);assert.ok(POWER_PROFILES[i].travelFactor<POWER_PROFILES[i-1].travelFactor)}});
test('strength retiming preserves original collision geometry',()=>{const e=playbackTimeline(basicInOff),p=shotProfile(e,e.shots[0]);assert.equal(p.level,1);const a=shotAt(e,0);assert.ok(Math.abs(a.gap-p.backswing*scale)<1e-8);const contact=e.frames.find(f=>f.label==='Попадание в полшара');assert.deepEqual(contact.balls,basicInOff.frames[2].balls);assert.ok(Math.abs(contact.t-e.shots[0].hit-p.travelFactor)<1e-8);});
test('right toe on cue axis, left toe ahead and left',()=>{for(const e of builtIns)for(const s of e.shots){const p=stancePose(shotAt(e,s.start),scale);assert.equal(p.right[1],0);assert.ok(p.left[1]<0&&p.left[0]>p.right[0]);for(const [x,y] of [p.leftWorld,p.rightWorld])assert.ok(x<12-28||x>776+28||y<13-28||y>435+28);}});

import {handPose} from './player.js';import {difficultyOf} from './exercises.js';
test('athlete has bridge and grip; grip tracks cue and bridge stays fixed',()=>{const markup=playerMarkup();assert.ok(markup.includes('id="playerBridge"')&&markup.includes('id="playerGrip"'));assert.ok(markup.includes('id="playerBody"')&&markup.includes('id="playerHead"'));assert.ok(markup.includes('id="playerLegs"'));const e=playbackTimeline(sample),s=e.shots[0],a=shotAt(e,s.start),b=shotAt(e,s.hit),x=handPose(a,scale),y=handPose(b,scale);assert.equal(x.bridgeX,y.bridgeX);assert.ok(Math.abs((y.gripX-x.gripX)*scale-a.gap)<1e-8)});
test('difficulty filtering, legacy levels and validation',()=>{assert.equal(difficultyOf(basicInOff),1);assert.equal(difficultyOf(sample),2);assert.ok(matches(basicInOff,'','свояк',1));assert.ok(!matches(basicInOff,'','свояк',2));const e=structuredClone(sample);delete e.difficulty;assert.equal(difficultyOf(e),2);e.difficulty=4;assert.throws(()=>validate(e));});

import {poolEquipment,poolField,poolScale,poolRadius,poolKeys,poolBall,poolTableMarkup,poolLayoutPreview} from './pool.js';
test('WPA pool scale, diamonds and complete ball set',()=>{assert.equal(poolField.w/poolField.h,2);assert.equal(poolEquipment.length,2540);assert.equal(poolEquipment.width,1270);assert.ok(Math.abs(2*poolRadius/poolScale-57.15)<1e-8);assert.equal(poolEquipment.length/8,317.5);assert.equal(poolKeys.length,16);assert.equal(poolEquipment.corner,114.3);assert.equal(poolEquipment.side,127);for(const n of poolKeys)assert.ok(poolBall(n).includes('circle'));assert.ok(poolBall(9).includes('clip-path'));assert.ok(!poolTableMarkup().includes('NaN'));assert.ok(poolLayoutPreview()[3]);});

import {athleteGripPaths} from './player.js';
test('right sleeve tracks grip without moving the bridge',()=>{assert.notEqual(athleteGripPaths(-1250).sleeve,athleteGripPaths(-1550).sleeve);assert.ok(athleteGripPaths(-1250).sleeve.includes('-1197'));});

import {bridgeFingers} from './player.js';
test('three bridge fingertips lie left of cue; cue is above bridge and below head and grip',()=>{assert.equal(bridgeFingers.length,3);assert.ok(bridgeFingers.every(p=>p[1]<0));const s=playerMarkup(cueMarkup());assert.ok(s.indexOf('id="playerBridge"')<s.indexOf('id="stick"'));assert.ok(s.indexOf('id="stick"')<s.indexOf('id="playerHead"'));assert.ok(s.includes('id="playerPelvis"'));});

import {cueVisibility} from './player.js';
test('cue is hidden under athlete while rear and front windows follow stroke',()=>{const a=cueVisibility({gap:0},scale),b=cueVisibility({gap:300*scale},scale),c=cueVisibility({gap:-170*scale},scale);assert.equal(a.rearWidth,110);assert.equal(a.frontX,-680);assert.equal(b.frontX,-380);assert.equal(c.frontX,-850);for(const [v,g] of [[a,0],[b,300],[c,-170]]){assert.equal(v.frontX-g,-680);assert.equal(v.rearX,-1550);assert.ok(v.frontWidth>=0);}assert.ok(cueMarkup().includes('id="athleteCueClip"'));});

import {shotPower,shotIndicator} from './motion.js';
test('calibrated power, 2.5 fallback and live per-shot indicator',()=>{assert.equal(shotPower(sample,sample.shots[0]),1.2);const fallback=structuredClone(sample);delete fallback.shots[0].power;assert.equal(shotPower(fallback,fallback.shots[0]),2.5);assert.equal(shotPower(basicInOff,basicInOff.shots[0]),1.25);const e=structuredClone(sample);e.shots[1].power=4;const p=playbackTimeline(e),[a,b]=p.shots;assert.equal(shotIndicator(p,a.start).progress,0);assert.equal(shotIndicator(p,a.hit).progress,1);assert.equal(shotIndicator(p,b.start).power,4);assert.equal(shotIndicator(p,b.start).progress,0);assert.equal(shotIndicator(p,b.start).ball,'two');});
test('attached ball numbers validate',()=>{const e=structuredClone(sample);e.ballNumbers={cue:4,one:null,two:3};assert.equal(validate(e).ballNumbers.cue,4);e.ballNumbers.cue=16;assert.throws(()=>validate(e));assert.ok(tableMarkup(['cue','one','two']).includes('data-ball-number'));});

import {keys,ballAt,zonesOf,shelfKeys,newLayout} from './exercises.js';
test('legacy exercises have a 16-ball inventory without changing trajectories',()=>{assert.equal(keys.length,16);assert.equal(shelfKeys(sample).length,13);assert.equal(ballAt(sample.frames[0],'ball15')[2],false);assert.equal(at(sample,.4).balls.ball15[2],false);assert.equal(validate(sample).id,109);});
test('blank constructor layout and optional colored zones',()=>{const e=newLayout(200);assert.equal(shelfKeys(e).length,16);e.frames.forEach(f=>f.balls.ball15=[300,200]);assert.equal(shelfKeys(e).length,15);e.zones=[{x:100,y:100,w:80,h:40,color:'white'}];assert.equal(zonesOf(validate(e))[0].color,'white');e.zones[0].w=1000;assert.throws(()=>validate(e));});

import {makeWorld,strike,step,run,speedForPower} from './physics.js';
test('physics: central collision transfers momentum',()=>{const w=makeWorld([{id:'cue',x:1,y:.8},{id:'one',x:1.3,y:.8}]);strike(w,'cue',0,2.5);while(!w.contacts&&w.running)step(w);assert.ok(w.contacts);assert.ok(w.balls[1].vx>w.balls[0].vx);assert.equal(w.balls[1].vy,0);});
test('physics: rolling resistance eventually stops motion',()=>{const w=makeWorld([{id:'cue',x:1,y:.8}]);strike(w,'cue',0,.5);run(w);assert.equal(w.running,false);assert.equal(w.balls[0].vx,0);assert.ok(w.balls[0].x>1);assert.ok(speedForPower(4)>speedForPower(1));});

import {predict,tipOffset} from './physics.js';
test('physics: mirrored side spin produces mirrored rail exit',()=>{function bounce(side){const w=makeWorld([{id:'cue',x:1.2,y:.8}]);strike(w,'cue',-Math.PI/2,3,0,side);while(!w.rails&&w.running)step(w);return w.balls[0].vx;}const a=bounce(.5),b=bounce(-.5);assert.ok(Math.abs(a)>0.01);assert.ok(Math.abs(a+b)<1e-6);});
test('physics: combined tip displacement bounded; prediction repeatable',()=>{assert.ok(Math.abs(Math.hypot(...tipOffset(.65,.65))-.65)<1e-9);const l=[{id:'cue',x:1,y:.8},{id:'one',x:1.3,y:.8}];const a=predict(l,'cue',0,2.5),b=predict(l,'cue',0,2.5);assert.deepEqual(a.paths,b.paths);assert.ok(a.world.events.some(e=>e.kind==='ball'));});

import {cutAim,rotateSurface} from './physics.js';
test('cut geometry: half ball means 30 degrees of impact cut',()=>{const a=cutAim([0,0],[1,0],.034,.5),b=cutAim([0,0],[1,0],.034,-.5);assert.ok(Math.abs(a.cutAngle-30)<1e-9);assert.equal(a.overlap,.5);assert.ok(Math.abs(a.angle+b.angle)<1e-9);assert.ok(Math.abs(Math.hypot(a.ghost[0]-1,a.ghost[1])-.068)<1e-9);});
test('sphere orientation follows angular velocity',()=>{const w=makeWorld([{id:'cue',x:1,y:.8}]);strike(w,'cue',0,2.5,.4);for(let i=0;i<100;i++)step(w);const q=w.balls[0].q;assert.ok(Math.abs(Math.hypot(...q)-1)<1e-9);assert.ok(Math.abs(rotateSurface(q,[0,0,1])[0])>.01);});

import {snapCut,pocketGeometry,MAX_POWER} from './physics.js';
test('free table power and cut limits',()=>{assert.equal(MAX_POWER,4.5);assert.equal(speedForPower(0),0);assert.ok(speedForPower(4)>speedForPower(3.5));assert.equal(snapCut(.54),.5);assert.equal(snapCut(-.66),-.7);assert.equal(snapCut(1),.9);});
test('pockets use independent throats and ball must cross them',()=>{const c=pocketGeometry();assert.equal(c.length,6);const w=makeWorld([{id:'cue',x:1.75,y:.25}]);strike(w,'cue',-Math.PI/2,2.5);run(w);assert.ok(w.events.some(e=>e.kind==='pocket'&&e.pocket==='TM'));});

import {firstAimContact} from './physics.js';
test('aim detects first forward sphere and exact geometric cut',()=>{const l={cue:[0,0],one:[1,0],two:[2,0],behind:[-1,0]};assert.equal(firstAimContact(l,'cue',0,.034).id,'one');assert.equal(firstAimContact(l,'cue',Math.PI/2,.034),null);const a=cutAim(l.cue,l.one,.034,.5),g=firstAimContact(l,'cue',a.angle,.034);assert.ok(Math.abs(g.overlap-.5)<1e-9);assert.ok(Math.abs(g.offset-.5)<1e-9);});

import {pocketAim,objectGuideEnd} from './physics.js';
test('direct pot aims at ghost ball, blocked and reverse cuts are rejected',()=>{const g=pocketAim({cue:[1.4,1],one:[1.75,.4]},'cue','one',[1.75,0],.034);assert.ok(!g.error);assert.ok(Math.abs(g.ghost[1]-.468)<1e-8);assert.ok(pocketAim({cue:[1.75,1],one:[1.75,.4],two:[1.75,.7]},'cue','one',[1.75,0],.034).error);});
test('object guide reaches all six pocket capture planes',()=>{for(const p of pocketGeometry()){const g=objectGuideEnd([p.x-p.nx*.4,p.y-p.ny*.4],[p.nx,p.ny]);assert.equal(g.id,p.id);assert.equal(g.kind,'pocket');}});

import {keyboardCut,solvePocket} from './physics.js';
test('keyboard cut and zero power',()=>{assert.equal(keyboardCut(.38,1),.39);assert.equal(keyboardCut(.38,-1,true),.28);assert.equal(speedForPower(0),0);});
test('physical pocket solver verifies actual pot',()=>{const l=[{id:'cue',x:1.75,y:1.47},{id:'one',x:1.856,y:.39}],m=Object.fromEntries(l.map(b=>[b.id,[b.x,b.y]])),g=pocketAim(m,'cue','one',[1.75,0],.034),s=solvePocket(l,'cue','one','TM',g.angle,2.5);assert.ok(s);const w=makeWorld(l);strike(w,'cue',s.angle,s.power);run(w);assert.ok(w.events.some(e=>e.kind==='pocket'&&e.pocket==='TM'&&e.ids.includes('one')));});

import {chargedPower,CHARGE_MS} from './physics.js';
test('keyboard charge increments 1% every 18ms and caps at 4.5',()=>{assert.equal(CHARGE_MS,1800);assert.equal(chargedPower(0),0);assert.equal(chargedPower(17),0);assert.equal(chargedPower(18),.04);assert.equal(chargedPower(450),1.13);assert.equal(chargedPower(1125),2.79);assert.equal(chargedPower(1800),4.5);assert.equal(chargedPower(9000),4.5);});

import {referenceDistance,MODEL} from './physics.js';
test('trainer calibration: 0.5 through 4 traverses with default cloth and center hit',()=>{for(const power of [.5,1,1.5,2,2.5,3,3.5,4,4.25,4.5]){const w=makeWorld([{id:'cue',x:MODEL.radius+1e-6,y:MODEL.height/2}],{recordTrails:true});strike(w,'cue',0,power);run(w);assert.ok(Math.abs(w.balls[0].distance-referenceDistance(power))<.015);assert.equal(w.termination,'rest');if(power===2){assert.ok(w.balls[0].x<MODEL.radius+.015);assert.ok(w.trails.cue.length>=2);}}});
test('scripted exercises use calibrated speeds without replacing positions',()=>{assert.equal(powerProfile(2).speed,speedForPower(2));assert.equal(powerProfile(3).referenceDistance,referenceDistance(3));assert.ok(powerProfile(3).travelFactor<powerProfile(2).travelFactor);});

test('rail impact loses normal speed and emits measured impact',()=>{const w=makeWorld([{id:'cue',x:1,y:.4}]);strike(w,'cue',-Math.PI/2,2);while(w.running&&!w.rails)step(w);const ev=w.events.find(e=>e.kind==='rail');assert.ok(ev&&ev.speedAfter<ev.speedBefore&&ev.impact>0);assert.ok(Math.abs(ev.speedAfter/ev.speedBefore-.82)<.005);});
test('fast ball contact conserves linear momentum and loses kinetic energy',()=>{const w=makeWorld([{id:'cue',x:1,y:.8},{id:'one',x:1.15,y:.8}],{slide:0,roll:0,spinDecay:0});strike(w,'cue',0,4);const v=w.balls[0].vx;while(w.running&&!w.contacts)step(w);assert.ok(w.contacts);assert.ok(Math.abs(w.balls[0].vx+w.balls[1].vx-v)<1e-8);assert.ok(w.balls.reduce((s,b)=>s+b.vx*b.vx+b.vy*b.vy,0)<v*v);});

import {cushionResponse} from './physics.js';
test('cushion: longitudinal spin changes rebound around the normal and dissipates energy',()=>{for(const spin of [-1,0,1]){const b={vx:Math.SQRT2,vy:-Math.SQRT2,rx:spin*Math.SQRT2,ry:-spin*Math.SQRT2,wz:0},r=cushionResponse(b,0,1);assert.ok(Math.abs(r.inAngle-45)<1e-8);const neutral=cushionResponse({...b,rx:0,ry:0},0,1);assert.ok(spin===0?Math.abs(r.outAngle-neutral.outAngle)<1e-8:Math.sign(r.outAngle-neutral.outAngle)===spin);assert.ok(Math.hypot(r.vx,r.vy)<2);}});
test('cushion: residual slip causes a curved departure',()=>{for(const spin of [-1,1]){const b={vx:Math.SQRT2,vy:-Math.SQRT2,rx:spin*Math.SQRT2,ry:-spin*Math.SQRT2,wz:0},r=cushionResponse(b,0,1),w=makeWorld([{id:'cue',x:1,y:.0341}]);Object.assign(w.balls[0],{vx:r.vx,vy:r.vy,rx:r.rx,ry:r.ry,wz:r.wz});w.running=true;for(let i=0;i<200;i++)step(w);assert.equal(Math.sign(Math.atan2(Math.abs(w.balls[0].vx),w.balls[0].vy)*180/Math.PI-r.outAngle),spin);}});

import {exitGuide,tipMarkerRadius} from './physics.js';
test('scaled cue tip and distinct physical exit guides',()=>{assert.equal(tipMarkerRadius(34),6.25);const l=[{id:'cue',x:1,y:.8},{id:'one',x:1.16,y:.8}],a=cutAim([1,.8],[1.16,.8],.034,.5).angle,d=exitGuide(l,'cue','one',a,3,-.6),r=exitGuide(l,'cue','one',a,3,.65);assert.ok(d.points.length>2&&r.points.length>2);assert.notDeepEqual(d.points,r.points);assert.equal(exitGuide(l,'cue','one',Math.PI,2),null);});

import {ballEnergy,slipState,accessibleTip} from './physics.js';
test('physical mass, rolling transition and contact energy',()=>{const w=makeWorld([{id:'cue',x:1,y:.8},{id:'one',x:1.22,y:.8}]);strike(w,'cue',cutAim([1,.8],[1.22,.8],.034,.5).angle,2,.4);assert.equal(w.balls[0].mass,.281);while(w.running&&!w.contacts)step(w);const e=w.events.find(e=>e.kind==='ball');assert.ok(e.energyAfter<=e.energyBefore+1e-9);const b=w.balls[0];while(w.running&&slipState(b)>1e-5&&!w.rails)step(w);assert.ok(slipState(b)<1e-5);});
test('near cushion limits low tip only if assist enabled',()=>{assert.ok(accessibleTip({x:.034,y:.8},0,0,-.6).vertical>=.4);assert.equal(accessibleTip({x:1,y:.8},0,0,-.6).vertical,-.6);});

import {pocketRuler} from './physics.js';
test('pocket ruler snaps in 68mm increments and respects occupied positions',()=>{const p=pocketGeometry().find(p=>p.id==='TM'),r=pocketRuler(p,[1.75,.274]);assert.equal(r.n,5);assert.ok(Math.abs(r.snap[1]-(MODEL.radius/3+4*.068))<1e-10);assert.equal(pocketRuler(p,[1.75,.274],{cue:r.snap}).snap,null);});
test('harder rolling half-ball shot curves later',()=>{const l=[{id:'cue',x:1.75,y:1.1},{id:'one',x:1.95,y:1.1}],a=cutAim([1.75,1.1],[1.95,1.1],.034,.5).angle,g1=exitGuide(l,'cue','one',a,1,.4),g3=exitGuide(l,'cue','one',a,3,.4);assert.ok(g3.bendDistance>g1.bendDistance&&g3.rollDistance>g1.rollDistance);});

test('hard rail rebound does not accelerate during subsequent cloth slip',()=>{for(const spin of [-1.6,-1,0,1,1.6]){const r=cushionResponse({vx:1.5,vy:-2,rx:1.5*spin,ry:-2*spin,wz:.3},0,1),w=makeWorld([{id:'cue',x:1,y:.0341}]);Object.assign(w.balls[0],{vx:r.vx,vy:r.vy,rx:r.rx,ry:r.ry,wz:r.wz});w.running=true;let prev=Math.hypot(r.vx,r.vy);assert.ok(prev<=2.25+1e-9);for(let i=0;i<100&&!w.rails;i++){step(w);const b=w.balls[0],v=Math.hypot(b.vx,b.vy);assert.ok(v<=prev+1e-9);prev=v;}}});

import {spotRuler,spinMetrics} from './physics.js';
test('spot ruler four orthogonal directions',()=>{for(const [x,y] of [[1,0],[-1,0],[0,1],[0,-1]]){const r=spotRuler([.875,.875],[.875+x*.279,.875+y*.279]);assert.equal(r.n,4);assert.ok(Math.abs(r.snap[0]-.875-x*.272)<1e-9&&Math.abs(r.snap[1]-.875-y*.272)<1e-9);}});
test('running and reverse side spin differ from neutral at the same cushion',()=>{const b={vx:-1.2,vy:-1.6,rx:-1.2,ry:-1.6,wz:0},r=cushionResponse({...b,wz:2.2},0,1),n=cushionResponse(b,0,1),s=cushionResponse({...b,wz:-2.2},0,1);assert.ok(r.outAngle>n.outAngle&&n.outAngle>s.outAngle);assert.ok(Math.hypot(r.vx,r.vy)<=2.05+1e-9);});

import {releasePower} from './physics.js';
test('short space uses selected power, long space charges',()=>{assert.equal(releasePower(2.5,100),2.5);assert.equal(releasePower(2.5,900),2.25);assert.equal(releasePower(2.5,1800),4.5);});
test('successive ordinary rails lose speed',()=>{const w=makeWorld([{id:'cue',x:1.52,y:.875}]);strike(w,'cue',-.73,3);run(w);const r=w.events.filter(e=>e.kind==='rail');assert.ok(r.length>=2);r.forEach((e,i)=>{assert.ok(e.speedAfter<=e.speedBefore*(e.english==='running'?1:.82)+1e-8);if(i)assert.ok(e.speedBefore<r[i-1].speedAfter);});});

import {restGeometry,nextWhiteBall} from './physics.js';
test('automatic rest uses rear rail and fixed length',()=>{assert.equal(restGeometry({x:.9,y:.875},Math.PI).needed,true);assert.equal(restGeometry({x:.9,y:.875},0).needed,false);assert.equal(restGeometry({x:2.6,y:.875},0).length,1.45);assert.equal(restGeometry({x:1.75,y:.875},0).needed,false);});
test('double click chooses next unused white',()=>{assert.equal(nextWhiteBall(['cue','one','two'],{one:[0,0]}),'two');assert.equal(nextWhiteBall(['cue','one'],{one:[0,0]}),null);});

import {referenceShot,fractionGeometry,lineTemplate,triangleTemplate,targetError} from './physics-russian.js';
test('Russian reference cut geometry',()=>assert.ok(Math.abs(fractionGeometry(.5).cutAngle-30)<1e-9));
test('ideal tangent benchmark',()=>assert.ok(Math.abs(referenceShot({vertical:0,params:{slide:0,roll:0,ballFriction:0,restitution:1}}).initialSeparation-90)<1e-6));
test('natural rolling reference',()=>{for(const overlap of [.25,.5,.75]){const r=referenceShot({overlap});assert.ok(r.rollingAngle>20&&r.rollingAngle<42&&r.energyRatio<=1.000001);}});

import {pyramidLayout,exerciseAim} from './physics-russian.js';
test('pyramid: 16 balls and correct home spots',()=>{const r=pyramidLayout(['cue',...Array.from({length:15},(_,i)=>'b'+i)]);assert.equal(r.length,16);assert.equal(r[0].x,.875);assert.equal(r[1].x,2.625);assert.ok(r.every((b,i)=>r.slice(i+1).every(q=>Math.hypot(b.x-q.x,b.y-q.y)>=.068-1e-9)));});
test('exercise aim stops if target is gone',()=>assert.equal(exerciseAim({cue:[100,100]},{cue:[100,100],one:[150,100]},{ball:'cue',aim:[150,100]},6),null));

import {tangentGuide} from './physics-russian.js';
test('tangent guide does not extend past cushion',()=>{const t=tangentGuide({initialSpeed:1,points:[[.1,.5],[1,.5]],bendDistance:.8},[.1,.5],[-1,0]);assert.ok(Math.abs(t.end[0]-.034)<1e-9);});

// Thin hits must retain the tangential speed.
test('grazing cut retains cue speed and transfers little momentum to object',()=>{for(const [offset,minCue,maxObject] of [[.95,.90,.35],[.98,.95,.23],[.99,.97,.17],[.995,.98,.12]]){for(const sign of [-1,1]){const a=cutAim([.5,.875],[1.6,.875],MODEL.radius,offset*sign).angle,w=makeWorld([{id:'cue',x:.5,y:.875},{id:'one',x:1.6,y:.875}]);strike(w,'cue',a,3,0,0);while(w.running&&!w.contacts)step(w);const e=w.events.find(e=>e.kind==='ball');assert.ok(e,'grazing collision must occur');const before=Math.hypot(e.before.cue.vx,e.before.cue.vy);assert.ok(Math.hypot(e.after.cue.vx,e.after.cue.vy)/before>=minCue);assert.ok(Math.hypot(e.after.one.vx,e.after.one.vy)/before<=maxObject);assert.ok(e.energyAfter<=e.energyBefore+1e-8);}}});

// First-cushion preview must use the same integrator as the actual strike.
test('first rebound guide preserves initial exit and matches simulated rail',()=>{const l=[{id:'ball4',x:3.135,y:1.235},{id:'cue',x:2.581,y:.245}],a=cutAim([3.135,1.235],[2.581,.245],MODEL.radius,.82).angle;for(const side of [-.54,0,.54]){const before=exitGuide(l,'ball4','cue',a,2.02,0,side),g=exitGuide(l,'ball4','cue',a,2.02,0,side,{},true);assert.ok(g?.rebound?.points.length>1);assert.deepEqual(g.points,before.points);assert.equal(g.event,'rail');const w=makeWorld(l);strike(w,'ball4',a,2.02,0,side);while(w.running&&!w.events.some(e=>e.kind==='rail'&&e.ids.includes('ball4')))step(w);const e=w.events.find(e=>e.kind==='rail'&&e.ids.includes('ball4'));assert.equal(g.rebound.inAngle,e.inAngle);assert.equal(g.rebound.outAngle,e.outAngle);assert.deepEqual(g.rebound.points[0],[e.x,e.y]);assert.ok(g.rebound.points.every(([x,y])=>Number.isFinite(x)&&Number.isFinite(y)));}});
test('cushion: stronger running spin opens signed rebound and reverse closes it on every rail',()=>{for(const [nx,ny] of [[0,1],[0,-1],[1,0],[-1,0]])for(const direction of [-1,1])for(const deg of [10,30,50,70]){const a=deg*Math.PI/180,tx=-ny,ty=nx,vt=direction*2*Math.sin(a),vn=-2*Math.cos(a),b={vx:vn*nx+vt*tx,vy:vn*ny+vt*ty,rx:0,ry:0,wz:0};const n=cushionResponse(b,nx,ny),r=cushionResponse({...b,wz:direction*2.4},nx,ny),s=cushionResponse({...b,wz:-direction*2.4},nx,ny);assert.ok(direction*r.tangentAfter>=direction*n.tangentAfter-1e-8);assert.ok(direction*s.tangentAfter<=direction*n.tangentAfter+1e-8);assert.ok(r.outAngle>=n.outAngle-1e-8);if(!s.reversed)assert.ok(s.outAngle<=n.outAngle+1e-8);assert.equal(s.reversed,s.tangentBefore*s.tangentAfter<0);}});

import {keyboardHeading,bankGuide} from './physics-russian.js';
test('keyboard aim leaves target edge and acquires another target',()=>{const l={cue:[1,1],one:[2,1],two:[2,1.3]},r=.034;let a=cutAim(l.cue,l.one,r,.99).angle;a=keyboardHeading(l,'cue',a,1,false,r);assert.equal(firstAimContact(l,'cue',a,r),null);for(let i=0;i<100&&!firstAimContact(l,'cue',a,r);i++)a=keyboardHeading(l,'cue',a,1,false,r);assert.equal(firstAimContact(l,'cue',a,r)?.id,'two');});
test('bank guide matches real first rail and ball contact',()=>{const l=[{id:'cue',x:.7,y:.7},{id:'one',x:1.757052993761477,y:.5547948267512673}],a=-Math.PI/4;const g=bankGuide(l,'cue',a,3);assert.ok(g?.rail&&g.points.length>1);const w=makeWorld(l);strike(w,'cue',a,3);run(w);const e=w.events.find(e=>e.kind==='rail'&&e.ids.includes('cue'));assert.ok(e);assert.equal(g.rail.x,e.x);assert.equal(g.rail.y,e.y);assert.ok(g.contact);{assert.equal(g.target,'one');assert.ok(g.after.length>0);assert.equal(g.contact.time,w.events.find(e=>e.kind==='ball'&&e.ids.includes('cue')).time);}});

import {createPhysicsClient} from './physics-client.js';
import {executePhysicsJob} from './physics-jobs.js';
test('physics dispatch equals direct predictor and pocket solver',()=>{const l=[{id:'cue',x:.7,y:.7},{id:'one',x:1.757052993761477,y:.5547948267512673}],args=[l,'cue',-Math.PI/4,2,0,.2,{}];assert.deepEqual(executePhysicsJob('predict',args),predict(...args));const b=[l,'cue',-Math.PI/4,3,0,0,{}];assert.deepEqual(executePhysicsJob('bank',b),bankGuide(...b));const p=[l,'cue','one','TR',Math.atan2(l[1].y-l[0].y,l[1].x-l[0].x),2,0,0,{},false];assert.deepEqual(executePhysicsJob('pocket',p),solvePocket(...p));assert.throws(()=>executePhysicsJob('bad',[]));});
test('physics client cancels previous jobs, discards stale replies and resolves current result',async()=>{const workers=[],client=createPhysicsClient(()=>{const w={terminated:false,postMessage(m){this.sent=m;},terminate(){this.terminated=true;}};workers.push(w);return w;});const a=client.request('predict',[1]);const b=client.request('pocket',[2]);assert.equal((await a).cancelled,true);assert.ok(workers[0].terminated);workers[0].onmessage({data:{id:workers[0].sent.id,ok:true,value:'stale'}});assert.equal(client.busy,true);workers[1].onmessage({data:{id:workers[1].sent.id,ok:true,value:42}});assert.deepEqual(await b,{cancelled:false,value:42});assert.equal(client.busy,false);const c=client.request('predict',[]);client.cancel();assert.equal((await c).cancelled,true);assert.ok(workers[2].terminated);});
test('physics client handles worker errors and permits subsequent jobs',async()=>{const workers=[],client=createPhysicsClient(()=>{const w={postMessage(m){this.sent=m;},terminate(){this.terminated=true;}};workers.push(w);return w;});const a=client.request('predict',[]).then(()=>false,e=>e.message);workers[0].onerror({message:'test failure'});assert.equal(await a,'test failure');assert.equal(client.busy,false);const b=client.request('predict',[]);workers[1].onmessage({data:{id:workers[1].sent.id,ok:true,value:null}});assert.deepEqual(await b,{cancelled:false,value:null});});

import {inOffGeometry,classifyInOff,ZONES} from './in-off-theory.js';
test('in-off geometry: mirrored zones and explicit source gap',()=>{const p=[2,0],o=[0,0];for(const [angle,id] of [[10,'4'],[110,'2'],[122,'2/6'],[130,'6'],[140,'1'],[150,'3'],[170,'5']])for(const sign of [-1,1]){const a=angle*Math.PI/180,c=[Math.cos(a),sign*Math.sin(a)],g=inOffGeometry(c,o,p,.034);assert.ok(Math.abs(g.angle-angle)<1e-8);assert.equal(g.zone.id,id);assert.equal(g.pocketSide,sign);}assert.ok(inOffGeometry([-1,1],o,p).reference);assert.equal(inOffGeometry(o,o,p,.034),null);assert.equal(inOffGeometry([1,0],o,o),null);assert.equal(ZONES.length,7);});
test('in-off verification distinguishes pot, wrong pocket and first contact',()=>{const hit={kind:'ball',ids:['cue','one']},pot={kind:'pocket',ids:['cue'],pocket:'TM'};assert.ok(classifyInOff({events:[hit,pot]},'cue','one','TM').includes('подтверждён'));assert.ok(classifyInOff({events:[pot]},'cue','one','TM').includes('не свояк'));assert.ok(classifyInOff({events:[hit,pot]},'cue','one','TL').includes('другую'));assert.ok(classifyInOff({events:[hit,pot]},'cue','two','TM').includes('другим'));assert.ok(classifyInOff({events:[hit]},'cue','one','TM').includes('не забит'));});

import {createShotClock,ballTelemetry,describeContact} from './shot-analysis.js';
test('shot clock slows physical steps, pauses and resumes without accumulated wall time',()=>{const c=createShotClock();assert.equal(c.take(0),0);assert.equal(c.take(40),40);c.setRate(.1);assert.equal(c.take(50),0);assert.equal(c.take(100),5);c.pause(true);assert.equal(c.take(100000),0);assert.equal(c.take(100000,10),10);c.pause(false);assert.equal(c.take(200000),0);assert.equal(c.take(200040),4);c.reset();assert.equal(c.paused,false);assert.equal(c.take(0),0);});
test('telemetry uses actual rim velocity, rotation and cloth slip',()=>{const b={vx:1,vy:0,rx:1,ry:0,wz:-.034*2*Math.PI,distance:.5},t=ballTelemetry(b,.034);assert.equal(t.state,'Качение');assert.equal(t.speed,1);assert.ok(Math.abs(t.sideRPM+60)<1e-8);assert.equal(t.slip,0);assert.equal(ballTelemetry({...b,rx:0}).state,'Скольжение');assert.equal(ballTelemetry({...b,vx:0,rx:0}).state,'Вращение на месте');assert.equal(ballTelemetry({...b,potted:true}).state,'В лузе');});
test('contact detail reads real before and after states',()=>{const e={kind:'ball',time:.5,ids:['cue','one'],before:{cue:{vx:1,vy:0,rx:0,ry:0,wz:0},one:{vx:0,vy:0,rx:0,ry:0,wz:0}},after:{cue:{vx:.2,vy:0,rx:0,ry:0,wz:0},one:{vx:.8,vy:0,rx:0,ry:0,wz:0}},energyBefore:1,energyAfter:.8};const rows=describeContact(e,k=>k);assert.ok(rows.some(([k,v])=>k==='cue · скорость'&&v==='1.00 → 0.20 м/с'));assert.ok(rows.some(([k,v])=>k.includes('Потеря')&&v==='20.00%'));});

test('shot clock: slow and manual playback preserve exact physics trajectory',()=>{const layout=[{id:'cue',x:.7,y:.7},{id:'one',x:1.7,y:.7}];function simulate(rate,manual){const w=makeWorld(layout,{recordTrails:true});strike(w,'cue',.025,2,.25,.1);const c=createShotClock(w.c.dt);c.setRate(rate);c.pause(manual);let now=0;for(let frame=0;w.running&&frame<40000;frame++){now+=40;for(let i=0,n=c.take(now,manual?10:0);i<n&&w.running;i++)step(w);}assert.equal(w.running,false);return w;}const a=simulate(1,false),b=simulate(.1,false),c=simulate(1,true);assert.deepEqual(b,a);assert.deepEqual(c,a);});

import {pocketEntry,pocketEntryMap} from './pocket-lab.js';
import {rubberIndentation} from './physics-russian.js';
test('effective rubber compression is bounded and opt-in',()=>{assert.equal(rubberIndentation(2,0),0);assert.equal(rubberIndentation(1,.003),.0015);assert.equal(rubberIndentation(10,.01),.003);assert.equal(rubberIndentation(-1,.003),0);});
test('pocket map uses model capture and symmetric center entry',()=>{const a=pocketEntry('TM',0,1,0,0),b=pocketEntry('BM',0,1,0,0);assert.equal(a.result,'pot');assert.equal(b.result,'pot');assert.ok(Math.abs(a.entrySpeed-b.entrySpeed)<1e-8);assert.ok(Math.abs(a.entryAngle)<1e-8);const c=pocketEntryMap('TM',0,0);assert.equal(c.cells.length,6);assert.equal(c.cells[0].length,9);for(const row of c.cells)for(let i=0;i<row.length;i++)assert.equal(row[i].result,row[row.length-1-i].result);});
test('pocket entry reports real contact and bounded compression',()=>{const cells=pocketEntryMap('TM',5,.5,{rubberCompression:.003}).cells.flat();assert.ok(cells.some(c=>c.jaws>0));assert.ok(cells.some(c=>c.maxCompression>0));assert.ok(cells.every(c=>c.result==='invalid'||c.maxCompression>=0&&c.maxCompression<=.005));});

test('deep draw: thick contact increases backward displacement and rotation of heading',()=>{const layout=[{id:'cue',x:2.365,y:1.56},{id:'one',x:1.77,y:1.365},{id:'two',x:.76,y:.85}],reports=[.5,.67,.7,.75,.8,.9].map(f=>{const a=cutAim([2.365,1.56],[1.77,1.365],MODEL.radius,-(1-f)).angle;return exitGuide(layout,'cue','one',a,3.45,-.6,.25,{railCueAssist:true},true);});for(let i=1;i<reports.length;i++){const a=reports[i-1].draw,b=reports[i].draw;assert.ok(b.remainingSpeed<a.remainingSpeed);assert.ok(b.maxTurnAngle>a.maxTurnAngle);assert.ok(b.backwardDistance>=a.backwardDistance);}assert.ok(reports[3].draw.backwardDistance>.05);assert.ok(reports[4].draw.maxTurnAngle>150);assert.ok(reports.every(g=>g.draw.residualLongitudinal<0));});
test('legacy v075 draw in-off: reproduce pre-calibration approximate layout',()=>{const l=[{id:'cue',x:2.365,y:1.56},{id:'one',x:1.77,y:1.365},{id:'two',x:.76,y:.85}],a=cutAim([2.365,1.56],[1.77,1.365],MODEL.radius,-.31).angle,w=predict(l,'cue',a,3.45,-.6,.25,{railCueAssist:true,reverseSlideBoost:0}).world;assert.ok(w.events.some(e=>e.kind==='pocket'&&e.pocket==='BM'&&e.ids.includes('cue')));const g=exitGuide(l,'cue','one',a,3.45,-.6,.25,{railCueAssist:true,reverseSlideBoost:0},true);assert.ok(g.draw.maxTurnAngle>90);});

import {impactProfile,synthesizeImpact} from './impact-audio.js';
import {chalkPattern} from './chalk-effects.js';
test('impact audio: harder ball contacts are louder and brighter, other effects stay bounded',()=>{
 const soft=impactProfile('ball',.2),medium=impactProfile('ball',2),hard=impactProfile('ball',3.5),max=impactProfile('ball',4);
 assert.equal(soft.gain,.90*(.2/3.4)**.72);
 assert.equal(medium.cutoff,16000-4000*4/7);
 assert.ok(hard.gain>medium.gain&&max.gain>.9&&max.gain<1);
 assert.ok(hard.cutoff>medium.cutoff&&max.cutoff>hard.cutoff);
 assert.ok(hard.rate<soft.rate);
 for(const kind of ['ball','cue','rail','jaw','pocket','iron'])for(const level of [0,5]){
  const data=synthesizeImpact(kind,level,44100);
  assert.ok(data.length>0&&data.every(x=>Number.isFinite(x)&&Math.abs(x)<=.841));
  assert.ok(data.some(x=>Math.abs(x)>.1));
 }
});
test('chalk dust has deterministic bounded count and lifetime',()=>{const a=chalkPattern(1,2,.3,.2,12),b=chalkPattern(1,2,.3,4,12);assert.ok(a.length<b.length&&b.length<=14);assert.deepEqual(b,chalkPattern(1,2,.3,4,12));assert.ok(b.every(p=>p.life<=450&&p.r<.57&&Number.isFinite(p.dx)));});

import {strokePlan,strokeDistance} from './cue-stroke.js';
import {masseGuide,choosePocketTarget} from './physics-russian.js';
test('cue stroke retracts then accelerates into exact contact',()=>{const p=strokePlan(3,2);assert.ok(strokeDistance(p,0)<strokeDistance(p,p.backMs));assert.equal(strokeDistance(p,p.backMs),p.travel);assert.equal(strokeDistance(p,p.backMs+p.forwardMs),0);const h=strokePlan(3,2,p.travel);assert.equal(h.backMs,0);assert.equal(strokeDistance(h,0),p.travel);});
test('hanging ruler starts one third diameter over throat and retains ball spacing',()=>{const p=pocketGeometry().find(p=>p.id==='TM'),r=pocketRuler(p,[1.75,.25]);assert.ok(Math.abs(r.ghosts[0][1]-MODEL.radius/3)<1e-9);assert.ok(Math.abs(r.ghosts[1][1]-r.ghosts[0][1]-.068)<1e-9);});
test('elevated side spin bends in mirrored directions, no side spin stays straight',()=>{const l=[{id:'cue',x:1,y:.875}],g=s=>masseGuide(l,'cue',0,1.5,0,s,{cueElevation:35}).points.at(-1);assert.ok(g(.4)[1]>.875+.05);assert.ok(g(-.4)[1]<.875-.05);assert.ok(Math.abs(g(0)[1]-.875)<1e-8);});

import {cueDeflection,cueApproachGuide,compensateCueHeading} from './physics-russian.js';
import {cuePose} from './cue-stroke.js';
test('squirt is opposite spin and symmetric; initial angle independent of power',()=>{const l=[{id:'cue',x:.2,y:.875}],p={squirtDegrees:1.8};function go(force,side){const w=makeWorld(l,p);strike(w,'cue',0,force,0,side);return Math.atan2(w.balls[0].vy,w.balls[0].vx);}assert.ok(go(1,.6)<0);assert.ok(Math.abs(go(1,.6)-go(4,.6))<1e-12);assert.ok(Math.abs(go(4,.6)+go(4,-.6))<1e-12);assert.equal(go(4,0),0);assert.equal(cueDeflection(.6,{}),0);});
test('swerve crosses reference at lower force and leaves larger deflection at high force',()=>{const l=[{id:'cue',x:.2,y:.875}],p={squirtDegrees:1.8,swerveElevation:3.2},a=cueApproachGuide(l,'cue',0,2,0,.6,p),b=cueApproachGuide(l,'cue',0,4,0,.6,p),c=cueApproachGuide(l,'cue',0,2,0,-.6,p);assert.ok(a.returnDistance>2&&a.returnDistance<3.3);assert.equal(b.returnDistance,null);assert.ok(Math.abs(b.maxAway)>Math.abs(a.maxAway));assert.ok(Math.abs(a.maxAway+c.maxAway)<1e-8);assert.ok(Math.abs(a.returnDistance-c.returnDistance)<1e-8);});
test('actual curved contact matches full shot and aim compensation',()=>{const l=[{id:'cue',x:1.75,y:1.35},{id:'one',x:1.75,y:.45}],p={squirtDegrees:1.8,swerveElevation:3.2},a=compensateCueHeading(l[0],-Math.PI/2,.832,2,0,.45,p),g=cueApproachGuide(l,'cue',a,2,0,.45,p),w=predict(l,'cue',a,2,0,.45,p).world,e=w.events.find(e=>e.kind==='ball');assert.equal(g.target,'one');assert.deepEqual(g.contact.ghost,e.centers.cue);assert.ok(g.contact.overlap>.95);const s=solvePocket(l,'cue','one','TM',-Math.PI/2,2,0,.45,p,false);assert.ok(s);assert.ok(predict(l,'cue',s.angle,s.power,0,.45,p).world.potted.includes('one'));});
test('cue tip pose matches circle and remains parallel at lateral offset',()=>{const p=[10,20],r=7,a=cuePose(p,0,r,.6),b=cuePose(p,0,r,-.6),c=cuePose(p,0,r,.6,10);assert.ok(Math.abs(Math.hypot(a[0]-p[0],a[1]-p[1])-r)<1e-10);assert.ok(Math.abs(a[1]-p[1]-(p[1]-b[1]))<1e-10);assert.equal(a[1],c[1]);assert.equal(a[0]-c[0],10);});

import {resolveTheme,resolveLamp} from './theme.js';
test('partial cue parameters retain the physical table dimensions and finite tip pose',()=>{for(const p of [{x:1.2,y:.8},{x:.035,y:.8}])for(const a of [0,Math.PI,Math.PI/2])for(const e of [0,20,45]){const cfg={cueElevation:e,railCueAssist:true,squirtDegrees:1.8},t=accessibleTip(p,a,.45,-.35,cfg);assert.ok(Number.isFinite(t.side)&&Number.isFinite(t.vertical));assert.deepEqual(t,accessibleTip(p,a,.45,-.35,{...MODEL,...cfg}));assert.ok(cuePose([200,200],a,6.7,t.side).every(Number.isFinite));}});
test('theme and overhead lamp honor explicit choice and system defaults',()=>{assert.equal(resolveTheme(null,true),'dark');assert.equal(resolveTheme('light',true),'light');assert.equal(resolveTheme('dark',false),'dark');assert.equal(resolveLamp(null,'dark'),'on');assert.equal(resolveLamp(null,'light'),'off');assert.equal(resolveLamp('off','dark'),'off');});
test('audio has eight bounded levels and six distinct variants',()=>{assert.equal(impactProfile('ball',4).level,7);assert.equal(impactProfile('ball',.05).level,0);const a=synthesizeImpact('ball',7,44100,0),b=synthesizeImpact('ball',7,44100,5);assert.ok(a.every(x=>Number.isFinite(x)&&Math.abs(x)<=.841));assert.notDeepEqual(a,b);});

import {cueHandPose,chargeTravel,chargeDistance,BRIDGE_MM,GRIP_FROM_BUTT_MM,strokeGeometry,aimedBallDistance} from './cue-stroke.js';
test('strong stroke has long smooth backswing and stationary bridge with moving grip',()=>{const p=strokePlan(3.5,2.5,10),a=cueHandPose([500,220],0,6.7,.4,2,.195),b=cueHandPose([500,220],0,6.7,.4,p.travel*.195,.195),c=cueHandPose([500,220],0,6.7,.4,0,.195);assert.equal(p.travel,227);assert.ok(chargeDistance(.5)<chargeDistance(3.5));assert.ok(p.travel<BRIDGE_MM);assert.deepEqual(a.bridge,b.bridge);assert.deepEqual(b.bridge,c.bridge);assert.ok(Math.abs(Math.hypot(b.tip[0]-b.grip[0],b.tip[1]-b.grip[1])/.195-(1550-GRIP_FROM_BUTT_MM))<1e-9);assert.ok(b.grip[0]<a.grip[0]);assert.equal(strokeDistance(p,0),p.from);assert.equal(strokeDistance(p,p.backMs),p.travel);assert.equal(strokeDistance(p,p.backMs+p.forwardMs),0);const q=strokePlan(3.5,2.5,chargeTravel(3.5,170,10));assert.equal(strokeDistance(q,0),q.from);const d=[0,.25,.5,.75,1].map(t=>strokeDistance(p,p.backMs+p.forwardMs*t));assert.ok(d.every((x,i)=>i===0||x<d[i-1]));assert.ok(d[0]-d[1]<d[3]-d[4]);});
test('coach follow shot: physical contact angles match event velocities',()=>{const l=[{id:'cue',x:1.8677494199535962,y:.7349187935034802},{id:'four',x:.2314385150812065,y:1.136890951276102}],p={squirtDegrees:1.8,swerveElevation:3.2,railCueAssist:true};let prev=0;for(const overlap of [.5,.55,.6]){const a=cutAim([l[0].x,l[0].y],[l[1].x,l[1].y],MODEL.radius,overlap-1),angle=compensateCueHeading(l[0],a.angle,Math.hypot(a.ghost[0]-l[0].x,a.ghost[1]-l[0].y),3.4,15.9/34,-15.4/34,p),g=cueApproachGuide(l,'cue',angle,3.4,15.9/34,-15.4/34,p),e=predict(l,'cue',angle,3.4,15.9/34,-15.4/34,p).world.events.find(x=>x.kind==='ball'),a0=Math.atan2(e.before.cue.vy,e.before.cue.vx),a1=Math.atan2(e.after.cue.vy,e.after.cue.vx),expect=Math.abs(Math.atan2(Math.sin(a1-a0),Math.cos(a1-a0)))*180/Math.PI,c=g.exit.contactAngles;assert.ok(Math.abs(c.initialCue-expect)<1e-9);assert.ok(c.initialCue>prev&&c.initialCue>50&&c.initialCue<75);assert.ok(c.separation>80&&c.separation<100);assert.ok(Number.isFinite(c.preRail));prev=c.initialCue;}});

test('v068 cushion dissipates energy and does not boost translational speed',()=>{for(const speed of [.2,1,2,4])for(const a of [0,15,45,70,85])for(const spin of [-1.6,0,1.6])for(const side of [-2,0,2]){const t=a*Math.PI/180,b={vx:speed*Math.sin(t),vy:-speed*Math.cos(t),rx:spin*speed*Math.sin(t),ry:-spin*speed*Math.cos(t),wz:side*speed};const r=cushionResponse(b,0,1);assert.ok(Math.hypot(r.vx,r.vy)<speed);const E=q=>q.vx*q.vx+q.vy*q.vy+.4*(q.rx*q.rx+q.ry*q.ry+q.wz*q.wz);assert.ok(E(r)<=E(b)+1e-9);}});
test('v068 pocket jaw loses speed and respects compression',()=>{const m=pocketEntryMap('TM',5,.5,{rubberCompression:.002});const hits=m.cells.flat().flatMap(x=>x.contacts??[]);assert.ok(hits.length>0);for(const e of hits){assert.ok(e.speedAfter<=e.speedBefore+1e-9);assert.ok(e.compression>=0&&e.compression<=.005);}});

import {REFERENCE_SHOTS,runReferenceSuite} from './reference-shots.js';
test('reference catalogue unique ids, stable criteria, fixed starts',()=>{assert.equal(REFERENCE_SHOTS.length,29);assert.equal(new Set(REFERENCE_SHOTS.map(s=>s.id)).size,29);for(const s of REFERENCE_SHOTS){assert.ok(s.criteria&&s.layout.length&&s.layout.every(b=>Number.isFinite(b.x)&&Number.isFinite(b.y)));assert.ok(s.power>0&&s.power<=4);}});
test('reference suite returns explicit independent checks and measurement status',()=>{const a=runReferenceSuite(['C01','C02','B01','S01']);assert.equal(a.length,4);assert.equal(a[0].status,'pass');assert.equal(a[1].status,'pass');assert.equal(a[2].status,'pass');assert.ok(['measure','fail'].includes(a[3].status));assert.ok(a.every(r=>r.checks.length>=2));});

import {jawIndentation,nextAimTarget} from './physics-russian.js';
test('071: high speed jaw compression stays bounded and opt-in',()=>{assert.equal(jawIndentation(4,0),0);assert.ok(jawIndentation(3,.002)>rubberIndentation(3,.002));assert.ok(jawIndentation(10,.003)<=.005);});
test('071: strong object ball reaches rear wall, gentle ball falls normally',()=>{const l=[{id:'cue',x:1.75,y:.7},{id:'one',x:1.75,y:.2}],w=predict(l,'cue',-Math.PI/2,3.5,0,0,{rubberCompression:.002}).world,e=w.events.find(x=>x.kind==='pocket'&&x.ids.includes('one'));assert.ok(e?.iron&&e.backWallDepth>=MODEL.jawDepth-MODEL.radius);const g=predict([{id:'cue',x:1.75,y:.15}],'cue',-Math.PI/2,.5,0,0,{rubberCompression:.002}).world.events.find(x=>x.kind==='pocket');assert.ok(g&&!g.iron);});
test('071: strong angled entry compresses jaw and reaches iron, wide miss stays out',()=>{const w=predict([{id:'cue',x:.25883043224936464,y:.07492396847068584}],'cue',-2.9670597283903604,3.5,0,0,{rubberCompression:.002}).world;assert.ok(w.events.some(e=>e.kind==='jaw'&&e.compression>.003));assert.ok(w.events.some(e=>e.kind==='pocket'&&e.pocket==='TL'&&e.iron));const miss=predict([{id:'cue',x:1.83,y:.2}],'cue',-Math.PI/2,2,0,0,{rubberCompression:.002}).world;assert.ok(!miss.events.some(e=>e.kind==='pocket'&&e.pocket==='TM'));});
test('071: retarget keeps surviving prior ball and otherwise sole object',()=>{assert.equal(nextAimTarget({cue:[0,0],one:[1,2],two:[2,1]},'cue','one',[]),'one');assert.equal(nextAimTarget({cue:[0,0],two:[2,1]},'cue','one',[]),'two');assert.equal(nextAimTarget({cue:[0,0]},'cue','one',[]),null);});
test('071: iron sound is separate and finite',()=>{assert.equal(impactProfile('iron',3).key,'iron');assert.ok(synthesizeImpact('iron',6).every(Number.isFinite));});

import {recordedBallImpact,BALL_SAMPLE_RATE} from './ball-impact-sample.js';
test('073 recorded ball sample: short impulse, finite and immediate, resampling',()=>{assert.equal(BALL_SAMPLE_RATE,44100);for(const sr of [44100,48000,96000]){const b=recordedBallImpact(sr,2);assert.ok(b.length/sr>.06&&b.length/sr<.07);assert.ok(b.every(x=>Number.isFinite(x)&&Math.abs(x)<=.841));assert.ok(b.slice(0,Math.ceil(sr*.003)).some(x=>Math.abs(x)>.7));assert.ok(Math.abs(b.at(-1))<.002);}});

import {makePocketDrop,pocketDropFrame,pocketDropOrientation} from './pocket-drop.js';
import {pocketVisualGeometry} from './table.js';
test('074 pockets: six finite bowl paths and original scaled mouth dimensions',()=>{for(const id of ['TL','TR','BL','BR','TM','BM']){const g=pocketVisualGeometry(id);assert.ok(g.cavity.startsWith('M ')&&g.cavity.endsWith('Z')&&!g.cavity.includes('NaN'));assert.ok([g.px,g.py,g.sx,g.sy].every(Number.isFinite));}const s=tableMarkup(['cue','one'],{free:true});assert.equal((s.match(/data-pocket-surface=/g)||[]).length,6);assert.ok(s.includes('pocketInnerWall'));});
test('074 drop: initial full ball, slow motion and monotonic sink',()=>{const p={id:'TM',x:1.75,y:0,nx:0,ny:-1,tx:1,ty:0,depth:.075},e={x:1.75,y:-.012,entrySpeed:.6,iron:false},coords=q=>[q.x*195.4,q.y*195.4],d=makePocketDrop(e,p,coords,1,100),slow=makePocketDrop(e,p,coords,.25,100);assert.equal(pocketDropFrame(d,100).scale,1);assert.equal(slow.duration,d.duration*4);const f=pocketDropFrame(d,100+d.duration*.85);assert.ok(!f.clip&&f.scale<1&&f.shade>0);assert.equal(pocketDropFrame(d,100+d.duration),null);const iron=makePocketDrop({...e,y:-.041,iron:true},p,coords,1,100);assert.deepEqual(iron.wall,iron.from);assert.equal(pocketDropFrame(iron,100).scale,1);});

test('quiet fall starts near two-thirds of the disk, keeps its whole silhouette and fades continuously',()=>{
 const radius=.034,p={id:'TM',x:1.75,y:0,nx:0,ny:-1,tx:1,ty:0,depth:.075};
 const e={x:p.x+.001,y:-.005,entrySpeed:.20,iron:false},coords=q=>[q.x,q.y];
 const d=makePocketDrop(e,p,coords,.25,100,radius);
 assert.ok(d.travel>0);
 const approach=pocketDropFrame(d,100+d.travel*.9);
 assert.equal(approach.phase,'approach');assert.equal(approach.scale,1);assert.equal(approach.opacity,1);
 const fraction=.5+(Math.asin(.265)+.265*Math.sqrt(1-.265**2))/Math.PI;
 assert.ok(Math.abs(fraction-2/3)<.002);
 const frames=Array.from({length:10},(_,i)=>pocketDropFrame(d,100+d.travel+.000001+i*.1*d.fall));
 assert.ok(Math.abs(-frames[0].point[1]/radius-.265)<1e-8);
 assert.ok(frames.every((f,i)=>!f.clip&&f.phase==='sink'&&(!i||
   f.scale<frames[i-1].scale&&f.opacity<frames[i-1].opacity&&f.shade>frames[i-1].shade)));
 assert.ok(frames.at(-1).scale<.20&&frames.at(-1).opacity<.05);
 assert.equal(pocketDropFrame(d,101+d.duration),null);
});

test('falling sphere keeps pre-capture spin, damps it, and has equal angles in both time scales',()=>{
 const r=.034,p={id:'TM',x:1.75,y:0,nx:0,ny:-1,tx:1,ty:0,depth:.075};
 const e={ids:['one'],x:1.75,y:-.012,entrySpeed:.5,before:{one:{wz:.9,rx:0,ry:0}}};
 const coords=q=>[q.x,q.y],q=Object.freeze([1,0,0,0]);
 const d=makePocketDrop(e,p,coords,1,100,r),slow=makePocketDrop(e,p,coords,.25,100,r);
 const a=pocketDropOrientation(d,145,q),b=pocketDropOrientation(d,190,q),c=pocketDropOrientation(d,235,q);
 const angle=a=>2*Math.atan2(a[3],a[0]);
 assert.deepEqual(pocketDropOrientation(d,100,q),q);
 assert.deepEqual(a,pocketDropOrientation(slow,280,q));
 assert.ok(angle(a)>0&&angle(b)>angle(a)&&angle(c)>angle(b)&&angle(c)-angle(b)<angle(b)-angle(a));
 assert.ok(Math.abs(Math.hypot(...c)-1)<1e-9);
 const opposite=makePocketDrop({...e,before:{one:{wz:-.9,rx:0,ry:0}}},p,coords,1,100,r);
 assert.ok(angle(pocketDropOrientation(opposite,145,q))<0);
 const noSpin=makePocketDrop({...e,before:{one:{wz:0,rx:0,ry:0}}},p,coords,1,100,r);
 assert.equal(pocketDropOrientation(noSpin,145,q),q);
});

import {solveSelectedPocket} from './pocket-solver.js';
test('075 selected pocket verifies the desired ball and preserves input settings',()=>{const l=[{id:'cue',x:1.75,y:.7},{id:'one',x:1.75,y:.2}],q=solveSelectedPocket(l,'cue','one','TM','object',-Math.PI/2+.02,3.5,0,0,{rubberCompression:.002},false);assert.ok(q);assert.equal(q.power,3.5);assert.equal(q.potId,'one');});
test('075 in-off solver confirms existing curved shot',()=>{const l=[{id:'cue',x:2.365,y:1.56},{id:'one',x:1.77,y:1.365},{id:'two',x:.76,y:.85}],a=cutAim([2.365,1.56],[1.77,1.365],MODEL.radius,-.31).angle,q=solveSelectedPocket(l,'cue','one','BM','self',a,3.45,-.6,.25,{railCueAssist:true,rubberCompression:.002},false);assert.ok(q&&q.potId==='cue');});

import {cueStopZone} from './stop-zone.js';
test('076 long draw: friction correction reduces weak draw, preserves stronger draw',()=>{const l=[{id:'cue',x:1.44525,y:1.189815},{id:'one',x:1.71768,y:.333333}],a=cutAim([1.44525,1.189815],[1.71768,.333333],.034,.24).angle,p={rubberCompression:.002,railCueAssist:true,squirtDegrees:1.8,swerveElevation:3.2},g=(f,c)=>exitGuide(l,'cue','one',a,f,-18.8/34,2.6/34,c,true).draw;const a0=g(2.5,{...p,reverseSlideBoost:0}),a1=g(2.5,p),b=g(3,p);assert.ok(a1.backwardDistance<a0.backwardDistance*.65);assert.ok(b.backwardDistance>a1.backwardDistance*2);assert.ok(b.contactLongitudinal<a1.contactLongitudinal);});
test('076 stop zone centered at actual rest point and reports bounded sensitivity sample count',()=>{const l=[{id:'cue',x:1.44525,y:1.189815},{id:'one',x:1.71768,y:.333333}],a=cutAim([1.44525,1.189815],[1.71768,.333333],.034,.24).angle,p={rubberCompression:.002,railCueAssist:true,squirtDegrees:1.8,swerveElevation:3.2},z=cueStopZone(l,'cue',a,2.5,-18.8/34,2.6/34,p),w=predict(l,'cue',a,2.5,-18.8/34,2.6/34,p).world;assert.deepEqual(z.point,[w.balls[0].x,w.balls[0].y]);assert.equal(z.samples,4);assert.ok(z.rx>0&&z.ry>0);});
test('076 re-aimed previous in-off under new calibration',()=>{const l=[{id:'cue',x:2.365,y:1.56},{id:'one',x:1.77,y:1.365},{id:'two',x:.76,y:.85}],a=cutAim([2.365,1.56],[1.77,1.365],.034,-.3225).angle,w=predict(l,'cue',a,3.45,-.6,.25,{railCueAssist:true}).world;assert.ok(w.events.some(e=>e.kind==='pocket'&&e.pocket==='BM'&&e.ids.includes('cue')));});

test('077 pocket capture depth increases for hard entries and cannot pass back wall',()=>{const l=[{id:'cue',x:1.75,y:.15}],entry=f=>predict(l,'cue',-Math.PI/2,f,0,0,{rubberCompression:.002}).world.events.find(e=>e.kind==='pocket');const a=entry(.5),b=entry(3.5);assert.ok(a&&!a.iron&&b?.iron);assert.ok(b.captureDepth>a.captureDepth);assert.ok(b.captureDepth<=MODEL.jawDepth-MODEL.radius+1e-9);});

import {shotVariation,aimFrameStep} from './shot-variation.js';
test('078 realistic shot is seeded and bounded; exact mode is unchanged',()=>{const a=shotVariation(.4,2.5,-.3,.1,17,true);assert.deepEqual(a,shotVariation(.4,2.5,-.3,.1,17,true));assert.notDeepEqual(a,shotVariation(.4,2.5,-.3,.1,18,true));assert.ok(Math.abs(a.angle-.4)<=.32*Math.PI/180&&Math.abs(a.power-2.5)<=.085);assert.equal(shotVariation(.4,2.5,-.3,.1,17,false).angle,.4);assert.ok(aimFrameStep(1200,16)>aimFrameStep(0,16));assert.ok(aimFrameStep(1200,16,true)<aimFrameStep(1200,16,false));});

import {sampleExecution,analyzeShotRisk} from './risk-model.js';
test('079 fixed seed reproduces environment and exact mode keeps nominal parameters',()=>{const p={slide:.2,roll:.018,rubberCompression:.002};const a=sampleExecution(0,3,0,0,p,7,true);assert.deepEqual(a,sampleExecution(0,3,0,0,p,7,true));assert.ok(a.params.slide>=.18&&a.params.slide<=.22);assert.deepEqual(sampleExecution(0,3,0,0,p,7,false).params,p);assert.deepEqual(sampleExecution(0,3,0,0,p,7,true,{execution:false,table:false}).params,p);});
test('079 Monte Carlo with disabled uncertainty reproduces nominal successful shot',()=>{const l=[{id:'cue',x:1.75,y:.7},{id:'one',x:1.75,y:.2}],q=analyzeShotRisk(l,'cue',-Math.PI/2,3,0,0,{rubberCompression:.002},{object:'one',pocket:'TM'},{samples:8,execution:false,table:false});assert.equal(q.counts.success,8);assert.equal(q.counts.miss,0);assert.ok(q.interval[0]<1&&q.interval[1]<=1);});

test('082 object route extends with force, includes rail and final rest zone',()=>{const l=[{id:'cue',x:1,y:.875},{id:'one',x:1.6,y:.875}],p={rubberCompression:.002},a=cueStopZone(l,'cue',0,.7,0,0,p,true,'one').trajectories.find(t=>t.kind==='object'),b=cueStopZone(l,'cue',0,2.5,0,0,p,true,'one').trajectories.find(t=>t.kind==='object');assert.ok(b.distance>a.distance&&b.rails>=1&&a.zone&&b.zone);assert.deepEqual(b.points.at(-1),b.zone.point);});

import {recordTrainingMarks,validTrainingMarks} from './training-marks.js';
test('083 training dots expire after three subsequent completed shots and snapshot is immutable',()=>{let h=[],layout={cue:[100,200],one:[300,220]};h=recordTrainingMarks(h,layout,'cue','one');const first=JSON.stringify(h[0]);for(let i=0;i<2;i++){layout.cue[0]+=5;h=recordTrainingMarks(h,layout,'cue','one');}assert.equal(JSON.stringify(h[0]),first);h=recordTrainingMarks(h,{cue:[120,200],one:[300,220]},'cue','one');assert.equal(h.length,3);assert.notEqual(JSON.stringify(h[0]),first);assert.deepEqual(validTrainingMarks(h),h);});

import {trailSegments,TRAIL_MS} from './motion-trail.js';
test('084 motion trail bounded, fades, speed sensitive, stationary does not render',()=>{const h=[{x:0,y:0,t:0},{x:20,y:0,t:16},{x:40,y:0,t:32}],a=trailSegments(h,32,6),b=trailSegments(h,80,6);assert.ok(a.length&&b.length);assert.ok(b[0].opacity<a[0].opacity);assert.ok(a.reduce((s,p)=>s+Math.hypot(p.x2-p.x1,p.y2-p.y1),0)<=27.000001);assert.equal(trailSegments(h,32+TRAIL_MS,6).length,0);assert.equal(trailSegments([{x:0,y:0,t:0},{x:0,y:0,t:16}],16,6).length,0);assert.ok(trailSegments([{x:0,y:0,t:0},{x:1,y:0,t:16}],16,6)[0].opacity<a[0].opacity);});

import {keyboardEditMode,keyboardArrowAction,keyboardChargeElapsed,reverseKeyboardCharge} from './keyboard-mode.js';
test('086 modifiers route arrows exclusively and release resets mode',()=>{assert.equal(keyboardEditMode({key:'Alt',altKey:true}),'tip');assert.equal(keyboardEditMode({key:'Alt',altKey:true},true),'aim');assert.deepEqual(keyboardArrowAction({key:'ArrowLeft',metaKey:true}),{mode:'native',delta:0});assert.equal(keyboardArrowAction({key:'ArrowRight',ctrlKey:true,shiftKey:true},false).delta,.01);assert.equal(keyboardArrowAction({key:'ArrowUp',altKey:true}).mode,'tip');assert.equal(keyboardArrowAction({key:'ArrowUp',metaKey:true}).delta,0);assert.equal(keyboardArrowAction({key:'ArrowLeft',metaKey:true,altKey:true}).mode,'native');assert.equal(keyboardArrowAction({key:'ArrowLeft'}).mode,'aim');});

import {randomPracticeLayout} from './practice-layout.js';
test('087 random practice positions are bounded, nonoverlapping and away from pockets',()=>{let seed=1;const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};const pockets=pocketGeometry();for(const count of [2,3])for(let i=0;i<500;i++){const balls=randomPracticeLayout(count,MODEL,pockets,rand);assert.equal(balls.length,count);assert.equal(balls[0].id,'cue');for(const b of balls){assert.ok(b.x>=MODEL.radius&&b.x<=MODEL.width-MODEL.radius&&b.y>=MODEL.radius&&b.y<=MODEL.height-MODEL.radius);assert.ok(pockets.every(p=>Math.hypot(p.x-b.x,p.y-b.y)>=2.5*MODEL.radius));}for(let j=0;j<count;j++)for(let k=j+1;k<count;k++)assert.ok(Math.hypot(balls[j].x-balls[k].x,balls[j].y-balls[k].y)>=2*MODEL.radius);}});

import {strokeAdvance,powerForCueSpeed} from './mouse-stroke.js';
import {matchImpact} from './match-impact-sample.js';
test('088 practice swings are non-contact until tip crosses surface; slow touches use tiny power',()=>{let a={gap:.065,time:0,speed:0};a=strokeAdvance(a,.08,100);assert.equal(a.contact,false);a=strokeAdvance(a,-.10,200);assert.equal(a.contact,false);a=strokeAdvance(a,-.05,300);assert.equal(a.contact,true);const p=powerForCueSpeed(.05,speedForPower);assert.ok(p>0&&p<.01);assert.ok(Math.abs(speedForPower(p)-.055)<1e-6);});
test('088 match contact and pocket samples distinct, bounded and finite',()=>{const a=matchImpact('ball'),b=matchImpact('pocket');assert.ok(a.length<b.length);for(const x of [a,b])assert.ok(x.every(v=>Number.isFinite(v)&&Math.abs(v)<=.841)&&x.some(v=>Math.abs(v)>.1));});

import {followThrough,FOLLOW_MS} from './mouse-stroke.js';
test('089 follow through is zero at contact, monotone, bounded and speed sensitive',()=>{assert.equal(followThrough(3,0),0);assert.ok(followThrough(3,.05)>followThrough(.1,.05));assert.ok(followThrough(3,.1)>followThrough(3,.05));assert.ok(followThrough(6,FOLLOW_MS/1000)<=.30);assert.equal(followThrough(6,1),followThrough(6,FOLLOW_MS/1000));});

import {stopMarker} from './stop-display.js';
test('090 markers only at rest endpoints after collision; circular size independent of spread',()=>{const route={kind:'object',points:[[1,1],[2,1]],distance:1,potted:false,zone:{point:[2,1],rx:.5,ry:.02}};assert.equal(stopMarker(route,{contact:false}),null);assert.equal(stopMarker(route,{contact:true,stale:true}),null);assert.equal(stopMarker({...route,potted:true},{contact:true}),null);assert.equal(stopMarker({...route,zone:{point:[1.5,1]}},{contact:true}),null);assert.deepEqual(stopMarker(route,{contact:true}),{point:[2,1],radius:.034});});

import {strokePanelGeometry,BRIDGE_M,STROKE_SCALE,BALL_Y} from './mouse-stroke.js';
test('091 bridge uses one physical distance and raised ball in both projections',()=>{assert.equal(BRIDGE_MM,250);assert.equal(BRIDGE_M,.25);assert.equal(BALL_Y,159.28);for(const side of [-.65,0,.65]){const p=strokePanelGeometry(side);assert.ok(Math.abs(p.bridgeY-p.y-.25*STROKE_SCALE)<1e-8);const t=cueHandPose([500,220],0,6.7,side,0,.195);assert.ok(Math.abs(Math.hypot(t.tip[0]-t.bridge[0],t.tip[1]-t.bridge[1])-250*.195)<1e-8);}});

import {strokeBallFlight} from './mouse-stroke.js';
import {bridgeHandMarkup} from './cue-stroke.js';
import {recordedBallImpact as originalCollision092} from './ball-impact-sample.js';
test('light ball taps use the exact recording; hard contacts gain a brief bright attack',()=>{
 for(const sr of [44100,48000])for(let variant=0;variant<6;variant++){
  const original=originalCollision092(sr,variant),weight=1-Math.exp(-2*Math.PI*2600/sr);
  const energies=data=>{
   let low=data[0],total=0,high=0;
   for(const x of data){low+=weight*(x-low);total+=x*x;high+=(x-low)**2;}
   return [total,high/total];
  };
  for(const level of [0,2,4])assert.deepEqual(synthesizeImpact('ball',level,sr,variant),original);
  let [total,bright]=energies(original);
  for(const level of [5,6,7]){
   const changed=synthesizeImpact('ball',level,sr,variant),[nextTotal,nextBright]=energies(changed);
   assert.equal(changed.length,original.length);
   assert.ok(changed.every(x=>Number.isFinite(x)&&Math.abs(x)<=.841));
   assert.ok(nextTotal>total&&nextBright>bright);
   assert.equal(changed.at(-1),original.at(-1));
   [total,bright]=[nextTotal,nextBright];
  }
 }
});
test('pocket and iron audio stay damped and separate',()=>{
 for(const kind of ['pocket','iron']){
  const data=synthesizeImpact(kind,6);
  assert.ok(data.length>2000&&data.every(x=>Number.isFinite(x)&&Math.abs(x)<=.841));
  assert.ok(impactProfile(kind,3).cutoff<(kind==='iron'?6000:2500));
 }
});
test('092 panel flight cannot return after rebound and left bridge is mirrored',()=>{const a=strokeBallFlight(2,.3),b=strokeBallFlight(2,.35,a.distance,.05);assert.ok(b.y<=a.y);assert.ok(strokeBallFlight(2,.5).departed);assert.ok(bridgeHandMarkup(.36).includes('scale(0.36 -0.36)'));});

import {pointerTravel,travelPointer,smoothCueTravel,MAX_FOLLOW,STROKE_TOP,STROKE_BOTTOM} from './mouse-stroke.js';
test('093 full scale maps to adjustable bridge and follow; smoothing avoids jumps',()=>{for(const bridge of [.15,.25,.35]){const y=strokePanelGeometry(0,bridge).y;assert.equal(pointerTravel(STROKE_BOTTOM,y,bridge),bridge);assert.equal(pointerTravel(STROKE_TOP,y,bridge),-MAX_FOLLOW);assert.equal(pointerTravel(y,y,bridge),0);for(const t of [-.18,-.09,0,.07,bridge])assert.ok(Math.abs(pointerTravel(travelPointer(t,y,bridge),y,bridge)-t)<1e-9);const p=cueHandPose([500,220],0,6.7,0,0,.195,1550,bridge*1000);assert.ok(Math.abs(Math.hypot(p.tip[0]-p.bridge[0],p.tip[1]-p.bridge[1])-bridge*1000*.195)<1e-9);}const x=smoothCueTravel(.25,-.18,.016);assert.ok(x>0&&x<.25);let p=.25;for(let i=0;i<60;i++)p=smoothCueTravel(p,-.18,.016);assert.ok(Math.abs(p+.18)<.001);});

import {followLimit} from './mouse-stroke.js';
test('094 power-dependent follow and real ball displacement, no minimum launch speed',()=>{assert.ok(followLimit(2.5)>.15&&followLimit(3)>.20);assert.equal(followLimit(4),.30);assert.ok(followThrough(3,.26,3)>followThrough(1,.26,1));assert.ok(strokeBallFlight(.1,.1).y>strokeBallFlight(3,.1).y);assert.equal(strokeBallFlight(3,.2,0,.01).distance,.01);assert.equal(strokeBallFlight(0,.3).distance,0);});

import {CUE_SKINS,cueSkinMarkup} from './cue-skins.js';
import {INITIAL_GAP} from './mouse-stroke.js';
test('095 five distinct cue designs, shared origin, 5 mm starting gap',()=>{assert.equal(INITIAL_GAP,.005);assert.equal(Object.keys(CUE_SKINS).length,5);const designs=Object.keys(CUE_SKINS).map(cueSkinMarkup);assert.equal(new Set(designs).size,5);assert.ok(designs.every(s=>!s.includes('NaN')&&s.includes('M-1550')&&s.includes('#668f99')));assert.ok(Math.abs(cuePose([0,0],0,6.7,0,5*.195)[0]+7.675)<1e-9);});

import {targetedPracticeLayout,trainingPositionValid} from './practice-layout.js';
test('096 targeted layouts are physically bounded, nonoverlapping and have varied pockets',()=>{let seed=96;const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};const pockets=pocketGeometry();for(const kind of ['object','self']){const seen=new Set();let last='';for(let i=0;i<80;i++){const q=targetedPracticeLayout(kind,MODEL,pockets,rand,{verify:false,exclude:last});assert.ok(trainingPositionValid(q.balls,MODEL,pockets));assert.equal(q.kind,kind);assert.notEqual(q.signature,last);last=q.signature;seen.add(q.pocket);}assert.equal(seen.size,6);}});

import {readFileSync as readDesktopSource} from 'node:fs';
test('Single fullscreen entry with CSS fallback; pocket gestures preserved',()=>{const s=readDesktopSource(new URL('./lab.js',import.meta.url),'utf8'),h=readDesktopSource(new URL('./index.html',import.meta.url),'utf8');assert.ok(s.includes('await nativeFullscreenRoot.requestFullscreen()'));assert.ok(!h.includes('id="labNativeFullscreen"'));assert.match(s,/if\(immersive\)exitImmersive\(true,true\);else void openImmersive\(\);/);assert.ok(s.includes("onbill:exercise-exit"));assert.match(s,/svg\.addEventListener\('contextmenu',e=>\{[^\n]*?const id=pocketHit\(e\)/);assert.ok(s.includes("openPocketPlans(id)"));assert.ok(s.includes("!cutOnly&&$('labPocketAdjust').checked"));assert.match(s,/window\.addEventListener\('pagehide',\(\)=>\{if\(!simulatorReloadPending&&\!changingBallSet&&immersive/);});

import {strikeAtSpeed} from './physics.js';

test('measured SI replay preserves legacy launch state at the same speed',()=>{
  const layout=[{id:'cue',x:1.5,y:.9}],params={cueElevation:18,speedScale:1.1,squirtDegrees:1.8};
  const legacy=makeWorld(layout,params),measured=makeWorld(layout,params);
  const speed=strike(legacy,'cue',.4,2,.2,.3);
  assert.ok(Math.abs(strikeAtSpeed(measured,'cue',.4,speed,.2,.3)-speed)<1e-12);
  for(const key of ['vx','vy','rx','ry','wz'])assert.ok(Math.abs(legacy.balls[0][key]-measured.balls[0][key])<1e-12);
});

test('measured SI replay accepts match speed above the training scale',()=>{
  const w=makeWorld([{id:'cue',x:1,y:.8}],{speedScale:.8});
  const speed=4.8;
  assert.ok(speed>speedForPower(4));
  assert.equal(strikeAtSpeed(w,'cue',0,speed),speed);
  assert.ok(Math.abs(w.balls[0].vx-speed)<1e-12);
  assert.throws(()=>strikeAtSpeed(w,'cue',0,-1));
  assert.throws(()=>strikeAtSpeed(w,'cue',0,Infinity));
  while(w.running&&!w.rails)step(w);
  const rail=w.events.find(event=>event.kind==='rail');
  assert.ok(rail.before.cue.vx>0&&rail.after.cue.vx<0);
  assert.equal(Math.hypot(rail.before.cue.vx,rail.before.cue.vy),rail.speedBefore);
  assert.equal(Math.hypot(rail.after.cue.vx,rail.after.cue.vy),rail.speedAfter);
  assert.ok(Number.isFinite(rail.after.cue.rx));
});

test('pocket telemetry keeps the entry motion after the ball stops',()=>{
  const w=makeWorld([{id:'cue',x:1.75,y:.20}]);
  strikeAtSpeed(w,'cue',-Math.PI/2,1.4);
  run(w);
  const event=w.events.find(value=>value.kind==='pocket');
  assert.equal(event.pocket,'TM');
  assert.equal(Math.hypot(event.before.cue.vx,event.before.cue.vy),event.entrySpeed);
  assert.ok(event.before.cue.vy<0);
  assert.equal(w.balls[0].vy,0);
});

import {MATCH_TABLE_PROFILE} from './match-table-profile.js';
import {execFileSync} from 'node:child_process';

test('match cushion preserves speed at impact and retains longitudinal slip',()=>{
  const incoming={vx:-1.2,vy:0,rx:-1.2,ry:0,wz:0};
  const baseline=cushionResponse(incoming,1,0);
  const measured=cushionResponse(incoming,1,0,{...MODEL,...MATCH_TABLE_PROFILE});
  assert.equal(measured.vx,baseline.vx);
  assert.ok(measured.rx<0&&measured.vx-measured.rx>.8);
  for(const ball of [{...incoming,vx:-2,rx:-2},{...incoming,vy:.55,ry:.55},{...incoming,rx:0}]){
    assert.deepEqual(cushionResponse(ball,1,0,{...MODEL,...MATCH_TABLE_PROFILE}),cushionResponse(ball,1,0));
  }
});

test('published table profile regenerates and improves each held-out rail trajectory',()=>{
  const directory=new URL('.',import.meta.url);
  const report=JSON.parse(execFileSync(process.execPath,['tools/match_calibrate.mjs',
    'docs/match-analysis/trajectories.json','docs/match-analysis/annotations.json'],{cwd:directory,encoding:'utf8'}));
  assert.deepEqual(report.profile,MATCH_TABLE_PROFILE);
  assert.equal(report.eligible,true);
  const heldOut=report.results.filter(r=>r.role==='holdout');
  assert.equal(heldOut.length,4);
  for(const row of heldOut)assert.ok(row.calibrated.rmseM<row.baseline.rmseM/3);
});

import {readFileSync as readMatchFile} from 'node:fs';
import {checkMatchShot,matchError,replayPocketApproach} from './match-diagnostics.js';
const readMatch=name=>JSON.parse(readMatchFile(new URL('./docs/match-analysis/'+name,import.meta.url)));
test('099 match comparison never fabricates a coordinate for an occluded ball',()=>{
  const {clips}=readMatch('trajectories.json');
  const {shot_comparison:cases}=readMatch('annotations.json');
  const o=cases.find(c=>c.clip==='fast_corner_object');
  const r=checkMatchShot(o,clips[o.clip],'match','center');
  assert.ok(r.frames.length>20);
  assert.equal(r.pot,null);
  assert.ok(r.railBeforeOcclusion);
  assert.equal(matchError(r,'object',o.ball_contact_s[1],o.first_occlusion_s[0]).rms,null);
  assert.ok(r.frames.every(f=>Number.isFinite(f.elapsed)));
});
test('099 measured in-off terminal state isolates capture; full stroke is not falsely reported as solved',()=>{
  const {shots}=readMatch('recheck.json');
  const {clips}=readMatch('trajectories.json');
  const {shot_comparison:cases}=readMatch('annotations.json');
  const o=cases.find(c=>c.clip==='corner_in_off');
  const r=checkMatchShot(o,clips[o.clip],'match','center');
  assert.equal(r.pot,null);
  assert.ok(matchError(r,'striker',o.ball_contact_s[1],o.first_occlusion_s[0]).rms>.04);
  const a=replayPocketApproach(shots.corner_in_off.terminal_approach);
  assert.ok(a.captured);
  assert.equal(a.events.at(-1).pocket,'BR');
  assert.ok(a.events.some(e=>e.kind==='jaw'));
});
test('iron pot crosses the drawn rear rim at full size, briefly recoils, then sinks',()=>{
  const coords=q=>[field.x+q.x*scale*1000,field.y+q.y*scale*1000];
  const frames={};
  for(const p of pocketGeometry(MODEL)){
    const geometry=pocketVisualGeometry(p.id,MODEL),r=MODEL.radius;
    const w=makeWorld([{id:'cue',x:p.x-p.nx*.30,y:p.y-p.ny*.30}]);
    strike(w,'cue',Math.atan2(p.ny,p.nx),4);run(w);
    const event=w.events.find(e=>e.kind==='pocket');
    assert.equal(event?.pocket,p.id);
    assert.ok(event.iron);
    const d=makePocketDrop(event,p,coords,1,100,r,geometry);
    const slow=makePocketDrop(event,p,coords,.25,100,r,geometry);
    assert.equal(slow.travel,d.travel*4);
    assert.equal(slow.duration,d.duration*4);
    assert.ok(d.travel>0);
    assert.equal(pocketDropFrame(d,100).phase,'approach');
    assert.deepEqual(pocketDropFrame(d,100).point,d.from);
    const hit=pocketDropFrame(d,100+d.travel+.000001);
    for(const f of [pocketDropFrame(d,100+d.travel/2),hit]){
      assert.equal(f.scale,1);assert.equal(f.opacity,1);assert.ok(!f.clip);
    }
    assert.equal(hit.phase,'iron');
    assert.ok(Math.hypot(hit.point[0]-d.wall[0],hit.point[1]-d.wall[1])<1e-5);
    const dx=d.wall[0]-d.from[0],dy=d.wall[1]-d.from[1],forward=dx*p.nx+dy*p.ny;
    assert.ok(forward>3, p.id);
    frames[p.id]=forward;
    // At contact the disk edge touches the rendered quadratic iron rim,
    // which is common to both the standard and Liverpool skins.
    const [a,b]=geometry.jawEnds;
    const c=geometry.middle?[0,a[1]-3.7]:[Math.min(a[0],b[0])-3,Math.min(a[1],b[1])-3];
    const qa=geometry.middle?[a[0],a[1]-3.7]:[a[0]-3,a[1]-6];
    const qb=geometry.middle?[b[0],b[1]-3.7]:[b[0]-6,b[1]-3];
    const distances=[[a,qa,c],[c,qb,b]].flatMap(([start,control,end])=>Array.from({length:257},(_,i)=>{
      const t=i/256,u=1-t,at=k=>u*u*start[k]+2*u*t*control[k]+t*t*end[k];
      return Math.hypot(geometry.px+geometry.sx*at(0)-d.wall[0],geometry.py+geometry.sy*at(1)-d.wall[1]);
    }));
    assert.ok(Math.abs(Math.min(...distances)-(r*scale*1000-.35))<.1,p.id);
    const elapsed=d.travel+d.hold,near=pocketDropFrame(d,100+elapsed-.00001);
    const start=pocketDropFrame(d,100+elapsed+.00001),sink=pocketDropFrame(d,100+elapsed+d.fall*.8);
    assert.ok(Math.hypot(near.point[0]-start.point[0],near.point[1]-start.point[1])<1e-5);
    assert.equal(start.phase,'sink');assert.ok(!sink.clip&&sink.scale<.6&&sink.opacity<1);
    assert.ok(Math.hypot(sink.point[0]-d.wall[0],sink.point[1]-d.wall[1])<.010*scale*1000);
    assert.equal(pocketDropFrame(d,100+d.duration+1),null);
  }
  assert.ok(frames.BR>frames.BM*2);
});
test('099 HTML and offline cache use the same current application entry point',()=>{
  const load=name=>readMatchFile(new URL(name,import.meta.url),'utf8');
  const entry=load('./index.html').match(/<script\b(?=[^>]*\btype="module")[^>]*\bsrc="(app\.js\?v=[^"]+)"/)?.[1];
  const build=JSON.parse(load('./package.json')).version.split('.')[1];
  assert.ok(entry==='app.js?v='+build||entry?.startsWith('app.js?v='+build+'-'),entry);
  assert.ok(load('./sw.js').includes("'./"+entry+"'"));
  const pocketImport=load('./physics-jobs.js').match(/['"](\.\/pocket-lab\.js(?:\?v=\d+)?)[\x27\x22]/)?.[1];
  if(pocketImport)assert.ok(load('./sw.js').includes("'"+pocketImport+"'"));
});
test('release catalogue has no empty or malformed entries',async()=>{
 const {releases}=await import('./history.js');
 for(const release of releases)assert.ok(release?.version&&release?.title);
});
test('099 match playback selector cannot shadow the live table checkbox',()=>{
 const html=readMatchFile(new URL('./index.html',import.meta.url),'utf8');
 const ids=Array.from(html.matchAll(/\bid="([^"]+)"/g),m=>m[1]);
 assert.equal(new Set(ids).size,ids.length);
 assert.match(html,/<select id="labMatchCompareProfile">/);
 assert.match(html,/<input id="labMatchProfile" type="checkbox"/);
});

import {MATCH_TABLE_PROFILE_50} from './match-table-profile.js';
test('100 calibrated response remains restricted to near-normal rolling contacts',()=>{
 const a={vx:-1.2,vy:0,rx:-1.2,ry:0,wz:0}, c={...MODEL,...MATCH_TABLE_PROFILE_50};
 const response=cushionResponse(a,1,0,c);
 assert.ok(response.vx>cushionResponse(a,1,0).vx);
 assert.equal(response.slideOverride,.17);
 for(const b of [{...a,vx:-3,rx:-3},{...a,vy:.58,ry:.58},{...a,rx:0},{...a,wz:.8}]){
  assert.deepEqual(cushionResponse(b,1,0,c),cushionResponse(b,1,0));
 }
});
test('100 independent same-match checks improve early motion; long error remains bounded',()=>{
 const r=JSON.parse(execFileSync(process.execPath,['tools/match_recheck_calibrate.mjs'],{cwd:new URL('.',import.meta.url),encoding:'utf8'}));
 assert.deepEqual(r.model,MATCH_TABLE_PROFILE_50);
 assert.equal(r.eligible,true);
 const checks=r.comparison.filter(x=>x.split==='check');
 assert.equal(checks.length,4);
 assert.ok(checks.every(x=>x.short_after_m<x.short_before_m&&x.long_after_m<x.long_before_m+.003));
});
test('100 all indexed overhead windows have one review row, not one purported shot each',()=>{
 const {items,counts}=readMatch('shot-catalog-100.json');
 const {motion_candidates}=readMatch('segments.json');
 assert.equal(items.length,motion_candidates.length);
 assert.equal(new Set(items.map(x=>x.id)).size,items.length);
 assert.equal(counts.shot,58);
 assert.ok(counts.setup+counts.lag+counts.replay>0);
});

import {runMasterShot,equivalentPower,suggestMasterSpin} from './masters-engine.js';
test('101 masters catalog has ten unique real reference scenes, with comparable tracks and playable engine frames',()=>{
 const {sourceUrl,shots}=readMatch('masters-shots-101.json');
 assert.equal(new URL(sourceUrl).hostname,'rutube.ru');
 assert.equal(shots.length,10);assert.equal(new Set(shots.map(s=>s.id)).size,10);
 for(const s of shots){
  assert.ok(Number.isFinite(s.chapterS)&&s.chapterS>0&&s.chapterS<5457);
  assert.ok(s.observedOutcome&&s.evidence&&s.spinHint);
  assert.ok(['segment','launch'].includes(s.sampleKind));
  for(const points of Object.values(s.track)){
   assert.ok(points.every((p,i)=>p.every(Number.isFinite)&&(!i||points[i-1][0]<p[0])));
  }
  const r=runMasterShot(s);
  assert.ok(r.frames.length>20&&r.initialSpeed>=.1);
  assert.ok(r.frames.every(f=>f.balls.every(b=>Number.isFinite(b.x)&&Number.isFinite(b.y))));
  assert.ok(r.comparison.samples>0&&r.comparison.samples<=r.comparison.available);
  assert.deepEqual(s.recommendedSpin,suggestMasterSpin(s));
 }
 const corner=shots.find(s=>s.id==='corner-in-off');
 assert.match(runMasterShot(corner).outcome,/Совпало забитие/);
 const hard=shots.find(s=>s.id==='fast-corner-object');
 assert.equal(runMasterShot(hard).beyondScale,true);
 assert.match(runMasterShot(hard).outcome,/не упал/);
});
test('101 measured launch speed above training scale is not forced down; conversion is invertible up to the ceiling',()=>{
 assert.equal(equivalentPower(0).powerPercent,0);
 assert.equal(equivalentPower(speedForPower(2.25)).powerPercent,50);
 assert.equal(equivalentPower(speedForPower(4)).beyondScale,false);
 assert.equal(equivalentPower(6.53).beyondScale,true);
 const shot=readMatch('masters-shots-101.json').shots.find(s=>s.id==='early-rails-24');
 const r=runMasterShot(shot);
 assert.ok(r.initialSpeed>6.4);
 assert.ok(r.events.some(e=>e.kind==='ball'));
});
test('102 two independent Zverev–Volodin references compare observed rails with engine calculations',()=>{
 const {shots}=readMatch('masters-zverev-volodin-102.json');
 assert.deepEqual(shots.map(s=>s.expectedRails),[5,1]);
 assert.equal(new Set([...readMatch('masters-shots-101.json').shots,...shots].map(s=>s.id)).size,12);
 for(const s of shots){
  const r=runMasterShot(s);
  assert.ok(s.clockLabel&&s.match&&s.track.cue.length>50);
  assert.ok(s.track.cue.every((p,i)=>p.every(Number.isFinite)&&(!i||p[0]>s.track.cue[i-1][0])));
  assert.ok(r.comparison.samples===s.track.cue.length+(s.track.target?.length??0)&&r.comparison.rmsM>0);
  assert.match(r.outcome,new RegExp(s.expectedRails+' в модели, '+s.expectedRails+' на видео'));
  assert.ok(r.events.filter(e=>e.kind==='rail'&&e.ids.includes(s.striker)).length>=s.expectedRails);
  assert.deepEqual(s.recommendedSpin,suggestMasterSpin(s));
 }
 assert.ok(runMasterShot(shots[1]).comparison.rmsM<.05);
});
test('103 strong stop reference records the measured cue rest without a cushion rebound',()=>{
 const s=readMatch('masters-shots-101.json').shots.find(x=>x.id==='match-101');
 const stop=s.observedStop.cue,hit=s.track.cue.find(p=>p[0]===.545);
 assert.deepEqual(s.track.cue.at(-1),[stop.t,stop.x,stop.y]);
 assert.ok(s.observedDuration>stop.t&&stop.y<MODEL.height-MODEL.radius-.02);
 assert.ok(Math.hypot(stop.x-hit[1],stop.y-hit[2])>.03&&Math.hypot(stop.x-hit[1],stop.y-hit[2])<.07);
 assert.equal(s.expected.pocket,'BM');
 const alternate=runMasterShot(s,{vertical:.4,side:0});
 assert.ok(alternate.frames.length>20);
 assert.ok(alternate.events.some(e=>e.kind==='rail'&&e.ids.includes('cue')));
});
test('103 measured post-contact target moves independently and practice starts before contact',()=>{
 const s=readMatch('masters-zverev-volodin-102.json').shots.find(x=>x.id==='zv-five-cushions');
 const r=runMasterShot(s);
 assert.ok(s.balls.some(b=>b.role==='object'&&b.velocity.every(Number.isFinite)));
 assert.ok(r.comparison.samples===s.track.cue.length+s.track.target.length);
 const target=f=>f.balls.find(b=>b.id==='target');
 assert.ok(Math.hypot(target(r.frames[3]).x-target(r.frames[0]).x,target(r.frames[3]).y-target(r.frames[0]).y)>.02);
 assert.ok(s.transferStart.balls.some(b=>b.role==='object'&&b.id==='target'));
 assert.equal(s.transferStart.velocity,undefined);
 assert.ok(Math.hypot(...s.transferStart.direction)>0);
});
import {HISTORY_LIMIT,recordShot,fineAimOffset,fineAngleStep,rightToLeftPower,validPosition} from './workspace-state.js';
test('most recent ten completed shots, retaining older data and replacing without duplication',()=>{
 const old=Array.from({length:5},(_,i)=>({i}));let h=old;
 assert.equal(HISTORY_LIMIT,10);
 for(let i=5;i<10;i++)h=recordShot(h,{i});
 assert.deepEqual(h.map(s=>s.i),[0,1,2,3,4,5,6,7,8,9]);
 for(let i=10;i<13;i++)h=recordShot(h,{i});
 assert.deepEqual(h.map(s=>s.i),[3,4,5,6,7,8,9,10,11,12]);
 h=recordShot(h,{i:13},9);
 assert.deepEqual(h.map(s=>s.i),[3,4,5,6,7,8,9,10,11,13]);
 h=recordShot(h,{i:14},2);
 assert.deepEqual(h.map(s=>s.i),[3,4,14]);
 assert.deepEqual(old.map(s=>s.i),[0,1,2,3,4]);
});
test('104 right-to-left power and precise aiming',()=>{assert.equal(rightToLeftPower(0),4);assert.equal(rightToLeftPower(1),0);assert.equal(rightToLeftPower(.5),2);assert.ok(Math.abs(fineAimOffset(.5,1)-.5005)<1e-10);assert.ok(fineAngleStep(.034,1)<.00004);assert.ok(validPosition({layout:{cue:[100,100]},heading:0,power:2},['cue']));});
test('104 corresponding rail windows expose paired speeds; unmatched pocket-lip event stays unknown',()=>{
 const ga=readMatch('masters-grankin-averyanov-104.json').shots[0];
 const r=runMasterShot(ga,{vertical:.4,side:0});
 assert.equal(ga.analysis.includes('независимый тест'),true);
 assert.equal(ga.balls[0].color,'white');
 assert.match(r.outcome,/1 в модели, 1 на видео/);
 assert.equal(r.speedChecks.length,2);
 assert.ok(r.speedChecks.every(s=>Number.isFinite(s.model)&&s.model>0));
 const lip=readMatch('masters-shots-101.json').shots.find(s=>s.id==='early-rails-23');
 assert.deepEqual(lip.balls.map(b=>b.color),['white','white']);
 assert.ok(runMasterShot(lip).speedChecks.every(s=>s.model===null));
});
import {masterContactMarkers} from './masters-ui.js';
test('105 contact ghosts use ball centres, respect time, and never infer measured contacts from kinks',()=>{
 const s=readMatch('masters-shots-101.json').shots.find(x=>x.id==='early-rails-23');
 const hits=masterContactMarkers(s,[],'match',8);
 assert.deepEqual(hits.map(e=>[e.ball,e.kind,e.t]),[['cue','lip',2.78],['target','rail',4.1]]);
 assert.equal(masterContactMarkers(s,[],'match',2.75).length,0);
 assert.equal(masterContactMarkers(s,[],'match',2.8).length,1);
 assert.ok(s.track.cue.some(([t,x,y])=>t===hits[0].t&&x===hits[0].x&&y===hits[0].y));
 assert.equal(masterContactMarkers({...s,observedContacts:undefined},runMasterShot(s).events,'match',20).length,0);
 const model=masterContactMarkers(s,runMasterShot(s).events,'model',10);
 assert.ok(model.length>0&&model.every(e=>[e.x,e.y,e.t].every(Number.isFinite)));
 assert.ok(model.every(e=>e.kind==='rail'||e.kind==='jaw'));
});

test('strong stroke temporarily moves the selected manual bridge and lengthens the shared stroke',()=>{
 for(const manual of [150,200,250,350]){
  assert.equal(strokeGeometry(3.49,manual).bridgeMM,manual);
  const a=strokeGeometry(3.5,manual),b=strokeGeometry(4,manual);
  assert.equal(a.manualBridgeMM,manual);assert.equal(b.manualBridgeMM,manual);
  assert.ok(a.bridgeMM>manual&&b.bridgeMM>a.bridgeMM&&b.bridgeMM<=440);
  assert.ok(a.backswingMM>strokeGeometry(3.49,manual).backswingMM&&b.backswingMM>a.backswingMM&&b.backswingMM<b.bridgeMM);
  const plan=strokePlan(4,4,0,manual);
  assert.equal(plan.travel,b.backswingMM);
  assert.equal(chargeTravel(4,305,5,manual),plan.travel);
  const side=strokePanelGeometry(0,b.bridgeMM/1000),top=cueHandPose([500,220],0,6.7,0,0,.195,1550,b.bridgeMM);
  assert.ok(Math.abs((side.bridgeY-side.y)/STROKE_SCALE*1000-(top.tip[0]-top.bridge[0])/.195)<1e-8);
  assert.equal(strokeGeometry(2,manual).bridgeMM,manual);
 }
});
test('side view distance is centre-to-centre in centimetres and calibrated diameters',()=>{
 const t=aimedBallDistance([100,30],[160,110],1000,20);
 assert.deepEqual(t,{centimetres:10,diameters:5});
 assert.deepEqual(aimedBallDistance([200,60],[320,220],2000,40),t);
 assert.equal(aimedBallDistance([100,30],null,1000,20),null);
 assert.equal(aimedBallDistance([100,30],[NaN,40],1000,20),null);
});

import {verticalTipPreset} from './lab.js';
test('tip-length presets use actual millimetres and stay inside the tip envelope',()=>{
  assert.equal(verticalTipPreset(1)*.034,.0125);
  assert.equal(verticalTipPreset(-2),-verticalTipPreset(2));
  assert.ok(Math.abs(verticalTipPreset(2)*.034-.0216)<1e-12);
  assert.ok(verticalTipPreset(2)<.65);
  assert.equal(verticalTipPreset(3),0);
});

import {flukePots} from './shot-outcome.js';
test('fluke notices only unexpected pots in realistic play',()=>{
 const pot=(id,pocket)=>({kind:'pocket',ids:[id],pocket});
 const intended=pot('one','BL'), extras=[pot('two','BL'),pot('one','BR')];
 const events=[intended,...extras,{kind:'jaw',ids:['cue'],pocket:'BL'}];
 assert.deepEqual(flukePots(events,{reality:'realistic',intent:{ball:'one',pocket:'BL'}}),extras);
 assert.deepEqual(flukePots(events,{reality:'realistic',intent:{nominal:[{id:'one',pocket:'BL'}]}}),extras);
 assert.deepEqual(flukePots(events,{reality:'realistic',intent:{nominal:[]}}),[intended,...extras]);
 assert.deepEqual(flukePots(events,{reality:'realistic',intent:null}),[]);
 assert.deepEqual(flukePots(events,{reality:'exact',intent:{nominal:[]}}),[]);
});

test('pocket approach speeds reproduce from their original PTS windows',()=>{
 const observations = [
  'volodin-mironova-pocket-approaches-006-009-012',
  'zverev-volodin-147'
 ].flatMap(name=>{
  const data = JSON.parse(readMatchFile(new URL('./docs/match-analysis/reference-observations/'+name+'.json',import.meta.url)));
  return data.observations??[data];
 });
 for (const obs of observations) {
  const [start,end]=obs.fit_ms;
  const rows=obs.track.filter(row=>row[1]>=start && row[1]<=end);
  assert.ok(rows.length>=4);
  assert.equal(rows[0][1],start);
  assert.equal(rows.at(-1)[1],end);
  assert.ok(rows.every((row,i)=>i===0||rows[i-1][1]<row[1]));
  const t=rows.map(row=>(row[1]-start)/1000);
  const mean=t.reduce((a,b)=>a+b)/t.length;
  const sumTT=t.reduce((sum,value)=>sum+(value-mean)**2,0);
  const slope=i=>t.reduce((sum,value,j)=>sum+(value-mean)*rows[j][i],0)/sumTT;
  assert.ok(Math.abs(Math.hypot(slope(4),slope(5))-obs.speed_m_s)<.002);
  assert.equal(obs.far_jaw_contact,null);
  assert.equal(obs.angle_to_mouth_normal_deg,null);
 }
});

test('pure follow and draw do not change launch heading even with cue elevation',()=>{
  const angle=.371;
  for (const vertical of [-.6,0,.6]) {
    const world=makeWorld([{id:'cue',x:1.75,y:.875}],{cueElevation:4,squirtDegrees:1.8});
    const speed=strike(world,'cue',angle,4,vertical,0);
    const {vx,vy,wz}=world.balls[0];
    assert.ok(Math.abs(Math.atan2(vy,vx)-angle)<1e-12);
    assert.ok(Math.abs(speed-Math.hypot(vx,vy))<1e-12);
    assert.ok(Math.abs(wz)<1e-12);
  }
});

import {planPocketShots} from './pocket-shot-planner.js';
test('pocket planner supplies independently verified direct foreign, thick and thin routes',()=>{
 const input={gameKey:'russian',strikerId:'cue',targetId:'one',pocketId:'TL',force:1.7,tip:{side:0,vertical:0},aim:-2.356194490192345,
  physicsOptions:{railCueAssist:true},balls:[{id:'cue',x:.6479190750187263,y:.8326101195788942},{id:'one',x:.5598778735473752,y:.39910722841508683}]};
 const plans=planPocketShots(input);
 const offsets={};
 for(const [kind,plan] of Object.entries(plans)){
  assert.ok(plan,kind);
  const world=makeWorld(input.balls,input.physicsOptions);
  strike(world,'cue',plan.aim,plan.force,plan.tip.vertical,plan.tip.side);
  for(let n=0;n<4000&&world.running;n++)step(world);
  const first=world.events.find(e=>e.kind==='ball');
  assert.deepEqual(first.ids,['cue','one']);
  const expectedBall=kind==='object'?'one':'cue';
  assert.ok(world.events.some(e=>e.kind==='pocket'&&e.ids[0]===expectedBall&&e.pocket==='TL'),kind);
  const {vx,vy}=first.before.cue;
  offsets[kind]=Math.abs(vx*first.normal[1]-vy*first.normal[0])/Math.hypot(vx,vy);
 }
 assert.equal(plans.object.force,input.force);
 assert.deepEqual(plans.object.tip,input.tip);
 assert.ok(offsets.inOffThick<=.60 && offsets.inOffThin>=.72,offsets);
 assert.equal(planPocketShots({...input,balls:[input.balls[0]]}).object,null);
 assert.equal(planPocketShots({...input,balls:[{id:'cue',x:.8,y:.8},{id:'one',x:.4,y:.4}]}).inOffThin,null);
});

test('foreign plans use the clicked pocket and current force for all six pockets',()=>{
 for(const {id,x,y,nx,ny} of pocketGeometry()){
  const balls=[{id:'cue',x:x-.85*nx,y:y-.85*ny},{id:'one',x:x-.40*nx,y:y-.40*ny}];
  const params={railCueAssist:true};
  const plans=planPocketShots({balls,strikerId:'cue',targetId:'one',pocketId:id,force:2.5,tip:{side:0,vertical:0},aim:Math.atan2(ny,nx),physicsOptions:params});
  assert.ok(plans.object,id);
  assert.equal(plans.object.force,2.5);
  const w=makeWorld(balls,params);
  strike(w,'cue',plans.object.aim,plans.object.force,0,0);
  for(let n=0;n<4000&&w.running;n++)step(w);
  assert.ok(w.events.some(e=>e.kind==='pocket'&&e.ids[0]==='one'&&e.pocket===id),id);
 }
});

import {releases} from './history.js';
test('release history ends at the version shown in the app',()=>{
 const pkg=JSON.parse(readDesktopSource(new URL('./package.json',import.meta.url),'utf8'));
 assert.equal(releases.at(-1).version,pkg.version.split('.').slice(0,2).join('.'));
 assert.equal(new Set(releases.map(r=>r.version)).size,releases.length);
});

test('Zverev–Volodin 224 rebound speeds and angles reproduce without assuming spin',()=>{
 const data=JSON.parse(readMatchFile(new URL('./docs/match-analysis/reference-observations/pocket-mouth-and-rail-224.json',import.meta.url)));
 const rail=data.oblique_rail;
 assert.equal(rail.spin,null);
 assert.equal(rail.fits.length,2);
 for(const [i,{window_ms:[start,end],speed_m_s,angle_from_rail_normal_deg}] of rail.fits.entries()){
  const rows=rail.track.filter(r=>r[1]>=start&&r[1]<=end);
  assert.ok(rows.length>=5);
  assert.equal(rows[0][1],start);
  assert.equal(rows.at(-1)[1],end);
  assert.ok(i===0?end<=rail.contact_bracket_ms[0]:start>=rail.contact_bracket_ms[1]);
  const t=rows.map(r=>(r[1]-start)/1000),m=t.reduce((a,b)=>a+b)/t.length;
  const sumTT=t.reduce((a,b)=>a+(b-m)**2,0);
  const d=col=>t.reduce((a,b,j)=>a+(b-m)*rows[j][col],0)/sumTT;
  const [vx,vy]=[d(4),d(5)];
  assert.ok(i===0?vx<0:vx>0);
  assert.ok(Math.abs(Math.hypot(vx,vy)-speed_m_s)<.002);
  assert.ok(Math.abs(Math.atan2(Math.abs(vy),Math.abs(vx))*180/Math.PI-angle_from_rail_normal_deg)<.03);
 }
 for(const shot of data.pocket_geometry.observations){
  assert.equal(shot.far_jaw_contact,null);
  assert.equal(shot.rear_wall_contact,null);
  assert.ok(shot.conditional_range_deg[1]>shot.conditional_range_deg[0]+20);
 }
});

import {displayedBallColor,normalizeCueFinish,burgundyGradient} from './ball-finish.js';
test('burgundy cue is a display option, preserves held match colors and dimensions',()=>{
 assert.equal(normalizeCueFinish('orange'),'current');
 assert.equal(displayedBallColor('cue','current'),'yellow');
 assert.equal(displayedBallColor('cue','burgundy'),'burgundy');
 assert.equal(displayedBallColor('one','burgundy'),'white');
 assert.equal(displayedBallColor('cue','burgundy',{cue:'yellow'}),'yellow');
 assert.equal(displayedBallColor('cue','burgundy',{cue:'white'}),'white');
 assert.equal(displayedBallColor('one','burgundy',{one:'yellow'}),'yellow');
 assert.match(burgundyGradient('sample'),/<radialGradient id="sample"/);
 assert.equal(equipment.ballDiameter,68);
 assert.equal(MODEL.radius,.034);
 assert.equal(MODEL.mass,.281);
});

import {powerHoldTravel} from './keyboard-mode.js';
test('unmodified vertical arrows hold power, while horizontal arrows and tip modifiers keep their own controls',()=>{
 assert.deepEqual(keyboardArrowAction({key:'ArrowUp'}),{mode:'power',continuous:true,direction:1,delta:.05});
 assert.deepEqual(keyboardArrowAction({key:'ArrowDown',shiftKey:true}),{mode:'power',continuous:true,direction:-1,delta:-.01});
 assert.equal(keyboardArrowAction({key:'ArrowLeft'}).mode,'aim');
 assert.equal(keyboardArrowAction({key:'ArrowDown',altKey:true}).mode,'tip');
 assert.equal(powerHoldTravel(100),0);
 assert.ok(powerHoldTravel(500)>powerHoldTravel(300));
 assert.equal(powerHoldTravel(700,true),powerHoldTravel(700)*.25);
 assert.ok(powerHoldTravel(1016)-powerHoldTravel(1000)<.02);
});

test('practice presets verify preferred low object pots or a centre fallback, and one-tip in-offs',()=>{
 let seed=783;const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
 const model={...MODEL,cueElevation:0,railCueAssist:true},pockets=pocketGeometry();
 for(const kind of ['object','self'])for(let i=0;i<3;i++){
  const q=targetedPracticeLayout(kind,model,pockets,rand),p=q.preset,id=kind==='object'?'one':'cue';
  assert.ok(q.verified&&p, JSON.stringify(q));assert.equal(p.side,0);
  if(kind==='self')assert.ok(Math.abs(p.vertical-verticalTipPreset(1,model.radius))<1e-10);
  else {
   const low=verticalTipPreset(-1,model.radius);
   assert.ok(Math.abs(p.vertical-low)<1e-10||p.vertical===0);
   if(i===0)assert.ok(Math.abs(p.vertical-low)<1e-10,'prefer the low tip when the pot is verified');
  }
  const w=makeWorld(q.balls,model);strike(w,'cue',p.heading,p.power,p.vertical,p.side);
  while(w.running&&!w.potted.includes(id))step(w);
  const firstContact=w.events.findIndex(e=>e.kind==='ball'&&e.ids.includes('cue')&&e.ids.includes('one'));
  const entry=w.events.findIndex(e=>e.kind==='pocket'&&e.ids.includes(id)&&e.pocket===q.pocket);
  assert.ok(firstContact>=0&&entry>firstContact);
 }
});

import {diagnoseMiss,railMissCutLabel,firstShotContact,suggestedReviewPocket} from './miss-review.js';
test('realistic missed pot uses recorded collision, not predicted ideal trajectory',()=>{
 const p=pocketGeometry().find(x=>x.id==='BL'), cfg={...MODEL,railCueAssist:true,squirtDegrees:0,cueElevation:0};
 const layout=[{id:'cue',x:2.9,y:.38},{id:'one',x:.32,y:1.56}],a=2.7146057912131543;
 const run=e=>{const w=makeWorld(layout,{...cfg,...e.params,recordTrails:true});strike(w,'cue',e.angle,e.power,e.vertical,e.side);while(w.running)step(w);return w;};
 const ideal=run(sampleExecution(a,2,0,0,cfg,1,false)),actual=run(sampleExecution(a,2,0,0,cfg,1,true));
 const intent={ball:'one',pocket:'BL'},shot={striker:'cue',target:'one',reality:'realistic',intent,expectedCut:0};
 assert.ok(ideal.potted.includes('one'));assert.ok(!actual.potted.includes('one'));
 assert.equal(diagnoseMiss(ideal,shot),null);
 assert.equal(diagnoseMiss(actual,{...shot,reality:'exact'}).kind,'jaw');
 const inferred=diagnoseMiss(actual,{...shot,intent:null});
 assert.equal(inferred?.id,'one');assert.equal(inferred?.pocket,'BL');
 const reason=diagnoseMiss(actual,shot);
 assert.match(reason.reason,/дальнюю губку/);assert.match(reason.detail,/Резка: задано 100%, при ударе/);
 assert.equal(reason.time,actual.events.find(e=>e.kind==='jaw'&&e.pocket==='BL'&&e.ids.includes('one')).time);
 assert.deepEqual(reason.center,[p.x,p.y]);
});

test('actual overlap is locked to the first ball collision, not rolling centres or a later collision',()=>{
 const first={kind:'ball',ids:['cue','one'],centers:{cue:[0,0],one:[.06,-.01675]},before:{cue:{vx:4,vy:0}}};
 const later={...first,ids:['cue','two'],centers:{cue:[1,0],two:[1.06,-.04489]}};
 const world={c:{radius:.0335},events:[first,later],balls:[{id:'cue',x:2,y:1},{id:'one',x:3,y:1.5}]};
 assert.equal(firstShotContact(world,'cue').target,'one');
 assert.equal(firstShotContact(world,'cue').cut,.25);
 assert.equal(firstShotContact({...world,events:[]},'cue'),null);
});

test('rail miss compares planned and measured overlap only for the relevant contact',()=>{
 const shot={striker:'cue',target:'one',expectedTarget:'one',expectedCut:.4,reality:'realistic',
  intent:{ball:'one',pocket:'TM'}};
 const hit={kind:'ball',time:.2,ids:['cue','one'],centers:{cue:[0,0],one:[.06,-.01675]},before:{cue:{vx:4,vy:0}}};
 const world={c:{radius:.0335},events:[hit],pockets:pocketGeometry(),balls:[]};
 const info=diagnoseMiss(world,shot);
 assert.deepEqual(info.cutPercent,{planned:60,actual:75});
 assert.equal(railMissCutLabel(info),'Резка: задано 60% · при ударе 75%');
 assert.equal(railMissCutLabel(info,true),'Резка 60% → 75%');
 assert.match(info.detail,/толще/);
 const unrelated={...hit,ids:['cue','two'],centers:{cue:[0,0],two:[.06,-.01675]}};
 assert.deepEqual(diagnoseMiss({...world,events:[unrelated]},shot).cutPercent,{planned:60,actual:null});
 const noContact=diagnoseMiss({...world,events:[]},shot);
 assert.equal(railMissCutLabel(noContact),'Резка: задано 60% · при ударе не измерена');
 assert.match(noContact.reason,/не коснулся/);
 const measured=diagnoseMiss(world,{...shot,expectedCut:undefined});
 assert.equal(railMissCutLabel(measured),'Резка: при ударе 75%');
 assert.equal(railMissCutLabel({cutPercent:{planned:null,actual:0}}),'Резка: при ударе 0%');
});

test('straight rail miss direction uses the table axes for both middle pockets',()=>{
 const pockets=pocketGeometry(),shot={striker:'cue',reality:'exact'};
 for(const id of ['TM','BM']){
  const p=pockets.find(p=>p.id===id);
  for(const [delta,text] of [[-.075,'левее'],[.075,'правее']]){
   const event={kind:'rail',ids:['cue'],x:p.x+delta,y:p.y-MODEL.radius*p.ny,time:1,ny:-p.ny};
   const world={c:MODEL,events:[event],pockets,balls:[{id:'cue',x:1,y:.3}]};
   const info=diagnoseMiss(world,{...shot,intent:{ball:'cue',pocket:id}});
   assert.equal(info.reason,'Шар попал в длинный борт '+text+' лузы.');
  }
 }
});

test('review finds an observed cue jaw without treating it as a predicted pot or a miscued aim',()=>{
 const p=pocketGeometry().find(x=>x.id==='TM'),shot={striker:'cue',target:'one',reality:'realistic'};
 const jaw={kind:'jaw',ids:['cue'],pocket:'TM',x:p.x-.016,y:p.y+.02,time:1.3};
 const rail={kind:'rail',ids:['cue'],x:.8,y:.034,time:.2,ny:1};
 const w={c:MODEL,events:[rail,jaw],pockets:pocketGeometry(),balls:[{id:'cue',x:1,y:.4}]};
 const info=diagnoseMiss(w,shot);assert.equal(info.id,'cue');assert.equal(info.pocket,'TM');
 assert.match(info.reason,/губку/);assert.equal(info.detail,'');
 assert.equal(diagnoseMiss({...w,events:[rail]},shot),null);
 assert.equal(diagnoseMiss({...w,events:[jaw,{kind:'pocket',ids:['cue'],pocket:'TM'}]},shot),null);
});

import {clothNapDef} from './cloth-nap.js';
test('cloth nap is a deterministic pair of paths, with a denser pool material instead of a grid',()=>{
 const russian=clothNapDef('testNap'),pool=clothNapDef('testNap','pool');
 assert.equal(clothNapDef('testNap'),russian);
 assert.equal((russian.match(/<path /g)||[]).length,2);
 assert.ok(pool.length>1.3*russian.length);
 assert.match(russian,/patternUnits="userSpaceOnUse"/);
 assert.doesNotMatch(russian,/<rect|filter|feTurbulence/);
});

test('a direct near-mouth guide can identify the goal without an asynchronous pot preview',()=>{
 const pockets=pocketGeometry();
 assert.equal(suggestedReviewPocket([.32,1.56],[-.295,.165],{kind:'rail',point:[.085,1.697]},pockets),'BL');
 assert.equal(suggestedReviewPocket([.32,1.56],[1,0],{kind:'rail',point:[3.46,1.56]},pockets),null);
});

import {cueSideProfile,sidePointerTravel} from './mouse-stroke.js';
test('side projection uses vertical contact and leaves room for the full cue and follow',()=>{
 for(const w of [760,1024,1800]){
  const level=cueSideProfile(w),high=cueSideProfile(w,.4,45,.1),low=cueSideProfile(w,-.4);
  assert.ok(high.cy<level.cy&&level.cy<low.cy&&Math.abs(high.ballX/w-.34)<1e-10&&level.angle>0&&high.angle>level.angle);
  for(const p of [level,high,low]){
   assert.ok(p.cx+(1.55+.44)*p.scale*Math.cos(p.angle)<w);
   assert.ok(p.cy-(1.55+.44)*p.scale*Math.sin(p.angle)>0);
   assert.ok(p.ballX-.32*p.scale>0);
   assert.equal(sidePointerTravel(p.cx,p),0);
   assert.ok(sidePointerTravel(p.cx+.3*p.scale,p)>0&&sidePointerTravel(p.cx-.3*p.scale,p)<0);
  }
 }
});

import {tableStrokeProjection,tableStrokeCommand,tableReleaseDraw} from './table-stroke.js';
test('table drag follows heading without needing to start on the cue shaft',()=>{
 const heading=3*Math.PI/4,start=[1.4,1.16],q=(t,offset=0)=>[start[0]+t*Math.SQRT1_2+offset,start[1]-t*Math.SQRT1_2+offset];
 const state=(t,active,offset)=>{const d=tableStrokeProjection(start,q(t,offset),heading);return tableStrokeCommand(d.back,d.cross,active);};
 assert.equal(state(.02,false).kind,'wait');
 assert.equal(state(.4,false).kind,'start');
 assert.ok(state(-.018,true).travel>0);
 assert.ok(state(-.11,true).travel<0);
 assert.equal(state(.12,true,.22).kind,'cancel');
 assert.equal(state(-.4,false).kind,'cancel');
});

test('release gesture only arms at the bridge and disarms when pulled forward',()=>{
 for(const bridge of [.15,.25,.44]){
  assert.deepEqual(tableReleaseDraw(bridge+.2,bridge),{travel:bridge,ready:true});
  assert.equal(tableReleaseDraw(bridge-.005,bridge).ready,true);
  assert.equal(tableReleaseDraw(bridge-.03,bridge).ready,false);
  assert.deepEqual(tableReleaseDraw(-.2,bridge),{travel:.001,ready:false});
 }
});

import {clothLaunchMark,emptyBallSpot,isNewBallKey,randomBallSpot} from './table-session.js';
test('N spots balls without overlap; fast launch marks are short, directional, and clipped to cloth',()=>{
 const field={x:52,y:53,w:684,h:342},positions={};
 assert.ok(isNewBallKey({code:'KeyN',key:'т'}));assert.ok(!isNewBallKey({code:'KeyH',key:'н'}));
 for(let id=0;id<16;id++){
  const p=emptyBallSpot(field,6.6,positions,id===0?[223,224]:undefined);
  assert.ok(p&&Object.values(positions).every(([x,y])=>Math.hypot(p.x-x,p.y-y)>13.2));
  positions[id]=[p.x,p.y];
 }
 assert.equal(clothLaunchMark(field,[223,224],0,2.4,195),null);
 const mark=clothLaunchMark(field,[223,224],Math.PI/2,4.2,195);
 assert.ok(mark.b[1]>mark.a[1]&&Math.abs(mark.b[0]-mark.a[0])<1e-8);
 assert.equal(clothLaunchMark(field,[733,224],0,4.2,195),null);
});

test('quick add samples the whole playable cloth and avoids occupied positions',()=>{
 const field={x:52,y:53,w:684,h:342},r=6.6;
 let seq=[.06,.08,.91,.89],draw=()=>seq.shift();
 const first=randomBallSpot(field,r,{},draw);
 const second=randomBallSpot(field,r,{a:[first.x,first.y]},draw);
 assert.ok(first.x<130&&first.y<115&&second.x>650&&second.y>340);
 assert.ok(Math.hypot(second.x-first.x,second.y-first.y)>2*r);
 const repeated=randomBallSpot(field,r,{a:[field.x+field.w/2,field.y+field.h/2]},()=>.5);
 assert.ok(repeated&&Math.hypot(repeated.x-394,repeated.y-224)>2*r);
 assert.equal(randomBallSpot({x:0,y:0,w:4,h:4},r,{},()=>.5),null);
});

import {quickPot,quickPotCandidates} from './fast-table.js';
test('speed-mode prefers a nearby straight pot even if another object is much closer to a pocket',()=>{
 const balls=[{id:'cue',x:1.75,y:1.1},{id:'one',x:3.40,y:1.62},{id:'two',x:1.75,y:.65}];
 const shots=quickPotCandidates(balls,'cue',MODEL),nearPocket=shots.find(s=>s.object==='one'&&s.pocket==='BR');
 assert.equal(shots[0].object,'two');assert.equal(shots[0].pocket,'TM');
 assert.ok(nearPocket.pocketDistance<shots[0].pocketDistance&&nearPocket.cutAngle>shots[0].cutAngle+30);
 assert.deepEqual(quickPotCandidates(balls.slice().reverse(),'cue',MODEL),shots);
 const first=quickPot(balls,'cue',2.5,0,0,MODEL);
 assert.equal(first.potId,'two');assert.equal(first.pocket,'TM');assert.ok(first.cutAngle<.1);
 const w=makeWorld(balls);strike(w,'cue',first.angle,first.power,first.vertical,first.side);
 while(w.running&&!w.potted.includes('two'))step(w);
 assert.equal(w.events.find(e=>e.kind==='pocket'&&e.ids.includes('two'))?.pocket,'TM');
});

test('speed-mode removes blocked paths before checking a bounded shortlist and preserves settings',()=>{
 const balls=[{id:'cue',x:1.75,y:1.1},{id:'one',x:3.40,y:1.62},{id:'two',x:1.75,y:.65}];
 for(const y of [.31,.84]){
  const blocked=[...balls,{id:'three',x:1.75,y}];
  assert.ok(!quickPotCandidates(blocked,'cue',MODEL).some(s=>s.object==='two'&&s.pocket==='TM'));
  const next=quickPot(blocked,'cue',2.5,0,0,MODEL);assert.equal(next?.object,'one');
 }
 const options=[],result=quickPot(balls,'cue',2,.1,-.2,MODEL,(l,s,id,p,k,a,power,v,h,c,adjust,opts)=>{
  options.push({id,p,power,v,h,adjust,opts});return options.length===2?{object:id,angle:a}:null;
 });
 assert.equal(options.length,2);assert.equal(result.object,options[1].id);
 assert.ok(options.every(q=>q.power===2&&q.v===.1&&q.h===-.2&&q.adjust===false&&q.opts.directOnly));
 assert.equal(quickPot(balls,'cue',0,0,0,MODEL),null);
});

test('speed-mode reassesses the actual layout after each successful shot',()=>{
 const balls=[{id:'cue',x:1.75,y:.86},{id:'one',x:1.75,y:1.26},{id:'two',x:1.75,y:.62},{id:'three',x:.13,y:.18}];
 const w=makeWorld(balls);strike(w,'cue',Math.PI/2,2,0,0);while(w.running)step(w);
 assert.deepEqual(w.potted,['one']);
 const next=quickPot(w.balls.filter(b=>!b.potted),'cue',2,0,0,MODEL);
 assert.equal(next?.object,'two');assert.equal(next?.pocket,'TM');
 assert.ok(next?.cueDistance>.5&&next?.cutAngle<.1);
});

test('pocket menu finds the in-off from the ball nearest the mouth, with and without side spin',()=>{
 const balls=[{id:'cue',x:3.223823975720789,y:.8417047184170472},{id:'two',x:3.1282245827010624,y:1.6035007610350076},{id:'one',x:1.5,y:.65}];
 const cfg={...MODEL,railCueAssist:true,squirtDegrees:1.8};
 const plans=planPocketShots({balls,strikerId:'cue',targetId:'one',pocketId:'BR',gameKey:'russian',force:4,tip:{side:-.503,vertical:-.165},aim:1.64,physicsOptions:cfg});
 assert.equal(plans.inOffThick?.targetId,'two');assert.ok(plans.inOffThick.tip.side<0);
 assert.equal(plans.inOffAlternate?.targetId,'two');assert.equal(plans.inOffAlternate.tip.side,0);
 for(const p of [plans.inOffThick,plans.inOffAlternate]){
  const w=makeWorld(balls,cfg);strike(w,'cue',p.aim,p.force,p.tip.vertical,p.tip.side);
  while(w.running&&!w.potted.includes('cue'))step(w);
  assert.ok(w.events.some(e=>e.kind==='pocket'&&e.pocket==='BR'&&e.ids.includes('cue')));
 }
});

import {pocketEntryPredictions,entryTints} from './pocket-entry.js';
test('132 forecasts distinguish clean entry from a jaw and ignore unrelated contacts',()=>{
 const e=(kind,ids,pocket,iron)=>({kind,ids,pocket,iron});
 const hits=pocketEntryPredictions([e('jaw',['white'],'TM'),e('ball',['white','cue']),e('jaw',['cue'],'BR'),
   e('pocket',['white'],'TM',true),e('pocket',['cue'],'BR'),e('jaw',['one'],'BL'),e('pocket',['one'],'TR')]);
 assert.deepEqual(hits.map(x=>[x.pocket,x.entry,x.iron]),[['TM','clean',true],['BR','jaw',false],['TR','clean',false]]);
 assert.deepEqual([...entryTints(hits)],[['TM','clean'],['BR','jaw'],['TR','clean']]);
});
test('132 fast clean center pot reaches the back wall without touching a jaw',()=>{
 const shoot=off=>{
   const layout=[{id:'cue',x:1.75+off,y:.63},{id:'one',x:1.75+off,y:.28}],w=makeWorld(layout,MODEL);
   strike(w,'cue',-Math.PI/2,3.8,0,0);
   for(let i=0;i<2000&&w.running;i++)step(w);
   return w.events;
 };
 const events=shoot(.005),[pot]=pocketEntryPredictions(events),event=events.find(e=>e.kind==='pocket');
 assert.deepEqual(pot,{id:'one',pocket:'TM',entry:'clean',iron:true});
 assert.equal(pocketEntryPredictions(shoot(.010))[0].entry,'jaw');
 assert.equal(pocketEntryPredictions(shoot(.015)).length,0);
 assert.equal(event.captureDepth,event.backWallDepth);
 const iron=impactProfile('iron',event.entrySpeed),quiet=impactProfile('pocket',event.entrySpeed);
 assert.ok(iron.gain>1.5*quiet.gain && iron.cutoff>2*quiet.cutoff);
});

import {BALL_SETS,DEFAULT_BALL_SET,LEGACY_BALL_SET,ballRadiusPx,fitPositionBallSet,positionEquipment,snapshotBallSet} from './equipment-profiles.js';
test('133 selecting a different set keeps legal centers and gently separates tangent balls',()=>{
 const r=ballRadiusPx(DEFAULT_BALL_SET);
 const layout={cue:[field.x+90,field.y+70],one:[field.x+90+2*r,field.y+70],two:[field.x+130,field.y+90]};
 assert.deepEqual(fitPositionBallSet(layout,field,DEFAULT_BALL_SET),layout);
 const large=fitPositionBallSet(layout,field,'premier-68'),d=2*ballRadiusPx('premier-68');
 assert.ok(Math.hypot(large.cue[0]-large.one[0],large.cue[1]-large.one[1])>=d-1e-4);
 assert.deepEqual(large.two,layout.two);
 assert.equal(fitPositionBallSet({cue:layout.cue,one:layout.cue},field,'premier-68'),null);
});
test('133 position equipment is an explicit metric contract, archived shots stay legacy',()=>{
 assert.equal(snapshotBallSet({params:{}}),LEGACY_BALL_SET);
 assert.equal(snapshotBallSet({ballSet:'premier-68'}),'premier-68');
 const v=positionEquipment();
 assert.equal(v.schemaVersion,1);
 assert.equal(v.coordinateUnit,'m');
 assert.deepEqual(v.field,{width:3.5,height:1.75});
 assert.equal(v.ballDiameter,BALL_SETS[DEFAULT_BALL_SET].diameter);
 assert.equal(v.ballMass,.256);
});

import {checkFrenchSpin,FRENCH_VARIANTS} from './french-spin.js';
test('136 French in-off depends on follow and running english, with mirrored jaws',()=>{
 for(const [ballSet,duration] of [['super-pro-67',.536],['premier-68',.763]]){
  for(const pocket of ['BL','BR']){
   const results=FRENCH_VARIANTS.map(kind=>checkFrenchSpin(ballSet,pocket,kind));
   const [follow,...control]=results;
   assert.deepEqual(follow.pots,['cue']);
   assert.equal(follow.termination,'rest');
   assert.ok(follow.whiteJaw.time<follow.cueJaw.time&&follow.cueJaw.time<follow.cuePot.time);
   assert.ok(Math.abs(follow.cuePot.time-duration)<.004);
   assert.equal(follow.ballContacts,2,'on these positions the balls meet again after the object rebounds');
   assert.ok(control.every(x=>!x.cuePot&&x.whiteJaw));
  }
 }
});

import {projectSideMarker,nextSideObject} from './side-projection.js';
test('137 the camera projects real follow and draw rotation in opposite directions',()=>{
 const a=.35,p=[0,-.6,.8];
 const forward=projectSideMarker([Math.cos(a),0,Math.sin(a),0],p,0);
 const back=projectSideMarker([Math.cos(a),0,-Math.sin(a),0],p,0);
 assert.ok(forward.depth>.5 && back.depth>.5);
 assert.ok(forward.x<0 && back.x>0);
 assert.ok(Math.abs(forward.x+back.x)<1e-12);
});
test('137 first outgoing object distance distinguishes a ball from the cushion',()=>{
 const c={...MODEL};
 const near=nextSideObject({cue:[.4,.9],one:[.8,.9],two:[1.2,.9]},'cue','one',[1,0],c);
 assert.equal(near.kind,'ball');assert.equal(near.id,'two');
 assert.ok(Math.abs(near.distance-(.4-2*c.radius))<1e-8);
 const far=nextSideObject({cue:[.4,.9],one:[.8,.9]},'cue','one',[1,0],c);
 assert.equal(far.kind,'rail');assert.ok(far.distance>near.distance);
});

test('pocket capture is irreversible even while other balls are still moving',()=>{
  const w=makeWorld([{id:'cue',x:1.75,y:.31},{id:'two',x:2.5,y:1.1}]);
  strike(w,'cue',-Math.PI/2,3.5);
  const b=w.balls[0];while(w.running&&!b.potted)step(w);
  const event=w.events.find(e=>e.kind==='pocket'&&e.ids[0]==='cue');
  assert.ok(b.potted&&event?.iron);
  const point=[b.x,b.y];
  w.balls[1].vx=1.7;w.running=true;
  for(let i=0;i<240&&w.running;i++){
    step(w);
    assert.ok(b.potted);
    assert.deepEqual([b.x,b.y,b.vx,b.vy,b.rx,b.ry,b.wz],[...point,0,0,0,0,0]);
  }
  assert.equal(w.events.filter(e=>e.ids.includes('cue')&&e.time>=event.time).length,1);
});

test('cue speed trace is opt-in; launch impulse, drag and first impact are recorded',()=>{
 const balls=[{id:'cue',x:1,y:.7},{id:'one',x:1.7,y:.7}];
 const ordinary=makeWorld(balls),recorded=makeWorld(balls,{recordSpeed:true});
 const speed=strike(recorded,'cue',0,4.5,0,0);strike(ordinary,'cue',0,4.5,0,0);
 while(recorded.running){step(recorded);step(ordinary);}
 assert.ok(!Object.hasOwn(ordinary,'speedTrace'));
 assert.deepEqual(recorded.balls,ordinary.balls);
 const {launch,points}=recorded.speedTrace;
 assert.deepEqual(launch,{time:0,speed});
 assert.equal(points[0].kind,'launch');
 assert.ok(points[1].speed<speed);
 const impact=points.findIndex(p=>p.kind==='ball');
 assert.ok(impact>1);
 assert.equal(points[impact].time,points[impact-1].time);
 assert.ok(points[impact].speed<points[impact-1].speed);
 assert.equal(points.at(-1).speed,0);
});

import {cueBallHoldTravel,cueBallKeyboardPosition} from './keyboard-mode.js';
test('Mac Control arrows move the cue ball while Command and non-Mac Control still edit power',()=>{
 const right={key:'ArrowRight',ctrlKey:true};
 assert.deepEqual(keyboardArrowAction(right,true),{mode:'cue-move',vector:[1,0],delta:0});
 assert.deepEqual(keyboardArrowAction({key:'ArrowUp',ctrlKey:true},true).vector,[0,-1]);
 assert.equal(keyboardArrowAction(right,false).delta,.1);
 assert.deepEqual(keyboardArrowAction({...right,metaKey:true},true),{mode:'native',delta:0});
 assert.equal(keyboardArrowAction({...right,altKey:true},true).mode,'blocked');
 assert.equal(keyboardEditMode({key:'Control',ctrlKey:true},true,true),'aim');
 assert.ok(cueBallHoldTravel(100,16)<cueBallHoldTravel(500,16));
 assert.ok(cueBallHoldTravel(500,16)<cueBallHoldTravel(1200,16));
 assert.equal(cueBallHoldTravel(1200,35),cueBallHoldTravel(1200,3500));
});
test('keyboard cue ball placement stays inside the rails and cannot pass through balls',()=>{
 const area={x:0,y:0,w:100,h:50};
 assert.deepEqual(cueBallKeyboardPosition([10,25],[-1,0],20,area,2,[]),[2,25]);
 assert.equal(cueBallKeyboardPosition([2,25],[-1,0],1,area,2,[]),null);
 assert.equal(cueBallKeyboardPosition([10,25],[1,0],30,area,2,[[20,25]]),null);
 assert.equal(cueBallKeyboardPosition([10,25],[1,0],3,area,2,[[16,25]]),null);
 assert.deepEqual(cueBallKeyboardPosition([10,25],[-1,0],3,area,2,[[14,25]]),[7,25]);
});

import {headingForLockedCut} from './keyboard-mode.js';
test('locked cut retains exact signed offset as the cue moves around a fixed target',()=>{
 const target=[90,60],r=5;
 for(const offset of [-.999,-.5,0,.5,.999]){
  const angles=[];
  for(const cue of [[30,40],[30,65],[110,20]]){
   const a=headingForLockedCut(cue,target,r,offset);
   const contact=firstAimContact({cue,one:target},'cue',a,r);
   assert.equal(contact.id,'one');
   assert.ok(Math.abs(contact.offset-offset)<1e-9);
   angles.push(a);
  }
  assert.equal(new Set(angles).size,3);
 }
 assert.equal(headingForLockedCut([87,60],target,r,.5),null);
});

import {equipmentPhysics} from "./equipment-profiles.js";
import {pocketProfileParams,DEFAULT_POCKET_PROFILE} from "./pocket-profiles.js";
import {STOP_SHOT,stopShotSetup,isStopShotPosition,stopShotEquivalentPower,stopShotProbe,stopShotSpin} from './stop-shot-101.js';
for(const ballSet of ['super-pro-67','premier-68'])test('match 101 training stop shot uses real backspin and pots · '+ballSet,()=>{
 const c={...equipmentPhysics({ballSet}),...pocketProfileParams(DEFAULT_POCKET_PROFILE),railCueAssist:true,rubberCompression:.002,cueElevation:0,squirtDegrees:1.8,swerveElevation:3.2};
 const scene=stopShotSetup(c),m=stopShotProbe(scene,c);
 assert.ok(isStopShotPosition(scene.balls,c));assert.ok(!isStopShotPosition(scene.balls.slice(0,1),c));
 assert.equal(m.pocket,STOP_SHOT.pocket);assert.ok(m.launch>3.56&&m.launch<3.60);
 assert.ok(stopShotEquivalentPower(c)<scene.preset.power);
 assert.ok(m.contact);assert.deepEqual(m.contact.ids,['cue','ball6']);
 const {heading,power,vertical,side}=scene.preset,w=makeWorld(scene.balls,c);strike(w,'cue',heading,power,vertical,side);
 const early=stopShotSpin(w.balls[0],heading,c.radius);
 assert.ok(early.spin< -500);
 while(w.running&&w.time<.25)step(w);
 const sliding=stopShotSpin(w.balls[0],heading,c.radius);
 assert.ok(sliding.spin<0&&sliding.spin>early.spin&&sliding.speed<early.speed);
 const before=stopShotSpin(m.contact.before.cue,heading,c.radius),after=stopShotSpin(m.contact.after.cue,heading,c.radius);
 assert.ok(before.speed>2.47&&before.speed<2.53);
 assert.ok(after.speed>.075&&after.speed<.11);
 assert.ok(m.rest>.009&&m.rest<.025);
 assert.equal(m.termination,'rest');
 assert.ok(!m.events.some(e=>['rail','jaw','pocket'].includes(e.kind)&&e.ids.includes('cue')));
});


test('keyboard charge reverses from current power, without waiting at endpoints',()=>{
 const t=CHARGE_MS,init={at:100,elapsed:0,reversing:false};
 assert.equal(keyboardChargeElapsed(init,99,t),0);
 assert.equal(keyboardChargeElapsed(init,10000,t),t);
 const down=reverseKeyboardCharge(init,10000,true,t);
 assert.equal(keyboardChargeElapsed(down,10180,t),t-180);
 const up=reverseKeyboardCharge(down,10180,false,t);
 assert.equal(keyboardChargeElapsed(up,10200,t),t-160);
 assert.equal(keyboardChargeElapsed(down,20000,t),0);
 const fromZero=reverseKeyboardCharge(down,20000,false,t);
 assert.equal(keyboardChargeElapsed(fromZero,20018,t),18);
 const beforeTap=reverseKeyboardCharge(init,50,true,t);
 assert.equal(keyboardChargeElapsed(beforeTap,800,t),0);
});
