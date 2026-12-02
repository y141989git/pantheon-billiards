import test from 'node:test';import assert from 'node:assert/strict';import {sample,validate,at} from './exercises.js';
test('valid scenario',()=>assert.equal(validate(sample).id,109));test('interpolation',()=>assert.ok(Math.abs(at(sample,1.3).balls.cue[0]-(394+sample.frames[2].balls.cue[0])/2)<1e-8));test('pocket visibility after contact',()=>{assert.equal(at(sample,2.59).balls.one[2],true);assert.equal(at(sample,2.6).balls.one[2],false)});test('invalid chronology',()=>{const e=structuredClone(sample);e.frames[1].t=0;assert.throws(()=>validate(e))});test('bounds',()=>{const e=structuredClone(sample);e.frames[0].balls.cue[0]=-1;assert.throws(()=>validate(e))});
import {equipment,field,ballRadius,cornerTips,middleTips,scale,tableMarkup} from './table.js';import {matches,exerciseTags} from './exercises.js';
test('exact scale and 2:1 field',()=>{assert.equal(field.w/field.h,2);assert.ok(Math.abs(2*ballRadius/scale-equipment.ballDiameter)<1e-10)});
test('pocket throats in scale',()=>{for(const [tips,mm] of [[cornerTips,72],[middleTips,82]])assert.ok(Math.abs(Math.hypot(tips[0][0]-tips[1][0],tips[0][1]-tips[1][1])/scale-mm)<1e-10)});
test('legacy tag and search',()=>{const e=structuredClone(sample);delete e.tags;assert.deepEqual(exerciseTags(e),['клап-штос']);assert.equal(matches(e,'клапштос','клап-штос'),true);assert.equal(matches(e,'','накат'),false);assert.equal(matches(e,'109',''),true)});
test('unknown tag rejected',()=>{const e=structuredClone(sample);e.tags=['other'];assert.throws(()=>validate(e))});
test('table markup includes all balls and zone',()=>{const s=tableMarkup(['cue','one','two']);for(const id of ['cue','one','two','zone','path'])assert.ok(s.includes('id="'+id+'"'));assert.ok(!s.includes('NaN'));});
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
test('default 2.5 and live per-shot indicator',()=>{assert.equal(shotPower(sample,sample.shots[0]),2.5);assert.equal(shotPower(basicInOff,basicInOff.shots[0]),1.25);const e=structuredClone(sample);e.shots[1].power=4;const p=playbackTimeline(e),[a,b]=p.shots;assert.equal(shotIndicator(p,a.start).progress,0);assert.equal(shotIndicator(p,a.hit).progress,1);assert.equal(shotIndicator(p,b.start).power,4);assert.equal(shotIndicator(p,b.start).progress,0);assert.equal(shotIndicator(p,b.start).ball,'two');});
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
test('free table power and cut limits',()=>{assert.equal(MAX_POWER,4);assert.equal(speedForPower(0),0);assert.ok(speedForPower(4)>speedForPower(3.5));assert.equal(snapCut(.54),.5);assert.equal(snapCut(-.66),-.7);assert.equal(snapCut(1),.9);});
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
test('keyboard charge increments 1% every 18ms and caps at 4',()=>{assert.equal(CHARGE_MS,1800);assert.equal(chargedPower(0),0);assert.equal(chargedPower(17),0);assert.equal(chargedPower(18),.04);assert.equal(chargedPower(450),1);assert.equal(chargedPower(1125),2.48);assert.equal(chargedPower(1800),4);assert.equal(chargedPower(9000),4);});

import {referenceDistance,MODEL} from './physics.js';
test('trainer calibration: 0.5 through 4 traverses with default cloth and center hit',()=>{for(const power of [.5,1,1.5,2,2.5,3,3.5,4]){const w=makeWorld([{id:'cue',x:MODEL.radius+1e-6,y:MODEL.height/2}],{recordTrails:true});strike(w,'cue',0,power);run(w);assert.ok(Math.abs(w.balls[0].distance-referenceDistance(power))<.015);assert.equal(w.termination,'rest');if(power===2){assert.ok(w.balls[0].x<MODEL.radius+.015);assert.ok(w.trails.cue.length>=2);}}});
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
test('pocket ruler snaps in 68mm increments and respects occupied positions',()=>{const p=pocketGeometry().find(p=>p.id==='TM'),r=pocketRuler(p,[1.75,.274]);assert.equal(r.n,4);assert.ok(Math.abs(r.snap[1]-.272)<1e-10);assert.equal(pocketRuler(p,[1.75,.274],{cue:[1.75,.272]}).snap,null);});
test('harder rolling half-ball shot curves later',()=>{const l=[{id:'cue',x:1.75,y:1.1},{id:'one',x:1.95,y:1.1}],a=cutAim([1.75,1.1],[1.95,1.1],.034,.5).angle,g1=exitGuide(l,'cue','one',a,1,.4),g3=exitGuide(l,'cue','one',a,3,.4);assert.ok(g3.bendDistance>g1.bendDistance&&g3.rollDistance>g1.rollDistance);});

test('hard rail rebound does not accelerate during subsequent cloth slip',()=>{for(const spin of [-1.6,-1,0,1,1.6]){const r=cushionResponse({vx:1.5,vy:-2,rx:1.5*spin,ry:-2*spin,wz:.3},0,1),w=makeWorld([{id:'cue',x:1,y:.0341}]);Object.assign(w.balls[0],{vx:r.vx,vy:r.vy,rx:r.rx,ry:r.ry,wz:r.wz});w.running=true;let prev=Math.hypot(r.vx,r.vy);assert.ok(prev<=2.25+1e-9);for(let i=0;i<100&&!w.rails;i++){step(w);const b=w.balls[0],v=Math.hypot(b.vx,b.vy);assert.ok(v<=prev+1e-9);prev=v;}}});

import {spotRuler,spinMetrics} from './physics.js';
test('spot ruler four orthogonal directions',()=>{for(const [x,y] of [[1,0],[-1,0],[0,1],[0,-1]]){const r=spotRuler([.875,.875],[.875+x*.279,.875+y*.279]);assert.equal(r.n,4);assert.ok(Math.abs(r.snap[0]-.875-x*.272)<1e-9&&Math.abs(r.snap[1]-.875-y*.272)<1e-9);}});
test('running and reverse side spin differ from neutral at the same cushion',()=>{const b={vx:-1.2,vy:-1.6,rx:-1.2,ry:-1.6,wz:0},r=cushionResponse({...b,wz:2.2},0,1),n=cushionResponse(b,0,1),s=cushionResponse({...b,wz:-2.2},0,1);assert.ok(r.outAngle>n.outAngle&&n.outAngle>s.outAngle);assert.ok(Math.hypot(r.vx,r.vy)<=2.05+1e-9);});

import {releasePower} from './physics.js';
test('short space uses selected power, long space charges',()=>{assert.equal(releasePower(2.5,100),2.5);assert.equal(releasePower(2.5,900),2);assert.equal(releasePower(2.5,1800),4);});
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
