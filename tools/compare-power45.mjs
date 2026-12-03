import {parseArgs} from 'node:util';
import {equipmentPhysics} from '../equipment-profiles.js';
import {MODEL,MAX_POWER,accessibleTip,firstAimContact,makeWorld,referenceDistance,speedForPower,step,strike,strikeAtSpeed} from '../physics-russian.js';

// Approximate geometry read from the user's 2048 × 1332 OnBill screenshot.
// Origin is the upper-left of the playing surface; +x right, +y down.
const fieldPx={left:95,right:1511,top:154,bottom:861};
const shotPx={cue:[1300.4,252.7],one:[769.8,309.9],ghost:[795,301],aimGuide:[110,342]};
const forceLevels=[3.5,4,4.25,4.5];
const sampleTimes=[.05,.1,.2];
const params={...equipmentPhysics(),railCueAssist:true,cueElevation:0,squirtDegrees:1.8,swerveElevation:3.2};
const metre=([x,y])=>[(x-fieldPx.left)/(fieldPx.right-fieldPx.left)*params.width,(y-fieldPx.top)/(fieldPx.bottom-fieldPx.top)*params.height];
const positions={cue:metre(shotPx.cue),one:metre(shotPx.one)};
const ghost=metre(shotPx.ghost);
const rawHeading=Math.atan2(ghost[1]-positions.cue[1],ghost[0]-positions.cue[0]);
const rawAim=firstAimContact(positions,'cue',rawHeading,params.radius);
const guide=metre(shotPx.aimGuide),guideAngle=Math.atan2(guide[1]-positions.cue[1],guide[0]-positions.cue[0]);
const angle=guideAngle+.016*Math.PI/180;
const [side,vertical]=[16.1,-14.7].map(mm=>mm/1000/params.radius);
const {values}=parseArgs({options:{json:{type:'boolean'}}});
const n=(x,d=5)=>Number.isFinite(x)?Number(x.toFixed(d)):null;
const mag=m=>m?Math.hypot(m.vx,m.vy):null;
const layout=Object.entries(positions).map(([id,[x,y]])=>({id,x,y}));

function compareShot(force,heading=angle){
 if(force>MAX_POWER)return {force,supported:false};
 const w=makeWorld(layout,params),cue=w.balls[0];
 const launch=strike(w,'cue',heading,force,vertical,side);
 const samples=[]; let encounter;
 while(w.running){
  step(w);
  encounter??=w.events.find(e=>e.kind==='ball'&&e.ids.includes('cue')&&e.ids.includes('one'));
  while(samples.length<sampleTimes.length&&w.time>=sampleTimes[samples.length]-1e-9){
   const t=sampleTimes[samples.length];
   if(!encounter||t<encounter.time-1e-9)samples.push({t,travelM:n(cue.distance),speedMps:n(mag(cue))});
   else samples.push({t,travelM:null,speedMps:null});
  }
 }
 const objectPot=w.events.find(e=>e.kind==='pocket'&&e.ids.includes('one'));
 const cuePot=w.events.find(e=>e.kind==='pocket'&&e.ids.includes('cue'));
 const incoming=encounter?.before?.cue,normal=encounter?.normal;
 const physicalOverlap=incoming&&normal?1-Math.min(1,Math.abs(incoming.vx*normal[1]-incoming.vy*normal[0])/mag(incoming)):null;
 return {force,supported:true,launchMps:n(launch),samples,
  encounterS:n(encounter?.time),cueBeforeMps:n(mag(encounter?.before?.cue)),
  cueAfterMps:n(mag(encounter?.after?.cue)),objectAfterMps:n(mag(encounter?.after?.one)),
  objectPocket:objectPot?.pocket??null,objectPotTimeS:n(objectPot?.time),
  objectJawContacts:w.events.filter(e=>e.kind==='jaw'&&e.ids.includes('one')).length,
  cuePocket:cuePot?.pocket??null,cuePotTimeS:n(cuePot?.time),physicalOverlap:n(physicalOverlap),
  cueJawContacts:w.events.filter(e=>e.kind==='jaw'&&e.ids.includes('cue')).length,
  cueRailContacts:w.events.filter(e=>e.kind==='rail'&&e.ids.includes('cue')).length,
  endCue:w.balls[0].potted?null:[n(cue.x),n(cue.y)]};
}

// Repeat the original power calibration on an empty table, with the legacy
// mass/profile. Report both the engine's speed and the inverse solution.
function emptyDistance(speed){
 const w=makeWorld([{id:'cue',x:MODEL.radius,y:MODEL.height/2}]);
 strikeAtSpeed(w,'cue',0,speed);
 while(w.running)step(w);
 return w.balls[0].distance;
}
function inverse(force){
 const traverse=MODEL.width-2*MODEL.radius, target=force*traverse;
 let lo=0,hi=8;
 for(let i=0;i<36;i++){
  const mid=(lo+hi)/2;
  if(emptyDistance(mid)<target)lo=mid;else hi=mid;
 }
 const modelSpeed=force<=MAX_POWER?speedForPower(force):null;
 const modelDistance=modelSpeed===null?null:emptyDistance(modelSpeed);
 return {force,targetDistanceM:n(target),inverseSpeedMps:n(hi,7),inverseTraverses:n(emptyDistance(hi)/traverse,7),
  modelSpeedMps:n(modelSpeed,7),modelTraverses:n(modelDistance===null?NaN:modelDistance/traverse,7),
  modelReferenceM:force<=MAX_POWER?n(referenceDistance(force)):null};
}
const actualTip=accessibleTip(layout[0],angle,side,vertical,params);
const report={
  note:'Screenshot reconstruction and simulator output, not real-table measurements. Default squirt 1.8 degrees assumed; the estimated heading is adjusted by 0.016 degrees to reproduce the shown jaw then upper-middle pocket at force 4. All variants reuse it.',
  positionsM:Object.fromEntries(Object.entries(positions).map(([k,point])=>[k,point.map(x=>n(x))])),
  centreDistanceM:n(Math.hypot(positions.cue[0]-positions.one[0],positions.cue[1]-positions.one[1])),
  headingDegrees:n(angle*180/Math.PI),rawGhostOverlap:n(rawAim?.overlap),visualGuideDegrees:n(guideAngle*180/Math.PI),
  requestedTipMm:[16.1,-14.7],appliedTipMm:[actualTip.side,actualTip.vertical].map(x=>n(x*params.radius*1000,3)),
  scene:forceLevels.map(force=>compareShot(force)),
  adjusted45:{headingDegrees:175.65,deltaDegrees:n(175.65-angle*180/Math.PI),...compareShot(4.5,175.65*Math.PI/180)},
  emptyTable:forceLevels.map(inverse)
};
if(values.json)console.log(JSON.stringify(report,null,2));
else{
 console.log(report.note);
 console.log('Scene:',report.positionsM,'distance',report.centreDistanceM,'m; heading',report.headingDegrees,'deg; applied tip',report.appliedTipMm,'mm');
 console.table(report.scene.map(({samples,...r})=>({...r,...Object.fromEntries((samples??[]).map(s=>[`travelAt${s.t*1000}msM`,s.travelM]))})));
 console.log('Separately re-aimed 4.5, same tip:', {headingDegrees:report.adjusted45.headingDegrees,deltaDegrees:report.adjusted45.deltaDegrees,pocket:report.adjusted45.cuePocket,pocketTimeS:report.adjusted45.cuePotTimeS});
 console.table(report.emptyTable);
}
