import {mountTrainingRailReview} from './training-rail-review.js?v=272';
import {planRollThroughDemo,rollThroughDemoScored,manualRollThroughProgress} from './exercise-demonstration.js?v=1';
import {legendCoronaModel,legendCoronaFelt,legendCoronaCushion} from './legend-corona-table.js?v=1';
import {pocketOverflightLabel,pocketEventAudio} from './pocket-entry-presentation.js?v=1';
import {mountCutPerspective,cutShiftMM} from './cut-perspective.js?v=cue-eye';
import {MIXED_PROFILES,POOL_TRAINING_BALL,normalizeMixedBalls,mixedBallPatch,mixedBallRadiusPx,mixedPosition} from './mixed-balls.js?v=263';
import {poolBall} from './pool.js?v=285';
import {AUTO_PYRAMID_GOAL,AUTO_PYRAMID_DRY_LIMIT,autoPyramidProgress} from './auto-pyramid.js?v=291';
import {moscowCuePlacement,moscowRestartHouse,moscowOutcome,validMoscowPlacement} from './moscow-pyramid.mjs?v=274-ai';
import {normalizeAiReality,aiShotReality,preserveAiRun} from './ai-match-state.js?v=1';
import {GUIDE_MODES,guidePrefix,guideLength,guideDistance,readGuideMode} from './guide-display.js?v=284';
import {railBridgeGeometry,tightRailPower,upperBridgeGeometry,RAIL_TIGHT_GAP} from './rail-bridge.js?v=knuckles';
import {mountTableZoom} from './table-zoom.js?v=1';
import {startTableModel,startFelt,startCushion} from './start-table.js?v=1';
import {READY_VARIANTS} from './ready-variants.js?v=full-tip';
import {normalizePracticeHistory,rememberPracticePosition} from './practice-layout.js?v=full-tip';
import {mountReadyCards,planReadyInsertion,readyCards} from './ready-setups.js?v=full-tip';
import {createTrainingTray,mountTrainingTray,trayPairAvailable,trainingTrayPreferredSpot} from './training-tray.js?v=4';
import {createTrainingPairs,mountTrainingPairs,pairAvailable} from './training-pairs.js?v=2';
import {inferEnterPocket,guidedPocketHeading,relevantPocketPots,POCKET_ASSIST_NEAR_DISTANCE,pocketMouthBrake,brakeKeyboardPocketStep,pocketEntryLabel} from './pocket-aim-assist.js?v=282';
import {releases} from './history.js?v=294';
import {createBallFrameSampler,createBallVisualPainter} from './ball-animation.js?v=188';
import {matchTvModel,matchTvFelt,matchTvCushion} from './match-tv-table.js?v=206';
import {academyPosition,classifyAcademyContact} from './academy-shots.js?v=pocket-audit';
import {STOP_SHOT,stopShotSetup,isStopShotPosition,stopShotEquivalentPower,stopShotProbe,stopShotSpin} from './stop-shot-101.js?v=161';
import {parseFeltHex,feltPalettes,feltHexFromHsl,feltHsl} from './felt-palette.js?v=165';
import {launchSandboxAction,gestureVelocity,gestureRotation,elasticLaunch,scatterForSandbox,sandboxMotion,sandboxScatterAction,arrestSandboxBall} from './sandbox-throw.js?v=live';
import {mountPersonalImpactBank} from './personal-impact-bank.js?v=157';
import {MATCH_BREAK,matchBreakSetup,strikeExecution,matchBreakMotion,lowerRightBreakSetup,probeLowerRightBreak,BREAK_BR_POCKET} from './break-2615.js?v=236';
import {detectChakChak,mountChakWarning} from './chak-chak.js?v=170';
import {mountPocketGallery} from './pocket-gallery.js?v=155';
import {DEFAULT_POCKET_PROFILE,POCKET_PROFILE_STORAGE,getPocketProfile,normalizePocketProfile,pocketProfileParams} from './pocket-profiles.js?v=146';
import {mountUserHotkeys,cueTipLetterArrow} from './user-hotkeys.js?v=280';
import {mountSettingsSearch,scrollToSetting,settingsCatalog,settingSearchId} from './settings-search.js?v=264';
import {spotlight} from './site-search-index.js?v=280';
import {applySettingTips} from './settings-tips.js?v=262';
import {emptyBallSpot,randomBallSpot,clothLaunchMark} from './table-session.js?v=233';
import {TRAINING_RESPOT_KEY,planTrainingRespot,trainingPlacementPose,mountTrainingPlacement} from './training-respot.js?v=1';
import {tableStrokeProjection,tableStrokeCommand,tableReleaseDraw,nearTableCue} from './table-stroke.js?v=220';
import {createReplayPreshot} from './replay-preshot.js?v=279';
import {actualReplayPot,replayWorldAt,stepReplayOffset} from './replay-timeline.js?v=pocket-audit';
import {initialReplayZoom,saveReplayZoom,replayZoomCameras,replayZoomCenter,replayPocketResolution,replayResolutionReached,firstReplayImpact,CONTACT_FREEZE_MS,CONTACT_SPARK_MS,pinnedContactFrame} from './replay-zoom.js?v=239-mixed';
import {diagnoseMiss,railMissCutLabel,firstShotContact,suggestedReviewPocket,trainingRetryCut,trainingRetryGoal} from './miss-review.js?v=271';
import {CUE_FINISH_KEY,CUE_FINISHES,cueFinishName,cueBallPreview,wornCueWear,wornBurgundyGradient,normalizeCueFinish,displayedBallColor,ballEdge,burgundyGradient,CUE_ROTOR_AXES,paintCueRotor,paintAmberCueGradient} from './ball-finish.js?v=263';
import {sortedBallPockets,pocketSpinSide} from './pocket-shot-planner.js?v=285';
import {mountPocketShotMenu,pocketPlanNumber} from './pocket-shot-menu.js?v=285';
import {mountSidebar} from './sidebar-layout.js?v=214-appearance';
import {dupletBank,tripletBank,unintendedPocketPot,scoringJaw,frenchJawPot,flukePots,hangingBalls} from './shot-outcome.js?v=french-jaw';
import {crowdReactionForCapture} from './crowd-reaction.js?v=289';
import {mountMatchLab} from './lab-match.js?v=157';
import {MATCH_TABLE_PROFILE,MATCH_TABLE_PROFILE_50} from './match-table-profile.js?v=100';
import {CUE_SKINS,cueSkinMarkup} from './cue-skins.js?v=095';
import {stopMarker} from './stop-display.js?v=217';
import {placeCutLabel} from './cut-label-layout.js?v=280';
import {formatSideDistance} from './side-projection.js?v=distance-units';
import {formatTableDistance} from './table-distance.js?v=1';
import {mountReplaySideSpin,resolveReplayFollow} from './replay-side-spin.js?v=285';
import {mountCoachFeedback,readCoachFeedback} from './coach-feedback.js?v=292';
import {mountLocalCoachReview} from './coach-review-local.js?v=294';
import {prepareCoachReview,findCoachReviewMiss,coachReviewOpenPot} from './coach-review-shot.js?v=294';
import {mountReplayCueEye} from './replay-cue-eye.js?v=293';
import {mountMouseStroke,powerForCueSpeed,followThrough,FOLLOW_MS} from './mouse-stroke.js?v=267';
import {setTableCue,removeTableCue,tableCueActive} from './cue-left-on-table.js?v=184';
import {cueAfterStroke,mountTableCueVisual,TABLE_CUE_LIFT_SECONDS,TABLE_CUE_TRANSFER_SECONDS} from './cue-table-visual.js?v=212';
import {HISTORY_LIMIT,POSITION_LIMIT,recordShot,readWorkspace,saveWorkspace,validPosition,fineAimOffset,fineAngleStep,rightToLeftPower} from './workspace-state.js?v=143';
import {keyboardEditMode,keyboardArrowAction,powerHoldTravel,cueBallHoldTravel,cueBallKeyboardPosition,headingForLockedCut,keyboardChargeElapsed,reverseKeyboardCharge} from './keyboard-mode.js?v=188';
import {mountSpinEffect} from './spin-effect.js?v=239-mixed';
import {mountMotionTrail} from './motion-trail.js?v=084';
import {recordTrainingMarks,validTrainingMarks} from './training-marks.js?v=083';
import {sampleExecution} from './risk-model.js?v=155';
import {shotVariation,aimFrameStep} from './shot-variation.js?v=155';
import {mountInteriorPaint,pocketInteriorEvents} from './pocket-interior-view.js?v=round-rim';
import {makePocketDrop,pocketDropFrame,pocketDropOrientation} from './pocket-drop.js?v=293';
import {mountReferenceLab} from './lab-reference.js?v=155';
import {mountPocketLab} from './lab-pocket.js?v=155';
import {mountShotPowerPalette,shotPowerMeterGradient} from './shot-power-palette.js?v=gradient';
import {preparedStrokePlan,preparedStrokeAt,strokeDistance,strokeGeometry,chargeDistance,chargeTravel,cuePose,mountCueHands,aimedBallDistance,IN_OFF_BRIDGE_PAUSE_MS} from './cue-stroke.js?v=287';
import {createImpactAudio} from './impact-audio.js?v=275';
import {loadLocalMatchImpacts} from './local-impact-samples.js?v=1';
import {mountChalk} from './chalk-effects.js?v=063';
import {createShotClock} from './shot-analysis.js?v=188';
import {mountShotAnalysis} from './lab-analysis.js?v=155';
import {mountInOffTheory} from './lab-theory.js?v=072';
import {classifyInOff} from './in-off-theory.js?v=059';
import {createBallSurfaceRenderer,initialBallOrientation} from './lab-render.js?v=285';
import {tableMarkup,field,scale,pocketVisualGeometry,updateTablePocketGeometry,setTableFieldMarkings,POCKET_NUMBERS,setPocketLabels} from './table.js?v=285';
import {applyFeltWear,feltWearStyle} from './felt-wear.js?v=222';
import {ballRadiusPx,ballSetProfile,readBallSet,saveBallSet,normalizeBallSet,equipmentPhysics,snapshotBallSet,fitPositionBallSet} from './equipment-profiles.js?v=133';
import {pocketEntryPredictions,entryTints,nearPocketPreviewMisses,previewMissReason} from './pocket-entry.js?v=246';
import {mountLabFavoriteShots,favoriteSnapshot} from './lab-favorite-shots.js?v=286';
import {favoriteOutcome} from './favorite-shot-kind.js?v=211';
import {liverpoolModel,liverpoolCloth,setTableModel} from './liverpool-table.js?v=206';
import {frenchSpinPosition} from './french-spin.js?v=155';
import {STRAIGHT_SETUPS,straightSetup} from './straight-setups.js?v=155';
import {CUE_DEFAULT,normalizeCueMass,automaticObjectStroke,objectShotStrength} from './cue-equipment.js?v=285-coach';
import {projectSideMarker,nextSideObject,sideShotMotion} from './side-projection.js?v=distance-units';
import {keys,ballAt} from './exercises.js?v=155';
import {POCKET_INTERIORS_EXPERIMENTAL,MODEL,makeWorld,strike,step,tipOffset,speedForPower,cutAim,snapCut,MAX_POWER,cueApproachContact,firstAimContact,pocketGeometry,pocketAim,objectGuideEnd,keyboardCut,chargedPower,CHARGE_MS,nearestGuidePocket,referenceDistance,tipMarkerRadius,accessibleTip,pocketRuler,spotRuler,spinMetrics,TAP_MS,restGeometry,nextWhiteBall,REST_SUPPORT,pyramidLayout,exerciseAim,tangentGuide,choosePocketTarget,compensateCueHeading,nextAimTarget} from './physics-russian.js?v=271-mouth';
const ns='http://www.w3.org/2000/svg',S=scale*1000,clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
// Tip marks are measured in mm from the centre; legacy callers retain 68 mm.
export function verticalTipPreset(count,radius=MODEL.radius,diameterMm=12.5){
 if(![-2,-1,1,2].includes(count))return 0;
 const tipDiameter=diameterMm/1000,gap=.0005,limit=tipOffset(0,1)[1]*radius-gap;
 return Math.sign(count)*Math.min(Math.abs(count)*tipDiameter,limit)/radius;
}
// Hold-to-scrub runs on display frames, not the operating system's key repeat.
// A tap still moves exactly one 60-fps review frame.
export function replayArrowTravel(last,now,notBefore,rate){
 const start=Math.max(last,notBefore,now-34),end=Math.max(start,now);
 // Integrate an S-curve so the ramp is the same at 30, 60 and 120 Hz.
 const ramp=1150,initial=.20,top=3.0;
 const area=t=>{
  const ms=Math.max(0,t-notBefore),p=Math.min(1,ms/ramp);
  return initial*ms+(top-initial)*(ramp*(p**3-p**4/2)+Math.max(0,ms-ramp));
 };
 return (area(end)-area(start))*Math.max(.1,Math.min(1,Number(rate)||1));
}
export function keyboardTip(side,vertical,key,coarse=false){const d={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,1],ArrowDown:[0,-1]}[key];if(!d)return null;const step=coarse?.1:.02;return tipOffset(side+d[0]*step,vertical+d[1]*step);}
// A replay may begin after a collision. Transfer only known centres and offer
// an editable shot; do not make a secondary moving ball stationary in a replay.
export function masterPracticeStart(shot,spin,speedScale=1,equipment=MODEL){
 const start=shot?.transferStart??shot;
 if(!Array.isArray(start?.balls)||!start.balls.length||start.balls.length>keys.length)return null;
 const ids=new Map();
 for(const b of start.balls){
  if(typeof b?.id!=='string'||ids.has(b.id)||![b.x,b.y].every(Number.isFinite)
    ||b.x<-.015||b.x>MODEL.width+.015||b.y<-.015||b.y>MODEL.height+.015)return null;
  ids.set(b.id,b);
 }
 if(!ids.has(start.striker))return null;
 const cue=start.balls.find(b=>b.role==='cue')?.id??(ids.has('cue')?'cue':null);
 const targetId=[start.target,shot?.expected?.ball,start.balls.find(b=>b.role==='target')?.id,'target']
  .find(id=>id!==start.striker&&id!==cue&&ids.has(id));
 const map=new Map();
 if(cue!==null)map.set(cue,'cue');
 const whites=keys.slice(1);
 for(const id of [targetId,...ids.keys()])if(ids.has(id)&&!map.has(id)){
  if(!whites.length)return null;
  map.set(id,whites.shift());
 }
 const layout=Object.fromEntries(start.balls.map(b=>[map.get(b.id),[
  field.x+clamp(b.x,0,MODEL.width)*S,field.y+clamp(b.y,0,MODEL.height)*S
 ]]));
 const vector=v=>Array.isArray(v)&&v.length===2&&v.every(Number.isFinite)&&Math.hypot(...v)>0;
 const velocity=vector(start.velocity)?start.velocity:null;
 const direction=vector(start.direction)?start.direction:velocity;
 const heading=direction?Math.atan2(direction[1],direction[0]):0;
 const kind=start.sampleKind??'segment';
 const speed=velocity?Math.hypot(...velocity):null;
 const scaleFactor=Number.isFinite(speedScale)&&speedScale>0?speedScale:1;
 const ceiling=speedForPower(MAX_POWER,scaleFactor,equipment);
 let power=2.5;
 if(speed!==null){
  let lo=0,hi=MAX_POWER;
  for(let i=0;i<34;i++){const m=(lo+hi)/2;if(speedForPower(m,scaleFactor,equipment)<speed)lo=m;else hi=m;}
  power=Math.round((lo+hi)*50)/100;
 }
 const hypothesis=kind==='position'?(start.recommendedSpin??{}):(spin??start.recommendedSpin??shot?.recommendedSpin??{});
 const [side,vertical]=tipOffset(Number.isFinite(hypothesis.side)?hypothesis.side:0,Number.isFinite(hypothesis.vertical)?hypothesis.vertical:0);
 const colors=Object.fromEntries(start.balls.filter(b=>['white','yellow','red'].includes(b.color)).map(b=>[map.get(b.id),b.color]));
 return {layout,colors,striker:map.get(start.striker),target:map.get(targetId)??'',heading,power,speed,
  beyondScale:speed!==null&&speed>ceiling+1e-8,side,vertical,kind,label:start.label??'',title:shot?.title??''};
}
import {createPhysicsClient} from './physics-client.js?v=pocket-audit';
export function mountLab(catalog={}){
let userHotkeys=null,boardZoom=null,zoomSeat=null,zoomPendingPlacement=null;
const $=id=>document.getElementById(id),svg=$('labTable'),ballSet=readBallSet(),ballSpec=ballSetProfile(ballSet),
 equipment=equipmentPhysics({ballSet}),ballRadius=ballRadiusPx(ballSet),ballSetSelect=$('labBallSet');
ballSetSelect.value=ballSet;
svg.dataset.ballSet=ballSet;
const fieldMarkingsInput=$('labTableMarkings'),fieldMarkingsKey='onbill-table-markings-v1';
const labelModeKey='onbill-pocket-labels-v1';
const pocketLabelInput=$('labPocketLabels');
const validPocketLabelMode=value=>['rim','inside','felt'].includes(value)?value:'rim';
let pocketLabelMode='rim';
try{pocketLabelMode=validPocketLabelMode(localStorage.getItem(labelModeKey));}catch(_){}
pocketLabelInput.value=pocketLabelMode;

try{fieldMarkingsInput.checked=localStorage.getItem(fieldMarkingsKey)!=='off';}catch(_){}
fieldMarkingsInput.onchange=()=>{
 const on=fieldMarkingsInput.checked;
 setTableFieldMarkings(svg,on);
 for(const lens of [contactLens,pocketLens])setTableFieldMarkings(lens.svg,on);
 try{localStorage.setItem(fieldMarkingsKey,on?'on':'off');}catch(_){}
};
let changingBallSet=false;
const cueEquipmentProfiles={
 standard:{...CUE_DEFAULT,buttDiameterMm:28},
 terzyan:{massKg:.698,lengthMm:1610,tipDiameterMm:12.65,buttDiameterMm:27.2,balanceMm:450}
};
let cueEquipment='standard',cueMass=CUE_DEFAULT.massKg;
try{const saved=JSON.parse(localStorage.getItem('onbill-cue-equipment-v1')||'null');
 if(saved&&Object.hasOwn(cueEquipmentProfiles,saved.profile)){cueEquipment=saved.profile;cueMass=normalizeCueMass(saved.massKg);}
}catch(_){}
const cueSpec=()=>cueEquipmentProfiles[cueEquipment];
const launchSpeed=power=>{const c=config(),m=mixedBallPatch(mixedMeta($('labStriker').value));return speedForPower(power,c.speedScale,{...c,...m,perBallImpulseReference:!!m.radius&&(m.radius!==c.radius||m.mass!==c.mass)});};
const label=k=>mixedName(k)??(k==='cue'?(masterPaint(k)==='white'?'Белый биток':mode==='masters'?'Жёлтый биток':cueFinishName(cueFinish)+' биток'):(masterPaint(k)==='yellow'?'Жёлтый ':masterPaint(k)==='red'?'Красный ':'Белый ')+keys.indexOf(k));const DEFAULT_FREE_POWER=2.5;const SESSION_TYPE='onbill-session-type-v1';let sessionType='training';try{const saved=localStorage.getItem(SESSION_TYPE);if(saved==='game'||saved==='sandbox')sessionType=saved;}catch(_){}
const canPlaceBalls=()=>sessionType==='training'||sessionType==='sandbox';
const trainingDrill=createTrainingPairs(),trainingTray=createTrainingTray();
let mixedBalls={};
const mixedMeta=(k,meta=mixedBalls)=>meta?.[k];
const mixedRadius=(k,meta=mixedBalls,fallback=ballRadius)=>mixedBallRadiusPx(mixedMeta(k,meta),fallback);
const playbackMeta=()=>replayView?replayView.ballMeta:mixedBalls;
function renderedBallRadius(id,scene=world,frame=null,meta=playbackMeta()){
 const recorded=frame??(scene?ballMap(scene).get(id):null);
 return recorded?.radius??(meta?.[id]?MIXED_PROFILES[meta[id].profile]?.radius:null)??scene?.c.radius??ballSpec.radius;
}
const physicalEntry=(id,[x,y],meta=mixedBalls)=>({id,x:(x-field.x)/S,y:(y-field.y)/S,...mixedBallPatch(meta?.[id])});
const hasMixedGeometry=()=>Object.keys(layout).some(k=>Math.abs(mixedRadius(k)-ballRadius)>1e-8);
function mixedName(k){
 const m=mixedMeta(k);if(!m)return null;
 const p=MIXED_PROFILES[m.profile],cue=m.profile===POOL_TRAINING_BALL?m.number===0:m.cue;
 return (cue?m.profile===POOL_TRAINING_BALL?'Биток':cueFinishName(m.finish)+' биток':m.profile===POOL_TRAINING_BALL?'Шар №'+m.number:'Шар №'+keys.indexOf(k))+' · '+p.name+' '+p.diameterMm.toLocaleString('ru-RU')+' мм';
}
let sandboxDrag=null;
let demoPauseCleanup=null;
let layout={},initial={},selected=null,drag=null,world=null,raf=0,last=null,acc=0,vertical=0,side=0,trace={},predicted={},prediction=null,traceAt=0,source=null,wasRunning=false,sourceLayout=null,cut=0,aimDrag=null,chosenBall=null,shelfDrag=null,freeState=null,heading=0,fineOpen=false,pocketMode=false,goalPocket=null,goalTarget=null,goalKind='object',pullDrag=null,dropFrames=new Map(),dropClock=0,spaceCharge=null,chargeRaf=0,spaceDown=false,marks=[],markMode='',markSelected=-1,markStart=null,markDrag=null,storageReady=false,lastSaved='',railLimited=false,lastShot=null,lastResult=null,orientations={},rulerOn=false,rulerAnchor=null,mode='free',demoIndex=0,demoTimer=0,demoRunning=false,anchorChoice=null,restEnabled=false;let trainingMarks=[],masterColors={},manualExerciseStep=0;
let fastForward=null,earlyReplay=null;
const speedMode=$('labSpeedMode');
const respotLabel=document.createElement('label');
respotLabel.title='Если в тренировке из двух шаров забит ровно один, после остановки ставит шар и наводит кий.';
respotLabel.innerHTML='<input id="labTrainingRespot" type="checkbox" checked> Два шара: ставить новый после забития';
speedMode.closest('label').after(respotLabel);
const respotToggle=$('labTrainingRespot');
try{respotToggle.checked=localStorage.getItem(TRAINING_RESPOT_KEY)!=='off';}catch(_){}
respotToggle.onchange=()=>{try{localStorage.setItem(TRAINING_RESPOT_KEY,respotToggle.checked?'on':'off');}catch(_){}if(!respotToggle.checked)clearTrainingPlacement();};
const aimAssistToggle=$('labAimAssist');
try{aimAssistToggle.checked=localStorage.getItem('onbill-aim-assist-v1')!=='off';}catch(_){}
const aimAssisted=()=>aimAssistToggle.checked&&sessionType!=='sandbox';
let pocketAssistReport=null;
const aimAssistKey=(cfg=config())=>JSON.stringify([layout,mixedBalls,$('labStriker').value,Number($('labPower').value),side,vertical,cfg]);
function assistedHeading(raw,gesture){
 if(!aimAssisted()||!$('labGuides').checked||!$('labContactGuides').checked){
  gesture.anchor=null;return normalizeHeading(raw);
 }
 return guidedPocketHeading(raw,gesture,pocketAssistReport,aimAssistKey());
}
const liveReplay=document.createElement('button');
liveReplay.id='labLiveReplay';
liveReplay.type='button';
liveReplay.className='labLiveReplay';
liveReplay.hidden=true;
const liveReplayLabel=document.createTextNode('◴ Slow Mo');
liveReplay.append(liveReplayLabel);
liveReplay.title='Досчитать движение шаров и сразу повторить этот удар · R / К';
liveReplay.setAttribute('aria-keyshortcuts','R');
const boardWrap=svg.closest('.labBoardWrap');
const railReplay=document.createElement('button');
railReplay.id='labRailReplay';
railReplay.type='button';
railReplay.className='labRailReplay';
railReplay.hidden=true;
const railReplayLabel=document.createElement('span');railReplayLabel.className='labRailReplayCaption';railReplayLabel.textContent='см. в Slow Mo';railReplay.append(railReplayLabel);
const railCut=document.createElement('span');
railCut.className='labRailCut';railCut.hidden=true;railReplay.append(railCut);
railReplay.setAttribute('aria-label','Slow Mo');
railReplay.dataset.inlineTip='';
const replayEntryKey='onbill-replay-entry-speed-v1',entrySpeedPots=new Map();
 let replayEntrySpeed=true;try{replayEntrySpeed=localStorage.getItem(replayEntryKey)!=='off';}catch(_){}
 const replaySpeedParts=new Map([liveReplay,railReplay].map(button=>{
 const part=document.createElement('span');part.className='labRailSpeed';part.hidden=true;
 part.setAttribute('aria-hidden','true');button.prepend(part);
 return [button,part];
}));
function setReplayButtonLabel(button,base){
 button.dataset.replayLabel=base;
 const part=replaySpeedParts.get(button),speed=part&&!part.hidden?' · скорость на входе в лузу '+part.textContent:'';
 button.setAttribute('aria-label',base+speed);
}
function setReplayEntrySpeed(button,pot){
 const part=replaySpeedParts.get(button);
 if(!part)return;
 entrySpeedPots.set(button,pot);
 // Only the tracked mouth crossing that led to capture belongs here.
 // pocket.entrySpeed is recorded deeper inside, near the capture plane.
 const speed=pot?.kind==='pocket'?(pot.overflight?.startSpeed??pot.mouthSpeed):null;
 if(replayEntrySpeed&&Number.isFinite(speed)&&speed>=0){
  part.textContent=speed.toFixed(2).replace('.',',')+' м/с';part.hidden=false;button.dataset.pocketEntrySpeed=String(speed);
 }else{
  part.textContent='';part.hidden=true;delete button.dataset.pocketEntrySpeed;
 }
 if(button.dataset.replayLabel)setReplayButtonLabel(button,button.dataset.replayLabel);
}
const railNotice=document.createElement('span');
railNotice.id='labRailNotice';railNotice.className='labRailNotice';railNotice.hidden=true;railNotice.setAttribute('role','status');
railNotice.setAttribute('role','status');
const cueFaultTag=document.createElement('span'),cueFaultEvents=new WeakSet();
cueFaultTag.id='labCueFaultTag';cueFaultTag.className='labRailNotice';cueFaultTag.hidden=true;
cueFaultTag.dataset.noticeKind='foul';cueFaultTag.setAttribute('role','status');
const dupletTag=document.createElement('span'),railPhraseWorlds=new WeakMap();
dupletTag.id='labDupletTag';dupletTag.className='labRailNotice';dupletTag.hidden=true;
dupletTag.dataset.noticeKind='duplet';dupletTag.setAttribute('role','status');
dupletTag.textContent='Айда дуплетик!';
const callouts=Object.fromEntries(['stop','duplet','triplet','fluke','iron','chak','foul','french'].map(key=>[key,true]));
const calloutKey='onbill-rail-callouts-v1';
try{const saved=JSON.parse(localStorage.getItem(calloutKey));for(const key of Object.keys(callouts))if(typeof saved?.[key]==='boolean')callouts[key]=saved[key];}catch(_){}
const vocabularyTag=document.createElement('span');
vocabularyTag.id='labVocabularyTag';vocabularyTag.className='labRailNotice';vocabularyTag.hidden=true;
vocabularyTag.setAttribute('role','status');
const vocabularyWorld=new WeakSet();
let vocabularyTimer=0;
function hideVocabulary(){
 clearTimeout(vocabularyTimer);vocabularyTimer=0;vocabularyTag.hidden=true;
 delete vocabularyTag.dataset.vocabularyKind;placeRailReplay(vocabularyTag,null);
}
function showVocabulary(kind,ev,lessonTangent=false){
 if(!callouts[kind]||replaying||!world)return;
 clearTimeout(vocabularyTimer);
 vocabularyTag.dataset.vocabularyKind=kind;
 vocabularyTag.textContent=kind==='iron'?'Под железо':lessonTangent?'⊥ Сила клапштоса':'Сила клапштоса';
 vocabularyTag.title=kind==='iron'?'Шар достиг дальней стенки лузы перед падением':lessonTangent?'Начальный выход битка близок к касательной':'Биток почти остановился после прямого соударения';
 vocabularyTag.hidden=false;
 const edge=(ev.pocket?.[0]??(ev.y<world.c.height/2?'T':'B'))==='T'?'B':'T';
 const half=ev.x>world.c.width/2?'L':'R';
 placeRailReplay(vocabularyTag,{pocket:edge+half});
 vocabularyTimer=setTimeout(hideVocabulary,3800);
}
for(const input of $('labCalloutSettings').querySelectorAll('[data-callout]')){
 const key=input.dataset.callout;
 input.checked=callouts[key];
 input.onchange=()=>{
  callouts[key]=input.checked;
  try{localStorage.setItem(calloutKey,JSON.stringify(callouts));}catch(_){}
  if(!input.checked){
   if(vocabularyTag.dataset.vocabularyKind===key)hideVocabulary();
   if(dupletTag.dataset.noticeKind===key)hideDuplet();
   if(key==='foul')hideCueFault();
  }
  draw();
 };
}

const retryCutRail=document.createElement('span');
retryCutRail.id='labRetryCutRail';retryCutRail.className='labRailNotice';retryCutRail.hidden=true;
retryCutRail.dataset.noticeKind='retry';retryCutRail.setAttribute('role','status');
let retryCutState=null;
const cueLiftNotice=document.createElement('button');
cueLiftNotice.id='labRailLiftCue';cueLiftNotice.type='button';cueLiftNotice.hidden=true;
cueLiftNotice.textContent='Подними кий';cueLiftNotice.title='Поднять кий и перенести к следующему удару · ⌘';
cueLiftNotice.onclick=()=>{if(liftLeftCue())svg.focus({preventScroll:true});};
const railOverlays=[liveReplay,railReplay,railNotice,cueFaultTag,dupletTag,retryCutRail,vocabularyTag];
boardWrap.append(...railOverlays,cueLiftNotice);
liveReplay.onclick=()=>$('labReplay').click();
railReplay.onclick=()=>replayShot(null,false,railReplay.dataset.replayOutcome==='miss'?review:null,railReplay.dataset.replayOutcome==='miss'?null:settledPot);
let livePot=null,settledPot=null;
function boardRailFrame(){
 const m=svg.getScreenCTM(),r=boardWrap.getBoundingClientRect();
 const w=boardWrap.clientWidth,h=boardWrap.clientHeight;
 if(!m||!w||!h||!r.width||!r.height)return;
 // The native button follows the SVG coordinates without scaling its text.
 // In portrait fullscreen the whole workspace is turned clockwise.
 const rotated=Math.abs(m.b)>Math.abs(m.a);
 const px=w/(rotated?r.height:r.width),py=h/(rotated?r.width:r.height);
 const local=(x,y)=>{
  const p=new DOMPoint(x,y).matrixTransform(m);
  return rotated?[(p.y-r.top)*px,(r.right-p.x)*py]:[(p.x-r.left)*px,(p.y-r.top)*py];
 };
 return {local,w,h};
}
function positionRailReplay(button){
 const id=button.dataset.railPocket;
 if(!Object.hasOwn(POCKET_NUMBERS,id)||button.hidden)return;
 const frame=boardRailFrame();if(!frame)return;const {local,w,h}=frame;
 const top=id[0]==='T',g=pocketVisualGeometry(id,livePocketParams());
 const edge=top?field.y:field.y+field.h;
 const [x,y]=local(g.px,edge);
 button.classList.toggle('labOffCamera',svg.hasAttribute('data-zoomed')&&(x<0||x>w||y<0||y>h));
 const [left]=local(field.x,edge),[right]=local(field.x+field.w,edge);
 const [,outer]=local(g.px,edge+(top?-26:26)),rail=Math.abs(y-outer);
 const available=Math.max(0,top?y:h-y);
 const scoredReplay=button===railReplay&&button.dataset.replayOutcome==='pot';
 const height=Math.min(Math.max(19,rail-2),scoredReplay?22:29,Math.max(1,available-3));
 const phrase=button.dataset.potPhrase==='true';
 const compactReplay=button===liveReplay||button===railReplay&&button.dataset.replayOutcome==='pot';
 const cutWidth=button.dataset.missCut?(button===railReplay?207:158):0;
 const jawReplay=button===railReplay&&button.dataset.jawPot==='true',entrySpeed=button.hasAttribute('data-pocket-entry-speed');
 const width=Math.min(w-4,phrase?Math.max(108,Math.min(153,(right-left)*.31)):
   compactReplay?(entrySpeed?(jawReplay?Math.max(142,Math.min(162,(right-left)*.36)):Math.max(111,Math.min(139,(right-left)*.30))):
   jawReplay?Math.max(95,Math.min(113,(right-left)*.27)):Math.max(57,Math.min(78,(right-left)*.21))):
   Math.max(cutWidth,Math.max(122,Math.min(153,(right-left)*.29))));
 const gap=phrase||compactReplay?Math.min(12,Math.max(7,(right-left)*.024)):Math.min(27,Math.max(11,(right-left)*.045));
 const side=id[1]==='R'||phrase&&id[1]==='M'?-1:1;
 if(button===railReplay)button.dataset.speedNear=side<0?'right':'left';
 let railLeft=clamp(x+side*gap-(side<0?width:0),2,w-width-2),railWidth=width;
 let railTop=top?y-2-height:y+2;
 // Middle pocket: phrase to the left, replay to the right. At a corner
 // the other side is the neighbouring short rail; put the phrase one
 // row inward there instead of clamping both labels onto the same spot.
 if(phrase&&id[1]!=='M'){
  railLeft=clamp(x+side*7-(side<0?width:0),2,w-width-2);
  railTop=clamp(top?y+gap:y-gap-height,2,h-height-2);
 }
 const acrossRail=button===railReplay&&button.dataset.replayOutcome==='miss'||['miss','retry'].includes(button.dataset.noticeKind);
 if(acrossRail){
  const to=id[1]==='M'?id[0]+'R':id[0]+'M',adj=pocketVisualGeometry(to,livePocketParams());
  const border=(p,dir)=>{
   const xs=[...p.tips,...p.jawEnds].map(([dx])=>p.px+p.sx*dx);
   return local(dir>0?Math.max(...xs):Math.min(...xs),edge)[0];
  };
  const margin=clamp((right-left)*.007,2,7);
  const stem=border(g,side)+side*margin,end=border(adj,-side)-side*margin;
  const startX=clamp(Math.min(stem,end),2,w-2),endX=clamp(Math.max(stem,end),2,w-2);
  if(endX>startX){railLeft=startX;railWidth=endX-startX;}
  if(button===railReplay&&!railCut.hidden){
   const label=railWidth<272?railMissCutLabel(review,true):railMissCutLabel(review);
   if(railCut.textContent!==label)railCut.textContent=label;
  }
 }
 if(button===retryCutRail&&!railReplay.hidden&&railReplay.dataset.jawPot==='true'&&railReplay.dataset.railPocket===id){
  railTop=clamp(top?y+3:y-height-3,2,h-height-2);
 }
 // All rail callouts share the same visual seam, just outside the active
 // cloth. The table skins with a separate apron draw their seam at −11.2.
 const depth=tableModel==='standard'?livePocketParams().jawDepth*S:11.2;
 const [,seam]=local(g.px,edge+(top?-depth:depth));
 railTop=clamp(seam-height/2+(scoredReplay?(top?-3:3):0),top?2:y+.5,top?Math.max(2,y-height-.5):Math.max(y+.5,h-height-2));
 button.style.setProperty('--replay-rail-seam',seam+'px');
 button.style.setProperty('--replay-rail-left',railLeft+'px');
 button.style.setProperty('--replay-rail-top',railTop+'px');
 button.style.setProperty('--replay-rail-width',railWidth+'px');
 button.style.setProperty('--replay-rail-height',height+'px');
 queueCueReminder();
}
function placeRailReplay(button,pot,scored=true){
 setReplayEntrySpeed(button,scored?pot:null);
 if(pot&&Object.hasOwn(POCKET_NUMBERS,pot.pocket)){
  button.dataset.railPocket=pot.pocket;
  positionRailReplay(button);
 }else{
  delete button.dataset.railPocket;
  for(const key of ['left','top','width','height'])button.style.removeProperty('--replay-rail-'+key);
 }
}
let cueReminderFrame=0;
function queueCueReminder(){
 if(cueLiftNotice.hidden||cueReminderFrame)return;
 cueReminderFrame=requestAnimationFrame(()=>{
  cueReminderFrame=0;
  if(cueLiftNotice.hidden)return;
  const frame=boardRailFrame();if(!frame)return;const {local,w,h}=frame;
  const edge=field.y+field.h,[left,y]=local(field.x,edge),[right]=local(field.x+field.w,edge);
  const [,seam]=local(field.x,edge+(tableModel==='standard'?livePocketParams().jawDepth*S:11.2));
  if(y>h||seam<0||right<0||left>w){cueLiftNotice.style.visibility='hidden';return;}
  const width=86,height=Math.min(22,Math.max(17,h-y-3)),top=clamp(seam+2-height/2,y+1,Math.max(y+1,h-height-2));
  const coords=['left','top','width','height'];
  const busy=railOverlays.filter(tag=>!tag.hidden&&tag.dataset.railPocket&&!tag.classList.contains('labOffCamera'))
   .map(tag=>coords.map(key=>parseFloat(tag.style.getPropertyValue('--replay-rail-'+key))));
  const middlex=(left+right)/2;
  const zones=[[Math.max(3,left+24),Math.min(w-3,middlex-21)],[Math.max(3,middlex+21),Math.min(w-3,right-24)]];
  const options=[];
  for(const [a,b] of zones)for(const t of [.18,.82,.50,0,1]){
   if(b-a>=width)options.push(a+(b-a-width)*t);
  }
  const x=options.find(x=>busy.every(([l,t,d,k])=>x+width+6<l||l+d+6<x||top+height+3<t||t+k+3<top));
  cueLiftNotice.style.visibility=x===undefined?'hidden':'';
  if(x===undefined)return; // Never cover a higher-priority pocket or fault.
  for(const [k,v] of [['left',x],['top',top],['width',width],['height',height]])cueLiftNotice.style[k]=v+'px';
 });
}
function matchRetryLayout(before){
 return before&&Object.keys(before).length===Object.keys(layout).length&&Object.entries(before)
   .every(([id,a])=>layout[id]&&Math.hypot(a[0]-layout[id][0],a[1]-layout[id][1])<1e-6);
}
function clearRetryCut(){
 retryCutState=null;retryCutRail.hidden=true;placeRailReplay(retryCutRail,null);
}
function syncRetryCutRail(){
 const r=retryCutState;
 if(!r?.restored)return;
 if(sessionType!=='training'||r.ballSet!==ballSet||!matchRetryLayout(r.layout)||
   $('labStriker').value!==r.result.striker||
   (chosenBall&&chosenBall!==r.result.partner&&chosenBall!==r.result.striker)||
   (goalPocket&&(goalPocket!==r.result.pocket||(goalTarget&&goalTarget!==r.result.partner)))){
  clearRetryCut();return;
 }
 retryCutRail.hidden=!!world||replaying||!!strokeRun;
 if(retryCutRail.textContent!==r.result.text)retryCutRail.textContent=r.result.text;
 if(!retryCutRail.hidden)placeRailReplay(retryCutRail,r.result);
}
function showRailNotice(kind,pocketId,cutLabel=''){
 if(!Object.hasOwn(POCKET_NUMBERS,pocketId))return;
 const label=cutLabel||(kind==='auto'?'Анализирую варианты…':'Почему не забил?');
 if(kind==='miss'&&cutLabel)railNotice.dataset.missCut='true';else delete railNotice.dataset.missCut;
 if(railNotice.textContent!==label)railNotice.textContent=label;
 railNotice.dataset.noticeKind=kind;
 railNotice.hidden=false;placeRailReplay(railNotice,{pocket:pocketId});
}
function hideRailNotice(kind){
 if(kind&&railNotice.dataset.noticeKind!==kind)return;
 railNotice.hidden=true;delete railNotice.dataset.noticeKind;delete railNotice.dataset.missCut;placeRailReplay(railNotice,null);
}
let cueFaultTimer=0;
function hideCueFault(){
 clearTimeout(cueFaultTimer);cueFaultTimer=0;
 cueFaultTag.hidden=true;placeRailReplay(cueFaultTag,null);
}
function showCueFault(event){
 if(!callouts.foul||!event||replaying||demoRunning||cueFaultEvents.has(event))return;
 cueFaultEvents.add(event);
 clearTimeout(cueFaultTimer);
 const model=world?.c??lastResult?.c??MODEL;
 let half=(event.contactX??event.x)<model.width/2?'L':'R';
 let edge=(event.contactY??event.y)<model.height/2?'T':'B';
 // Keep the caption off a rail already occupied by the replay button.
 if([liveReplay,railReplay].some(button=>!button.hidden&&button.dataset.railPocket?.[0]===edge))edge=edge==='T'?'B':'T';
 if(!dupletTag.hidden&&dupletTag.dataset.railPocket===edge+half)half=half==='L'?'R':'L';
 cueFaultTag.textContent='Штрафчик';
 cueFaultTag.title=label(event.ids[0])+(event.part==='tip'?' задел наклейку оставленного кия.':' задел оставленный кий.');
 cueFaultTag.hidden=false;placeRailReplay(cueFaultTag,{pocket:edge+half});
 cueFaultTimer=setTimeout(hideCueFault,2600);
}
let dupletTimer=0;
function hideDuplet(){
 clearTimeout(dupletTimer);dupletTimer=0;
 dupletTag.hidden=true;placeRailReplay(dupletTag,null);
}
const potPhrases={french:'Француз!',duplet:'Айда дуплетик!',triplet:'Триплетик, так и хотел!',fluke:'Дурачок тоже считается',iron:'Под железо'};
function showPotPhrase(w,pot,kind){
 if(!kind||!callouts[kind]||!Object.hasOwn(POCKET_NUMBERS,pot.pocket))return;
 let shown=railPhraseWorlds.get(w);if(!shown){shown=new Set();railPhraseWorlds.set(w,shown);}
 if(shown.has(pot))return;
 shown.add(pot);clearTimeout(dupletTimer);
 dupletTag.dataset.noticeKind=kind;
 dupletTag.dataset.potPhrase='true';
 dupletTag.textContent=potPhrases[kind];
 dupletTag.hidden=false;
 placeRailReplay(dupletTag,pot);
 dupletTimer=setTimeout(hideDuplet,3200);
}
function syncRailShortcut(){
 const code=$('labReplay').getAttribute('aria-keyshortcuts');
 if(code)railReplay.setAttribute('aria-keyshortcuts',code);
 else railReplay.removeAttribute('aria-keyshortcuts');
 const hint=userHotkeys?.hint('labReplay');
 railReplay.dataset.customShortcut=hint??'';
 railReplay.title=railReplay.dataset.railPocket?
   'Повторить в Slow Mo · '+pocketLabel(railReplay.dataset.railPocket)+(hint?' · '+hint:'')+(railReplay.dataset.replayOutcome==='miss'&&review?.reason?' · '+review.reason+(railCut.hidden?'':' '+railMissCutLabel(review)+'.'):''):'Повторить в Slow Mo';
}

try{speedMode.checked=localStorage.getItem('onbill-speed-mode-v1')==='on';}catch(_){}
speedMode.onchange=()=>{try{localStorage.setItem('onbill-speed-mode-v1',speedMode.checked?'on':'off');}catch(_){}if(!speedMode.checked)quickAimClient.cancel();};
const zoomLabel=document.createElement('label');
zoomLabel.innerHTML='<input id="labReplayZoom" type="checkbox"> Лупа в Slow Mo';
speedMode.closest('label').after(zoomLabel);
 const entrySpeedLabel=document.createElement('label');
 entrySpeedLabel.innerHTML='<input id="labShowPocketEntrySpeed" type="checkbox"> Скорость входа в лузу';
 entrySpeedLabel.title='Показывать скорость шара при пересечении створа лузы рядом с кнопкой Slow Mo.';
 zoomLabel.after(entrySpeedLabel);
 const entrySpeedToggle=entrySpeedLabel.querySelector('input');entrySpeedToggle.checked=replayEntrySpeed;
 entrySpeedToggle.onchange=()=>{
  replayEntrySpeed=entrySpeedToggle.checked;
  try{localStorage.setItem(replayEntryKey,replayEntrySpeed?'on':'off');}catch(_){}
  for(const [button,pot] of entrySpeedPots)setReplayEntrySpeed(button,pot);
 };
const replayZoom=$('labReplayZoom'),selectReplayFocus=replayZoomCameras();
replayZoom.checked=initialReplayZoom(globalThis.localStorage);
replayZoom.onchange=()=>{saveReplayZoom(globalThis.localStorage,replayZoom.checked);paintReviewLens();};
applySettingTips();
let review=null,lensReview=null,lensDismissed=false,reviewTimer=0,dismissedReviewShot=null;
const reviewBox=$('labMissReview');
reviewBox.classList.add('labFloatingReview');
$('labPanel').append(reviewBox);
let replayPaintRevision=0;
const replayLens=(box,svg,prefix)=>({box:$(box),svg:$(svg),prefix,nodes:new Map(),drops:new Map(),world:null,key:'',size:null});
let replayBoardSize=null;
function resetReplayDisplaySizes(){
 replayBoardSize=null;contactLens.size=pocketLens.size=null;
}
window.addEventListener('resize',resetReplayDisplaySizes,{passive:true});
const contactLens=replayLens('labContactLens','labContactLensTable','review-contact-');
const pocketLens=replayLens('labMissLens','labMissLensTable','review-');
if(typeof ResizeObserver!=='undefined'){
 const replayResize=new ResizeObserver(()=>{resetReplayDisplaySizes();queueCueReminder();});
 for(const node of [document.getElementById('labTable'),contactLens.svg,pocketLens.svg])replayResize.observe(node);
}
const replayDock=document.createElement('aside');
replayDock.id='labReplayDock';replayDock.hidden=true;
replayDock.setAttribute('aria-label','Лупы Slow Mo');
const replayTools=$('labGameTools');
let replayToolScroll=0;
const interiorLabel=document.createElement('label');
interiorLabel.className='labReplayKeepContact';interiorLabel.hidden=true;
interiorLabel.title='Стенки показаны по геометрии расчёта. Видимая глубина и затухание при падении условны.';
interiorLabel.innerHTML='<input id="labPocketInteriorLens" type="checkbox" checked> Внутри лузы <small>(глубина условная)</small>';
const interiorToggle=interiorLabel.querySelector('input');
interiorToggle.onchange=()=>paintReviewLens();
const interiorContactLabel=document.createElement('span');
interiorContactLabel.className='labInteriorContactLabel';interiorContactLabel.hidden=true;
interiorContactLabel.dataset.pocketInteriorContact='';
const pocketOverflight=document.createElement('span');
pocketOverflight.className='labInteriorContactLabel';pocketOverflight.hidden=true;
pocketOverflight.dataset.pocketOverflight='';
pocketOverflight.title='Путь центра шара над отверстием от створа до подтверждённого падения по расчёту.';
const interiorContactNames={'jaw-left':'Левая губка','jaw-right':'Правая губка','inside-left':'Левая внутренняя стенка','inside-right':'Правая внутренняя стенка',back:'Задняя стенка'};
const pocketStatus=document.createElement('span');
pocketStatus.className='labReplayPaneStatus';pocketStatus.hidden=true;
const pocketLabels=document.createElement('label');
pocketLabels.className='labReplayKeepContact';
pocketLabels.innerHTML='<input id="labReplayPocketLabels" type="checkbox" checked> Подписи хода удара';
const pocketLabelsToggle=pocketLabels.querySelector('input');
pocketLabelsToggle.onchange=()=>paintReviewLens();
const pocketReadouts=document.createElement('div');
pocketReadouts.className='labPocketReplayReadouts';
pocketReadouts.append(pocketOverflight,interiorContactLabel,pocketStatus);
pocketLens.box.append(pocketReadouts);
const contactStatus=document.createElement('span');
contactStatus.className='labReplayPaneStatus';contactStatus.hidden=true;
contactStatus.textContent='Касания шаров не было';
contactStatus.setAttribute('role','status');
contactLens.box.append(contactStatus);
const replayControls=document.createElement('div');
replayControls.className='labReplayControls';
replayControls.innerHTML='<div class="labReplayTransport"><button type="button" id="labLensPlay" aria-label="Продолжить воспроизведение">▶</button><button type="button" id="labLensPause" aria-label="Пауза Slow Mo">Ⅱ</button></div><label class="labReplayScrub">Перемотка <output id="labLensTime">Готовлю шкалу…</output><input id="labLensSeek" type="range" min="0" max="0" value="0" step="1" aria-label="Перемотка Slow Mo" disabled></label><label class="labReplayRateRow">Скорость <select id="labLensRate" aria-label="Скорость Slow Mo"></select></label>';
const contactKeep=document.createElement('label');
contactKeep.className='labReplayKeepContact';
contactKeep.innerHTML='<input id="labKeepImpact" type="checkbox" checked> Оставлять соударение';
const contactSpin=document.createElement('label');
contactSpin.className='labReplayKeepContact';
contactSpin.title='Показывать стрелки вращения в камере соударения. Само вращение шаров не меняется.';
contactSpin.innerHTML='<input id="labContactSpin" type="checkbox" checked> Стрелки вращения';
const replayColors=()=>{
 const cloth=activeCustomFelt()??defaultClothHex();
 const stops=id=>Array.from(svg.querySelectorAll('#lab-'+id+' stop'),s=>s.getAttribute('stop-color'));
 const rubberId=tableModel===legendCoronaModel?'legend-corona-cushion':tableModel===matchTvModel?'match-tv-cushion':tableModel===liverpoolModel?'liverpool-cushion':tableModel===startTableModel?'start-cushion':'rubber';
 const wood=stops('tournamentWood'),rubber=stops(rubberId);
 const meta=playbackMeta();
 const mark=id=>{
  const item=meta?.[id],finish=masterPaint(id);
  if(item?.profile===POOL_TRAINING_BALL)return {number:item.number};
  if(surfaceIdentity(id)==='cue')return {cue:true,finish};
  return finish==='white'?{number:keys.indexOf(id)}:{};
 };
 return {revision:replayPaintRevision,cloth,wood:wood[2],rail:rubber[1]??cloth,nose:rubber.at(-1),ball:masterPaint,mark,stops};
};
const sideReplayLens=mountReplaySideSpin(id=>label(id),replayColors);
const cueEyeLens=mountReplayCueEye(id=>label(id),replayColors);
cueEyeLens.box.classList.add('labCueEyePane');
const cueEyeToggle=document.createElement('button');
cueEyeToggle.type='button';cueEyeToggle.textContent='От кия';
cueEyeToggle.title='Показать или скрыть вид из-под кия';
cueEyeToggle.setAttribute('aria-controls',cueEyeLens.box.id);
const cueEyeOnKey='onbill-replay-cue-eye-v1',cueEyeFollowKey='onbill-replay-cue-eye-follow-v1';
let cueEyeOn=true;
const cueEyeSettings=document.createElement('label');
cueEyeSettings.className='labSideSpinFollow';
cueEyeSettings.innerHTML='<span>После контакта</span><select aria-label="За каким шаром следить после контакта, вид от кия"><option value="auto">Авто</option><option value="cue">Биток</option><option value="object">Чужой</option></select>';
const cueEyeFollow=cueEyeSettings.querySelector('select');
try{
 cueEyeOn=localStorage.getItem(cueEyeOnKey)!=='off';
 const mode=localStorage.getItem(cueEyeFollowKey);
 if(['auto','cue','object'].includes(mode))cueEyeFollow.value=mode;
}catch(_){}
function paintCueEyeLens(w,v){
 if(!cueEyeOn||closedReplayPanes.has(cueEyeLens.box)){if(!cueEyeLens.box.hidden)cueEyeLens.hide();return;}
 cueEyeLens.paint(w,v,resolveReplayFollow(w,v,cueEyeFollow.value),b=>{
  const d=dropFrames.get(b.id),f=d&&pocketDropFrame(d,dropClock);if(!f)return null;
  return {...f,x:(f.point[0]-field.x)/S,y:(f.point[1]-field.y)/S,q:pocketDropOrientation(d,dropClock,b.q)};
 });
}
function syncCueEyeOption(){
 replayDock.toggleAttribute('data-cue-eye',cueEyeOn);
 cueEyeToggle.setAttribute('aria-pressed',String(cueEyeOn));
}
syncCueEyeOption();
cueEyeToggle.onclick=()=>{
 cueEyeOn=!cueEyeOn;syncCueEyeOption();
 try{localStorage.setItem(cueEyeOnKey,cueEyeOn?'on':'off');}catch(_){}
 resetReplayDisplaySizes();paintReviewLens();scheduleBoardScale();
};
cueEyeFollow.onchange=()=>{
 try{localStorage.setItem(cueEyeFollowKey,cueEyeFollow.value);}catch(_){}
 if(replayView&&world)paintCueEyeLens(world,replayView);
};
const replaySettings=[],closedReplayPanes=new Set();
 const restoreReplayPanes=document.createElement('button');
 restoreReplayPanes.type='button';restoreReplayPanes.dataset.replayRestorePanes='';restoreReplayPanes.textContent='Камеры';
 restoreReplayPanes.title='Вернуть закрытые камеры Slow Mo';restoreReplayPanes.hidden=true;
 restoreReplayPanes.onclick=()=>{
  closedReplayPanes.clear();restoreReplayPanes.hidden=true;
  resetReplayDisplaySizes();paintReviewLens();scheduleBoardScale();
 };
function addReplayPaneSettings(box,title,...options){
 const head=document.createElement('div');head.className='labReplayPaneHead';
 const caption=box.querySelector('figcaption');caption.textContent=title;
 const settings=document.createElement('details');settings.className='labReplayPaneSettings';
 const summary=document.createElement('summary');summary.dataset.replayPaneTitle='';
 summary.title='Настройки: '+title;summary.setAttribute('aria-label','Настройки: '+title);
 summary.append(caption);
 const close=document.createElement('button');close.type='button';close.dataset.replayPaneClose='';
 close.textContent='×';close.title='Скрыть камеру: '+title;close.setAttribute('aria-label',close.title);
 close.onclick=()=>{
  settings.open=false;closedReplayPanes.add(box);box.hidden=true;
  restoreReplayPanes.hidden=false;restoreReplayPanes.focus({preventScroll:true});
  resetReplayDisplaySizes();scheduleBoardScale();
 };
 const content=document.createElement('div');content.className='labReplayPaneMenu';content.append(...options);
 settings.append(summary,content);head.append(settings,close);box.prepend(head);
 replaySettings.push(settings);
 summary.addEventListener('click',()=>{for(const menu of replaySettings)if(menu!==settings)menu.open=false;});
 settings.addEventListener('keydown',e=>{if(settings.open&&e.key==='Escape'){e.preventDefault();e.stopPropagation();settings.open=false;summary.focus();}},true);
}
const sideDetails=document.createElement('label');
sideDetails.className='labReplayKeepContact';
sideDetails.innerHTML='<input id="labReplaySideMetrics" type="checkbox" checked> Обороты шара';
const sideMetrics=sideDetails.querySelector('input');
sideMetrics.onchange=()=>sideReplayLens.box.toggleAttribute('data-hide-side-metrics',!sideMetrics.checked);
addReplayPaneSettings(contactLens.box,'Соударение',contactKeep,contactSpin);
addReplayPaneSettings(pocketLens.box,'Луза',pocketLabels,interiorLabel);
addReplayPaneSettings(sideReplayLens.box,'Вид сбоку',sideReplayLens.box.querySelector('.labSideSpinFollow'),sideDetails);
addReplayPaneSettings(cueEyeLens.box,'Вид из-под кия',cueEyeSettings);
const closeReplayLenses=document.getElementById('labMissLensClose');
closeReplayLenses.textContent='×';closeReplayLenses.setAttribute('aria-label','Закрыть лупы Slow Mo');
replayControls.querySelector('.labReplayTransport').append(cueEyeToggle,restoreReplayPanes,closeReplayLenses);
document.getElementById('labContactLensClose').hidden=true;
replayDock.append(contactLens.box,pocketLens.box,sideReplayLens.box,cueEyeLens.box,replayControls);replayTools.prepend(replayDock);
document.addEventListener('pointerdown',e=>{
 for(const menu of replaySettings)if(menu.open&&!menu.contains(e.target))menu.open=false;
},true);
const lensRate=$('labLensRate'),lensPlay=$('labLensPlay'),lensPause=$('labLensPause'),lensSeek=$('labLensSeek'),lensTime=$('labLensTime'),keepImpact=$('labKeepImpact'),contactSpinToggle=$('labContactSpin');
lensRate.innerHTML=$('labReplayRate').innerHTML;
lensSeek.title='← / →: кадр назад / вперёд, удержание плавно ускоряет · Пробел: пауза / продолжить';
try{keepImpact.checked=localStorage.getItem('onbill-replay-keep-impact-v1')!=='off';}catch(_){}
keepImpact.onchange=()=>{try{localStorage.setItem('onbill-replay-keep-impact-v1',keepImpact.checked?'on':'off');}catch(_){}paintReviewLens();};
try{contactSpinToggle.checked=localStorage.getItem('onbill-replay-contact-spin-v1')!=='off';}catch(_){}
contactSpinToggle.onchange=()=>{
 try{localStorage.setItem('onbill-replay-contact-spin-v1',contactSpinToggle.checked?'on':'off');}catch(_){}
 paintReviewLens();
};
const replayTimelineClient=createPhysicsClient(()=>new Worker(new URL('./replay-timeline-worker.js?v=pocket-audit',import.meta.url),{type:'module'}));
let requestedSeek=null,seekFrame=0,replayTimelineCache=null;
let replayArrowHold=null,replayArrowRaf=0;
function stopReplayArrowHold(key){
 if(key&&replayArrowHold?.key!==key)return;
 replayArrowHold=null;cancelAnimationFrame(replayArrowRaf);replayArrowRaf=0;
}
function replayOffset(view=replayView){
 return clock.paused&&Number.isFinite(view.seekOffset)?view.seekOffset:(view.pre?.elapsed??(view.leadMs+world.time*1000));
}
function replayMaxOffset(view=replayView){return Math.max(1,Math.round(view.leadMs+view.timeline.duration*1000));}
function replayArrowTick(now){
 replayArrowRaf=0;
 const held=replayArrowHold,view=replayView;
 if(!held||held.view!==view||!world||!clock.paused||document.hidden||$('labPanel').hidden||document.querySelector('dialog[open]')){
  stopReplayArrowHold();return;
 }
 const travel=replayArrowTravel(held.last,now,held.notBefore,clock.rate);
 held.last=now;
 if(view.timeline&&travel){
  const max=replayMaxOffset(view);
  const old=held.offset??replayOffset(view);
  held.offset=Math.max(0,Math.min(max,old+travel*held.direction));
  if(Math.round(old)!==Math.round(held.offset))seekReplay(Math.round(held.offset),true);
 }
 if(replayArrowHold===held)replayArrowRaf=requestAnimationFrame(replayArrowTick);
}
function startReplayArrowHold(key){
 stopReplayArrowHold();
 const view=replayView,direction=key==='ArrowLeft'?-1:1;
 moveReplayFrame(direction);
 if(replayView!==view||!view||!world)return;
 const now=performance.now();
 replayArrowHold={key,direction,view,last:now,notBefore:now+105,offset:null};
 replayArrowRaf=requestAnimationFrame(replayArrowTick);
}
document.addEventListener('keyup',e=>stopReplayArrowHold(e.key),true);
window.addEventListener('blur',()=>stopReplayArrowHold());
document.addEventListener('visibilitychange',()=>{if(document.hidden)stopReplayArrowHold();});
function replayPlaybackPaused(paused){
 if(!paused)stopReplayArrowHold();
 const view=replayView;if(!view||!world||clock.paused===paused)return;
 cancelAnimationFrame(raf);raf=0;clock.pause(paused);
 view.pre?.pause();
 if(paused)view.pausedAt=performance.now();
 else{
  view.seekOffset=undefined;
  // Visual drop, contact hold, and closing delay must not age while paused.
  const shift=Math.max(0,performance.now()-(view.pausedAt??performance.now()));
  for(const frame of dropFrames.values())frame.start+=shift;
  for(const item of [...pocketEffects,...impactEffects])item.start+=shift;
  if(view.contactFrame){view.contactFrame.until+=shift;if(view.contactFrame.sparkAt!==null)view.contactFrame.sparkAt+=shift;}
  for(const k of ['resolutionSince','dropFinishedAt'])if(Number.isFinite(view[k]))view[k]+=shift;
  view.pausedAt=null;raf=requestAnimationFrame(tick);
 }
 draw();
}
lensPlay.onclick=()=>replayPlaybackPaused(false);
lensPause.onclick=()=>replayPlaybackPaused(true);
lensRate.onchange=()=>{$('labReplayRate').value=lensRate.value;if(replayView){replayView.manualRate=true;clock.setRate(Number(lensRate.value));}};
lensSeek.oninput=()=>{
 if(!replayView?.timeline)return;
 stopReplayArrowHold();requestedSeek=Number(lensSeek.value);
 replayPlaybackPaused(true);
 if(!seekFrame)seekFrame=requestAnimationFrame(()=>{seekFrame=0;const offset=requestedSeek;requestedSeek=null;if(offset!==null)seekReplay(offset);});
};
lensSeek.onchange=()=>{if(requestedSeek!==null){cancelAnimationFrame(seekFrame);seekFrame=0;const offset=requestedSeek;requestedSeek=null;seekReplay(offset);}};
function syncReplayControls(view){
 if(lensPlay.disabled!==!clock.paused)lensPlay.disabled=!clock.paused;
 if(lensPause.disabled!==clock.paused)lensPause.disabled=clock.paused;
 const rate=[...lensRate.options].find(o=>Number(o.value)===clock.rate)?.value;
 if(rate&&lensRate.value!==rate)lensRate.value=rate;
 if(!view.timeline){
  lensSeek.disabled=true;
  const text=view.timelineFailed?'Перемотка недоступна':'Готовлю шкалу…';
  if(lensTime.textContent!==text)lensTime.textContent=text;
  return;
 }
 const ms=Math.round(replayOffset(view)),max=replayMaxOffset(view);
 if(lensSeek.max!==String(max))lensSeek.max=String(max);
 lensSeek.disabled=false;
 if(requestedSeek===null&&lensSeek.value!==String(ms))lensSeek.value=String(ms);
 const clockText=n=>(n/1000).toLocaleString('ru-RU',{minimumFractionDigits:1,maximumFractionDigits:1})+' с';
 const text=clockText(Math.min(ms,max))+' / '+clockText(max)+(view.timelineComplete?'':' · расчёт…');
 if(lensTime.textContent!==text){lensTime.textContent=text;lensSeek.setAttribute('aria-valuetext',text);}
}
function startReplayTimeline(view,balls,params,review,selected){
 if(!view.autoPocket)return;
 const select=(events)=>{
  if(!world||replayView!==view)return;
  const chosen=actualReplayPot(world,events,view.snap,selected);
  if(chosen||view.resolution?.kind!=='pocket'){
   if(chosen&&view.resolution?.pocket!==chosen.pocket){
    view.resolutionShown=false;view.resolutionSince=view.dropFinishedAt=undefined;
   }
   view.resolution=chosen??view.resolution;
  }
 };
 if(view.knownEvents)select(view.knownEvents);
 const accept=(timeline)=>{
  if(!world||replayView!==view)return;
  view.timeline=timeline;view.timelineComplete=true;
  view.knownEvents??=view.timeline.events;
  view.confirmedContact??=firstReplayImpact(view.knownEvents,view.snap.striker,world.c.radius,0,view.radii);
  select(view.knownEvents);
  if(!view.resolution)view.resolution=replayPocketResolution({...world,running:false,termination:view.timeline.termination,events:view.knownEvents},view.snap,review);
  selectReplayFocus(null);
  if(view.pendingFrameStep){
   const direction=view.pendingFrameStep;view.pendingFrameStep=0;
   moveReplayFrame(direction);
  }else draw();
 };
 if(replayTimelineCache?.snap===view.snap){accept(replayTimelineCache.timeline);return;}
 const partial=(timeline)=>{
  if(!world||replayView!==view)return;
  view.timeline=timeline;
  syncReplayControls(view);
  if(view.pendingFrameStep){
   const direction=view.pendingFrameStep;view.pendingFrameStep=0;
   moveReplayFrame(direction);
  }
 };
 void replayTimelineClient.request('timeline',[{balls,striker:view.snap.striker,params,execution:view.execution,orientations:view.snap.orientations}],partial).then(result=>{
  if(result.cancelled||!world||replayView!==view)return;
  replayTimelineCache={snap:view.snap,timeline:result.value};
  accept(result.value);
 }).catch(()=>{if(replayView===view){view.timelineFailed=true;draw();}});
}
function moveReplayFrame(direction){
 const view=replayView;if(!view||!world)return;
 replayPlaybackPaused(true);
 if(!view.timeline){view.pendingFrameStep=(view.pendingFrameStep??0)+direction;return;}
 const ms=Math.round(replayOffset(view)),max=replayMaxOffset(view);
 cancelAnimationFrame(seekFrame);seekFrame=0;requestedSeek=null;
 seekReplay(stepReplayOffset(Math.min(ms,max),direction,max));
}
function seekReplay(ms,motionOnly=false){
 const view=replayView,data=view?.timeline;if(!data||!world)return;
 const now=performance.now(),inSetup=!!view.makePre&&ms<view.leadMs;
 view.seekOffset=ms;view.pausedAt=now;dropClock=now;
 view.pre=inSetup?view.makePre():null;
 view.pre?.seek(ms);
 world=inSetup?view.makeWorld():replayWorldAt(data,ms>=Math.round(view.leadMs+data.duration*1000)?data.duration:(ms-view.leadMs)/1000);
 if(inSetup){world.running=true;mouseStroke.finish();mouseStroke.setAutoTravel(view.pre.gap/1000);}
 else if(svg.dataset.replayPhase==='setup'&&!view.execution.handThrow){
  mouseStroke.setAutoTravel(0);mouseStroke.startFlight(view.launchSpeed,view.launchSpeed,view.execution.power,!view.execution.matchBreak);
 }
 svg.dataset.replayPhase=inSetup?'setup':'flight';
 view.contactFrame=null;view.pocketScene=null;view.cueHoldTravel=0;
 view.resolutionShown=false;view.resolutionSince=view.dropFinishedAt=undefined;
 delete svg.dataset.replayResolution;delete svg.dataset.replayPotPhase;
 dropFrames.clear();impactEffects=[];pocketEffects=[];motionTrail.clear();chalk.clear();hideCueFault();
 soundCursor=world.events.length;trace=Object.fromEntries(Object.entries(view.snap.layout).map(([id,p])=>[id,[p]]));traceAt=world.time;
 if(!inSetup){
  const impact=firstReplayImpact(world.events,view.snap.striker,world.c.radius,0,view.radii);
  if(impact){
   const at=replayWorldAt(data,impact.time+world.c.dt);
   view.contactFrame=makeReplayContactFrame(impact,at.balls,now,false);
  }
  for(const ev of world.events){
   if(ev.kind!=='pocket')continue;
   const p=world.pockets.find(p=>p.id===ev.pocket);if(!p)continue;
   const since=(world.time-ev.time)*1000/Math.max(.1,clock.rate);
   const drop=makePocketDrop(ev,p,coords,clock.rate,now-since,renderedBallRadius(ev.ids[0]),pocketVisualGeometry(p.id,world.c));
   if(since<drop.duration)dropFrames.set(ev.ids[0],drop);
  }
  if(view.resolution&&replayResolutionReached(view.resolution,world.events)){view.resolutionShown=true;view.resolutionSince=now;}
 }
 selectReplayFocus(null);clock.reset();clock.pause(true);draw(motionOnly);
}
function toggleReplayDock(open){
 if(replayDock.hidden===!open)return;
 if(open)replayToolScroll=replayTools.scrollTop;
 replayDock.hidden=!open;
 $('labPanel').toggleAttribute('data-replay-lenses',open);
 if(quietTable)replayTools.inert=!open&&!quietRoot.classList.contains('labQuietRight');
 replayTools.scrollTop=open?0:replayToolScroll;
 resetReplayDisplaySizes();
 scheduleBoardScale();
}
function hideReplayLenses(){
 for(const settings of replaySettings)settings.open=false;
 sideReplayLens.hide();cueEyeLens.hide();
 for(const pane of [contactLens,pocketLens]){
  if(!pane.box.hidden){pane.box.hidden=true;pane.size=null;}
  delete pane.box.dataset.frozen;
  delete pane.box.dataset.focus;delete pane.box.dataset.lensPocket;
 }
 toggleReplayDock(false);
}
function hideReview(clear=false){
 clearTimeout(reviewTimer);reviewBox.hidden=true;railReplay.hidden=true;hideRailNotice();hideReplayLenses();
 if(clear){livePot=settledPot=null;placeRailReplay(liveReplay,null);placeRailReplay(railReplay,null);}
 if(clear){review=lensReview=null;lensDismissed=false;selectReplayFocus(null);}
}
function showReview(info,pots=[],flukes=[],pot=null){
 clearTimeout(reviewTimer);
 review=info;settledPot=pot;
 const jawPot=pot&&scoringJaw(lastResult?.events??[],pot);
 const near=info?.kind&&!jawPot?info:null,incident=near??pot;
 const cutLabel=railMissCutLabel(info),cutOnReplay=!jawPot&&!!incident&&incident.pocket===info?.pocket;
 if(info&&!cutOnReplay)showRailNotice('miss',info.pocket,cutLabel);else hideRailNotice('miss');
 railCut.textContent=cutOnReplay?cutLabel:'';
 railCut.hidden=!railCut.textContent;
 if(!railCut.hidden)railReplay.dataset.missCut='true';else delete railReplay.dataset.missCut;
 // Keep the cause in the side pane, and place the replay on the real rail.
 reviewBox.hidden=(dismissedReviewShot!==null&&dismissedReviewShot===lastShot)||!info&&(!pots.length||!!pot);
 const fluke=!!flukes.length&&!near;
 railReplay.dataset.fluke=String(fluke);
 railReplay.dataset.replayOutcome=near?'miss':'pot';
 railReplay.dataset.jawPot=String(!!jawPot);railReplayLabel.textContent=near?'Slow Mo':'см. в Slow Mo';
 railReplay.hidden=!incident||replaying;
 placeRailReplay(railReplay,incident,!near&&pots.length>0);
 setReplayButtonLabel(railReplay,(fluke?'Дурачок. ':'')+'Slow Mo'+(near?' · разбор промаха':'')+(railCut.hidden?'':' · '+railCut.textContent));
 if(incident)syncRailShortcut();
 if(jawPot&&!retryCutRail.hidden)positionRailReplay(retryCutRail);
 if(!info&&!pots.length)return;
 const kind=info?'miss':flukes.length?'fluke':'pot',number=POCKET_NUMBERS[info?.pocket],title=info?(number?'Почему не забил в лузу №'+number+'?':'Почему не забил?'):flukes.length?'Дурачок':'Забито';
 reviewBox.dataset.outcome=kind;
 reviewBox.querySelector('.labMissHead strong').textContent=title;
 $('labMissReason').textContent=info?(label(info.id)+' · '+(info.pocketSource==='observed'?'Луза определена по траектории: ':info.pocketSource==='preview'?'Луза по прогнозу: ':'')+pocketLabel(info.pocket)+'. '+info.reason):(flukes.length?flukes:pots).join(', ');
 const other=info?.actualPocket&&info.actualPocket!==info.pocket
  ?'По фактической траектории: '+pocketLabel(info.actualPocket)+'.':'';
 const detail=[info?.detail,other].filter(Boolean).join(' ');
 $('labMissDetail').textContent=detail;$('labMissDetail').hidden=!detail;
 if(!jawPot&&!info)reviewTimer=setTimeout(()=>{reviewBox.hidden=true;railReplay.hidden=true;},5200);
 else if(!jawPot&&pot&&!near)reviewTimer=setTimeout(()=>{railReplay.hidden=true;},5200);
}
function pickReplayPot(finished){
 const pots=finished.events.filter(e=>e.kind==='pocket'&&Object.hasOwn(POCKET_NUMBERS,e.pocket)&&e.ids?.length);
 const preferred=lastShot?.goalKind==='self'?lastShot.striker:lastShot?.goalTarget??lastShot?.target;
 return pots.find(e=>e.ids[0]===preferred&&e.pocket===lastShot?.goalPocket)
   ??pots.find(e=>e.ids[0]===preferred&&scoringJaw(finished.events,e))
   ??pots.find(e=>frenchJawPot(finished,e,lastShot))??pots.find(e=>scoringJaw(finished.events,e))
   ??pots.find(e=>e.ids[0]===preferred)??pots[0]??null;
}
function makeReplayContactFrame(marker,source,now,hold=true){
 const balls=source.map(b=>{
  const [x,y]=marker.centers[b.id]??[b.x,b.y];
  return {...b,x,y,q:b.q.slice(),potted:marker.centers[b.id]?false:b.potted};
 });
 return {marker,balls,until:hold?now+CONTACT_FREEZE_MS:now,sparkAt:hold?now:null};
}
function captureReplayImpact(start,now){
 const view=replayView;
 if(!view||view.contactFrame||lensDismissed||!replayZoom.checked||start===world.events.length)return;
 const marker=firstReplayImpact(world.events,view.snap.striker,world.c.radius,start,view.radii);
 if(!marker)return;
 view.contactFrame=makeReplayContactFrame(marker,world.balls,now);
}
const russianNoContactStatus='Штраф · биток не коснулся прицельного шара';
const hasStrikerBallContact=(events,striker)=>!!striker&&events.some(e=>e.kind==='ball'&&e.ids?.includes(striker));
function russianNoContact(w,shot){
 if(!w||!shot?.striker||shot.cancelled||shot.execution?.handThrow||demoRunning||seriesOriginal||mode==='reference'||
    (sessionType!=='training'&&sessionType!=='game')||!Object.keys(shot.layout??{}).some(id=>id!==shot.striker))return false;
 return !hasStrikerBallContact(w.events,shot.striker);
}
function replayConfirmedNoContact(view,w){
 const events=view.knownEvents??(view.timelineComplete?view.timeline?.events:
  !w.running&&w.termination==='rest'?w.events:null);
 const striker=view.snap.striker;
 return !!striker&&Array.isArray(events)&&!hasStrikerBallContact(events,striker)&&!hasStrikerBallContact(w.events,striker);
}
function paintReviewLens(){
 if(!replaying||!replayView||!world||lensDismissed||!replayZoom.checked){hideReplayLenses();return;}
 toggleReplayDock(true);
 const view=replayView;
 const {contact,pocket}=view.pre?{}:selectReplayFocus(world,lensReview,id=>{
  const drop=dropFrames.get(id);return drop&&dropClock-drop.start<drop.duration;
 },{events:view.knownEvents,firstContact:view.confirmedContact,radii:view.radii,shot:view.snap??lastShot,required:view.resolution??null});
 const noContact=replayConfirmedNoContact(view,world);
 const captured=noContact?null:view.contactFrame,freeze=captured&&(keepImpact.checked||dropClock<captured.until)?captured:null;
 const marker=captured?.marker??contact??view.confirmedContact;
 const targetId=marker?.target??Object.keys(marker?.centers??{}).find(id=>id!==view.snap.striker)??view.snap.target;
 const target=world.balls.find(b=>b.id===targetId&&!b.potted);
 if(view.contactAnchor?.id!==targetId||!view.contactAnchor?.point){
  const origin=view.snap.layout[targetId]?.map((n,i)=>(n-(i?field.y:field.x))/S);
  const known=marker?.centers?.[targetId];
  const point=known&&origin&&Math.hypot(known[0]-origin[0],known[1]-origin[1])>world.c.radius*.5?known:origin??known??(target?[target.x,target.y]:null);
  if(point)view.contactAnchor={id:targetId,point};
 }
 const pin=view.contactAnchor;
 const pinned=freeze?pinnedContactFrame(freeze.marker,pin,renderedBallRadius(targetId)):null;
 const frozen=freeze&&pinned!==freeze.marker?{...freeze,marker:pinned,balls:freeze.balls.map(b=>pinned.centers[b.id]?{...b,x:pinned.centers[b.id][0],y:pinned.centers[b.id][1]}:b)}:freeze;
 const contactScene=noContact?{kind:'contact-none'}:
  {...(pinned??captured?.marker??contact??{kind:'contact-wait'}),center:pin?.point??marker?.center,points:[]};
 const actual=view.resolution;
 const pocketScene=(view.resolutionShown?actual:pocket&&actual?.pocket===pocket.pocket?pocket:null)??
  {kind:'pocket-wait',center:actual?.center,pocket:actual?.pocket,id:actual?.id};
 if(!closedReplayPanes.has(pocketLens.box))paintReplayPane(pocketLens,pocketScene);
 if(!closedReplayPanes.has(contactLens.box))paintReplayPane(contactLens,contactScene,frozen);
 if(!closedReplayPanes.has(sideReplayLens.box))sideReplayLens.paint(world,view);
 paintCueEyeLens(world,view);
 syncReplayControls(view);
}
function paintReplayPane(pane,d,freeze=null){
 const {box:lensBox,svg:lensSvg,nodes:lensNodes,drops:lensDrops,prefix}=pane;
 const lensKind=d.kind;
 if(lensBox.dataset.focus!==lensKind)lensBox.dataset.focus=lensKind;
 if(d.pocket)lensBox.dataset.lensPocket=d.pocket;else delete lensBox.dataset.lensPocket;
 const title=({'contact-wait':'Ожидаем соударение','contact-none':'Касания шаров не было','pocket-wait':'Ожидаем шар у лузы','contact-approach':'Подход к соударению',contact:'Касание шаров','near-contact':'Подход к лузе',approach:'Подход к лузе',jaw:'Касание губок',pocket:'Вход в лузу',miss:'Мимо лузы',hang:'Остался в створе',near:'Остановился у створа'}[lensKind]??'Лупа')+' · ×2'
  +(lensKind==='contact'&&Number.isFinite(d.percent)?' · Резка '+d.percent+'%':'')+(freeze?' · Стоп-кадр':'')+(d.pocket&&Number.isFinite(POCKET_NUMBERS[d.pocket])?' · №'+POCKET_NUMBERS[d.pocket]:'');
 const caption=lensBox.querySelector('figcaption');
 const noContact=lensKind==='contact-none';
 if(caption.title!==(noContact?contactStatus.textContent:title))caption.title=noContact?contactStatus.textContent:title;
 if(pane===contactLens)contactStatus.hidden=!noContact;
 if(pane===pocketLens){
  pocketStatus.hidden=!pocketLabelsToggle.checked;
  const text=title.replace(' · ×2','');
  if(pocketStatus.textContent!==text){pocketStatus.textContent=text;pocketStatus.title=text;}
 }
 if(lensBox.hidden){lensBox.hidden=false;pane.size=null;}
 if(freeze)lensBox.dataset.frozen='true';else delete lensBox.dataset.frozen;
 if(lensKind==='contact'||lensKind==='contact-approach')lensBox.dataset.contactTime=String(d.time);
 else delete lensBox.dataset.contactTime;
 lensBox.dataset.replayTime=String(world.time);
 lensBox.dataset.frameTime=String(freeze?.marker.time??world.time);
 lensBox.toggleAttribute('data-camera-ready',!!d.center);
 const insideMode=pane===pocketLens&&world.c.pocketInterior===POCKET_INTERIORS_EXPERIMENTAL;
 if(pane===pocketLens)interiorLabel.hidden=!insideMode;
 if(!d.center){pane.pocketInteriorArt?.paint(null);if(pane===pocketLens)interiorContactLabel.hidden=pocketOverflight.hidden=true;return;}
 if(!lensSvg.firstElementChild){
  lensSvg.innerHTML=tableMarkup(keys,{free:true,models:true,ballSet,fieldMarkings:fieldMarkingsInput.checked}).replace(/id="([^"]+)"/g,(_,id)=>'id="'+prefix+id+'"').replace(/url\(#([^)]+)\)/g,(_,id)=>'url(#'+prefix+id+')');
  paintAmberCueGradient(lensSvg,prefix);
  setTableModel(lensSvg,tableModel);applyClothSurface(lensSvg,prefix);
  lensSvg.querySelector('defs').insertAdjacentHTML('beforeend',burgundyGradient(prefix+'burgundy')+wornBurgundyGradient(prefix+'wornBurgundy'));
  const cue=lensSvg.querySelector('#'+prefix+'stick');if(cue)cue.style.display='none';
  for(const node of lensSvg.querySelectorAll('[data-ball]')){
   const id=node.getAttribute('data-ball');lensNodes.set(id,node);
   node.querySelector('[data-ball-number]')?.remove();
   const markings=document.createElementNS(ns,'g');markings.setAttribute('data-surface','1');node.append(markings);
   const shade=document.createElementNS(ns,'circle');
   shade.setAttribute('r',ballRadius);shade.setAttribute('data-ball-pocket-shade','');shade.setAttribute('fill','#101814');shade.setAttribute('pointer-events','none');node.append(shade);
   lensDrops.set(id,{shade,shadow:node.querySelector('ellipse')});
   node.style.display='none';
  }
  pane.spinEffect=mountSpinEffect(lensSvg,keys,coords,S);
  if(pane===pocketLens)pane.pocketInteriorArt=mountInteriorPaint(lensSvg);
 }
 if(pane.appearance!==replayPaintRevision){
  pane.appearance=replayPaintRevision;
  setTableModel(lensSvg,tableModel);applyClothSurface(lensSvg,prefix);
  for(const copy of lensSvg.querySelectorAll('linearGradient[id],radialGradient[id]')){
   const base=svg.querySelector('#lab-'+copy.id.slice(prefix.length));
   if(base)for(const [i,stop] of Array.from(base.children).entries()){
    const color=stop.getAttribute('stop-color');if(color&&copy.children[i])copy.children[i].setAttribute('stop-color',color);
   }
  }
  applyFeltWear(lensSvg,prefix,actualWear());
 }
 if(!replayBoardSize){
  const vb=svg.viewBox.baseVal,factor=Math.min(svg.clientWidth/vb.width,svg.clientHeight/vb.height);
  if(factor>0)replayBoardSize=factor;
 }
 if(!pane.size&&replayBoardSize>0){
  const w=lensSvg.clientWidth/(2*replayBoardSize),h=lensSvg.clientHeight/(2*replayBoardSize);
  if(w>0&&h>0)pane.size=[w,h];
 }
 if(pane.size){
  let [w,h]=pane.size;
  renderPocketProfile(lensSvg,world.c,prefix);
  let frame=null;
  if(pane===pocketLens&&d.pocket){
   const g=pocketVisualGeometry(d.pocket,world.c),points=g.contours.flat().map(([x,y])=>[g.px+x*g.sx,g.py+y*g.sy]);
   const xs=points.map(p=>p[0]),ys=points.map(p=>p[1]),pad=9;
   frame=[Math.min(...xs)-pad,Math.max(...xs)+pad,Math.min(...ys)-pad,Math.max(...ys)+pad];
   const expand=Math.max(1,(frame[1]-frame[0])/w,(frame[3]-frame[2])/h);
   w*=expand;h*=expand;
  }
  const room=Math.max(renderedBallRadius(d.id??d.target),...Object.keys(d.centers??{}).map(id=>renderedBallRadius(id)));
  const [cx,cy]=replayZoomCenter(d,w/S,h/S,room);
  let [x,y]=coords({x:cx,y:cy});
  if(frame){x=clamp(x,frame[1]-w/2,frame[0]+w/2);y=clamp(y,frame[3]-h/2,frame[2]+h/2);}
  const k=[x-w/2,y-h/2,w,h].join(' ');if(pane.key!==k){pane.key=k;lensSvg.setAttribute('viewBox',k);}
 }
 const insidePocket=insideMode&&interiorToggle.checked&&d.pocket?world.pockets.find(p=>p.id===d.pocket):null;
 const {contact:innerContact,pot:innerPot}=pocketInteriorEvents(world.events,insidePocket?d:null,world.time);
 const innerDrop=innerPot&&dropFrames.get(innerPot.ids[0]);
 const rear=innerContact?.surface==='back'&&innerDrop?.iron;
 const rearAge=rear?(dropClock-innerDrop.start-innerDrop.travel)/1000:0;
 const rearVisible=!rear||rearAge>=0;
 if(pane===pocketLens){
  const flight=pocketOverflightLabel(innerPot);
  pocketOverflight.hidden=!flight||!rearVisible||!pocketLabelsToggle.checked;
  if(flight&&pocketOverflight.textContent!==flight){
   pocketOverflight.textContent=flight;
   pocketOverflight.title=flight+' · Путь центра шара над отверстием от створа до падения по расчёту.';
  }
  const name=interiorContactNames[innerContact?.surface];
  interiorContactLabel.hidden=!name||!rearVisible||!pocketLabelsToggle.checked;
  if(name){
   const speeds=Number.isFinite(innerContact.speedBefore)&&Number.isFinite(innerContact.speedAfter)
    ?' · '+innerContact.speedBefore.toFixed(2).replace('.',',')+' → '+innerContact.speedAfter.toFixed(2).replace('.',',')+' м/с':'';
   const text=name+speeds;if(interiorContactLabel.textContent!==text){
    interiorContactLabel.textContent=text;interiorContactLabel.title=text;
   }
  }
 }
 const visualContact=rear?innerDrop.wallContact:innerContact?.contactPoint?coords({x:innerContact.contactPoint[0],y:innerContact.contactPoint[1]}):null;
 pane.pocketInteriorArt?.paint(visualContact,rear?rearAge:world.time-(innerContact?.time??-Infinity));
 const visibleBalls=freeze?.balls??world.balls,visibleIds=new Set(visibleBalls.map(b=>b.id));
 for(const id of pane.previousBallIds??[])if(!visibleIds.has(id)){const node=lensNodes.get(id);if(node)node.style.display='none';}
 pane.previousBallIds=visibleIds;
 for(const b of visibleBalls){
  const node=lensNodes.get(b.id);if(!node)continue;
  const drop=freeze?null:dropFrames.get(b.id),fall=drop&&pocketDropFrame(drop,dropClock);
  const pt=freeze?(b.potted?null:coords(b)):fall?.point??renderBallPoint(b);
  if(!pt){node.style.display='none';continue;}
  const size=(fall?.scale??1)*renderedBallRadius(b.id,world,b)*S/ballRadius;
  if(!paintBallVisual(node,lensDrops.get(b.id),pt,size,fall))continue;
  paintBoardBall(node,b.id,prefix,playbackMeta(),fall?pocketDropOrientation(drop,dropClock,b.q):b.q);
 }
 if(pane===contactLens)paintContactSparks(pane,freeze);
 pane.spinEffect?.paint(freeze?{...world,time:freeze.marker.time,running:true,balls:freeze.balls}:world,spinToggle.checked&&(pane!==contactLens||contactSpinToggle.checked),!!replayView?.execution?.handThrow,world);
}
function paintContactSparks(pane,freeze){
 const age=freeze?.sparkAt==null?Infinity:Math.max(0,dropClock-freeze.sparkAt);
 if(age>=CONTACT_SPARK_MS||matchMedia('(prefers-reduced-motion: reduce)').matches){
  if(pane.sparks)pane.sparks.style.display='none';
  return;
 }
 if(!pane.sparks){
  const layer=document.createElementNS(ns,'g');
  layer.setAttribute('data-contact-sparks','');layer.setAttribute('pointer-events','none');
  layer.setAttribute('aria-hidden','true');
  layer.innerHTML=Array.from({length:6},(_,i)=>'<circle r="'+(i%3===0?.73:.51)+'" fill="'+(i%2===0?'#ffe9b0':'#fff4d6')+'"/>').join('');
  pane.svg.append(layer);pane.sparks=layer;
 }
 const [x,y]=coords({x:freeze.marker.center[0],y:freeze.marker.center[1]});
 const t=Math.min(1,age/160),travel=1-(1-t)**3;
 const alpha=.86*(1-Math.max(0,age-160)/(CONTACT_SPARK_MS-160));
 pane.sparks.style.display='';
 for(const [i,dot] of Array.from(pane.sparks.children).entries()){
  const a=.38+i*2.39996,r=(3.7+(i%3)*1.95)*travel;
  dot.setAttribute('cx',x+Math.cos(a)*r);dot.setAttribute('cy',y+Math.sin(a)*r);
  dot.setAttribute('opacity',alpha*(i%3===1?.65:1));
 }
}
$('labMissClose').setAttribute('aria-label','Закрыть подсказку об ударе');
function dismissShotReview(returnFocus=false){
 clearTimeout(reviewTimer);reviewBox.hidden=true;
 if(lastShot)dismissedReviewShot=lastShot;
 if(returnFocus)svg.focus({preventScroll:true});
}
$('labMissClose').onclick=()=>dismissShotReview(true);
$('labMissLensClose').onclick=()=>{lensDismissed=true;hideReplayLenses();};
$('labContactLensClose').onclick=$('labMissLensClose').onclick;
$('labMissReplay').onclick=()=>replayShot(null,false,review);

function safeColors(colors){return Object.fromEntries(keys.flatMap(k=>['white','yellow','red'].includes(colors?.[k])?[[k,colors[k]]]:[]));}
let cueFinish='current';
try{cueFinish=normalizeCueFinish(localStorage.getItem(CUE_FINISH_KEY));}catch(_){}
function trayCueBall(id){
 if(replaying)return Array.isArray(replayView?.snap?.trayCueIds)&&replayView.snap.trayCueIds.includes(id);
 const slot=mode==='training-tray'?trainingTray.slot(id):-1;
 return slot>=0&&slot%2===0;
}
const surfaceIdentity=id=>playbackMeta()?.[id]?.cue||trayCueBall(id)?'cue':id;
function masterPaint(k){
 const item=playbackMeta()?.[k];
 if(item?.cue)return displayedBallColor('cue',item.finish);
 if(item&&item.profile!==POOL_TRAINING_BALL)return 'white';
 if(trayCueBall(k))return displayedBallColor('cue',replayView?.cueFinish??cueFinish);
 const recorded=replayView?replayView.snap.masterColors:mode==='masters'?masterColors:null;
 return displayedBallColor(k,replayView?.cueFinish??cueFinish,recorded);
}
const cueChoices=$('labBallAppearance').querySelector('.labBallChoices');
cueChoices.innerHTML=Object.entries(CUE_FINISHES).map(([finish,name])=>
 `<label><input type="radio" name="labCueFinish" value="${finish}"><svg width="25" height="25" viewBox="0 0 28 28" aria-hidden="true">${cueBallPreview(finish,'lab-cue-choice-'+finish)}</svg>${name} биток</label>`).join('');
const cueFinishControls=[...document.querySelectorAll('input[name="labCueFinish"]')];
function syncCueFinish(){
 $('labPanel').dataset.cueFinish=cueFinish;
 for(const control of cueFinishControls)control.checked=control.value===cueFinish;
}
syncCueFinish();
for(const control of cueFinishControls)control.onchange=()=>{
 if(!control.checked)return;
 cueFinish=normalizeCueFinish(control.value);
 try{localStorage.setItem(CUE_FINISH_KEY,cueFinish);}catch(_){}
 syncCueFinish();shelf();draw();
};

let photoPractice=null;
function photoContext(value){return value&&typeof value==='object'?{rules:['free','moscow'].includes(value.rules)?value.rules:'',detected:value.detected!==false}:null;}
const fromTablePhoto=()=>mode==='masters'&&!!photoPractice;
function masterContext(){return mode==='masters'?{workspaceMode:'masters',masterColors:structuredClone(masterColors),masterSource:$('labSource').textContent,photoPractice}:{};}
let favoriteStartTimer=0;
function cancelFavoriteStart(){clearTimeout(favoriteStartTimer);favoriteStartTimer=0;}
const REFRESH='pantheon-lab-reload-v1';let aimHeld=null,aimRaf=0,aimFrameAt=0,aimDrawAt=0,activeKeyboardMode='aim';let strokeRun=null,strikeUndo=null,replaying=false,replayView=null,replayRateBefore=1,replayTrace=null,replayStatus='';const clock=createShotClock(MODEL.dt);const SHOTS_KEY='pantheon-shots-v1',ARCHIVE_KEY='pantheon-positions-v1';let shotHistory=readWorkspace(localStorage,SHOTS_KEY).filter(e=>validPosition(e?.before,keys)&&validPosition(e?.after,keys)).slice(-HISTORY_LIMIT),historyCursor=shotHistory.length,replaceShotIndex=null,seriesQueue=[],seriesTimer=0,seriesOriginal=null;const calculations=createPhysicsClient(),riskClient=createPhysicsClient(),quickAimClient=createPhysicsClient(()=>new Worker(new URL('./fast-aim-worker.js?v=159',import.meta.url),{type:'module'})),practiceClient=createPhysicsClient(()=>new Worker(new URL('./practice-worker.js?v=full-tip',import.meta.url),{type:'module'}));let calcEpoch=0,riskEpoch=0;function invalidateRisk(){riskEpoch++;riskClient.cancel();$('labRiskRun').disabled=false;$('labRiskResult').textContent='Оценка не рассчитана для текущих параметров.';}function cancelCalculation(){calcEpoch++;coachEpoch++;coachPlanner.cancel();photoAimPlanner.cancel();calculations.cancel();practiceClient.cancel();quickAimClient.cancel();invalidateRisk();cancelStroke();}const FREE='pantheon-free-table-v1',CAL='pantheon-physics-calibration-v1';
const fields={roll:'labRoll',slide:'labSlide',railRestitution:'labRail'};
const matchProfile=$('labMatchProfile'),clothRoll=$('labClothRoll'),cushionPreset=$('labCushionPreset');
const cushionRestitution=Object.freeze({worn:.70,normal:MODEL.railRestitution,tournament:.88});
const cushionHelp={
  worn:'Сильнее гасит скорость при отскоке.',
  normal:'Прежний средний отскок OnBill.',
  tournament:'Шар сохраняет больше скорости после отскока. Это пресет симулятора, не турнирный норматив.',
  custom:'Коэффициент выбран в ручной калибровке.'
};
function syncCushionPreset(){
  const value=calibrationFields().railRestitution;
  const name=Object.keys(cushionRestitution).find(name=>cushionRestitution[name]===value)??'custom';
  cushionPreset.value=name;
  $('labCushionPresetHelp').textContent=cushionHelp[name]+' Сукно и губки луз не меняются.';
}
cushionPreset.onchange=()=>{
  const next=cushionPreset.value;
  if(!Object.hasOwn(cushionRestitution,next)||world?.running||strokeRun||spaceCharge||replaying||demoRunning){syncCushionPreset();return;}
  prepareAim();
  $(fields.railRestitution).value=String(cushionRestitution[next]);
  try{
    const saved=JSON.parse(localStorage.getItem(CAL)||'{}');
    localStorage.setItem(CAL,JSON.stringify({...saved,railRestitution:cushionRestitution[next]}));
  }catch(_){}
  syncCushionPreset();resetPrediction();draw();
};
const LEGEND_CROWN_TRIAL_ROLL='0.0073';
const basicEngineRoll=String(MODEL.roll);
const clothRollPresets=new Set(['0.023',basicEngineRoll,'0.013',LEGEND_CROWN_TRIAL_ROLL]);
const engineProfileSettings=document.createElement('fieldset');
engineProfileSettings.id='labEngineProfiles';
engineProfileSettings.innerHTML=`
 <legend>Профиль движка</legend>
 <div>
  <label><input id="labEngineProfileBasic" type="radio" name="labEngineProfile" value="${basicEngineRoll}" aria-describedby="labEngineProfileBasicHint"> Базовый</label>
  <div id="labEngineProfileBasicHint" class="muted"><small>Стандартный раскат 0,018. Прежняя физика OnBill.</small></div>
 </div>
 <div>
  <label><input id="labEngineProfileTrial" type="radio" name="labEngineProfile" value="${LEGEND_CROWN_TRIAL_ROLL}" aria-describedby="labEngineProfileTrialHint"> Легенда Короны · опыт</label>
  <div id="labEngineProfileTrialHint" class="muted"><small>Раскат 0,0073: шар катится дольше. Изменено только трение качения; борта, лузы и соударения прежние.</small></div>
 </div>
 <small id="labEngineProfileStatus" role="status" hidden></small>
 <a href="./engine-compare.html">Сравнение версий движка</a>`;
$('labExtras').querySelector('.gameCategories').after(engineProfileSettings);
const engineProfileRadios=Array.from(engineProfileSettings.querySelectorAll('input[type=radio]'));
const engineProfileStatus=$('labEngineProfileStatus');
function syncClothRoll(){
  const value=calibrationFields().roll.toString(),profile=matchProfile.checked;
  clothRoll.value=clothRollPresets.has(value)?value:'custom';
  clothRoll.disabled=profile;
  for(const radio of engineProfileRadios)radio.checked=!profile&&radio.value===value;
  engineProfileSettings.disabled=profile||$(fields.roll).disabled;
  const coefficient=(profile?MATCH_TABLE_PROFILE_50.roll:Number(value)).toLocaleString('ru-RU',{maximumFractionDigits:4});
  const profileStatus=profile?'Сейчас действует отдельный профиль матча. Выключите его в калибровке стола.':
    engineProfileRadios.some(radio=>radio.checked)?'':'Другой раскат ('+coefficient+'). Ни один из этих профилей не выбран.';
  if(engineProfileStatus.textContent!==profileStatus)engineProfileStatus.textContent=profileStatus;
  engineProfileStatus.hidden=!profileStatus;
  $('labClothRollHelp').textContent=profile?'Раскат задан профилем матча ('+coefficient+'). Выключите профиль для ручного выбора.':
    value===LEGEND_CROWN_TRIAL_ROLL?'Легенда Короны: пробный раскат 0,0073 по двум чистым отрезкам. Резина, лузы и сила удара не меняются.':
    'Коэффициент качения: '+coefficient+'. Влияет на путь после разгона, а не на силу удара. Цвет и видимые потёртости — отдельно.';
}
function chooseClothRoll(next){
  if(!clothRollPresets.has(next)||matchProfile.checked||world?.running||strokeRun||spaceCharge||replaying||demoRunning){syncClothRoll();return;}
  $(fields.roll).value=next;
  try{
    const saved=JSON.parse(localStorage.getItem(CAL)||'{}');
    localStorage.setItem(CAL,JSON.stringify({...saved,roll:Number(next)}));
  }catch(_){}
  syncClothRoll();resetPrediction();draw();
}
clothRoll.onchange=()=>chooseClothRoll(clothRoll.value);
engineProfileSettings.onchange=event=>{
  if(engineProfileRadios.includes(event.target)&&event.target.checked)chooseClothRoll(event.target.value);
};
function calibrationFields(){
  return Object.fromEntries(Object.entries(fields).map(([key,id])=>{
    const field=$(id),value=Number(field.value);
    return [key,Number.isFinite(value)&&value>=Number(field.min)&&value<=Number(field.max)?value:MODEL[key]];
  }));
}
function applyCalibration(values,useMatch){
  for(const [key,id] of Object.entries(fields)){
    const field=$(id),value=values[key];
    if(Number.isFinite(value)&&value>=Number(field.min)&&value<=Number(field.max))field.value=value;
  }
  matchProfile.checked=useMatch;
  syncClothRoll();syncCushionPreset();
}
const pocketProfileSelect=$('labPocketProfile');
const pocketGallery=mountPocketGallery(pocketProfileSelect);
$('labPocketComparison').append($('labPocketGallery'));
let pocketProfile=DEFAULT_POCKET_PROFILE;
try{pocketProfile=normalizePocketProfile(localStorage.getItem(POCKET_PROFILE_STORAGE));}catch(_){}
pocketProfileSelect.value=pocketProfile;
 function showPocketThroatWidth(id){
  const p=getPocketProfile(id);
  $('labPocketProfileHelp').textContent='Между губками: угловая '+p.cornerMm+' мм · средняя '+p.middleMm+' мм.'+(id==='worn'?' Губки скруглены.':'');
 }
 showPocketThroatWidth(pocketProfile);
 const pocketInteriorToggle=$('labPocketInteriorExperiment'),pocketInteriorSetting='onbill-experimental-pocket-interior-v1';
let pocketInteriorEnabled=false;
try{pocketInteriorEnabled=localStorage.getItem(pocketInteriorSetting)==='on';}catch(_){}
pocketInteriorToggle.checked=pocketInteriorEnabled;
const pocketInteriorAvailable=()=>sessionType==='training'&&!['reference','masters'].includes(mode);
const planarProfiles=new Map();
function livePocketParams(){const p=mode==='reference'?DEFAULT_POCKET_PROFILE:pocketProfile;if(!planarProfiles.has(p))planarProfiles.set(p,{...MODEL,...equipment,...pocketProfileParams(p)});return planarProfiles.get(p);}
function restoreNumericControl(id,value){
  if(!Number.isFinite(value))return;
  const control=$(id);
  if(control.tagName!=='SELECT'){control.value=value;return;}
  const option=Array.from(control.options).find(o=>o.value!==''&&Number(o.value)===value);
  if(option)control.value=option.value;
}
function restoreCalibration(values){
  const {manualRoll,...params}=values;
  if(Object.hasOwn(params,'pocketProfile')){pocketProfile=normalizePocketProfile(params.pocketProfile);pocketProfileSelect.value=pocketProfile;}
  const useMatch=[MATCH_TABLE_PROFILE,MATCH_TABLE_PROFILE_50].some(p=>params.railRollRetention===p.railRollRetention);
  if(useMatch)params.roll=manualRoll;
  applyCalibration(params,useMatch);
}
function config(){
  const manual=calibrationFields();
  return {...equipment,...pocketProfileParams(mode==='reference'?DEFAULT_POCKET_PROFILE:pocketProfile),speedScale:1,cueMass:mode==='reference'?CUE_DEFAULT.massKg:cueMass,cueLength:cueSpec().lengthMm/1000,...manual,...(matchProfile.checked?{...MATCH_TABLE_PROFILE_50,manualRoll:manual.roll}:{}),
    railCueAssist:true,...(pocketInteriorEnabled&&pocketInteriorAvailable()?{pocketInterior:POCKET_INTERIORS_EXPERIMENTAL}:{}),rubberCompression:Number($('labRubberCompression').value)||0,
    cueElevation:Number($('labCueElevation').value)||0,squirtDegrees:Number($('labSquirt').value)||0,swerveElevation:3.2,railPowerLimit:true};
}
try{
  const saved=JSON.parse(localStorage.getItem(CAL)||'{}');
  if([.78,.90].includes(saved.railRestitution))saved.railRestitution=MODEL.railRestitution;
  if(saved.roll===.014)saved.roll=MODEL.roll;
  applyCalibration(saved,saved.matchProfile===true);
}catch(_){}

svg.innerHTML=tableMarkup(keys,{free:true,models:true,closeup:true,ballSet,fieldMarkings:fieldMarkingsInput.checked}).replace(/id="([^"]+)"/g,(_,id)=>'id="lab-'+id+'"').replace(/url\(#([^\)]+)\)/g,(_,id)=>'url(#lab-'+id+')');paintAmberCueGradient(svg,'lab-');svg.querySelector('defs').insertAdjacentHTML('beforeend',wornBurgundyGradient('lab-wornBurgundy'));const nodes=new Map();const get=k=>{if(!nodes.has(k))nodes.set(k,svg.querySelector('[id="lab-'+k+'"]'));return nodes.get(k);};const cueHands=mountCueHands(svg,get('stick'),scale);const layer=document.createElementNS(ns,'g');layer.setAttribute('pointer-events','none');get('zone').after(layer);const clip=document.createElementNS(ns,'clipPath');clip.id='lab-guide-clip';const clipRect=document.createElementNS(ns,'rect');for(const [k,v] of Object.entries({x:field.x,y:field.y,width:field.w,height:field.h}))clipRect.setAttribute(k,v);clip.append(clipRect);svg.querySelector('defs').append(clip);layer.setAttribute('clip-path','url(#lab-guide-clip)');layer.dataset.quietGuide='';const makeStopSpot=kind=>{
 const spot=document.createElementNS(ns,'circle');
 spot.setAttribute('pointer-events','none');spot.setAttribute('aria-hidden','true');
 spot.setAttribute('data-predicted-stop',kind);spot.setAttribute('opacity','.53');
 spot.setAttribute('stroke-width','.65');spot.style.display='none';layer.prepend(spot);
 return spot;
};
const stopSpot=makeStopSpot('cue'),objectStopSpot=makeStopSpot('object');get('zone').style.display='none';get('path').style.display='none';
const aim=document.createElementNS(ns,'line');aim.dataset.centralShotGuide='';aim.setAttribute('stroke','#ffe177');aim.setAttribute('stroke-dasharray','5 4');aim.setAttribute('stroke-width','1.5');aim.setAttribute('pointer-events','none');layer.append(aim);const replayAim=aim.cloneNode();replayAim.dataset.replayAim='';replayAim.style.display='none';layer.append(replayAim);const ghost=document.createElementNS(ns,'circle');for(const [k,v] of Object.entries({r:ballRadius,fill:'#efc64e','fill-opacity':'.25',stroke:'#ffe177','stroke-width':'1.4','stroke-dasharray':'3 2'}))ghost.setAttribute(k,v);layer.append(ghost);const handle=document.createElementNS(ns,'circle');for(const [k,v] of Object.entries({r:ballRadius,fill:'#efc64e','fill-opacity':'.32',stroke:'#fff3ac','stroke-opacity':'.86','stroke-width':'.7','data-aim-handle':'1','pointer-events':'all'}))handle.setAttribute(k,v);svg.append(handle);const ghostText=document.createElementNS(ns,'text');ghostText.dataset.aimOverlay='';ghostText.dataset.tableCutLabel='';for(const [k,v] of Object.entries({'text-anchor':'middle','dominant-baseline':'central','font-size':ballRadius*1.8,'font-weight':900,fill:'#ffffff',stroke:'#162c23','stroke-width':'1.1','paint-order':'stroke','pointer-events':'none'}))ghostText.setAttribute(k,v);svg.append(ghostText);ghost.style.display='none';const aimHit=document.createElementNS(ns,'line'),cueHit=document.createElementNS(ns,'line');for(const el of [aimHit,cueHit]){el.setAttribute('stroke','transparent');el.setAttribute('stroke-width','18');el.setAttribute('pointer-events','stroke');el.setAttribute('data-turn',el===cueHit?'rear':'front');svg.insertBefore(el,handle);}const targetPath=document.createElementNS(ns,'line');for(const [k,v] of Object.entries({stroke:'#fff','stroke-width':'1.3','stroke-dasharray':'5 4'}))targetPath.setAttribute(k,v);layer.append(targetPath);const tangent=document.createElementNS(ns,'path'),exitPath=document.createElementNS(ns,'path');for(const [el,color,dash] of [[tangent,'#b3d5df','3 5'],[exitPath,'#ffde68','']]){el.setAttribute('fill','none');el.setAttribute('stroke',color);el.setAttribute('stroke-width',el===tangent?'1':'2.1');el.setAttribute('stroke-dasharray',dash);el.setAttribute('pointer-events','none');layer.append(el);}const yellowArrow=document.createElementNS(ns,'marker');for(const [k,v] of Object.entries({id:'lab-exit-arrow',markerWidth:6,markerHeight:6,refX:5,refY:3,orient:'auto'}))yellowArrow.setAttribute(k,v);const arrowShape=document.createElementNS(ns,'path');arrowShape.setAttribute('d','M0 0L6 3L0 6Z');arrowShape.setAttribute('fill','#ffde68');yellowArrow.append(arrowShape);svg.querySelector('defs').append(yellowArrow);exitPath.setAttribute('marker-end','url(#lab-exit-arrow)');targetPath.setAttribute('marker-end','url(#lab-arrow)');const pocketDefs=pocketGeometry(livePocketParams()),pocketNodes=new Map(),pocketGlows=new Map();
const assistColors={cue:'#71eaff',object:'#a4f6b1'};
for(const [kind,color] of Object.entries(assistColors)){
 const marker=yellowArrow.cloneNode(true);marker.id='lab-pocket-'+kind+'-arrow';
 marker.firstElementChild.setAttribute('fill',color);svg.querySelector('defs').append(marker);
}

for(const p of pocketDefs){const shape=svg.querySelector('[data-pocket-shape="'+p.id+'"]'),surface=shape?.querySelector('[data-pocket-surface]');if(!surface)continue;const glow=surface.cloneNode(false);glow.removeAttribute('data-pocket-surface');glow.setAttribute('data-table-pocket-highlight','');glow.setAttribute('d',pocketVisualGeometry(p.id,livePocketParams()).highlight);glow.setAttribute('fill','#ffe187');glow.setAttribute('stroke','none');glow.setAttribute('opacity','0');glow.setAttribute('pointer-events','none');shape.append(glow);pocketGlows.set(p.id,glow);
 const contour=document.createElementNS(ns,'path');
 contour.setAttribute('d',surface.getAttribute('d'));
 contour.setAttribute('data-pocket-contour','focus');
 contour.setAttribute('pointer-events','none');
 contour.setAttribute('aria-hidden','true');
 shape.append(contour);
}for(const p of pocketDefs){const node=document.createElementNS(ns,'circle'),x=field.x+(p.x+p.nx*.05)*S,y=field.y+(p.y+p.ny*.05)*S;for(const [k,v] of Object.entries({cx:x,cy:y,r:15,fill:'transparent',stroke:'transparent','stroke-width':2,'data-pocket-hit':p.id,role:'button','aria-label':'Выбрать лузу '+p.id}))node.setAttribute(k,v);svg.append(node);pocketNodes.set(p.id,node);}// Small, un-clipped table-space proof markers. They are never used by the
// live-result renderer, and cannot intercept pointer/touch on the table.
const jawForecastLayer=markEl('g',{'pointer-events':'none','aria-hidden':'true','data-quiet-jaw-guide':''});
svg.append(jawForecastLayer);
const jawForecasts=new Map();
for(const p of pocketDefs){
 const g=markEl('g',{'data-jaw-forecast':p.id,display:'none'});
 const halo=markEl('line',{stroke:'#231c12','stroke-width':3.6,'stroke-linecap':'round',opacity:.8});
 const edge=markEl('line',{stroke:'#ffdfa0','stroke-width':1.65,'stroke-linecap':'round'});
 const dot=markEl('circle',{r:1.55,fill:'#fff4c8',stroke:'#674729','stroke-width':.62});
 g.append(halo,edge,dot);jawForecastLayer.append(g);jawForecasts.set(p.id,{g,halo,edge,dot});
}
function isNearPocketAssist(pot){
 const b=layout[pot?.id],p=pocketDefs.find(p=>p.id===pot?.pocket);
 return !!b&&!!p&&Math.hypot((b[0]-field.x)/S-p.x,(b[1]-field.y)/S-p.y)<=POCKET_ASSIST_NEAR_DISTANCE;
}
function drawForecastJaw(pot){
 const j=pot.jawContact,id=pot.pocket,n=jawForecasts.get(id);
 if(!j||!n)return;
 const [x,y]=coords({x:j.point[0],y:j.point[1]}),[a,b]=j.normal,L=.011*S;
 for(const el of [n.halo,n.edge])for(const [k,v] of Object.entries({x1:x+b*L,y1:y-a*L,x2:x-b*L,y2:y+a*L}))el.setAttribute(k,v);
 n.dot.setAttribute('cx',x);n.dot.setAttribute('cy',y);
 n.g.dataset.jawSide=j.side;
 n.g.dataset.jawRelation=j.relation??'';
 n.g.removeAttribute('display');
}
const dropVisuals=new Map();for(const k of keys){const g=get(k);const badge=g.querySelector('[data-ball-number]');badge.dataset.peekBallNumber='';badge.setAttribute('y',-ballRadius-4);badge.textContent=k==='cue'?'Б':String(keys.indexOf(k));const surface=document.createElementNS(ns,'g');surface.setAttribute('data-surface',k);surface.setAttribute('pointer-events','none');g.append(surface);const shade=document.createElementNS(ns,'circle');shade.setAttribute('r',ballRadius);shade.setAttribute('data-ball-pocket-shade','');shade.setAttribute('fill','#101814');shade.setAttribute('opacity','0');shade.setAttribute('pointer-events','none');g.append(shade);dropVisuals.set(k,{shade,shadow:g.querySelector('ellipse')});}for(let i=0;i<Math.ceil(MAX_POWER/.5);i++){const cell=document.createElement('span');cell.className='powerCell';$('labPowerTrack').append(cell);}
const paintShotPower=mountShotPowerPalette({fill:$('labPullFill'),track:$('labPowerTrack'),strike:$('labStrike'),max:MAX_POWER});
for(const node of [svg,$('labShelf'),$('labCutGraphic')]){node.addEventListener('selectstart',e=>e.preventDefault());node.addEventListener('dragstart',e=>e.preventDefault());node.addEventListener('contextmenu',e=>e.preventDefault());}
const pocketRenderSignatures=new WeakMap();
function renderPocketProfile(board,params,prefix){
 if(!board.firstElementChild)return;
 const signature=[params.pocketProfile,params.corner,params.middle,params.jawDepth,params.jawFlare,params.jawRound].join('/');
 if(pocketRenderSignatures.get(board)===signature)return;
 pocketRenderSignatures.set(board,signature);
 updateTablePocketGeometry(board,params,prefix);
 if(board===svg)pocketGeometry(params).forEach((p,i)=>Object.assign(pocketDefs[i],p));
}
pocketProfileSelect.onchange=()=>{
 if(world||strokeRun||spaceCharge||replaying||seriesOriginal||demoRunning||mode==='reference'){pocketProfileSelect.value=pocketProfile;return;}
 const next=normalizePocketProfile(pocketProfileSelect.value);
 if(next===pocketProfile)return;
 cancelCalculation();clearPocketClick();pocketMode=false;goalPocket=goalTarget=null;lastResult=null;hideReview(true);
 pocketProfile=next;try{localStorage.setItem(POCKET_PROFILE_STORAGE,pocketProfile);}catch(_){}
 showPocketThroatWidth(next);resetPrediction();draw();const p=getPocketProfile(next);
 $('labStatus').textContent='Лузы · '+p.label+' · угол '+p.cornerMm+' мм, середина '+p.middleMm+' мм.';
};
pocketInteriorToggle.onchange=()=>{
 if(!pocketInteriorAvailable()||world?.running||strokeRun||spaceCharge||replaying||seriesOriginal||demoRunning){pocketInteriorToggle.checked=pocketInteriorEnabled;return;}
 pocketInteriorEnabled=pocketInteriorToggle.checked;
 try{localStorage.setItem(pocketInteriorSetting,pocketInteriorEnabled?'on':'off');}catch(_){}
 cancelCalculation();clearPocketClick();hideReview(true);clearRetryCut();resetPrediction();draw();
 $('labStatus').textContent=pocketInteriorEnabled?'Тренировка · включена опытная физика внутри лузы.':'Тренировка · стандартная физика луз.';
};
const validTableModel=value=>[liverpoolModel,matchTvModel,startTableModel,legendCoronaModel].includes(value)?value:'standard';
let tableModel='standard';
try{tableModel=validTableModel(localStorage.getItem('onbill-table-model'));}catch(_){}
const tableModelSelect=$('labTableModel');
const floorCover=$('labFloorCover'),floorKey='onbill-floor-cover-v1';
const floorChoices=new Set([...floorCover.options].map(option=>option.value));
function applyFloorCover(value){
 const floor=floorChoices.has(value)?value:'auto';
 floorCover.value=floor;
 $('labPanel').dataset.floorCover=floor;
 return floor;
}
try{applyFloorCover(localStorage.getItem(floorKey));}catch(_){applyFloorCover('auto');}
floorCover.onchange=()=>{
 const floor=applyFloorCover(floorCover.value);
 try{localStorage.setItem(floorKey,floor);}catch(_){}
 sidebar?.sync();
};
function applyModel(){
 const alternate=tableModel===liverpoolModel;
 tableModelSelect.value=tableModel;
 $('labLiverpoolClothRow').hidden=!alternate;
 setTableModel(svg,tableModel);
 for(const lens of [contactLens,pocketLens])setTableModel(lens.svg,tableModel);
 $('labClassicFinishes').hidden=tableModel!=='standard'&&tableModel!==startTableModel;
 $('labRailFinishRow').hidden=$('labClassicFinishes').hidden;
 $('labLegendCoronaInfo').hidden=tableModel!==legendCoronaModel;
 $('labMatchTvInfo').hidden=tableModel!==matchTvModel;
 $('labLiverpoolInfo').hidden=!alternate;
 applyCloth();
 try{localStorage.setItem('onbill-table-model',tableModel);}catch(_){}
}
tableModelSelect.onchange=()=>{
 tableModel=validTableModel(tableModelSelect.value);
 applyModel();
};
const clothThemes={"green":["#149b70","#0b8059","#075d43","#0d8863"],"forest":["#39805b","#20543c","#193f2d","#326a4b"],"emerald":["#319c83","#18745f","#125343","#27856d"],"lightblue":["#78c7df","#398eaf","#377c99","#65b5cf"],"blue":["#379dc4","#18688e","#124c6e","#257eaa"],"deepblue":["#3e72a4","#214d79","#193955","#325f89"],"gray":["#59626a","#363e45","#282f35","#48525a"]};const warmFelt=['#b29869','#95794c','#8a704a','#694f32'];
// Keep the warm fabric option common to both models while retaining the last classic colour.
const wearChoices=['auto','clean','worn','burned'],wearSelect=$('labClothWearLevel');
let cloth='green',worn=true,wearMode='auto',warmCloth=false,customCloth=null,syncClothSidebar=()=>{};
const actualWear=()=>wearMode==='auto'?(tableModel===startTableModel?'burned':worn?'worn':'clean'):wearMode;
function setClothWear(value){wearMode=wearChoices.includes(value)?value:'auto';applyCloth();}
wearSelect.onchange=()=>setClothWear(wearSelect.value);
try{
 const saved=JSON.parse(localStorage.getItem('pantheon-cloth-v1')||'null');
 if(saved){
  cloth=Object.hasOwn(clothThemes,saved.cloth)?saved.cloth:saved.cloth==='black'?'gray':'green';
  worn=!!saved.worn;wearMode=wearChoices.includes(saved.wearMode)?saved.wearMode:'auto';warmCloth=saved.warm===true;customCloth=parseFeltHex(saved.custom);
 }
}catch(_){}
let matchTvCustom=null;
try{matchTvCustom=parseFeltHex(localStorage.getItem('onbill-match-tv-felt'));}catch(_){}
let legendCoronaCustom=null;
try{legendCoronaCustom=parseFeltHex(localStorage.getItem('onbill-legend-corona-felt'));}catch(_){}
const activeCustomFelt=()=>tableModel===legendCoronaModel?legendCoronaCustom:tableModel===matchTvModel?matchTvCustom:customCloth;
function setActiveCustomFelt(hex){
 if(tableModel===legendCoronaModel){
  legendCoronaCustom=hex;
  try{if(hex)localStorage.setItem('onbill-legend-corona-felt',hex);else localStorage.removeItem('onbill-legend-corona-felt');}catch(_){}
  return;
 }
 if(tableModel!==matchTvModel){customCloth=hex;return;}
 matchTvCustom=hex;
 try{if(hex)localStorage.setItem('onbill-match-tv-felt',hex);else localStorage.removeItem('onbill-match-tv-felt');}catch(_){}
}
function applyClothSurface(target,prefix){
 const [light,shade,railLight,railShade]=warmCloth?warmFelt:clothThemes[cloth];
 const matchPalette=feltPalettes(matchTvCustom),legendPalette=feltPalettes(legendCoronaCustom);
 const palettes={...(feltPalettes(customCloth)??{
  cloth:[light,shade],rubber:[railLight,railShade],
  'liverpool-felt':warmCloth?['#a88b5d','#94784c','#80643c']:['#1b896e',liverpoolCloth,'#106452'],
  'liverpool-cushion':warmCloth?['#644c31','#927346','#8a6a40','#6c5233','#59432d']:['#164739','#236650','#225e4b','#124337','#10372c']
 }), 'match-tv-felt':matchPalette?.['liverpool-felt']??matchTvFelt,
  'match-tv-cushion':matchPalette?.['liverpool-cushion']??matchTvCushion,
  'legend-corona-felt':legendPalette?.['liverpool-felt']??legendCoronaFelt,
  'legend-corona-cushion':legendPalette?.['liverpool-cushion']??legendCoronaCushion,
  'start-felt':customCloth?feltPalettes(customCloth)['liverpool-felt']:warmCloth?['#a88b5d','#94784c','#80643c']:cloth!=='green'?[light,shade,railShade]:startFelt,
  'start-cushion':customCloth?feltPalettes(customCloth)['liverpool-cushion']:warmCloth?[railShade,railLight,shade,railShade,railShade]:startCushion};
 for(const [id,colors] of Object.entries(palettes)){
  target.querySelector('#'+prefix+id)?.querySelectorAll('stop').forEach((stop,i)=>stop.setAttribute('stop-color',colors[i]));
 }
 const level=actualWear();applyFeltWear(target,prefix,level);

 const custom=activeCustomFelt();
 target.dataset.clothTheme=custom?'custom':tableModel===legendCoronaModel?'green':tableModel===matchTvModel?'broadcast':warmCloth?'mustard':tableModel===liverpoolModel?'green':cloth;
 if(custom)target.dataset.customFelt=custom;else delete target.dataset.customFelt;
 setPocketLabels(target,pocketLabelMode);
}
const defaultClothHex=()=>tableModel===legendCoronaModel?legendCoronaFelt[1]:tableModel===matchTvModel?matchTvFelt[1]:tableModel===startTableModel&&!warmCloth&&cloth==='green'?startFelt[1]:warmCloth?warmFelt[1]:tableModel===liverpoolModel?liverpoolCloth:clothThemes[cloth][1];
const feltSliders=['labFeltHue','labFeltSaturation','labFeltLightness'].map($);
function applyCloth({preserveHex=false,preserveSliders=false}={}){
 replayPaintRevision++;
 applyClothSurface(svg,'lab-');for(const lens of [contactLens,pocketLens])applyClothSurface(lens.svg,lens.prefix);
 const current=activeCustomFelt()??defaultClothHex();
 $('labClothSwatch').style.background=activeCustomFelt()??(tableModel===legendCoronaModel?legendCoronaFelt[1]:tableModel===matchTvModel?matchTvFelt[1]:warmCloth?warmFelt[1]:tableModel===liverpoolModel?liverpoolCloth:clothThemes[cloth][3]);
 $('labFeltPicker').value=current;
 if(!preserveSliders){const hsl=feltHsl(current);feltSliders.forEach((input,i)=>input.value=hsl[i]);}
 const [h,s,l]=feltSliders.map(input=>input.valueAsNumber);
 const ranges=['linear-gradient(to right,red,yellow,lime,cyan,blue,magenta,red)',`linear-gradient(to right,hsl(${h} 0% ${l}%),hsl(${h} 100% ${l}%))`,`linear-gradient(to right,#000,hsl(${h} ${s}% 50%),#fff)`];
 feltSliders.forEach((input,i)=>input.style.setProperty('--felt-track',ranges[i]));
 if(!preserveHex){$('labFeltHex').value=current;$('labFeltHex').removeAttribute('aria-invalid');}
 $('labLiverpoolCloth').value=customCloth?'custom':warmCloth?'mustard':'tournament';
 $('labClothPreset').value=tableModel===legendCoronaModel?(legendCoronaCustom?'custom':'green'):customCloth?'custom':warmCloth?'mustard':cloth;
 wearSelect.value=wearMode;
 const wear=actualWear(),wearPreview=$('labClothWearHelp'),copy=feltWearStyle(wear).label;
 wearPreview.dataset.wear=wear;wearPreview.style.setProperty('--felt-sample',current);
 if(wearPreview.lastElementChild.textContent!==copy)wearPreview.lastElementChild.textContent=copy;
 try{localStorage.setItem('pantheon-cloth-v1',JSON.stringify({cloth,worn,wearMode,warm:warmCloth,custom:customCloth}));}catch(_){}
 syncClothSidebar();
}
function setCustomFelt(value,preserveHex=false){
 const chosen=parseFeltHex(value);
 if(!chosen)return false;
 setActiveCustomFelt(chosen);applyCloth({preserveHex});return true;
}
for(const slider of feltSliders)slider.addEventListener('input',()=>{
 setActiveCustomFelt(feltHexFromHsl(...feltSliders.map(input=>input.valueAsNumber)));
 applyCloth({preserveSliders:true});
});
const feltPicker=$('labFeltPicker'),feltHex=$('labFeltHex');
feltPicker.addEventListener('input',()=>setCustomFelt(feltPicker.value));
feltPicker.addEventListener('change',()=>{if(feltPicker.value!==activeCustomFelt())setCustomFelt(feltPicker.value);});
feltHex.addEventListener('input',()=>{
 // Six digits update as the user types. Shorthand is accepted when committed.
 if(/^#?[0-9a-f]{6}$/i.test(feltHex.value.trim())&&setCustomFelt(feltHex.value,true))feltHex.removeAttribute('aria-invalid');
});
function commitFeltHex(){
 if(!setCustomFelt(feltHex.value))feltHex.setAttribute('aria-invalid','true');
}
feltHex.addEventListener('change',commitFeltHex);
feltHex.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();e.stopPropagation();commitFeltHex();}});
$('labFeltReset').onclick=()=>{setActiveCustomFelt(null);applyCloth();};
pocketLabelInput.onchange=()=>{
 pocketLabelMode=validPocketLabelMode(pocketLabelInput.value);
 try{localStorage.setItem(labelModeKey,pocketLabelMode);}catch(_){}
 for(const board of [svg,contactLens.svg,pocketLens.svg])setPocketLabels(board,pocketLabelMode);
};
for(const id of ['labClothToggle','labThemeFull','labThemeCompact'])$(id).onclick=()=>togglePopup('labClothMenu');$('labClothClose').onclick=()=>closePopup('labClothMenu');
$('labClothPreset').onchange=()=>{
 const preset=$('labClothPreset').value;
 if(preset!=='mustard'&&!Object.hasOwn(clothThemes,preset))return;
 if(tableModel===legendCoronaModel){setActiveCustomFelt(preset==='green'?null:preset==='mustard'?warmFelt[1]:clothThemes[preset][1]);applyCloth();return;}
 customCloth=null;warmCloth=preset==='mustard';if(!warmCloth)cloth=preset;applyCloth();
};
$('labLiverpoolCloth').onchange=()=>{
 if($('labLiverpoolCloth').value==='custom')return;
 customCloth=null;warmCloth=$('labLiverpoolCloth').value==='mustard';applyCloth();
};
applyModel();
const railThemes={walnut:['#42251a','#8e5637','#a36d47','#6b3926','#75452f','#3b2018','#251510'],oak:['#674425','#ba8d55','#d7af72','#9d713e','#b68b53','#664222','#432b19'],mahogany:['#391a1c','#8b4036','#a95546','#642920','#79362e','#3d1c1c','#281316'],graphite:['#30353a','#777f86','#a0a8ae','#50585e','#686f75','#30363c','#21262b'],carbon:['#161b20','#393f45','#575d63','#252a30','#30363c','#181c21','#101317']};
let railTheme='walnut';try{const v=localStorage.getItem('pantheon-rail-theme-v1');if(Object.hasOwn(railThemes,v))railTheme=v;}catch(_){}
const furniture=svg.querySelector('[data-rail-furniture]'),grainNodes=[...furniture.querySelectorAll('[fill="url(#lab-woodGrain)"],[fill="url(#lab-woodGrainSide)"]')],grainFills=grainNodes.map(n=>n.getAttribute('fill'));
function applyRail(){replayPaintRevision++;const colors=railThemes[railTheme],wood=['walnut','oak','mahogany'].includes(railTheme);get('tournamentWood').querySelectorAll('stop').forEach((n,i)=>n.setAttribute('stop-color',colors[i]));get('woodSide').querySelectorAll('stop').forEach((n,i)=>n.setAttribute('stop-color',colors[[0,1,2,4,6][i]]));grainNodes.forEach((n,i)=>{n.setAttribute('fill',railTheme==='carbon'?'url(#lab-carbonWeave)':grainFills[i]);n.style.display=wood||railTheme==='carbon'?'':'none';});const edge=furniture.querySelectorAll('rect[stroke]');if(edge[0]){edge[0].setAttribute('fill',colors[0]);edge[0].setAttribute('stroke',colors[6]);}for(const n of furniture.querySelectorAll('[stroke="#edba88"],[stroke="#dec19b"]'))n.setAttribute('stroke',wood?'#dec19b':'#b8c2ca');$('labRailFinish').value=railTheme;try{localStorage.setItem('pantheon-rail-theme-v1',railTheme);}catch(_){}syncClothSidebar();}
$('labRailFinish').onchange=()=>{const value=$('labRailFinish').value;if(Object.hasOwn(railThemes,value)){railTheme=value;applyRail();}};applyRail();
let cueSkin='vienna';try{const saved=localStorage.getItem('pantheon-cue-skin-v1');if(Object.hasOwn(CUE_SKINS,saved))cueSkin=saved;}catch(_){}function applyCueSkin(){const markup=cueSkinMarkup(cueSkin);get('cueWood').innerHTML=markup;get('cueWood').setAttribute('transform','scale('+(cueSpec().lengthMm/CUE_DEFAULT.lengthMm)+' 1)');$('labMouseStroke').querySelector('[data-cue-motion]').innerHTML='<g transform="rotate(-90) scale(.36)">'+markup+'</g>';for(const b of document.querySelectorAll('[data-cue-skin]'))b.setAttribute('aria-pressed',String(b.dataset.cueSkin===cueSkin));try{localStorage.setItem('pantheon-cue-skin-v1',cueSkin);}catch(_){}}for(const b of document.querySelectorAll('[data-cue-skin]')){b.querySelector('svg').innerHTML='<g transform="translate(128 9) scale(.08)">'+cueSkinMarkup(b.dataset.cueSkin)+'</g>';b.onclick=()=>{cueSkin=b.dataset.cueSkin;applyCueSkin();};}applyCueSkin();
const tableCueSetting=$('labCueOnCloth'),liftCueButton=$('labLiftCue');
const tableCueVisual=mountTableCueVisual(svg,get('cue'),coords,S);
let parkedTableCue=null,cueLiftTap=false,parkedCueFrame=0,pendingCueTransfer=null,cueTransfer=null,cueTransferFrame=0;
function clearCueTransfer(){cancelAnimationFrame(cueTransferFrame);cueTransferFrame=0;cueTransfer=null;pendingCueTransfer=null;}
function beginCueTransfer(from,continuous=false){
 if(!from||sessionType==='sandbox'||matchMedia('(prefers-reduced-motion: reduce)').matches||!layout[$('labStriker').value])return;
 cancelAnimationFrame(cueTransferFrame);
 const started=performance.now();cueTransfer={from,started,continuous};
 const advance=now=>{
  if(!cueTransfer||cueTransfer.started!==started)return;
  if(now-started>=TABLE_CUE_TRANSFER_SECONDS*1000){clearCueTransfer();draw();return;}
  paintLeftCue();cueTransferFrame=requestAnimationFrame(advance);
 };
 cueTransferFrame=requestAnimationFrame(advance);
}
try{tableCueSetting.checked=localStorage.getItem('onbill-table-cue-mode-v1')!=='off';}catch(_){}
tableCueSetting.onchange=()=>{
 try{localStorage.setItem('onbill-table-cue-mode-v1',tableCueSetting.checked?'on':'off');}catch(_){}
 if(!tableCueSetting.checked&&canLiftTableCue())liftLeftCue();
};
function canLiftTableCue(){
 const current=world??parkedTableCue;
 return !$('labPanel').hidden&&!replaying&&!fastForward&&current?.tableCue&&!Number.isFinite(current.tableCue.removedAt);
}
function clearParkedTableCue(){
 cancelAnimationFrame(parkedCueFrame);parkedCueFrame=0;parkedTableCue=null;cueLiftTap=false;
}
function liftLeftCue(){
 if(!canLiftTableCue())return false;
 const current=world??parkedTableCue,at=current.time,from={tip:current.tableCue.tip.slice(),rear:current.tableCue.rear.slice()};
 removeTableCue(current,at);
 if(lastShot?.execution?.tableCue){lastShot.execution.tableCue.removedAt=at;favorites?.cueLifted(lastShot.historyId,at);}
 $('labStatus').textContent='Кий поднят.';
 if(world)pendingCueTransfer=from;
 if(!world){
  const c=current,start=performance.now(),advance=now=>{
   if(parkedTableCue!==c)return;
   c.time=at+(now-start)/1000;
   if(c.time-at>=TABLE_CUE_LIFT_SECONDS){clearParkedTableCue();beginCueTransfer(from,true);draw();return;}
   draw(true);parkedCueFrame=requestAnimationFrame(advance);
  };
  parkedCueFrame=requestAnimationFrame(advance);
 }
 draw();return true;
}
liftCueButton.onclick=()=>{if(liftLeftCue())svg.focus({preventScroll:true});};
function installLiveTableCue(current,exec,shot,struck,cueSpeed,manual){
 if(!tableCueSetting.checked||!['training','game'].includes(sessionType)||demoRunning||seriesOriginal||mode==='reference'||exec.matchBreak)return;
 const time=FOLLOW_MS/1000,measured=manual?mouseStroke.pose(time)?.follow:null;
 const advance=Number.isFinite(measured)&&measured>.01?measured:followThrough(cueSpeed,time,exec.power);
 const side=accessibleTip(struck,exec.angle,exec.side,exec.vertical,current.c).side,spec=cueSpec();
 const plan=cueAfterStroke([struck.x,struck.y],exec.angle,current.c.radius,side,advance,spec.lengthMm/1000,time,shot.striker,spec.tipDiameterMm/2000);
 if(setTableCue(current,plan))exec.tableCue=plan;
}
function paintLeftCue(){
 const current=world??parkedTableCue,parent=tableCueSetting.closest('label'),help=$('labCueOnClothHelp');
 if(parent)parent.hidden=sessionType==='sandbox';
 if(help)help.hidden=sessionType==='sandbox';
 tableCueSetting.disabled=!!world||!!parkedTableCue;
 liftCueButton.hidden=!canLiftTableCue();
 const remind=!world&&!!parkedTableCue&&canLiftTableCue();
 if(cueLiftNotice.hidden===remind){cueLiftNotice.hidden=!remind;if(remind)queueCueReminder();}
 let parkedHand=false;
 if(current?.tableCue&&current.time>=Math.min(current.tableCue.activeAt,current.tableCue.removedAt)){
  paintCueHands(null,0,ballRadius,0,0,false);get('stick').style.display='none';
  const shot=current.bridgeShot??replayView?.snap??lastShot;
  const start=shot?.layout?.[shot.striker],hit=shot?.execution;
  if(tableCueActive(current)&&start&&hit&&!shot.restEnabled&&shot.presentation?.railBridgeKind!=='upper'){
   const ball=current.balls.find(b=>b.id===shot.striker),r=ball?.radius??current.c.radius;
   const point={x:(start[0]-field.x)/S,y:(start[1]-field.y)/S,radius:r};
   const tip=accessibleTip(point,hit.angle,hit.side,hit.vertical,current.c);
   const bridge=shot.presentation?.bridgeMM??mouseStroke.manualBridgeMM();
   const rail=['open','closed'].includes(shot.presentation?.railBridgeKind)||
    bridgeAtRail(start,hit.angle,tip.side,{...current.c,radius:r},bridge);
   if(!rail){
    cueHands.setRailBridge(null);cueHands.setClosed(!!shot.presentation?.closedBridge);cueHands.setBridgeMM(bridge);
    cueHands.paint(start,hit.angle,r*S,tip.side,0,true,true,0,0,false);
    parkedHand=true;
   }
  }
 }
 cueHands.bridge.toggleAttribute('data-parked-bridge',parkedHand);
 if(cueTransfer&&!world){
  const start=layout[$('labStriker').value];
  if(start){
   const h=heading,chosen=accessibleTip({x:(start[0]-field.x)/S,y:(start[1]-field.y)/S},h,side,vertical,config());
   const xy=cuePose(start,h,ballRadius,chosen.side),tip=[(xy[0]-field.x)/S,(xy[1]-field.y)/S],length=cueSpec().lengthMm/1000;
   const rear=[tip[0]-Math.cos(h)*length,tip[1]-Math.sin(h)*length];
   paintCueHands(null,0,ballRadius,0,0,false);get('stick').style.display='none';
   tableCueVisual.paintTransfer(cueTransfer.from,{tip,rear},(performance.now()-cueTransfer.started)/1000,cueSkin,cueTransfer.continuous);
   return;
  }
 }
 tableCueVisual.paint(current,cueSkin,!world&&!!parkedTableCue);
}
function showCueEquipment(){
 $('labCueEquipment').value=cueEquipment;$('labCueMass').value=Math.round(cueMass*1000);
 const cue=cueSpec();
 $('labCueSpecs').textContent=(cue.lengthMm/10)+' см · '+Math.round(cueMass*1000)+' г · наклейка '+String(cue.tipDiameterMm).replace('.',',')+' мм · турняк '+String(cue.buttDiameterMm).replace('.',',')+' мм'+(cue.balanceMm?' · баланс '+cue.balanceMm/10+' см':'')+'. Влияние массы: расчёт при одинаковой скорости кия.';
}
function changeCueEquipment(resetMass=false){
 if(world?.running||strokeRun||spaceCharge||replaying){showCueEquipment();return;}
 if(resetMass)cueEquipment=$('labCueEquipment').value==='terzyan'?'terzyan':'standard';
 const input=$('labCueMass');
 cueMass=normalizeCueMass(resetMass?cueSpec().massKg:input.value.trim()?Number(input.value)/1000:cueSpec().massKg);
 try{localStorage.setItem('onbill-cue-equipment-v1',JSON.stringify({profile:cueEquipment,massKg:cueMass}));}catch(_){}
 showCueEquipment();applyCueSkin();resetPrediction();draw();
}
$('labCueEquipment').onchange=()=>changeCueEquipment(true);$('labCueMass').onchange=()=>changeCueEquipment();
showCueEquipment();
let fontPercent=110;try{const raw=localStorage.getItem('pantheon-font-v1');if(raw!==null)fontPercent=clamp(Number(raw)||110,90,140);}catch(_){}
function applyFont(){document.documentElement.style.setProperty('--ui-scale',fontPercent/100);$('labFontSize').value=fontPercent;$('labFontValue').textContent=fontPercent+'%';try{localStorage.setItem('pantheon-font-v1',String(fontPercent));}catch(_){}requestAnimationFrame(()=>positionCut(aimGeometry()));}
$('labFontSize').oninput=()=>{fontPercent=Number($('labFontSize').value);applyFont();};$('labFontReset').onclick=()=>{fontPercent=110;applyFont();};applyFont();
const spinEffect=mountSpinEffect(svg,keys,b=>renderBallPoint(b)??coords(b),S),spinToggle=$('labSpinEffect');
try{spinToggle.checked=localStorage.getItem('onbill-spin-effect-v1')!=='off';}catch(_){}
spinToggle.onchange=()=>{try{localStorage.setItem('onbill-spin-effect-v1',spinToggle.checked?'on':'off');}catch(_){}draw();};
const trainingRailReview=mountTrainingRailReview(svg,([x,y])=>coords({x,y}));
const annotationLayer=document.createElementNS(ns,'g');annotationLayer.setAttribute('data-trainer-annotations','');svg.insertBefore(annotationLayer,layer);const motionTrail=mountMotionTrail(svg,layer,keys,ballRadius,coords);const trailToggle=$('labMotionTrail');try{trailToggle.checked=localStorage.getItem('pantheon-motion-trail-v1')!=='off';}catch(_){}trailToggle.onchange=()=>{try{localStorage.setItem('pantheon-motion-trail-v1',trailToggle.checked?'on':'off');}catch(_){}if(!trailToggle.checked)motionTrail.clear();draw();};const trainingLayer=document.createElementNS(ns,'g');trainingLayer.setAttribute('pointer-events','none');svg.insertBefore(trainingLayer,annotationLayer);let trainingRenderKey='';function renderTrainingMarks(){const enabled=$('labTrainingMarks').checked,valid=enabled?trainingMarks:[],key=JSON.stringify(valid);if(key===trainingRenderKey)return;trainingRenderKey=key;trainingLayer.replaceChildren();for(let i=0;i<valid.length;i++){const opacity=.45+.20*(i+1)/valid.length;for(const p of valid[i]){const [x,y]=p.point;if(x<field.x||x>field.x+field.w||y<field.y||y>field.y+field.h)continue;const n=document.createElementNS(ns,'circle');for(const [k,v] of Object.entries({cx:x,cy:y,r:1.65,fill:'#fff','fill-opacity':opacity,stroke:'#dce8e3','stroke-width':.35}))n.setAttribute(k,v);trainingLayer.append(n);}}}
$('labTrainingMarks').onchange=()=>{try{localStorage.setItem('pantheon-training-marks-v1',$('labTrainingMarks').checked?'on':'off');}catch(_){}draw();};try{$('labTrainingMarks').checked=localStorage.getItem('pantheon-training-marks-v1')!=='off';}catch(_){}const annotationHandles=document.createElementNS(ns,'g');svg.append(annotationHandles);
function validMarks(v){return Array.isArray(v)?v.filter(m=>m&&['arrow','zone'].includes(m.kind)&&['white','yellow'].includes(m.color)&&[m.a,m.b].every(p=>Array.isArray(p)&&p.length===2&&p.every(Number.isFinite)&&p[0]>=field.x&&p[0]<=field.x+field.w&&p[1]>=field.y&&p[1]<=field.y+field.h)).slice(0,100):[];}
const workspaceMarks=v=>validMarks(v).filter(mark=>mark.origin!=='exercise');
let quickZoneMode=false;
const autoRest=document.createElementNS(ns,'g');autoRest.dataset.aimOverlay='';autoRest.setAttribute('pointer-events','none');autoRest.style.display='none';get('stick').before(autoRest);
function drawManualRest(p,angle,visible,renderRest=restEnabled){const g=p&&visible&&renderRest?restGeometry({x:(p[0]-field.x)/S,y:(p[1]-field.y)/S},angle):null;autoRest.style.display=g?'':'none';$('labRestState').textContent=restEnabled?'Машинка · включена':'Машинка';$('labMarkRest').setAttribute('aria-pressed',String(restEnabled));$('labMarkRest').disabled=!!world||!p;if(!g)return;autoRest.setAttribute('transform','translate('+(field.x+g.head[0]*S)+' '+(field.y+g.head[1]*S)+') rotate('+(angle*180/Math.PI)+')');const L=g.length*S;autoRest.replaceChildren(markEl('path',{d:'M'+(-L)+' 8L0 0',stroke:'#182019','stroke-opacity':.3,'stroke-width':5,'stroke-linecap':'round',transform:'translate(1 2)'}),markEl('path',{d:'M'+(-L)+' 8L0 0',stroke:'#68452a','stroke-width':3.7,'stroke-linecap':'round'}),markEl('path',{d:'M'+(-L)+' 8L0 0',stroke:'#d3aa70','stroke-width':2,'stroke-linecap':'round'}),markEl('path',{d:'M-5 -7L5 7 M-5 7L5 -7',stroke:'#59452c','stroke-width':4,'stroke-linecap':'round'}),markEl('path',{d:'M-5 -7L5 7 M-5 7L5 -7',stroke:'#cbb47b','stroke-width':2.4,'stroke-linecap':'round'}));}
$('labMarkRest').onclick=()=>{if(world||spaceCharge)return;restEnabled=!restEnabled;draw();};
function markEl(tag,attrs){const n=document.createElementNS(ns,tag);for(const [k,v] of Object.entries(attrs))n.setAttribute(k,v);return n;}
function markPoint(e){const p=point(e);return [clamp(p.x,field.x,field.x+field.w),clamp(p.y,field.y,field.y+field.h)];}
function markRect(m){return {x:Math.min(m.a[0],m.b[0]),y:Math.min(m.a[1],m.b[1]),w:Math.abs(m.a[0]-m.b[0]),h:Math.abs(m.a[1]-m.b[1])};}
function markCorners(m){if(m.kind!=='zone')return [m.a,m.b];const {x,y,w,h}=markRect(m);return [[x,y],[x+w,y],[x+w,y+h],[x,y+h]];}
let marksRenderKey='';function renderMarks(){const key=JSON.stringify([marks,markMode,markSelected,markStart,restEnabled,quickZoneMode,!!world,!!spaceCharge]);if(key===marksRenderKey)return;marksRenderKey=key;annotationLayer.replaceChildren();annotationHandles.replaceChildren();const active=markMode==='select';for(const [i,m] of marks.entries()){const col=m.color==='white'?'#ffffff':'#ffdd5e';if(m.kind==='zone'){const {x,y,w,h}=markRect(m);annotationLayer.append(markEl('rect',{x,y,width:w,height:h,fill:col,'fill-opacity':.22,stroke:col,'stroke-width':1.4,'stroke-dasharray':'5 3','pointer-events':'none'}));if(active){
 annotationHandles.append(markEl('rect',{x,y,width:w,height:h,fill:'transparent',stroke:i===markSelected?col:'transparent','stroke-width':2,'data-mark':i,'pointer-events':'all'}));
 if(i===markSelected&&quickZoneMode){
  const button=markEl('g',{transform:'translate('+clamp(x+w-9,field.x+10,field.x+field.w-10)+' '+clamp(y+9,field.y+10,field.y+field.h-10)+')',
   'data-dismiss-mark':i,role:'button',tabindex:'0','aria-label':'Удалить зону',cursor:'pointer'});
  button.append(markEl('circle',{r:9,fill:'#24323a',stroke:'#ffdf77','stroke-width':1.2}),markEl('path',{d:'M-3.5 -3.5L3.5 3.5M3.5 -3.5L-3.5 3.5',stroke:'#fff8e6','stroke-width':1.5,'pointer-events':'none'}));
  annotationHandles.append(button);
 }
}else if(!markMode&&!world&&!spaceCharge){
 const hit=markEl('rect',{x,y,width:w,height:h,fill:'none',stroke:'transparent','stroke-width':13,
  'data-quick-zone':i,'data-mark':i,'pointer-events':'stroke',cursor:'pointer'});
 const hint=markEl('title',{});hint.textContent='Выделить зону разметки';hit.append(hint);annotationLayer.append(hit);
} }else if(m.kind==='rest'){const [x1,y1]=m.a,[x2,y2]=m.b,ang=Math.atan2(y2-y1,x2-x1)*180/Math.PI,g=markEl('g',{transform:'translate('+x2+' '+y2+') rotate('+ang+')','pointer-events':'none'});annotationLayer.append(markEl('line',{x1:x1+1.6,y1:y1+2,x2:x2+1.6,y2:y2+2,stroke:'#101612','stroke-width':3.7,'stroke-opacity':.26,'stroke-linecap':'round'}),markEl('line',{x1,y1,x2,y2,stroke:'#5b351f','stroke-width':3.3,'stroke-linecap':'round'}),markEl('line',{x1,y1,x2,y2,stroke:'#b78953','stroke-width':2.1,'stroke-linecap':'round'}),markEl('line',{x1,y1,x2,y2,stroke:'#f6d69d','stroke-width':.55,'stroke-linecap':'round'}));g.append(markEl('path',{d:'M-5 -6L5 6 M-5 6L5 -6',stroke:'#674d2c','stroke-width':3.8,'stroke-linecap':'round'}),markEl('path',{d:'M-5 -6L5 6 M-5 6L5 -6',stroke:'#d6bb79','stroke-width':2.2,'stroke-linecap':'round'}),markEl('circle',{r:1.9,fill:'#f7e0ac',stroke:'#7f5a31','stroke-width':.6}));annotationLayer.append(g);if(active)annotationHandles.append(markEl('line',{x1,y1,x2,y2,stroke:i===markSelected?'#ffe9a050':'transparent','stroke-width':16,'data-mark':i,'pointer-events':'stroke'}),markEl('circle',{cx:x2,cy:y2,r:10,fill:'transparent','data-mark':i,'pointer-events':'all'}));}else{const [x1,y1]=m.a,[x2,y2]=m.b,ang=Math.atan2(y2-y1,x2-x1);annotationLayer.append(markEl('line',{x1,y1,x2,y2,stroke:col,'stroke-width':2,'pointer-events':'none'}),markEl('path',{d:'M'+x2+' '+y2+'L'+(x2-10*Math.cos(ang-.5))+' '+(y2-10*Math.sin(ang-.5))+'M'+x2+' '+y2+'L'+(x2-10*Math.cos(ang+.5))+' '+(y2-10*Math.sin(ang+.5)),stroke:col,fill:'none','stroke-width':2,'pointer-events':'none'}));if(active)annotationHandles.append(markEl('line',{x1,y1,x2,y2,stroke:'transparent','stroke-width':16,'data-mark':i,'pointer-events':'stroke'}));}if(active&&i===markSelected)markCorners(m).forEach(([cx,cy],j)=>annotationHandles.append(markEl('circle',{cx,cy,r:7,fill:'#fff',stroke:'#147dbd','stroke-width':2,'data-mark':i,'data-corner':j})));}if(markStart)annotationHandles.append(markEl('circle',{cx:markStart[0],cy:markStart[1],r:5,fill:'#ffdd5e','pointer-events':'none'}));for(const [id,mode] of [['labMarkArrow','arrow'],['labMarkZone','zone'],['labMarkSelect','select']])$(id).setAttribute('aria-pressed',String(markMode===mode));}
function setMarkMode(m){quickZoneMode=false;clearBallMarquee();clearRuler();markMode=markMode===m?'':m;markStart=null;markDrag=null;if(markMode!=='select')markSelected=-1;selected=null;shelf();draw();$('labStatus').textContent=markMode==='arrow'?'Стрелка: нажмите начало и конец или протяните мышью.':markMode==='zone'?'Зона: протяните прямоугольник или нажмите два угла.':markMode==='rest'?'Машинка: протяните от рукоятки к крестообразной головке.':markMode==='select'?'Выделите объект. Перемещайте, тяните за маркеры или нажмите Delete.':'Свободное прицеливание.';}
for(const [id,m] of [['labMarkArrow','arrow'],['labMarkZone','zone'],['labMarkSelect','select']])$(id).onclick=()=>setMarkMode(m);
function deleteMark(){if(world||spaceCharge||markSelected<0||!marks[markSelected])return false;marks.splice(markSelected,1);markSelected=-1;markDrag=markStart=null;if(quickZoneMode){markMode='';quickZoneMode=false;}draw();saveFree();$('labStatus').textContent='Объект удалён.';return true;}$('labMarkDelete').onclick=deleteMark;
document.addEventListener('keydown',e=>{if($('labPanel').hidden||e.defaultPrevented||!['Delete','Backspace'].includes(e.key)||e.repeat||e.ctrlKey||e.altKey||e.metaKey||e.target?.closest?.('input,textarea,select,[contenteditable]:not([contenteditable=false])'))return;if(deleteMark())e.preventDefault();});
function isPracticeRetry(){return sessionType==='training'||sessionType==='sandbox';}
function repeatLastShot(){
 if(sessionType==='auto'||spaceCharge||strokeRun||replaying&&!isPracticeRetry()||demoRunning||seriesOriginal)return;
 if(!lastShot){$('labStatus').textContent='Сначала выполните удар.';return;}
 const snap=lastShot;if(!snap.cancelled&&snapshotBallSet(snap)!==ballSet){replayShot(snap);return;}replaceShotIndex=shotHistory.findIndex(e=>e.before.historyId===snap.historyId);if(replaceShotIndex<0)replaceShotIndex=snap.cancelled?snap.historyReplace??null:null;if(restore(true)===false)return;svg.focus({preventScroll:true});executeStrike(snap.held??0,true,snap.execution??null);
}
document.addEventListener('keydown',e=>{
 if(e.defaultPrevented||e.repeat||e.isComposing||e.altKey||e.ctrlKey||e.metaKey||e.shiftKey||$('labPanel').hidden||
 document.querySelector('dialog[open],[role="dialog"]:not([hidden])')||
 e.target?.closest?.('input,textarea,select,[contenteditable]:not([contenteditable=false]),[data-lab-music],#labHotkeys,#labExtras,#labThemePicker'))return;
 if(userHotkeys?.matches('labRepeatShot',e)){consume(e);repeatLastShot();}
});
const repeatHint=()=>{const key=userHotkeys?.hint('labRepeatShot')?.split(' / ')[0];return key?' '+key+' — повтор.':'';};

$('labMarkColor').onchange=()=>{if(markSelected>=0&&marks[markSelected]){marks[markSelected].color=$('labMarkColor').value;draw();}};
function consume(e){e.preventDefault();e.stopImmediatePropagation();}
svg.addEventListener('keydown',e=>{
 const button=e.target.closest?.('[data-dismiss-mark]');if(!button||!['Enter',' '].includes(e.key))return;
 consume(e);markSelected=Number(button.dataset.dismissMark);deleteMark();svg.focus({preventScroll:true});
});
svg.addEventListener('pointerdown',e=>{
 const el=e.target.closest?.('[data-dismiss-mark],[data-quick-zone],[data-mark]');
 if(e.button===0&&!world&&!spaceCharge&&el?.hasAttribute('data-dismiss-mark')){
  consume(e);markSelected=Number(el.dataset.dismissMark);deleteMark();svg.focus({preventScroll:true});return;
 }
 if(e.button===0&&!markMode&&!world&&!spaceCharge&&el?.hasAttribute('data-quick-zone')){
  clearBallMarquee();clearRuler();selected=null;markMode='select';quickZoneMode=true;
  $('labStatus').textContent='Зона выделена. Нажмите крестик на ней или Delete, чтобы убрать.';
 }else if(quickZoneMode&&!el&&!world&&!spaceCharge){
  quickZoneMode=false;markMode='';markSelected=-1;draw();return;
 }
 if(!markMode||world?.running||spaceCharge||selected)return;consume(e);svg.focus({preventScroll:true});const p=markPoint(e);if(markMode==='select'){const el=e.target.closest('[data-mark]');markSelected=el?Number(el.dataset.mark):-1;if(markSelected>=0){const m=marks[markSelected];$('labMarkColor').value=m.color;markDrag={id:e.pointerId,p,original:JSON.parse(JSON.stringify(m)),corner:el.hasAttribute('data-corner')?Number(el.dataset.corner):-1};svg.setPointerCapture(e.pointerId);}draw();return;}markDrag={id:e.pointerId,p,creation:true,hadStart:!!markStart};if(!markStart)markStart=p;svg.setPointerCapture(e.pointerId);draw();},true);
svg.addEventListener('pointermove',e=>{if(!markDrag||markDrag.id!==e.pointerId)return;consume(e);const p=markPoint(e),d=markDrag;if(d.creation)return;const m=marks[markSelected];if(!m)return;if(d.corner<0){const a=d.original.a,b=d.original.b,dx=clamp(p[0]-d.p[0],field.x-Math.min(a[0],b[0]),field.x+field.w-Math.max(a[0],b[0])),dy=clamp(p[1]-d.p[1],field.y-Math.min(a[1],b[1]),field.y+field.h-Math.max(a[1],b[1]));m.a=[a[0]+dx,a[1]+dy];m.b=[b[0]+dx,b[1]+dy];}else if(m.kind!=='zone'){m[d.corner===0?'a':'b']=p;}else{const opposite=markCorners(d.original)[(d.corner+2)%4];m.a=opposite;m.b=p;}draw();},true);
svg.addEventListener('pointerup',e=>{if(!markDrag||markDrag.id!==e.pointerId)return;consume(e);const d=markDrag,p=markPoint(e);markDrag=null;if(d.creation&&(d.hadStart||Math.hypot(p[0]-d.p[0],p[1]-d.p[1])>4)){if(marks.length<100&&Math.hypot(p[0]-markStart[0],p[1]-markStart[1])>4){marks.push({kind:markMode,color:$('labMarkColor').value,a:markStart,b:p});markSelected=marks.length-1;markMode='select';}markStart=null;}draw();},true);
svg.addEventListener('pointercancel',e=>{if(markDrag){consume(e);markDrag=null;markStart=null;draw();}},true);
const popupTriggers={labPhoneModes:['labPhoneModesToggle','labQuietModes'],labMixedShelf:['labMixedToggle','labMixedSettings'],labReadyPositions:['labReadyToggle','labReadyAll'],labStrokeDetails:['labStrokeMenuButton'],labClothMenu:['labClothToggle','labSidebarAppearanceMore','labThemeFull','labThemeCompact'],labExtras:['labSettingsToggle','labMenuToggle'],labHotkeys:['labQuickKeys','labSettingsKeys']};
function closePopup(id){$(id).hidden=true;for(const key of popupTriggers[id]??[])$(key).setAttribute('aria-expanded','false');}
function closeSettingsPopups(except=null){for(const id of Object.keys(popupTriggers))if(id!==except)closePopup(id);}
function positionDeskControlPopup(id){
 const root=$('labPanel'),popup=$(id);
 if(popup.hidden||!(root.classList.contains('labLandscape')||
   (root.classList.contains('labOrganizerActive')&&root.classList.contains('labFitDesk'))))return;
 const trigger=$(popupTriggers[id][0]).getBoundingClientRect(),width=popup.offsetWidth,height=popup.offsetHeight;
 const rotated=root.classList.contains('labLandscape')&&getComputedStyle(root).getPropertyValue('--lab-rotated').trim()==='1';
 const [roomX,roomY,left,top,bottom]=rotated?[innerHeight,innerWidth,trigger.top,innerWidth-trigger.right,innerWidth-trigger.left]:
  [innerWidth,innerHeight,trigger.left,trigger.top,trigger.bottom];
 const above=top>=height+10||roomY-bottom<height+10;
 popup.style.setProperty('--lab-popup-left',clamp(left,8,Math.max(8,roomX-width-8))+'px');
 popup.style.setProperty('--lab-popup-top',clamp(above?top-height-6:bottom+6,8,Math.max(8,roomY-height-8))+'px');
}
function updateDeskControlPopups(){for(const id of ['labReadyPositions','labStrokeDetails'])positionDeskControlPopup(id);}
function togglePopup(id){const open=$(id).hidden;closeSettingsPopups();if(open){$('labAnchorClose').click();$('labExercisePicker').hidden=true;compactTools(false);$(id).hidden=false;if(id==='labExtras'&&!matchMedia('(pointer:coarse)').matches)focusSettings($(id));if(id==='labClothMenu')$(id).scrollTop=0;for(const key of popupTriggers[id])$(key).setAttribute('aria-expanded','true');if(id==='labReadyPositions'||id==='labStrokeDetails')positionDeskControlPopup(id);if(id==='labReadyPositions')trainingPairsUI.open();}}
$('labPanel').querySelector('.labGameBottom').addEventListener('scroll',updateDeskControlPopups,{passive:true});
$('labSettingsToggle').onclick=()=>togglePopup('labExtras');$('labExtrasClose').onclick=()=>closePopup('labExtras');
$('labStrokeMenuButton').onclick=()=>togglePopup('labStrokeDetails');
const mixedPanel=$('labMixedShelf'),mixedRows=$('labMixedRows'),mixedStatus=$('labMixedStatus');
let mixedGesture=null,mixedIgnoreClick=null;
const canAddMixed=()=>sessionType==='training'&&!world&&!strokeRun&&!spaceCharge&&!replaying&&!demoRunning&&!seriesOriginal;
function addMixedBall(meta,at=null){
 if(!canAddMixed()){mixedStatus.textContent='Доступно в режиме «Тренировка», между ударами.';return;}
 if(mode==='training-tray'){mixedStatus.textContent='Сначала завершите упражнение «Серия 4×2».';return;}
 const specimen=meta.profile===POOL_TRAINING_BALL?meta.number===0:meta.cue;
 const id=specimen&&!layout.cue?'cue':nextWhiteBall(keys,layout);
 if(!id){mixedStatus.textContent='Все 16 мест заняты. Уберите один шар, чтобы добавить новый.';return;}
 const r=mixedBallRadiusPx(meta,ballRadius),atFree=mixedPosition(field,r,layout,k=>mixedRadius(k),at);
 if(!atFree){mixedStatus.textContent='Нужно свободное место целиком на сукне.';return;}
 if(mode!=='free'){stop();mode='free';source=null;sourceLayout=null;masterColors={};storageReady=true;}
 if(!modify(id,atFree,false,meta))return;
 selected=null;chosenBall=id;
 if(specimen||!$('labStriker').value)selects(id,'');else selects();
 shelf();draw();saveFree();
 mixedStatus.textContent='На столе: '+label(id)+'.';
}
function stampMixedArt(node,id,meta,where='top',nativeRussian=false){
 const item=meta?.[id],key=item?JSON.stringify(item)+(nativeRussian?'/native':''):'';
 if(node.dataset.mixedArt!==key){
  node.dataset.mixedArt=key;
  node.querySelector('[data-mixed-paint]')?.remove();
  if(item)node.dataset.ballEquipment=item.profile;else delete node.dataset.ballEquipment;
  if(item&&(!nativeRussian||item.profile===POOL_TRAINING_BALL)){
   const art=document.createElementNS(ns,'g');
   art.setAttribute('data-mixed-paint','');art.setAttribute('pointer-events','none');
   art.innerHTML=mixedIcon(item,'lab-'+where+'-'+id,ballRadius);
   if(item.profile===POOL_TRAINING_BALL)art.dataset.poolNumber=String(item.number);
   const shade=node.querySelector('[data-ball-pocket-shade]');
   if(shade)shade.before(art);else node.append(art);
  }
 }
}
function paintCueWear(node,visible){
 const old=node.querySelector('[data-cue-wear]');
 if(old){old.style.display=visible?'':'none';return;}
 if(!visible)return;
 const wear=document.createElementNS(ns,'g');wear.dataset.cueWear='';wear.setAttribute('transform','scale('+ballRadius+')');
 wear.innerHTML=wornCueWear();
 node.querySelector('[data-surface]').before(wear);
}
function paintBoardBall(node,id,prefix,meta,q){
 const item=meta?.[id],pool=item?.profile===POOL_TRAINING_BALL;
 const badge=node.querySelector('[data-peek-ball-number]');
 if(badge){
  const n=pool?item.number:id==='cue'||item?.cue?0:keys.indexOf(id);
  const number=n?String(n):'Б';if(badge.textContent!==number)badge.textContent=number;
 }
 stampMixedArt(node,id,meta,prefix,true);
 const identity=item&&!pool?(item.cue?'cue':id):surfaceIdentity(id);
 const color=item&&!pool?(item.cue?displayedBallColor('cue',item.finish):'white'):masterPaint(id);
 const appearance=identity+'/'+color+'/'+pool;
 if(node.dataset.ballAppearance!==appearance){
  node.dataset.ballAppearance=appearance;node.dataset.matchColor=color;node.dataset.surfaceIdentity=identity;
  const face=node.querySelector('circle[stroke]');
  face.setAttribute('fill','url(#'+prefix+color+')');face.setAttribute('stroke',ballEdge[color]);
  face.style.visibility=pool?'hidden':'';
  node.querySelector('[data-burgundy-gloss]').style.display=!pool&&color==='burgundy'?'inline':'none';
  node.querySelector('[data-small-ball-gloss]').style.display=!pool&&color!=='burgundy'&&color!=='wornBurgundy'?'':'none';
  paintCueWear(node,!pool&&color==='wornBurgundy');
  node.querySelector('[data-surface]').style.visibility=pool||(identity==='cue'?!['yellow','burgundy','wornBurgundy'].includes(color):color!=='white')?'hidden':'';
 }
 if(!pool)surface(node,identity,q,color);
}
function mixedIcon(item,uid,r=10){
 if(item.profile===POOL_TRAINING_BALL)return poolBall(item.number,r,uid);
 if(item.cue)return `<g transform="scale(${r/12.5}) translate(-14 -14)">${cueBallPreview(item.finish,uid)}</g>`;
 const face='#fffae6';
 return '<circle r="'+r+'" fill="'+face+'" stroke="#8c7848" stroke-width=".6"/><ellipse cx="'+(-r*.31)+'" cy="'+(-r*.45)+'" rx="'+r*.29+'" ry="'+r*.13+'" fill="#fff" opacity=".8"/>';
}
for(const p of Object.values(MIXED_PROFILES)){
 const row=document.createElement('section'),title=document.createElement('h3'),holders=document.createElement('div');
 title.textContent=p.name+' '+p.diameterMm.toLocaleString('ru-RU')+' мм · '+p.massG+' г';
 holders.className='labMixedRow';row.append(title,holders);mixedRows.append(row);
 const specimens=p.id===POOL_TRAINING_BALL?Array.from({length:16},(_,number)=>({profile:p.id,number})): [...Object.keys(CUE_FINISHES).map(finish=>({profile:p.id,cue:true,finish})),{profile:p.id,cue:false}];
 for(const item of specimens){
  const button=document.createElement('button'),suffix=item.number??(item.cue?(item.finish==='current'?'cue':'cue-'+item.finish):'object');
  if(item.finish)button.dataset.mixedFinish=item.finish;
  button.type='button';button.dataset.mixedProfile=item.profile;button.dataset.mixedBall=suffix;
  const cue=item.cue||item.number===0;
  button.title=p.name+' '+p.diameterMm.toLocaleString('ru-RU')+' мм: '+(cue?(item.finish?cueFinishName(item.finish).toLowerCase()+' биток':'биток'):item.number?'шар №'+item.number:'обычный шар');
  button.setAttribute('aria-label',button.title);
  button.innerHTML='<svg viewBox="-12 -12 24 24" aria-hidden="true">'+mixedIcon(item,'lab-mixed-'+p.id+'-'+suffix)+'</svg>';
  button.onclick=e=>{
   if(e.detail&&mixedIgnoreClick===button)return;
   addMixedBall(item);
  };
  button.addEventListener('pointerdown',e=>{
   mixedIgnoreClick=null;
   if(e.button!==0||!e.isPrimary||!canAddMixed())return;
   mixedGesture={id:e.pointerId,x:e.clientX,y:e.clientY,moved:false};
   button.setPointerCapture?.(e.pointerId);
  });
  button.addEventListener('pointermove',e=>{
   if(mixedGesture?.id!==e.pointerId)return;
   if(!mixedGesture.moved&&Math.hypot(e.clientX-mixedGesture.x,e.clientY-mixedGesture.y)>7){
    mixedGesture.moved=true;
    button.classList.add('is-mixed-dragging');
   }
  });
  button.addEventListener('pointerup',e=>{
   if(mixedGesture?.id!==e.pointerId)return;
   const moved=mixedGesture.moved;mixedGesture=null;button.classList.remove('is-mixed-dragging');
   if(!moved)return;
   mixedIgnoreClick=button;
   const hit=document.elementFromPoint(e.clientX,e.clientY);
   if(hit&&svg.contains(hit)){const p=point(e);addMixedBall(item,{x:p.x,y:p.y});}
   else mixedStatus.textContent='Перетащите шар на сукно, за пределы полки.';
  });
  button.addEventListener('lostpointercapture',e=>{
   if(mixedGesture?.id===e.pointerId)mixedGesture=null;
   button.classList.remove('is-mixed-dragging');
  });
  holders.append(button);
 }
}
for(const id of ['labMixedToggle','labMixedSettings'])$(id).onclick=()=>{
 if(!canAddMixed())return;
 togglePopup('labMixedShelf');mixedStatus.textContent='';
 if(!mixedPanel.hidden&&!matchMedia('(pointer:coarse)').matches)$('labMixedClose').focus({preventScroll:true});
};
$('labMixedClose').onclick=()=>{closePopup('labMixedShelf');svg.focus({preventScroll:true});};
$('labStrokeDetailsClose').onclick=()=>{closePopup('labStrokeDetails');$('labStrokeMenuButton').focus({preventScroll:true});};
const readyAll=document.createElement('button');
readyAll.id='labReadyAll';readyAll.type='button';readyAll.title='Все готовые расстановки';
readyAll.setAttribute('aria-label','Все готовые расстановки');
readyAll.innerHTML='<svg viewBox="0 0 30 18" width="24" height="16" aria-hidden="true"><path d="m3 4 5 5-5 5m8-10 5 5-5 5m8-10 5 5-5 5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const readyCatalog=mountReadyCards($('labPanel'),$('labReadyToggle'),{
 secondaryTrigger:readyAll,
 beforeOpen(){closeSettingsPopups();$('labAnchorClose').click();$('labExercisePicker').hidden=true;compactTools(false);},
 config,style:()=>({cue:({burgundy:'#992234',wornBurgundy:'#794448'})[masterPaint('cue')]??'#f5cd5b'}),
 advanced:()=>{if(quietTable)setQuietTable(false);togglePopup('labReadyPositions');},
 advancedOpen:()=>!$('labReadyPositions').hidden,
 hasSeries:()=>sessionType==='training'&&!!$('labTrainingTrayOpen'),
 series:beginTrainingTray,
 exercises:()=>$('labExercises').click(),
 searchExercises:catalog.searchExercises,openExercise:catalog.openExercise,exercisePreview:catalog.exercisePreview,
 focus:()=>svg.focus({preventScroll:true}),
 freeSlots:()=>keys.length-available().length,insert:addReadyLayout
});
$('labReadyToggle').onclick=readyAll.onclick=()=>readyCatalog.open();
const readyShortcut=document.createElement('section'),readyNext=document.createElement('button'),readyHint=document.createElement('small');
readyShortcut.className='labReadyShortcut';readyShortcut.hidden=true;
readyNext.id='labReadyNextVariant';readyNext.type='button';
readyHint.hidden=true;readyHint.setAttribute('role','status');
const readySplit=document.createElement('div');readySplit.className='labReadySplit';
readySplit.append(readyNext,readyAll);readyShortcut.append(readySplit,readyHint);
$('labGameTools').prepend(readyShortcut);
let readyCategory=null,readyLease=null,readyContext=0,readyPending=false;
const straightButtons=Object.entries(STRAIGHT_SETUPS).map(([id,def])=>{
 const b=document.createElement('button');b.type='button';b.dataset.straightSetup=id;
 b.textContent=def.title;const where=document.createElement('small');where.textContent=def.where;b.append(where);
 b.title='Шары в лоб · центр битка · без бокового винта';
 b.onclick=()=>{
  if(world||strokeRun||spaceCharge||replaying||demoRunning)return;
  const preset=straightSetup(id,config());if(preset)loadPracticePosition(preset,'object',true);
 };
 $('labStraightChoices').append(b);return b;
});
$('labStrongDraw45').onclick=()=>{
 if(world||strokeRun||spaceCharge||replaying||demoRunning)return;
 const c=config(),balls=[{id:'cue',x:2.97945,y:.24431},{id:'one',x:1.66794,y:.38589}];
 const heading=175.71984*Math.PI/180; // approximate measured cue axis, including default squirt
 const [side,vertical]=tipOffset(.0161/c.radius,-.0147/c.radius);
 closePopup('labReadyPositions');
 loadPracticePosition({family:'Сильная нижняя правая · по скриншоту',balls,preset:{heading,side,vertical,power:MAX_POWER}},'object',true);
 $('labStatus').textContent='Расстановка приближённая · правый нижний винт · сравните силу 4 и 4,5 при том же прицеле.';
};

const stopSpinReadout=document.createElement('small');
stopSpinReadout.id='labStopSpinReadout';stopSpinReadout.className='muted';stopSpinReadout.hidden=true;
$('labStatus').after(stopSpinReadout);
$('labStopShot101').onclick=()=>{
 if(world||strokeRun||spaceCharge||replaying||demoRunning)return;
 closePopup('labReadyPositions');
 const scene=stopShotSetup(config());
 loadPracticePosition(scene,'object',true);
 const c=config(),probe=stopShotProbe(scene,c),hit=probe.contact;
 const velocity=m=>Math.hypot(m.vx,m.vy).toLocaleString('ru-RU',{minimumFractionDigits:2,maximumFractionDigits:2});
 $('labSource').textContent='Тренировка по эпизоду 06 · '+STOP_SHOT.source+' · '+STOP_SHOT.chapter;
 const desc=hit?velocity(hit.before.cue)+' → '+velocity(hit.after.cue)+' м/с на соударении. ':'';
 $('labStatus').textContent='Клапштос · '+scene.preset.power.toLocaleString('ru-RU')+' по шкале · '+desc+
  (probe.pocket===STOP_SHOT.pocket?'Средняя подтверждена в идеальном режиме. ':'При текущих настройках забитие в среднюю не подтверждено. ')+
  'По старту с видео эквивалент '+stopShotEquivalentPower(c).toLocaleString('ru-RU',{maximumFractionDigits:2})+'; это не измерение силы кия. Slow Mo — S.';
};
function paintStopSpin(){
 const snap=replayView?.snap??lastShot;
 if(!world||!snap?.layout||snap.striker!=='cue'||!snap.stopShot||replayView?.pre){stopSpinReadout.hidden=true;return;}
 const ball=world.balls.find(b=>b.id==='cue');
 if(!ball||ball.potted){stopSpinReadout.hidden=true;return;}
 const {spin,speed}=stopShotSpin(ball,snap.execution?.angle??snap.heading,world.c.radius);
 const after=world.events.some(e=>e.kind==='ball'&&e.ids.includes('cue'));
 const type=Math.abs(spin)<4?'почти без вращения':spin<0?'обратное вращение':'вращение вперёд';
 const phase=after?'после соударения':'до соударения';
 const status='Биток · '+phase+' · '+speed.toLocaleString('ru-RU',{maximumFractionDigits:2})+' м/с · '+type+
  (Math.abs(spin)<4?'':' '+Math.round(Math.abs(spin))+' об/мин');
 stopSpinReadout.dataset.phase=after?'after':'before';
 stopSpinReadout.dataset.spin=Math.abs(spin)<4?'none':spin<0?'reverse':'forward';
 if(stopSpinReadout.textContent!==status)stopSpinReadout.textContent=status;
 stopSpinReadout.hidden=false;
}
function loadBreak2615(play=false){
 if(world||strokeRun||spaceCharge||replaying||demoRunning)return;
 const spec=matchBreakSetup(keys,config());
 closePopup('labReadyPositions');
 loadPracticePosition(spec,'object',true);
 selects('cue',spec.target);
 $('labSquirt').value=1.8;
 setBreakBridgePose();
 $('labSource').textContent='Расчётная реконструкция · Володин — Миронова · 26:15';
 $('labStatus').textContent='Край основания пирамиды · в матче старт битка ≈5,05 м/с, мост ≈33 см от поверхности шара. Верхний правый винт «на час» — гипотеза.';
 draw();
 if(play)void executeStrike(0,false,null,null,{matchBreak:true});
}
function setBreakBridgePose(bridgeMM=MATCH_BREAK.bridgeMM){
 const autoExtra=strokeGeometry(MAX_POWER,250).bridgeMM-250;
 mouseStroke.setSessionBridgeMM(bridgeMM-autoExtra);
 if(closedBridge){closedBridge=false;showBridgeStyle();}
}
$('labBreak2615').onclick=()=>loadBreak2615();
$('labBreak2615Play').onclick=()=>loadBreak2615(true);
let lowerRightBreakLayout=null;
function inLowerRightBreak(){
 return lowerRightBreakLayout&&Object.keys(layout).length===16&&$('labStriker').value==='cue'
  &&Object.entries(lowerRightBreakLayout).every(([id,p])=>layout[id]?.[0]===p[0]&&layout[id]?.[1]===p[1]);
}
$('labBreakLowerRight').onclick=()=>{
 if(world||strokeRun||spaceCharge||replaying||demoRunning)return;
 closePopup('labReadyPositions');
 const spec=lowerRightBreakSetup(keys,config());
 loadPracticePosition(spec,'self',true);
 selects('cue',spec.target);
 // Exact angular input with the same squirt setting as the reconstruction.
 $('labSquirt').value=1.8;
 setBreakBridgePose();
 lowerRightBreakLayout=structuredClone(layout);
 const {speed,pot}=probeLowerRightBreak(spec,config()),hit=pot?.pocket===BREAK_BR_POCKET;
 $('labSource').textContent='Тренировочный вариант · разбой с края · цель: биток в №4';
 $('labStatus').textContent='Сила 4,5 · винт на 3 часа · мост 33 см · старт '+speed.toFixed(2).replace('.',',')+' м/с. '
  +(hit?'В идеальном режиме биток падает в №4.':'С текущим оборудованием попадание в №4 не подтвердилось.');
 resetPrediction();draw();saveFree();
};

$('labReadyClose').onclick=()=>{closePopup('labReadyPositions');$('labReadyToggle').focus({preventScroll:true});};
$('labReadyPositions').addEventListener('click',e=>{
 if(e.target.closest?.('#labPyramid,#labExercises,#labRandomSelf,#labRandomObject,#labPhotoPosition,#labPositionArchive,[data-french-spin],[data-straight-setup]'))closePopup('labReadyPositions');
});
document.addEventListener('pointerdown',e=>{if($('labPanel').hidden)return;const target=e.target;if(!(target instanceof Node))return;for(const [id,triggers] of Object.entries(popupTriggers)){if(!$(id).hidden&&!$(id).contains(target)&&!triggers.some(key=>$(key).contains(target)))closePopup(id);}if(!$('labAnchorMenu').hidden&&!$('labAnchorMenu').contains(target))$('labAnchorClose').click();if(!$('labExercisePicker').hidden&&!$('labExercisePicker').contains(target)&&!$('labExercises').contains(target))$('labExercisePicker').hidden=true;if($('labPanel').classList.contains('toolsOpen')&&!$('labGameTools').contains(target)&&!$('labToolsToggle').contains(target))compactTools(false);},true);
// Dismiss windows before Escape can close the full-screen desk or an Academy
// exercise. Use each component's normal close path so its focus/state restore.
function dismissLabPopupOnEscape(){
 const panel=$('labPanel'),active=document.activeElement;
 const modal=active?.closest?.('dialog[open]')??Array.from(panel.querySelectorAll('dialog[open]')).at(-1);
 if(modal&&panel.contains(modal)){
  if(modal.id==='labFocusMenu')closeDeskMenu();
  else if(typeof modal.requestClose==='function')modal.requestClose();
  else if(modal.dispatchEvent(new Event('cancel',{cancelable:true})))modal.close();
  return true;
 }
 const paneMenu=active?.closest?.('.labReplayPaneSettings[open]')??panel.querySelector('.labReplayPaneSettings[open]');
 if(paneMenu){paneMenu.open=false;paneMenu.querySelector('summary')?.focus({preventScroll:true});return true;}
 const visible=el=>!!(el&&!el.hidden&&!el.closest('[hidden],[inert]')&&el.getClientRects().length);
 const closeFrom=(selector)=>()=>panel.querySelector(selector)?.click();
 const entries=[
  ['labPhoneTipPopup',()=>closePhoneTip(true)],
  ['labTrainingRailReview',()=>trainingRailReview.close(true)],
  ['labThemePicker',closeFrom('[data-theme-picker-close]')],
  ['labAnchorMenu',closeFrom('#labAnchorClose')],
  ['labExercisePicker',closeFrom('#labExerciseClose')],
  ...Object.entries(popupTriggers).map(([id,triggers])=>[id,()=>{
   if(id==='labPhoneModes'){closePhoneModes();return;}
   closePopup(id);
   (triggers.map(key=>$(key)).find(visible)??svg).focus({preventScroll:true});
  }]),
  ['labMissReview',()=>dismissShotReview(true)]
 ].filter(([id])=>visible($(id)));
 const entry=entries.find(([id])=>$(id).contains(active))??entries[0];
 if(entry){entry[1]();return true;}
 const extra=Array.from(panel.querySelectorAll('[data-popup-window],[role="dialog"]')).find(el=>
  !el.matches('dialog')&&visible(el)&&el.querySelector('[data-popup-close],button[aria-label^="Закрыть"]'));
 if(extra){extra.querySelector('[data-popup-close],button[aria-label^="Закрыть"]').click();return true;}
 if(quietTable&&!quietCommandPopup.hidden){setQuietCommands(false);return true;}
 if(fineOpen){fineOpen=false;draw();svg.focus({preventScroll:true});return true;}
 if(quietTable){
  const found=['Right','Bottom','Power','Side'].find(part=>!quietPinned[part]&&panel.classList.contains('labQuiet'+part));
  if(found){setQuietDrawer(found,false);svg.focus({preventScroll:true});return true;}
 }
 return false;
}
document.addEventListener('keydown',e=>{
 if($('labPanel').hidden||e.key!=='Escape'||e.defaultPrevented)return;
 if(e.repeat){
  // Holding one key should not dismiss the popup and then exit fullscreen.
  e.preventDefault();e.stopImmediatePropagation();return;
 }
 if(favoriteStartTimer){cancelFavoriteStart();$('labStatus').textContent='Автозапуск отменён. Расстановка осталась на столе.';e.preventDefault();e.stopImmediatePropagation();return;}
 if(dismissLabPopupOnEscape()){e.preventDefault();e.stopImmediatePropagation();return;}
 if(tableStroke){e.preventDefault();e.stopImmediatePropagation();stopTableStroke();return;}
 if(spaceCharge){e.preventDefault();e.stopImmediatePropagation();cancelCharge(true);draw();$('labStatus').textContent='Набор силы отменён.';return;}
 if(replaying){e.preventDefault();e.stopImmediatePropagation();endReplay();return;}
},true);
// F switches the CSS desk. The adjacent button controls native fullscreen separately.
let immersive=false,returnScroll=0,tableOwnsFullscreen=false,simulatorReloadPending=false;
const deskMenu=$('labFocusMenu'),deskArrow=$('labRevealHeader'),deskMenuOpen=$('labFocusMenuOpen');
const deskEngineProfile=document.createElement('button');
deskEngineProfile.id='labFocusEngineProfiles';deskEngineProfile.type='button';
deskEngineProfile.dataset.focusAction=engineProfileRadios[0].id;
deskEngineProfile.textContent='Профиль движка';
deskMenu.querySelector('[data-focus-action=labSettingsToggle]').after(deskEngineProfile);
const photoHistoryMenuAction=document.createElement('button');
photoHistoryMenuAction.type='button';photoHistoryMenuAction.dataset.focusAction='labPhotoUploadHistory';
photoHistoryMenuAction.textContent='История загрузок фото';deskEngineProfile.after(photoHistoryMenuAction);
 const coachMenuAction=document.createElement('button');
 coachMenuAction.type='button';coachMenuAction.dataset.focusAction='labCoachArchiveOpen';
 coachMenuAction.textContent='База обучения ИИ';photoHistoryMenuAction.after(coachMenuAction);
 const favoriteMenuAction=document.createElement('button');
 favoriteMenuAction.type='button';favoriteMenuAction.dataset.focusAction='labOpenFavoriteShots';
 favoriteMenuAction.textContent='★ Избранные шары';coachMenuAction.after(favoriteMenuAction);
 $('labCoachArchiveOpen').onclick=()=>openCoachArchive();
$('labPhotoUploadHistory').onclick=()=>{
 closeDeskMenu();closeSettingsPopups();
 document.dispatchEvent(new Event('onbill:table-photo-history'));
};

const phoneMenuActions=document.createElement('div');
phoneMenuActions.className='labPhoneMenuActions';
phoneMenuActions.setAttribute('aria-label','Режим и вид на телефоне');
for(const [action,label] of [['labQuietToggleMobile','Только стол'],['labFocusTheme','Светлая / тёмная тема'],['labRefresh','Обновить сайт'],['labExitFullscreen','Выйти из полного экрана'],['session:game','Игра'],['session:training','Тренировка'],['session:sandbox','Песочница'],['session:auto','Режим ИИ']]){
 const button=document.createElement('button');
 button.type='button';button.dataset.focusAction=action;button.textContent=label;phoneMenuActions.append(button);
}
deskMenu.querySelector('.labFocusMenuHead').after(phoneMenuActions);
const deskVersion=$('labRelease').textContent.replace(/^v/,'');
$('labFullscreenVersionNumber').textContent=deskVersion;
const deskReleaseIndex=releases.findIndex(r=>r.version===deskVersion),deskRelease=releases[deskReleaseIndex];
if(deskRelease){
 const notice=$('labFullscreenChanges');
 const lines=[deskRelease.deskNote??deskRelease.title,deskRelease.deskDetail??deskRelease.body.match(/^.*?[.!?](?=\s|$)/)?.[0]??deskRelease.body];
 const previous=deskRelease.deskPrevious??(deskReleaseIndex>0?releases[deskReleaseIndex-1].version+': '+releases[deskReleaseIndex-1].title:'');
 if(previous)lines.push(previous);
 notice.replaceChildren(...lines.filter(Boolean).map(line=>{const row=document.createElement('span');row.textContent=line;return row;}));
 notice.title=deskRelease.body+(previous?' '+previous+'.':'');
}
const scaleForce=new Intl.NumberFormat('ru-RU',{maximumFractionDigits:2});
let lastTravelWorld,lastTravelShot;
function drawShotTravel(){
 const box=$('labShotTravel'),w=lastResult,shot=lastShot;
 if(w===lastTravelWorld&&shot===lastTravelShot)return;
 lastTravelWorld=w;lastTravelShot=shot;
 const striker=shot?.striker,balls=w?.balls??[];
 const cue=balls.find(b=>b.id===striker);
 const firstHit=w?.events.find(e=>e.kind==='ball'&&e.ids.includes(striker));
 const target=firstHit?.ids.find(id=>id!==striker)??shot?.expectedTarget??shot?.target;
 const object=target===striker?null:balls.find(b=>b.id===target);
 const val=b=>formatTableDistance(b?.distance);
 const line='Путь за удар'+(w?.termination==='time-limit'?' (неполный)':'')+': биток '+val(cue)+' · чужой '+val(object);
 if(box.textContent!==line)box.textContent=line;
 box.title=object?'Чужой: '+label(object.id)+(firstHit?' (первый контакт). ':' (выбранный шар, контакта не было). ')+'Суммарный путь до остановки или падения в лузу.':'Суммарный путь до остановки или падения в лузу.';
}
function revealDeskHeader(show){
 $('labPanel').classList.toggle('labDeskHeaderOpen',show);
 deskArrow.setAttribute('aria-expanded',String(show));
 deskArrow.title=show?'Свернуть шапку':'Показать шапку';
 deskArrow.setAttribute('aria-label',deskArrow.title);
 deskArrow.textContent=show?'⌃':'⌄';
 scheduleBoardScale();
}
function closeDeskMenu(){if(deskMenu.open)deskMenu.close();}
function deskActionTarget(name){
 if(name==='labFocusRealistic'||name==='labFocusExact')return document.querySelector('.labRealityModes [data-reality="'+(name==='labFocusRealistic'?'realistic':'exact')+'"]');
 if(name.startsWith('session:'))return $('labPanel').querySelector('.labToolbarSession [data-session-type='+name.slice(8)+']');
 if(name==='labFocusTheme')return $('labPanel').querySelector('.labGameNav .themeToggle,#labMobileQuickActions [data-theme-toggle]');
 return $(name);
}
deskArrow.onclick=()=>{
 const show=deskArrow.getAttribute('aria-expanded')!=='true';
 revealDeskHeader(show);
 if(show&&!deskLower.hidden){
  deskLower.scrollTop=0;
  requestAnimationFrame(()=>{if(!deskLower.hidden&&deskArrow.getAttribute('aria-expanded')==='true')deskLower.scrollTop=0;});
 }
};
function syncDeskMenuActions(){
 for(const item of deskMenu.querySelectorAll('[data-focus-action]')){
  const target=deskActionTarget(item.dataset.focusAction);
  item.disabled=!['labFocusStay','labQuietExit'].includes(item.dataset.focusAction)&&(!target||target.disabled);
  const pressed=target?.getAttribute('aria-pressed');
  if(pressed!==null&&pressed!==undefined)item.setAttribute('aria-pressed',pressed);else item.removeAttribute('aria-pressed');
 }
}
deskMenuOpen.onclick=()=>{
 $('labFocusVersion').textContent='Версия '+$('labRelease').textContent.replace(/^v/,'');
 syncDeskMenuActions();
 deskMenu.querySelector('[data-focus-action=labQuietExit]').hidden=!quietTable;
 const touch=matchMedia('(pointer:coarse)').matches;
 $('labFocusMenuClose').autofocus=touch;
 deskMenu.showModal();
 if(!touch)focusSettings(deskMenu);
};
$('labFocusMenuClose').onclick=closeDeskMenu;
function backToSiteMenu(){
 closeDeskMenu();closeSettingsPopups();
 // Embedded simulator: return to its originating Academy page and open that menu.
 let inAcademy=false;
 try{inAcademy=window.parent!==window&&!!window.frameElement?.closest('#academy-simulator');}catch(_){}
 if(inAcademy){
  try{sessionStorage.setItem('onbill-open-site-menu','1');}catch(_){}
  if(immersive)exitImmersive(true,true);
  else $('labPanel').dispatchEvent(new CustomEvent('onbill:exercise-exit',{bubbles:true}));
  return;
 }
 if(immersive)exitImmersive(true,false);
 requestAnimationFrame(()=>document.querySelector('[data-site-nav]')?.dispatchEvent(new Event('onbill:open-site-menu')));
}
$('labFocusSiteBack').onclick=$('labExtrasSiteBack').onclick=backToSiteMenu;
function showSiteSearchTarget(kind,id){
 closeDeskMenu();if(quietTable)setQuietTable(false);
 if(kind==='ready'){
  readyCatalog.open();
  const button=[...$('labReadyCards').querySelectorAll('[data-ready-card]')].find(x=>x.dataset.readyCard===id);
  if(button)spotlight(button);
  return;
 }
 let target=$(id)??settingsCatalog(document,true).find(r=>settingSearchId(r)===id)?.target;
 if(!target||!$('labPanel').contains(target))return;
 const popup=target.closest('#labExtras,#labClothMenu,#labStrokeDetails,#labHotkeys,#labMixedShelf');
 if(target.tagName==='DETAILS')target.open=true;
 if(target.id==='labQuickKeys'){togglePopup('labHotkeys');target=$('labHotkeys').querySelector('h2,h3,strong')??$('labHotkeys');}
 else if(target.id==='labStrokeMenuButton'){if($('labStrokeDetails').hidden)togglePopup('labStrokeDetails');target=$('labStrokeDetails').querySelector('h2,h3,strong')??$('labStrokeDetails');}
 else if(target.id==='labSound'){target.click();return;}
 else if(popup?.hidden)togglePopup(popup.id);
 if(target.closest('#labAnalysisBody')&&!$('labAnalysisToggle').checked)$('labAnalysisToggle').click();
 if(target.closest('#labPocketLabBody')&&!$('labPocketLabToggle').checked)$('labPocketLabToggle').click();
 if(target.closest('.labAimToolbar')&&$('labPanel').classList.contains('labOrganizerActive'))revealDeskHeader(true);
 requestAnimationFrame(()=>{if(!spotlight(target)&&target.id==='labTip'&&phoneTipOpen.getClientRects().length){phoneTipOpen.click();spotlight($('labPhoneTipSurface'));}});
}
$('labFocusExit').onclick=()=>exitImmersive(true,true);
deskMenu.addEventListener('click',e=>{
 if(e.target===deskMenu){closeDeskMenu();return;}
 const item=e.target.closest?.('[data-focus-action]');if(!item)return;
 const target=deskActionTarget(item.dataset.focusAction);
 closeDeskMenu();
 if(item.dataset.focusAction==='labQuietExit'){setQuietTable(false);return;}
 if(item===deskEngineProfile){
  if($('labExtras').hidden)togglePopup('labExtras');
  requestAnimationFrame(()=>engineProfileSettings.scrollIntoView({block:'nearest'}));
  (engineProfileRadios.find(radio=>radio.checked)??engineProfileRadios[0]).focus({preventScroll:true});
  return;
 }
 target?.click();
});
document.addEventListener('keydown',e=>{if(!deskMenu.open)return;if(e.target.closest?.('.labSearchControl')&&e.key!=='Escape')return;e.stopImmediatePropagation();if(e.key==='Escape'){e.preventDefault();closeDeskMenu();}},true);
const focusSettings=mountSettingsSearch([$('labExtras'),deskMenu],(target,host)=>{
 if(host===deskMenu)closeDeskMenu();
 const box=target.closest('#labExtras,#labClothMenu,#labStrokeDetails');
 if(box){
  if(box.hidden)togglePopup(box.id);
 }else{
  if(!host.hidden&&host===$('labExtras'))closePopup('labExtras');
  if(target.closest('.labAimToolbar')&&$('labPanel').classList.contains('labOrganizerActive'))revealDeskHeader(true);
  if(target.closest('#labAnalysisBody')&&!$('labAnalysisToggle').checked)$('labAnalysisToggle').click();
 }
 scrollToSetting(target);
});
function immersiveUI(on){if(immersive===on)return;if(!on)setQuietTable(false);closeSettingsPopups();closeDeskMenu();revealDeskHeader(false);immersive=on;boardZoom?.sync();document.body.classList.toggle('labImmersive',on);$('labFullscreen').hidden=on;$('labExitFullscreen').hidden=!on;compactTools(false);scheduleBoardScale();}
const nativeFullscreenRoot=document.documentElement;
function labIsNativeFullscreen(){return document.fullscreenElement===nativeFullscreenRoot;}
async function exitLabNativeFullscreen(){
 if(!labIsNativeFullscreen()||!tableOwnsFullscreen)return;
 try{await document.exitFullscreen();}catch(_){$('labStatus').textContent='Не удалось выйти из полноэкранного режима.';}
}
function exitImmersive(closeNative=true,fromUser=false){
 if(!immersive)return;
 if(closeNative)void exitLabNativeFullscreen();
 immersiveUI(false);recoverLivePlayback();window.scrollTo(0,returnScroll);
 if(fromUser)$('labPanel').dispatchEvent(new CustomEvent('onbill:exercise-exit',{bubbles:true}));
}
async function openImmersive(){
 if(immersive)return;
 returnScroll=window.scrollY;
 dockPopup($('labCutPanel'));
 immersiveUI(true);
 svg.focus({preventScroll:true});
 if(!document.fullscreenEnabled||typeof nativeFullscreenRoot.requestFullscreen!=='function'||document.fullscreenElement)return;
 try{
  tableOwnsFullscreen=true;
  await nativeFullscreenRoot.requestFullscreen();
  if(!immersive||$('labPanel').hidden){await exitLabNativeFullscreen();return;}
  if(tableMobile.matches&&typeof screen.orientation?.lock==='function'){
   try{await screen.orientation.lock('landscape');}catch(_){/* CSS landscape fallback. */}
  }
 }catch(_){tableOwnsFullscreen=false;/* Browser-in-page fallback remains open. */}
}
document.addEventListener('fullscreenchange',()=>{
 if(!labIsNativeFullscreen()&&tableOwnsFullscreen){
  tableOwnsFullscreen=false;
  try{screen.orientation?.unlock?.();}catch(_){}
  // A browser exits system fullscreen when the old document unloads.
  // This is not the player's Escape and must not navigate back to a lesson.
  if(!simulatorReloadPending)exitImmersive(false,true);
 }
 if(!$('labPanel').hidden)scheduleBoardScale();
});
$('labFullscreen').onclick=openImmersive;
$('labExitFullscreen').onclick=()=>exitImmersive(true,true);
function saveDesktopReload(){try{
 if(mode==='training-tray'&&trayPrevious){
  const before=trayPrevious,s=before.position;
  sessionStorage.setItem(REFRESH,JSON.stringify({...s,mode:before.mode,source:before.source,lastShot:before.lastShot,immersive,quietTable,pocketKind:s.goalKind}));
  return true;
 }
 const snap={ballSet,layout,initial,mixedBalls,orientations,marks,trainingMarks,lastShot,railPractice:isCurrentRailPracticeGoal(),mode:mode==='demo'?'exercise':mode==='autoplay'?'pyramid':mode,source,...masterContext(),heading,side,vertical,cut,power:Number($('labPower').value),striker:$('labStriker').value,target:$('labTarget').value,params:config(),reality:$('labReality').value,goalPocket,goalTarget,goalKind,immersive,quietTable,pocketKind:$('labPocketKind').value};sessionStorage.setItem(REFRESH,JSON.stringify(snap));saveFree();return true;}catch(_){return false;}}
function reloadSimulator(){
 const url=new URL(location.href);
 url.hash='lab';
 // These one-time launch parameters must not run a lesson a second time.
 for(const key of ['academyShot','play'])if(url.searchParams.has(key))url.searchParams.delete(key);
 simulatorReloadPending=true;
 try{
  if(url.href!==location.href)history.replaceState(history.state,'',url);
  location.reload();
 }catch(_){
  simulatorReloadPending=false;
  $('labStatus').textContent='Не удалось обновить симулятор.';
 }
}
ballSetSelect.onchange=()=>{
 const next=normalizeBallSet(ballSetSelect.value);
 if(next===ballSet)return;
 if(!canPlaceBalls()||Object.keys(mixedBalls).length){ballSetSelect.value=ballSet;if(Object.keys(mixedBalls).length)$('labBallSetHelp').textContent='Уберите шары с полок других комплектов, чтобы сменить общий комплект.';return;}
 if(world||strokeRun||spaceCharge||replaying||demoRunning||seriesOriginal||drag||shelfDrag){
  ballSetSelect.value=ballSet;$('labBallSetHelp').textContent='Дождитесь окончания удара или перемещения шара.';return;
 }
 const currentRack=Object.fromEntries(pyramidLayout(keys,equipment).map(b=>[b.id,coords(b)]));
 const isRack=mode==='pyramid'&&Object.keys(layout).length===Object.keys(currentRack).length
  &&Object.entries(currentRack).every(([k,p])=>layout[k]&&Math.hypot(p[0]-layout[k][0],p[1]-layout[k][1])<1e-5);
 const nextLayout=isRack?Object.fromEntries(pyramidLayout(keys,equipmentPhysics({ballSet:next})).map(b=>[b.id,coords(b)])):fitPositionBallSet(layout,field,next),
       nextInitial=isRack?nextLayout:fitPositionBallSet(initial,field,next);
 if(!nextLayout||!nextInitial){
  ballSetSelect.value=ballSet;$('labBallSetHelp').textContent='Шары стоят слишком плотно для нового размера. Раздвиньте их или соберите пирамиду заново.';return;
 }
 if(!saveDesktopReload()){
  ballSetSelect.value=ballSet;$('labBallSetHelp').textContent='Не удалось сохранить позицию перед сменой комплекта.';return;
 }
 try{
  const snapshot=JSON.parse(sessionStorage.getItem(REFRESH));
  sessionStorage.setItem(REFRESH,JSON.stringify({...snapshot,layout:nextLayout,initial:nextInitial,equipmentChanged:true}));
 }catch(_){ballSetSelect.value=ballSet;return;}
 if(!saveBallSet(next)){sessionStorage.removeItem(REFRESH);ballSetSelect.value=ballSet;return;}
 changingBallSet=true;reloadSimulator();
};
$('labRefresh').onclick=()=>{if(world||strokeRun||spaceCharge||demoRunning||replaying){$('labStatus').textContent='Обновление доступно после завершения удара.';return;}stopAimHold();if(saveDesktopReload())reloadSimulator();else $('labStatus').textContent='Не удалось сохранить расстановку перед обновлением.';};
const labSiteRefreshButtons=[...$('labPanel').querySelectorAll('[data-lab-site-reload]')];
for(const button of labSiteRefreshButtons)button.addEventListener('click',()=>$('labRefresh').click());
window.addEventListener('pagehide',()=>{if(!simulatorReloadPending&&!changingBallSet&&immersive&&!$('labPanel').hidden)saveDesktopReload();});
function resumeReload(){let s;try{s=JSON.parse(sessionStorage.getItem(REFRESH)||'null');sessionStorage.removeItem(REFRESH);}catch(_){return;}if(!s||!s.layout||!Object.entries(s.layout).every(([k,p])=>keys.includes(k)&&Array.isArray(p)&&p.length===2&&p.every(Number.isFinite)))return;stop();mode=['free','exercise','reference','pyramid','masters'].includes(s.mode)?s.mode:'free';source=s.source??null;masterColors=mode==='masters'?safeColors(s.masterColors):{};photoPractice=photoContext(s.photoPractice);if(mode==='masters')$('labSource').textContent=s.masterSource||'Удары мастеров';layout=s.layout;mixedBalls=normalizeMixedBalls(s.mixedBalls,layout);initial=s.initial??structuredClone(layout);orientations=s.orientations??{};marks=mode==='free'?workspaceMarks(s.marks):validMarks(s.marks);trainingMarks=validTrainingMarks(s.trainingMarks);lastShot=s.lastShot??null;lastResult=null;world=null;trace={};heading=normalizeHeading(Number(s.heading)||0);[side,vertical]=tipOffset(Number(s.side)||0,Number(s.vertical)||0);cut=Number(s.cut)||0;selects(s.striker,s.target);$('labAngle').value=heading*180/Math.PI;$('labPower').value=clamp(Number(s.power)||0,0,MAX_POWER);if(s.params){restoreCalibration(s.params);for(const [k,id] of [['cueElevation','labCueElevation'],['squirtDegrees','labSquirt'],['rubberCompression','labRubberCompression']])restoreNumericControl(id,s.params[k]);}$('labReality').value=s.reality==='realistic'?'realistic':'exact';goalPocket=s.goalPocket??null;goalTarget=s.goalTarget??null;goalKind=s.goalKind??'object';$('labPocketKind').value=s.pocketKind==='self'?'self':'object';rememberRailPractice(!!s.railPractice);resetPrediction();shelf();if(s.immersive){immersiveUI(true);if(s.quietTable)setQuietTable(true);}draw();saveFree();$('labStatus').textContent=s.equipmentChanged?'Комплект изменён: '+ballSpec.name+' · '+ballSpec.diameterMm+' мм · расстановка сохранена.':s.immersive?'Страница обновлена · рабочий стол симулятора восстановлен.':'Страница обновлена · расстановка сохранена.';svg.focus({preventScroll:true});if(s.favoriteLaunch&&favoriteSnapshot({before:s.favoriteLaunch},keys))playFavoriteShot(s.favoriteLaunch);}
$('labQuickKeys').onclick=()=>togglePopup('labHotkeys');$('labSettingsKeys').onclick=()=>togglePopup('labHotkeys');$('labHotkeysClose').onclick=()=>{closePopup('labHotkeys');svg.focus({preventScroll:true});};
for(const b of document.querySelectorAll('[data-hotkey]'))b.onclick=()=>{
 const bound=b.dataset.commandKey,assigned=bound?userHotkeys?.code(bound):null;
 if(bound&&!assigned)return;
 const key=assigned==='Space'?' ':assigned?.startsWith('Key')?assigned.slice(3).toLowerCase():
   assigned?.startsWith('Digit')?assigned.slice(5):assigned==='BracketLeft'?'[':assigned==='BracketRight'?']':b.dataset.hotkey;
 const shiftKey=b.dataset.shift==='true',altKey=b.dataset.alt==='true',metaKey=b.dataset.meta==='true';
 closeSettingsPopups();svg.focus({preventScroll:true});
 if(bound==='labStrike'||bound==='labStrikeAlt'||key==='Space'){$('labStrike').click();return;}
 if(key==='Escape'){document.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape',bubbles:true,cancelable:true}));return;}
 const code=assigned??(key.length===1?'Key'+key.toUpperCase():key),options={key,code,shiftKey,altKey,metaKey,bubbles:true,cancelable:true};
 svg.dispatchEvent(new KeyboardEvent('keydown',options));svg.dispatchEvent(new KeyboardEvent('keyup',options));
};
$('labQuickGuides').onclick=()=>{const el=$('labContactGuides');el.checked=!el.checked;draw();};

document.addEventListener('keydown',e=>{if(e.key==='Escape'&&pocketMode&&!labIsNativeFullscreen()){e.preventDefault();clearPocketClick();pocketMode=false;cancelCalculation();$('labStatus').textContent='Выбор лузы отменён.';draw();return;}if(e.key==='Escape'&&immersive&&!spaceCharge&&!e.defaultPrevented&&!document.querySelector('dialog[open]')){e.preventDefault();exitImmersive(true,true);}});
// Audio is synthesized locally; events are emitted by the actual physics integrator.
const impactAudio=createImpactAudio();let soundWorld=null,rackUntil=null;
let localImpactLoad=null;
function warmLocalImpacts(){localImpactLoad??=loadLocalMatchImpacts().then(pack=>{if(pack)impactAudio.setLocalMatch(pack);});}
mountPersonalImpactBank({input:$('labImpactFiles'),custom:$('labPersonalSound'),clear:$('labClearImpactBank'),status:$('labImpactBankState'),audio:impactAudio,storage:(()=>{try{return localStorage;}catch(_){return null;}})()});
function worldEventSound(ev){
 if(soundWorld!==world){soundWorld=world;rackUntil=null;}
 const snap=replayView?.snap??lastShot,isRack=snap?.rackAudio||snap?.execution?.matchBreak;
 if(ev.kind==='cueContact')return ev.part==='tip'?'woodTip':'wood';
 const measuredRear=ev.kind==='pocket'&&ev.iron&&world.events.some(e=>e.kind==='pocket-wall'&&e.pocket===ev.pocket&&e.ids[0]===ev.ids[0]&&Math.abs(e.time-ev.time)<.001);
 const potAudio=pocketEventAudio(ev,measuredRear);if(potAudio!==undefined)return potAudio;
 if(ev.kind!=='ball'||!isRack)return ev.kind;
 if(rackUntil===null&&ev.ids.includes(snap.striker)){rackUntil=ev.time+.045;return 'rack';}
 return rackUntil!==null&&ev.time<rackUntil?null:'ball';
}
let soundEnabled=true, soundCursor=0, impactEffects=[],pocketEffects=[],lastBallTap=null,ballTapTimer=0;
try{soundEnabled=localStorage.getItem('pantheon-sound-v1')!=='off';}catch(_){}
const applaudedWorlds=new WeakMap();
let soundPanel=null;
const POT_APPLAUSE_DELAY_MS=230;
function setSoundEnabled(enabled){
 soundEnabled=!!enabled;
 try{localStorage.setItem('pantheon-sound-v1',soundEnabled?'on':'off');}catch(_){}
 if(soundEnabled)unlockAudio();
}
function unlockAudio(){if(soundEnabled){impactAudio.unlock();warmLocalImpacts();}}
function impactSound(kind,velocity=1,position=MODEL.width/2,delay=0){
 if(hdRenderMode&&Array.isArray(window.__onbillRenderSounds)){const at=(performance.now()-window.__onbillRenderAudioStart)/1000+Math.max(0,Math.min(.1,delay));window.__onbillRenderSounds.push({kind,velocity,pan:(position/MODEL.width-.5)*1.4,at});return;}
 if(soundEnabled)impactAudio.play(kind,velocity,(position/MODEL.width-.5)*1.4,delay);
}
function cueSelectionSound(k){
 if(!soundEnabled||!layout[k])return;
 const play=()=>impactSound('cueSelect',2.1,(layout[k]?.[0]-field.x)/S);
 const ready=impactAudio.unlock();
 if(ready?.then)ready.then(()=>{if(layout[k]&&$('labStriker').value===k)play();});
 else play();
}
const previewSpeeds={cue:2.5,ball:2.3,rail:2,pocket:1,iron:3,ironSoft:1.6,rack:4,jaw:2,softBall:1.0,hardBall:3.85};
function previewImpact(kind){
 if(!Object.hasOwn(previewSpeeds,kind))return;
 impactAudio.unlock();
 warmLocalImpacts();
 impactAudio.play(kind==='softBall'||kind==='hardBall'?'ball':kind==='ironSoft'?'iron':kind,previewSpeeds[kind],0,0);
}
function livePotEffects(){
 return !replaying&&!demoRunning&&!seriesOriginal&&mode!=='reference'&&!lastShot?.execution?.handThrow&&!$('labPanel').hidden;
}
function applaudCapture(w,shot,pot,foul=false){
 if(!soundEnabled||!livePotEffects())return;
 let seen=applaudedWorlds.get(w);if(!seen){seen=new Set();applaudedWorlds.set(w,seen);}
 if(seen.has(pot))return;
 const kind=crowdReactionForCapture(w,shot,pot,{foul});
 if(kind&&soundPanel?.queueReaction(kind,POT_APPLAUSE_DELAY_MS))seen.add(pot);
}
function applaudPot(w,shot,foul){
 for(const pot of w.events.filter(e=>e.kind==='pocket'))applaudCapture(w,shot,pot,foul);
}
function openSoundPanel(e){
 if($('labExtras')&&!$('labExtras').hidden)closePopup('labExtras');
 soundPanel?.open(e?.currentTarget);
}
$('labSound').onclick=openSoundPanel;
for(const btn of document.querySelectorAll('[data-sound-open]'))btn.onclick=openSoundPanel;
for(const btn of document.querySelectorAll('[data-impact-preview]'))btn.onclick=()=>previewImpact(btn.dataset.impactPreview);
document.addEventListener('pointerdown',()=>{if(!$('labPanel').hidden)unlockAudio();},{capture:true,passive:true});document.addEventListener('keydown',()=>{if(!$('labPanel').hidden)unlockAudio();},{capture:true});
const sessionCloth=document.createElementNS(ns,'g');
sessionCloth.setAttribute('data-session-cloth','');sessionCloth.setAttribute('pointer-events','none');
get('zone').before(sessionCloth);
function leaveClothMark(point,heading,speed){
 const mark=clothLaunchMark(field,point,heading,speed,S);if(!mark)return;
 const [x,y]=mark.a,[x2,y2]=mark.b;
 const line=document.createElementNS(ns,'path');
 for(const [k,v] of Object.entries({d:'M'+x+' '+y+' L'+x2+' '+y2,fill:'none',stroke:'#eeeed7','stroke-width':'.72','stroke-linecap':'round','stroke-opacity':mark.opacity,'data-cloth-launch':''}))line.setAttribute(k,v);
 sessionCloth.append(line);if(sessionCloth.childElementCount>32)sessionCloth.firstElementChild.remove();
}
const chalk=mountChalk(svg,get('zone'));const fxLayer=document.createElementNS(ns,'g');fxLayer.setAttribute('pointer-events','none');svg.append(fxLayer);
const trainingPlacementVisual=mountTrainingPlacement(svg);
let trainingPlacement=null,trainingPlacementFrame=0;
function clearTrainingPlacement(){
 cancelAnimationFrame(trainingPlacementFrame);trainingPlacementFrame=0;
 trainingPlacement=null;trainingPlacementVisual.clear();
}
function trainingPlacementPoseAt(now){
 const placing=trainingPlacement;
 if(!placing)return null;
 if(world||sessionType!=='training'||$('labPanel').hidden||layout[placing.plan.id]!==placing.plan.spot){
  clearTrainingPlacement();return null;
 }
 const pose=trainingPlacementPose(now-placing.start,ballRadius);
 if(pose.landed&&!placing.sounded){
  placing.sounded=true;impactSound('wood',.72,(placing.plan.spot[0]-field.x)/S);
 }
 if(pose.done){clearTrainingPlacement();return null;}
 trainingPlacementVisual.paint(placing.plan,pose,ballRadius);
 return {id:placing.plan.id,pose};
}
function beginTrainingPlacement(plan){
 clearTrainingPlacement();
 if(!plan||world||sessionType!=='training'||$('labPanel').hidden||layout[plan.id]!==plan.spot)return;
 if(matchMedia('(prefers-reduced-motion: reduce)').matches){
  impactSound('wood',.72,(plan.spot[0]-field.x)/S);return;
 }
 const state={plan,start:performance.now(),sounded:false};trainingPlacement=state;
 const update=()=>{
  if(trainingPlacement!==state)return;
  draw(true);
  if(trainingPlacement===state)trainingPlacementFrame=requestAnimationFrame(update);
 };
 trainingPlacementFrame=requestAnimationFrame(update);
}
function renderImpactEffects(now){if(!impactEffects.length&&!pocketEffects.length&&!fxLayer.firstChild)return;fxLayer.replaceChildren();const impactDuration=replaying?Math.min(550,110/clock.rate):110;impactEffects=impactEffects.filter(e=>now-e.start<impactDuration);for(const e of impactEffects){const u=clamp((now-e.start)/impactDuration,0,1),p=coords(e),r=(world?.c.radius??ballSpec.radius)*S,px=p[0]-e.nx*r,py=p[1]-e.ny*r,angle=Math.atan2(e.ny,e.nx)*180/Math.PI;const d=(e.compression??0)*S*2.5*(1-u)*(1-u);if(d>0){const nx=e.nx,ny=e.ny,tx=-ny,ty=nx,L=9,x=px+nx*(e.compression*S),y=py+ny*(e.compression*S),a=[x-tx*L,y-ty*L],b=[x+tx*L,y+ty*L],mid=[x-nx*d*2,y-ny*d*2];fxLayer.append(markEl('path',{d:'M'+a.join(' ')+' Q'+mid.join(' ')+' '+b.join(' ')+' L'+a.join(' ')+'Z',fill:'url(#lab-cloth)',opacity:.92}),markEl('path',{d:'M'+a.join(' ')+' Q'+mid.join(' ')+' '+b.join(' '),fill:'none',stroke:'#d8ead0','stroke-width':.7,'stroke-opacity':.65*(1-u)}));}}pocketEffects=pocketEffects.filter(e=>now-e.start<850);for(const e of pocketEffects){if(now<e.start)continue;const u=clamp((now-e.start)/850,0,1),p=pocketDefs.find(p=>p.id===e.pocket);if(!p)continue;const [x,y]=coords(p),bottom=p.ny>0,tx=clamp(x-p.nx*20,field.x+31,field.x+field.w-31),ty=y+(bottom?-20:20)+(bottom?-1:1)*u*9,alpha=Math.min(1,(1-u)*2.8),color=e.own?'#ffe16e':'#f8ffed';if(e.iron&&u<.17){const back=e.contact??coords({x:e.x,y:e.y});fxLayer.append(markEl('ellipse',{cx:back[0],cy:back[1],rx:5,ry:2,fill:'#e9dfbc',opacity:.20*(1-u/.17)}));}if(!e.iron)continue;const tag=markEl('text',{x:tx,y:ty,'text-anchor':'middle','dominant-baseline':'central','font-size':13,'font-weight':850,fill:color,stroke:'#18352a','stroke-width':2.6,'paint-order':'stroke',opacity:alpha});tag.textContent=e.iron?'под железо':e.own?'своячок':'чужачок';fxLayer.append(tag);}}
function compactTools(open){$('labPanel').classList.toggle('toolsOpen',open);$('labToolsToggle').setAttribute('aria-expanded',String(open));}
$('labToolsToggle').onclick=()=>{closeSettingsPopups();compactTools(!$('labPanel').classList.contains('toolsOpen'));};
$('labMenuToggle').onclick=()=>{if(immersive&&$('labPanel').matches('.labLandscape.labPhone')&&!quietTable)deskMenuOpen.click();else $('labSettingsToggle').click();};for(const [a,b] of [['labMenuLibrary','labLibrary'],['labMenuEditor','labEditor'],['labMenuPredict','labPredict'],['labMenuClear','labClear']])$(a).onclick=()=>{$('labExtrasClose').click();$(b).click();};
const rulerLayer=document.createElementNS(ns,'g');rulerLayer.setAttribute('pointer-events','none');get('zone').before(rulerLayer);
const pocketName={TL:'левая верхняя',TM:'верхняя средняя',TR:'правая верхняя',BR:'правая нижняя',BM:'нижняя средняя',BL:'левая нижняя'};
const pocketLabel=id=>pocketName[id]?'Луза '+POCKET_NUMBERS[id]+' ('+pocketName[id]+')':'Луза';
const theory=mountInOffTheory({layer,radius:ballRadius,coords,pockets:pocketDefs,label,onAim(k,offset){if(world||spaceCharge||!layout[k]||!layout[$('labStriker').value])return;setHeading(cutAim(layout[$('labStriker').value],layout[k],ballRadius,offset).angle);},async onCheck(target,pocket){if(world||spaceCharge)return null;const token=++calcEpoch,id=$('labStriker').value;const response=await calculations.request('predict',[inputLayout(),id,angle(),Number($('labPower').value),vertical,side,config()]);if(response.cancelled||token!==calcEpoch||world||$('labPanel').hidden)return null;return classifyInOff(response.value.world,id,target,pocket);}});
const analysis=mountShotAnalysis({svg,clock,coords,label,radius:ballRadius,field,onRate(v){clock.setRate(v);},onPause(v){if(replayView){replayPlaybackPaused(v);return;}if(!world?.running||fastForward)return;cancelAnimationFrame(raf);raf=0;clock.pause(v);replayView?.pre?.pause();if(!v)raf=requestAnimationFrame(tick);draw();},onStep(){if(world?.running&&clock.paused&&!fastForward){cancelAnimationFrame(raf);raf=0;tick(performance.now(),10);}}});
mountMatchLab();
const pocketLab=mountPocketLab({config,onChange(){resetPrediction();draw();}});const referenceLab=mountReferenceLab({onLoad:loadReference});
const spotDefs=[{id:'HL',x:MODEL.width/4,y:MODEL.height/2,name:'Левый дом'},{id:'HR',x:MODEL.width*3/4,y:MODEL.height/2,name:'Правый дом'},{id:'HC',x:MODEL.width/2,y:MODEL.height/2,name:'Центр'}];const rulerDefs=[...pocketDefs,...spotDefs],spotId=id=>spotDefs.some(p=>p.id===id);
function clearRuler(){rulerOn=false;rulerAnchor=null;anchorChoice=null;$('labAnchorMenu').hidden=true;}
function rulerMeasure(k,p,pos=layout[k]){if(!p||!pos)return null;const map=Object.fromEntries(Object.entries(layout).map(([id,q])=>[id,[(q[0]-field.x)/S,(q[1]-field.y)/S]]));const q=[(pos[0]-field.x)/S,(pos[1]-field.y)/S];return spotId(p.id)?spotRuler([p.x,p.y],q,map,k,equipment):pocketRuler(p,q,map,k,livePocketParams());}
function openAnchor(id){const p=rulerDefs.find(q=>q.id===id);if(!p||world||spaceCharge||strokeRun)return;anchorChoice=id;const el=$('labAnchorBall'),preferred=chosenBall??rulerAnchor?.k??aimTarget()??$('labStriker').value;el.replaceChildren();for(const k of available()){const o=document.createElement('option');o.value=k;o.textContent=label(k);el.append(o);}if(available().includes(preferred))el.value=preferred;$('labAnchorTitle').textContent=p.name??('Луза · '+pocketName[id]);$('labAnchorAttach').disabled=!available().length;$('labAnchorPot').hidden=spotId(id);$('labAnchorDetach').hidden=!rulerOn;$('labAnchorMenu').hidden=false;const matrix=svg.getScreenCTM();if(matrix){const q=new DOMPoint(...coords(p)).matrixTransform(matrix),local=popupLocal(q.x,q.y);constrainPopup($('labAnchorMenu'),local[0]+12,local[1]+12);}}
$('labAnchorClose').onclick=()=>{$('labAnchorMenu').hidden=true;anchorChoice=null;};$('labAnchorAttach').onclick=()=>{if(anchorChoice&&setRulerAnchor($('labAnchorBall').value,anchorChoice)){$('labAnchorMenu').hidden=true;draw();$('labStatus').textContent='Привязка установлена. Перемещайте выбранный шар с шагом '+ballSpec.diameterMm+' мм.';}};$('labAnchorPot').onclick=()=>{const id=anchorChoice,k=$('labAnchorBall').value;if(id&&!spotId(id)){clearRuler();choosePocket(id,k===$('labStriker').value?'self':'object',k);}};$('labAnchorDetach').onclick=()=>{clearRuler();draw();};
function setRulerAnchor(k,id){if(!layout[k]||!rulerDefs.some(p=>p.id===id))return false;rulerOn=true;rulerAnchor={k,id};chosenBall=k;markMode='';markSelected=-1;markStart=null;fineOpen=false;selected=null;shelf();return true;}
let rulerRenderKey='';function renderRuler(){const key=JSON.stringify([rulerOn,rulerAnchor,rulerAnchor&&layout[rulerAnchor.k],!!world,rulerOn?layout:null]);if(key===rulerRenderKey)return;rulerRenderKey=key;rulerLayer.replaceChildren();$('labRuler').setAttribute('aria-pressed',String(rulerOn));const active=rulerAnchor,p=active&&rulerDefs.find(p=>p.id===active.id),pos=active&&layout[active.k];if(!rulerOn||!p||!pos||world){$('labRulerReadout').textContent=rulerOn?'Выберите шар, затем лузу или отметку':'Линейка выключена';return;}const r=rulerMeasure(active.k,p);const from=coords(p);if(spotId(p.id)){for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){rulerLayer.append(markEl('line',{x1:from[0],y1:from[1],x2:from[0]+dx*ballRadius*4,y2:from[1]+dy*ballRadius*4,stroke:'#e8fbff','stroke-width':.8,'stroke-opacity':.6,'stroke-dasharray':'2 3'}));}rulerLayer.append(markEl('circle',{cx:from[0],cy:from[1],r:3,fill:'#fff','fill-opacity':.65}));}rulerLayer.append(markEl('line',{x1:from[0],y1:from[1],x2:pos[0],y2:pos[1],stroke:'#e8fbff','stroke-width':.85,'stroke-dasharray':'3 4','stroke-opacity':.7}));for(const q of r.ghosts){const a=coords({x:q[0],y:q[1]});if(Math.hypot(a[0]-pos[0],a[1]-pos[1])<ballRadius*1.6)continue;rulerLayer.append(markEl('circle',{cx:a[0],cy:a[1],r:ballRadius,fill:'#fff','fill-opacity':.12,stroke:'#e5faff','stroke-width':.9,'stroke-opacity':.8,'stroke-dasharray':'3 2'}));const index=spotId(p.id)?Math.round(Math.hypot(q[0]-p.x,q[1]-p.y)/(2*ballSpec.radius)):1+Math.round((Math.hypot(q[0]-p.x,q[1]-p.y)-r.start)/(2*ballSpec.radius)),n=markEl('text',{x:a[0],y:a[1]+2.7,'font-size':7.5,'text-anchor':'middle',fill:'#fff','fill-opacity':.85});n.textContent=index;rulerLayer.append(n);}const text=r.count.toLocaleString('ru-RU',{maximumFractionDigits:2})+' шар. · '+formatTableDistance(r.distance??r.count*2*ballSpec.radius);$('labRulerReadout').textContent=label(active.k)+' · '+(p.name??pocketName[active.id])+' · '+(spotId(p.id)?(r.axis===0?(r.sign>0?'вправо':'влево'):(r.sign>0?'вниз':'вверх'))+' · ':'')+text;const x=clamp(pos[0],field.x+43,field.x+field.w-43),y=clamp(pos[1]+20,field.y+10,field.y+field.h-10);rulerLayer.append(markEl('rect',{x:x-41,y:y-9,width:82,height:18,rx:4,fill:'#123b49','fill-opacity':.86}));const n=markEl('text',{x,y:y+3,'font-size':9,'text-anchor':'middle',fill:'#fff'});n.textContent=text;rulerLayer.append(n);}
$('labRuler').onclick=()=>{if(world||spaceCharge)return;clearBallMarquee();if(rulerOn)clearRuler();else{rulerOn=true;markMode='';markSelected=-1;selected=null;fineOpen=false;}shelf();draw();$('labStatus').textContent=rulerOn?'Выберите шар и лузу или отметку. При перемещении — шаг '+ballSpec.diameterMm+' мм.':'Линейка отключена.';};
function coords(b){return [field.x+b.x*S,field.y+b.y*S];}function point(e,node=svg){return new DOMPoint(e.clientX,e.clientY).matrixTransform(node.getScreenCTM().inverse());}
function stop(){cancelFavoriteStart();coachAwaitingAim=false;releaseTargetAimLock();trainingRailReview.clear();clearRetryCut();if(drag){cancelBallHold();drag.held=true;}stopAutoPyramid();if(quickZoneMode){quickZoneMode=false;markMode='';markSelected=-1;}railPracticeKey=null;clearTrainingPlacement();clearCueTransfer();forgetReadyPair();hideCueFault();hideDuplet();hideVocabulary();soundPanel?.cancelApplause();trainingDrill.pause();trainingTray.pause();trainingTrayUI.cancel();fineContactPreview=false;clearBallMarquee();clearParkedTableCue();cancelBallTaps();cancelSandboxDrag();releaseCueAimLock();stopCueMove();fastForward=earlyReplay=null;stopTableStroke();hideReview(true);stopPowerHold();pocketPlans.close();strikeUndo=null;clearTimeout(seriesTimer);seriesTimer=0;seriesQueue=[];if(seriesOriginal){lastShot=seriesOriginal.lastShot;lastResult=seriesOriginal.lastResult;seriesOriginal=null;}mouseStroke.cancel(false);setKeyboardMode('aim');motionTrail.clear();closeSettingsPopups();stopAimHold();referenceLab.hide();if(replaying){replaying=false;world=null;lensReview=null;selectReplayFocus(null);hideReplayLenses();clearReplayView();trace=replayTrace??{};replayTrace=null;clock.setRate(replayRateBefore);}cancelCalculation();chalk.clear();pocketLab.hide();theory.hide();clock.reset();analysis.hide();restEnabled=false;cancelDemo();$('labExercisePicker').hidden=true;clearRuler();impactEffects=[];pocketEffects=[];lastBallTap=null;fxLayer.replaceChildren();soundCursor=0;compactTools(false);cancelCharge(true);saveFree();dropFrames.clear();pullDrag=null;if(mode==='free'&&source===null&&storageReady)freeState={layout:JSON.parse(JSON.stringify(layout)),orientations:structuredClone(orientations),trainingMarks:structuredClone(trainingMarks),marks:JSON.parse(JSON.stringify(marks)),striker:$('labStriker').value,target:$('labTarget').value,cut,side,vertical,power:$('labPower').value,angle:heading*180/Math.PI};cancelAnimationFrame(raf);raf=0;last=null;acc=0;if(world?.running)world.running=false;wasRunning=false;}
function readFree(){try{const v=JSON.parse(localStorage.getItem(FREE)||'null');if(!v||!v.layout||!Object.entries(v.layout).every(([k,p])=>keys.includes(k)&&Array.isArray(p)&&p.length===2&&p.every(Number.isFinite)&&p[0]>=field.x&&p[0]<=field.x+field.w&&p[1]>=field.y&&p[1]<=field.y+field.h))return null;if(snapshotBallSet(v)!==ballSet){
  const adjusted=fitPositionBallSet(v.layout,field,ballSet);return adjusted?{...v,layout:adjusted,ballSet}:null;
 }return v;}catch(_){return null;}}
function saveFree(){if(changingBallSet||!storageReady||mode!=='free'||source!==null||spaceCharge||replaying||world?.running)return;try{const v=JSON.stringify({ballSet,layout,mixedBalls,orientations,trainingMarks,marks,striker:$('labStriker').value,target:$('labTarget').value,cut,side,vertical,power:$('labPower').value,angle:heading*180/Math.PI});if(v!==lastSaved){localStorage.setItem(FREE,v);lastSaved=v;}}catch(_){}}
window.addEventListener('pagehide',saveFree);
function resetPrediction(){cancelCalculation();predicted={};prediction=null;}
function available(){return Object.keys(layout);}
function removableBall(){
 if(sessionType==='training'&&boxedBalls.size)return [...keys].reverse().find(id=>boxedBalls.has(id)&&layout[id])??null;
 if(chosenBall&&layout[chosenBall])return chosenBall;
 if(sessionType!=='training')return null;
 for(let i=keys.length-1;i>0;i--)if(layout[keys[i]])return keys[i];
 return null;
}
function selects(preferred,target){const a=$('labStriker'),b=$('labTarget'),fixed=!!moscowRules(),k=fixed?'cue':preferred??a.value,j=target??b.value;for(const el of [a,b]){el.replaceChildren();if(el===b){const o=document.createElement('option');o.value='';o.textContent='Свободное направление →';el.append(o);}for(const id of available()){if(el===b&&id===a.value||fixed&&el===a&&id!=='cue')continue;const o=document.createElement('option');o.value=id;o.textContent=label(id);el.append(o);}const desired=el===a?k:j;if([...el.options].some(o=>o.value===desired))el.value=desired;}if(!a.value&&available().length)a.value=available()[0];a.dataset.committedCue=a.value;}
function angle(){return heading;}
function curvedAim(){const c=config();return c.cueElevation>0||c.squirtDegrees>0&&Math.abs(side)>1e-8;}function contactGeometry(id,a){
 const radii=hasMixedGeometry()?Object.fromEntries(Object.keys(layout).map(k=>[k,mixedRadius(k)])):null;
 return firstAimContact(layout,id,a,ballRadius,radii);
}
function aimGeometry(){return contactGeometry($('labStriker').value,heading);}let fineContactPreview=false,liveContactKey='',liveContact=null;
function actualGeometry(report){const g=report?.contact;if(!g)return null;return {...g,ghost:coords({x:g.ghost[0],y:g.ghost[1]}),distance:0};}
function displayAimGeometry(angle=heading){
 const straight=contactGeometry($('labStriker').value,angle);
 if(hasMixedGeometry())return straight;
 if(!curvedAim()||cueAimLock?.target)return straight;
 const id=$('labStriker').value,power=Number($('labPower').value);
 if(!layout[id]||power<=0)return straight;
 const params=config(),key=JSON.stringify([layout,id,angle,power,vertical,side,params]);
 if(liveContactKey!==key){
  const contact=cueApproachContact(inputLayout(),id,angle,power,vertical,side,params);
  // A true miss stays a miss; never substitute the uncompensated line for the measured path.
  liveContact=contact?{...contact,ghost:coords({x:contact.ghost[0],y:contact.ghost[1]}),distance:0}:null;
  liveContactKey=key;
 }
 return liveContact;
}
function aimTarget(){return aimGeometry()?.id??null;}
function cutDescription(v){const percent=Math.round(100*(1-Math.abs(v)));return Math.abs(v)<.00001?'В лоб · 100%':(v<0?'Левая':'Правая')+' резка · '+percent+'%';}
let correctionIntent=null;
function correctionContext(striker){return JSON.stringify([layout,striker,mixedBalls,ballSet]);}
function nearbyPocket(){const g=aimGeometry();if(!g)return null;const p=layout[g.id],dir=[p[0]-g.ghost[0],p[1]-g.ghost[1]];return nearestGuidePocket([(p[0]-field.x)/S,(p[1]-field.y)/S],dir,livePocketParams());}
async function choosePocket(id,kind=$('labPocketKind').value,selectedBall=null,cutOnly=false){
 if(hasMixedGeometry()){$('labStatus').textContent='Смешанные размеры: используйте ручной прицел и «Прогноз».';return;}
 if(!aimAssisted()||strokeRun||world?.running||spaceCharge||mouseStroke.active()||replaying||demoRunning)return;prepareAim();const p=pocketDefs.find(p=>p.id===id),striker=$('labStriker').value;if(!p||!layout[striker])return;
 const target=[field.x+p.x*S,field.y+p.y*S],others=available().filter(k=>k!==striker),aimed=aimTarget()??$('labTarget').value,choice=choosePocketTarget(layout,striker,target,heading,ballRadius);
 const k=selectedBall&&others.includes(selectedBall)?selectedBall:others.includes(aimed)?aimed:others.length===1?others[0]:kind==='object'?choice?.id:null;
 const report=msg=>{$('labStatus').textContent=msg;$('labAutoAimStatus').textContent=msg;};
 if(!k){report('Выберите прицельный шар, от которого выполняется удар.');return;}
 if(config().cueElevation>0){report('Для автоприцела опустите кий до 0°; массэ пока не подбирается.');return;}
 const token=++calcEpoch,force=Number($('labPower').value),args=[inputLayout(),striker,k,id,kind,heading,force,vertical,side,config(),!cutOnly&&$('labPocketAdjust').checked];report('Подбор '+(kind==='self'?'свояка':'чужого')+' в выбранную лузу…');let result;
 try{const response=await calculations.request('selected-pocket',args);if(!aimAssisted()||response.cancelled||token!==calcEpoch||world?.running||$('labPanel').hidden)return;result=response.value;}catch(e){if(token===calcEpoch)report(e.message);return;}
 if(!result){goalPocket=goalTarget=null;pocketMode=true;draw();report('Попадание не найдено. Измените силу или винт; их автоподбор можно включить в настройках.');return;}
 fineOpen=false;pocketMode=false;[side,vertical]=tipOffset(result.side,result.vertical);$('labPower').value=result.power;setHeading(result.angle);goalPocket=id;goalTarget=k;goalKind=kind;$('labPocketKind').value=kind;draw();
 report((kind==='self'?'Свояк':'Чужой')+' · '+cutDescription(result.offset)+' · сила '+result.power.toLocaleString('ru-RU')+' · попадание подтверждено моделью. Нажмите «Удар».');svg.focus({preventScroll:true});
}
function inferredCorrectionPockets(g,variantHint=false){
 const p=layout[g?.id],ghost=g?.ghost;if(!p||!ghost)return [];
 const from=[(p[0]-field.x)/S,(p[1]-field.y)/S],dir=[p[0]-ghost[0],p[1]-ghost[1]];
 const id=inferEnterPocket(p,ghost,field,nearestGuidePocket(from,dir,livePocketParams()),variantHint);
 return id?[{id,object:g.id}]:[];
}
let pendingInferredEnter=null;
const spinCorrectionClient=createPhysicsClient(()=>new Worker(new URL('./pocket-plan-worker.js?v=285',import.meta.url),{type:'module'}));
async function correctSpinAim(){
 const status=$('labStatus'),striker=$('labStriker').value,context=correctionContext(striker);
 if(world||strokeRun||spaceCharge||replaying||demoRunning||seriesOriginal||mouseStroke.active()||markMode||rulerOn||
 ['sandbox','auto'].includes(sessionType)||$('labPanel').hidden)return;
 if(hasMixedGeometry()){status.textContent='Доводка пока доступна для шаров одного диаметра.';return;}
 const g=displayAimGeometry(),selected=currentPocketPair(striker),confirmed=correctionIntent?.context===context&&
  Math.abs(normalizeHeading(correctionIntent.heading-heading))<4*Math.PI/180?correctionIntent:null;
 const byCall=goalKind==='object'&&goalPocket&&layout[goalTarget]?{id:goalPocket,object:goalTarget}:null;
 const bySelection=selected&&currentShortcutPocket()?{id:currentShortcutPocket(),object:selected}:null;
 const explicit=bySelection??byCall??(confirmed&&(!selected||selected===confirmed.object)?confirmed:null);
 if(!explicit&&goalKind==='self'&&goalPocket){status.textContent='Выбран свояк. Enter подбирает резку для чужого и не меняет этот прицел.';return;}
 const aimed=g&&(!selected||selected===g.id)?g:selected&&layout[striker]?{id:selected,ghost:layout[striker]}:null;
 const calls=explicit?[explicit]:inferredCorrectionPockets(aimed);
 if(!layout[striker]||available().length<2){
  status.textContent='Для поиска чужого нужны биток и хотя бы один прицельный шар.';return;
 }
 if(!explicit&&!selected){
  // If the current ray does not nominate a pocket, rank direct cuts from
  // the existing cue ball. Never generate a position or promote a self pot.
  const a=layout[striker],ranked=[];
  for(const id of available().filter(id=>id!==striker))for(const p of pocketDefs){
   const b=layout[id],q=coords(p),ax=b[0]-a[0],ay=b[1]-a[1],bx=q[0]-b[0],by=q[1]-b[1];
   const startDist=Math.hypot(ax,ay),endDist=Math.hypot(bx,by),dot=(ax*bx+ay*by)/Math.max(1,startDist*endDist);
   if(dot<=.04)continue;
   ranked.push({id:p.id,object:id,rank:(1-dot)*2+(startDist+endDist)/field.w});
  }
  ranked.sort((a,b)=>a.rank-b.rank);
  for(const candidate of ranked)if(!calls.some(call=>call.id===candidate.id&&call.object===candidate.object))calls.push(candidate);
 }
 if(!calls.length){status.textContent='По направлению выбранного шара нет подходящей лузы. Выберите лузу кликом.';return;}
 const force=Number($('labPower').value);
 if(explicit&&!(force>0)){status.textContent='Сначала выставьте силу удара.';return;}
 const token=++calcEpoch,params=config(),start=heading,v=vertical,h=side;
 if(!explicit)pendingInferredEnter=token;
 const balls=inputLayout();
 const current=()=>token===calcEpoch&&!world&&!strokeRun&&!spaceCharge&&!$('labPanel').hidden&&
  context===correctionContext($('labStriker').value)&&start===heading&&force===Number($('labPower').value)&&
  v===vertical&&h===side&&JSON.stringify(params)===JSON.stringify(config());
 status.textContent=explicit?'Уточняю резку под текущий винт…':selected?'Проверяю лузу по направлению прицельного шара…':'Ищу прямого чужого на этой расстановке…';
 try{
  let call=calls[0];const manual={power:force,vertical:v,side:h};
  const preferred=automaticObjectStroke(ballSpec.radius,cueSpec().tipDiameterMm/1000);
  // A previously called or confirmed pocket is a correction, not a new
  // automatic setup. Only an inferred pocket tries the coaching stroke first.
  const cue=balls.find(b=>b.id===striker);
  const powerFor=call=>objectShotStrength(cue,balls.find(b=>b.id===call.object),pocketGeometry(params).find(p=>p.id===call.id));
  const strength=powerFor(call);
  const attempts=explicit?[manual]:[...strength.powers.map(power=>({...preferred,power,vertical:strength.type==='roll'?.20:preferred.vertical})),manual].filter(a=>a.power>=strength.min);
  const tested=new Set();
  let value=null,settings=null;
  for(const attempt of attempts){
   if(!(attempt.power>0))continue;
   const key=[attempt.power,attempt.vertical,attempt.side].join('/');
   if(tested.has(key))continue;
   tested.add(key);
   const response=await spinCorrectionClient.request('correction',[balls,striker,call.object,call.id,start,attempt.power,attempt.vertical,attempt.side,params]);
   if(response.cancelled||!current())return;
   if(response.value&&currentRailPower(response.value.angle,attempt.side)>=attempt.power){
    if(attempt!==manual&&params.railCueAssist&&accessibleTip(cue,response.value.angle,attempt.side,attempt.vertical,params).limited)continue;
    value=response.value;settings=attempt;break;
   }
  }
  // If the default or current stroke is too weak, try the same selected
  // shot solver as the pocket menu, but do not accept a bank, kiss or
  // a different first contact. The explicit correction remains unchanged.
  if(!value&&!explicit){
   const response=await calculations.request('selected-pocket',[balls,striker,call.object,call.id,'object',
    start,strength.powers[0],strength.type==='roll'?.20:preferred.vertical,preferred.side,params,true,{directOnly:true}]);
   if(response.cancelled||!current())return;
   const candidate=response.value;
   if(candidate&&candidate.power>=strength.min&&currentRailPower(candidate.angle,candidate.side)>=candidate.power&&
      (!params.railCueAssist||!accessibleTip(cue,candidate.angle,candidate.side,candidate.vertical,params).limited)){
    value=candidate;settings=candidate;
   }
  }
  if(!value&&!explicit&&!selected)for(const next of calls.slice(1)){
   const nextStrength=powerFor(next);
   const response=await calculations.request('selected-pocket',[balls,striker,next.object,next.id,'object',
    start,nextStrength.powers[0],nextStrength.type==='roll'?.20:preferred.vertical,preferred.side,params,true,{directOnly:true}]);
   if(response.cancelled||!current())return;
   const candidate=response.value;
   if(candidate&&candidate.power>=nextStrength.min&&currentRailPower(candidate.angle,candidate.side)>=candidate.power&&
      (!params.railCueAssist||!accessibleTip(cue,candidate.angle,candidate.side,candidate.vertical,params).limited)){
    call=next;value=candidate;settings=candidate;break;
   }
  }
  if(!value){status.textContent=explicit?'Небольшой поправки не хватило. Сила, точка и прицел не изменены.':
   selected?'По этому направлению не подтвердилось забитие. Сила, точка и прицел не изменены.':
   'В этой расстановке расчёт не подтвердил прямого чужого. Шары и прицел не изменены.';return;}
  const changed=settings.power!==force||settings.vertical!==v||settings.side!==h;
  prepareAim();heading=normalizeHeading(value.angle);fineContactPreview=false;lastResult=null;
  if(changed){
   $('labPower').value=settings.power;[side,vertical]=tipOffset(settings.side,settings.vertical);
  }
  chosenBall=call.object;goalPocket=call.id;goalTarget=call.object;goalKind='object';pocketMode=false;
  cut=value.offset;$('labCut').value=cut;$('labAngle').value=(heading*180/Math.PI).toFixed(3);
  $('labTarget').value=call.object;$('labPocketKind').value='object';
  resetPrediction();acceptedPocketPlan=pocketPlanKey(settings.power);
  correctionIntent={...call,context,heading};
  draw();status.textContent=(Math.abs(normalizeHeading(value.angle-start))<1e-6?'Поправка не нужна':'Резка скорректирована')+
   ' · попадание подтверждено расчётом · '+(explicit?'':'выбрана ')+pocketLabel(call.id)+(changed?
    '. Настройки изменены: сила '+settings.power.toLocaleString('ru-RU')+' · точка '+(-settings.vertical*ballSpec.radius*1000).toLocaleString('ru-RU',{maximumFractionDigits:2})+' мм ниже центра, без бокового.':
    '. Сила и точка не изменены.');
 }catch(_){if(token===calcEpoch)status.textContent='Не удалось рассчитать поправку. Прицел не изменён.';}
 finally{if(pendingInferredEnter===token)pendingInferredEnter=null;}
}
let powerHeld=null,powerRaf=0;
function stopPowerHold(){
 if(!powerHeld)return;
 powerHeld=null;cancelAnimationFrame(powerRaf);powerRaf=0;
 $('labPanel').classList.remove('labPowerHolding');
}
function startPowerHold(key,action,fine){
 if(mouseStroke.active()||strokeRun||world?.running||spaceCharge||replaying||demoRunning||seriesOriginal||!available().length||document.querySelector('dialog[open]'))return;
 stopAimHold();stopPowerHold();prepareAim();resetPrediction();
 const base=Number($('labPower').value);
 const hold={key,action,fine,base,start:performance.now(),lastDraw:-Infinity,travel:0,integrated:0};
 powerHeld=hold;$('labPanel').classList.add('labPowerHolding');
 function frame(now){
  if(powerHeld!==hold)return;
  if($('labPanel').hidden||activeKeyboardMode!=='aim'||world||strokeRun||spaceCharge||mouseStroke.active()||document.querySelector('dialog[open]')){stopPowerHold();return;}
  integratePowerHold(hold,now);
  if(now-hold.lastDraw>=21){
   const value=clamp(Math.round((hold.base+action.delta+action.direction*hold.travel)*100)/100,0,currentRailPower());
   if(value!==Number($('labPower').value)){
    $('labPower').value=value;goalPocket=goalTarget=null;hold.lastDraw=now;draw();
    $('labStatus').textContent='Сила удара: '+value.toFixed(2)+' · прицел не меняется';
   }
   if((value===currentRailPower()&&action.direction>0)||(value===0&&action.direction<0)){stopPowerHold();return;}
  }
  powerRaf=requestAnimationFrame(frame);
 }
 frame(hold.start);
}
function integratePowerHold(hold,now){
 const distance=powerHoldTravel(now-hold.start);
 if(distance<=hold.integrated)return;
 hold.travel+=(distance-hold.integrated)*(hold.fine?.25:1);
 hold.integrated=distance;
}
function updatePowerHoldShift(e){
 if(e.key!=='Shift'||!powerHeld||powerHeld.fine===e.shiftKey)return;
 integratePowerHold(powerHeld,performance.now());
 powerHeld.fine=e.shiftKey;
}
const keyboardMoveBlockedFocus='input,textarea,select,[contenteditable]:not([contenteditable=false]),[role="textbox"]';
let cueMoveHeld=null,cueMoveRaf=0,cueAimLock=null,lastLockPointer=null;
const lockedArrows={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]};
let targetLockPressed=false,targetAimLock=null,targetLockGesture=null,suppressTargetClick=false;
const targetLockHint=()=>userHotkeys?.hint('labTargetAimLock')||'X / Ч';
function targetAimLockBlocked(){
 return sessionType!=='training'||cueMoveBlocked()||markMode||rulerOn||selected||pocketMode||boxedBalls.size>0;
}
function releaseTargetAimLock(){
 targetLockPressed=false;targetAimLock=null;
 if(targetLockGesture){
  const {id}=targetLockGesture;
  targetLockGesture=null;suppressTargetClick=true;
  if(svg.hasPointerCapture(id))svg.releasePointerCapture(id);
 }
 if(svg.dataset.targetAimLock!==undefined){
  delete svg.dataset.targetAimLock;
  if($('labStatus').textContent.startsWith(targetLockHint()+' ·'))$('labStatus').textContent='Фиксация резки снята.';
 }
}
function beginTargetAimLock(){
 releaseCueAimLock();stopAimHold();stopPowerHold();stopCueMove();cancelBallTaps();
 const striker=$('labStriker').value,target=$('labTarget').value,g=displayAimGeometry();
 const valid=!!(target&&target!==striker&&layout[striker]&&layout[target]&&g?.id===target&&Number.isFinite(g.offset)&&Math.abs(g.offset)<.995);
 targetLockPressed=true;
 if(valid){targetAimLock={striker,target,offset:g.offset};svg.dataset.targetAimLock=target;}
 $('labStatus').textContent=targetLockHint()+' · '+(valid?'Резка зафиксирована: '+label(target)+' · '+cutDescription(g.offset):'Сначала наведите кий на выбранный прицельный шар.');
}
function lockedTargetHeading(lock,p){
 const {striker,target,offset}=lock,from=layout[striker],r=mixedRadius(striker),rt=mixedRadius(target),d=Math.hypot(p[0]-from[0],p[1]-from[1]);
 if(d<r+rt-1e-8)return null;
 const direction=cutAim(from,p,r,offset,rt),radii=Object.fromEntries(Object.keys(layout).map(k=>[k,mixedRadius(k)])),next={...layout,[target]:p};
 if(!curvedAim()||hasMixedGeometry()){
  const contact=firstAimContact(next,striker,direction.angle,ballRadius,radii);
  return contact?.id===target&&Math.abs(contact.offset-offset)<1e-6?direction.angle:null;
 }
 const input=Object.entries(next).map(([id,q])=>physicalEntry(id,q));
 const configNow=config(),power=Number($('labPower').value);
 const cue=input.find(b=>b.id===striker),gap=Math.hypot(direction.ghost[0]-from[0],direction.ghost[1]-from[1])/S;
 let a=compensateCueHeading(cue,direction.angle,gap,power,vertical,side,configNow),below=null,above=null,best=null;
 for(let i=0;i<8;i++){
  const contact=cueApproachContact(input,striker,a,power,vertical,side,configNow);
  if(contact?.id!==target)return null;
  const error=offset-contact.offset,miss=Math.abs(error);
  if(miss<.00075)return a;
  if(Math.abs(offset)<.005||Math.sign(contact.offset)===Math.sign(offset)){
   if(!best||miss<best.miss)best={a,miss};
  }
  if(error>0)below=a;else above=a;
  a=below!==null&&above!==null?(below+above)/2:a+Math.asin(clamp(error*(r+rt)/d,-1,1));
 }
 // A discrete collision step can make the measured offset jump across
 // the exact value. Accept the closest verified angle within one cut
 // percentage point, without ever swapping side or first contact.
 return best?.miss<.009?best.a:null;
}
document.addEventListener('keydown',e=>{
 if(e.defaultPrevented||e.isComposing)return;
 if(targetLockPressed&&e.key==='Escape'){consume(e);releaseTargetAimLock();return;}
 if(userHotkeys?.matches('labTargetAimLock',e)&&!e.altKey&&!e.ctrlKey&&!e.metaKey&&!e.shiftKey){
  if(targetLockPressed){consume(e);return;}
  if(targetAimLockBlocked()||e.target?.closest?.(keyboardMoveBlockedFocus+',a[href],summary'))return;
  consume(e);if(!e.repeat)beginTargetAimLock();
 }else if(targetLockPressed&&!e.altKey&&!e.ctrlKey&&!e.metaKey&&e.key!=='Tab')consume(e);
},true);
document.addEventListener('keyup',e=>{
 if(userHotkeys?.matches('labTargetAimLock',e))releaseTargetAimLock();
},true);
window.addEventListener('blur',releaseTargetAimLock);
document.addEventListener('visibilitychange',()=>{if(document.hidden)releaseTargetAimLock();});
document.addEventListener('focusin',e=>{if(targetLockPressed&&e.target!==svg)releaseTargetAimLock();});
svg.addEventListener('pointerdown',e=>{
 if(!targetLockPressed){suppressTargetClick=false;return;}
 if(e.pointerType!=='mouse'||e.button!==0||!e.isPrimary)return;
 consume(e);suppressTargetClick=true;
 if(targetAimLockBlocked()){releaseTargetAimLock();return;}
 const pos=point(e),lock=targetAimLock;
 if(!lock||ballAtPointer(e,pos)!==lock.target||targetLockGesture)return;
 svg.focus({preventScroll:true});
 const q=layout[lock.target];
 targetLockGesture={id:e.pointerId,x:e.clientX,y:e.clientY,dx:q[0]-pos.x,dy:q[1]-pos.y,moved:false};
 svg.setPointerCapture(e.pointerId);
},true);
svg.addEventListener('pointermove',e=>{
 const dragTarget=targetLockGesture,lock=targetAimLock;
 if(!dragTarget||e.pointerId!==dragTarget.id)return;
 consume(e);
 if(!lock||!(e.buttons&1)||targetAimLockBlocked()||$('labStriker').value!==lock.striker||$('labTarget').value!==lock.target||!layout[lock.striker]||!layout[lock.target]){
  releaseTargetAimLock();return;
 }
 if(!dragTarget.moved&&Math.hypot(e.clientX-dragTarget.x,e.clientY-dragTarget.y)<3)return;
 dragTarget.moved=true;
 const pos=point(e),r=mixedRadius(lock.target);
 const p=[clamp(pos.x+dragTarget.dx,field.x+r,field.x+field.w-r),clamp(pos.y+dragTarget.dy,field.y+r,field.y+field.h-r)];
 if(Math.hypot(layout[lock.target][0]-p[0],layout[lock.target][1]-p[1])<.001)return;
 const a=lockedTargetHeading(lock,p);
 if(a===null||!modify(lock.target,{x:p[0],y:p[1]})){
  $('labStatus').textContent=targetLockHint()+' · Эта позиция занята или закрывает выбранную резку.';
  return;
 }
 heading=normalizeHeading(a);cut=lock.offset;goalTarget=null;fineContactPreview=false;
 $('labAngle').value=(heading*180/Math.PI).toFixed(3);
 draw();$('labStatus').textContent=targetLockHint()+' · Резка зафиксирована: '+label(lock.target)+' · '+cutDescription(lock.offset);
},true);
for(const type of ['pointerup','pointercancel','lostpointercapture'])svg.addEventListener(type,e=>{
 if(targetLockGesture?.id!==e.pointerId)return;
 targetLockGesture=null;suppressTargetClick=true;consume(e);
},true);
for(const type of ['click','dblclick','contextmenu'])svg.addEventListener(type,e=>{
 if(targetLockPressed||suppressTargetClick)consume(e);
},true);

function releaseCueAimLock(){
 if(!cueAimLock)return;
 const active=cueAimLock;cueAimLock=null;
 if(cueMoveHeld?.lock===active)stopCueMove();
 svg.classList.remove('cueAimLocked');
 if($('labStatus').textContent.startsWith('Z ·'))$('labStatus').textContent='Фиксация резки снята.';
}
function engageCueAimLock(){
 if(!canPlaceBalls()||cueMoveBlocked()||markMode||rulerOn||selected)return;
 stopAimHold();stopPowerHold();stopCueMove();
 const k=$('labStriker').value,g=aimGeometry();
 const target=$('labTarget').value||g?.id,offset=g&&target===g.id?g.offset:cut;
 cueAimLock={k,target:layout[target]&&layout[k]&&target!==k&&Number.isFinite(offset)?target:null,offset,pointer:lastLockPointer};
 if(cueAimLock.target)svg.classList.add('cueAimLocked');
 $('labStatus').textContent=cueAimLock.target?'Z · Резка зафиксирована: '+label(target)+' · '+cutDescription(offset):'Z · Сначала наведите кий на прицельный шар.';
}
function placeLockedCue(lock,vector,distance){
 if(cueAimLock!==lock||cueMoveBlocked()||$('labStriker').value!==lock.k||!layout[lock.k]||!layout[lock.target])return false;
 const p=cueBallKeyboardPosition(layout[lock.k],vector,distance,field,ballRadius,Object.entries(layout).filter(([id])=>id!==lock.k).map(([,q])=>q));
 if(!p)return false;
 const a=headingForLockedCut(p,layout[lock.target],ballRadius,lock.offset);
 if(a===null)return false;
 const g=firstAimContact({...layout,[lock.k]:p},lock.k,a,ballRadius);
 // Never silently jump to another first contact when an intervening ball blocks the locked target.
 if(g?.id!==lock.target||Math.abs(g.offset-lock.offset)>1e-6){
  $('labStatus').textContent='Z · Другой шар закрывает выбранную резку.';
  return false;
 }
 if(!modify(lock.k,{x:p[0],y:p[1]}))return false;
 heading=normalizeHeading(a);cut=lock.offset;goalTarget=null;
 $('labTarget').value=lock.target;$('labAngle').value=(heading*180/Math.PI).toFixed(3);
 draw();$('labStatus').textContent='Z · Резка зафиксирована: '+label(lock.target)+' · '+cutDescription(lock.offset);
 return true;
}
svg.addEventListener('pointermove',e=>{
 if(e.pointerType!=='mouse')return;
 const v=point(e),p=[v.x,v.y],lock=cueAimLock;
 lastLockPointer=p;
 if(!lock)return;
 if(cueMoveBlocked()){releaseCueAimLock();return;}
 const previous=lock.pointer;lock.pointer=p;
 if(!previous||!lock.target)return;
 if(cueMoveHeld?.lock===lock)stopCueMove();
 placeLockedCue(lock,[p[0]-previous[0],p[1]-previous[1]],1);
},true);
svg.addEventListener('pointerleave',()=>{lastLockPointer=null;if(cueAimLock)cueAimLock.pointer=null;});
document.addEventListener('focusin',e=>{
 if(cueAimLock&&e.target?.closest?.(keyboardMoveBlockedFocus+',dialog,[role="dialog"]'))releaseCueAimLock();
});
for(const type of ['pointerdown','click','dblclick','contextmenu'])svg.addEventListener(type,e=>{
 if(cueAimLock){if(cueMoveBlocked()){releaseCueAimLock();return;}consume(e);}
},true);
function stopCueMove(){
 if(!cueMoveHeld)return;
 cueMoveHeld=null;cancelAnimationFrame(cueMoveRaf);cueMoveRaf=0;
}
function cueMoveBlocked(){
 return !canPlaceBalls()||$('labPanel').hidden||document.hidden||strokeRun||world||spaceCharge||replaying||demoRunning||seriesOriginal||drag||aimDrag||tableStroke||ballMarquee||markDrag||mouseStroke.active()||document.activeElement?.closest(keyboardMoveBlockedFocus)||document.querySelector('dialog[open],[role="dialog"]:not([hidden])');
}
function startCueMove(key,vector,lock=null){
 stopCueMove();
 const k=$('labStriker').value;
 if(!layout[k]||cueMoveBlocked()||lock&&!lock.target)return;
 const start=performance.now(),hold={key,k,lock,at:start,lastDraw:start-32};
 cueMoveHeld=hold;
 function move(distance){
  if(lock)return placeLockedCue(lock,vector,distance*S);
  const p=cueBallKeyboardPosition(layout[k],vector,distance*S,field,ballRadius,Object.entries(layout).filter(([id])=>id!==k).map(([,q])=>q));
  if(!p||!modify(k,{x:p[0],y:p[1]}))return false;
  goalTarget=null;draw();$('labStatus').textContent='Биток в руке · Control + стрелки';
  return true;
 }
 move(.003);
 function frame(now){
  if(cueMoveHeld!==hold)return;
  if((lock?cueAimLock!==lock:activeKeyboardMode!=='cue-move')||cueMoveBlocked()||$('labStriker').value!==k||!layout[k]){if(lock)releaseCueAimLock();else stopCueMove();return;}
  if(now-hold.lastDraw>=26){
   const dt=now-hold.at;hold.at=now;hold.lastDraw=now;
   if(now-start>=125)move(cueBallHoldTravel(now-start,dt));
  }
  cueMoveRaf=requestAnimationFrame(frame);
 }
 cueMoveRaf=requestAnimationFrame(frame);
}
function setKeyboardMode(mode='aim'){if(mode!=='cue-move')stopCueMove();if(activeKeyboardMode===mode)return;activeKeyboardMode=mode;$('labPanel').dataset.keyboardMode=mode;const tip=$('labTipModeHint'),power=$('labPowerModeHint');tip.hidden=mode!=='tip';power.hidden=mode!=='power';if(mode!=='aim'){stopAimHold();stopPowerHold();aimDrag=null;}}
function stopAimHold(){if(!aimHeld)return;aimHeld=null;cancelAnimationFrame(aimRaf);aimRaf=0;if(!$('labPanel').hidden)draw();}
function fineHeading(id,a,sign){
 const g=displayAimGeometry(a),p=layout[id],q=layout[g?.id??$('labTarget').value];
 if(g&&p&&q){
  const next=fineAimOffset(g.offset,sign);
  const oldRay=cutAim(p,q,ballRadius,g.offset).angle,newRay=cutAim(p,q,ballRadius,next).angle;
  // Apply the local angular increment to the cue, not to the already deflected trajectory.
  return normalizeHeading(a+normalizeHeading(newRay-oldRay));
 }
 return normalizeHeading(a+sign*fineAngleStep(ballRadius,p&&q?Math.hypot(q[0]-p[0],q[1]-p[1]):S));
}
function startAimHold(key,fine){
 if(mouseStroke.active())return;stopPowerHold();stopAimHold();
 if(activeKeyboardMode!=='aim'||strokeRun||world?.running||spaceCharge||replaying)return;
 prepareAim();goalPocket=goalTarget=null;
 const sign=key==='ArrowLeft'?-1:1,start=performance.now(),id=$('labStriker').value;
 const damping=aimAssisted()&&$('labGuides').checked&&$('labContactGuides').checked;
 const ctx=damping?aimAssistKey():null,starting=pocketAssistReport?.key===ctx?pocketAssistReport:null;
 const keyboardAdvance=(angle,amount=null)=>{
  const g=contactGeometry(id,angle);
  let desired;
  if(g){
   const from=layout[id],to=layout[g.id],r=mixedRadius(id),r2=mixedRadius(g.id);
   const next=amount===null?Math.round((g.offset+sign*.01)*100)/100:g.offset+sign*amount;
   desired=Math.abs(next)<.995?cutAim(from,to,r,next,r2).angle:
    Math.atan2(to[1]-from[1],to[0]-from[0])+Math.sign(next)*(Math.asin(clamp((r+r2)/Math.hypot(to[0]-from[0],to[1]-from[1]),0,1))+.0001);
  }else desired=angle+sign*(amount===null?.25*Math.PI/180:amount*.65);
  if(!damping)return normalizeHeading(desired);
  const recent=pocketAssistReport?.key===ctx&&pocketAssistReport.pocket?pocketAssistReport:starting;
  return brakeKeyboardPocketStep(angle,desired,a=>{
   const geo=contactGeometry(id,a),target=geo&&layout[geo.id];
   let f=target?pocketMouthBrake([(target[0]-field.x)/S,(target[1]-field.y)/S],
    [target[0]-geo.ghost[0],target[1]-geo.ghost[1]],pocketDefs,mixedRadius(geo.id)/S):1;
   // A current simulated in-off provides a short local detent too. A
   // geometric line alone cannot predict a self pot through a cushion.
   if(recent?.pocket&&recent.ball===id){
    const t=Math.min(1,Math.abs(normalizeHeading(a-recent.heading))/.0045);
    f=Math.min(f,1-.63*(1-t*t*(3-2*t)));
   }
   return f;
  });
 };
 const raw=fine?fineHeading(id,heading,sign):keyboardAdvance(heading);
 const h={key,sign,fine,start,nextFine:start+180};aimHeld=h;aimFrameAt=start;aimDrawAt=0;
 function frame(now){
  if(aimHeld!==h)return;
  if(activeKeyboardMode!=='aim'||$('labPanel').hidden||world||strokeRun||spaceCharge){stopAimHold();return;}
  const dt=aimFrameStep(now-h.start,now-aimFrameAt,false);aimFrameAt=now;
  if(h.fine){
   if(now>=h.nextFine){heading=fineHeading(id,heading,h.sign);h.nextFine=now+80;}
   else{aimRaf=requestAnimationFrame(frame);return;}
  }else{
   h.nextFine=now;
   heading=keyboardAdvance(heading,dt);
  }
  $('labAngle').value=heading*180/Math.PI;
  if(now-aimDrawAt>=24){aimDrawAt=now;draw();}
  aimRaf=requestAnimationFrame(frame);
 }
 setHeading(raw,fine);
 aimRaf=requestAnimationFrame(frame);
}
function normalizeHeading(a){return Math.atan2(Math.sin(a),Math.cos(a));}
function prepareAim(){coachAwaitingAim=false;cancelCalculation();if(world&&!world.running){cancelAnimationFrame(raf);finishShot();}lastResult=null;}
function setHeading(a,micro=false){if(mouseStroke.active()||strokeRun||world?.running||spaceCharge||!Number.isFinite(a))return;prepareAim();fineContactPreview=micro===true;lastResult=null;goalPocket=null;heading=normalizeHeading(a);const g=aimGeometry();if(g)cut=g.offset;else fineOpen=false;$('labTarget').value=g?.id??'';$('labAngle').value=(heading*180/Math.PI).toFixed(3);resetPrediction();draw();}
function selectTarget(k,open=true){const from=layout[$('labStriker').value],to=layout[k];if(!from||!to||k===$('labStriker').value){fineOpen=false;draw();return;}fineOpen=open;const a=Math.atan2(to[1]-from[1],to[0]-from[0]),b=inputLayout().find(b=>b.id===$('labStriker').value);setHeading(curvedAim()&&b?compensateCueHeading(b,a,Math.max(0,(Math.hypot(to[0]-from[0],to[1]-from[1])-mixedRadius($('labStriker').value)-mixedRadius(k))/S),Number($('labPower').value),vertical,side,config()):a);}
function setCut(v,exact=false){const g=aimGeometry(),k=(curvedAim()?$('labTarget').value:g?.id)??$('labTarget').value,p=layout[$('labStriker').value],q=layout[k];if(!p||!q)return;cut=exact?clamp(v,-.99,.99):snapCut(v);const a=cutAim(p,q,mixedRadius($('labStriker').value),cut,mixedRadius(k)),b=inputLayout().find(b=>b.id===$('labStriker').value);setHeading(curvedAim()&&b?compensateCueHeading(b,a.angle,Math.hypot(a.ghost[0]-p[0],a.ghost[1]-p[1])/S,Number($('labPower').value),vertical,side,config()):a.angle);}
const cutPresetButtons=[...($('labCutPresets')?.querySelectorAll('[data-lab-cut-preset]')??[])];
function presetCut(value){
 const [a,b]=String(value).split('/'),overlap=b===undefined?Number(a):Number(a)/Number(b);
 return !Number.isFinite(overlap)||Math.abs(overlap)>1?null:overlap===0?0:Math.sign(overlap)*(1-Math.abs(overlap));
}
function updateCutPresets(geo,busy){
 for(const button of cutPresetButtons){
  const offset=presetCut(button.dataset.labCutPreset);
  button.disabled=busy||!geo||offset===null;
  button.setAttribute('aria-pressed',String(!!geo&&offset!==null&&Math.abs(cut-offset)<.0008));
 }
}
for(const button of cutPresetButtons)button.addEventListener('click',()=>{
 const offset=presetCut(button.dataset.labCutPreset);
 if(offset===null||strokeRun||world||spaceCharge||replaying||demoRunning||seriesOriginal||strikeUndo||mouseStroke.active()||!aimGeometry())return;
 stopAimHold();goalPocket=goalTarget=null;pocketMode=false;setCut(offset,true);
});

const surface=createBallSurfaceRenderer({ns,ballRadius,keys});
const tableMobile=matchMedia('(pointer:coarse) and (max-width:720px), (pointer:coarse) and (max-height:550px) and (max-width:1000px), (pointer:coarse) and (orientation:landscape) and (min-width:721px) and (min-height:551px)');
const mobileLayout=matchMedia('(max-width:720px), (pointer:coarse) and (orientation:landscape) and (max-height:550px) and (max-width:1000px)');
const shortDesktop=matchMedia('(min-width:840px) and (pointer:fine)');
const touchTabletLandscape=matchMedia('(pointer:coarse) and (orientation:landscape) and (min-width:721px) and (min-height:551px)');
const strikeControl=$('labStrike');
const quietRoot=$('labPanel'),quietConsole=quietRoot.querySelector('.labGameBottom');
const phoneChargeView=document.createElement('div');
phoneChargeView.id='labPhoneCharge';phoneChargeView.hidden=true;phoneChargeView.setAttribute('aria-hidden','true');
const phoneChargeLabel=document.createElement('strong'),phoneChargeTrack=document.createElement('div');
phoneChargeTrack.className='labPhoneChargeTrack';phoneChargeView.append(phoneChargeLabel,phoneChargeTrack);quietRoot.append(phoneChargeView);
const hasFloatingPhoneCharge=()=>immersive&&quietRoot.matches('.labPhone.labLandscape:not(.labQuiet)');
function drawPhoneCharge(charge,force){
 const point=charge?.touchPoint;
 if(!point||!hasFloatingPhoneCharge()){phoneChargeView.hidden=true;return;}
 const rect=quietRoot.getBoundingClientRect(),rotated=getComputedStyle(quietRoot).getPropertyValue('--lab-rotated').trim()==='1';
 const rawX=rotated?point.y-rect.top:point.x-rect.left;
 const rawY=rotated?rect.right-point.x:point.y-rect.top;
 const vp=window.visualViewport,vx=vp?.offsetLeft??0,vy=vp?.offsetTop??0;
 const right=vx+(vp?.width??innerWidth),bottom=vy+(vp?.height??innerHeight);
 const minX=Math.max(0,rotated?vy-rect.top:vx-rect.left);
 const maxX=Math.min(quietRoot.clientWidth,rotated?bottom-rect.top:right-rect.left);
 const minY=Math.max(0,rotated?rect.right-right:vy-rect.top);
 const maxY=Math.min(quietRoot.clientHeight,rotated?rect.right-vx:bottom-rect.top);
 const width=Math.max(1,Math.min(176,maxX-minX-20));
 const px=clamp(rawX,minX+width/2+10,maxX-width/2-10);
 // Keep a clear gap above the finger, or flip below near the top edge.
 const above=rawY>=minY+65;
 const py=above?clamp(rawY-20,minY+47,maxY-9):clamp(rawY+28,minY+9,maxY-47);
 phoneChargeView.style.setProperty('--charge-x',px+'px');
 phoneChargeView.style.setProperty('--charge-y',py+'px');
 phoneChargeView.style.setProperty('--charge-width',width+'px');
 phoneChargeView.classList.toggle('chargeBelow',!above);
 phoneChargeView.hidden=false;
 phoneChargeLabel.textContent='Сила '+scaleForce.format(force);
 phoneChargeTrack.style.background=shotPowerMeterGradient(force,0,MAX_POWER,true);
}

svg.parentElement.addEventListener('transitionend',e=>{if(e.target===svg.parentElement&&e.propertyName==='width')scheduleBoardScale();});
const quietShotHome=document.createComment('quiet-shot-home');
strikeControl.before(quietShotHome);
quietConsole.id='labQuietConsole';
let quietTable=false,quietIdle=0,quietTipPointer=null,phoneAimPress=null,phoneTipDrag=null;
const compactQuiet=matchMedia('(min-width:650px) and (min-height:520px)');
quietConsole.insertAdjacentHTML('beforeend',`<section id="labQuietCut" class="labQuietMini" aria-label="Резка">
 <div class="labCutReadouts">
  <output id="labQuietCutValue">—</output>
  <output class="labCutDistanceValue" id="labQuietCutDistanceValue" aria-label="Расстояние между центрами шаров" hidden></output>
 </div>
 </section><section id="labQuietTip" class="labQuietMini" aria-label="Точка на битке">
 <svg id="labQuietTipBall" viewBox="0 0 100 100" role="slider" tabindex="0" aria-label="Точка на битке: стрелки, Home для центра" aria-valuemin="-100" aria-valuemax="100">
 <circle id="labQuietTipPaint" cx="50" cy="50" r="44"/><path d="M50 10v80M10 50h80" stroke="#131a1c" stroke-opacity=".33" fill="none"/>
 <circle id="labQuietTipDot" r="6" fill="#192027" stroke="#fff" stroke-width="2"/>
 </svg></section>`);
$('labQuietActions').insertAdjacentHTML('beforeend',`<div id="labQuietCommandStrip">
 <button id="labQuietCommandToggle" type="button" aria-expanded="false" aria-controls="labQuietCommandPopup" aria-label="Действия стола" title="Действия стола">
  <svg width="17" height="17" viewBox="0 0 16 16" aria-hidden="true"><path d="M2 4h12M2 8h12M2 12h12" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>
 </button>
 <section id="labQuietCommandPopup" aria-label="Действия стола" hidden>
  <div id="labQuietCommandButtons"></div><div id="labQuietCommandShelf"></div>
 </section>
 </div>`);
const quietCutGraphic=$('labCutGraphic').cloneNode(true);
for(const el of [quietCutGraphic,...quietCutGraphic.querySelectorAll('*')]){
 for(const attr of el.attributes)if(attr.value.includes('labCut'))el.setAttribute(attr.name,attr.value.replaceAll('labCut','labQuietCut'));
}
quietCutGraphic.setAttribute('role','slider');quietCutGraphic.setAttribute('tabindex','0');
quietCutGraphic.setAttribute('aria-valuemin','-99');quietCutGraphic.setAttribute('aria-valuemax','99');
$('labQuietCut').prepend(quietCutGraphic);
const cutViews=[$('labCutGraphic'),quietCutGraphic];
const cutPerspectives=cutViews.map(mountCutPerspective);
const cutDistanceOutputs=[$('labCutDistanceValue'),$('labQuietCutDistanceValue')];
const cutBadges=['labCutValue','labQuietCutValue'].map(id=>{
 const badge=$(id),side=document.createElement('small'),percent=document.createElement('span');
 side.className='labCutSideText';badge.replaceChildren(side,percent);
 return {badge,side,percent};
});

const cutProjectionKey='onbill-cut-projection-v1';
let cutView='level';
try{if(localStorage.getItem(cutProjectionKey)==='depth')cutView='depth';}catch(_){}
const cutViewOptions=cutViews.map((graphic,i)=>{
 const group=document.createElement('div');
 group.className='labCutProjection';group.setAttribute('role','radiogroup');group.setAttribute('aria-label','Вид наложения шаров');
 group.innerHTML=`<label title="Центры обоих шаров на одной высоте"><input type="radio" name="labCutView${i}" value="level"> Вровень</label><label title="Вид из-под кия: дальний шар меньше и выше; расстояние между центрами"><input type="radio" name="labCutView${i}" value="depth"> Проекция</label>`;
 graphic.after(group);
 return group;
});
function paintCutView(){
 for(const group of cutViewOptions)for(const radio of group.querySelectorAll('input'))radio.checked=radio.value===cutView;
}
for(const group of cutViewOptions)group.addEventListener('change',e=>{
 if(e.target.type!=='radio'||!e.target.checked)return;
 cutView=e.target.value==='depth'?'depth':'level';
 try{localStorage.setItem(cutProjectionKey,cutView);}catch(_){}
 paintCutView();draw();
});
paintCutView();
function cutGuidePath(x){return 'M'+x+' 83V43';}
const quietCommandStrip=$('labQuietCommandStrip'),quietCommandPopup=$('labQuietCommandPopup'),quietCommandToggle=$('labQuietCommandToggle');
const quietCommandButtons=$('labQuietCommandButtons'),quietCommandShelf=$('labQuietCommandShelf');
const quietCommandHomes=['labQuietHistory','labQuietGuides','labQuietBottom'].map(id=>{
 const el=$(id),home=document.createComment(id+'-home');el.before(home);return [el,home];
});
const quietBallRack=$('labShelf'),quietBallHome=document.createComment('quiet-ball-shelf-home');
quietBallRack.before(quietBallHome);
const quietActionButtons=[
 ['labReadyAll','Готовые расстановки'],
 ['labReset','Вернуть позицию'],
 ['labMixedToggle','Полки комплектов'],
 ['labClear','Очистить стол']
].map(([id,label])=>{
 const button=document.createElement('button');button.type='button';
 button.textContent=label;button.dataset.quietCommand=id;
 button.onclick=()=>{
  const target=$(id);if(!target||target.disabled)return;
  setQuietCommands(false,false);target.click();
  if(id==='labReset'||id==='labClear')svg.focus({preventScroll:true});
 };
 return button;
});
function syncQuietCommands(){
 for(const button of quietActionButtons){
  button.disabled=!!$(button.dataset.quietCommand)?.disabled;
  button.hidden=button.dataset.quietCommand==='labMixedToggle'&&sessionType!=='training';
 }
 quietCommandShelf.hidden=!canPlaceBalls();
}
function setQuietCommands(open,focus=true){
 if(open&&!quietTable)return;
 if(open){
  closeSettingsPopups();closeDeskMenu();syncQuietCommands();
 }else if(quietCommandPopup.hidden)return;
 quietCommandPopup.hidden=!open;
 quietCommandToggle.setAttribute('aria-expanded',String(open));
 if(focus){
  const first=open?quietCommandPopup.querySelector('button:not(:disabled):not([hidden])'):quietCommandToggle;
  first?.focus({preventScroll:true});
 }
}
quietCommandToggle.onclick=()=>setQuietCommands(quietCommandPopup.hidden);
function arrangeQuietCommands(){
 for(const [el,home] of quietCommandHomes){
  if(quietTable&&el.parentElement!==quietCommandButtons)quietCommandButtons.append(el);
  else if(!quietTable&&el.parentElement===quietCommandButtons)home.after(el);
 }
 if(quietTable){
  if(quietBallRack.parentElement!==quietCommandShelf)quietCommandShelf.append(quietBallRack);
  quietCommandButtons.append(...quietActionButtons);
 }else{
  setQuietCommands(false,false);
  if(quietBallRack.parentElement===quietCommandShelf)quietBallHome.after(quietBallRack);
 }
}

const guideSelectors=[$('labGuideMode'),$('labGuideAppearanceMode')],quietGuides=$('labQuietGuides');
let guideMode=readGuideMode(),guideRefreshWithResult=false;
function syncGuideMode(){
 const active=$('labGuides').checked?guideMode:'off';
 for(const select of guideSelectors)if(select.value!==active)select.value=active;
 const titles={off:'выкл.',short:'мини',medium:'средние',full:'полные'};
 quietGuides.replaceChildren(document.createTextNode('Стрелки '),Object.assign(document.createElement('small'),{textContent:titles[active]}));
 quietGuides.setAttribute('aria-label','Стрелки: '+titles[active]+'. Переключить режим');
 quietRoot.dataset.guideMode=active;
}
function setGuideMode(next,redraw=true){
 guideMode=next;$('labGuides').checked=next!=='off';
 if(redraw&&next!=='off'){
  guideRefreshWithResult=true;
  $('labContactGuides').checked=true;$('labRebound').checked=true;
 }
 try{localStorage.setItem('onbill-guide-mode-v2',next);}catch(_){}
 syncGuideMode();if(redraw)draw();
}
setGuideMode(guideMode,false);
for(const select of guideSelectors)select.onchange=()=>setGuideMode(select.value);
function cycleGuideMode(){setGuideMode(GUIDE_MODES[(GUIDE_MODES.indexOf(quietRoot.dataset.guideMode)+1)%GUIDE_MODES.length]);}
quietGuides.onclick=cycleGuideMode;
$('labGuides').addEventListener('change',()=>setGuideMode($('labGuides').checked?(guideMode==='off'?'medium':guideMode):'off'));
function shortGuides(){return guideMode==='short';}
const quietPower=quietConsole.querySelector('.labPullShot'),quietSide=$('labMouseStrokePanel');
const quietParts={Side:quietSide,Power:quietPower};
const quietPinned={Side:false,Power:false};
try{
 const saved=JSON.parse(localStorage.getItem('onbill-quiet-pins-v1'));
 for(const key of Object.keys(quietPinned))quietPinned[key]=saved?.[key]===true;
}catch(_){}
function syncQuietStrike(){
 const dock=$('labQuietStrike'),compact=quietTable&&!compactQuiet.matches&&tableMobile.matches&&!quietRoot.classList.contains('labQuietPower');
 const phone=!quietTable&&mobileLayout.matches&&tableMobile.matches;
 const home=compact?dock:phone?$('labTipPopup'):null;
 // Do not reparent a captured pointer when rotating during a charged stroke.
 if(spaceCharge?.source!=='pointer'){
  if(home&&strikeControl.parentElement!==home){
   if(phone)$('labTipMM').after(strikeControl);else home.append(strikeControl);
   strikeControl.textContent='Удар';
  }else if(!home&&strikeControl.previousSibling!==quietShotHome){
   quietShotHome.after(strikeControl);strikeControl.textContent='▶ Удар';
  }
 }
 dock.hidden=!compact;
}
function setQuietFocus(){
 const part=quietTable?(quietTipPointer!==null?'tip':pullDrag!==null||spaceCharge?'power':''):'';
 if((quietRoot.dataset.quietFocus??'')!==part){
  if(part)quietRoot.dataset.quietFocus=part;else delete quietRoot.dataset.quietFocus;
 }
}
function setQuietDrawer(which,on){
 if(which==='Right'){
  const button=$('labQuietRight'),area=$('labGameTools');
  quietRoot.classList.toggle('labQuietRight',on);
  button.setAttribute('aria-expanded',String(on));
  button.setAttribute('aria-label',(on?'Скрыть':'Показать')+' правую панель');
  button.textContent=quietRoot.classList.contains('labPhone')?(on?'×':'⋯'):(on?'›':'‹');
  if(!on)dockPopup($('labCutPanel'));
  area.inert=quietTable&&!on&&replayDock.hidden;
  if(!on&&replayDock.hidden&&area.contains(document.activeElement))button.focus({preventScroll:true});
  if(!on){quietTipPointer=null;setQuietFocus();}
  return;
 }
 for(const part of which==='Bottom'?Object.keys(quietParts):[which]){
  const area=quietParts[part],button=$('labQuietBottom');
  quietRoot.classList.toggle('labQuiet'+part,on);
  area.inert=quietTable&&!on&&!compactQuiet.matches;
  if(!on){
   if(part==='Side')closePopup('labStrokeDetails');
   area.dispatchEvent(new CustomEvent('onbill:reset-popup',{bubbles:true}));
   if(!compactQuiet.matches&&area.contains(document.activeElement))button.focus({preventScroll:true});
  }
 }
 const any=Object.keys(quietParts).some(key=>quietRoot.classList.contains('labQuiet'+key));
 quietRoot.classList.toggle('labQuietBottom',any);
 const btn=$('labQuietBottom');
 btn.textContent=(any?'Скрыть':'Показать')+' вид сбоку и силу';
 btn.setAttribute('aria-expanded',String(any));
 btn.setAttribute('aria-label',btn.textContent);
 quietConsole.inert=quietTable&&!any&&!compactQuiet.matches;syncQuietStrike();
}
function dismissQuietDrawers(){setQuietDrawer('Right',false);for(const key of Object.keys(quietParts))if(!quietPinned[key])setQuietDrawer(key,false);}
function scheduleQuietIdle(){
 clearTimeout(quietIdle);
 if(!quietTable)return;
 quietIdle=setTimeout(()=>{
  if(!quietTable)return;
  if(quietRoot.dataset.quietFocus||document.querySelector('dialog[open]')||
     (matchMedia('(hover:hover)').matches&&document.querySelector('#labGameTools:hover,#labQuietConsole:hover'))){
   scheduleQuietIdle();return;
  }
  dismissQuietDrawers();
 },10000);
}
function syncQuietPins(){
 for(const [key,name] of [['Side','вид кия'],['Power','шкалу удара']]){
  const button=$('labQuietPin'+key),pinned=quietPinned[key];
  button.hidden=!quietTable;button.setAttribute('aria-pressed',String(pinned));
  button.title=(pinned?'Открепить ':'Закрепить ')+name;button.setAttribute('aria-label',button.title);
 }
}
let quietShortcutFromWindow=false;
function toggleQuietTableShortcut(){
 if(quietTable){const restoreWindow=quietShortcutFromWindow;setQuietTable(false);if(restoreWindow)exitImmersive();return;}
 if(spaceCharge?.source==='pointer'||sessionType==='auto')return;
 quietShortcutFromWindow=!immersive;
 if(!immersive)void openImmersive();
 setQuietTable(true);
}
function setQuietTable(on){
 if(on&&(!immersive||spaceCharge?.source==='pointer'))return;
 if(quietTable===on)return;
 if(drag){cancelBallHold();drag.held=true;}
 if(!on){quietShortcutFromWindow=false;closePhoneTip();endPhoneAimPress();}
 clearCueTransfer();
 if(spaceCharge)cancelCharge(true);
 closeSettingsPopups();closeDeskMenu();revealDeskHeader(false);
 quietTable=on;syncPhoneModesHost();boardZoom?.sync();quietRoot.classList.toggle('labQuiet',on);arrangeQuietCommands();syncQuietPins();
 $('labQuietActions').hidden=!on;
 setQuietDrawer('Right',false);setQuietDrawer('Bottom',false);
 if(on)for(const key of Object.keys(quietParts))if(quietPinned[key])setQuietDrawer(key,true);
 scheduleQuietIdle();
 if(on){quietConsole.scrollTop=0;deskLower.scrollTop=0;}
 for(const id of ['labQuietToggle','labQuietToggleMobile'])$(id).setAttribute('aria-pressed',String(on));
 scheduleBoardScale();svg.focus({preventScroll:true});draw();
}
for(const id of ['labQuietToggle','labQuietToggleMobile'])$(id).onclick=()=>setQuietTable(true);
$('labQuietMenu').onclick=()=>{setQuietCommands(false,false);closePopup('labPhoneModes');deskMenuOpen.click();};
$('labQuietClose').onclick=()=>exitImmersive(true,true);
$('labQuietBack').onclick=()=>$('labShotBack').click();
$('labQuietForward').onclick=()=>$('labShotForward').click();
$('labQuietReplay').onclick=()=>(replaying||lastShot?.execution?.handThrow||!review||reviewBox.hidden?$('labReplay'):$('labMissReplay')).click();
for(const which of ['Right','Bottom']){
 const button=$('labQuiet'+which),toggle=()=>{setQuietDrawer(which,!quietRoot.classList.contains('labQuiet'+which));scheduleQuietIdle();};
 let touch=null,handled=null;
 // A browser can suppress the compatibility click following a captured
 // drag on the tip selector. Use a genuine stationary touch-up directly.
 button.addEventListener('pointerdown',e=>{
  if(e.pointerType==='touch'&&quietTable&&quietRoot.classList.contains('labPhone'))touch={id:e.pointerId,x:e.clientX,y:e.clientY};
 });
 button.addEventListener('pointerup',e=>{
  if(touch?.id!==e.pointerId)return;
  const start=touch;touch=null;
  if(Math.hypot(e.clientX-start.x,e.clientY-start.y)>10||!button.contains(document.elementFromPoint(e.clientX,e.clientY)))return;
  handled={id:e.pointerId,time:performance.now()};toggle();
 });
 button.addEventListener('pointercancel',e=>{if(touch?.id===e.pointerId)touch=null;});
 button.onclick=e=>{
  if(handled&&e.detail&&performance.now()-handled.time<700&&
     (e.pointerType==='touch'||e.pointerId===handled.id||!e.pointerType))return;
  toggle();
 };
}
for(const key of Object.keys(quietParts))$('labQuietPin'+key).onclick=()=>{
 quietPinned[key]=!quietPinned[key];syncQuietPins();
 try{localStorage.setItem('onbill-quiet-pins-v1',JSON.stringify(quietPinned));}catch(_){}
 scheduleQuietIdle();svg.focus({preventScroll:true});
};
document.addEventListener('pointerdown',e=>{
 if(!quietTable||e.button!==0||!(e.target instanceof Element))return;
 if(!quietCommandStrip.contains(e.target))setQuietCommands(false,false);
 if(document.querySelector('dialog[open]')||e.target.closest('#labQuietActions,#labQuietConsole,#labGameTools,#labMixedShelf,#labExtras,#labClothMenu,#labStrokeDetails,#labHotkeys,#labAnchorMenu,#labPocketPlans')){scheduleQuietIdle();return;}
 dismissQuietDrawers();
},true);
for(const event of ['pointerup','pointercancel','lostpointercapture'])document.addEventListener(event,e=>{
 if(quietTipPointer!==e.pointerId)return;quietTipPointer=null;setQuietFocus();scheduleQuietIdle();
},true);
window.addEventListener('blur',()=>{quietTipPointer=null;setQuietFocus();});
function updatePowerCaption(){
 const touch=tableMobile.matches,caption=$('labPullCaption');
 const bound=userHotkeys?.hint('labStrike')??'Пробел';
 const short=[bound,userHotkeys?.hint('labStrikeAlt')??''].filter(Boolean).map(key=>key.split(' / ')[0]).join(' / ');
 const next=touch?(spaceCharge?'Отпустите для удара':'Держите кнопку «Удар»'):'Шкала набора силы';
 const hint=$('labPowerKeyHint'),keysHint=spaceCharge?'Отпустите для удара':short?short+' — удар':'Нажмите «Удар»';
 caption.classList.toggle('labGlassCaption',!touch);
 if(caption.textContent!==next)caption.textContent=next;
 if(hint.textContent!==keysHint)hint.textContent=keysHint;
 if(hasFloatingPhoneCharge()){
  const label='Сила '+scaleForce.format(Number($('labPower').value));
  strikeControl.dataset.phoneForce=label;
  strikeControl.setAttribute('aria-label','Удар · '+label);
 }else if(strikeControl.hasAttribute('data-phone-force')){
  delete strikeControl.dataset.phoneForce;
  strikeControl.removeAttribute('aria-label');
 }
 if(quietTable){
  strikeControl.style.setProperty('--quiet-charge',(spaceCharge?Number($('labPower').value)/MAX_POWER*100:0)+'%');
 }
}
function syncTouchPower(){
 const root=$('labPanel'),touch=tableMobile.matches;
 root.classList.toggle('labTouchPower',touch);
 const hint=[userHotkeys?.hint('labStrike')??'Пробел',userHotkeys?.hint('labStrikeAlt')??''].filter(Boolean).join(' или ');
 const shortcut=[userHotkeys?.code('labStrike')??'Space',userHotkeys?.code('labStrikeAlt')??''].filter(Boolean).map(code=>code.replace(/^Key|^Digit/,'')).join(' ');
 strikeControl.dataset.customShortcut=hint;
 strikeControl.title=touch?'Касание — удар с текущей силой. Держите кнопку «Удар», чтобы набрать силу.':
   'Короткое нажатие — удар с выставленной силой; удержание — набрать силу.'+(hint?' · '+hint:'');
 if(touch||!shortcut)strikeControl.removeAttribute('aria-keyshortcuts');
 else strikeControl.setAttribute('aria-keyshortcuts',shortcut);

 updatePowerCaption();
}
let scaleFrame=0,lastBoardScale='';
function syncBoardScale(){
 scaleFrame=0;
 const root=$('labPanel'),mobile=mobileLayout.matches,wrap=svg.parentElement;
 root.classList.toggle('labPhone',mobile);if(!mobile){closePhoneTip();endPhoneAimPress();}syncTouchPower();$('labQuietToggleMobile').hidden=!immersive||(!tableMobile.matches&&shortDesktop.matches&&!mobile);syncQuietStrike();
 if(root.classList.contains('labLandscape')){
  const host=touchTabletLandscape.matches?$('labMobileSetupNav'):$('labLandscapeDock');
  if(favorites.controls.parentElement!==host)host.append(favorites.controls);
 }
 const fit=shortDesktop.matches&&!mobile&&!root.hidden,pinned=fit&&immersive;
 root.classList.toggle('labFitDesk',fit);
 arrangeWindowDesk(fit&&!immersive&&!tableMobile.matches);
 if(pinned){
  // The unchanging grid lane and the viewport decide the board size. Avoid
  // measuring the controls here: Sandbox and other panels grow independently.
  const left=wrap.parentElement,room=clamp(innerHeight*.20,170,190);
  const height=Math.max(1,Math.floor(Math.min(left.clientWidth*422/764,left.clientHeight-room)));
  const size=height+'px';if(root.style.getPropertyValue('--lab-pinned-board-height')!==size)root.style.setProperty('--lab-pinned-board-height',size);
  root.style.removeProperty('--lab-fit-board');
  updateDeskControlPopups();
 }else if(fit){
  const shot=$('labPanel').querySelector('.labPullShot'),side=$('labMouseStrokePanel');
  const top=wrap.getBoundingClientRect().top+window.scrollY;
  const height=Math.max(150,Math.floor(innerHeight-top-side.offsetHeight-shot.offsetHeight-16));
  const size=height+'px';if(root.style.getPropertyValue('--lab-fit-board')!==size)root.style.setProperty('--lab-fit-board',size);
 }else root.style.removeProperty('--lab-fit-board');
 if(!pinned)root.style.removeProperty('--lab-pinned-board-height');
 const align=quietTable?(!replayDock.hidden?'xMinYMin meet':'xMidYMin meet'):immersive&&tableMobile.matches?'xMinYMin meet':mobile||fit?'xMidYMid meet':'xMinYMid meet';
 if(svg.getAttribute('preserveAspectRatio')!==align)svg.setAttribute('preserveAspectRatio',align);
 if(mobile){if(lastBoardScale!=='mobile'){lastBoardScale='mobile';root.style.removeProperty('--lab-ball-size');root.style.removeProperty('--lab-board-width');}return;}
 const m=svg.getScreenCTM();if(!m||!svg.clientWidth)return;const s=Math.hypot(m.a,m.b)/(boardZoom?.scale()??1);if(!Number.isFinite(s)||s<=0)return;
 const diameter=(2*ballRadius*s).toFixed(1),width=(764*s).toFixed(1),key=diameter+'/'+width;if(key===lastBoardScale)return;
 lastBoardScale=key;root.style.setProperty('--lab-ball-size',diameter+'px');root.style.setProperty('--lab-board-width',width+'px');
}
const favoriteCalculation=createPhysicsClient(()=>new Worker(new URL('./favorite-shot-worker.js?v=sandbox-live',import.meta.url),{type:'module'}));
async function inspectFavoriteOutcome(snap){
 const balls=Object.entries(snap.layout).map(([id,p])=>physicalEntry(id,p,snap.mixedBalls));
 const params={...equipmentPhysics({ballSet:snapshotBallSet(snap)}),...pocketProfileParams(snap.params?.pocketProfile),...snap.params,...snap.execution.params,jawRound:snap.params?.jawRound??0};
 return (await favoriteCalculation.request('favorite',[balls,snap.striker,params,snap.execution])).value;
}
function playFavoriteShot(snap){
 cancelFavoriteStart();unlockAudio();
 const savedSet=snapshotBallSet(snap);
 if(savedSet!==ballSet){
  if(!saveDesktopReload()){$('labStatus').textContent='Не удалось открыть сохранённый комплект шаров.';return;}
  try{
   const state=JSON.parse(sessionStorage.getItem(REFRESH));
   sessionStorage.setItem(REFRESH,JSON.stringify({...state,favoriteLaunch:snap}));
  }catch(_){$('labStatus').textContent='Не удалось подготовить избранный удар.';return;}
  if(!saveBallSet(savedSet)){sessionStorage.removeItem(REFRESH);$('labStatus').textContent='Не удалось открыть сохранённый комплект шаров.';return;}
  changingBallSet=true;reloadSimulator();return;
 }
 if(!restoreWorkspace({...snap,initial:snap.layout}))return;
 historyCursor=shotHistory.length;replaceShotIndex=null;
 if(snap.execution.handThrow&&sessionType!=='sandbox')sessionButtons.find(b=>b.dataset.sessionType==='sandbox')?.click();
 if(!snap.execution.handThrow&&sessionType==='sandbox')sessionButtons.find(b=>b.dataset.sessionType==='training')?.click();
 restEnabled=!!snap.restEnabled;
 svg.focus({preventScroll:true});
 if(!immersive)void openImmersive();
 const waiting=ballAutoState();
 $('labStatus').textContent='Избранный удар · начало через 1 секунду. Esc отменяет.';
 favoriteStartTimer=setTimeout(()=>{
  favoriteStartTimer=0;
  if($('labPanel').hidden||world||strokeRun||spaceCharge||replaying||ballAutoState()!==waiting)return;
  if(snap.execution.handThrow){startSandboxThrow(snap.striker,snap.execution.handThrow,{favorite:snap});return;}
  void executeStrike(snap.held??0,true,snap.execution,null,{favorite:snap});
 },1000);
}
const favorites=mountLabFavoriteShots($('labShotHistory'),{
 parent:$('labPanel'),keys,storage:localStorage,
 notify:text=>{$('labStatus').textContent=text;},
 allowedSave:()=>!strikeUndo&&!strokeRun&&!spaceCharge&&!replaying&&!seriesOriginal&&!demoRunning,
 allowedOpen:()=>!world&&!strikeUndo&&!strokeRun&&!spaceCharge&&!replaying&&!seriesOriginal&&!demoRunning,
 preview:favoritePositionPreview,play:playFavoriteShot,inspectOutcome:inspectFavoriteOutcome,cancelInspection:()=>favoriteCalculation.cancel(),
 replay:snap=>{unlockAudio();replayShot(snap,false,null,null,true);}
});
let trayPrevious=null;
const trainingTrayBusy=()=>!!(world||spaceCharge||strokeRun||strikeUndo||demoRunning||seriesOriginal||tableStroke||mouseStroke.active());
function beginTrainingTray(){
 if(sessionType!=='training'||trainingTrayBusy()){
  $('labStatus').textContent='Новую серию можно начать в тренировке между ударами.';
  return false;
 }
 if(mode!=='training-tray'||!trayPrevious){
  trayPrevious={position:workspaceSnapshot(),mode,source,sourceLayout,sourceText:$('labSource').textContent,
   lastShot,lastResult,trace,restEnabled};
 }
 const captures=[drag?.id,aimDrag?.id,markDrag?.id];
 stop();trainingTray.reset();trainingTrayUI.cancel();trainingTrayUI.clearNotice();
 for(const id of captures)if(Number.isInteger(id)&&svg.hasPointerCapture(id))svg.releasePointerCapture(id);
 svg.classList.remove('cueDragging');
 mode='training-tray';source=sourceLayout=null;masterColors={};
 layout={};mixedBalls={};initial={};orientations={};trainingMarks=[];marks=[];
 selected=chosenBall=null;drag=aimDrag=shelfDrag=null;
 markMode='';markStart=markDrag=null;markSelected=-1;
 lastShot=lastResult=null;world=null;trace={};
 historyCursor=shotHistory.length;replaceShotIndex=null;
 goalPocket=goalTarget=null;goalKind='object';pocketMode=fineOpen=false;
 $('labPocketKind').value='object';
 heading=side=vertical=cut=0;$('labAngle').value=0;$('labCueElevation').value=0;
 cancelAimResult();resetPrediction();selects('','');shelf();
 $('labSource').textContent='Тренировка · серия 4×2';
 const summary=$('labTrainingTrayOpen');
 summary.parentElement.open=true;draw();
 summary.scrollIntoView({block:'nearest'});summary.focus({preventScroll:true});
 $('labStatus').textContent='Новая серия 4×2: поле пустое. Прежнюю расстановку можно вернуть.';
 return true;
}
function restoreBeforeTrainingTray(){
 if(!trayPrevious||mode!=='training-tray'||trainingTrayBusy())return false;
 const previous=trayPrevious,s=previous.position;
 if(!validPosition(s,keys)||snapshotBallSet(s)!==ballSet){
  $('labStatus').textContent='Для возврата расстановки нужен прежний комплект шаров.';
  return false;
 }
 stop();trayPrevious=null;trainingTray.reset();trainingTrayUI.cancel();trainingTrayUI.clearNotice();
 ({mode,source,sourceLayout,lastShot,lastResult,trace,restEnabled}=previous);
 masterColors=mode==='masters'?safeColors(s.masterColors):{};photoPractice=photoContext(s.photoPractice);
 layout=s.layout;mixedBalls=normalizeMixedBalls(s.mixedBalls,layout);initial=s.initial;orientations=s.orientations;marks=s.marks;trainingMarks=s.trainingMarks;
 world=null;selected=chosenBall=null;drag=aimDrag=shelfDrag=null;markMode='';markStart=markDrag=null;markSelected=-1;
 heading=s.heading;side=s.side;vertical=s.vertical;cut=s.cut;
 selects(s.striker,s.target);$('labPower').value=s.power;$('labAngle').value=heading*180/Math.PI;
 $('labReality').value=s.reality;restoreCalibration(s.params);
 for(const [k,id] of [['cueElevation','labCueElevation'],['squirtDegrees','labSquirt'],['rubberCompression','labRubberCompression']])
  restoreNumericControl(id,s.params[k]);
 goalPocket=s.goalPocket??null;goalTarget=s.goalTarget??null;goalKind=s.goalKind??'object';
 $('labPocketKind').value=goalKind;pocketMode=fineOpen=false;
 cancelAimResult();resetPrediction();shelf();
 $('labSource').textContent=previous.sourceText;
 historyCursor=shotHistory.length;replaceShotIndex=null;
 $('labTrainingTray').open=false;
 draw();saveFree();svg.focus({preventScroll:true});
 $('labStatus').textContent='Прежняя расстановка восстановлена. История и избранное на месте.';
 return true;
}
function trainingTrayMissingPair(){
 const pair=trainingTray.active();
 if(!pair||trayPairAvailable(pair,layout))return false;
 $('labStatus').textContent='Серия 4×2: удар не выполнен. Проверьте текущую пару в лотке.';
 return true;
}
const trainingTrayUI=mountTrainingTray($('labTrainingTray'),svg,trainingTray,{
 state:()=>({layout,
  enabled:sessionType==='training'&&mode!=='reference'&&mode!=='demo',
  busy:trainingTrayBusy(),prepared:mode==='training-tray',canRestore:mode==='training-tray'&&!!trayPrevious,
  hideTags:!!world,ballRadius,cueColor:displayedBallColor('cue',cueFinish),cueOnCloth:tableCueSetting.checked}),
 autoSpot:i=>{
  const pad=ballRadius*1.35,safe={x:field.x+pad,y:field.y+pad,w:field.w-2*pad,h:field.h-2*pad};
  return emptyBallSpot(safe,ballRadius,layout,trainingTrayPreferredSpot(i,field));
 },
 keys,valid:p=>p.x>=field.x+ballRadius&&p.x<=field.x+field.w-ballRadius&&
  p.y>=field.y+ballRadius&&p.y<=field.y+field.h-ballRadius&&
  !Object.values(layout).some(q=>Math.hypot(p.x-q[0],p.y-q[1])<2*ballRadius),
 place:(id,p)=>{
  cancelBallTaps();releaseCueAimLock();if(!modify(id,p))return false;
  selected=chosenBall=null;selects();shelf();return true;
 },
 onPlace:()=>{draw();saveFree();},
 aim:pair=>{
  cancelBallTaps();releaseCueAimLock();stopCueMove();stopAimHold();stopPowerHold();pocketPlans.close();
  prepareAim();applyTrainingAim(pair);resetPrediction();draw();saveFree();
 },
 focus:()=>svg.focus({preventScroll:true}),hint:text=>{$('labStatus').textContent=text;},
 onStart:()=>{trainingDrill.pause();trainingPairsUI.render();},beginNew:beginTrainingTray,restorePrevious:restoreBeforeTrainingTray
});
const trainingPairsUI=mountTrainingPairs($('labTrainingPairs'),svg,trainingDrill,{
 state:()=>({layout,striker:$('labStriker').value,target:chosenBall??$('labTarget').value,
  busy:!!(world||spaceCharge||strokeRun||strikeUndo||demoRunning||seriesOriginal||tableStroke||mouseStroke.active()),
  enabled:sessionType==='training'&&mode!=='reference'&&mode!=='demo',
  hideTags:!!world,ballRadius,popupHidden:$('labReadyPositions').hidden}),
 onStart:()=>{trainingTray.pause();trainingTrayUI.cancel();},
 label,aim:pair=>{
  cancelBallTaps();releaseCueAimLock();stopCueMove();stopAimHold();stopPowerHold();pocketPlans.close();
  prepareAim();applyTrainingAim(pair);resetPrediction();draw();saveFree();
 },
 close:()=>closePopup('labReadyPositions'),focus:()=>svg.focus({preventScroll:true}),
 hint:text=>{$('labStatus').textContent=text;}
});
function applyTrainingAim(pair){
 const p=layout[pair.cue],q=layout[pair.target];
 goalPocket=goalTarget=null;goalKind='object';$('labPocketKind').value='object';
 selected=null;chosenBall=pair.target;fineOpen=pocketMode=false;side=vertical=0;cut=0;
 selects(pair.cue,pair.target);
 heading=normalizeHeading(Math.atan2(q[1]-p[1],q[0]-p[0]));$('labAngle').value=heading*180/Math.PI;
}
const deskBottom=$('labPanel').querySelector('.labGameBottom');
const originalControlOrder=[...deskBottom.querySelector(':scope > .labControls').children];
const deskLower=document.createElement('div'),deskBadge=$('labFullscreenVersion'),deskBadgeHome=document.createComment('fullscreen-version-home');
deskLower.id='labDeskToolsScroll';deskLower.className='labDeskLower';deskLower.hidden=true;
deskLower.setAttribute('role','region');deskLower.setAttribute('aria-label','Нижние инструменты стола');
deskLower.addEventListener('scroll',updateDeskControlPopups,{passive:true});
deskBottom.append(deskLower);deskBadge.before(deskBadgeHome);
const deskToolHomes=[...deskBottom.children]
 .filter(node=>node.matches('.labPullShot,.labMouseStrokePanel,.labControls,.labShelfWrap,#labSandboxOptions,#labRouteSequence,#labAutoAimStatus,#labStatus'))
 .map(node=>{const place=document.createComment('lower-desk-tool');node.before(place);return [node,place];});
function arrangeDeskLower(active){
 if(active===!deskLower.hidden)return;
 deskLower.hidden=!active;
 if(active){
  arrangeWindowDesk(false);
  for(const [node] of deskToolHomes)deskLower.append(node);
  $('labFocusBar').prepend(deskBadge);
 }else{
  for(const [node,place] of deskToolHomes)place.after(node);
  deskBadgeHome.after(deskBadge);
 }
}
const gameNav=$('labPanel').querySelector('.labGameNav'),navOrder=[...gameNav.children],quickMobile=$('labMobileQuickActions');
const deskAimToolbar=$('labPanel').querySelector('.labAimToolbar'),deskNavHome=document.createComment('desk-nav-home');
const deskPower=deskBottom.querySelector('.labPullShot'),deskPowerHome=document.createComment('desk-power-home');
const deskProfile=$('labMouseStrokePanel');
gameNav.before(deskNavHome);deskPower.before(deskPowerHome);
for(const button of deskAimToolbar.querySelectorAll('.labRealityModes > button')){
 const full=button.textContent,short=document.createElement('span'),long=document.createElement('span');
 short.className='labWindowModeShort';short.textContent=button.dataset.reality==='realistic'?'Реальный':'Идеал';
 long.className='labWindowModeLong';long.textContent=full;
 button.setAttribute('aria-label',full);short.setAttribute('aria-hidden','true');
 button.replaceChildren(long,short);
}
function arrangeWindowDesk(active){
 if(active===($('labPanel').classList.contains('labWindowDesk')))return;
 $('labPanel').classList.toggle('labWindowDesk',active);
 if(active){
  deskAimToolbar.append(gameNav);
  deskProfile.before(deskPower);
 }else{
  deskNavHome.after(gameNav);
  deskPowerHome.after(deskPower);
 }
}
// Native touch scrolling; wheel deltas refer to this same viewport even
// over interactive descendants such as the SVG and the custom slider.
deskBottom.addEventListener('scroll',updateDeskControlPopups,{passive:true});
let uncancelledDeskWheel=null;
const deskToolsViewport=()=>!deskLower.hidden?deskLower:deskBottom.closest('.labLandscape')?deskBottom:null;
deskBottom.addEventListener('wheel',event=>{
 const viewport=deskToolsViewport();
 if(!viewport||event.defaultPrevented||event.ctrlKey||event.metaKey||event.shiftKey||
    !event.deltaY||Math.abs(event.deltaX)>=Math.abs(event.deltaY)||
    event.target.closest('#labStrokeDetails,#labReadyPositions')||
    viewport.scrollHeight<=viewport.clientHeight)return;
 const unit=event.deltaMode===1?16:event.deltaMode===2?viewport.clientHeight:1;
 const delta=event.deltaY*unit;
 if(event.cancelable){
  uncancelledDeskWheel=null;event.preventDefault();viewport.scrollTop+=delta;return;
 }
 // Some wheel transactions are non-cancelable even when the expected
 // scroll container receives no native movement. Let native scrolling
 // commit first, then apply only deltas whose viewport stayed put.
 if(uncancelledDeskWheel?.viewport===viewport&&viewport.scrollTop===uncancelledDeskWheel.top){
  uncancelledDeskWheel.delta+=delta;return;
 }
 const pending={viewport,top:viewport.scrollTop,delta};uncancelledDeskWheel=pending;
 requestAnimationFrame(()=>requestAnimationFrame(()=>{
  if(uncancelledDeskWheel!==pending)return;
  uncancelledDeskWheel=null;
  if(deskToolsViewport()===viewport&&viewport.scrollTop===pending.top)viewport.scrollTop+=pending.delta;
 }));
},{passive:false});
const phoneDock=$('labLandscapeDock'),phoneModes=$('labPhoneModes'),phoneToggle=$('labPhoneModesToggle');
const phoneModesHome=document.createComment('phone-modes-home'),quietModesToggle=$('labQuietModes');
phoneModes.before(phoneModesHome);
let phoneModesInvoker=null;
function syncPhoneModesHost(){
 const inQuiet=phoneControlsActive&&quietTable;
 if(inQuiet===(phoneModes.parentElement===$('labQuietActions')))return;
 closePopup('labPhoneModes');
 if(inQuiet)$('labQuietActions').append(phoneModes);else phoneModesHome.after(phoneModes);
}
const deskSoundTrigger=gameNav.querySelector('[data-lab-music]');
const phoneGroups=[['.labToolbarSession','labPhoneSessionOptions'],['.labRealityModes','labPhonePhysicsOptions']].map(([selector,destination])=>{
 const node=$('labPanel').querySelector(selector),home=document.createComment('mode-home');
 node.before(home);return {node,home,destination:$(destination)};
});
let phoneControlsActive=false,phoneScrollTop=0;
const phoneTools=$('labGameTools');
function syncPhoneControls(active){
 if(active===phoneControlsActive)return;
 phoneControlsActive=active;syncPhoneModesHost();
 phoneToggle.hidden=!active;
 if(active){
  for(const {node,destination} of phoneGroups)destination.append(node);
  phoneDock.prepend(deskSoundTrigger);
 }else{
  closePopup('labPhoneModes');
  for(const {node,home} of phoneGroups)home.after(node);
  if(deskSoundTrigger.parentElement!==gameNav)gameNav.prepend(deskSoundTrigger);
 }
}
phoneToggle.onclick=quietModesToggle.onclick=e=>{
 phoneModesInvoker=e.currentTarget;if(e.currentTarget===quietModesToggle)closeDeskMenu();
 phoneScrollTop=phoneTools.scrollTop;
 togglePopup('labPhoneModes');
 if(!phoneModes.hidden)(phoneModes.querySelector('button[aria-pressed=true]:not(:disabled)')??$('labPhoneModesClose')).focus({preventScroll:true});
};
function closePhoneModes(){
 const previous=phoneScrollTop;
 closePopup('labPhoneModes');(phoneModesInvoker??phoneToggle).focus({preventScroll:true});
 if(phoneControlsActive)phoneTools.scrollTop=previous;
}
$('labPhoneModesClose').onclick=closePhoneModes;
phoneModes.addEventListener('click',e=>{if(e.target.closest('button:is([data-session-type],[data-reality]):not(:disabled)'))closePhoneModes();});

const mobileActionNames={labRefresh:'Обновить страницу',labClothToggle:'Оформление стола',theme:'Светлая / тёмная тема',
 labSound:'Звуки',labQuickKeys:'Горячие клавиши',labQuickGuides:'Направляющие',labToolsToggle:'Инструменты разметки'};
const mobileActions=navOrder.filter(button=>button.id in mobileActionNames||button.hasAttribute('data-theme-toggle'));
function moveLandscapeActions(on){
 const menu=$('labMenuToggle');menu.textContent=on?'Меню':'☰';menu.setAttribute('aria-label',on?'Открыть меню симулятора':'Меню симулятора');
 if(on){
  dockPopup($('labExtras'));
  for(const button of mobileActions){
   button.dataset.mobileLabel=mobileActionNames[button.id||'theme'];quickMobile.append(button);
  }
  quickMobile.hidden=false;
 }else{
  for(const button of navOrder){if(button.parentElement?.id==='mobileTableDock')continue;gameNav.append(button);delete button.dataset.mobileLabel;}
  quickMobile.hidden=true;
 }
}

function arrangeLandscape(){const active=immersive&&tableMobile.matches,root=$('labPanel');if(root.classList.contains('labLandscape')===active)return;root.classList.toggle('labLandscape',active);moveLandscapeActions(active);const dock=$('labLandscapeDock'),toolsHome=$('labGameTools'),bottom=root.querySelector('.labGameBottom'),controls=bottom.querySelector(':scope > .labControls'),shelfWrap=root.querySelector('.labShelfWrap'),statusNodes=['labRouteSequence','labAutoAimStatus','labStatus'].map($),mobileSetup=$('labMobileSetupNav'),sandboxOptions=$('labSandboxOptions'),sandboxTools=$('labSandboxTools');if(active){mobileSetup.append($('labReadyMount'),$('labShotHistory'));mobileSetup.hidden=false;dockPopup($('labCutPanel'));toolsHome.prepend(root.querySelector('.labGameTop'));dock.prepend(root.querySelector('.labAimToolbar'));const archive=$('labReadyArchiveMobile');archive.append($('labPhotoPosition'),$('labPositionArchive'));archive.hidden=false;dock.append($('labSeriesReplay'));dock.append(sandboxTools,shelfWrap,...statusNodes);}else{const body=root.querySelector('.labGameBody');root.insertBefore(toolsHome.querySelector('.labGameTop'),body);root.insertBefore(dock.querySelector('.labAimToolbar'),body);bottom.scrollTop=0;for(const b of originalControlOrder)controls.append(b);mobileSetup.hidden=true;$('labShotHistory').append($('labSeriesReplay'));$('labReadyArchiveMobile').hidden=true;closePopup('labReadyPositions');bottom.prepend(sandboxOptions);sandboxOptions.append(sandboxTools);bottom.append(shelfWrap,...statusNodes);}}function scheduleBoardScale(){if(!scaleFrame)scaleFrame=requestAnimationFrame(()=>{const active=immersive&&shortDesktop.matches&&!mobileLayout.matches&&!tableMobile.matches&&!$('labPanel').hidden;if(!active)arrangeDeskLower(false);arrangeLandscape();if(active)arrangeDeskLower(true);syncBoardScale();syncPhoneControls(immersive&&tableMobile.matches&&mobileLayout.matches&&!$('labPanel').hidden);positionRailReplay(liveReplay);positionRailReplay(railReplay);positionRailReplay(railNotice);positionRailReplay(cueFaultTag);positionRailReplay(dupletTag);});}if(typeof ResizeObserver!=='undefined'){const ro=new ResizeObserver(scheduleBoardScale);ro.observe(svg);ro.observe($('labMouseStrokePanel'));ro.observe($('labPanel').querySelector('.labPullShot'));ro.observe($('labPanel').querySelector('.labAimToolbar'));}window.addEventListener('resize',scheduleBoardScale,{passive:true});mobileLayout.addEventListener?.('change',scheduleBoardScale);tableMobile.addEventListener?.('change',scheduleBoardScale);scheduleBoardScale();
function shelf(){const root=$('labShelf');root.replaceChildren();const racks=[0,1].map(i=>{const rack=document.createElement('div');rack.className='labWoodRack';rack.setAttribute('aria-label','Полка '+(i+1));root.append(rack);return rack;});for(const k of keys){const b=document.createElement('button');b.type='button';b.className='shelfSlot';b.disabled=!canPlaceBalls()||!!layout[k];b.setAttribute('aria-label',label(k));b.setAttribute('aria-pressed',String(selected===k));const x=document.createElement('span');x.className='shelfBall'+(k==='cue'?' cueBall':'');if(k==='cue'&&mode!=='masters'){x.style.background='none';x.innerHTML='<svg width="100%" height="100%" viewBox="0 0 28 28" aria-hidden="true">'+cueBallPreview(cueFinish,'lab-cue-rack')+'</svg>';}else x.textContent=k==='cue'?'Б':keys.indexOf(k);b.append(x);b.onclick=()=>{if(!canPlaceBalls()||strokeRun||world?.running||spaceCharge)return;markMode='';markSelected=-1;markStart=null;selected=k;renderMarks();shelf();};b.onpointerdown=e=>{if(!b.disabled&&!world?.running&&!spaceCharge){document.getSelection()?.removeAllRanges();shelfDrag={k,id:e.pointerId,x:e.clientX,y:e.clientY};}};racks[Math.floor(keys.indexOf(k)/8)].append(b);}}
// One solver-derived route, no geometric duplicate arrows or stale power previews.
// Interactive aim uses geometric guides and a single asynchronous physical exit, never full predict().
let aimWorker=null,aimWorkerFailed=false,aimPending=null,aimActive=null,aimWanted='',aimResultKey='',aimResult=null,aimResultContext='';
function cancelAimResult(ready){if(aimWorker)aimWorker.terminate();aimWorker=null;aimPending=aimActive=null;aimWanted='';aimResultKey=ready?.key??'';aimResultContext=ready?.context??'';aimResult=ready?.report??null;}
function rememberPocketAssist(key,angle,striker,report){
 if(!aimAssisted())return;
 const pot=relevantPocketPots(report?.pocketPredictions,striker,report?.first).values().next().value;
 pocketAssistReport={key,heading:angle,pocket:pot?.pocket??null,ball:pot?.id,near:isNearPocketAssist(pot)};
}
function pumpAimWorker(){if(aimWorkerFailed||aimActive||!aimPending)return;try{if(!aimWorker){aimWorker=new Worker(new URL('./aim-worker.js?v=280',import.meta.url),{type:'module'});const channel=aimWorker;aimWorker.onmessage=e=>{if(aimWorker!==channel)return;const job=aimActive;aimActive=null;if(job&&e.data.key===job.key){aimResultKey=job.key;aimResultContext=job.context;aimResult=e.data.report??null;
 if(job.key===aimWanted&&job.id===$('labStriker').value&&job.angle===heading&&job.power===Number($('labPower').value)&&job.vertical===vertical&&job.side===side&&
  JSON.stringify(job.layout)===JSON.stringify(inputLayout())){
  const info=aimResult?.exit??aimResult;
  const object=info?.first,hit=info?.pocketPredictions?.find(p=>p.id===object&&p.id!==job.id&&p.pocket);
  if(hit)correctionIntent={id:hit.pocket,object,context:correctionContext(job.id),heading:job.angle};
 }
 if(job.assistKey&&job.key===aimWanted)rememberPocketAssist(job.assistKey,job.angle,job.id,aimResult);
 if(!world&&!prediction&&(!lastResult||guideRefreshWithResult)&&!$('labPanel').hidden)draw();}pumpAimWorker();};aimWorker.onerror=()=>{if(aimWorker!==channel)return;aimWorkerFailed=true;aimActive=aimPending=null;aimWorker?.terminate();aimWorker=null;};}aimActive=aimPending;aimPending=null;aimWorker.postMessage(aimActive);}catch(_){aimWorkerFailed=true;aimActive=aimPending=null;}}
function getExitReport(geo){if(sessionType==='sandbox')return null;const id=$('labStriker').value,force=Number($('labPower').value);if(!layout[id]||force<=0||aimWorkerFailed)return null;const cfg=config(),context=JSON.stringify([layout,mixedBalls,id,geo?.id??null,cfg]),live=!!aimHeld,key=JSON.stringify([context,heading,force,vertical,side,live]);aimWanted=key;if(key===aimResultKey){if(aimAssisted())rememberPocketAssist(aimAssistKey(cfg),heading,id,aimResult);return aimResult;}if(aimActive?.key!==key&&aimPending?.key!==key){aimPending={key,context,layout:inputLayout(),id,target:geo?.id??null,angle:heading,power:force,vertical,side,params:cfg,live,assistKey:aimAssisted()?aimAssistKey(cfg):''};pumpAimWorker();}return aimResult&&aimResultContext===context?{...aimResult,previewStale:true}:null;}
const paintChakWarning=mountChakWarning(svg,field,coords);
let previewNoContact=false;
function drawRoute(geo,addPath,curvedReport=null){
 paintChakWarning(null);
 const routeLabel=$('labRouteSequence');
 previewNoContact=false;routeLabel.textContent='';delete routeLabel.dataset.previewReason;delete routeLabel.dataset.pocketEntry;routeLabel.removeAttribute('title');for(const n of pocketGlows.values()){n.setAttribute('opacity','0');delete n.dataset.pocketPreview;delete n.dataset.nearPocketPreview;}
 for(const {g} of jawForecasts.values()){g.setAttribute('display','none');delete g.dataset.jawSide;delete g.dataset.jawRelation;}
 stopSpot.style.display=objectStopSpot.style.display='none';for(const k of ['labStopReport','labReboundReport','labDrawReport','labFollowReport'])$(k).textContent='';
 if(world||strokeRun||coachAwaitingAim||lastResult&&!guideRefreshWithResult||!$('labGuides').checked||Number($('labPower').value)<=0)return;
 const id=$('labStriker').value,full=prediction?null:curvedAim()?curvedReport:getExitReport(geo),stale=!!full?.previewStale,showRoutes=$('labContactGuides').checked,showRail=$('labRebound').checked;
 if(callouts.chak&&!replaying&&!strokeRun&&!spaceCharge&&!aimHeld){
  if(prediction)paintChakWarning(detectChakChak(prediction.world.events,id));
  else if(!stale)paintChakWarning(full?.chakChak);
 }
 const highlight=(hits,assisted)=>{
  const opacity=$('labReality').value==='realistic'?'.48':'.66';
  for(const [id,entry] of entryTints(hits)){
   const n=pocketGlows.get(id);
   if(n){n.setAttribute('fill',entry==='clean'?'#adf48a':'#ffe9a2');n.setAttribute('opacity',opacity);n.dataset.pocketPreview=entry;}
  }
  for(const pot of assisted.values()){
   const n=pocketGlows.get(pot.pocket);
   if(n&&isNearPocketAssist(pot)){
    n.setAttribute('opacity',$('labReality').value==='realistic'?'.72':'.88');n.dataset.nearPocketPreview='';
   }
   drawForecastJaw(pot);
  }
 };
 const showPreviewReason=(misses,pots,target)=>{
  if(aimHeld||replaying||strokeRun||spaceCharge)return false;
  const goal=goalPocket?{pocket:goalPocket,id:goalKind==='self'?id:goalTarget}:null;
  const miss=previewMissReason(misses,pots,goal,[id,target]);
  if(!miss)return false;
  const reasons={jaw:'отскок от губки',hang:'шар остался в створе',rail:'борт рядом с лузой',short:'шар не докатился'};
  routeLabel.textContent='Прогноз: '+reasons[miss.kind];
  routeLabel.title=label(miss.id)+' · '+pocketLabel(miss.pocket)+' · '+routeLabel.textContent;
  routeLabel.dataset.previewReason=miss.kind;
  return true;
 };
 const shownZones=[];
 const paintZone=(route,contact,showCue=true)=>{
  if(guideMode!=='full'||!$('labStopZone').checked||!showRoutes)return false;
  const z=stopMarker(route,{contact,stale,showCue,radius:ballSpec.radius});if(!z)return false;
  const p=coords({x:z.point[0],y:z.point[1]}),spot=route.kind==='cue'?stopSpot:objectStopSpot,color=masterPaint(route.id);
  for(const [k,v] of Object.entries({cx:p[0],cy:p[1],r:z.radius*S,fill:'url(#lab-'+color+')',stroke:ballEdge[color],
   'data-stop-ball':route.id,'data-stop-ball-color':color}))spot.setAttribute(k,v);
  spot.style.display='';shownZones.push({route,point:z.point});return true;
 };
 const summarizeStops=()=>{
  const number=x=>x.toLocaleString('ru-RU',{minimumFractionDigits:2,maximumFractionDigits:2});
  const stops=shownZones.map(({route,point})=>(route.kind==='cue'?'Биток':'Чужой')+': '+number(point[0])+' × '+number(point[1])+' м (путь '+number(route.distance)+' м)');
  $('labStopReport').textContent=stops.length?'Прогноз остановки · от верхнего левого угла: '+stops.join(' / '):'';
 };
 if(prediction){const w=prediction.world,pots=pocketEntryPredictions(w.events,{pockets:w.pockets,balls:w.balls,layout:inputLayout()});const hit=w.events.find(e=>e.kind==='ball'&&e.ids.includes(id)),obj=hit?.ids.find(k=>k!==id);highlight(pots,aimAssisted()&&showRoutes?relevantPocketPots(pots,id,obj):new Map());showPreviewReason(nearPocketPreviewMisses(prediction.world,id),pots,obj);previewNoContact=!!geo&&!hit&&prediction.world.termination==='rest'&&!prediction.world.potted.includes(id);if(hit&&prediction.world.termination==='rest'){for(const b of prediction.world.balls){if(b.potted||b.distance<.001||b.id!==id&&b.id!==obj)continue;const end=[b.x,b.y],legs=prediction.world.trails?.[b.id]??[],points=legs.flatMap(x=>x.points);if(points.length<2)continue;paintZone({id:b.id,kind:b.id===id?'cue':'object',points:[points[0],end],zone:{point:end},distance:b.distance,potted:b.potted},true);}}summarizeStops();return;}
 const assisted=aimAssisted()&&showRoutes&&!stale?relevantPocketPots(full?.pocketPredictions,id,full?.first):new Map();
 if(!stale)highlight(full?.pocketPredictions??[],assisted);
 const entry=[...assisted.values()].find(p=>p.pocket===goalPocket&&p.id===(goalKind==='self'?id:goalTarget))??
  assisted.get(full?.first)??assisted.get(id);
 if(full?.bankApproach?.length>1&&!stale){addPath(full.bankApproach.map(([x,y])=>coords({x,y})),'#ffde68','4 3','.95','lab-exit-arrow');}else if(curvedAim()&&full?.approach&&!stale){addPath(full.approach.map(([x,y])=>coords({x,y})),'#ffde68','4 3','.95','lab-exit-arrow');}if(!stale&&full&&!showPreviewReason(full.nearPocketMisses??[],full.pocketPredictions??[],full.first??geo?.id)&&full.routeSequence?.length)routeLabel.textContent=full.routeSequence.join(' → ');
 if(entry&&!routeLabel.dataset.previewReason){
  const hint=pocketEntryLabel(entry);
  if(hint){routeLabel.textContent=pocketLabel(entry.pocket)+' · '+hint;routeLabel.dataset.pocketEntry=entry.pocket;}
 }
 if(!showRoutes)return;
 const routes=full?.trajectories??[],plotted=new Set(),contact=!!full?.first;previewNoContact=!!geo&&!stale&&!!full?.stopZone?.rest&&!contact&&!full?.stopZone?.potted;const objectId=full?.first??geo?.id;for(const route of routes){if(route.points.length<2||route.distance<.001)continue;const cue=route.kind==='cue',pot=assisted.get(route.id),near=isNearPocketAssist(pot);if(shortGuides()&&cue&&!near)continue;let color=cue?'#ffde68':'#fff',marker=cue?'lab-exit-arrow':'lab-arrow';let pts=route.points;if((!showRail||guideMode==='medium'&&!cue&&!pot)&&route.rails){const c=MODEL,r=mixedRadius(route.id)/S;const k=pts.findIndex(([x,y],i)=>i>0&&(x<=r+.002||x>=c.width-r-.002||y<=r+.002||y>=c.height-r-.002));if(k>=0)pts=pts.slice(0,k+1);}
 if(pts.length>1){
  const marked=pot&&pts.length===route.points.length&&guideDistance(pts)<=guideLength(guideMode,2*mixedRadius(route.id)/S);
  if(marked){color=assistColors[route.kind];marker='lab-pocket-'+route.kind+'-arrow';}
  const path=addPath(pts.map(([x,y])=>coords({x,y})),color,cue?'':'5 3',stale?'.52':marked&&near?'1':!cue&&route.distance>.9?'.55':'.88',marker);
  if(path&&marked){
   path.dataset.aimAssistPocket=pot.pocket;path.dataset.aimAssistBall=route.kind;
   path.setAttribute('stroke-width',route.kind==='cue'?(near?'2.2':'1.9'):(near?'2.45':'2.1'));
   if(near){
    if(route.kind!=='cue')path.setAttribute('stroke-dasharray','6 2');
    path.dataset.nearPocketGuide='';
   }
  }
  plotted.add(route.kind);
 }
 if((showRail||!route.rails)&&(cue||route.id===objectId))paintZone(route,contact);
 }
 // Immediate geometric fallback while the worker catches up. Never presented as a calculated stop.
 if(geo&&(!full||stale)&&!plotted.has('object')){const t=layout[geo.id],g=geo.ghost,dir=[t[0]-g[0],t[1]-g[1]],n=Math.hypot(...dir);if(n>1e-9){const end=objectGuideEnd([(t[0]-field.x)/S,(t[1]-field.y)/S],dir.map(x=>x/n),config()).point;addPath([t,coords({x:end[0],y:end[1]})],'#fff','5 3','.5','lab-arrow');}}
 if(!shortGuides()&&geo&&(!full||stale)&&!plotted.has('cue')){const t=layout[geo.id],g=geo.ghost,sum=mixedRadius($('labStriker').value)+mixedRadius(geo.id),nx=(t[0]-g[0])/sum,ny=(t[1]-g[1])/sum,ux=Math.cos(heading),uy=Math.sin(heading),dot=ux*nx+uy*ny,tx=ux-dot*nx,ty=uy-dot*ny,n=Math.hypot(tx,ty);if(n>.015){const end=objectGuideEnd([(g[0]-field.x)/S,(g[1]-field.y)/S],[tx/n,ty/n],config()).point;addPath([g,coords({x:end[0],y:end[1]})],'#ffde68','5 3','.45','lab-exit-arrow');}}
 if(!full||stale||aimHeld){$('labReboundReport').textContent='Уточнение траекторий… · бледные линии — предварительный прогноз';return;}
 summarizeStops();
 $('labReboundReport').textContent=routes.map(x=>(x.kind==='cue'?'Биток':'Чужой')+': '+x.rails+' конт. с бортами/губками').join(' · ');
 const report=curvedAim()?full.exit:full;if(geo){if(report?.contactAngles&&vertical>.05){const c=report.contactAngles,fmt=x=>Number.isFinite(x)?x.toFixed(1)+'°':'—';$('labFollowReport').textContent='Накат · '+Math.round(geo.overlap*100)+'% · выход от линии прихода '+fmt(c.initialCue)+' · между шарами '+fmt(c.separation)+(c.preRail!==null?' · перед бортом/губкой '+fmt(c.preRail):'');}if(report?.draw&&vertical<-.05){const d=report.draw,fmt=x=>x.toFixed(1),pot=report.firstPocket??report.rebound?.pocket;const names={TL:'верхняя левая',TM:'верхняя средняя',TR:'верхняя правая',BL:'нижняя левая',BM:'нижняя средняя',BR:'нижняя правая'};$('labDrawReport').textContent='Оттяжка · '+Math.round(geo.overlap*100)+'% · вращение до контакта '+Math.round(d.contactLongitudinal)+' об/мин'+(d.contactLongitudinal< -1?' (обратное)':' (нижний винт утрачен)')+' · скорость после контакта '+d.remainingSpeed.toFixed(2)+' м/с · остаточное продольное '+Math.round(d.residualLongitudinal)+' об/мин · разворот до '+fmt(d.maxTurnAngle)+'° от направления удара · возврат '+fmt(d.backwardDistance*100)+' см'+(pot?' · свояк: '+names[pot]:' · на показанном участке падение не подтверждено');}}
}
function drawExit(geo,curvedReport=null){targetPath.style.display=exitPath.style.display=tangent.style.display='none';const show=!!geo&&!world&&!strokeRun&&!shortGuides()&&$('labGuides').checked&&$('labTangent').checked&&$('labContactGuides').checked;if(!show){$('labExitReport').textContent='';return;}const t=layout[geo.id],g=geo.ghost,sum=mixedRadius($('labStriker').value)+mixedRadius(geo.id),nx=(t[0]-g[0])/sum,ny=(t[1]-g[1])/sum,ux=Math.cos(geo.angle??heading),uy=Math.sin(geo.angle??heading),sg=Math.sign(-ny*ux+nx*uy)||1,dir=[-ny*sg,nx*sg],report=curvedAim()?curvedReport?.exit:getExitReport(geo),guide=tangentGuide(report,[(g[0]-field.x)/S,(g[1]-field.y)/S],dir,config());if(guide){const end=coords({x:guide.end[0],y:guide.end[1]});tangent.setAttribute('d','M'+g.join(' ')+'L'+end.join(' '));tangent.style.display='';}$('labExitReport').textContent=guide?'Касательная: '+formatTableDistance(guide.distance):aimWorkerFailed?'Расчёт касательной недоступен':'';}
// Place the compact cut picker near the target, but reject boxes crossing any ball or aim segment.
function positionCut(geo){const panel=$('labCutPanel'),visible=!!geo&&!world&&!rulerOn,expanded=visible&&fineOpen;panel.hidden=false;panel.classList.remove('cutDocked');$('labCutDetails').hidden=!expanded;$('labFineClose').hidden=!expanded;$('labCutValue').setAttribute('aria-expanded',String(expanded));$('labPanel').classList.toggle('labHasAim',visible);$('labPanel').classList.toggle('labCutExpanded',expanded);}
// The same nominal solver that validates the route also supplies the cue
// centre, object centre and velocity immediately before their first impact.
const ownContactGhost=document.createElementNS(ns,'circle');
for(const [name,value] of Object.entries({'data-self-contact-ghost':'','aria-hidden':'true','fill-opacity':'.28','stroke-width':'1.5','stroke-dasharray':'2 2','pointer-events':'none'}))ownContactGhost.setAttribute(name,value);
ownContactGhost.style.display='none';svg.insertBefore(ownContactGhost,handle);
function ownContactPreview(striker,geo,curvedReport){
 if(world||strokeRun||spaceCharge||sessionType==='sandbox'||sessionType==='auto'||!$('labGuides').checked)return null;
 const explicit=goalPocket?goalKind==='self':$('labPocketKind').value==='self';
 if(!(Number($('labPower').value)>0))return explicit?{contact:null}:null;
 const selected=goalPocket&&goalKind==='self'&&layout[goalTarget]?goalTarget:chosenBall!==striker&&layout[chosenBall]?chosenBall:null;
 if(goalPocket&&!explicit)return null;
 // First prefer the physical forecast already requested by the user.
 // Otherwise do not reuse an older aim/force or fabricate a direct hit.
 const w=prediction?.world,current=w?null:curvedAim()?curvedReport:getExitReport(geo);
 if(!w&&(!current||current.previewStale))return explicit?{contact:null}:null;
 const inferred=w?w.events.some(e=>e.kind==='pocket'&&e.ids.includes(striker)):current.pocketPredictions?.some(p=>p.id===striker);
 if(!explicit&&!inferred)return null;
 let contact=current?.firstContact;
 if(w){
  const first=w.events.find(e=>e.kind==='ball'&&e.ids.includes(striker)),id=first?.ids.find(k=>k!==striker),v=first?.before?.[striker];
  if(first&&v)contact={id,center:first.centers?.[striker],objectCenter:first.centers?.[id],incoming:[v.vx,v.vy],
   radii:[w.balls.find(b=>b.id===striker)?.radius,w.balls.find(b=>b.id===id)?.radius],
   viaRail:w.events.slice(0,w.events.indexOf(first)).some(e=>['rail','jaw'].includes(e.kind)&&e.ids.includes(striker))};
 }
 if(!contact||!layout[contact.id]||selected&&contact.id!==selected||!contact.center||!contact.objectCenter||!contact.incoming||
    !contact.radii||![...contact.center,...contact.objectCenter,...contact.incoming,...contact.radii].every(Number.isFinite))return {contact:null};
 const [vx,vy]=contact.incoming,[r1,r2]=contact.radii,den=Math.hypot(vx,vy)*(r1+r2);
 if(!(den>1e-8))return {contact:null};
 const [x,y]=contact.center,[ox,oy]=contact.objectCenter,offset=clamp((vy*(ox-x)-vx*(oy-y))/den,-1,1);
 return {contact:{id:contact.id,ghost:coords({x,y}),target:coords({x:ox,y:oy}),radius:r1*S,offset,viaRail:contact.viaRail}};
}
function renderOwnContact(own,striker){
 const data=own?.contact;
 ownContactGhost.style.display=data?'':'none';
 if(!data){delete ownContactGhost.dataset.contactTarget;delete ownContactGhost.dataset.contactOverlap;return;}
 const color=masterPaint(striker);
 const [x,y]=data.ghost,overlap=Math.round(100*(1-Math.abs(data.offset)));
 for(const [key,value] of Object.entries({cx:x,cy:y,r:data.radius,fill:'url(#lab-'+color+')',stroke:ballEdge[color]??'#fff1b1',
 'data-contact-target':data.id,'data-contact-overlap':overlap}))ownContactGhost.setAttribute(key,value);
}
let cutTextMeasure=null;
function positionTableCutLabel(target){
 if(!target||ghostText.style.display==='none')return;
 const label=ghostText.textContent,font=Number(ghostText.getAttribute('font-size'))||11;
 if(cutTextMeasure?.label!==label||cutTextMeasure.font!==font){
  const b=ghostText.getBBox(),x=Number(ghostText.getAttribute('x')),y=Number(ghostText.getAttribute('y'));
  cutTextMeasure={label,font,w:b.width||label.length*font*.62,h:b.height||font,
   dx:b.width?b.x+b.width/2-x:0,dy:b.height?b.y+b.height/2-y:-font*.35};
 }
 const m=cutTextMeasure,guides=[];
 for(const n of [aim,targetPath,exitPath,tangent]){
  if(n.style.display==='none')continue;
  const a=n.localName==='path'?(n.getAttribute('d')?.match(/[-+]?(?:\d*\.)?\d+(?:e[-+]?\d+)?/gi)??[]).slice(0,4).map(Number):
   ['x1','y1','x2','y2'].map(k=>Number(n.getAttribute(k)??NaN));
  if(a.length!==4)continue;
  if(a.every(Number.isFinite)&&(a[0]!==a[2]||a[1]!==a[3]))guides.push([a.slice(0,2),a.slice(2)]);
 }
 for(const v of layer.querySelectorAll('polyline[data-guide-route]')){
  let prev=null;for(let i=0;i<v.points.numberOfItems;i++){const p=v.points.getItem(i),q=[p.x,p.y];if(prev)guides.push([prev,q]);prev=q;}
 }
 for(const v of annotationLayer.querySelectorAll('rect[stroke-dasharray]')){
  const {x,y,width:w,height:h}=v.getBBox(),p=[[x,y],[x+w,y],[x+w,y+h],[x,y+h]];
  for(let i=0;i<4;i++)guides.push([p[i],p[(i+1)%4]]);
 }
 const labels=[];
 for(const t of svg.querySelectorAll('[data-training-tray-visual] text,[data-training-pair-visual] text,[data-training-pairs-visual] text')){
  const b=t.getBBox();if(b.width&&b.height)labels.push({l:b.x-3,r:b.x+b.width+3,t:b.y-2,b:b.y+b.height+2});
 }
 const shownGhosts=[handle,ownContactGhost].filter(n=>n.style.display!=='none'&&n.getAttribute('stroke-opacity')!=='0')
  .map(n=>['cx','cy','r'].map(k=>Number(n.getAttribute(k)??NaN))).filter(p=>p.every(Number.isFinite)&&p[2]>0);
 const balls=Object.entries(layout).map(([id,p])=>[p[0],p[1],mixedRadius(id)]);
 const pos=placeCutLabel(target,[m.w,m.h],field,{guides,labels,balls:[...balls,...shownGhosts],
  preferBelow:target[1]>field.y+field.h*.72});
 if(!pos){ghostText.style.display='none';return;}
 ghostText.setAttribute('x',pos[0]-m.dx);ghostText.setAttribute('y',pos[1]-m.dy);
}
function renderStrokeTargetDistance(striker,target,targetId,view=null){
 const sid=view?.snap.striker??$('labStriker').value,meta=view?view.snap.mixedBalls??{}:mixedBalls,base=view?world.c.radius*S:ballRadius;
 const m=aimedBallDistance(striker,target,S,mixedRadius(sid,meta,base)+mixedRadius(targetId,meta,base)),out=$('labStrokeTargetDistance');
 let next=null;
 const cfg=view?world.c:config(),g=targetId&&(view?firstAimContact(view.snap.layout,view.snap.striker,world.c.radius*S):aimGeometry()),id=view?view.snap.striker:$('labStriker').value;
 if(g?.ghost&&g.id===targetId&&target){
  const board=Object.fromEntries((view?world.balls:inputLayout()).map(({id,x,y})=>[id,[x,y]]));
  const from=board[targetId],dir=[target[0]-g.ghost[0],target[1]-g.ghost[1]],shot=view?.snap;
  const call=shot?(shot.goalKind==='object'&&shot.goalTarget===targetId?shot.goalPocket:null):
   goalKind==='object'&&goalTarget===targetId?goalPocket:null;
  const pocketId=call??(from?nearestGuidePocket(from,dir,cfg):null);
  const targetPocket=pocketId&&pocketGeometry(cfg).find(p=>p.id===pocketId);
  next=targetPocket&&from?{kind:'pocket',distance:Math.hypot(targetPocket.x-from[0],targetPocket.y-from[1])}:
   nextSideObject(board,id,targetId,dir,cfg);
 }
 const targetDiameter=2*mixedRadius(targetId,meta,base)/S;
 mouseStroke.setTargetDistance(m?m.centimetres/100:null,targetId,next?{...next,diameters:next.distance/targetDiameter}:null,m?.diameters??null);
 $('labMouseStroke').querySelector('[data-side-next]').dataset.kind=next?.kind??'none';
 out.title='Расстояние между центрами. Для шаров разных диаметров используется их среднее.';
 out.textContent=m?'До шара: '+formatSideDistance(m.centimetres/100,m.diameters):'До шара: —';
}
const ballFrames=createBallFrameSampler(),paintBallVisual=createBallVisualPainter();
const worldBallMaps=new WeakMap();
function ballMap(scene){
 let m=worldBallMaps.get(scene);
 if(!m){m=new Map(scene.balls.map(b=>[b.id,b]));worldBallMaps.set(scene,m);}
 return m;
}
function renderBallPoint(b){
 if(b&&!b.potted&&sandboxDrag?.id===b.id)return coords(b);
 return ballFrames.position(world,b,world?.running&&!clock.paused?clock.phase:1,coords);
}
function currentRailPower(a=heading,h=side){
 const p=layout[$('labStriker').value];
 return p?tightRailPower({x:(p[0]-field.x)/S,y:(p[1]-field.y)/S},a,h,mixedMeta($('labStriker').value)?{...livePocketParams(),...mixedBallPatch(mixedMeta($('labStriker').value))}:livePocketParams(),MAX_POWER):MAX_POWER;
}
function limitStrokePower(power,a=heading,h=side){return clamp(Number(power)||0,0,currentRailPower(a,h));}
function refreshRailPower(){
 const max=currentRailPower(),power=$('labPower');
 if(Number(power.value)>max)power.value=max;
 const capped=max<MAX_POWER;
 $('labPanel').toggleAttribute('data-rail-power-limit',capped);
 $('labRailPowerHelp').hidden=!capped;
 $('labPull').setAttribute('aria-valuemax',String(max));
 return max;
}
let previousShotForce=null;const previousForceMark=$('labPreviousForce');
function syncPreviousForce(pull){
 previousForceMark.hidden=previousShotForce===null;
 if(previousShotForce===null)return '';
 previousForceMark.style.left='clamp(2px, '+(100-previousShotForce/MAX_POWER*100)+'%, calc(100% - 2px))';
 const note='Предыдущий удар: '+scaleForce.format(previousShotForce);
 pull.title=note;
 return ' · '+note;
}
function paintLiveTabletShotHUD(w){
 const potsChanged=$('labPotted').textContent!==String(w.potted.length);
 for(const [id,value] of [['labContacts',w.contacts],['labRails',w.rails],['labPotted',w.potted.length]]){
  const node=$(id),text=String(value);
  if(node.textContent!==text)node.textContent=text;
 }
 if(potsChanged)$('labPocketReport').textContent=w.events.filter(e=>e.kind==='pocket')
   .map(e=>label(e.ids[0])+' → '+pocketLabel(e.pocket)+(e.iron?' · под железо':'')).join(' · ')||'Попаданий в лузы пока нет.';
 const current=w.balls.find(b=>b.id===$('labStriker').value);
 const path=current?'Путь ударного шара: '+formatTableDistance(current.distance)+' · '+(current.distance/referenceDistance(1,equipment)).toFixed(2)+' прохода между бортами':'';
 if($('labDistance').textContent!==path)$('labDistance').textContent=path;
}
const touchingBallLayer=markEl('g',{'data-touching-ball-groups':'','pointer-events':'none','aria-hidden':'true'});
svg.append(touchingBallLayer);
let touchingRenderKey='';
function drawTouchingBallGroups(){
 // 0.10 mm allows rounding at contact, not a visually close but separate pair.
 if(world?.running||replaying||replayView||dropFrames.size){
  if(touchingRenderKey){touchingRenderKey='';touchingBallLayer.replaceChildren();}
  return;
 }
 const balls=Object.entries(layout).filter(([,p])=>p).map(([id,[x,y]])=>({id,x,y,r:mixedRadius(id)}));
 const key=JSON.stringify(balls);
 if(key===touchingRenderKey)return;
 touchingRenderKey=key;touchingBallLayer.replaceChildren();
 const links=balls.map((_,i)=>i),root=i=>links[i]===i?i:root(links[i]);
 for(let i=0;i<balls.length;i++)for(let j=0;j<i;j++){
  const a=balls[i],b=balls[j];
  if(Math.abs(Math.hypot(a.x-b.x,a.y-b.y)-a.r-b.r)<=.0001*S)links[root(i)]=root(j);
 }
 const groups=new Map();
 balls.forEach((b,i)=>{const r=root(i);if(!groups.has(r))groups.set(r,[]);groups.get(r).push(b);});
 const plaques=[],w=91,h=15;
 function available(x,y){
  return !balls.some(b=>Math.hypot(b.x-clamp(b.x,x-1,x+w+1),b.y-clamp(b.y,y-1,y+h+1))<=b.r)
   && !plaques.some(q=>x<q.x+w+2&&x+w+2>q.x&&y<q.y+h+2&&y+h+2>q.y);
 }
 for(const group of groups.values()){
  if(group.length<2)continue;
  const left=Math.min(...group.map(b=>b.x-b.r)),right=Math.max(...group.map(b=>b.x+b.r));
  const top=Math.min(...group.map(b=>b.y-b.r)),bottom=Math.max(...group.map(b=>b.y+b.r)),cx=(left+right)/2;
  const centers=[cx,cx-w*.54,cx+w*.54,cx-w,cx+w];
  let found=null;
  for(const level of [top-h-5,top-2*h-7,bottom+5,bottom+h+7]){
   const y=clamp(level,field.y+2,field.y+field.h-h-2);
   for(const center of centers){
    const x=clamp(center-w/2,field.x+2,field.x+field.w-w-2);
    if(available(x,y)){found={x,y};break;}
   }
   if(found)break;
  }
  if(!found)continue;
  const {x,y}=found;plaques.push(found);
  const plaque=markEl('g',{'data-touching-ball-group':group.map(b=>b.id).join(' ')});
  if(Math.abs(x+w/2-cx)>12||y+h<top-7||y>bottom){
   const above=y+h<top,startY=above?y+h:y;
   plaque.append(markEl('path',{d:'M'+clamp(cx,x+5,x+w-5)+' '+startY+' L'+cx+' '+(above?top-2:bottom+2),
    fill:'none',stroke:'#f3ce71','stroke-width':'.8','stroke-opacity':'.78'}));
  }
  plaque.append(markEl('rect',{x,y,width:w,height:h,rx:4,fill:'#263023','fill-opacity':'.96',stroke:'#f3ce71','stroke-width':'.7'}));
  const text=markEl('text',{x:x+w/2,y:y+h/2,'text-anchor':'middle','dominant-baseline':'central',
   'font-size':'8.6','font-family':'system-ui, sans-serif','font-weight':'750',fill:'#ffe59d'});
  text.textContent='Слипшиеся шары';plaque.append(text);touchingBallLayer.append(plaque);
 }
}
const spinNotices=['labTipPopup','labPhoneTipPopup'].map(id=>{
 const el=document.createElement('span');el.className='labTipPocketSpin';el.hidden=true;$(id).append(el);return el;
 });
 function calledSpinSide(striker,target,tip){
  if(Math.abs(tip.side)<.035||!layout[striker]||!target||!layout[target])return '';
  const selfPot=prediction?.world?.events.find(e=>e.kind==='pocket'&&e.ids?.[0]===striker);
  const known=(goalKind==='self'?goalPocket:null)??currentShortcutPocket()??selfPot?.pocket;
  const pocket=pocketDefs.find(p=>p.id===known);
  if(!pocket)return '';
  const pos=id=>({x:(layout[id][0]-field.x)/S,y:(layout[id][1]-field.y)/S});
  const direction=pocketSpinSide(pos(striker),pos(target),pocket);
  return direction?(Math.sign(tip.side)===direction?'Винт на лузу':'Винт от лузы'):'';
 }
 let sidebar=null,lastHudAt=0;function draw(motionOnly=false){hdPaintMetrics();setQuietFocus();currentShortcutPocket();
 drawTouchingBallGroups();
 const railReviewVisible=sessionType==='training'&&!demoRunning&&mode!=='reference'&&!seriesOriginal&&
  !(replaying?replayView?.execution?.handThrow:lastShot?.execution?.handThrow)&&!strokeRun&&!spaceCharge&&
  (!!world||!markMode&&!rulerOn&&!selected&&!pocketMode)&&!$('labPanel').hidden;
 if(railReviewVisible)trainingRailReview.update(world,label,replaying,()=>{
  const start=(replayView?.snap??lastShot)?.layout;
  return !world?.trails&&start?Object.fromEntries(Object.entries(start).map(([id,[x,y]])=>[id,[(x-field.x)/S,(y-field.y)/S]])):null;
 });
 trainingRailReview.setEnabled(railReviewVisible);
 const railMax=motionOnly?currentRailPower():refreshRailPower();renderPocketProfile(svg,world?.c??livePocketParams(),'lab-');const visualPower=strokeRun?.force??(world?lastShot?.power:null)??Number($('labPower').value);const lite=motionOnly===true&&!mouseStroke.pose(world?.time??0)?.following&&!get('stick').hasAttribute('data-cue-flex');let tip={side,vertical,limited:false};paintReviewLens();if(!lite){paintStopSpin();const shownId=replayView?.snap.striker??$('labStriker').value,shownMeta=mixedMeta(shownId,playbackMeta()),shownBall=shownMeta?MIXED_PROFILES[shownMeta.profile]:(world?ballSetProfile(world.c.ballSet??snapshotBallSet(lastShot)):ballSpec);
 $('labBallDimensions').textContent='Шар '+shownBall.diameterMm+' мм · '+shownBall.massG+' г · наклейка '+String(cueSpec().tipDiameterMm).replace('.',',')+' мм';
 mouseStroke.setPower(visualPower);$('labExerciseInfo').hidden=!source;if(source){$('labExerciseTitle').textContent='№'+source.id+' · '+source.title;$('labExerciseDescription').textContent=source.description;$('labExerciseGoal').textContent=source.goal;}renderRuler();renderTrainingMarks();railLimited=false;const p0=layout[$('labStriker').value];tip=!world&&p0?accessibleTip({x:(p0[0]-field.x)/S,y:(p0[1]-field.y)/S},heading,side,vertical,config()):{side,vertical,limited:false};railLimited=tip.limited;renderMarks();}mouseStroke.paint();const visualNow=performance.now(),placing=trainingPlacementPoseAt(visualNow);chalk.update(visualNow);spinEffect.paint(replayView?.pre?null:world,spinToggle.checked,sessionType==='sandbox');motionTrail.paint(world,trailToggle.checked,lastShot?.striker??$('labStriker').value,visualNow);renderImpactEffects(visualNow);const running=!!world?.running;const busy=!!world||!!spaceCharge||!!strokeRun||!!seriesOriginal;const map=world?ballMap(world):null,ballMeta=playbackMeta();
for(const k of keys){
 const g=get(k),v=dropVisuals.get(k),b=map?.get(k),drop=dropFrames.get(k);
 const fall=drop?pocketDropFrame(drop,dropClock):null,pose=placing?.id===k?placing.pose:null;
 const at=fall?.point??(map?renderBallPoint(b):layout[k]),p=pose&&at?[at[0]+pose.dx,at[1]+pose.dy]:at;
 const actualRatio=renderedBallRadius(k,world,b,ballMeta)*S/ballRadius;
 if(!paintBallVisual(g,v,p,(fall?.scale??pose?.scale??1)*actualRatio,fall))continue;
 const q=b?.q??orientations[k];paintBoardBall(g,k,'lab-',ballMeta,fall?pocketDropOrientation(drop,dropClock,q):q);
}if(replayView)paintReplayCue();if(!lite){const p=layout[$('labStriker').value],a=angle(),cueRadius=mixedRadius($('labStriker').value);const stick=get('stick');if(!replayView){stick.style.display=p&&!world?'':'none';const travel=strokeRun?strokeRun.distance*scale:spaceCharge?chargeTravel(visualPower,performance.now()-spaceCharge.start-TAP_MS,5,mouseStroke.manualBridgeMM(),mouseStroke.tightBackswingMM())*scale:pullDrag!==null?chargeDistance(visualPower,mouseStroke.manualBridgeMM(),mouseStroke.tightBackswingMM())*scale:mouseStroke.setupGap()*S;mouseStroke.setAutoTravel(!world&&(strokeRun||spaceCharge||pullDrag!==null)?Math.min(travel/S,mouseStroke.bridgeMM()/1000):null);const mousePose=mouseStroke.pose(world?.time??0),following=!!world&&!!mousePose?.following&&!!lastShot&&!replaying;if(following){const start=lastShot.layout[lastShot.striker],offset=accessibleTip({x:(start[0]-field.x)/S,y:(start[1]-field.y)/S},lastShot.heading,lastShot.side,lastShot.vertical,lastShot.params);stick.style.display='';paintCueHands(start,lastShot.heading,ballRadius,offset.side,0,true,!restEnabled,mousePose.follow*S,mousePose.flex);}else if(coachAwaitingAim&&!world&&lastShot?.layout?.[lastShot.striker]){
 const last=lastShot.layout[lastShot.striker];
 // Hold the previous real stance until a choice is explicitly made. Do
 // not display a newly invented shot or leave two hands without a cue.
 paintCueHands(last,lastShot.heading,renderedBallRadius(lastShot.striker,lastResult)*S,lastShot.side,mouseStroke.setupGap()*S,true,!restEnabled);
 }else paintCueHands(p,a,cueRadius,tip.side,mousePose&&!world?mousePose.gap*S:travel,!!p&&!world,!restEnabled);}$('labTipDot').setAttribute('r',(44*cueSpec().tipDiameterMm/ballSpec.diameterMm));$('labTipLargeDot').setAttribute('r',(44*cueSpec().tipDiameterMm/ballSpec.diameterMm));$('labTipLargeDot').setAttribute('cx',50+44*tip.side);$('labTipLargeDot').setAttribute('cy',50-44*tip.vertical);const tipColor=masterPaint($('labStriker').value);$('labTipLargeBall').setAttribute('fill','url(#labTip'+({yellow:'Gold',white:'Ivory',burgundy:'Burgundy',wornBurgundy:'WornBurgundy'}[tipColor])+')');$('labTipMM').textContent='Смещение: '+(tip.side*ballSpec.radius*1000).toFixed(1)+' мм по горизонтали · '+(tip.vertical*ballSpec.radius*1000).toFixed(1)+' мм по вертикали'+(railLimited?' · низкая точка ограничена бортом':'');$('labTipDot').setAttribute('cx',50+44*tip.side);$('labTipDot').setAttribute('cy',50-44*tip.vertical);$('labTip').querySelector('circle').setAttribute('fill',({yellow:'#efc64e',white:'#fffdf4',burgundy:'#65263b',wornBurgundy:'#794448'}[tipColor]));}paintLeftCue();analysis.paint(world);if(motionOnly===true)return;sidebar?.sync();pocketLab.update(busy);referenceLab.update(busy);analysis.render(world??lastResult,!!world?.running,lastShot?.striker??$('labStriker').value);theory.render({layout,striker:$('labStriker').value,aim:$('labTarget').value,busy:!!world||!!spaceCharge,heading,power:Number($('labPower').value),side,vertical,params:config()});layer.querySelectorAll('polyline').forEach(n=>n.remove());const addPath=(pts,color,dash,opacity,marker)=>{if(guideMode!=='full')pts=guidePrefix(pts,guideLength(guideMode,2*ballRadius));if(pts.length<2)return;const node=document.createElementNS(ns,'polyline');node.setAttribute('data-guide-route','');node.setAttribute('points',pts.map(p=>p.join(',')).join(' '));node.setAttribute('fill','none');node.setAttribute('stroke',color);node.setAttribute('stroke-width','1.5');node.setAttribute('opacity',opacity);if(dash)node.setAttribute('stroke-dasharray',dash);if(marker)node.setAttribute('marker-end','url(#'+marker+')');layer.insertBefore(node,aim);return node;};if($('labGuides').checked&&$('labAuthor').checked&&source){const limit=source.shots?.[1]?.start??source.frames.at(-1).t;for(const k of keys){const pts=source.frames.filter(f=>f.t<=limit&&ballAt(f,k)[2]!==false).map(f=>ballAt(f,k).slice(0,2));if(pts.some((p,i)=>i&&Math.hypot(p[0]-pts[i-1][0],p[1]-pts[i-1][1])>.1))addPath(pts,'#e7a2ef','3 5','.8');}}const trails=world?.trails??prediction?.world?.trails??lastResult?.trails;if($('labGuides').checked&&trails&&(!strokeRun&&prediction||$('labTrace').checked))for(const [k,legs] of Object.entries(trails))for(const leg of (guideMode!=='full'?legs.slice(0,1):legs)){const reverse=leg.leg%2===1, isStriker=k===(lastShot?.striker??$('labStriker').value), color=isStriker?(reverse?'#b8f5e8':'#ffde68'):(reverse?'#e1b5ff':'#fff');addPath(leg.points.map(([x,y])=>coords({x,y})),color,reverse?'5 4':prediction?'5 4':'',reverse?'.95':'.75');}const p=layout[$('labStriker').value],a=angle(),curved=curvedAim(),curvedReport=curved&&!busy&&p&&!coachAwaitingAim?getExitReport(null):null,geo=coachAwaitingAim?null:busy?aimGeometry():fineContactPreview?displayAimGeometry():curved&&!cueAimLock?.target&&!aimHeld&&!curvedReport?.previewStale?actualGeometry(curvedReport)??aimGeometry():aimGeometry(),target=geo?layout[geo.id]:null,ownPreview=ownContactPreview($('labStriker').value,geo,curvedReport),tableOwn=ownPreview?.contact,tableLabelTarget=ownPreview?tableOwn?.target:target;renderOwnContact(ownPreview,$('labStriker').value);if(!replayView)renderStrokeTargetDistance(p,target,geo?.id);$('labSquirtReport').textContent=curved&&!busy&&p&&$('labGuides').checked&&!lastResult&&!prediction?'Расчёт траектории…':'';const activeShot=world?(replayView?.snap??lastShot):(strokeRun?strikeUndo:null),measuredContact=activeShot?firstShotContact(world,activeShot.striker):null,hasMeasured=Number.isFinite(measuredContact?.cut),readCut=activeShot?(hasMeasured?measuredContact.cut:activeShot.expectedCut):ownPreview?tableOwn?.offset:geo?.offset,readTarget=activeShot?(hasMeasured?measuredContact.target:activeShot.expectedTarget):ownPreview?tableOwn?.id:geo?.id,readAvailable=Number.isFinite(readCut),phase=activeShot?(hasMeasured?'Факт':'План'):'';
if(!activeShot){if(geo)cut=geo.offset;$('labTarget').value=geo?.id??'';}$('labCutPanel').hidden=false;$('labFineAim').disabled=busy||!geo;$('labFineAim').setAttribute('aria-expanded',String(!!geo&&fineOpen));$('labAnglePanel').hidden=false;const cutPercent=readAvailable?Math.round(100*(1-Math.abs(readCut))):0;
if(quietTable){
 quietCutGraphic.setAttribute('aria-disabled',String(busy||!geo));
 quietCutGraphic.setAttribute('aria-valuenow',Math.round((readCut??0)*100));
 quietCutGraphic.setAttribute('aria-valuetext',readAvailable?cutPercent+'%':'Нет контакта');
 const cutBall=$('labQuietCutGhost'),cutColor=masterPaint(activeShot?.striker??$('labStriker').value);
 const cx=110+64*(readCut??0);
 cutBall.setAttribute('cx',cx);cutBall.style.visibility=readAvailable?'visible':'hidden';
 cutBall.setAttribute('fill','url(#labQuietCut'+({yellow:'Gold',white:'Ivory',burgundy:'Burgundy',wornBurgundy:'WornBurgundy',red:'Burgundy'})[cutColor]+')');
 cutBall.setAttribute('stroke',ballEdge[cutColor]);
 $('labQuietCutArrow').setAttribute('d',cutGuidePath(cx));
 $('labQuietCutArrow').style.visibility=readAvailable?'visible':'hidden';
 const tipPad=$('labQuietTipBall'),tipDot=$('labQuietTipDot');
 tipPad.setAttribute('aria-disabled',String(busy||!p));tipPad.setAttribute('aria-valuenow',Math.round(tip.side*100));
 tipPad.setAttribute('aria-valuetext',Math.round(tip.side*100)+'% вбок, '+Math.round(tip.vertical*100)+'% по вертикали');
 const largeBall=$('labTipLargeBall'),largeDot=$('labTipLargeDot');
 $('labQuietTipPaint').setAttribute('fill',largeBall.getAttribute('fill').replace('#labTip','#labQuietTip'));
 tipDot.setAttribute('r',largeDot.getAttribute('r'));
 tipDot.setAttribute('cx',50+44*tip.side);tipDot.setAttribute('cy',50-44*tip.vertical);
 syncPhoneQuickAim(busy||!p||sessionType==='sandbox',tip);
}$('labAimStatus').textContent=readAvailable?(phase?phase+' · ':'')+(readTarget?label(readTarget)+' · ':'')+cutDescription(readCut):activeShot?'Фактическое касание ещё не измерено':curved&&!busy&&p&&!curvedReport?'Расчёт дуги…':'Свободный прицел · нет контакта';$('labPocketMode').disabled=!aimAssisted()||busy||available().length<2||config().cueElevation>0;$('labReality').disabled=busy;syncRealityButtons(busy);$('labRefresh').disabled=busy||demoRunning;for(const button of labSiteRefreshButtons)button.disabled=$('labRefresh').disabled;$('labQuickGuides').setAttribute('aria-pressed',String($('labContactGuides').checked));$('labQuickGuides').title=($('labContactGuides').checked?'Скрыть':'Показать')+' направляющие после контактов · '+(userHotkeys?.hint('labContactGuides')||'Нет отдельной горячей клавиши');$('labRiskRun').disabled=busy||riskClient.busy;for(const k of ['labRiskExecution','labRiskTable','labRiskSamples','labRiskKind'])$(k).disabled=busy;syncTipLengthButtons(busy);pocketProfileSelect.disabled=busy||demoRunning||mode==='reference';pocketGallery.sync();$('labCueElevation').disabled=busy;$('labSquirt').disabled=busy;const elevated=Number($('labCueElevation').value)>0;const elevationRow=$('labCueElevationRow'),elevationHelp=$('labCueElevationHelp');elevationRow.classList.toggle('isRaised',elevated);$('labCueElevationValue').textContent=$('labCueElevation').value+'°';const elevationTip=elevated?'Кий поднят. Массэ требует бокового винта. Подскок в текущей 2D-модели не рассчитывается.':'0° — обычный горизонтальный удар. Поднимайте кий, если мешает борт; сочетание с боковым винтом даёт массэ.';if(elevationHelp.textContent!==elevationTip)elevationHelp.textContent=elevationTip;$('labPocketMode').setAttribute('aria-pressed',String(pocketMode));const near=!busy&&!world?nearbyPocket():null;for(const [id,n] of pocketNodes){n.style.pointerEvents=busy?'none':'all';n.setAttribute('stroke','transparent');n.setAttribute('fill','transparent');const shape=svg.querySelector('[data-pocket-shape="'+id+'"]');shape?.classList.toggle('pocketCandidate',near===id&&!goalPocket);shape?.classList.toggle('pocketChosen',goalPocket===id);shape?.classList.toggle('pocketAvailable',pocketMode);}$('labCut').value=clamp(readCut??0,-.99,.99);$('labCutValue').dataset.cutSource=activeShot?(hasMeasured?'actual':'planned'):'aim';$('labCutValue').disabled=busy||!geo;$('labCutGhost').style.visibility=readAvailable?'visible':'hidden';$('labCutArrow').style.visibility=readAvailable?'visible':'hidden';$('labCutValue').title=readAvailable?(phase?phase+' · ':'')+cutDescription(readCut)+(activeShot?'':' — открыть точный прицел'):'';$('labFineAim').textContent=readAvailable?'◎ '+cutPercent+'%':'◎ Точный прицел';$('labCutGhost').setAttribute('cx',110+64*(readCut??0));const cutCueColor=masterPaint($('labStriker').value);$('labCutGhost').setAttribute('fill','url(#labCut'+({yellow:'Gold',white:'Ivory',burgundy:'Burgundy',wornBurgundy:'WornBurgundy'}[cutCueColor])+')');$('labCutGhost').setAttribute('stroke',ballEdge[cutCueColor]);$('labCutArrow').setAttribute('d',cutGuidePath(110+64*(readCut??0)));$('labCut').disabled=busy;for(const b of document.querySelectorAll('[data-cut]'))b.disabled=busy;updateCutPresets(geo,busy||!!strikeUndo||demoRunning);ghost.style.display=targetPath.style.display='none';for(const el of [handle,ghostText])el.style.display=(ownPreview?tableOwn:geo)&&!world&&!strokeRun&&$('labGuides').checked?'':'none';handle.setAttribute('stroke-opacity',ownPreview?'0':'.86');handle.setAttribute('fill-opacity',ownPreview?'0':'.32');for(const el of [aimHit,cueHit])el.style.display=p&&!world?'':'none';if(geo&&!world){const [x,y]=geo.ghost;ghost.setAttribute('cx',x);ghost.setAttribute('cy',y);handle.setAttribute('cx',x);handle.setAttribute('cy',y);handle.setAttribute('fill',$('labStriker').value==='cue'?'#efc64e':'#f3f5f4');ghostText.textContent=cutPercent+'%';const dx=(target[0]-x)/(2*ballRadius),dy=(target[1]-y)/(2*ballRadius),end=objectGuideEnd([(target[0]-field.x)/S,(target[1]-field.y)/S],[dx,dy],livePocketParams()).point;for(const [k,v] of Object.entries({x1:target[0],y1:target[1],x2:field.x+end[0]*S,y2:field.y+end[1]*S}))targetPath.setAttribute(k,v);}if(tableOwn){handle.setAttribute('cx',tableOwn.ghost[0]);handle.setAttribute('cy',tableOwn.ghost[1]);handle.setAttribute('r',tableOwn.radius);ghostText.textContent=cutPercent+'%';}else handle.setAttribute('r',ballRadius);try{drawExit(geo,curvedReport);drawRoute(geo,addPath,curvedReport);}catch(e){console.error('Guide rendering',e);$('labExitReport').textContent='Ошибка направляющей; кий и удар доступны.';}positionCut(geo);if(!replayView)drawManualRest(p,a,!world);aim.style.display=p&&!world&&!strokeRun&&!coachAwaitingAim&&$('labGuides').checked?'':'none';if(p&&!world){aim.setAttribute('x1',p[0]);aim.setAttribute('y1',p[1]);aim.setAttribute('x2',p[0]+Math.cos(a)*850);aim.setAttribute('y2',p[1]+Math.sin(a)*850);const edge=objectGuideEnd([(p[0]-field.x)/S,(p[1]-field.y)/S],[Math.cos(a),Math.sin(a)],livePocketParams()).point;aim.setAttribute('x2',field.x+edge[0]*S);aim.setAttribute('y2',field.y+edge[1]*S);aim.setAttribute('stroke-opacity',curved||previewNoContact?'.25':'1');handle.setAttribute('opacity',previewNoContact?'.40':'1');ghostText.setAttribute('opacity',previewNoContact?'.55':'1');if(previewNoContact)$('labAimStatus').textContent=label(geo.id)+' · '+cutDescription(cut)+' · биток не доходит';if(!curved&&(ownPreview?tableOwn&&!tableOwn.viaRail:geo)){const end=ownPreview?tableOwn.ghost:geo.ghost;aim.setAttribute('x2',end[0]);aim.setAttribute('y2',end[1]);}else if(ownPreview&&geo&&tableOwn?.id!==geo.id){aim.setAttribute('x2',geo.ghost[0]);aim.setAttribute('y2',geo.ghost[1]);}if(guideMode!=='full'){const seg=guidePrefix([p,[Number(aim.getAttribute('x2')),Number(aim.getAttribute('y2'))]],guideLength(guideMode,2*ballRadius));if(seg.length>1){aim.setAttribute('x2',seg[1][0]);aim.setAttribute('y2',seg[1][1]);}}const ux=Math.cos(a),uy=Math.sin(a),rear=1550*scale;for(const [el,ends] of [[aimHit,[p[0]+ux*(ballRadius+9),p[1]+uy*(ballRadius+9),Number(aim.getAttribute('x2')),Number(aim.getAttribute('y2'))]],[cueHit,[p[0]-ux*(ballRadius+9)-uy*tip.side*ballRadius,p[1]-uy*(ballRadius+9)+ux*tip.side*ballRadius,p[0]-ux*rear-uy*tip.side*ballRadius,p[1]-uy*rear+ux*tip.side*ballRadius]]])for(const [i,k] of ['x1','y1','x2','y2'].entries())el.setAttribute(k,ends[i]);} $('labAngleValue').textContent=(heading*180/Math.PI).toFixed(1)+'°';$('labPowerValue').textContent=String(Number($('labPower').value)).replace('.',',');const force=Number($('labPower').value),pct=force/MAX_POWER*100;$('labPullFill').style.width=pct+'%';$('labPullKnob').style.left=(100-pct)+'%';$('labPullValue').textContent=scaleForce.format(force)+' · '+Math.round(pct)+'%';$('labPowerReference').textContent='Ориентир битка: '+formatTableDistance(referenceDistance(force,equipment));drawShotTravel();$('labPull').classList.toggle('charging',!!spaceCharge);updatePowerCaption();$('labPull').setAttribute('aria-valuenow',String(force));$('labPull').setAttribute('aria-valuetext',scaleForce.format(force)+' из '+scaleForce.format(railMax)+' · '+Math.round(pct)+'%'+syncPreviousForce($('labPull')));$('labPull').setAttribute('aria-disabled',String(busy||!available().length));$('labSpinValue').textContent=[railLimited?'У борта':'',tip.vertical>.05?'Накат':tip.vertical<-.05?'Оттяжка':'',tip.side>.05?'Правый винт':tip.side<-.05?'Левый винт':''].filter(Boolean).join(' · ')||'Центр';const pocketSpin=busy?'':calledSpinSide($('labStriker').value,goalTarget??currentPocketPair($('labStriker').value)??geo?.id,tip);for(const notice of spinNotices){notice.hidden=!pocketSpin;if(notice.textContent!==pocketSpin)notice.textContent=pocketSpin;}const rpm=spinMetrics(launchSpeed(force),tip.side,tip.vertical,equipment);$('labSpinRPM').textContent='Боковое: '+Math.round(Math.abs(rpm.sideRPM))+' об/мин · продольное: '+Math.round(Math.abs(rpm.verticalRPM))+' об/мин';const metrics=world??prediction?.world??lastResult;const bounce=metrics?.events.filter(e=>e.kind==='rail'&&Number.isFinite(e.inAngle)).at(-1);$('labBounceReport').textContent=bounce?'Отражение: '+bounce.inAngle.toFixed(1)+'° → '+bounce.outAngle.toFixed(1)+'° · '+(bounce.spin>.15?'накат':bounce.spin<-.15?'оттяжка':'скольжение')+({running:' · попутный винт',reverse:' · встречный винт',gearing:' · согласованное вращение'}[bounce.english]??''):'';$('labPocketReport').textContent=metrics?metrics.events.filter(e=>e.kind==='pocket').map(e=>label(e.ids[0])+' → '+pocketLabel(e.pocket)+(e.iron?' · под железо':'')).join(' · ')||'Попаданий в лузы пока нет.':'';$('labContacts').textContent=metrics?.contacts??0;$('labRails').textContent=metrics?.rails??0;$('labPotted').textContent=metrics?.potted.length??0;const b=metrics?.balls.find(b=>b.id===$('labStriker').value);$('labDistance').textContent=b?'Путь ударного шара: '+formatTableDistance(b.distance)+' · '+(b.distance/referenceDistance(1,equipment)).toFixed(2)+' прохода между бортами':'';const strikeButton=$('labStrike');strikeButton.disabled=sessionType==='auto'||(busy&&spaceCharge?.source!=='pointer')||!available().length;strikeButton.dataset.ballColor=masterPaint($('labStriker').value);paintShotPower(force,!!spaceCharge);$('labPyramid').disabled=$('labExercises').disabled=$('labRandomObject').disabled=$('labRandomSelf').disabled=busy||demoRunning;$('labFreeMode').hidden=mode==='free';$('labExerciseReplay').hidden=$('labExerciseCard').hidden=!source;$('labExerciseReplay').disabled=$('labFreeMode').disabled=busy;$('labNext').disabled=busy||!lastResult;$('labRemove').disabled=!canPlaceBalls()||busy||!removableBall();$('labReset').disabled=!!spaceCharge||(replaying&&!isPracticeRetry())||!!seriesOriginal||
 (busy?!(lastShot||strikeUndo):!lastShot&&!Object.keys(initial).length);
 const cutOrigin=(activeShot?.layout??layout)[activeShot?.striker??$('labStriker').value];
 const cutTargetPosition=(activeShot?.layout??layout)[readTarget];
 const cutDistance=cutOrigin&&cutTargetPosition?Math.hypot(cutTargetPosition[0]-cutOrigin[0],cutTargetPosition[1]-cutOrigin[1])/S:undefined;
 const cutDistanceText=readAvailable&&Number.isFinite(cutDistance)?
  formatTableDistance(cutDistance):'';
 for(const out of cutDistanceOutputs){
  if(out.textContent!==cutDistanceText)out.textContent=cutDistanceText;
  out.hidden=!cutDistanceText||cutView==='depth';
 }
 const strikerRadius=renderedBallRadius(activeShot?.striker??$('labStriker').value);
 const targetRadius=renderedBallRadius(readTarget);
 for(const {badge,side:sideLabel,percent} of cutBadges){
  const direction=readAvailable?(Math.abs(readCut)<.00001?'в лоб':readCut<0?'левая':'правая'):'';
  const shift=cutView==='depth'&&readAvailable&&direction!=='в лоб'?' · '+cutShiftMM(readCut,strikerRadius,targetRadius).toLocaleString('ru-RU',{maximumFractionDigits:1})+' мм':'';
  sideLabel.textContent=direction+shift;sideLabel.hidden=!direction;
  percent.textContent=readAvailable?cutPercent+'%':'—';
  badge.setAttribute('aria-label',readAvailable?cutDescription(readCut)+(shift?' · смещение '+shift.slice(3):''):'Нет контакта');
 }
 for(const paint of cutPerspectives)paint(cutView==='depth',cutDistance,readCut??0,targetRadius/strikerRadius,readAvailable,cutDistanceText);
 engineProfileSettings.disabled=busy||matchProfile.checked||demoRunning;
 updateReplayControls();updateWorkspaceControls(busy);trainingPairsUI.render();trainingTrayUI.render();positionTableCutLabel(tableLabelTarget);syncRetryCutRail();if(deskMenu.open)syncDeskMenuActions();$('labPredict').disabled=busy||!available().length;$('labCenter').disabled=busy;for(const id of Object.values(fields))$(id).disabled=busy||(id===fields.roll&&matchProfile.checked);matchProfile.disabled=busy;cushionPreset.disabled=busy||demoRunning;for(const id of ['labStriker','labTarget','labAngle','labPower'])$(id).disabled=busy;syncSessionButtons(busy);if(sessionType==='auto')for(const id of ['labReset','labNext','labPredict','labCenter','labPyramid','labRandomObject','labRandomSelf'])$(id).disabled=true;for(const id of ['labMarkArrow','labMarkZone','labMarkSelect','labMarkColor'])$(id).disabled=busy;$('labMarkDelete').disabled=busy||markSelected<0;saveFree();}
function workspaceSnapshot(){return {...masterContext(),...(mode==='exercise'&&source?.physicsDemo==='roll-through-v1'?{manualExerciseStep}:{}),...(mode==='training-tray'?{trayCueIds:trainingTray.cueIds()}:{}),ballSet,mixedBalls:structuredClone(mixedBalls),railPractice:isCurrentRailPracticeGoal(),layout:structuredClone(layout),initial:structuredClone(initial),orientations:structuredClone(orientations),marks:structuredClone(marks),trainingMarks:structuredClone(trainingMarks),striker:$('labStriker').value,target:$('labTarget').value,heading,side,vertical,cut,power:Number($('labPower').value),params:structuredClone(config()),reality:$('labReality').value,goalPocket,goalTarget,goalKind};}
function updateWorkspaceControls(busy=false){syncReadyShortcut(busy);syncTrainingQuick(busy);for(const b of straightButtons)b.disabled=busy||demoRunning;const n=shotHistory.length,viewing=historyCursor<n,counter=$('labShotCounter'),current=viewing?historyCursor+1:n;
 // The launch has occurred as soon as the real world and its actual
 // execution exist, even if the balls haven't come to rest yet.
 const liveFavorite=world&&!strokeRun&&!replaying&&!seriesOriginal&&!demoRunning&&lastShot?.execution?{before:lastShot}:null;
 favorites.update(liveFavorite??shotHistory.at(-1),!!strikeUndo||!!strokeRun||!!spaceCharge||replaying||!!seriesOriginal||demoRunning,
  busy||!!world||!!strikeUndo||demoRunning||!!seriesOriginal);
 const count=current+' / '+n;
 if(counter.textContent!==count)counter.textContent=count;
 const hint=!n?'Завершённых ударов пока нет':viewing?'Исходная позиция удара '+current+' из '+n:'После последнего удара · сохранено '+n+' из '+HISTORY_LIMIT;
 if(counter.title!==hint)counter.title=hint;
 $('labShotHistory').dataset.viewing=String(viewing);$('labShotBack').disabled=!canNavigateShots(-1);$('labShotForward').disabled=!canNavigateShots(1);$('labQuietBack').disabled=$('labShotBack').disabled;$('labQuietForward').disabled=$('labShotForward').disabled;$('labSeriesReplay').disabled=(!seriesOriginal&&busy)||!n;$('labSeriesReplay').textContent=seriesOriginal?'■ Остановить серию':'↻ Повтор серии';$('labPhotoPosition').disabled=busy||!available().length;$('labPositionArchive').disabled=busy;}
function restoreWorkspace(s){
 if(!validPosition(s,keys))return false;
 const different=snapshotBallSet(s)!==ballSet;
 const nextLayout=different?fitPositionBallSet(s.layout,field,ballSet):structuredClone(s.layout);
 const nextInitial=different?fitPositionBallSet(s.initial??s.layout,field,ballSet):structuredClone(s.initial??s.layout);
 if(!nextLayout||!nextInitial){$('labStatus').textContent='Расстановка не помещается с выбранным комплектом. Выберите комплект, с которым позиция была сохранена.';return false;}
 stop();mode=s.workspaceMode==='masters'?'masters':'free';source=null;masterColors=mode==='masters'?safeColors(s.masterColors):{};photoPractice=photoContext(s.photoPractice);if(mode==='masters')$('labSource').textContent=s.masterSource||'Удары мастеров';world=null;layout=nextLayout;mixedBalls=normalizeMixedBalls(s.mixedBalls,layout);initial=nextInitial;orientations=structuredClone(s.orientations??{});marks=mode==='free'?workspaceMarks(s.marks):validMarks(s.marks);trainingMarks=validTrainingMarks(s.trainingMarks);lastResult=null;lastShot=null;trace={};selected=chosenBall=null;fineOpen=pocketMode=false;heading=normalizeHeading(s.heading);[side,vertical]=tipOffset(s.side??0,s.vertical??0);cut=Number(s.cut)||0;selects(s.striker,s.target);$('labPower').value=clamp(s.power,0,MAX_POWER);$('labAngle').value=heading*180/Math.PI;if(s.params){restoreCalibration(s.params);for(const [k,id] of [['cueElevation','labCueElevation'],['squirtDegrees','labSquirt'],['rubberCompression','labRubberCompression']])restoreNumericControl(id,s.params[k]);}$('labReality').value=s.reality==='realistic'?'realistic':'exact';goalPocket=s.goalPocket??null;goalTarget=s.goalTarget??null;goalKind=s.goalKind??'object';$('labPocketKind').value=goalKind;storageReady=true;if(mode==='free')freeState=null;rememberRailPractice(!!s.railPractice);resetPrediction();shelf();draw();saveFree();return true;}
function canNavigateShots(delta){
 if(sessionType==='auto'||strokeRun||spaceCharge||seriesOriginal||demoRunning||(world||replaying)&&!isPracticeRetry())return false;
 const n=shotHistory.length;
 return delta<0?historyCursor>0||(!n&&isPracticeRetry()&&!!lastShot&&!!world):historyCursor<n;
}
function navigateShots(delta){
 if(!canNavigateShots(delta))return;
 if(!shotHistory.length){restorePrevious();return;}
 const n=shotHistory.length,next=Math.max(0,Math.min(n,historyCursor+delta));if(next===historyCursor)return;const entry=shotHistory[Math.min(next,n-1)],snap=next===n?entry.after:entry.before;if(!restoreWorkspace(snap))return;historyCursor=next;replaceShotIndex=next<n?next:null;lastShot=structuredClone(entry.before);updateWorkspaceControls();updateReplayControls();$('labStatus').textContent=next===n?'Позиция после последнего удара.':'Удар '+(next+1)+' из '+n+' · исходная позиция.'+repeatHint();}
$('labShotBack').onclick=()=>navigateShots(-1);$('labShotForward').onclick=()=>navigateShots(1);
$('labSeriesReplay').onclick=()=>{if(seriesOriginal){clearTimeout(seriesTimer);seriesQueue=[];if(replaying)endReplay();else{lastShot=seriesOriginal.lastShot;lastResult=seriesOriginal.lastResult;seriesOriginal=null;draw();}return;}if(world||strokeRun||spaceCharge||replaying||!shotHistory.length)return;seriesOriginal={lastShot,lastResult};seriesQueue=shotHistory.map(e=>structuredClone(e.before));replayShot(seriesQueue.shift(),true);};
let positions=readWorkspace(localStorage,ARCHIVE_KEY).filter(e=>validPosition(e?.position,keys)).slice(0,POSITION_LIMIT),capturingPhoto=false;
let favoriteThumbSerial=0;
function favoritePositionPreview(s){
 const node=document.createElementNS(ns,'svg'),prefix='favorite-art-'+(++favoriteThumbSerial)+'-';
 node.setAttribute('viewBox','31 32 726 384');
 node.innerHTML=tableMarkup(Object.keys(s.layout),{free:true,ballSet:snapshotBallSet(s),fieldMarkings:true})
  .replace(/id="([^"]+)"/g,(_,id)=>'id="'+prefix+id+'"')
  .replace(/url\(#([^)]+)\)/g,(_,id)=>'url(#'+prefix+id+')');
 const el=id=>node.querySelector('[id="'+prefix+id+'"]'),r=ballRadiusPx(snapshotBallSet(s));
 el('zone')?.remove();el('path')?.remove();
 for(const [id,p] of Object.entries(s.layout)){
  const g=el(id);g?.setAttribute('transform','translate('+p[0]+' '+p[1]+')');
  g?.querySelector('[data-ball-number]')?.remove();
  if(g&&id!=='cue'){
   g.querySelector('circle[stroke]')?.setAttribute('fill','url(#'+prefix+'white)');
   if(s.masterColors?.[id]==='yellow'||s.masterColors?.[id]==='red')
    g.querySelector('circle[stroke]')?.setAttribute('fill','url(#'+prefix+s.masterColors[id]+')');
  }
 }
 if(!s.execution.handThrow){
  const cue=el('stick'),[x,y]=s.layout[s.striker],angle=s.execution.angle;
  cue.removeAttribute('style');
  cue.setAttribute('transform','translate('+(x-Math.cos(angle)*(r+2))+' '+(y-Math.sin(angle)*(r+2))+') rotate('+(angle*180/Math.PI)+')');
 }
 return node;
}
function positionPreview(s){const ballRadius=ballRadiusPx(snapshotBallSet(s)),NS='http://www.w3.org/2000/svg',v=document.createElementNS(NS,'svg');v.setAttribute('viewBox','40 40 708 368');const el=(tag,attrs)=>{const n=document.createElementNS(NS,tag);for(const [k,val] of Object.entries(attrs))n.setAttribute(k,val);v.append(n);return n;};el('rect',{x:40,y:40,width:708,height:368,rx:10,fill:'#754b32'});el('rect',{x:52,y:53,width:684,height:342,fill:'#19805d'});for(const p of [[52,53],[394,53],[736,53],[52,395],[394,395],[736,395]])el('circle',{cx:p[0],cy:p[1],r:8,fill:'#111c19'});for(const [k,p] of Object.entries(s.layout))el('circle',{cx:p[0],cy:p[1],r:ballRadius,fill:k==='cue'?'#f4cb48':'#fffdf3',stroke:'#c2b486','stroke-width':.5});const p=s.layout[s.striker];if(p)el('line',{x1:p[0]-Math.cos(s.heading)*(ballRadius+2),y1:p[1]-Math.sin(s.heading)*(ballRadius+2),x2:p[0]-Math.cos(s.heading)*135,y2:p[1]-Math.sin(s.heading)*135,stroke:'#dfb985','stroke-width':3});return v;}
async function capturePositionPhoto(){const copy=svg.cloneNode(true);copy.setAttribute('xmlns','http://www.w3.org/2000/svg');copy.setAttribute('width','764');copy.setAttribute('height','422');const data=new XMLSerializer().serializeToString(copy),url=URL.createObjectURL(new Blob([data],{type:'image/svg+xml;charset=utf-8'}));try{const img=new Image();await new Promise((resolve,reject)=>{img.onload=resolve;img.onerror=reject;img.src=url;});const canvas=document.createElement('canvas');canvas.width=640;canvas.height=354;const ctx=canvas.getContext('2d');ctx.drawImage(img,0,0,640,354);return canvas.toDataURL('image/jpeg',.78);}catch{return null;}finally{URL.revokeObjectURL(url);}}
function renderArchive(){const root=$('labArchiveList');root.replaceChildren();if(!positions.length){const p=document.createElement('p');p.textContent='Архив пуст. Нажмите «Фото позиции» на рабочем столе.';root.append(p);return;}for(const e of positions){const card=document.createElement('article');card.className='labArchiveCard';let thumbnail=e.photo?.startsWith('data:image/jpeg;base64,')?document.createElement('img'):positionPreview(e.position);if(thumbnail.tagName==='IMG'){thumbnail.src=e.photo;thumbnail.alt='Фото позиции';}const info=document.createElement('div'),date=document.createElement('small'),note=document.createElement('textarea'),controls=document.createElement('div'),load=document.createElement('button'),remove=document.createElement('button');date.textContent=new Date(e.savedAt).toLocaleString('ru-RU');note.placeholder='Комментарий к позиции';note.value=e.comment??'';note.maxLength=1000;note.onchange=()=>{e.comment=note.value;if(!saveWorkspace(localStorage,ARCHIVE_KEY,positions))$('labStatus').textContent='Комментарий не сохранён: хранилище заполнено.';};load.type='button';load.disabled=!canPlaceBalls();load.title=canPlaceBalls()?'':'Загрузка расстановки доступна в тренировке.';load.textContent='Восстановить';load.onclick=()=>{if(!canPlaceBalls())return;if(restoreWorkspace(e.position)){historyCursor=shotHistory.length;replaceShotIndex=null;$('labPositionDialog').close();updateWorkspaceControls();$('labStatus').textContent='Позиция восстановлена из архива.';}};remove.textContent='Удалить';remove.onclick=()=>{positions=positions.filter(p=>p.id!==e.id);saveWorkspace(localStorage,ARCHIVE_KEY,positions);renderArchive();};controls.append(load,remove);info.append(date,note,controls);card.append(thumbnail,info);root.append(card);}}
$('labPositionArchive').onclick=()=>{renderArchive();$('labPositionDialog').showModal();};$('labArchiveClose').onclick=()=>$('labPositionDialog').close();
$('labPhotoPosition').onclick=async()=>{if(world||strokeRun||spaceCharge||replaying||seriesOriginal||capturingPhoto||!available().length)return;capturingPhoto=true;const position=workspaceSnapshot();let photo=null;try{photo=await capturePositionPhoto();}catch{}finally{capturingPhoto=false;}const entry={id:globalThis.crypto?.randomUUID?.()??Date.now()+'-'+Math.random(),position,photo,comment:'',savedAt:Date.now()},next=[entry,...positions].slice(0,POSITION_LIMIT);if(!saveWorkspace(localStorage,ARCHIVE_KEY,next)){entry.photo=null;if(!saveWorkspace(localStorage,ARCHIVE_KEY,next)){$('labStatus').textContent='Архив заполнен. Удалите старую позицию.';return;}}positions=next;renderArchive();if(!$('labPositionDialog').open)$('labPositionDialog').showModal();$('labStatus').textContent=entry.photo?'Фото и расстановка сохранены.':'Расстановка сохранена со схематичной миниатюрой.';};
function restore(keepGoal=false,snap=lastShot){
 const retry=keepGoal&&snap&&sessionType==='training'&&retryCutState&&
  (retryCutState.historyId===snap.historyId||snap===strikeUndo&&retryCutState.restored&&matchRetryLayout(retryCutState.layout))?retryCutState:null;
 const previousLayout=snap?.layout??initial,previousInitial=snap?.initial??previousLayout;
 const crossSet=snapshotBallSet(snap)!==ballSet&&!!snap;
 const nextLayout=crossSet?fitPositionBallSet(previousLayout,field,ballSet):structuredClone(previousLayout);
 const nextInitial=crossSet?fitPositionBallSet(previousInitial,field,ballSet):structuredClone(previousInitial);
 if(!nextLayout||!nextInitial){$('labStatus').textContent='Восстановление требует исходного комплекта шаров.';return false;}
 const ms=moscowRules();if(ms&&snap?.moscow)Object.assign(ms,snap.moscow);
 markStart=null;markDrag=null;stop();if(mode==='exercise'&&source?.physicsDemo==='roll-through-v1'&&Number.isInteger(snap?.manualExerciseStep))manualExerciseStep=snap.manualExerciseStep;cancelAimResult(snap?.confirmedAim);if(snap?.trainingMarks)trainingMarks=validTrainingMarks(snap.trainingMarks);goalPocket=keepGoal?(snap?snap.goalPocket??null:goalPocket):null;goalTarget=keepGoal?(snap?snap.goalTarget??null:goalTarget):null;goalKind=snap?.goalKind??'object';$('labPocketKind').value=goalKind;if(snap?.marks)marks=mode==='free'?workspaceMarks(snap.marks):validMarks(snap.marks);pocketMode=keepGoal&&!!snap?.pocketMode;fineOpen=keepGoal&&!!snap?.fineOpen;restEnabled=keepGoal&&!!snap?.restEnabled;world=null;layout=nextLayout;mixedBalls=normalizeMixedBalls(snap?.mixedBalls??mixedBalls,layout);initial=nextInitial;orientations=structuredClone(snap?.orientations??{});lastResult=null;lastShot=null;trace={};resetPrediction();selected=chosenBall=null;if(snap){cut=Number(snap.cut)||0;if(snap.reality)$('labReality').value=snap.reality;heading=snap.heading;side=snap.side;vertical=snap.vertical;if(snap.params){$('labCueElevation').value=snap.params.cueElevation;$('labSquirt').value=snap.params.squirtDegrees;$('labRubberCompression').value=snap.params.rubberCompression;restoreCalibration(snap.params);}$('labPower').value=snap.power;$('labAngle').value=heading*180/Math.PI;}selects(snap?.striker,snap?.target);rememberRailPractice(keepGoal&&!!snap?.railPractice);if(retry)retryCutState={...retry,restored:true};shelf();draw();$('labStatus').textContent='Предыдущая расстановка восстановлена.';return true;}
function restorePrevious(){
 if(sessionType==='auto')return;
 if(spaceCharge||replaying&&!isPracticeRetry()||seriesOriginal)return;
 const interrupted=!!strikeUndo&&!world;
 const snap=interrupted?strikeUndo:lastShot;
 if(!snap){$('labStatus').textContent='Нет предыдущего удара для восстановления.';return;}
 const recorded=shotHistory.findIndex(e=>e.before.historyId===snap.historyId);
 replaceShotIndex=interrupted||snap.cancelled?(snap.historyReplace??null):(recorded>=0?recorded:null);
 if(restore(true,snap)===false)return;
 lastShot=snap;
 saveFree();
 svg.focus({preventScroll:true});
 $('labStatus').textContent=(interrupted?'Удар отменён. Положение и настройки до замаха восстановлены.':'Положение и настройки перед последним ударом восстановлены.')+repeatHint();
}

function modify(k,p,anchored=false,meta=null){
 if(!canPlaceBalls())return false;
 const ms=moscowRules();
 if(ms&&k==='cue'&&ms.house){const c=config();if(!validMoscowPlacement((p.x-field.x)/S,(p.y-field.y)/S,inputLayout(),c,ms.house))return false;}
 const occupied=Object.hasOwn(layout,k),r=meta?mixedBallRadiusPx(meta,ballRadius):occupied?mixedRadius(k):ballRadius;
 const xy=anchored?[p.x,p.y]:[clamp(p.x,field.x+r,field.x+field.w-r),clamp(p.y,field.y+r,field.y+field.h-r)];
 if(Object.entries(layout).some(([id,q])=>id!==k&&Math.hypot(q[0]-xy[0],q[1]-xy[1])<r+mixedRadius(id)))return false;
 clearBallMarquee();if(historyCursor===shotHistory.length)replaceShotIndex=null;dropFrames.clear();goalPocket=null;lastResult=null;lastShot=null;delete orientations[k];
 if(meta)mixedBalls[k]=meta;else if(!occupied)delete mixedBalls[k];
 layout[k]=xy;initial=JSON.parse(JSON.stringify(layout));world=null;trace={};resetPrediction();return true;
}

// Empty cloth accepts a separate longitudinal drag without changing aim.
const tableStrokeToggle=$('labTableStroke'),tableStrokeMode=$('labTableStrokeMode');
let tableStroke=null;
try{
 tableStrokeToggle.checked=localStorage.getItem('onbill-table-stroke-v1')!=='off';
 tableStrokeMode.value=localStorage.getItem('onbill-table-stroke-mode-v1')==='release'?'release':'manual';
}catch(_){}
tableStrokeMode.disabled=!tableStrokeToggle.checked;
function stopTableStroke(commit=false){
 const g=tableStroke;if(!g)return;tableStroke=null;
 svg.classList.remove('tableStrokeActive');
 const fire=g.active&&g.release&&g.ready&&commit&&g.force>0&&!world&&!strokeRun&&!spaceCharge;
 const held=fire?mouseStroke.releaseExternalDraw(g.id):null;
 if(held===null&&g.active)mouseStroke.endExternal(g.id,commit&&!g.release);
 if(svg.hasPointerCapture(g.id))svg.releasePointerCapture(g.id);
 if(held!==null){
  $('labPower').value=g.force;executeStrike(held*1000,false,null,null,{presetPower:g.force,release:true});
 }else if(g.active&&g.release&&commit){
  $('labStatus').textContent=g.force>0?'Удар не выполнен: отпускайте кий у моста.':'Сила 0: удара нет.';
 }
}
function startTablePointer(e,p,quietGesture=false){
 if(!tableStrokeToggle.checked||tableStroke||world||replaying||demoRunning||seriesOriginal||pocketMode||rulerOn||markMode||mouseStroke.active()||sessionType==='sandbox'||e.ctrlKey||e.metaKey||e.shiftKey)return false;
 if(!quietGesture&&(quietTable||e.pointerType==='touch'||e.altKey!==(sessionType==='training')))return false;
 if(!layout[$('labStriker').value]||p.x<field.x||p.x>field.x+field.w||p.y<field.y||p.y>field.y+field.h||e.target.closest('[data-ball],[data-pocket-hit],[data-pocket-shape]'))return false;
 if(!quietGesture&&e.target.closest('[data-cue-hand],[data-turn],[data-aim-handle]'))return false;
 tableStroke={id:e.pointerId,start:[p.x/S,p.y/S],angle:heading,active:false,release:tableStrokeMode.value==='release',force:Number($('labPower').value),bridge:mouseStroke.strokeLimitMM()/1000,ready:false};
 svg.setPointerCapture(e.pointerId);return true;
}
svg.addEventListener('pointermove',e=>{
 const g=tableStroke;if(!g||g.id!==e.pointerId)return;
 if(g.angle!==heading){stopTableStroke();return;}
 const q=point(e),p=tableStrokeProjection(g.start,[q.x/S,q.y/S],g.angle),c=tableStrokeCommand(p.back,p.cross,g.active);
 if(c.kind==='cancel'){stopTableStroke();return;}
 if(c.kind==='start'||c.kind==='move'){
  const draw=g.release?tableReleaseDraw(p.back,g.bridge):c;
  if(c.kind==='start'){
   g.active=mouseStroke.beginExternal(g.id,draw.travel);
   if(g.active)svg.classList.add('tableStrokeActive');
  }else mouseStroke.moveExternal(g.id,draw.travel);
  if(g.active&&g.release){
   const next=draw.ready?'Мост достигнут · отпустите для удара с выбранной силой.':'Замах на столе · отведите кий до моста.';
   g.ready=draw.ready;if($('labStatus').textContent!==next)$('labStatus').textContent=next;
  }else if(g.active&&c.kind==='start')$('labStatus').textContent='Замах на столе · проведите кий вперёд.';
 }
},true);
for(const type of ['pointerup','pointercancel','lostpointercapture'])svg.addEventListener(type,e=>{
 const g=tableStroke;if(g?.id!==e.pointerId)return;
 if(type==='pointerup'&&g.release&&g.active){
  const q=point(e),p=tableStrokeProjection(g.start,[q.x/S,q.y/S],g.angle);
  g.ready=g.angle===heading&&tableStrokeCommand(p.back,p.cross,true).kind!=='cancel'&&tableReleaseDraw(p.back,g.bridge).ready;
 }
 stopTableStroke(type==='pointerup');
},true);
window.addEventListener('blur',()=>stopTableStroke());
tableStrokeMode.onchange=()=>{stopTableStroke();try{localStorage.setItem('onbill-table-stroke-mode-v1',tableStrokeMode.value);}catch(_){}};
tableStrokeToggle.onchange=()=>{if(!tableStrokeToggle.checked)stopTableStroke();tableStrokeMode.disabled=!tableStrokeToggle.checked;try{localStorage.setItem('onbill-table-stroke-v1',tableStrokeToggle.checked?'on':'off');}catch(_){}};
// Empty-cloth dragging in Training selects positions. Keep the existing table
// stroke on Alt/Option-drag there, so a selection can never accidentally strike.
const selectionLayer=markEl('g',{'pointer-events':'none','aria-hidden':'true'});
const selectionRect=markEl('rect',{'data-ball-marquee':'',rx:1,fill:'#b9ebff','fill-opacity':'.19',
 stroke:'#effaff','stroke-width':1.4,'stroke-dasharray':'5 3','vector-effect':'non-scaling-stroke',display:'none'});
const selectionRings=markEl('g',{});
selectionLayer.append(selectionRect,selectionRings);
svg.append(selectionLayer);
let ballMarquee=null,boxedBalls=new Set();
function paintBoxedBalls(ids){
 selectionRings.replaceChildren();
 for(const k of ids){
  const p=layout[k];if(!p)continue;
  selectionRings.append(markEl('circle',{'data-boxed-ball':k,cx:p[0],cy:p[1],r:ballRadius+2.3,
   fill:'none',stroke:'#16394e','stroke-width':3.5,'vector-effect':'non-scaling-stroke'}),
  markEl('circle',{cx:p[0],cy:p[1],r:ballRadius+2.3,fill:'none',stroke:'#c7f0ff',
   'stroke-width':1.7,'vector-effect':'non-scaling-stroke'}));
 }
}
function stopBallMarquee(){
 const old=ballMarquee;ballMarquee=null;selectionRect.setAttribute('display','none');
 if(old&&svg.hasPointerCapture(old.id))svg.releasePointerCapture(old.id);
}
function clearBallMarquee(){
 stopBallMarquee();if(boxedBalls.size||selectionRings.childElementCount){boxedBalls.clear();selectionRings.replaceChildren();}
}
function resizeBallMarquee(e){
 const g=ballMarquee;
 if(!g.moved&&Math.hypot(e.clientX-g.clientX,e.clientY-g.clientY)<5)return;
 g.moved=true;
 const [x,y]=markPoint(e),r=markRect({a:g.start,b:[x,y]});
 for(const [k,v] of Object.entries({x:r.x,y:r.y,width:r.w,height:r.h}))selectionRect.setAttribute(k,v);
 selectionRect.removeAttribute('display');
 g.ids=Object.entries(layout).filter(([,p])=>p[0]>=r.x&&p[0]<=r.x+r.w&&p[1]>=r.y&&p[1]<=r.y+r.h).map(([k])=>k);
 paintBoxedBalls(g.ids);
}
function canBoxBalls(){
 return sessionType==='training'&&!$('labPanel').hidden&&!strokeRun&&!world&&!spaceCharge&&!replaying&&
  !demoRunning&&!seriesOriginal&&!tableStroke&&!rulerOn&&!markMode&&!pocketMode&&!selected&&!cueAimLock&&!mouseStroke.active();
}
svg.addEventListener('pointerdown',e=>{
 if(quietTable&&tableStroke&&!e.isPrimary){consume(e);stopTableStroke();return;}
 if(quietTable&&e.isPrimary&&e.button===0&&!e.altKey&&!selected&&!cueAimLock&&!strokeRun&&!spaceCharge&&!ballMarquee){
  const pos=point(e),striker=layout[$('labStriker').value];
  if(striker&&!Object.values(layout).some(q=>Math.hypot(pos.x-q[0],pos.y-q[1])<=ballRadius+2)){
   const h=angle(),c=livePocketParams();
   const tip=accessibleTip({x:(striker[0]-field.x)/S,y:(striker[1]-field.y)/S},h,side,vertical,c);
   const p=cuePose(striker,h,ballRadius,tip.side);
   const matrix=svg.getScreenCTM(),scaleOnScreen=matrix?Math.hypot(matrix.a,matrix.b)||1:1;
   const tolerance=Math.max(.10,Math.min(.18,21/(S*scaleOnScreen)));
   if(nearTableCue([p[0]/S,p[1]/S],[pos.x/S,pos.y/S],h,cueSpec().lengthMm/1000,tolerance)&&startTablePointer(e,pos,true)){
    consume(e);cancelBallTaps();clearBallMarquee();stopCueMove();stopPowerHold();stopAimHold();
    svg.focus({preventScroll:true});return;
   }
  }
 }
 if(sessionType!=='training'||e.button!==0||!e.isPrimary||ballMarquee)return;
 if(boxedBalls.size){clearBallMarquee();$('labRemove').disabled=!removableBall();}
 if(!canBoxBalls()||e.pointerType==='touch'||e.altKey||e.ctrlKey||e.metaKey||e.shiftKey||
  e.target.closest('[data-ball],[data-cue-hand],[data-turn],[data-aim-handle],[data-pocket-hit],[data-pocket-shape]'))return;
 const p=point(e);
 if(p.x<field.x||p.x>field.x+field.w||p.y<field.y||p.y>field.y+field.h||
  Object.values(layout).some(q=>Math.hypot(p.x-q[0],p.y-q[1])<=ballRadius+2))return;
 consume(e);cancelBallTaps();stopCueMove();stopPowerHold();stopAimHold();
 $('labAnchorMenu').hidden=true;svg.focus({preventScroll:true});
 ballMarquee={id:e.pointerId,start:[p.x,p.y],clientX:e.clientX,clientY:e.clientY,moved:false,ids:[]};
 svg.setPointerCapture(e.pointerId);
},true);
svg.addEventListener('pointermove',e=>{
 if(ballMarquee?.id!==e.pointerId)return;consume(e);resizeBallMarquee(e);
},true);
for(const type of ['pointerup','pointercancel','lostpointercapture'])svg.addEventListener(type,e=>{
 const g=ballMarquee;if(g?.id!==e.pointerId)return;consume(e);
 if(type==='pointerup'){
  resizeBallMarquee(e);stopBallMarquee();
  if(g.moved){
   boxedBalls=new Set(g.ids);chosenBall=null;draw();
   $('labStatus').textContent=boxedBalls.size?'Выделено: '+boxedBalls.size+' · Delete / Backspace — убрать шары.':'В рамке нет шаров.';
  }else{
   const spot=spotDefs.find(p=>{const [x,y]=coords(p);return Math.hypot(g.start[0]-x,g.start[1]-y)<ballRadius*1.1;});
   if(spot)openAnchor(spot.id);
  }
 }else{clearBallMarquee();$('labRemove').disabled=!removableBall();}
},true);
window.addEventListener('blur',()=>{if(ballMarquee)clearBallMarquee();});

const sandboxPlace=$('labSandboxPlace'),sandboxHand=$('labSandboxHand'),sandboxElastic=$('labSandboxElastic');
for(const [button,glyph] of [[sandboxHand,'🤚'],[sandboxElastic,'🪃']]){
 const icon=document.createElement('span');icon.setAttribute('aria-hidden','true');icon.textContent=glyph+' ';button.prepend(icon);
}
let elasticEnabled=false;
const elasticOverlay=markEl('g',{'data-sandbox-elastic':'','aria-hidden':'true','pointer-events':'none',display:'none'});
const elasticFork=markEl('path',{'data-elastic-part':'fork'});
const elasticBand=markEl('path',{'data-elastic-part':'band'});
const elasticAim=markEl('path',{'data-elastic-part':'aim'});
const elasticGhost=markEl('circle',{'data-elastic-part':'ghost'});
elasticOverlay.append(elasticAim,elasticFork,elasticBand,elasticGhost);svg.append(elasticOverlay);
function setSandboxElastic(enabled,{activate=false}={}){
 cancelSandboxDrag();elasticEnabled=enabled;
 sandboxHand.setAttribute('aria-pressed',String(!enabled));
 sandboxElastic.setAttribute('aria-pressed',String(enabled));
 if(enabled||activate)sandboxPlace.checked=false;
 $('labStatus').textContent=sandboxPlace.checked?'Только расстановка · перетащите шар на новое место.':
   enabled?'Резинка · потяните шар назад и отпустите.':'Бросок рукой · бросьте шар коротким движением или закрутите его кругом.';
}
sandboxHand.onclick=()=>setSandboxElastic(false,{activate:true});
sandboxElastic.onclick=()=>setSandboxElastic(true);
sandboxPlace.onchange=()=>setSandboxElastic(false);
function paintSandboxElastic(g,p){
 const [x,y]=g.origin,dx=p.x-g.pick.x,dy=p.y-g.pick.y,d=Math.hypot(dx,dy);
 g.pull=[dx,dy];
 if(d<.6){elasticOverlay.setAttribute('display','none');return;}
 const ux=dx/d,uy=dy/d,nx=-uy,ny=ux,r=ballRadius,T=Math.min(d,S*.55),px=x+ux*T,py=y+uy*T;
 const a=[x+nx*r*1.30,y+ny*r*1.30],b=[x-nx*r*1.30,y-ny*r*1.30];
 const forkEnd=[x+ux*r*.76,y+uy*r*.76],lx=x-ux*r*1.45,ly=y-uy*r*1.45,
  ex=x-ux*(r*2.35+Math.min(T*.45,34)),ey=y-uy*(r*2.35+Math.min(T*.45,34));
 elasticFork.setAttribute('d','M'+a.join(' ')+' Q'+forkEnd.join(' ')+' '+b.join(' '));
 elasticBand.setAttribute('d','M'+a.join(' ')+' L'+px+' '+py+' L'+b.join(' '));
 elasticAim.setAttribute('d','M'+lx+' '+ly+' L'+ex+' '+ey+' M'+(ex+ux*5+nx*3)+' '+(ey+uy*5+ny*3)+' L'+ex+' '+ey+' L'+(ex+ux*5-nx*3)+' '+(ey+uy*5-ny*3));
 elasticGhost.setAttribute('cx',px);elasticGhost.setAttribute('cy',py);elasticGhost.setAttribute('r',r);
 elasticOverlay.removeAttribute('display');
}
function cancelSandboxDrag(){
 elasticOverlay.setAttribute('display','none');
 const g=sandboxDrag;if(!g)return;
 sandboxDrag=null;svg.classList.remove('sandboxDragging');delete svg.dataset.sandboxSpin;
 if(svg.hasPointerCapture(g.pointer))svg.releasePointerCapture(g.pointer);
}
function sandboxBlocked(){return sessionType!=='sandbox'||strokeRun||spaceCharge||demoRunning||seriesOriginal||replaying||fastForward||world&&!lastShot?.execution?.handThrow;}
function sandboxLiveLayout(){return world?Object.fromEntries(world.balls.filter(b=>!b.potted).map(b=>[b.id,coords(b)])):layout;}
function startSandboxThrow(id,h,{favorite=null,spread=null}={}){
 if(sandboxBlocked())return;
 if(world&&!spread){
  const scene=sandboxLiveLayout();
  if(!scene[id])return;
  h={...h,motion:sandboxMotion(world.balls,id)};
  orientations=Object.fromEntries(world.balls.filter(b=>!b.potted).map(b=>[b.id,b.q.slice()]));
  layout=scene;initial=structuredClone(layout);mixedBalls=normalizeMixedBalls(mixedBalls,layout);
 }
 if(spread){
  layout=Object.fromEntries(spread.map(b=>[b.id,coords(b)]));
  initial=structuredClone(layout);mixedBalls=normalizeMixedBalls(mixedBalls,layout);
  mode='free';source=null;sourceLayout=null;trainingMarks=[];marks=[];orientations={};
  historyCursor=shotHistory.length;replaceShotIndex=null;selected=chosenBall=null;
  $('labAuthor').checked=false;$('labSource').textContent='Песочница · шары вразнобой';
 }
 if(!layout[id])return;
 const params={...config(),...favorite?.params,...favorite?.execution.params},next=makeWorld(inputLayout(),{...params,recordTrails:true,recordSpeed:true});
 for(const b of next.balls)b.q=orientations[b.id]?.slice()??initialBallOrientation(b.id);
 const speed=launchSandboxAction(next,id,h);
 if(!next.running)return;
 stopCueMove();stopPowerHold();stopAimHold();mouseStroke.cancel(false);
 hideReview(true);clearRuler();resetPrediction();cancelAnimationFrame(raf);
 dropFrames.clear();impactEffects=[];pocketEffects=[];soundCursor=0;lastBallTap=null;
 goalPocket=goalTarget=null;pocketMode=fineOpen=false;selects(id,'');strikeUndo=null;
 const angle=speed?normalizeHeading(Math.atan2(h.vy,h.vx)):heading;
 lastShot={...workspaceSnapshot(),heading:angle,side:0,vertical:0,reality:'exact',
  params,execution:{angle,side:0,vertical:0,power:Number($('labPower').value),handThrow:{...h}},
  historyId:(globalThis.crypto?.randomUUID?.()??String(Date.now())),historyReplace:replaceShotIndex??(historyCursor<shotHistory.length?historyCursor:null)};
 replaceShotIndex=null;
 world=next;lastResult=null;trace=Object.fromEntries(Object.entries(layout).map(([k,p])=>[k,[p]]));
 traceAt=0;last=null;acc=0;wasRunning=true;clock.reset();if(favorite||!analysis.enabled())clock.setRate(1);
 unlockAudio();draw();
 const spinName=h.spin>0?'вращение по часовой':h.spin<0?'вращение против часовой':'';
 $('labStatus').textContent=h.kind==='scatter'?'Рассыпаю шары · '+next.balls.length+' на столе. Можно брать их на ходу.':speed?(h.kind==='elastic'?'Резинка · ':'Бросок · ')+label(id)+' · '+speed.toFixed(2).replace('.',',')+' м/с'+
   (spinName?' · '+spinName:h.curve<0?' · дуга влево':h.curve>0?' · дуга вправо':' · прямо'):
   'Шар крутится на месте · '+label(id)+' · '+spinName;
 raf=requestAnimationFrame(tick);
}
$('labSandboxScatter').onclick=()=>{
 if(sandboxBlocked()||sandboxDrag||drag||aimDrag||shelfDrag||selected||ballMarquee)return;
 const ids=Object.keys(sandboxLiveLayout()),spread=scatterForSandbox(ids.length?ids:keys,config());
 const action=sandboxScatterAction(spread);
 if(action)startSandboxThrow(action.id,action.h,{spread});
};
svg.addEventListener('pointerdown',e=>{
 if(sandboxBlocked()||e.button!==0||!e.isPrimary||markMode||rulerOn||selected||sandboxDrag||drag||aimDrag||shelfDrag)return;
 const p=point(e),positions=world?world.balls.filter(b=>!b.potted).map(b=>[b.id,renderBallPoint(b),b.radius*S]):Object.entries(layout).map(([id,q])=>[id,q,mixedRadius(id)]);
 const pair=positions.find(([,q,r])=>q&&Math.hypot(p.x-q[0],p.y-q[1])<=r+2);
 consume(e);svg.focus({preventScroll:true});
 if(!pair)return;
 const [id,shown]=pair,[x,y]=world?coords(ballMap(world).get(id)):shown;
 if(world)arrestSandboxBall(ballMap(world).get(id));
 cancelCalculation();stopTableStroke();releaseCueAimLock();stopAimHold();stopCueMove();
 sandboxDrag={pointer:e.pointerId,id,elastic:elasticEnabled&&!sandboxPlace.checked,origin:[x,y],pick:{x:p.x,y:p.y},pull:[0,0],offset:[x-p.x,y-p.y],samples:[{x:p.x,y:p.y,t:e.timeStamp}],turnSamples:[{x:p.x,y:p.y,t:e.timeStamp}],moved:false,swept:false,curve:0,spin:0};
 svg.classList.add('sandboxDragging');svg.setPointerCapture(e.pointerId);
},true);
function moveSandboxBall(e){
 const g=sandboxDrag,p=point(e),scene=sandboxLiveLayout(),a=scene[g.id];
 if(!a)return;
 if(g.elastic){paintSandboxElastic(g,p);return;}
 g.curve=e.shiftKey?(e.altKey?1:-1):0;
 const latest=g.samples.at(-1),travel=Math.hypot(p.x-latest.x,p.y-latest.y);
 if(travel>=(g.swept?.16:.65)){
  const sample={x:p.x,y:p.y,t:e.timeStamp};
  g.swept=true;g.samples.push(sample);g.turnSamples.push(sample);
  while(g.turnSamples.length>110||g.turnSamples.length>2&&e.timeStamp-g.turnSamples[0].t>890)g.turnSamples.shift();
  const turn=$('labSandboxPlace').checked?{spin:0}:gestureRotation(g.turnSamples,e.timeStamp,S);
  if(turn.spin!==g.spin){g.spin=turn.spin;svg.dataset.sandboxSpin=g.spin>0?'cw':g.spin<0?'ccw':'';}
  while(g.samples.length>25||g.samples.length>2&&e.timeStamp-g.samples[0].t>170)g.samples.shift();
 }
 const vector=[p.x+g.offset[0]-a[0],p.y+g.offset[1]-a[1]],length=Math.hypot(...vector);
 if(length<(g.moved?.16:sandboxPlace.checked?1.8:.65))return;
 const obstacles=Object.entries(scene).filter(([id])=>id!==g.id).map(([,q])=>q);
 let next=null;
 for(const fraction of [1,.75,.5,.25]){next=cueBallKeyboardPosition(a,vector,fraction,field,ballRadius,obstacles);if(next)break;}
 if(!next)return;
 if(world){
  const ball=ballMap(world).get(g.id);
  if(!ball||ball.potted||Object.entries(scene).some(([id,q])=>id!==g.id&&Math.hypot(q[0]-next[0],q[1]-next[1])<mixedRadius(id)+mixedRadius(g.id)))return;
  ball.x=(next[0]-field.x)/S;ball.y=(next[1]-field.y)/S;
 }else if(!modify(g.id,{x:next[0],y:next[1]}))return;
 g.moved=true;
 draw();
}
svg.addEventListener('pointermove',e=>{
 if(sandboxDrag?.pointer!==e.pointerId)return;consume(e);moveSandboxBall(e);
},true);
for(const type of ['pointerup','pointercancel','lostpointercapture'])svg.addEventListener(type,e=>{
 const g=sandboxDrag;if(g?.pointer!==e.pointerId)return;
 consume(e);
 if(type==='pointerup')moveSandboxBall(e);
 if(g.elastic){
  const v=type==='pointerup'?elasticLaunch(g.pull[0],g.pull[1],S):null;
  cancelSandboxDrag();
  if(v)startSandboxThrow(g.id,{vx:v[0],vy:v[1],curve:0,spin:0,kind:'elastic'});
  return;
 }
 const fling=type==='pointerup'&&!$('labSandboxPlace').checked&&g.swept;
 const turn=fling?gestureRotation(g.turnSamples,e.timeStamp,S):{spin:0,inPlace:false};
 const velocity=fling&&!turn.inPlace?gestureVelocity(g.samples,e.timeStamp,S):null;
 cancelSandboxDrag();
 if(velocity||turn.inPlace)startSandboxThrow(g.id,{vx:velocity?.[0]??0,vy:velocity?.[1]??0,
   curve:g.curve||turn.spin*.6,spin:turn.spin});
 else if(g.moved){draw();saveFree();$('labStatus').textContent=label(g.id)+' · позиция выставлена.';}
 else{selects(g.id,'');draw();$('labStatus').textContent=label(g.id)+' · потяните и отпустите шар на движении.';}
},true);
window.addEventListener('blur',cancelSandboxDrag);
svg.addEventListener('pointerdown',e=>{if(e.button!==0||!e.isPrimary||strokeRun||world?.running||spaceCharge)return;e.preventDefault();document.getSelection()?.removeAllRanges();svg.focus({preventScroll:true});const pocket=e.target.closest('[data-pocket-hit],[data-pocket-shape]');if(pocket)return;const turn=e.target.closest('[data-turn]'),mark=e.target.closest('[data-aim-handle]'),pos=point(e),hitBall=ballAtPointer(e,pos);if(!hitBall)cancelBallTaps();if(!hitBall&&!selected&&!markMode){const spot=spotDefs.find(p=>Math.hypot(pos.x-coords(p)[0],pos.y-coords(p)[1])<ballRadius*1.1);if(spot){openAnchor(spot.id);return;}}$('labAnchorMenu').hidden=true;if(!selected&&!hitBall&&(mark||turn)){aimDrag={id:e.pointerId,rear:turn?.dataset.turn==='rear',pointerAngle:Math.atan2(pos.y-layout[$('labStriker').value][1],pos.x-layout[$('labStriker').value][0]),relative:e.shiftKey};svg.classList.add('cueDragging');svg.setPointerCapture(e.pointerId);return;}if(world){dropFrames.clear();layout=Object.fromEntries(world.balls.filter(b=>!b.potted).map(b=>[b.id,coords(b)]));world=null;trace={};initial=JSON.parse(JSON.stringify(layout));selects();shelf();}const k=hitBall;if(selected){if(e.pointerType==='touch'&&immersive&&!quietTable){zoomPendingPlacement=e.pointerId;return;}placePaletteBall(point(e));return;}if(k&&layout[k]){chosenBall=k;if(rulerAnchor&&rulerAnchor.k!==k)rulerAnchor=null;draw();drag={k,id:e.pointerId,x:e.clientX,y:e.clientY,moved:false,offset:boardZoom?.scale()>1?[layout[k][0]-pos.x,layout[k][1]-pos.y]:null};svg.setPointerCapture(e.pointerId);queueBallHold(drag);return;}startTablePointer(e,pos);});
svg.addEventListener('pointermove',e=>{if(aimDrag?.id===e.pointerId){if(activeKeyboardMode!=='aim')return;const p=layout[$('labStriker').value],v=point(e);if(p&&Math.hypot(v.x-p[0],v.y-p[1])>ballRadius+2){
 const a=Math.atan2(v.y-p[1],v.x-p[0]);
 if(e.shiftKey)aimDrag.relative=true;
 const delta=normalizeHeading(a-aimDrag.pointerAngle);
 aimDrag.pointerAngle=a;
 if(aimDrag.relative)aimDrag.anchor=null;
 setHeading(aimDrag.relative?heading+delta*(e.shiftKey?1/12:1):assistedHeading(a+(aimDrag.rear?Math.PI:0),aimDrag),aimDrag.relative);
 }return;}if(drag?.id!==e.pointerId||drag.held)return;if(!drag.moved&&Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<(drag.offset?3:5))return;drag.moved=true;cancelBallHold();cancelBallTaps();if(!canPlaceBalls())return;const pos=point(e),k=drag.k;if(drag.offset){pos.x+=drag.offset[0];pos.y+=drag.offset[1];}const anchor=rulerAnchor?.k===k?rulerDefs.find(p=>p.id===rulerAnchor.id):null;if(anchor&&rulerOn){const xy=[clamp(pos.x,field.x,field.x+field.w),clamp(pos.y,field.y,field.y+field.h)],r=rulerMeasure(k,anchor,xy);if(r.snap){const q=coords({x:r.snap[0],y:r.snap[1]});modify(k,{x:q[0],y:q[1]},true);}else $('labStatus').textContent='Эта позиция занята или выходит за границы поля.';}else modify(k,pos);draw();});svg.addEventListener('pointerup',e=>{if(drag&&drag.id!==e.pointerId)return;cancelBallHold();if(drag?.id===e.pointerId&&!drag.moved&&!drag.held)handleBallTap(drag.k);if(canPlaceBalls()&&drag?.moved&&rulerOn&&rulerAnchor?.k===drag.k)$('labStatus').textContent=$('labRulerReadout').textContent;drag=null;aimDrag=null;svg.classList.remove('cueDragging');});for(const event of ['pointercancel','lostpointercapture'])svg.addEventListener(event,e=>{
 if(drag?.id!==e.pointerId&&aimDrag?.id!==e.pointerId)return;
 cancelBallHold();cancelBallTaps();drag=null;aimDrag=null;svg.classList.remove('cueDragging');
});
svg.addEventListener('pointerdown',e=>{if(drag&&drag.id!==e.pointerId){cancelBallHold();drag.held=true;}},true);
svg.addEventListener('pointerleave',e=>{if(drag?.id===e.pointerId){cancelBallHold();drag.held=true;}});
window.addEventListener('blur',()=>{if(drag){cancelBallHold();drag.held=true;}});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&drag){cancelBallHold();drag.held=true;}});

function ballAtPointer(e,pos){
 const hit=e.target.closest('[data-ball]')?.dataset.ball;
 if(hit&&layout[hit])return hit;
 let closest=null,distance=Infinity;
 for(const [id,p] of Object.entries(layout)){
  const d=Math.hypot(pos.x-p[0],pos.y-p[1]);
  if(d<distance&&d<=mixedRadius(id)+2){closest=id;distance=d;}
 }
 return closest;
}
function placePaletteBall(p){
 if(selected&&p.x>=field.x&&p.x<=field.x+field.w&&p.y>=field.y&&p.y<=field.y+field.h&&modify(selected,p)){
  selected=null;selects();shelf();draw();
 }
}
svg.addEventListener('pointerup',e=>{if(zoomPendingPlacement===e.pointerId){zoomPendingPlacement=null;placePaletteBall(point(e));}});
svg.addEventListener('pointercancel',()=>{zoomPendingPlacement=null;});
 // Pocket gestures are independent of ball dragging, table double-click and native context menus.
const pocketHit=e=>{const n=e.target.closest('[data-pocket-hit],[data-pocket-shape]');return n?.dataset.pocketHit??n?.dataset.pocketShape??null;};
let pocketClickTimer=0;
function clearPocketClick(){clearTimeout(pocketClickTimer);pocketClickTimer=0;}
// The direction/first geometric contact changes as the player aims. Only
// a ball the player actually selected may restrict a pocket-menu query.
function currentPocketPair(striker){
 return chosenBall&&chosenBall!==striker&&Object.hasOwn(layout,chosenBall)?chosenBall:null;
}
let acceptedPocketPlan=null,lastPocketTap=null,pocketTouch=null;
let shortcutPocket=null,pocketChoiceEpoch=0;
function rememberShortcutPocket(id){
 const striker=$('labStriker').value,target=currentPocketPair(striker);
 if(!target||!pocketNodes.has(id))return false;
 if(shortcutPocket)pocketNodes.get(shortcutPocket.id)?.removeAttribute('data-pocket-hotkey-selected');
 shortcutPocket={id,striker,target,layout};
 pocketNodes.get(id).setAttribute('data-pocket-hotkey-selected','');
 return true;
}
function currentShortcutPocket(){
 if(!shortcutPocket)return null;
 const striker=$('labStriker').value;
 if(shortcutPocket.layout!==layout||shortcutPocket.striker!==striker||shortcutPocket.target!==currentPocketPair(striker)){
  pocketNodes.get(shortcutPocket.id)?.removeAttribute('data-pocket-hotkey-selected');
  shortcutPocket=null;return null;
 }
 return shortcutPocket.id;
}

// Carry explicit mouse selection into the strike snapshot. After finishShot
// the balls/selection are replaced, so a retained pointer to live layout
// would no longer identify the pot the player wants to try again.
function snapshotPocketVariant(){
 const verified=goalPocket&&acceptedPocketPlan===pocketPlanKey(Number($('labPower').value))&&layout[goalTarget];
 const id=currentShortcutPocket()||(verified?goalPocket:null),striker=$('labStriker').value;
 const target=currentPocketPair(striker)||(verified?goalTarget:null);
 return id&&target?{id,striker,target,epoch:pocketChoiceEpoch}:null;
}
function retryPocketVariantSnapshot(){
 const snap=strikeUndo&&!world?strikeUndo:lastShot,call=snap?.pocketVariant;
 if(!call||call.epoch!==pocketChoiceEpoch||!pocketNodes.has(call.id)||!snap.layout?.[call.striker]||!snap.layout?.[call.target]||
  call.striker===call.target||snap.striker!==call.striker||!aimAssisted()||
  ['sandbox','auto'].includes(sessionType)||((world?.running||strokeRun)&&sessionType!=='training')||
  spaceCharge||replaying||demoRunning||seriesOriginal||trainingTray.active()||markMode||selected||rulerOn||
  tableStroke||mouseStroke.active()||$('labPanel').hidden)return null;
 return {snap,call};
}
function retryPocketVariant(number,retry){
 if(world&&!world.running)finishShot();
 const {snap,call}=retry;
 if(restore(true,snap)===false)return;
 // If the previous shot was completed, retain it for E/R and keep it in
 // history. A later alternate is a fresh shot, not a destructive overwrite.
 lastShot=snap.cancelled?null:snap;
 historyCursor=shotHistory.length;replaceShotIndex=null;
 chosenBall=call.target;
 selects(call.striker,call.target);
 if(!rememberShortcutPocket(call.id))return;
 draw();
 openPocketPlans(call.id,number);
}

function pocketPlanKey(force){return JSON.stringify([layout,mixedBalls,$('labStriker').value,goalTarget,goalPocket,goalKind,heading,force,side,vertical,config()]);}
function planBusy(){return !!(['sandbox','auto'].includes(sessionType)||world?.running||spaceCharge||strokeRun||mouseStroke.active()||replaying||demoRunning||seriesOriginal||markMode||selected||rulerOn||$('labPanel').hidden);}
const ballAutoClient=createPhysicsClient(()=>new Worker(new URL('./pocket-plan-worker.js?v=285',import.meta.url),{type:'module'}));
const BALL_CLICK_MS=340;
let autoAimSerial=0,lastAutoChoice=null;
const autoAimCache=new Map();
let releaseBallAuto=null;
function cancelBallTaps(){
 clearTimeout(ballTapTimer);ballTapTimer=0;lastBallTap=null;
 releaseBallAuto?.(false);releaseBallAuto=null;
 autoAimSerial++;hideRailNotice('auto');ballAutoClient?.cancel();
}
const BALL_HOLD_MS=550;
let ballHoldTimer=0;
function cancelBallHold(){clearTimeout(ballHoldTimer);ballHoldTimer=0;}
function queueBallHold(gesture){
 cancelBallHold();
 if(rulerOn||sessionType==='sandbox'||sessionType==='auto')return;
 ballHoldTimer=setTimeout(()=>{
  ballHoldTimer=0;
  if(drag!==gesture||gesture.moved||gesture.held||!layout[gesture.k]||planBusy()||
     document.hidden||document.querySelector('dialog[open]'))return;
  gesture.held=true;
  cancelBallTaps();makeStriker(gesture.k);
 },BALL_HOLD_MS);
}
function makeStriker(k){
 const old=$('labStriker').value;
 if(!layout[k]||k===old)return;
 pocketChoiceEpoch++;prepareAim();selects(k,'');chosenBall=k;fineOpen=false;goalPocket=goalTarget=null;
 pocketMode=false;side=vertical=0;const p=layout[k],q=layout[old];
 setHeading(q?Math.atan2(q[1]-p[1],q[0]-p[0]):heading);
 $('labStatus').textContent='Новый биток: '+label(k);
 if($('labStriker').value===k){cueSelectionSound(k);suggestNextCoach(k);}
}
function handleBallTap(k){
 pocketChoiceEpoch++;
 const old=$('labStriker').value;
 if(rulerOn){cancelBallTaps();chosenBall=k;fineOpen=false;draw();$('labStatus').textContent='Выбран '+label(k)+'. Нажмите лузу или отметку.';return;}
 const now=performance.now();
 const count=lastBallTap?.k===k&&now-lastBallTap.at<=BALL_CLICK_MS?lastBallTap.count+1:1;
 cancelBallTaps();chosenBall=k;
 if(count===3){makeStriker(k);return;}
 lastBallTap={k,count,at:now};
 if(count===2&&k!==old&&aimAssisted()){
   const b=inputLayout().find(ball=>ball.id===k),nearest=sortedBallPockets(b,config())[0];
   if(nearest)showRailNotice('auto',nearest.id);
   // Use the triple-click recognition window for the worker calculation.
   // Commit only if no third click follows and the table is still unchanged.
   const ready=new Promise(resolve=>{
     releaseBallAuto=resolve;
     ballTapTimer=setTimeout(()=>{
       lastBallTap=null;ballTapTimer=0;releaseBallAuto=null;resolve(true);
     },BALL_CLICK_MS);
   });
   void chooseShotForBall(k,ready);
   return;
 }
 if(k===old){fineOpen=false;$('labStatus').textContent='Выберите прицельный шар.';draw();}
 else if(old&&layout[old]){selectTarget(k,false);$('labStatus').textContent='Выбран прицельный шар: '+label(k)+' · прицел в лоб.';}
 else {selects(k,'');fineOpen=false;draw();}
}
const ballAutoState=()=>JSON.stringify([layout,$('labStriker').value,chosenBall,heading,side,vertical,$('labPower').value,config(),sessionType]);
async function chooseShotForBall(k,ready){
 if(hasMixedGeometry()){selectTarget(k,false);$('labStatus').textContent='Смешанные размеры: выставлено направление в лоб.';return;}
 if(!aimAssisted()||planBusy()||!layout[k]||k===$('labStriker').value||chosenBall!==k){hideRailNotice('auto');return;}
 const before=ballAutoState(),serial=++autoAimSerial;
 const args={balls:inputLayout(),strikerId:$('labStriker').value,targetId:k,gameKey:'russian',
   force:Number($('labPower').value),tip:{side,vertical},aim:heading,physicsOptions:config()};
 const pairKey=JSON.stringify([args.balls,args.strikerId,k,args.physicsOptions,sessionType]);
 const preference=lastAutoChoice?.key===pairKey&&lastAutoChoice.kind==='object'?'self':'object';
 args.preference=preference;
 const key=JSON.stringify(args);
 $('labStatus').textContent='Автоматический режим · проверяю '+label(k)+'…';
 try{
   let value;
   if(autoAimCache.has(key))value=autoAimCache.get(key);
   else{
     const result=await ballAutoClient.request('auto',args,p=>{
       if(autoAimSerial===serial&&ballAutoState()===before)showRailNotice('auto',p.pocketId);
     });
     if(result.cancelled)return;
     value=result.value;
     if(autoAimCache.size>=16)autoAimCache.delete(autoAimCache.keys().next().value);
     autoAimCache.set(key,value);
   }
   if(!await ready||autoAimSerial!==serial||planBusy()||ballAutoState()!==before)return;
   if(!value){
     if(preference==='self')lastAutoChoice=null;
     $('labStatus').textContent=preference==='self'?'Автоматический режим · подтверждённый свояк не найден.':'Автоматический режим · подтверждённый вариант не найден.';return;
   }
   const {pocketId,kind,plan}=value;
   lastAutoChoice={key:pairKey,kind};

   applyPocketShot({...args,pocketId},kind,'Автоматический режим · '+(kind==='object'?'чужой':'свояк')+' · '+pocketLabel(pocketId),plan);
 }catch(_){
   if(await ready&&autoAimSerial===serial&&!planBusy()&&ballAutoState()===before)
     $('labStatus').textContent='Автоматический расчёт недоступен. Прицел не менялся.';
 }finally{
   if(autoAimSerial===serial)hideRailNotice('auto');
 }
}
function applyPocketShot(args,key,description,plan){
 if(!aimAssisted()||planBusy())return;
 fineOpen=false;pocketMode=false;
 [side,vertical]=tipOffset(plan.tip.side,plan.tip.vertical);
 $('labPower').value=plan.force;
 setHeading(plan.aim);
 goalPocket=args.pocketId;goalTarget=plan.targetId??args.targetId;goalKind=(key==='object'||key==='unusual'&&plan.kind==='object')?'object':'self';
 $('labTarget').value=goalTarget;$('labPocketKind').value=goalKind;
 acceptedPocketPlan=pocketPlanKey(Number($('labPower').value));
 draw();$('labStatus').textContent=description+' · прицел, сила и точка выставлены.';
 svg.focus({preventScroll:true});
}
const pocketPlans=mountPocketShotMenu($('labPanel'),applyPocketShot,()=>hideRailNotice('auto'));
aimAssistToggle.onchange=()=>{
 try{localStorage.setItem('onbill-aim-assist-v1',aimAssistToggle.checked?'on':'off');}catch(_){}
 pocketAssistReport=null;cancelBallTaps();clearPocketClick();
 if(!aimAssisted()){pocketMode=false;lastPocketTap=pocketTouch=null;pocketPlans.close();}
 draw();
};
async function inferVariantFromAim(number,g){
 const striker=$('labStriker').value;
 if(!g||!layout[striker]||!layout[g.id]||planBusy())return;
 const target=g.id,kind=number===1?'object':number===5?'either':'self';
 const explicitTarget=currentPocketPair(striker);
 if(explicitTarget&&explicitTarget!==target)return;
 const candidates=kind==='object'?[target]:kind==='self'?[striker]:[goalKind==='self'?striker:target,goalKind==='self'?target:striker];
 const geometry=inferredCorrectionPockets(g,!!explicitTarget)[0]?.id;
 const currentForce=Number($('labPower').value),token=++calcEpoch,initialState=ballAutoState();
 const near=sortedBallPockets(inputLayout().find(b=>b.id===target),config())[0]?.id;
 if(geometry||near)showRailNotice('auto',geometry??near);
 let result=prediction?.world??null;
 const open=id=>{if(id&&pocketNodes.has(id)){
  if(explicitTarget===target)rememberShortcutPocket(id);
  openPocketPlans(id,number,target);return true;
 }return false;};
 if(goalPocket&&goalTarget===target&&(explicitTarget||kind==='either'||kind===goalKind)&&open(goalPocket))return;
 // For a deliberately selected ball an unambiguous end-of-table aim is
 // a pocket hint for the whole family, even if the neutral cue line misses it.
 if(explicitTarget&&open(geometry))return;
 if(!result&&currentForce>0){
  $('labStatus').textContent='Определяю лузу по текущей траектории…';
  try{
   const reply=await calculations.request('predict',[inputLayout(),striker,heading,currentForce,vertical,side,config()]);
   if(reply.cancelled||token!==calcEpoch||planBusy()||ballAutoState()!==initialState){
    if(token===calcEpoch)hideRailNotice('auto');return;
   }
   result=reply.value?.world;
  }catch{if(token!==calcEpoch||planBusy()||ballAutoState()!==initialState)return;}
 }
 if(result){
  const first=result.events.find(e=>e.kind==='ball'&&e.ids.includes(striker));
  if(first?.ids.includes(target)){
   for(const id of candidates){
    const pot=result.events.find(e=>e.kind==='pocket'&&e.ids.includes(id));
    if(open(pot?.pocket))return;
   }
   const misses=nearPocketPreviewMisses(result,striker);
   for(const id of candidates)if(open(misses.find(m=>m.id===id)?.pocket))return;
   if(explicitTarget&&open(result.events.find(e=>e.kind==='pocket'&&e.ids.includes(target))?.pocket??misses.find(m=>m.id===target)?.pocket))return;
  }
 }
 if(kind!=='self'&&open(geometry))return;
 // A deliberately selected ball should always get a real search. When no
 // line identifies a pocket, the nearest is a clearly marked starting point.
 if(explicitTarget===target&&near){openPocketPlans(near,number,target,true);return;}
 hideRailNotice('auto');
 $('labStatus').textContent='Луза по траектории не определяется. Выберите прицельный шар или лузу.';
}
function openPocketPlans(id,preferred=0,inferredTarget=null,tentative=false){
 if(!aimAssisted()||planBusy())return;
 cancelBallTaps();
 clearPocketClick();closeSettingsPopups();prepareAim();
 $('labAnchorClose').click();
 const strikerId=$('labStriker').value,targetId=inferredTarget??currentPocketPair(strikerId);
 if(targetId&&!inferredTarget)rememberShortcutPocket(id);
 const node=pocketNodes.get(id);
 node?.focus({preventScroll:true});
 if(preferred)showRailNotice('auto',id);
 pocketPlans.open(pocketLabel(id)+(tentative?' · ближайшая для проверки':''),available().length>1?{balls:inputLayout(),pocketId:id,gameKey:'russian',
  strikerId,targetId,onlyTarget:targetId!==null,objectCueTipDiameter:cueSpec().tipDiameterMm/1000,ballLabels:Object.fromEntries(available().map(k=>[k,label(k)])),force:Number($('labPower').value),tip:{side,vertical},aim:heading,physicsOptions:config()}:null,preferred,node);
}
for(const [id,node] of pocketNodes){
 node.setAttribute('tabindex','0');
 node.setAttribute('role','button');
 node.setAttribute('aria-haspopup','dialog');
 node.setAttribute('aria-label','Варианты удара · '+pocketLabel(id));
 node.addEventListener('keydown',e=>{
  if(!['Enter',' '].includes(e.key)||e.ctrlKey||e.metaKey||e.altKey||e.shiftKey)return;
  e.preventDefault();e.stopPropagation();if(!e.repeat)openPocketPlans(id);
 });
}
svg.addEventListener('pointerdown',e=>{
 if(e.pointerType!=='touch'||!e.isPrimary)return;
 const id=pocketHit(e);
 if(!id||pocketMode){lastPocketTap=pocketTouch=null;return;}
 pocketTouch={id,pointer:e.pointerId,x:e.clientX,y:e.clientY};
});
svg.addEventListener('pointercancel',e=>{
 if(pocketTouch?.pointer===e.pointerId)lastPocketTap=pocketTouch=null;
});
svg.addEventListener('pointerup',e=>{
 if(pocketTouch?.pointer!==e.pointerId)return;
 const tap=pocketTouch;pocketTouch=null;
 if(pocketMode||Math.hypot(e.clientX-tap.x,e.clientY-tap.y)>10){lastPocketTap=null;return;}
 const now=performance.now(),second=lastPocketTap?.id===tap.id&&now-lastPocketTap.time<=425;
 lastPocketTap=second?null:{id:tap.id,time:now};
 if(second){e.preventDefault();openPocketPlans(tap.id);}
});
svg.addEventListener('click',e=>{
 const id=pocketHit(e);if(!id||e.button!==0||e.detail!==1)return;
 if(aimAssisted()&&!planBusy()&&rememberShortcutPocket(id)&&!pocketMode){
  $('labStatus').textContent=pocketLabel(id)+' выбрана · Ё открывает все варианты, 1–5 выбирают удар.';
 }
 if(!pocketMode)return;
 clearPocketClick();pocketClickTimer=setTimeout(()=>{pocketClickTimer=0;if(pocketMode&&!$('labPanel').hidden)choosePocket(id);},450);
});
svg.addEventListener('contextmenu',e=>{if(drag?.held){consume(e);return;}const id=pocketHit(e);if(!id)return;e.preventDefault();e.stopPropagation();clearPocketClick();closeSettingsPopups();openAnchor(id);});
svg.addEventListener('dblclick',e=>{const id=pocketHit(e);if(id){e.preventDefault();e.stopPropagation();if(e.pointerType!=='touch')openPocketPlans(id);return;}if(!canPlaceBalls()||world||spaceCharge||markMode||rulerOn||selected||spotDefs.some(p=>{const q=point(e),a=coords(p);return Math.hypot(q.x-a[0],q.y-a[1])<ballRadius*1.1;})||e.target.closest('[data-pocket-hit],[data-ball],[data-mark],[data-corner],[data-aim-handle]'))return;const p=point(e);if(p.x<field.x+ballRadius||p.x>field.x+field.w-ballRadius||p.y<field.y+ballRadius||p.y>field.y+field.h-ballRadius||Object.values(layout).some(q=>Math.hypot(q[0]-p.x,q[1]-p.y)<2*ballRadius))return;e.preventDefault();const k=nextWhiteBall(keys,layout);if(!k){$('labStatus').textContent='Все 15 белых шаров на столе.';return;}if(modify(k,p)){selected=null;chosenBall=k;selects();shelf();if(layout[$('labStriker').value]&&$('labStriker').value!==k)selectTarget(k,false);else draw();$('labStatus').textContent='Добавлен '+label(k)+' двойным кликом.';}});document.addEventListener('pointerup',e=>{const d=shelfDrag;shelfDrag=null;if(!canPlaceBalls()||!d||d.id!==e.pointerId||Math.hypot(e.clientX-d.x,e.clientY-d.y)<8||$('labPanel').hidden||world?.running)return;const p=point(e);if(p.x>=field.x&&p.x<=field.x+field.w&&p.y>=field.y&&p.y<=field.y+field.h&&modify(d.k,p)){selected=null;chosenBall=d.k;selects();shelf();draw();}});document.addEventListener('pointercancel',()=>{shelfDrag=null;});
$('labStriker').onchange=()=>{const control=$('labStriker'),k=control.value,changed=k!==control.dataset.committedCue;selects(k,'');fineOpen=false;setHeading(heading);if(changed&&control.value===k){cueSelectionSound(k);suggestNextCoach(k);}};$('labTarget').onchange=()=>{const k=$('labTarget').value;chosenBall=k&&layout[k]?k:null;if(k)selectTarget(k,false);else{fineOpen=false;draw();}};$('labPocketMode').onclick=()=>{if(!aimAssisted()||strokeRun||world?.running||spaceCharge)return;pocketMode=!pocketMode;$('labStatus').textContent=pocketMode?'Щёлкните по лузе на столе. Esc отменяет выбор.':'Выбор лузы отменён.';draw();};$('labFineAim').onclick=()=>{if(!aimGeometry()||world?.running)return;prepareAim();fineOpen=!fineOpen;draw();if(fineOpen)$('labCutPanel').focus?.({preventScroll:true});};$('labCutValue').onclick=()=>$('labFineAim').click();$('labFineClose').onclick=()=>{fineOpen=false;draw();svg.focus({preventScroll:true});};$('labCut').oninput=e=>setCut(Number(e.target.value),true);for(const b of document.querySelectorAll('[data-cut]'))b.onclick=()=>setCut(Number(b.dataset.cut));const cutGraphic=$('labCutGraphic');cutGraphic.querySelector('defs').insertAdjacentHTML('beforeend',burgundyGradient('labCutBurgundy')+wornBurgundyGradient('labCutWornBurgundy'));function moveCut(e){if(strokeRun||world?.running)return;applyCutPointer(e,cutGraphic);}cutGraphic.addEventListener('pointerdown',e=>{if(strokeRun||world?.running||e.button!==0)return;cutGraphic.setPointerCapture(e.pointerId);startCutPointer(e,cutGraphic);});cutGraphic.addEventListener('pointermove',e=>{if(cutGraphic.hasPointerCapture(e.pointerId))moveCut(e);});$('labAngle').oninput=()=>setHeading(Number($('labAngle').value)*Math.PI/180);$('labPower').oninput=()=>{prepareAim();resetPrediction();draw();};const pull=$('labPull');let pullTouch=null;function pullPower(e){const r=pull.getBoundingClientRect(),rotated=getComputedStyle($('labPanel')).getPropertyValue('--lab-rotated').trim()==='1',fraction=rotated?(e.clientY-r.top)/r.height:(e.clientX-r.left)/r.width;$('labPower').value=rightToLeftPower(fraction,MAX_POWER);resetPrediction();draw();}pull.addEventListener('pointerdown',e=>{if(strokeRun||world?.running||spaceCharge||!available().length||e.button!==0)return;e.preventDefault();prepareAim();pullDrag=e.pointerId;pull.setPointerCapture(e.pointerId);if(e.pointerType==='touch'&&immersive){pullTouch={x:e.clientX,y:e.clientY,axis:null};setQuietFocus();return;}pullPower(e);});pull.addEventListener('pointermove',e=>{if(pullDrag!==e.pointerId)return;if(pullTouch){const dx=Math.abs(e.clientX-pullTouch.x),dy=Math.abs(e.clientY-pullTouch.y),rotated=getComputedStyle($('labPanel')).getPropertyValue('--lab-rotated').trim()==='1';if(!pullTouch.axis&&Math.max(dx,dy)>=6)pullTouch.axis=(rotated?dy>=dx:dx>=dy)?'slider':'scroll';if(pullTouch.axis!=='slider')return;}pullPower(e);});pull.addEventListener('pointerup',e=>{if(pullDrag!==e.pointerId)return;if(pullTouch?.axis!=='scroll')pullPower(e);pullDrag=null;pullTouch=null;draw();svg.focus({preventScroll:true});$('labStatus').textContent='Сила выбрана. Короткий пробел — удар.';});for(const name of ['pointercancel','lostpointercapture'])pull.addEventListener(name,e=>{if(pullDrag!==e.pointerId)return;pullDrag=null;pullTouch=null;draw();});pull.addEventListener('keydown',e=>{if(e.key==='Home'||e.key==='End'){e.preventDefault();$('labPower').value=e.key==='Home'?0:MAX_POWER;draw();}});for(const id of ['labTrace','labAuthor'])$(id).oninput=draw;
// Move popups by their title, within the game panel even in CSS-rotated landscape.
const panelHome=$('labPanel'),floatingWindows=new Map();let popupZ=40;
sidebar=mountSidebar(panelHome,{dockCut:()=>dockPopup($('labCutPanel')),openAppearance:()=>togglePopup('labClothMenu')});
syncClothSidebar=()=>sidebar?.sync();
function popupLocal(x,y){const r=panelHome.getBoundingClientRect(),rotated=getComputedStyle(panelHome).getPropertyValue('--lab-rotated').trim()==='1',sx=panelHome.clientWidth/(rotated?r.height:r.width||1),sy=panelHome.clientHeight/(rotated?r.width:r.height||1);return rotated?[(y-r.top)*sx,(r.right-x)*sy]:[(x-r.left)*sx,(y-r.top)*sy];}
function constrainPopup(el,x,y){const pad=4;el.style.left=clamp(x,pad,Math.max(pad,panelHome.clientWidth-el.offsetWidth-pad))+'px';el.style.top=clamp(y,pad,Math.max(pad,panelHome.clientHeight-el.offsetHeight-pad))+'px';}
function dockPopup(el){el.dispatchEvent(new CustomEvent('onbill:reset-popup',{bubbles:true}));const home=floatingWindows.get(el);if(!home)return;home.parent.insertBefore(el,home.next?.parentNode===home.parent?home.next:null);el.classList.remove('labFloating');for(const k of ['left','top','zIndex','width','transform','right','bottom'])el.style[k]='';floatingWindows.delete(el);if(el.id==='labCutPanel')$('labCutDock').hidden=true;}
function installPopup(id,selector){const el=$(id),head=el.querySelector(selector);if(!head)return;head.classList.add('labDragTitle');if(id!=='labCutPanel')head.title='Перетащите за заголовок; двойное нажатие — вернуть на место';let dragWindow=null;head.addEventListener('pointerdown',e=>{if(e.button!==0||e.target.closest('button,input,select,textarea')||((id==='labCutPanel'&&(mobileLayout.matches||panelHome.classList.contains('labOrganizerActive')))||(id==='labExtras'&&panelHome.classList.contains('labLandscape'))))return;e.preventDefault();e.stopPropagation();const r=el.getBoundingClientRect(),rot=getComputedStyle(panelHome).getPropertyValue('--lab-rotated').trim()==='1',origin=popupLocal(rot?r.right:r.left,r.top),p=popupLocal(e.clientX,e.clientY),width=el.offsetWidth;if(!floatingWindows.has(el)){floatingWindows.set(el,{parent:el.parentNode,next:el.nextSibling});panelHome.append(el);el.classList.add('labFloating');el.style.width=width+'px';el.style.transform='none';el.style.right='auto';el.style.bottom='auto';if(id==='labCutPanel')$('labCutDock').hidden=false;}el.style.zIndex=String(++popupZ);constrainPopup(el,origin[0],origin[1]);dragWindow={id:e.pointerId,dx:p[0]-parseFloat(el.style.left),dy:p[1]-parseFloat(el.style.top)};head.setPointerCapture(e.pointerId);});head.addEventListener('pointermove',e=>{if(dragWindow?.id!==e.pointerId)return;const p=popupLocal(e.clientX,e.clientY);constrainPopup(el,p[0]-dragWindow.dx,p[1]-dragWindow.dy);});for(const type of ['pointerup','pointercancel','lostpointercapture'])head.addEventListener(type,()=>{dragWindow=null;});head.addEventListener('dblclick',e=>{if(e.target.closest('button,input,select'))return;dockPopup(el);});}
// OnBill popups now share title dragging, including native dialogs.
$('labCutDock').onclick=() => dockPopup($('labCutPanel'));
window.addEventListener('resize',()=>{for(const el of floatingWindows.keys())if(!el.hidden)constrainPopup(el,parseFloat(el.style.left)||4,parseFloat(el.style.top)||4);});
const tipLengthButtons=[...document.querySelectorAll('[data-tip-length],[data-side-tip-length]')];
const tipPreset=b=>b.hasAttribute('data-side-tip-length')?[verticalTipPreset(Number(b.dataset.sideTipLength),ballSpec.radius,cueSpec().tipDiameterMm),0]:[0,verticalTipPreset(Number(b.dataset.tipLength),ballSpec.radius,cueSpec().tipDiameterMm)];
function syncTipLengthButtons(busy){
 for(const b of tipLengthButtons){
  b.disabled=busy;
  const [x,y]=tipPreset(b);b.setAttribute('aria-pressed',String(Math.abs(side-x)<1e-8&&Math.abs(vertical-y)<1e-8));
 }
}
for(const b of tipLengthButtons)b.onclick=()=>{
 if(b.disabled||world||spaceCharge||strokeRun)return;
 prepareAim();[side,vertical]=tipPreset(b);goalPocket=goalTarget=null;resetPrediction();draw();
};
const bigTip=$('labTipLarge');bigTip.querySelector('defs').insertAdjacentHTML('beforeend',burgundyGradient('labTipBurgundy')+wornBurgundyGradient('labTipWornBurgundy'));bigTip.setAttribute('tabindex','0');bigTip.addEventListener('keydown',e=>{const dirs={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,1],ArrowDown:[0,-1]};if(!dirs[e.key]&&e.key!=='Home')return;e.preventDefault();e.stopPropagation();if(world||spaceCharge||strokeRun)return;prepareAim();[side,vertical]=e.key==='Home'?[0,0]:keyboardTip(side,vertical,e.key,e.shiftKey);goalPocket=goalTarget=null;resetPrediction();draw();});function moveTip(e,surface=bigTip){const p=point(e,surface);prepareAim();[side,vertical]=tipOffset((p.x-50)/44,(50-p.y)/44);resetPrediction();draw();}bigTip.addEventListener('pointerdown',e=>{if(strokeRun||world?.running||spaceCharge)return;e.preventDefault();bigTip.setPointerCapture(e.pointerId);if(quietTable){quietTipPointer=e.pointerId;setQuietFocus();}moveTip(e);});bigTip.addEventListener('pointermove',e=>{if(bigTip.hasPointerCapture(e.pointerId))moveTip(e);});bigTip.addEventListener('dblclick',e=>{if(world||spaceCharge||strokeRun)return;const p=point(e,bigTip);if(Math.hypot(p.x-50,p.y-50)>9)return;e.preventDefault();$('labCenter').click();});
const quietTipBall=$('labQuietTipBall');
const phoneAimKeys=[$('labPhoneAimLeft'),$('labPhoneAimRight')],phoneTipOpen=$('labPhoneTipOpen');
const phoneTipPopup=$('labPhoneTipPopup'),phoneTipSurface=$('labPhoneTipSurface');
const phoneMini=quietTipBall.cloneNode(true);
for(const node of [phoneMini,...phoneMini.querySelectorAll('[id]')])node.removeAttribute('id');
for(const attr of ['role','tabindex','aria-label','aria-valuemin','aria-valuemax'])phoneMini.removeAttribute(attr);
phoneMini.setAttribute('aria-hidden','true');
phoneTipOpen.append(phoneMini);
phoneTipSurface.innerHTML=phoneMini.innerHTML;
 // Use the original side-panel artwork in the compact console. Give the
 // cloned gradients their own IDs so both panels can be displayed together.
 const quietTipArt=bigTip.cloneNode(true);
 for(const el of quietTipArt.querySelectorAll('*')){
  for(const attr of el.attributes)
   if(attr.value.includes('labTip'))el.setAttribute(attr.name,attr.value.replaceAll('labTip','labQuietTip'));
 }
 quietTipArt.querySelector('#labQuietTipLargeBall').id='labQuietTipPaint';
 quietTipArt.querySelector('#labQuietTipLargeDot').id='labQuietTipDot';
 quietTipBall.replaceChildren(...quietTipArt.childNodes);
function syncPhoneQuickAim(blocked,tip){
 if(!quietRoot.classList.contains('labPhone'))return;
 for(const key of phoneAimKeys)key.disabled=blocked;
 phoneTipOpen.disabled=blocked;
 if(blocked&&!phoneTipPopup.hidden)closePhoneTip();
 const striker=$('labStriker').value,color=masterPaint(striker),dark=color==='burgundy'||color==='wornBurgundy';
 for(const surface of [phoneMini,phoneTipSurface]){
  const [ball,dot]=surface.querySelectorAll('circle');
  ball.setAttribute('fill','url(#lab-'+color+')');ball.setAttribute('stroke',ballEdge[color]);
  surface.querySelector('path').setAttribute('stroke',dark?'#fffdf4':'#131a1c');
  dot.setAttribute('fill',dark?'#fffdf4':'#131a1c');
  dot.setAttribute('cx',50+44*tip.side);dot.setAttribute('cy',50-44*tip.vertical);
 }
 phoneTipSurface.setAttribute('aria-valuenow',Math.round(tip.side*100));
 phoneTipSurface.setAttribute('aria-valuetext',Math.round(tip.side*100)+'% вбок, '+Math.round(tip.vertical*100)+'% по вертикали');
}
function phoneAimAllowed(){
 return quietTable&&quietRoot.classList.contains('labPhone')&&!phoneTipOpen.disabled&&!world&&!strokeRun&&!spaceCharge&&!replaying;
}
function endPhoneAimPress(e){
 const press=phoneAimPress;
 if(!press||(e&&e.pointerId!==press.id))return;
 phoneAimPress=null;press.button.classList.remove('is-held');
 if(aimHeld===press.hold)stopAimHold();
}
for(const [i,button] of phoneAimKeys.entries()){
 const key=i===0?'ArrowLeft':'ArrowRight';
 button.addEventListener('pointerdown',e=>{
  if(e.button!==0||!phoneAimAllowed())return;
  e.preventDefault();endPhoneAimPress();closePhoneTip();startAimHold(key,false);
  if(!aimHeld)return;
  phoneAimPress={id:e.pointerId,hold:aimHeld,button};button.classList.add('is-held');button.setPointerCapture(e.pointerId);
 });
 for(const event of ['pointerup','pointercancel','lostpointercapture'])button.addEventListener(event,endPhoneAimPress);
 button.addEventListener('click',e=>{
  if(e.detail===0&&phoneAimAllowed()){startAimHold(key,false);stopAimHold();}
 });
}
function closePhoneTip(returnFocus=false){
 if(phoneTipPopup.hidden)return;
 phoneTipDrag=null;phoneTipPopup.hidden=true;phoneTipOpen.setAttribute('aria-expanded','false');
 if(returnFocus&&!phoneTipOpen.disabled)phoneTipOpen.focus({preventScroll:true});
}
function openPhoneTip(keyboard=false){
 if(!phoneAimAllowed())return false;
 endPhoneAimPress();phoneTipPopup.hidden=false;phoneTipOpen.setAttribute('aria-expanded','true');
 if(keyboard)phoneTipSurface.focus({preventScroll:true});
 scheduleQuietIdle();return true;
}
function updatePhoneTip(e){
 const drag=phoneTipDrag;
 if(drag?.id!==e.pointerId||!phoneAimAllowed())return;
 const p=point(e,phoneTipSurface);
 // A tap on the small ball opens the picker. A single drag from the
 // small ball also works: start editing once the finger reaches the disc.
 if(!drag.picked&&Math.hypot(p.x-50,p.y-50)>44)return;
 drag.picked=true;moveTip(e,phoneTipSurface);
}
function finishPhoneTip(e){
 if(phoneTipDrag?.id!==e.pointerId)return;
 const picked=phoneTipDrag.picked;phoneTipDrag=null;
 if(picked||e.type==='pointercancel')closePhoneTip();
}
phoneTipOpen.addEventListener('pointerdown',e=>{
 if(e.button!==0)return;
 e.preventDefault();
 if(!phoneTipPopup.hidden){closePhoneTip();return;}
 if(!openPhoneTip())return;
 phoneTipDrag={id:e.pointerId,picked:false};phoneTipOpen.setPointerCapture(e.pointerId);
});
phoneTipOpen.addEventListener('click',e=>{
 if(e.detail!==0)return;
 if(phoneTipPopup.hidden)openPhoneTip(true);else closePhoneTip(true);
});
phoneTipSurface.addEventListener('pointerdown',e=>{
 if(e.button!==0||!phoneAimAllowed())return;
 e.preventDefault();phoneTipDrag={id:e.pointerId,picked:true};phoneTipSurface.setPointerCapture(e.pointerId);updatePhoneTip(e);
});
for(const control of [phoneTipOpen,phoneTipSurface]){
 control.addEventListener('pointermove',updatePhoneTip);
 for(const type of ['pointerup','pointercancel','lostpointercapture'])control.addEventListener(type,finishPhoneTip);
}
phoneTipSurface.addEventListener('keydown',e=>{
 if(e.key==='Enter'||e.key==='Escape'){e.preventDefault();e.stopPropagation();closePhoneTip(true);return;}
 if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Home'].includes(e.key)||!phoneAimAllowed())return;
 e.preventDefault();e.stopPropagation();prepareAim();
 [side,vertical]=e.key==='Home'?[0,0]:keyboardTip(side,vertical,e.key,e.shiftKey);resetPrediction();draw();
});
document.addEventListener('pointerdown',e=>{
 if(!phoneTipPopup.hidden&&!e.target.closest?.('#labPhoneTipPopup,#labPhoneTipOpen'))closePhoneTip();
},true);
window.addEventListener('blur',()=>{endPhoneAimPress();closePhoneTip();});
document.addEventListener('visibilitychange',()=>{if(document.hidden){endPhoneAimPress();closePhoneTip();}});

quietCutGraphic.querySelector('defs').insertAdjacentHTML('beforeend',burgundyGradient('labQuietCutBurgundy')+wornBurgundyGradient('labQuietCutWornBurgundy'));
const cutPointerOrigins=new WeakMap();
function startCutPointer(e,graphic){
 const x=point(e,graphic).x;
 cutPointerOrigins.set(graphic,{id:e.pointerId,x:cutView==='depth'?x-64*cut:110});
 if(cutView!=='depth')applyCutPointer(e,graphic);
}
function applyCutPointer(e,graphic){
 const origin=cutPointerOrigins.get(graphic);
 if(origin?.id===e.pointerId)setCut((point(e,graphic).x-origin.x)/64,true);
}
function moveQuietCut(e){if(quietCutGraphic.getAttribute('aria-disabled')==='true')return;applyCutPointer(e,quietCutGraphic);}
quietCutGraphic.addEventListener('pointerdown',e=>{
 if(e.button!==0||quietCutGraphic.getAttribute('aria-disabled')==='true')return;
 e.preventDefault();quietCutGraphic.setPointerCapture(e.pointerId);startCutPointer(e,quietCutGraphic);
});
quietCutGraphic.addEventListener('pointermove',e=>{if(quietCutGraphic.hasPointerCapture(e.pointerId))moveQuietCut(e);});
quietCutGraphic.addEventListener('keydown',e=>{
 if(!['ArrowLeft','ArrowRight','Home'].includes(e.key))return;
 e.preventDefault();e.stopPropagation();if(quietCutGraphic.getAttribute('aria-disabled')==='true')return;
 setCut(e.key==='Home'?0:cut+(e.key==='ArrowLeft'?-1:1)*(e.shiftKey ? .0005 : .02),true);
});
quietTipBall.onpointerdown=e=>{
 if(e.button!==0||strokeRun||world?.running||spaceCharge||!layout[$('labStriker').value])return;
 e.preventDefault();quietTipBall.setPointerCapture(e.pointerId);quietTipPointer=e.pointerId;setQuietFocus();moveTip(e,quietTipBall);
};
quietTipBall.onpointermove=e=>{if(quietTipBall.hasPointerCapture(e.pointerId))moveTip(e,quietTipBall);};
quietTipBall.onkeydown=e=>{
 if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Home'].includes(e.key))return;
 e.preventDefault();e.stopPropagation();if(world||spaceCharge||strokeRun)return;
 if(e.key==='Home'){$('labCenter').click();return;}
 prepareAim();[side,vertical]=keyboardTip(side,vertical,e.key,e.shiftKey);resetPrediction();draw();
};
compactQuiet.addEventListener('change',()=>{if(quietTable){arrangeQuietCommands();setQuietDrawer('Bottom',quietRoot.classList.contains('labQuietBottom'));scheduleBoardScale();}});
for(const b of document.querySelectorAll('[data-spin-tip]'))b.onclick=()=>{if(world||spaceCharge)return;prepareAim();[side,vertical]=tipOffset(...b.dataset.spinTip.split(',').map(Number));resetPrediction();draw();};$('labTipPopupCenter').onclick=()=>$('labCenter').click();$('labTangent').onchange=draw;$('labGuides').onchange=draw;$('labRebound').onchange=draw;$('labContactGuides').onchange=draw;const stopPositions=$('labStopZone');
try{stopPositions.checked=localStorage.getItem('onbill-stop-positions-v1')!=='off';}catch(_){}
stopPositions.onchange=()=>{try{localStorage.setItem('onbill-stop-positions-v1',stopPositions.checked?'on':'off');}catch(_){}draw();};function riskFactors(){return {execution:$('labRiskExecution').checked,table:$('labRiskTable').checked};}
function renderRisk(q){const root=$('labRiskResult'),pct=k=>(100*k/q.n).toFixed(1).replace('.',',')+'%',pocketNames={TL:'верхняя левая',TM:'верхняя средняя',TR:'верхняя правая',BL:'нижняя левая',BM:'нижняя средняя',BR:'нижняя правая'};root.replaceChildren();const row=(name,value)=>{const p=document.createElement('p');p.style.margin='4px 0';const b=document.createElement('strong');b.textContent=name+': ';p.append(b,document.createTextNode(value));root.append(p);};row('Цель',label(q.goal.potId)+' → '+(pocketNames[q.goal.pocket]??'любая луза'));row('Номинальный расчёт',q.nominal?'попадание':'не попадает');row('Попадания',q.counts.success+' / '+q.n+' · '+pct(q.counts.success));row('95% интервал выборки',q.interval.map(x=>(100*x).toFixed(1)+'%').join(' – '));row('Промах',pct(q.counts.miss));row('Контакт с губкой',pct(q.counts.jaw));row('Губка / не забит',pct(q.counts.jawReject));row('Забит ударный шар',pct(q.counts.strikerPot)+(q.goal.kind==='self'?' (цель свояка)':''));row('Другой первый контакт',pct(q.counts.otherContactFirst));row('Нет контакта с шаром',pct(q.counts.noContact));row('Другая луза',pct(q.counts.wrongPocket));row('Дополнительный шар забит',pct(q.counts.otherBall));row('Отскок от борта',pct(q.counts.rail));row('Не завершено',pct(q.counts.unfinished));if(q.stop)row('90% остановок битка',Math.round(q.stop.p90*100)+' см от номинальной точки ('+q.stop.sampleCount+' остановок)');row('Seed',String(q.seed));const note=document.createElement('small');note.textContent='Частоты условны: зависят от выбранных распределений, не измерены на реальном столе. События могут пересекаться. Интервал учитывает только конечную выборку.';root.append(note);}
$('labRiskRun').onclick=async()=>{if(world||strokeRun||spaceCharge||aimHeld)return;const id=$('labStriker').value;if(!layout[id]||Number($('labPower').value)<=0)return;const token=++riskEpoch;const obj=goalTarget??aimTarget()??$('labTarget').value??null,goal={object:obj||null,pocket:goalPocket,kind:goalPocket?goalKind:$('labRiskKind').value};$('labRiskRun').disabled=true;$('labRiskResult').textContent='Расчёт независимых реализаций…';try{const res=await riskClient.request('shot-risk',[inputLayout(),id,heading,Number($('labPower').value),vertical,side,config(),goal,{...riskFactors(),samples:Number($('labRiskSamples').value),seed:20261202}]);if(!res.cancelled&&token===riskEpoch)renderRisk(res.value);}catch(e){if(token===riskEpoch)$('labRiskResult').textContent=e.message;}finally{if(token===riskEpoch)$('labRiskRun').disabled=false;}};for(const k of ['labRiskExecution','labRiskTable','labRiskSamples','labRiskKind'])$(k).onchange=invalidateRisk;
const realityButtons=[...document.querySelectorAll('[data-reality]')];
const sessionButtons=[...$('labPanel').querySelectorAll('[data-session-type]')];
const autoPlanner=createPhysicsClient(()=>new Worker(new URL('./auto-pyramid-worker.js?v=291',import.meta.url),{type:'module'}));
const coachPanel=mountCoachFeedback($('labPanel'),{
 onRestore:restoreCoachPosition,onChoose:tryCoachChoice,onBack:returnCoachChoices,
 onCorrectionStart:startCoachCorrection,onCorrectionEnd:clearCoachCorrection
});
const reviewDock=document.createElement('aside');reviewDock.id='labCoachScenario';reviewDock.hidden=true;
 reviewDock.innerHTML='<header><strong>Разбор тренера</strong><button type="button" aria-label="Закрыть разбор">×</button></header><p role="status"></p><div><button type="button" data-review-main>Вариант тренера</button><button type="button" data-review-miss>Показать промах</button><button type="button" data-review-reset>Исходная позиция</button></div>';
 const reviewStyle=document.createElement('style');
 reviewStyle.textContent='#labCoachScenario{position:absolute;z-index:43;right:9px;bottom:12px;width:min(249px,calc(100% - 18px));max-height:48dvh;overflow:auto;padding:.55rem;border:1px solid var(--line);border-radius:.65rem;box-sizing:border-box;color:var(--text);background:var(--panel);box-shadow:var(--onbill-popup-shadow,0 8px 18px #0005);font-size:.85rem}#labCoachScenario[hidden],#labCoachScenario [hidden]{display:none}#labCoachScenario>header{display:flex;align-items:center;justify-content:space-between;position:static;padding:0;background:none;color:inherit;gap:.35rem;box-shadow:none;min-height:0}#labCoachScenario p{margin:.4rem 0;line-height:1.35}#labCoachScenario>div{display:flex;flex-wrap:wrap;gap:.25rem}#labCoachScenario button{font-size:.78rem;min-height:31px;white-space:normal}';
 $('labPanel').append(reviewStyle,reviewDock);
 let reviewScenario=null;
 const reviewMsg=reviewDock.querySelector('p'),reviewMain=reviewDock.querySelector('[data-review-main]'),
   reviewMiss=reviewDock.querySelector('[data-review-miss]'),reviewReset=reviewDock.querySelector('[data-review-reset]');
 const reviewButtons=[reviewMain,reviewMiss,reviewReset];
 reviewDock.querySelector('header button').onclick=()=>{if(replayView?.coachScenario)endReplay();reviewScenario=null;reviewDock.hidden=true;};
 reviewMain.onclick=()=>playReviewedShot('main');
 reviewMiss.onclick=()=>playReviewedShot('miss');
 reviewReset.onclick=()=>{if(reviewScenario&&!world&&!strokeRun&&!spaceCharge&&!replaying&&restoreWorkspace(reviewScenario.origin)){
   reviewMsg.textContent='Исходная расстановка восстановлена.';reviewReset.disabled=true;
 }};
 mountLocalCoachReview($('labPanel'),undefined,openCoachScenario);
 function openCoachScenario(p,reply){
  if(world||strokeRun||spaceCharge||replaying||demoRunning||!p.balls.every(b=>keys.includes(b.id)))return false;
  const candidate=prepareCoachReview(p.balls,config(),reply);
  if(!candidate){
   const status=$('labCoachArchive')?.querySelector('[role=status]');
   if(status)status.textContent='С текущими настройками стола этот вариант не подтвердился. Расстановка не изменена.';
   return false;
  }
  if(!restoreCoachPosition(p))return false;
  const origin=workspaceSnapshot();
  const balls=Object.entries(origin.layout).map(([id,spot])=>physicalEntry(id,spot,origin.mixedBalls));
  const verified=prepareCoachReview(balls,origin.params,reply);
  if(!verified)return false;
  reviewScenario={origin,rules:p.rules,balls,...verified};
  reviewMiss.hidden=!verified.risk;
  reviewMiss.textContent=verified.riskOf==='user'?'Показать промах в вашем ударе':'Показать промах варианта';
  reviewDock.hidden=false;
  return playReviewedShot('main');
 }
 function playReviewedShot(which){
  if(!reviewScenario||world||strokeRun||spaceCharge||replaying||demoRunning)return false;
  const state=reviewScenario;
  const item=which==='main'?state.main:(state.miss??=state.risk?findCoachReviewMiss(state.balls,state.origin.params,state.risk):null);
  if(!item){reviewMsg.textContent='Не нашёл показательного промаха при небольшом изменении удара. Расстановку не меняю.';return false;}
  if(!restoreWorkspace(state.origin))return false;
  const {shot}=item;
  const goalKind=shot.kind==='self'?'self':'object';
  const snap={...state.origin,striker:shot.striker,target:shot.target,heading:shot.angle,power:shot.power,side:shot.side,vertical:shot.vertical,
   goalPocket:shot.pocket,goalTarget:shot.target,goalKind,reality:'exact'};
  replayShot(snap);
  if(!replaying||!replayView)return false;
  replayView.coachScenario={state,item,which};
  reviewButtons.forEach(b=>b.disabled=true);
  reviewMsg.textContent=which==='miss'?'Намеренный промах · один сценарий, не вероятность.':'Воспроизводится вариант тренера.';
  return true;
 }
 function finishCoachScenario(clip,completed){
  if(!clip||clip.state!==reviewScenario)return;
  reviewMain.disabled=reviewMiss.disabled=false;reviewReset.disabled=false;
  if(!completed){reviewMsg.textContent='Повтор остановлен. Можно запустить его снова.';return;}
  const {state,item,which}=clip;
  const arrived=Object.fromEntries(item.world.balls.filter(b=>!b.potted).map(b=>[b.id,coords(b)]));
  if(Object.keys(arrived).length){
   const key=arrived[item.shot.striker]?item.shot.striker:Object.keys(arrived)[0];
   restoreWorkspace({...state.origin,layout:arrived,initial:arrived,striker:key,target:'',goalPocket:null,goalTarget:null,
    orientations:Object.fromEntries(item.world.balls.filter(b=>!b.potted).map(b=>[b.id,b.q.slice()]))});
  }
  const attempt=which==='miss'?(item.deltaAngle?'Прицел изменён на '+Math.abs(item.deltaAngle).toLocaleString('ru-RU')+'°. ':
   'Сила изменена на '+Math.abs(item.deltaPower).toLocaleString('ru-RU',{maximumFractionDigits:2})+'. '):'';
  const result=which==='miss'?'Промах. ':item.shot.kind==='safety'?'Отыгрыш: без забития. ':'Забитие подтверждено. ';
  const reply=coachReviewOpenPot(item.world,item.shot.striker,state.rules);
  reviewMsg.textContent=result+attempt+(reply?'Открытый ответ: '+label(reply.striker)+' → '+label(reply.target)+' · '+pocketLabel(reply.pocket)+'.':
   'Быстрый поиск не нашёл прямого забития соперника.');
  $('labStatus').textContent='Разбор тренера · позиция после удара.';
 }
 const coachPlanner=createPhysicsClient(()=>new Worker(new URL('./auto-pyramid-worker.js?v=291',import.meta.url),{type:'module'}));
 function openCoachArchive(){
  closeDeskMenu();closeSettingsPopups();if(autoRun&&!autoRun.complete){autoRun.paused=true;clearTimeout(autoTimer);autoTimer=0;syncAutoPyramid();}
  coachPanel.openArchive();
 }
 function coachPositionNow(rules='free',striker=$('labStriker').value){
  return {balls:inputLayout().map(({id,x,y})=>({id,x,y,color:masterPaint(id)})),striker,heading,rules};
 }
 function restoreCoachPosition(p){
  if(world||strokeRun||spaceCharge||replaying||demoRunning||!p.balls.every(b=>keys.includes(b.id)))return false;
  const found=Object.fromEntries(p.balls.map(b=>[b.id,coords(b)]));
  const colors=Object.fromEntries(p.balls.map(b=>[b.id,b.color==='burgundy'||b.color==='wornBurgundy'?'red':b.color]));
  if(sessionType!=='training')sessionButtons.find(b=>b.dataset.sessionType==='training')?.click();
  const ok=restoreWorkspace({layout:found,initial:found,heading:p.heading??0,striker:p.striker,power:2.5,
   side:0,vertical:0,workspaceMode:'masters',ballSet,masterColors:colors,masterSource:'База обучения ИИ'});
  if(!ok)return false;
  coachPanel.hide();$('labStatus').textContent='Расстановка из базы обучения восстановлена. В ней можно сыграть свой вариант.';
  void openImmersive();return true;
 }
 function feedbackExclusions(balls,rules){
  const map=new Map(balls.map(b=>[b.id,b]));
  const votes=new Map();
  for(const r of readCoachFeedback(globalThis.localStorage)){
   if(r.position.rules!==rules||r.position.balls.length!==map.size||!r.target||!r.position.balls.every(b=>{
    const a=map.get(b.id);return a&&Math.hypot(a.x-b.x,a.y-b.y)<.012;
   }))continue;
   const key=JSON.stringify([r.position.striker,r.target,r.pocket||'',r.kind||'']);
   if(!votes.has(key))votes.set(key,r.rating);
  }
  return [...votes].filter(([,vote])=>vote==='bad').map(([key])=>JSON.parse(key));
 }
 const coachNames={'break-self':'Разбой-свояк',object:'Чужой',self:'Свояк',creative:'Комбинация',safety:'Отыгрыш'};
 function offerCoachShot(shot,source,rules){
  coachPanel.offer({position:coachPositionNow(rules,shot.striker),source,target:shot.target,pocket:shot.pocket,kind:shot.kind,
   label:(coachNames[shot.kind]??'Удар')+' · '+label(shot.striker)+' → '+label(shot.target)+(shot.pocket?' · '+pocketLabel(shot.pocket):'')});
 }
 let coachEpoch=0,coachAwaitingAim=false,coachOfferContext=null,coachTrial=null;
 const coachNumber=id=>id==='cue'?'биток':String(keys.indexOf(id));
 const coachPocket=id=>pocketLabel(id).toLowerCase().replace(/ \((.+)\)$/u,', $1');
 function tryCoachChoice(card){
  if(planBusy()||world)return false;
  const snapshot=workspaceSnapshot(),state=coachOfferContext;
  if(!applyCoachChoice(card))return false;
  coachTrial={snapshot,state,sessionType,parked:parkedTableCue};
  return true;
 }
 function returnCoachChoices(){
  if(!coachTrial||world||planBusy()||coachTrial.sessionType!==sessionType)return false;
  const {snapshot,state,parked}=coachTrial;
  const awaiting=coachAwaitingAim;
  if(coachGeometry()!==state){
   if(!restoreWorkspace(snapshot))return false;
   parkedTableCue=parked;coachAwaitingAim=awaiting;draw();
  }
  coachTrial=null;coachOfferContext=coachGeometry();
  $('labStatus').textContent='Выберите другой вариант.';
  return true;
 }

 const coachGeometry=()=>JSON.stringify([inputLayout(),config(),sessionType]);
 let coachCorrection=null;
 function startCoachCorrection(){
  if(!coachOfferContext||coachGeometry()!==coachOfferContext||planBusy()||world)return false;
  coachCorrection={context:coachOfferContext,striker:null};
  svg.setAttribute('data-coach-correcting','');
  $('labStatus').textContent='Ваш вариант: нажмите на шар, которым будете бить.';
  return true;
 }
 function clearCoachCorrection(){
  coachCorrection=null;svg.removeAttribute('data-coach-correcting');
  svg.querySelector('[data-coach-correction-striker]')?.removeAttribute('data-coach-correction-striker');
 }
 svg.addEventListener('pointerdown',e=>{
  if(!coachCorrection||e.button!==0||!coachPanel.isCorrectionActive())return;
  consume(e);
  if(world||coachGeometry()!==coachCorrection.context){coachPanel.cancelCorrection();return;}
  const hit=ballAtPointer(e,point(e));
  if(!hit){$('labStatus').textContent='Нажмите на шар, а не на сукно.';return;}
  if(!coachCorrection.striker){
   coachCorrection.striker=hit;get(hit)?.setAttribute('data-coach-correction-striker','');
   $('labStatus').textContent='Биток: '+label(hit)+'. Теперь нажмите на прицельный.';
   return;
  }
  const striker=coachCorrection.striker;
  if(striker===hit){$('labStatus').textContent='Прицельный должен быть другим шаром.';return;}
  if(coachCorrection.pair)return;
  coachCorrection.pair=true;
  const rules=moscowRules()?'moscow':'free',position=coachPositionNow(rules,striker);
  coachPanel.setCorrectionPair({position,label:coachNumber(striker)+' → '+coachNumber(hit),target:hit});
  $('labStatus').textContent='Пара отмечена. Выберите «Свояк» или «Чужой», добавьте комментарий при желании.';
 },true);
 for(const type of ['pointerup','click','dblclick'])svg.addEventListener(type,e=>{
  if(coachCorrection&&coachPanel.isCorrectionActive())consume(e);
 },true);
 function applyCoachChoice(card){
  const shot=card.plan;
  if(!shot||!aimAssisted()||coachGeometry()!==coachOfferContext||planBusy()||world||!layout[shot.striker]||!layout[shot.target])return false;
  coachAwaitingAim=false;
  chosenBall=shot.target;selects(shot.striker,shot.target);
  if(shot.pocket){
   applyPocketShot({pocketId:shot.pocket,targetId:shot.target},shot.kind,card.label,
    {aim:shot.angle,force:shot.power,tip:{side:shot.side,vertical:shot.vertical}});
  }else{
   [side,vertical]=tipOffset(shot.side,shot.vertical);$('labPower').value=shot.power;
   goalTarget=goalPocket=null;goalKind='object';$('labPocketKind').value='object';setHeading(shot.angle);
   draw();$('labStatus').textContent=card.label+' · отыгрыш выставлен, удар не выполнен.';
  }
  if(canLiftTableCue()){$('labStatus').textContent+=' Сначала поднимите кий: ⌘ или «Подними кий».';queueCueReminder();}
  return true;
 }
 function suggestNextCoach(lockedStriker=null,autoSet=false){
  const rules=moscowRules()||fromTablePhoto()&&photoPractice.rules==='moscow'&&photoPractice.detected?'moscow':'free',house=moscowRules()?.house??null,balls=inputLayout();
  if(coachPanel.isTrying()||balls.length<2||world||replaying||lockedStriker&&(!aimAssisted()||planBusy()||mode==='reference'||trainingTray.active()||trainingDrill.active()))return;
  if(lockedStriker){
   coachPanel.offerChoices([]);
   $('labStatus').textContent='Биток: '+label(lockedStriker)+' · ищу удар…';
  }
  const serial=++coachEpoch,state=ballAutoState();
  const valid=()=>serial===coachEpoch&&!world&&!replaying&&ballAutoState()===state&&!$('labPanel').hidden;
  coachOfferContext=null;
  void coachPlanner.request('coach',[balls,config(),rules,house,feedbackExclusions(balls,rules),lockedStriker,readCoachFeedback(globalThis.localStorage)]).then(result=>{
   if(result.cancelled||!valid())return;
   coachOfferContext=coachGeometry();
   const num=n=>n.toLocaleString('ru-RU',{maximumFractionDigits:2});
   const shots=Array.isArray(result.value)?result.value:[];
   const cards=shots.map(shot=>{
    const v=shot.vertical>.06?'верхний':shot.vertical<-.06?'нижний':'',l=shot.side>.06?'правый':shot.side<-.06?'левый':'';
    const spin=l?[v,l,'винт'].filter(Boolean).join(' '):v==='верхний'?'накат':v==='нижний'?'оттяжка':'без бокового винта';
    return {position:coachPositionNow(rules,shot.striker),source:'suggestion',target:shot.target,pocket:shot.pocket,kind:shot.kind,plan:shot,
     label:(coachNames[shot.kind]??'Удар')+' '+coachNumber(shot.striker)+' → '+coachNumber(shot.target)+(shot.pocket?' · '+coachPocket(shot.pocket):''),
     details:'Сила '+num(shot.power)+' · '+spin+(shot.reason?' · '+shot.reason:'')};
   });
   coachPanel.offerChoices(cards);
   if(lockedStriker||autoSet){
    if(cards.length)applyCoachChoice(cards[0]);
    else $('labStatus').textContent=(lockedStriker?'Для '+label(lockedStriker)+' надёжный вариант не найден.':'Подтверждённого удара или отыгрыша не найдено.')+' Можно прицелиться вручную.';
   }
  }).catch(()=>{if(valid()){
   coachPanel.offerChoices([]);
   if(lockedStriker)$('labStatus').textContent='Подбор удара недоступен. Можно прицелиться вручную.';
  }});
 }
 const photoAimPlanner=createPhysicsClient(()=>new Worker(new URL('./auto-pyramid-worker.js?v=291',import.meta.url),{type:'module'}));
const autoPanel=document.createElement('section');
autoPanel.id='labAutoPyramid';autoPanel.hidden=true;autoPanel.setAttribute('aria-label','Режим ИИ');
autoPanel.innerHTML=`<div class="labAutoTopRow">
 <details id="labAutoMenu">
  <summary><span>Режим ИИ</span></summary>
  <div class="labAutoSetupFlyout">
   <div class="labAutoPyramidOptions">
    <label for="labAutoRules">Дисциплина</label><select id="labAutoRules"><option value="free">Свободная пирамида</option><option value="moscow">Московская пирамида</option></select>
    <label for="labAutoPyramidReality">Физика партии</label><select id="labAutoPyramidReality"><option value="mixed" selected>Смешанная</option><option value="realistic">Реалистичная</option><option value="exact">Идеальная</option></select>
   </div>
   <p id="labAutoMoscowNote" hidden>Тренировочный вариант: один цветной биток. После свояка биток с руки из дома; снятие прицельного выполняется автоматически. <a href="https://www.fbsrf.ru/sites/default/files/redakciya_pravil_piramidy_2026-03.pdf#page=23" target="_blank" rel="noopener noreferrer">Правила ФБСР</a></p>
  </div>
 </details>
 <output id="labAutoPyramidScore" aria-label="Забито шаров">0 / 15</output>
 <div class="labAutoPyramidActions">
  <button id="labAutoPyramidStart" type="button">Начать партию</button>
  <button id="labAutoPyramidPause" type="button" hidden>Пауза</button>
  <button id="labAutoPyramidSkip" type="button" hidden aria-label="Доиграть удар" title="Доиграть удар">⏩</button>
 </div>
 <div class="labAutoPyramidHistory" role="group" aria-label="История ударов ИИ">
  <button id="labAutoHistoryPrev" type="button" aria-label="Предыдущий удар ИИ" title="Предыдущий удар (←)">‹</button>
  <output id="labAutoHistoryStatus" aria-live="polite">Пока нет ударов</output>
  <button id="labAutoHistoryNext" type="button" aria-label="Следующий удар ИИ" title="Следующий удар (→)">›</button>
  <button id="labAutoHistorySlow" type="button">Slow Mo</button>
 </div>
 <button id="labAutoPyramidExit" type="button">Мне в игру</button>
 </div>
 <div class="labAutoProgress">
  <p id="labAutoPyramidPhase" role="status">Начните партию: 16 шаров на столе, цель — забить 15.</p>
  <dl class="labAutoPyramidStats">
   <div><dt>Ударов</dt><dd id="labAutoShots">0</dd></div>
   <div><dt>Без забития</dt><dd id="labAutoDry">0</dd></div>
  </dl>
 </div>`;
$('labPanel').querySelector('.labGameBody > .labLeftColumn').prepend(autoPanel);
const autoReality=$('labAutoPyramidReality'),autoRulesControl=$('labAutoRules');
function selectedAutoRules(){return autoRulesControl.value==='moscow'?'moscow':'free';}
const autoGoal=rules=>rules==='moscow'?8:AUTO_PYRAMID_GOAL;
function autoIntro(){return 'Начните партию: 16 шаров на столе, цель — '+autoGoal(selectedAutoRules())+'.';}
let autoRun=null,autoSuspended=null,autoTimer=0,autoEpoch=0,autoOldReality=null,autoOldElevation=null,autoDepart=null;
let autoReviewId=null,autoReviewRun=null,autoReviewPending=null,autoUiRun=null,autoUiWasVisible=false,autoUiShots=0;
function autoShotsForReview(){
 return autoRun?.reviewShots??[];
}
function autoReviewIndex(entries){
 const index=entries.findIndex(entry=>entry.before.historyId===autoReviewId);
 return index<0?entries.length-1:index;
}
function syncAutoReview(){
 const entries=autoShotsForReview(),i=autoReviewIndex(entries),busy=!!autoDepart||!!autoRun?.suspended;
 const moving=!!autoRun?.inShot||!!strokeRun||!!world&&!replaying;
 const counter=$('labAutoHistoryStatus'),text=i<0?'Пока нет ударов':'Удар '+(i+1)+' / '+entries.length;
 if(counter.textContent!==text)counter.textContent=text;
 $('labAutoHistoryPrev').disabled=busy||!moving&&i<=0;
 $('labAutoHistoryNext').disabled=busy||!moving&&i>=entries.length-1;
 const slow=$('labAutoHistorySlow');slow.disabled=busy||!moving&&!entries.length;
 const caption=replaying?'Закрыть Slow Mo':'Slow Mo';
 if(slow.textContent!==caption)slow.textContent=caption;
 const pending=autoReviewPending;
 if(pending&&!moving&&!busy){
  autoReviewPending=null;
  queueMicrotask(()=>{if(autoRun===pending.run&&sessionType==='auto'&&autoRun.paused&&!autoDepart)reviewAutoShot(pending.direction,true);});
 }
}
function reviewAutoShot(direction=0,settledRequest=false){
 const r=autoRun;
 if(!r||r.suspended||autoDepart)return;
 if(r.inShot||strokeRun||world&&!replaying){
  r.paused=true;cancelAutoPlanning();
  autoReviewPending={run:r,direction};
  autoStatus('Разбор начнётся после остановки шаров.');
  syncAutoPyramid();return;
 }
 const entries=autoShotsForReview(),i=autoReviewIndex(entries);
 const next=settledRequest?Math.max(0,Math.min(entries.length-1,i+direction)):i+direction;
 const entry=entries[next];if(!entry)return;
 cancelAutoPlanning();
 if(!r.complete)r.paused=true;
 autoReviewId=entry.before.historyId;
 if(replaying){
  endReplay();
  if(!direction){syncAutoPyramid();return;}
 }
 autoStatus('Пауза для разбора. «Мне в игру» передаст позицию после последнего удара.');
 replayShot(entry.before);
 syncAutoPyramid();
}
$('labAutoHistoryPrev').onclick=()=>reviewAutoShot(-1);
$('labAutoHistoryNext').onclick=()=>reviewAutoShot(1);
$('labAutoHistorySlow').onclick=()=>reviewAutoShot();
let moscowTraining=null;
function moscowRules(){
 const r=sessionType==='auto'?autoRun:sessionType==='training'&&mode==='pyramid'?moscowTraining:null;
 return r?.rules==='moscow'?r:null;
}
function handoffMoscowRules(r,next){
 moscowTraining=next==='training'&&r?.rules==='moscow'?r:null;
}
function settleMoscow(finished,settled){
 const r=moscowRules();
 if(!r||lastShot?.striker!=='cue'||!lastShot?.moscow||demoRunning||seriesOriginal)return null;
 const {house}=lastShot.moscow,c=finished.c;
 const result=moscowOutcome(finished.events,finished.balls,house,c.width);
 const credited=new Set([...result.objects,...(result.cuePotted?['cue']:[])]);
 const invalid=!result.legal||finished.events.some(e=>e.kind==='cueContact')||finished.potted.some(id=>!credited.has(id));
 if(invalid){
  const before=structuredClone(lastShot.layout);
  // Solo training policy: on foul no ball counts; return to the position before the shot.
  for(const id of Object.keys(settled))delete settled[id];
  Object.assign(settled,before);
  r.house=house;
  return {points:0,restored:true,text:'Штраф · '+(result.reason??'Забитие не засчитано.')+' Позиция восстановлена.'};
 }
 r.house=null;
 if(result.cuePotted){
  if(result.replacement)delete settled[result.replacement];
  const balls=Object.entries(settled).map(([id,p])=>physicalEntry(id,p));
  r.house=moscowRestartHouse(balls,c.width);
  const position=moscowCuePlacement(balls,c,r.house);
  if(position)settled.cue=coords({x:position[0],y:position[1]});
 }
 r.score=autoPyramidProgress(r.score,Array.from({length:result.points},(_,i)=>i));
 return {points:result.points,text:(result.points?'Засчитано: '+result.points+' · ':'')+
  (result.cuePotted?'Биток с '+(r.house==='right'?'временного правого':'левого')+' дома'+
   (result.replacement?' · снят '+label(result.replacement):'')+'.':'Следующий удар готов.')};
}
function autoStatus(message){
 const status=$('labAutoPyramidPhase');
 if(status.textContent!==message)status.textContent=message;
}
function syncAutoPyramid(){
 autoPanel.hidden=sessionType!=='auto';
 if(autoPanel.hidden){
  autoUiWasVisible=false;autoUiRun=null;autoReviewRun=null;autoReviewPending=null;return;
 }
 const menu=$('labAutoMenu');
 if(!autoUiWasVisible){menu.open=!autoRun;autoUiWasVisible=true;}
 if(autoRun&&autoUiRun!==autoRun)menu.open=false;
 if(autoReviewRun!==autoRun){
  autoReviewRun=autoRun;autoReviewId=null;autoReviewPending=null;autoUiShots=0;
 }
 autoUiRun=autoRun;
 autoPanel.dataset.active=String(!!autoRun&&!autoRun.suspended);
 const r=autoRun,inShot=r?.inShot===true,ending=autoDepart!==null;
 const rules=r?.rules??selectedAutoRules(),score=(r?.score??0)+' / '+autoGoal(rules),readout=$('labAutoPyramidScore');
 $('labAutoMoscowNote').hidden=rules!=='moscow';
 if(readout.textContent!==score)readout.textContent=score;
 const stats={labAutoShots:r?.shots??0,labAutoDry:r?.dry??0};
 for(const [id,value] of Object.entries(stats))if($(id).textContent!==String(value))$(id).textContent=value;
 autoRulesControl.disabled=ending||!!r&&!r.complete;
 if(r&&!r.paused&&r.shots!==autoUiShots)autoReviewId=null;
 autoUiShots=r?.shots??0;
 syncAutoReview();
 const play=$('labAutoPyramidStart'),pause=$('labAutoPyramidPause'),skip=$('labAutoPyramidSkip');
 play.hidden=!!r&&!r.complete&&!r.suspended;play.disabled=ending||inShot;
 play.textContent=r?.suspended?'Продолжить партию':r?.complete?'Новая партия':'Начать партию';
 pause.hidden=!r||r.complete||r.suspended;pause.disabled=ending||replaying;
 pause.textContent=r?.paused?'Продолжить':'Пауза';
 autoReality.disabled=ending;
 skip.hidden=!inShot;skip.disabled=ending||!world?.running||!!fastForward;
 $('labAutoPyramidExit').disabled=ending;
}
function cancelAutoPlanning(){
 autoEpoch++;clearTimeout(autoTimer);autoTimer=0;autoPlanner.cancel();
}
function stopAutoPyramid(next){
 if(sessionType!=='auto')return;
 cancelAutoPlanning();
 autoRun=autoDepart=null;autoReviewId=null;
 if(autoOldReality!==null)$('labReality').value=autoOldReality;
 if(autoOldElevation!==null)$('labCueElevation').value=autoOldElevation;
 autoOldReality=autoOldElevation=null;
 autoPanel.hidden=true;
 sessionType=next??'training';
 if(mode==='autoplay')mode='pyramid';
}
function exitAutoPyramid(next='training'){
 if(sessionType!=='auto')return;
 cancelAutoPlanning();
 if(autoRun)autoRun.paused=true;
 if(world&&autoRun?.inShot){
  autoDepart=next;
  autoStatus('После остановки шаров передам вам стол. Следующего удара ИИ не будет.');
  syncAutoPyramid();return;
 }
 if(replaying)endReplay();
 if(strokeRun||autoRun?.inShot){cancelStroke();cancelCalculation();strikeUndo=null;mouseStroke.cancel(false);}
 if(next==='training'&&autoRun&&!autoRun.complete){
  autoRun.inShot=false;autoRun.realityMode=normalizeAiReality(autoReality.value);autoSuspended=autoRun;
 }else autoSuspended=null;
 handoffMoscowRules(autoRun,next);
 stopAutoPyramid(next);shelf();draw();svg.focus({preventScroll:true});
 $('labStatus').textContent='Расстановка после последнего удара сохранена на столе. '+(next==='training'?'Теперь ваш ход.':'Режим ИИ выключен.');
}
function openAutoPyramid(){
 autoOldReality=$('labReality').value;autoOldElevation=$('labCueElevation').value;
 const saved=autoSuspended;autoSuspended=null;
 if(preserveAiRun(saved,{mode,ballsRemaining:available().length})){
  autoRun=saved;autoRun.paused=true;autoRun.suspended=true;autoRun.inShot=false;
  autoRulesControl.value=autoRun.rules;autoReality.value=normalizeAiReality(autoRun.realityMode);
  $('labReality').value=autoReality.value==='realistic'?'realistic':'exact';
  mode='autoplay';$('labCueElevation').value=0;
  if(autoRun.rules==='moscow')selects('cue',$('labTarget').value);
  autoStatus('Текущая позиция и счёт сохранены. Продолжите партию, когда готовы.');
 }else{
  autoReality.value='mixed';$('labReality').value='exact';
  autoStatus(autoIntro());
 }
}
function queueAutoShot(){
 if(!autoRun||autoRun.paused||autoRun.complete||autoRun.inShot||autoTimer||$('labPanel').hidden)return;
 autoTimer=setTimeout(()=>{autoTimer=0;void playAutoShot();},520);
}
async function playAutoShot(){
 const r=autoRun;
 if(sessionType!=='auto'||!r||r.paused||r.complete||r.inShot||world||$('labPanel').hidden||document.hidden)return;
 const token=++autoEpoch,balls=inputLayout(),physics=config(),paramsKey=JSON.stringify(physics),
  current=()=>autoRun===r&&autoEpoch===token&&sessionType==='auto'&&!r.paused&&!$('labPanel').hidden;
 if(balls.length<2){r.complete=true;autoStatus('На столе меньше двух шаров.');syncAutoPyramid();return;}
 const opening=!(r.shots||r.manualShots);
 autoStatus(opening?'Компьютер проверяет разбой-свояк в правый угол…':'Компьютер выбирает удар…');
 try{
  const result=opening?await autoPlanner.request('break',[balls,physics,autoReality.value!=='exact',riskFactors()]):await autoPlanner.request('plan',[balls,physics,r.dry,r.rules,r.house,null,feedbackExclusions(balls,r.rules)]);
  if(!current()||result.cancelled)return;
  if(JSON.stringify(config())!==paramsKey){queueAutoShot();return;}
  const plan=result.value;
  if(!plan){r.paused=true;r.dry++;autoStatus(opening?'Разбой-свояк в правый угол не подтверждён для этих настроек. Удар не выполнен.':'Допустимый удар не найден. «Продолжить» попробует другие варианты.');syncAutoPyramid();return;}
  if(plan.cueStart){
   layout[plan.striker]=coords({x:plan.cueStart[0],y:plan.cueStart[1]});
   initial=structuredClone(layout);resetPrediction();
  }
  clearParkedTableCue();clearBallMarquee();goalPocket=goalTarget=null;goalKind='object';
  pocketMode=fineOpen=false;selected=null;chosenBall=plan.target;
  selects(plan.striker,plan.target);side=plan.side;vertical=plan.vertical;
  $('labPower').value=plan.power;setHeading(plan.angle);
  $('labReality').value=aiShotReality(autoReality.value,plan);
  const title={'break-self':'Разбой-свояк',object:'Прямой чужой',self:'Свояк',creative:'Комбинация',safety:'Отыгрыш'}[plan.kind];
  offerCoachShot(plan,'ai',r.rules);
  r.inShot=true;autoStatus('Удар '+(r.shots+1)+' · '+title+(plan.pocket?' · '+pocketLabel(plan.pocket):'')+'.');
  syncAutoPyramid();
  await executeStrike(0,false,null,null,{autoplay:true});
  if(autoRun===r&&r.inShot&&!world){
   r.inShot=false;
   if(!r.paused){r.paused=true;autoStatus('Удар не начался. Нажмите «Продолжить», чтобы попробовать снова.');}
   syncAutoPyramid();
  }
 }catch(_){
  if(current()){r.paused=true;r.inShot=false;autoStatus('Не удалось рассчитать удар. Нажмите «Продолжить», чтобы повторить.');syncAutoPyramid();}
 }
}
function finishAutoPyramidShot(finished,moscowResult){
 const r=autoRun;if(sessionType!=='auto'||!r?.inShot)return;
 r.inShot=false;r.shots++;
 if(lastShot?.historyId)(r.reviewShots??=[]).push({before:structuredClone(lastShot)});
 const before=r.score;
 if(r.rules!=='moscow')r.score=autoPyramidProgress(r.score,finished.potted);
 const gained=moscowResult?.points??r.score-before;
 r.dry=gained?0:r.dry+1;
 if(autoDepart!==null){const next=autoDepart;exitAutoPyramid(next);return;}
 if(r.score>=autoGoal(r.rules)){r.complete=true;autoStatus('Партия завершена · забито: '+r.score+' · ударов: '+r.shots+'.');}
 else if(r.dry>=AUTO_PYRAMID_DRY_LIMIT){r.paused=true;autoStatus('Пауза после '+AUTO_PYRAMID_DRY_LIMIT+' ударов без забития. Можно продолжить поиск.');}
 else if(r.paused)autoStatus('Пауза после удара '+r.shots+'.');
 else autoStatus('Удар '+r.shots+(moscowResult?' · '+moscowResult.text:(gained?' · забито: '+gained:' · без забития')+'.'));
 syncAutoPyramid();queueAutoShot();
}
$('labAutoPyramidStart').onclick=()=>{
 if(sessionType!=='auto')return;
 if(autoRun?.suspended){
  if(replaying)endReplay();
  autoRun.suspended=false;autoRun.paused=false;
  autoStatus('Продолжаю партию с последней позиции.');syncAutoPyramid();queueAutoShot();return;
 }
 if(autoRun&&!autoRun.complete)return;
 const old=autoOldReality,elevation=autoOldElevation,rule=normalizeAiReality(autoReality.value);
 // Rack uses standard setup/cleanup; leave the saved free table intact.
 rack();sessionType='auto';autoOldReality=old;autoOldElevation=elevation;autoReality.value=rule;$('labReality').value=rule==='realistic'?'realistic':'exact';
 mode='autoplay';$('labCueElevation').value=0;
 const rules=selectedAutoRules();
 autoRun={score:0,shots:0,manualShots:0,reviewShots:[],realityMode:rule,dry:0,paused:false,inShot:false,complete:false,rules,house:rules==='moscow'?'left':null};
 if(rules==='moscow'&&layout.cue){layout.cue=[layout.cue[0]-.0001*S,layout.cue[1]];initial=structuredClone(layout);selects('cue',keys[1]);}
 $('labSource').textContent=rules==='moscow'?'Режим ИИ · Московская пирамида':'Режим ИИ · Свободная пирамида';
 autoStatus('Пирамида расставлена. Скоро разбой.');
 shelf();draw();queueAutoShot();
};
$('labAutoPyramidPause').onclick=()=>{
 const r=autoRun;if(!r||r.complete)return;
 r.paused=!r.paused;
 if(r.paused){cancelAutoPlanning();autoStatus(r.inShot?'Пауза после остановки шаров.':'Пауза.');}
 else {if(r.dry>=AUTO_PYRAMID_DRY_LIMIT)r.dry=0;autoStatus(r.inShot?'Доигрываю текущий удар…':'Компьютер продолжает партию…');queueAutoShot();}
 syncAutoPyramid();
};
$('labAutoPyramidSkip').onclick=()=>{if(autoRun?.inShot)fastSkipShot();};
$('labAutoPyramidExit').onclick=()=>exitAutoPyramid();
document.addEventListener('visibilitychange',()=>{
 if(!document.hidden){queueAutoShot();return;}
 if(!autoRun||autoRun.complete||autoRun.paused)return;
 cancelAutoPlanning();
});
autoRulesControl.onchange=()=>{if(!autoRun||autoRun.complete){autoRun=null;autoReviewId=null;autoStatus(autoIntro());syncAutoPyramid();}};
autoReality.onchange=()=>{
 const choice=normalizeAiReality(autoReality.value);
 if(autoRun)autoRun.realityMode=choice;
 if(!autoRun?.inShot)$('labReality').value=choice==='realistic'?'realistic':'exact';
 if(autoRun?.inShot)autoStatus('Физика изменится со следующего удара.');
};
// Retire automation on direct route changes (stop()), prevent a second manual
// shot, and keep accidental taps on the board from moving aim mid-calculation.
for(const type of ['pointerdown','click','contextmenu'])svg.addEventListener(type,e=>{
 if(sessionType==='auto'){e.preventDefault();e.stopImmediatePropagation();}
},true);
document.addEventListener('keydown',e=>{
 if(sessionType!=='auto'||$('labPanel').hidden||e.altKey||e.ctrlKey||e.metaKey||e.target.closest?.('select,input,textarea,a,[contenteditable=true],dialog[open]'))return;
 if(['ArrowLeft','ArrowRight'].includes(e.key)){
  e.preventDefault();e.stopImmediatePropagation();
  if(!e.repeat)reviewAutoShot(e.key==='ArrowLeft'?-1:1);
  return;
 }
 if(e.target.closest?.('button,summary'))return;
 if(e.code==='Space'){e.preventDefault();e.stopImmediatePropagation();if(!e.repeat&&autoRun?.inShot&&world?.running)fastSkipShot();}
 else if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key)||['labRestore','labShotBack','labShotForward','labRepeat','labSlowMo'].some(id=>userHotkeys?.matches(id,e))){e.preventDefault();e.stopImmediatePropagation();}
},true);
function syncSessionButtons(busy){
 const training=canPlaceBalls(),panel=$('labPanel'),sandbox=sessionType==='sandbox';
 syncAutoPyramid();
 $('labSandboxOptions').hidden=$('labSandboxTools').hidden=!sandbox;
 const sandboxUnavailable=!sandbox||sandboxBlocked();
 $('labSandboxScatter').disabled=sandboxUnavailable||!!sandboxDrag;
 sandboxHand.disabled=sandboxElastic.disabled=sandboxPlace.disabled=sandboxUnavailable;
 if(panel.dataset.sessionType!==sessionType){
  panel.dataset.sessionType=sessionType;
  svg.setAttribute('aria-label',sessionType==='sandbox'?'Песочница: потяните шар, чтобы бросить; круговой жест задаёт вращение.':'Бильярдный стол. Стрелки поворачивают кий, прицел и удар настраиваются отдельно.');
  const rack=panel.querySelector('.labShelfWrap');
  if(training)rack.style.removeProperty('display');else rack.style.setProperty('display','none','important');
 }
 for(const btn of sessionButtons){
  btn.disabled=sessionType==='auto'?!!autoDepart:busy;
  btn.setAttribute('aria-pressed',String(btn.dataset.sessionType===sessionType));
 }
 for(const id of ['labClear','labMenuClear','labBallSet'])$(id).disabled=busy||!training;
 for(const id of ['labMixedToggle','labMixedSettings'])$(id).disabled=busy||sessionType!=='training';
 if(quietTable&&!quietCommandPopup.hidden)syncQuietCommands();
 pocketInteriorToggle.disabled=busy||!pocketInteriorAvailable();
 if(sessionType!=='training'&&!mixedPanel.hidden)closePopup('labMixedShelf');
}
for(const btn of sessionButtons)btn.onclick=()=>{
 if(btn.disabled||sessionType===btn.dataset.sessionType)return;
 if(sessionType==='auto'){exitAutoPyramid(btn.dataset.sessionType);return;}
 cancelSandboxDrag();cancelBallTaps();clearBallMarquee();
 selected=null;shelfDrag=null;
 if(drag){const {id}=drag;cancelBallHold();drag=null;if(svg.hasPointerCapture(id))svg.releasePointerCapture(id);}
 releaseCueAimLock();stopCueMove();
 clearRetryCut();
 if(sessionType==='training')trainingQuickSerial++;
 sessionType=btn.dataset.sessionType;
 if(sessionType!=='training')moscowTraining=null;
 if(sessionType!=='training'){trainingDrill.pause();trainingTray.pause();trainingTrayUI.cancel();}
 if(sessionType==='sandbox'){sandboxPlace.checked=false;setSandboxElastic(false);}
 if(sessionType==='auto'){cancelCharge(true);stopTableStroke();mouseStroke.cancel(false);if(quietTable)setQuietTable(false);openAutoPyramid();}else try{localStorage.setItem(SESSION_TYPE,sessionType);}catch(_){}
 shelf();draw();svg.focus({preventScroll:true});
 $('labStatus').textContent=sessionType==='auto'?(autoRun?.suspended?'Режим ИИ · можно продолжить партию.':'Режим ИИ · начните партию.'):sessionType==='sandbox'?'Песочница · потяните шар и отпустите. Круговой жест задаёт вращение.':canPlaceBalls()?'Тренировка · можно расставлять шары.':'Игра · шары можно выбирать, но не расставлять.';
};

function syncRealityButtons(busy){const mode=$('labReality').value;for(const btn of realityButtons){btn.disabled=busy||sessionType==='auto';btn.setAttribute('aria-pressed',String(btn.dataset.reality===mode));}}
for(const btn of realityButtons)btn.onclick=()=>{if(btn.disabled||$('labReality').value===btn.dataset.reality)return;$('labReality').value=btn.dataset.reality;$('labReality').dispatchEvent(new Event('change',{bubbles:true}));};
$('labReality').onchange=()=>{invalidateRisk();hideReview(true);clearRetryCut();if(world||strokeRun||spaceCharge)return;try{localStorage.setItem('pantheon-reality-v1',$('labReality').value);}catch(_){}draw();};try{if(localStorage.getItem('pantheon-reality-v1')==='realistic')$('labReality').value='realistic';}catch(_){}
$('labSquirt').onchange=()=>{prepareAim();goalPocket=goalTarget=null;resetPrediction();draw();};$('labCueElevation').oninput=()=>{prepareAim();goalPocket=goalTarget=null;resetPrediction();draw();};$('labCueElevation').addEventListener('keydown',e=>{if(e.key!=='Home'&&e.key!=='End')return;e.preventDefault();e.currentTarget.value=e.key==='Home'?e.currentTarget.min:e.currentTarget.max;e.currentTarget.oninput();});$('labCenter').onclick=()=>{prepareAim();side=vertical=0;resetPrediction();draw();};$('labCalSave').onclick=()=>{if(strokeRun||world?.running)return;try{localStorage.setItem(CAL,JSON.stringify({...calibrationFields(),matchProfile:matchProfile.checked}));$('labStatus').textContent='Калибровка сохранена.';}catch(_){$('labStatus').textContent='Не удалось сохранить калибровку.';}resetPrediction();draw();};$('labCalReset').onclick=()=>{if(strokeRun||world?.running)return;applyCalibration(MODEL,false);pocketLab.reset();$('labCalSave').click();};for(const id of Object.values(fields))$(id).oninput=()=>{syncClothRoll();syncCushionPreset();resetPrediction();draw();};matchProfile.onchange=()=>{syncClothRoll();resetPrediction();draw();};$('labReset').onclick=()=>{if(lastShot||strikeUndo)restorePrevious();else restore(true);};$('labNext').onclick=()=>{if(world?.running||!lastResult)return;lastResult=null;draw();svg.focus({preventScroll:true});$('labStatus').textContent='Готово к следующему удару.';};function removeTableBalls(ids){
 ids=ids.filter(k=>layout[k]);
 if(!canPlaceBalls()||!ids.length||ballMarquee||strokeRun||world?.running||spaceCharge||replaying||demoRunning||seriesOriginal||tableStroke||mouseStroke.active())return false;
 const name=label(ids[0]),keep=[...boxedBalls].filter(k=>!ids.includes(k));
 clearBallMarquee();cancelBallTaps();if(ids.includes(rulerAnchor?.k))clearRuler();
 lastShot=lastResult=null;dropFrames.clear();goalPocket=goalTarget=null;
 for(const k of ids){delete orientations[k];delete mixedBalls[k];delete layout[k];}
 boxedBalls=new Set(keep);paintBoxedBalls(keep);
 initial=structuredClone(layout);chosenBall=selected=null;world=null;trace={};
 resetPrediction();selects();shelf();draw();saveFree();
 $('labStatus').textContent=ids.length===1?name+' убран на полку.':'Убрано шаров: '+ids.length+'.';
 return true;
}
$('labRemove').onclick=()=>{const id=removableBall();if(id)removeTableBalls([id]);};function cancelStroke(){if(!strokeRun)return;const s=strokeRun;strokeRun=null;cancelAnimationFrame(s.raf);s.resolve(false);}
function animateStroke(force,held=0,fromRelease=false,matchBreak=false,bridgePauseMs=0){const p=layout[$('labStriker').value];if(!p)return Promise.resolve(false);const speed=launchSpeed(force),maxTravel=mouseStroke.tightBackswingMM(),distance=Math.max(1,Math.min(held,maxTravel));const plan=fromRelease?{from:distance,travel:distance,backMs:0,forwardMs:clamp(2.35*distance/Math.max(.3,speed),145,340)}:(matchBreak?matchBreakMotion(preparedStrokePlan(force,speed,held||5,mouseStroke.manualBridgeMM(),maxTravel),mouseStroke.strokeLimitMM()):preparedStrokePlan(force,speed,held||5,mouseStroke.manualBridgeMM(),maxTravel,bridgePauseMs));return new Promise(resolve=>{const s={force,distance:plan.from,raf:0,resolve,start:performance.now()};strokeRun=s;draw();function frame(now){if(strokeRun!==s)return;s.distance=Math.min((fromRelease?strokeDistance:preparedStrokeAt)(plan,now-s.start),mouseStroke.strokeLimitMM());mouseStroke.setAutoTravel(s.distance/1000);const tip=accessibleTip({x:(p[0]-field.x)/S,y:(p[1]-field.y)/S},heading,side,vertical,config());paintCueHands(p,heading,ballRadius,tip.side,s.distance*scale,true,!restEnabled);if(now-s.start>=(plan.contactMs??plan.backMs+plan.forwardMs)){strokeRun=null;resolve(true);}else s.raf=requestAnimationFrame(frame);}s.raf=requestAnimationFrame(frame);});}
const KEY_CHARGE_IDLE_MS=6500;
let chargeWatchdog=0;
function watchChargeRelease(){
 clearTimeout(chargeWatchdog);chargeWatchdog=0;
 const prior=spaceCharge;
 if(prior?.source!=='keyboard')return;
 chargeWatchdog=setTimeout(()=>{
  if(spaceCharge!==prior)return;
  if(performance.now()-prior.lastInput<KEY_CHARGE_IDLE_MS-5){watchChargeRelease();return;}
  cancelCharge();draw();$('labStatus').textContent='Набор силы отменён: отпустите клавишу и нажмите её ещё раз.';
 },Math.max(30,KEY_CHARGE_IDLE_MS-(performance.now()-prior.lastInput)));
}
function cancelCharge(restorePower=false){
 clearTimeout(chargeWatchdog);chargeWatchdog=0;
 cancelAnimationFrame(chargeRaf);chargeRaf=0;
 const prior=spaceCharge;spaceCharge=null;spaceDown=false;
 phoneChargeView.hidden=true;
 $('labStrike').classList.remove('isCharging');
 if(prior&&restorePower)$('labPower').value=prior.previous;
 if(prior?.source==='pointer'&&$('labStrike').hasPointerCapture(prior.pointerId)){
  try{$('labStrike').releasePointerCapture(prior.pointerId);}catch(_){}
 }
}
function chargeTick(now){
 chargeRaf=0;
 if(!spaceCharge)return;
 const charge=spaceCharge,elapsed=now-charge.start;
 if(elapsed>=TAP_MS){
  const t=charge.phase?keyboardChargeElapsed(charge.phase,now,charge.maxMs):elapsed-TAP_MS;
  const force=limitStrokePower(chargedPower(t));
  drawPhoneCharge(charge,force);
  if(!charge.painted||Number($('labPower').value)!==force){
   charge.painted=true;
   $('labPower').value=force;
   $('labStrike').classList.add('isCharging');
   draw();
  }
  // At either limit wait for a modifier change rather than polling.
  if(charge.phase?.reversing?t<=0:t>=charge.maxMs)return;
 }
 chargeRaf=requestAnimationFrame(chargeTick);
}
function updateChargeShift(e){
 const charge=spaceCharge;
 if(e.key!=='Shift'||charge?.source!=='keyboard'||charge.phase.reversing===e.shiftKey)return;
 charge.phase=reverseKeyboardCharge(charge.phase,performance.now(),e.shiftKey,charge.maxMs);
 if(!chargeRaf)chargeRaf=requestAnimationFrame(chargeTick);
}
function startCharge(source,pointerId=null){
 if(sessionType==='auto')return false;
 if(pendingInferredEnter===calcEpoch){$('labStatus').textContent='Проверяю лузу… Нажмите удар после подтверждения.';return false;}
 if(!world&&trainingTrayMissingPair())return false;
 if(parkedTableCue&&tableCueActive(parkedTableCue)){$('labStatus').textContent='Сначала поднимите кий со стола.';return false;}
 releaseCueAimLock();
 if(ballMarquee||tableStroke?.active||mouseStroke.active())return false;
 stopPowerHold();stopAimHold();
 if(spaceCharge||mouseStroke.active()||strokeRun||world?.running||replaying||demoRunning||seriesOriginal||!available().length||pullDrag!==null)return false;
 if(world&&!world.running)finishShot();
 clearBallMarquee();clearCueTransfer();mouseStroke.cancel(false);clearRuler();lastResult=null;
 const start=performance.now();
 spaceDown=source==='keyboard';
 const max=currentRailPower(),maxMs=max===MAX_POWER?CHARGE_MS:Math.ceil(max/MAX_POWER*100)*CHARGE_MS/100;
 spaceCharge={start,maxMs,lastInput:start,previous:$('labPower').value,source,pointerId,phase:spaceDown?{at:start+TAP_MS,elapsed:0,reversing:false}:null};
 resetPrediction();
 $('labStatus').textContent=spaceDown?'Короткое нажатие — выбранная сила; удержание — набор с нуля. Shift уменьшает силу.':'Короткое нажатие — выбранная сила; удержание — набор с нуля.';
 draw();watchChargeRelease();chargeRaf=requestAnimationFrame(chargeTick);return true;
}
function touchStrikePulse(event,ms){
 if(event.pointerType!=='touch'||document.hidden)return;
 // Feedback is optional; a browser or system can decline it.
 try{navigator.vibrate?.(ms);}catch(_){}
}
function releaseCharge(onRelease){
 if(!spaceCharge)return;
 const elapsed=performance.now()-spaceCharge.start,charged=elapsed>=TAP_MS;
 const force=limitStrokePower(spaceCharge.phase?Number($('labPower').value):charged?chargedPower(elapsed-TAP_MS):Number(spaceCharge.previous));
 const held=charged?chargeTravel(force,elapsed-TAP_MS,5,mouseStroke.manualBridgeMM(),mouseStroke.tightBackswingMM()):0;
 cancelCharge();
 if($('labPanel').hidden)return;
 $('labPower').value=force;
 scheduleBoardScale();
 // Clear disabled controls and the charge banner even if launch is declined.
 draw();
 if(force>0){
  if(typeof onRelease==='function')onRelease();
  void executeStrike(held);
 }
 else $('labStatus').textContent='Сила 0: удара нет.';
}
const strikeKey=e=>e.code&&e.code!=='Unidentified'?e.code:e.key===' '||e.key==='Spacebar'?'Space':e.key;
const strikeLabel=e=>e.key==='Spacebar'?' ':e.key;
const matchesChargeRelease=(charge,e)=>strikeKey(e)===charge.key||
 ((!e.code||e.code==='Unidentified')&&strikeLabel(e)===charge.keyLabel);
function keyForStroke(e){
 if(!(userHotkeys?.matches('labStrike',e)||userHotkeys?.matches('labStrikeAlt',e))||['sandbox','auto'].includes(sessionType)||$('labPanel').hidden||e.isComposing||e.altKey||e.ctrlKey||e.metaKey||e.shiftKey)return false;
 if(document.querySelector('dialog[open],[role="dialog"]:not([hidden])')||e.target?.closest?.('[data-dismiss-mark],[data-training-rail-contact],#labTrainingRailReview'))return false;
 // Enter keeps its native activation on navigation, menus and other controls.
 if(e.key==='Enter'&&e.target!==strikeControl&&e.target?.closest?.('button,a[href],summary,[role="button"],input'))return false;
 // A shot key must not interfere with typing or menu controls.
 const textEntry='textarea,select,input:not([type]),input[type=text],input[type=search],input[type=email],input[type=url],input[type=password],input[type=tel],[contenteditable]:not([contenteditable=false])';
 return !e.target?.closest?.(textEntry+', .sitePrefs, #coachToggle, .labSearchControl, #labTrainingPairs, #labTrainingTray, [data-lab-music], #labRailReplay, #labThemePicker');
}
document.addEventListener('keydown',e=>{
 if(!['MetaLeft','MetaRight'].includes(e.code)&&cueLiftTap)cueLiftTap=false;
 if(e.repeat||e.isComposing||e.target?.closest?.('.labSearchControl, #labTrainingPairs, #labTrainingTray')||!canLiftTableCue()||document.querySelector('dialog[open]'))return;
 if((e.code==='MetaLeft'||e.code==='MetaRight')&&userHotkeys?.matches('labLiftCue',e.code==='MetaLeft'?e:{code:'MetaLeft',key:'Meta',metaKey:e.metaKey})&&!e.altKey&&!e.ctrlKey&&!e.shiftKey){
  cueLiftTap=true;return; // preserve Command+letter, including copy
 }
 if(!['MetaLeft','MetaRight'].includes(e.code)&&!e.altKey&&!e.ctrlKey&&!e.shiftKey&&!e.metaKey&&
     userHotkeys?.matches('labLiftCue',e)&&
     !e.target?.closest?.('input:not([type=range]),textarea,select,[contenteditable]:not([contenteditable=false])')){
  if(liftLeftCue())consume(e);
 }
},true);
document.addEventListener('keyup',e=>{
 if(!['MetaLeft','MetaRight'].includes(e.code)||!cueLiftTap)return;
 cueLiftTap=false;if(liftLeftCue())consume(e);
},true);
window.addEventListener('blur',()=>{cueLiftTap=false;});
document.addEventListener('pointerdown',e=>{
 if(e.button!==0||spaceCharge?.source!=='keyboard'||!e.target?.closest?.('#labPanel'))return;
 // A separate mouse action is an explicit exit from a stuck keyboard hold.
 cancelCharge();draw();$('labStatus').textContent='Набор силы отменён.';
},true);
document.addEventListener('keydown',e=>{
 if(replayView&&!$('labPanel').hidden&&!e.isComposing&&!e.altKey&&!e.ctrlKey&&!e.metaKey&&!e.shiftKey&&
    !e.target?.closest?.('textarea,input:not([type=range]):not([type=checkbox]),[contenteditable]:not([contenteditable=false])')&&
    !document.querySelector('dialog[open]')){
  if(userHotkeys?.matches('labReplay',e)){consume(e);if(!e.repeat)endReplay();return;}
  if(e.code==='Space'||e.key===' '){consume(e);if(!e.repeat)replayPlaybackPaused(!clock.paused);return;}
  if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
   if(e.target?.closest?.('select'))return; // preserve native speed selection
   consume(e);if(!e.repeat)startReplayArrowHold(e.key);return;
  }
 }
 updateChargeShift(e);
 updatePowerHoldShift(e);
 if(e.key==='Escape'&&spaceCharge&&!$('labPanel').hidden){
  consume(e);cancelCharge(true);draw();$('labStatus').textContent='Удар отменён.';return;
 }
 if(spaceCharge?.source==='keyboard'&&(matchesChargeRelease(spaceCharge,e)||e.key==='Shift')){
  spaceCharge.lastInput=performance.now();watchChargeRelease();
 }
 if(userHotkeys?.matches('labAimCorrection',e)&&!e.defaultPrevented&&!e.isComposing&&!e.altKey&&!e.ctrlKey&&!e.metaKey&&!e.shiftKey&&
    !$('labPanel').hidden&&!document.querySelector('dialog[open],[role="dialog"]:not([hidden])')&&
    (!e.target?.closest?.('input,textarea,select,button,a[href],summary,[role="button"],[contenteditable]:not([contenteditable=false])')||
     e.target?.closest?.('#labTable [data-ball]'))){
  consume(e);if(!e.repeat)void correctSpinAim();return;
 }
 if(!keyForStroke(e))return;
 e.preventDefault();e.stopImmediatePropagation();
 if(world&&(speedMode.checked&&world.running||trainingTray.active()&&!replaying)){if(!e.repeat&&!spaceDown)fastSkipShot();return;}
 if(e.repeat)return;
 // A genuine new keydown cannot be the old hold still repeating.
 // Drop a lost keyup without firing, then use this press normally.
 if(spaceCharge?.source==='keyboard'){cancelCharge();draw();}
 if(spaceDown||!startCharge('keyboard'))return;
 spaceCharge.key=strikeKey(e);spaceCharge.keyLabel=strikeLabel(e);
 svg.focus({preventScroll:true});
},true);
document.addEventListener('keyup',e=>{
 updateChargeShift(e);
 updatePowerHoldShift(e);
 if(spaceCharge?.source!=='keyboard'||!matchesChargeRelease(spaceCharge,e))return;
 e.preventDefault();e.stopImmediatePropagation();releaseCharge();
},true);
document.addEventListener('keydown',e=>{
 if(sessionType!=='training'||$('labPanel').hidden||(!ballMarquee&&!boxedBalls.size)||e.isComposing||
  e.altKey||e.ctrlKey||e.metaKey||e.shiftKey||e.target?.closest?.('input,textarea,select,[contenteditable]:not([contenteditable=false])')||
  document.querySelector('dialog[open],[role="dialog"]:not([hidden])'))return;
 if(e.key==='Escape'){
  if(!e.repeat){consume(e);clearBallMarquee();draw();}
 }else if(e.key==='Delete'||e.key==='Backspace'){
  consume(e);if(!e.repeat&&!ballMarquee)removeTableBalls([...boxedBalls]);
 }
},true);
function adjustKeyboardTip(key,fine){
 if(!layout[$('labStriker').value])return false;
 const tip=keyboardTip(side,vertical,key,fine);if(!tip)return false;
 prepareAim();[side,vertical]=tip;goalPocket=goalTarget=null;resetPrediction();draw();
 $('labStatus').textContent='Точка на битке · '+(side*ballSpec.radius*1000).toFixed(1)+' / '+(vertical*ballSpec.radius*1000).toFixed(1)+' мм · направление зафиксировано';
 return true;
}
document.addEventListener('keydown',e=>{if($('labPanel').hidden||e.defaultPrevented||e.target?.closest?.('input:not([type=range]),textarea,select,[contenteditable]:not([contenteditable=false])'))return;
if(userHotkeys?.matches('labCueAimLock',e)&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&!e.shiftKey&&!e.isComposing&&!document.querySelector('dialog[open]')){
 if(!cueMoveBlocked()){e.preventDefault();if(!e.repeat)engageCueAimLock();}
 return;
}
if(cueAimLock&&lockedArrows[e.key]){
 if(cueMoveBlocked()||e.isComposing){releaseCueAimLock();return;}
 if(!e.ctrlKey&&!e.metaKey&&!e.altKey){
  e.preventDefault();if(!e.repeat)startCueMove(e.key,lockedArrows[e.key],cueAimLock);return;
 }
 releaseCueAimLock();
}
const russianGuide=e.key?.toLowerCase()==='л'&&userHotkeys?.code('labGuideModeCycle')==='KeyL'&&!userHotkeys.owner(e);
 if(userHotkeys?.matches('labGuideModeCycle',e)||russianGuide){
 if(!e.repeat&&!e.isComposing&&!e.ctrlKey&&!e.altKey&&!e.metaKey&&!e.shiftKey&&
  !e.target?.closest?.('.sitePrefs')&&!document.querySelector('dialog[open]:not(#labPocketPlans)')){
  e.preventDefault();cycleGuideMode();
 }
 return;
}
const variantNumber=pocketPlanNumber(e);
const openVariants=!e.altKey&&!e.ctrlKey&&!e.metaKey&&!e.isComposing&&((!e.shiftKey&&e.code==='Backquote')||e.key==='ё'||e.key==='Ё');
if(variantNumber||openVariants){
 if(e.repeat||document.querySelector('dialog[open],[role="dialog"]:not([hidden])')||
    e.target?.closest?.('input,textarea,select,button,a[href],summary,.sitePrefs,[contenteditable]:not([contenteditable=false])'))return;
 const focusedPocket=Object.keys(POCKET_NUMBERS).find(id=>pocketNodes.get(id)===e.target);
 const explicitPocket=currentShortcutPocket()||focusedPocket;
 const explicitTarget=currentPocketPair($('labStriker').value);
 const retry=variantNumber&&(!explicitPocket||!explicitTarget||world||strokeRun)?retryPocketVariantSnapshot():null;
 if(aimAssisted()&&retry){e.preventDefault();retryPocketVariant(variantNumber,retry);}
 else if(aimAssisted()&&explicitPocket&&explicitTarget&&!planBusy()){
  e.preventDefault();openPocketPlans(explicitPocket,variantNumber);
 }else if(variantNumber&&aimAssisted()&&!planBusy()){
  const striker=$('labStriker').value,actual=displayAimGeometry();
  const from=layout[striker],p=layout[explicitTarget],angleToTarget=p&&from?Math.atan2(p[1]-from[1],p[0]-from[0]):null;
  const aimed=explicitTarget&&actual?.id!==explicitTarget&&Number.isFinite(angleToTarget)?
   {id:explicitTarget,ghost:[p[0]-Math.cos(angleToTarget)*(mixedRadius(striker)+mixedRadius(explicitTarget)),p[1]-Math.sin(angleToTarget)*(mixedRadius(striker)+mixedRadius(explicitTarget))]}:actual;
  if(aimed){
   e.preventDefault();
   if(explicitPocket)openPocketPlans(explicitPocket,variantNumber,aimed.id);
   else void inferVariantFromAim(variantNumber,aimed);
  }
 }else if(variantNumber&&explicitTarget&&!aimAssisted()&&sessionType!=='sandbox'){
  e.preventDefault();$('labStatus').textContent='Поиск удара выключен. Включите «Помощь с прицелом» в настройках.';
 }else if(openVariants&&!(explicitPocket&&explicitTarget)&&!planBusy()&&!readySeriesActive()&&
          !['sandbox','auto'].includes(sessionType)&&!rulerOn&&!markMode&&!drag&&!tableStroke){
  e.preventDefault();void newPractice(Math.random()<.5?'object':'self');
 }
 return;
}
if(userHotkeys?.handle(e)){e.preventDefault();return;}
const historyStep=userHotkeys?.matches('labShotBack',e)?-1:userHotkeys?.matches('labShotForward',e)?1:0;
if(historyStep){
 if(e.repeat||e.isComposing||e.ctrlKey||e.altKey||e.metaKey||e.shiftKey||document.querySelector('dialog[open]'))return;
 const control=$(historyStep<0?'labShotBack':'labShotForward');if(control.disabled)return;
 e.preventDefault();control.click();return;
}
const trainingRemove=userHotkeys?.matches('labLegacyAddBall',e);
if(trainingRemove||userHotkeys?.matches('labRemove',e)){
 if(trainingRemove&&sessionType!=='training')return;
 if(e.repeat||e.isComposing||e.ctrlKey||e.altKey||e.metaKey||e.shiftKey||document.querySelector('dialog[open]'))return;
 const control=$('labRemove');
 if(control.disabled||!canPlaceBalls()||world?.running||strokeRun||spaceCharge||replaying||mouseStroke.active()||tableStroke)return;
 e.preventDefault();control.click();svg.focus({preventScroll:true});return;
}
if(userHotkeys?.matches('labReset',e)){
 if(e.repeat||e.isComposing||e.ctrlKey||e.altKey||e.metaKey||e.shiftKey||document.querySelector('dialog[open]'))return;
 e.preventDefault();restorePrevious();return;
}
if(userHotkeys?.matches('labAddBall',e)){
 if(e.repeat||e.isComposing||e.altKey||e.ctrlKey||e.metaKey||e.shiftKey||document.querySelector('dialog[open]'))return;
 e.preventDefault();if(!canPlaceBalls()||strokeRun||world||spaceCharge||replaying||mouseStroke.active()||tableStroke||ballMarquee)return;
 clearBallMarquee();
 const k=!layout.cue?'cue':nextWhiteBall(keys,layout);
 if(!k){$('labStatus').textContent='Все 15 белых шаров на столе.';return;}
 const p=hasMixedGeometry()?mixedPosition(field,ballRadius,layout,id=>mixedRadius(id)):randomBallSpot(field,ballRadius,layout);
 if(p&&modify(k,p)){
  selected=null;chosenBall=k;if(k==='cue')selects('cue','');else selects();
  shelf();draw();$('labStatus').textContent=k==='cue'?'Добавлен биток.':'Добавлен '+label(k)+' · перетащите его в нужную точку.';svg.focus({preventScroll:true});
 }
 return;
}
const tipLetter=cueTipLetterArrow(e,userHotkeys?.owner(e));
if(tipLetter&&sessionType!=='auto'&&sessionType!=='sandbox'&&!world?.running&&!replaying&&!replayView&&!strokeRun&&!spaceCharge&&!tableStroke&&!mouseStroke.active()&&
   !document.querySelector('dialog[open],[role="dialog"]:not([hidden])')&&
   !e.target?.closest?.('button,a[href],summary,input,select,textarea,[role="button"],.sitePrefs,[contenteditable]:not([contenteditable=false])')){
 if(adjustKeyboardTip(tipLetter,e.shiftKey)){e.preventDefault();return;}
}
if(userHotkeys?.matches('labReplay',e)){
 if(e.repeat||e.isComposing||e.ctrlKey||e.altKey||e.metaKey||e.shiftKey||document.querySelector('dialog[open]'))return;
 const control=!railReplay.hidden&&settledPot?railReplay:
   replaying||lastShot?.execution?.handThrow||!review||reviewBox.hidden?$('labReplay'):$('labMissReplay');
 if(control.disabled||tableStroke?.active||!world&&mouseStroke.active())return;
 e.preventDefault();control.click();return;
}
if(userHotkeys?.matches('labTableMode',e)){
 if(!e.repeat&&!e.isComposing&&!e.ctrlKey&&!e.altKey&&!e.metaKey&&!e.shiftKey&&!document.querySelector('dialog[open]')){
  e.preventDefault();toggleQuietTableShortcut();
 }
 return;
}
if(userHotkeys?.matches('labFullscreen',e)){if(e.repeat||e.isComposing||e.ctrlKey||e.altKey||e.metaKey||e.shiftKey||document.querySelector('dialog[open]'))return;e.preventDefault();if(quietTable)setQuietTable(false);else if(immersive)exitImmersive(true,true);else void openImmersive();return;}
const edit=keyboardEditMode(e),action=keyboardArrowAction(e);
if(edit==='cue-move'&&(e.isComposing||e.target?.closest?.(keyboardMoveBlockedFocus)||cueMoveBlocked())){stopCueMove();return;}
setKeyboardMode(edit);
if(edit==='native')return;
if(action?.mode==='cue-move'){
 e.preventDefault();
 if(!e.repeat)startCueMove(e.key,action.vector);
 return;
}
if(action&&edit!=='aim'){
 e.preventDefault();stopAimHold();
 if(edit==='blocked'||strokeRun||world?.running||spaceCharge||replaying)return;
 if(edit==='power'){if(!action.delta)return;prepareAim();$('labPower').value=clamp(Math.round((Number($('labPower').value)+action.delta)*100)/100,0,MAX_POWER);goalPocket=goalTarget=null;resetPrediction();draw();$('labStatus').textContent='Сила удара: '+Number($('labPower').value).toFixed(2)+' · направление зафиксировано';return;}
 if(edit==='tip'){adjustKeyboardTip(e.key,e.shiftKey);return;}
}
if(edit!=='aim'||e.target?.closest?.('input'))return;
if(action?.continuous){if(document.querySelector('dialog[open]'))return;e.preventDefault();if(!e.repeat)startPowerHold(e.key,action,e.shiftKey);return;}
if(e.key==='Shift'&&aimHeld){fineContactPreview=aimHeld.fine=true;return;}

if(e.key==='Escape'&&replaying){e.preventDefault();endReplay();return;}if(e.key==='Escape'&&strokeRun){e.preventDefault();cancelCalculation();draw();$('labStatus').textContent='Удар отменён.';return;}if(e.key==='Escape'&&spaceCharge){e.preventDefault();cancelCharge(true);draw();$('labStatus').textContent='Удар отменён.';return;}if(strokeRun||world?.running||spaceCharge)return;if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();if(!e.repeat)startAimHold(e.key,e.shiftKey);}});
document.addEventListener('keyup',e=>{if(userHotkeys?.matches('labCueAimLock',e))releaseCueAimLock();if(e.key==='Control'||cueMoveHeld?.key===e.key)stopCueMove();if(powerHeld?.key===e.key)stopPowerHold();if(aimHeld&&e.key===aimHeld.key)stopAimHold();else if(aimHeld&&e.key==='Shift')aimHeld.fine=false;if(!e.isTrusted&&['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key)){setKeyboardMode('aim');return;}setKeyboardMode($('labPanel').hidden?'aim':keyboardEditMode(e,true));});

// A laboratory rate or pause must not strand the editable table after the
// user leaves immersive mode or returns from another app. Replays are separate
// and retain their deliberate Slow Mo settings. Resume the same world at 1×.
function recoverLivePlayback(){
 if($('labPanel').hidden||!world?.running||replaying||fastForward)return;
 clock.setRate(1);clock.pause(false);
 if(!raf)raf=requestAnimationFrame(tick);
}
window.addEventListener('pageshow',e=>{if(e.persisted)recoverLivePlayback();});
window.addEventListener('blur',()=>{cancelBallTaps();releaseCueAimLock();lastLockPointer=null;stopPowerHold();mouseStroke.cancel();setKeyboardMode('aim');stopAimHold();if(strokeRun){cancelCalculation();draw();}if(spaceCharge||spaceDown){cancelCharge(true);draw();}});document.addEventListener('visibilitychange',()=>{if(!document.hidden){recoverLivePlayback();return;}if(document.hidden){releaseCueAimLock();lastLockPointer=null;stopPowerHold();mouseStroke.cancel();setKeyboardMode('aim');stopAimHold();}if(document.hidden&&strokeRun){cancelCalculation();draw();}if(document.hidden&&(spaceCharge||spaceDown)){cancelCharge(true);draw();}});$('labClear').onclick=()=>{if(!canPlaceBalls())return;stop();trainingMarks=[];if(mode==='demo')mode='exercise';lastShot=lastResult=null;orientations={};marks=[];markMode='';markSelected=-1;markStart=null;markDrag=null;goalPocket=null;pocketMode=false;freeState=null;fineOpen=false;layout={};initial={};world=null;trace={};resetPrediction();selected=null;selects();shelf();draw();};
function updateReplayControls(){syncLastPotExport();
 const btn=$('labReplay'),pending=!!earlyReplay;
 const unavailable=sessionType==='auto'||!!strokeRun||!!spaceCharge||!!seriesOriginal||demoRunning||!lastShot||lastShot.cancelled;
 btn.disabled=!replaying&&(pending||unavailable);
 const quietReplay=$('labQuietReplay');
 quietReplay.disabled=btn.disabled;quietReplay.setAttribute('aria-busy',String(pending));
 quietReplay.setAttribute('aria-pressed',String(replaying));
 quietReplay.textContent=replaying?'■ Slow Mo':pending?'◴ Slow Mo…':'Slow Mo';
 btn.setAttribute('aria-busy',String(pending));
 btn.textContent=replaying?'■ Завершить Slow Mo':pending?'◴ Готовлю Slow Mo…':'◴ Slow Mo';
 liveReplay.hidden=!world||replaying||unavailable;
 if(replaying||unavailable)railReplay.hidden=true;
 liveReplay.disabled=pending;
 const label=pending?'◴ Готовлю Slow Mo…':liveReplay.dataset.railPocket?'Slow Mo':'◴ Slow Mo';
 if(liveReplayLabel.data!==label)liveReplayLabel.data=label;
 const accessibleLabel=pending?'Готовлю Slow Mo…':'Slow Mo';
 if(liveReplay.dataset.replayLabel!==accessibleLabel)setReplayButtonLabel(liveReplay,accessibleLabel);
 if(!liveReplay.hidden&&liveReplay.dataset.railPocket&&!liveReplay.style.getPropertyValue('--replay-rail-left'))positionRailReplay(liveReplay);
}
function fastSkipShot(forReplay=false){
 const active=world;
 if(!active||!active.running&&!forReplay&&!trainingTray.active()&&sessionType!=='auto'||replaying||demoRunning||seriesOriginal)return;
 if(forReplay&&sessionType==='auto')return;
 if(forReplay){
  earlyReplay=active;
  updateReplayControls();
  $('labStatus').textContent='Досчитываю удар · затем Slow Mo.';
 }
 if(fastForward)return;
 fastForward=active;cancelAnimationFrame(raf);raf=0;clock.pause(false);
 soundPanel?.cancelApplause();hideDuplet();
 if(!forReplay)$('labStatus').textContent=(trainingTray.active()?'Серия 4×2':'Скоростной режим')+' · досчитываю удар…';
 function batch(){
  if(fastForward!==active||world!==active)return;
  // The live world keeps its exact fixed steps and event order. While the
  // table is frozen, only the remaining draw/audio frames are skipped.
  const start=performance.now();let count=0;
  while(active.running&&count++<1400&&performance.now()-start<13)step(active);
  if(active.running){raf=requestAnimationFrame(batch);return;}
  const replayWhenReady=earlyReplay===active;fastForward=earlyReplay=null;
  raf=0;wasRunning=false;dropFrames.clear();impactEffects=[];pocketEffects=[];chalk.clear();motionTrail.clear();soundCursor=active.events.length;
  finishShot(true,replayWhenReady);
 }
 raf=requestAnimationFrame(batch);
}
function quickAimContext(){
 return JSON.stringify([layout,$('labStriker').value,heading,$('labPower').value,vertical,side,goalPocket,config()]);
}
async function aimNextQuickShot(){
 const id=$('labStriker').value,force=Number($('labPower').value);
 if(!layout[id]||!(force>0)||available().length<2)return;
 const token=calcEpoch,context=quickAimContext(),current=()=>
  !world&&!strokeRun&&!spaceCharge&&!demoRunning&&!$('labPanel').hidden&&speedMode.checked&&token===calcEpoch&&context===quickAimContext();
 $('labStatus').textContent+=' Подбираю короткий прямой удар по чужому…';
 try{
  const result=await quickAimClient.request('quick-pot',[inputLayout(),id,force,vertical,side,config()]);
  if(result.cancelled||!current())return;
  const goal=result.value;
  if(!goal){$('labStatus').textContent='Скоростной режим · прямой чужой при текущих настройках не найден.';return;}
  heading=normalizeHeading(goal.angle);selects(id,goal.object);cut=aimGeometry()?.offset??goal.offset;
  goalPocket=goal.pocket;goalTarget=goal.object;goalKind='object';$('labPocketKind').value='object';
  $('labAngle').value=heading*180/Math.PI;$('labCut').value=cut;
  resetPrediction();acceptedPocketPlan=pocketPlanKey(force);draw();
  const explain='Угол резки '+Math.round(goal.cutAngle)+'°; до соударения '+formatTableDistance(goal.cueDistance)+', от чужого до лузы '+formatTableDistance(goal.pocketDistance)+'.';
  $('labStatus').textContent='Скоростной режим · '+label(goal.object)+' → '+pocketName[goal.pocket]+' · '+cutDescription(cut)+'. '+explain+' Удар подтверждён расчётом.';
 }catch(_){if(current())$('labStatus').textContent='Скоростной режим · не удалось подобрать прицел. Можно прицелиться вручную.';}
}
function finishShot(skipped=false,replayWhenReady=false){if(!world||world.running)return;guideRefreshWithResult=false;strikeUndo=null;mouseStroke.finish();if(replaying){endReplay(true);return;}rememberPotForVideo(world);clock.reset();clearRuler();const finished=world,activeDrill=sessionType==='training'&&!demoRunning&&mode!=='reference'&&!!trainingDrill.active(),activeTray=sessionType==='training'&&!demoRunning&&mode!=='reference'&&!!trainingTray.active(),striker=$('labStriker').value,
 noContact=finished.termination==='rest'&&russianNoContact(finished,lastShot),
 scored=noContact?[]:finished.potted,flukes=noContact?[]:flukePots(finished.events,lastShot).map(event=>label(event.ids[0]));if(lastShot&&!lastShot.execution?.handThrow&&!demoRunning&&mode!=='reference'){const hit=finished.events.find(e=>e.kind==='ball'&&e.ids.includes(striker)),target=hit?.ids.find(k=>k!==striker)??lastShot.target;trainingMarks=recordTrainingMarks(trainingMarks,lastShot.layout,striker,target);}const settled=Object.fromEntries(finished.balls.filter(b=>!b.potted).map(b=>[b.id,coords(b)]));
 if(sessionType==='training'&&!demoRunning&&mode!=='reference'&&!seriesOriginal&&!lastShot?.execution?.handThrow)trainingRailReview.update(finished,label);
 const manualRollThrough=mode==='exercise'&&source?.physicsDemo==='roll-through-v1';
 const previousExerciseStep=manualExerciseStep;
 if(manualRollThrough)manualExerciseStep=manualRollThroughProgress(manualExerciseStep,finished,lastShot);
 const drill=trainingDrill.view();
 const moscowResult=settleMoscow(finished,settled);
 const photoNext=fromTablePhoto()&&['training','game'].includes(sessionType);
 const eligiblePot=scored.length>0||photoNext&&sessionType==='training'&&finished.potted.length>0;
 const canCoach=eligiblePot&&Object.keys(settled).length>=2&&['training','game'].includes(sessionType)&&
  !moscowResult?.restored&&!manualRollThrough&&!activeTray&&!activeDrill&&!source&&!demoRunning&&!seriesOriginal&&
  mode!=='reference'&&!lastShot?.execution?.handThrow&&(photoNext&&sessionType==='training'||!finished.events.some(e=>e.kind==='cueContact'));
 coachAwaitingAim=canCoach&&(photoNext||!settled[striker]||!settled[lastShot?.target]);
 if(canCoach&&!coachPanel.hasDraft()&&!coachPanel.isTrying())coachPanel.hide();
 if(autoSuspended&&sessionType==='training'&&mode==='pyramid'&&!demoRunning&&!seriesOriginal&&!lastShot?.execution?.handThrow){
  autoSuspended.manualShots=(autoSuspended.manualShots??0)+1;
  if(autoSuspended.rules!=='moscow')autoSuspended.score=autoPyramidProgress(autoSuspended.score,scored);
 }
 applaudPot(finished,lastShot,noContact||!!moscowResult?.restored);
 const canRespot=!moscowResult&&!Object.keys(mixedBalls).length&&respotToggle.checked&&sessionType==='training'&&!source&&['free','pyramid'].includes(mode)&&
  !lastShot?.execution?.handThrow&&!demoRunning&&!seriesOriginal&&!activeDrill&&!activeTray&&
  !(drill.index>0&&drill.current)&&finished.termination==='rest';
 const respot=canRespot?planTrainingRespot({before:lastShot?.layout,still:settled,potted:finished.potted,
  striker:lastShot?.striker,keys,field,radius:ballRadius}):null;
 const leasedBall=respot&&readyLease?.members.get(finished.potted[0])===layout[finished.potted[0]];
 layout=carryReadyPair(settled);mixedBalls=normalizeMixedBalls(mixedBalls,layout);orientations=Object.fromEntries(finished.balls.filter(b=>!b.potted).map(b=>[b.id,b.q.slice()]));initial=JSON.parse(JSON.stringify(layout));lastResult=finished;world=null;dropFrames.clear();impactEffects=[];pocketEffects=[];lastBallTap=null;selected=chosenBall=null;markMode='';markSelected=-1;markStart=markDrag=null;goalPocket=goalTarget=null;pocketMode=fineOpen=false;resetPrediction();side=vertical=0;const nextStriker=layout[striker]?striker:layout.cue?'cue':available()[0],nextTarget=!canCoach&&layout[striker]&&!demoRunning?nextAimTarget(layout,striker,lastShot?.target,finished.events):null;if(activeDrill)trainingDrill.finish(lastShot?.striker,scored);
if(activeTray)trainingTray.finish(lastShot?.striker,scored);
const assignedPair=activeTray?trainingTray.active():activeDrill?trainingDrill.active():null;
if(manualRollThrough&&manualExerciseStep===1&&layout.two&&layout.cue){
 const plan=planRollThroughDemo(1,inputLayout(),config());
 selects('two','cue');goalPocket='TL';goalTarget='cue';goalKind='object';$('labPocketKind').value=goalKind;
 heading=normalizeHeading(plan?.angle??Math.atan2(layout.cue[1]-layout.two[1],layout.cue[0]-layout.two[0]));
 $('labAngle').value=heading*180/Math.PI;cut=0;
 if(plan){$('labPower').value=plan.power;[side,vertical]=[plan.side,plan.vertical];}
}
else if(pairAvailable(assignedPair,layout))applyTrainingAim(assignedPair);
else{selects(nextStriker,nextTarget??'');if(nextTarget&&layout[nextStriker]){const p=layout[nextStriker],q=layout[nextTarget];heading=normalizeHeading(Math.atan2(q[1]-p[1],q[0]-p[0]));$('labAngle').value=heading*180/Math.PI;cut=0;}}if(lastShot&&!demoRunning){lastShot.replayContact=firstReplayImpact(finished.events,lastShot.striker,finished.c.radius,0,Object.fromEntries(finished.balls.map(b=>[b.id,b.radius])));lastShot.favoriteResult=favoriteOutcome(finished.events,lastShot.striker,finished.termination);favorites.recordOutcome(lastShot.historyId,lastShot.replayContact,lastShot.favoriteResult);shotHistory=recordShot(shotHistory,{before:structuredClone(lastShot),after:workspaceSnapshot(),savedAt:Date.now()},lastShot.historyReplace);historyCursor=shotHistory.length;saveWorkspace(localStorage,SHOTS_KEY,shotHistory);}
 // The archived result and the replay still show the actual settled cloth.
 // The replacement is a new drill on the live table, not a collision event.
 if(respot){
  layout={...layout,[respot.id]:respot.spot};initial=structuredClone(layout);orientations[respot.id]=initialBallOrientation(respot.id);
  if(leasedBall&&readyLease)readyLease.members.set(respot.id,respot.spot);
  selects(respot.striker,respot.target);chosenBall=respot.target;
  const a=layout[respot.striker],b=layout[respot.target];
  heading=normalizeHeading(Math.atan2(b[1]-a[1],b[0]-a[0]));cut=0;
  $('labAngle').value=heading*180/Math.PI;$('labCut').value=0;
  if(!replayWhenReady)beginTrainingPlacement(respot);
 }
 shelf();if(pendingCueTransfer){const from=pendingCueTransfer;pendingCueTransfer=null;beginCueTransfer(from);}draw();$('labStatus').textContent=(noContact?russianNoContactStatus+' · ':'')+(flukes.length?'Дурачок: '+flukes.join(', ')+' · ':'')+(scored.length?'Забито: '+scored.map(label).join(', ')+' · ':'')+(lastShot?.manualStroke?'Сила замаха '+lastShot.power.toFixed(2)+' · ':'')+(lastShot?.execution?.handThrow?(lastShot.execution.handThrow.kind==='scatter'?'Рассыпка завершена':'Бросок завершён')+' · соударений: '+finished.contacts+', отскоков: '+finished.rails+'.':respot?(respot.self?'Биток выставлен. ':'Новый шар на столе. ')+'Следующий удар готов.':layout[striker]?'Следующий удар готов.':available().length?(noContact?'Биток в лузе. ':'Ударный шар забит. ')+'Выберите шар или верните биток с полки.':'Стол пуст. Добавьте шары с полки.');const hanging=hangingBalls(finished);
 if(moscowResult)$('labStatus').textContent=moscowResult.text;
 if(finished.tableCue&&!Number.isFinite(finished.tableCue.removedAt)){parkedTableCue={...finished,bridgeShot:lastShot,time:Math.max(finished.time,finished.tableCue.activeAt)};draw();}
 const cueFault=finished.events.findLast(e=>e.kind==='cueContact');
 if(cueFault){showCueFault(cueFault);$('labStatus').textContent='Штраф · шар задел оставленный кий. '+$('labStatus').textContent;}
 if(hanging.length)$('labStatus').textContent='Остался на губках: '+hanging.map(b=>label(b.id)).join(', ')+' · '+$('labStatus').textContent;
 if(sessionType==='training'&&!lastShot?.execution?.handThrow&&!demoRunning&&mode!=='reference'&&lastShot?.historyId){
  const before=Object.fromEntries(Object.entries(lastShot.layout).map(([k,[x,y]])=>[k,[(x-field.x)/S,(y-field.y)/S]]));
  const result=trainingRetryCut(finished,lastShot,before);
  if(result)retryCutState={result,historyId:lastShot.historyId,layout:lastShot.layout,ballSet,restored:false};
 }
 const feedback=sessionType!=='auto'&&!lastShot?.execution?.handThrow&&!demoRunning&&mode!=='reference'?
 [noContact?null:diagnoseMiss(finished,lastShot),scored.map(label),flukes,pickReplayPot(finished)]:null;
 livePot=null;placeRailReplay(liveReplay,null);
 if(feedback)showReview(...feedback);if(skipped)$('labStatus').textContent='Положение после остановки. '+$('labStatus').textContent;
 if(activeTray){
  const next=trainingTray.view();
  const caption=next.phase==='complete'?'Серия 4×2 завершена.':
   !trayPairAvailable(next.pair,layout)?'Следующая пара не готова. См. лоток.':
   'Серия 4×2 · пара '+(next.index+1)+' · удар '+(next.attempt+1)+' из '+next.total+'.';
  $('labStatus').textContent=caption+' '+$('labStatus').textContent;
 }else if(activeDrill)$('labStatus').textContent=trainingPairsUI.note()+' '+$('labStatus').textContent;
 if(manualRollThrough){
  if(manualExerciseStep===2&&manualExerciseStep>previousExerciseStep)$('labStatus').textContent='Упражнение завершено · забито 2 из 2 в верхнюю левую лузу.';
  else if(manualExerciseStep===1&&manualExerciseStep>previousExerciseStep)$('labStatus').textContent='Забито 1 из 2 · теперь ударьте белым шаром №2 по жёлтому в ту же лузу.';
 }
 if(coachPanel.isTrying())coachPanel.trialFinished();
 const shouldCoach=canCoach;
 if(shouldCoach&&coachAwaitingAim)$('labStatus').textContent='Забито: '+scored.map(label).join(', ')+' · Выберите вариант тренера или наведите кий вручную.';
 const shouldQuickAim=!shouldCoach&&!moscowRules()?.house&&!noContact&&!manualRollThrough&&sessionType!=='auto'&&!activeTray&&!activeDrill&&!parkedTableCue&&!finished.events.some(e=>e.kind==='cueContact')&&!lastShot?.execution?.handThrow&&speedMode.checked&&!demoRunning&&mode!=='reference'&&!seriesOriginal;
 if(replayWhenReady){
  const near=feedback?.[0]?.kind?feedback[0]:null;
  replayShot(null,false,near,near?null:feedback?.[3]);
  if(replayView){replayView.quickAimAfter=shouldQuickAim;replayView.coachAfter=shouldCoach;replayView.feedbackAfter=feedback;replayView.trainingRespot=respot;return;}
  if(respot)beginTrainingPlacement(respot);
 }
 if(shouldCoach)suggestNextCoach(null,photoNext);
 if(shouldQuickAim)void aimNextQuickShot();
 finishAutoPyramidShot(finished,moscowResult);
 if(demoRunning){
   if(source?.physicsDemo==='roll-through-v1'&&!rollThroughDemoScored(finished,demoIndex)){
    cancelDemo();$('labStatus').textContent='Демонстрация остановлена: на ударе '+(demoIndex+1)+' нужный шар не упал в верхнюю левую лузу.';draw();return;
   }
   demoIndex++;if(demoIndex<(source?.shots?.length??0)){demoTimer=setTimeout(()=>{if(demoRunning&&!$('labPanel').hidden)runDemoShot();},700);}else{demoRunning=false;$('labStatus').textContent=source?.physicsDemo==='roll-through-v1'?'Демонстрация завершена · забито 2 из 2 в верхнюю левую лузу.':'Демонстрация завершена · фактический результат рассчитан движком.';draw();}}}
function replayPocketDone(now){
 if(!replayView?.resolution||clock.paused||document.hidden)return false;
 const view=replayView,incident=view.resolution;
 if(!view.resolutionShown){
  if(world.time+.001<incident.time||!replayResolutionReached(incident,world.events))return false;
  if(world.running&&incident.kind==='jaw'&&world.time<incident.time+.105)return false;
  if(world.running&&incident.kind==='hang'&&incident.settled){
   const b=world.balls.find(b=>b.id===incident.id);
   if(!b||Math.hypot(b.x-incident.settled[0],b.y-incident.settled[1])>.002||
      Math.hypot(b.vx,b.vy)>.014)return false;
  }
  // Let the rendering path actually show the result before returning the
  // already recorded final position. This timer never affects a live shot.
  view.resolutionShown=true;
  view.resolutionSince=now;
  svg.dataset.replayResolution=incident.kind;
 }
 const drop=dropFrames.get(incident.id);
 if(incident.kind==='pocket'){
  if(drop&&now<drop.start+drop.duration)return false;
  if(view.dropFinishedAt===undefined){
   view.dropFinishedAt=now;
   svg.dataset.replayPotPhase='fallen';
  }
  return now-view.dropFinishedAt>=1000;
 }
 return now-view.resolutionSince>=1000;
}
function playPendingPotEffects(now){
 for(const drop of dropFrames.values()){
  const sound=drop.ironSound;
  if(sound&&now>=drop.start+drop.travel){
   drop.ironSound=null;impactSound('iron',sound.velocity,sound.x);
  }
  const captureSound=drop.captureSound;
  if(captureSound&&now>=drop.start+drop.travel+drop.hold){
   drop.captureSound=null;impactSound('pocket',captureSound.velocity,captureSound.x);
  }
  const reaction=drop.potReaction;
  if(reaction&&now>=drop.start+drop.duration){
   drop.potReaction=null;
   if(livePotEffects()){showPotPhrase(world,reaction.pot,reaction.kind);applaudCapture(world,lastShot,reaction.pot,!!world?.cueFoul);}
  }
 }
}
function tick(now,manual=0){raf=0;if(!world||fastForward)return;dropClock=now;if(replayView?.pre){tickReplaySetup(now,manual);return;}playPendingPotEffects(now);if(!world.running){if(replayPocketDone(now)){endReplay(true);return;}draw();if(replayView?.contactFrame?.until>now||replayView?.resolutionShown||[...dropFrames.values()].some(d=>now-d.start<d.duration)||impactEffects.length||pocketEffects.length||chalk.active()||motionTrail.active()||sandboxDrag)raf=requestAnimationFrame(tick);else finishShot();return;}const steps=clock.take(now,manual);for(let i=0;i<steps&&world.running;i++){
 if(i===steps-1)ballFrames.capture(world);
 const contactStart=replayView&&!replayView.contactFrame?world.events.length:-1;
 step(world);
 if(sandboxDrag)arrestSandboxBall(ballMap(world).get(sandboxDrag.id));
 if(contactStart>=0)captureReplayImpact(contactStart,now);
 if(i===steps-1)ballFrames.finish(world);
}const firstSoundTime=world.events[soundCursor]?.time??world.time;
for(;soundCursor<world.events.length;soundCursor++){
 const ev=world.events[soundCursor],sound=worldEventSound(ev);
 const sameBall=other=>other?.ids?.[0]===ev.ids?.[0]&&other?.pocket===ev.pocket&&other?.time===ev.time;
 const nextEvent=world.events[soundCursor+1],previousEvent=world.events[soundCursor-1];
 const pairedRear=ev.kind==='pocket-wall'&&ev.surface==='back'&&nextEvent?.kind==='pocket'&&nextEvent.iron&&sameBall(nextEvent);
 const pairedCapture=ev.kind==='pocket'&&ev.iron&&previousEvent?.kind==='pocket-wall'&&previousEvent.surface==='back'&&sameBall(previousEvent);
 if(!replaying&&ev.kind==='ball'&&lastShot?.striker&&ev.ids.includes(lastShot.striker)&&!vocabularyWorld.has(world)){
  vocabularyWorld.add(world);
  const eventKind=classifyAcademyContact(ev,lastShot.striker);
  if(eventKind)showVocabulary('stop',ev,eventKind==='tangent');
 }
 const delay=Math.min(.075,Math.max(0,(ev.time-firstSoundTime)/Math.max(.1,clock.rate)));
 let drop=null;
 if(ev.kind==='jaw'&&!replaying&&!demoRunning&&mode!=='reference'&&!lastShot?.execution?.handThrow&&
    !livePot&&[lastShot?.striker,lastShot?.target,lastShot?.goalTarget].includes(ev.ids?.[0])){
  livePot=ev;placeRailReplay(liveReplay,ev);
 }
 if(ev.kind==='pocket'){
  const shot=replayView?.snap??lastShot;
  const scratch=ev.ids?.[0]===shot?.striker&&russianNoContact(world,shot);
  const p=world.pockets.find(p=>p.id===ev.pocket);
  if(p&&!dropFrames.has(ev.ids[0])){
   drop=makePocketDrop(ev,p,coords,clock.rate,now,renderedBallRadius(ev.ids[0]),pocketVisualGeometry(p.id,world.c));
   if(!scratch&&livePotEffects()){
    const triplet=callouts.triplet&&tripletBank(world.events,ev,lastShot?.striker);
    const duplet=callouts.duplet&&dupletBank(world.events,ev,lastShot?.striker);
    const fluke=callouts.fluke&&unintendedPocketPot(ev,lastShot);
    const french=callouts.french&&frenchJawPot(world,ev,lastShot);
    drop.potReaction={pot:ev,kind:fluke?'fluke':french?'french':triplet?'triplet':duplet?'duplet':ev.iron||sound==='iron'?'iron':null};
   }
   dropFrames.set(ev.ids[0],drop);
  }
  if(replayView?.autoPocket&&!replayView.resolution&&p){
   replayView.resolution={kind:'pocket',pocket:p.id,id:ev.ids[0],time:ev.time,center:[p.x,p.y],points:[]};
  }
  if(!replaying&&!demoRunning&&mode!=='reference'&&!lastShot?.execution?.handThrow&&livePot?.kind!=='pocket'){
   livePot=ev;placeRailReplay(liveReplay,ev,!scratch);
  }
  const contact=drop?.wallContact??null;
  pocketEffects.push({pocket:ev.pocket,x:ev.x,y:ev.y,own:ev.ids[0]===lastShot?.striker,iron:!!ev.iron&&!scratch,start:now+(drop?.iron?drop.travel:0),contact});
 }
 const velocity=ev.impact??ev.speedBefore??ev.entrySpeed??.8;
 // Keep the iron note synchronized even when Slow Mo extends the approach.
 // Only pending drop frames own this sound; stopping a shot removes them.
 if(pairedCapture&&drop){
  drop.ironSound={velocity:previousEvent.impact??previousEvent.speedBefore??velocity,x:ev.x};
  drop.captureSound={velocity,x:ev.x};
 }else if(!pairedRear&&sound==='iron'&&drop?.travel>0)drop.ironSound={velocity,x:ev.x};
 else if(!pairedRear&&['ball','rack','rail','jaw','pocket','iron','wood','woodTip'].includes(sound))impactSound(sound,velocity,ev.x,delay);
 if(ev.kind==='cueContact')showCueFault(ev);
 if(ev.kind==='cueContact'&&!world.cueFoul){
  world.cueFoul=true;
  $('labStatus').textContent='Штраф · '+label(ev.ids[0])+(ev.part==='tip'?' задел наклейку оставленного кия.':' задел оставленный кий.');
 }
 if((ev.kind==='rail'||ev.kind==='jaw')&&ev.impact>.18)impactEffects.push({...ev,start:now});
}
if(world.time-traceAt>=.04){traceAt=world.time;for(const b of world.balls){if(b.potted)continue;(trace[b.id]??=[]).push(coords(b));}}if(replayPocketDone(now)){endReplay(true);return;}const fast=!manual&&world.running&&now-lastHudAt<160;if(!fast)lastHudAt=now;const smoothTablet=touchTabletLandscape.matches&&!manual&&world.running&&!replaying;
draw(fast||smoothTablet);
if(smoothTablet&&!fast)paintLiveTabletShotHUD(world);
if(world.running){raf=clock.paused?0:requestAnimationFrame(tick);}else{clock.pause(false);raf=requestAnimationFrame(tick);wasRunning=false;$('labStatus').textContent='Расчёт завершён · '+world.time.toFixed(1)+' с · '+(world.termination==='time-limit'?'достигнут предел времени':russianNoContact(world,replayView?.snap??lastShot)?russianNoContactStatus:world.potted.length?'Забито: '+world.potted.map(label).join(', '):'без забитых шаров');}}
function inputLayout(){return Object.entries(layout).map(([id,p])=>physicalEntry(id,p));}
$('labPredict').onclick=async()=>{if(strokeRun||world?.running||spaceCharge)return;const token=++calcEpoch;try{dropFrames.clear();world=null;trace={};$('labStatus').textContent='Расчёт прогноза…';const response=await calculations.request('predict',[inputLayout(),$('labStriker').value,angle(),Number($('labPower').value),vertical,side,config()]);if(response.cancelled||token!==calcEpoch||world?.running||$('labPanel').hidden)return;prediction=response.value;predicted=Object.fromEntries(Object.entries(prediction.paths).map(([k,p])=>[k,p.map(([x,y])=>coords({x,y}))]));$('labStatus').textContent='Прогноз: '+prediction.speed.toFixed(2)+' м/с · '+prediction.world.time.toFixed(1)+' с · '+(prediction.world.termination==='time-limit'?'достигнут предел времени':prediction.world.potted.length?'Забито: '+prediction.world.potted.map(label).join(', '):'без забитых шаров');draw();}catch(e){if(token===calcEpoch)$('labStatus').textContent=e.message;}};
async function executeStrike(held=0,repeatExact=false,previousExecution=null,manualStroke=null,options={}){if(coachAwaitingAim&&!repeatExact&&!manualStroke&&!options.autoplay&&!options.favorite){$('labStatus').textContent='Выберите вариант тренера или наведите кий вручную.';return;}cancelDemoPause();if(sessionType==='auto'&&!options.autoplay||ballMarquee||!world&&trainingTrayMissingPair())return;clearBallMarquee();if(previousExecution?.handThrow){if(sessionType==='sandbox')startSandboxThrow($('labStriker').value,previousExecution.handThrow);else $('labStatus').textContent='Для нового броска включите песочницу. S — посмотреть повтор.';return;}if(sessionType==='sandbox'||sessionType==='auto'&&!options.autoplay||sandboxDrag)return;if(parkedTableCue&&tableCueActive(parkedTableCue)){$('labStatus').textContent='Сначала поднимите кий со стола.';return;}cancelBallTaps();releaseCueAimLock();stopCueMove();stopPowerHold();if(seriesOriginal)return;if(!manualStroke&&!held)mouseStroke.cancel(false);stopAimHold();if(strokeRun||world?.running||spaceCharge)return;clearTrainingPlacement();clearCueTransfer();cancelCalculation();let token=calcEpoch,attempt=null;try{if(world&&!world.running)finishShot();token=calcEpoch;const ms=moscowRules();
 if(ms){const c=config(),balls=inputLayout(),cue=balls.find(b=>b.id==='cue');
  if(!cue||ms.house&&!validMoscowPlacement(cue.x,cue.y,balls,c,ms.house)){$('labStatus').textContent='Выставьте цветной биток в '+(ms.house==='right'?'правом временном':'левом')+' доме.';return;}
  if($('labStriker').value!=='cue')selects('cue',$('labTarget').value);
 }
 const force=limitStrokePower(manualStroke?.power??options.presetPower??(repeatExact&&previousExecution?previousExecution.power:Number($('labPower').value)),previousExecution?.angle??heading,previousExecution?.side??side);if(force<=0){$('labStatus').textContent='Сила 0: удара нет.';return;}hideReview(true);hideCueFault();hideDuplet();hideVocabulary();attempt={...workspaceSnapshot(),...(ms?{moscow:{house:ms.house,score:ms.score}}:{}),pocketVariant:snapshotPocketVariant(),power:force,held,pocketMode,fineOpen,restEnabled,cancelled:true,confirmedAim:aimResultKey&&aimResult?{key:aimResultKey,context:aimResultContext,report:aimResult}:null,historyReplace:replaceShotIndex??(historyCursor<shotHistory.length?historyCursor:null)};strikeUndo=attempt;cancelAnimationFrame(raf);dropFrames.clear();impactEffects=[];pocketEffects=[];lastBallTap=null;soundCursor=0;unlockAudio();
 // A pocket call is intent and feedback, not permission to strike. The
 // accepted preview is usable only for exactly the current setup; a stale
 // or absent preview must never delay release or steer the player's cue.
 const calledPocket=!!(goalPocket&&goalTarget&&layout[goalTarget]);
 const verified=!manualStroke&&!repeatExact&&calledPocket&&acceptedPocketPlan===pocketPlanKey(force);
 const railPreset=!verified&&isCurrentRailPracticeGoal();
 const pocketStatus=railPreset?'Изменена сила или настройка · попадание не гарантировано · ':
  calledPocket?(verified?'Попадание подтверждено прогнозом · ':'При этой силе попадание не подтверждено · '):'';
 const plannedPreview=curvedAim()?getExitReport(null):null;
 const plannedGeometry=fineContactPreview?displayAimGeometry():(plannedPreview&&!plannedPreview.previewStale?actualGeometry(plannedPreview):null)??aimGeometry();
 attempt.expectedCut=plannedGeometry?.offset;attempt.expectedTarget=plannedGeometry?.id;
 const trainingBreak=!!previousExecution?.trainingBreak||(!previousExecution&&!manualStroke&&force>=3.5&&inLowerRightBreak());
 const preparedBreak=!!(options.matchBreak||previousExecution?.matchBreak||trainingBreak);
 const bridgePauseMs=!manualStroke&&!options.release&&!preparedBreak&&calledPocket&&goalKind==='self'?IN_OFF_BRIDGE_PAUSE_MS:0;
 if((!manualStroke&&!await animateStroke(force,held,!!options.release,preparedBreak,bridgePauseMs))||token!==calcEpoch||$('labPanel').hidden)return;clearRuler();lastShot={...workspaceSnapshot(),...(attempt.moscow?{moscow:attempt.moscow}:{}),pocketVariant:attempt.pocketVariant,power:force,held,pocketMode,fineOpen,restEnabled,expectedCut:attempt.expectedCut,expectedTarget:attempt.expectedTarget,
 stopShot:isStopShotPosition(inputLayout(),config()),presentation:{bridgeMM:mouseStroke.manualBridgeMM(),bridgePauseMs,closedBridge,railBridgeKind:activeRailBridge?.kind??null,gapMM:mouseStroke.setupGap()*1000,cueFinish,cueSkin}};const realistic=!options.matchBreak&&$('labReality').value==='realistic'&&!demoRunning&&mode!=='reference',execution=previousExecution?{...previousExecution,tableCue:options.favorite?previousExecution.tableCue:undefined}:sampleExecution(heading,force,vertical,side,config(),Math.floor(Math.random()*4294967296),realistic,manualStroke?{...riskFactors(),execution:false}:riskFactors());execution.power=limitStrokePower(execution.power,execution.angle,execution.side);if(options.matchBreak){execution.recordedSpeed=MATCH_BREAK.launchSpeed;execution.matchBreak=true;}if(trainingBreak)execution.trainingBreak=true;lastShot.execution=execution;lastShot.rackAudio=mode==='pyramid'||!!execution.matchBreak||!!execution.trainingBreak;lastShot.historyId=(globalThis.crypto?.randomUUID?.()??Date.now()+'-'+Math.random());lastShot.historyReplace=replaceShotIndex??(historyCursor<shotHistory.length?historyCursor:null);replaceShotIndex=null;lastShot.manualStroke=manualStroke?{speed:manualStroke.speed,scalePower:manualStroke.scalePower}:null;lastShot.reality=execution.matchBreak?'exact':$('labReality').value;if(lastShot.reality==='realistic'&&!demoRunning&&mode!=='reference'){const call=manualStroke?.call??(goalPocket&&goalTarget?{ball:goalKind==='self'?lastShot.striker:goalTarget,pocket:goalPocket}:null);const preview=!call&&Number($('labPower').value)===force?(plannedPreview??getExitReport(aimGeometry())):null;const g=plannedGeometry;
 const p0=g&&layout[g.id],from=p0?.map((v,i)=>(v-(i?field.y:field.x))/S);
 const direction=p0?[(p0[0]-g.ghost[0])/(2*ballRadius),(p0[1]-g.ghost[1])/(2*ballRadius)]:null;
 const end=from?objectGuideEnd(from,direction,livePocketParams()):null;
 const nominal=preview&&!preview.previewStale&&Array.isArray(preview.pocketPredictions)?preview.pocketPredictions:[];
 lastShot.intent=call??(nominal.length?{nominal}:null);
 // A geometric guide can indicate where the shot was aimed even without a current simulation.
 // Keep it separate from a true nominal pot so fluke detection is not broadened.
 const aimed=suggestedReviewPocket(from,direction,end,pocketDefs);
 if(!lastShot.intent&&aimed)lastShot.reviewIntent={ball:g.id,pocket:aimed};}if(options.favorite){lastShot.intent=options.favorite.intent??null;lastShot.reviewIntent=options.favorite.reviewIntent??null;lastShot.params=structuredClone(options.favorite.params??lastShot.params);}
 if(!lastShot.intent&&!lastShot.reviewIntent&&lastShot.reality==='exact'&&!options.favorite&&!preparedBreak&&plannedGeometry){
  const {id,ghost}=plannedGeometry,a=layout[id],from=a?.map((q,i)=>(q-(i?field.y:field.x))/S);
  const direction=a&&[(a[0]-ghost[0])/S,(a[1]-ghost[1])/S];
  const end=from&&objectGuideEnd(from,direction,livePocketParams());
  if(end?.kind==='pocket'&&end.id)lastShot.crowdAim={ball:id,pocket:end.id};
 }
 if(sessionType==='training'&&!options.favorite&&!options.matchBreak&&!demoRunning&&mode!=='reference'){
  const g=plannedGeometry,a=g&&layout[g.id],from=a?.map((q,i)=>(q-(i?field.y:field.x))/S);
  const d=a&&[(a[0]-g.ghost[0])/S,(a[1]-g.ghost[1])/S];
  const aimed=from?suggestedReviewPocket(from,d,objectGuideEnd(from,d,livePocketParams()),pocketDefs):null;
  lastShot.retryGoal=trainingRetryGoal({...lastShot,reviewIntent:lastShot.reviewIntent??(aimed?{ball:g.id,pocket:aimed}:null)});
  const prior=retryCutState?.restored?retryCutState.result:null;
  if(!lastShot.retryGoal&&prior&&prior.striker===lastShot.striker&&prior.partner===g?.id)
   lastShot.retryGoal={id:prior.id,pocket:prior.pocket,striker:prior.striker,partner:prior.partner};
 }
 clearRetryCut();
 lastResult=null;resetPrediction();token=calcEpoch;world=makeWorld(inputLayout(),{...config(),...options.favorite?.params,...execution.params,ballSet,radius:ballSpec.radius,diameter:ballSpec.diameter,mass:ballSpec.mass,inertia:ballSpec.inertia,recordTrails:true,recordSpeed:true});for(const b of world.balls)b.q=orientations[b.id]?.slice()??initialBallOrientation(b.id);clock.reset();if(options.favorite||options.autoplay||!analysis.enabled())clock.setRate(1);if(options.autoplay)clock.pause(false);const speed=strikeExecution(world,$('labStriker').value,execution);if(speed>0&&!options.autoplay){coachPanel.hideNumbers();if(!coachPanel.hasDraft()&&!coachPanel.isTrying())coachPanel.hide();}if(speed>0&&!demoRunning&&mode!=='reference')previousShotForce=force;if(quietTable)dismissQuietDrawers();strikeUndo=null;mouseStroke.startFlight(manualStroke?Math.min(manualStroke.speed,speedForPower(force,1,config())):speed,speed,execution.power,!execution.matchBreak);const struck=world.balls.find(b=>b.id===$('labStriker').value);if(options.favorite){if(execution.tableCue)setTableCue(world,execution.tableCue);}else if(struck&&!options.autoplay)installLiveTableCue(world,execution,lastShot,struck,manualStroke?.speed??speed,manualStroke);const [cx,cy]=coords(struck),a=angle(),tip=accessibleTip(struck,a,side,vertical,config());chalk.strike(...cuePose([cx,cy],a,(struck.radius??ballSpec.radius)*S,tip.side),a,speed,performance.now());if(!demoRunning&&mode!=='reference'&&!repeatExact)leaveClothMark([cx,cy],execution.angle,speed);impactSound('cue',speed,struck.x);trace=Object.fromEntries(Object.entries(layout).map(([k,p])=>[k,[p]]));traceAt=0;last=null;acc=0;wasRunning=true;$('labStatus').textContent=(manualStroke?(manualStroke.speed<.25?'Случайное касание':'Удар мышью')+' · сила замаха '+force.toFixed(2)+(Math.abs((manualStroke.scalePower??force)-force)>.015?' вместо '+manualStroke.scalePower.toFixed(2)+' на шкале':'')+' · ':options.release?'Отпускание кия · сила по шкале '+force.toLocaleString('ru-RU')+' · ':options.favorite?'Избранный удар · ':repeatExact?'Повтор последнего удара · ':(realistic?'Реалистичный режим · ':'')+pocketStatus)+'Начальная скорость '+speed.toFixed(2)+' м/с '+(execution.matchBreak?'(оценка по видео)':'(условная калибровка)');draw();raf=requestAnimationFrame(tick);}catch(e){if(token===calcEpoch)$('labStatus').textContent=e.message;}finally{if(!world&&strikeUndo===attempt){strikeUndo=null;draw();}if(options.release&&!world)mouseStroke.cancel(false);}}
function endReplay(completed=false){if(!replaying)return;if(completed&&hdFinishFrame())return;const coached=replayView?.coachScenario,reviewed=lensReview,quickAimAfter=replayView?.quickAimAfter,coachAfter=replayView?.coachAfter,feedbackAfter=replayView?.feedbackAfter,trainingRespot=replayView?.trainingRespot;lensReview=null;selectReplayFocus(null);hideReplayLenses();motionTrail.clear();cancelAnimationFrame(raf);raf=0;world=null;replaying=false;mouseStroke.finish();clearReplayView();clock.reset();clock.setRate(replayRateBefore);trace=replayTrace??{};replayTrace=null;dropFrames.clear();impactEffects=[];pocketEffects=[];chalk.clear();soundCursor=0;if(trainingRespot&&respotToggle.checked)beginTrainingPlacement(trainingRespot);draw();$('labStatus').textContent=replayStatus;if(feedbackAfter)showReview(...feedbackAfter);else if(reviewed)showReview(reviewed);if(coached)finishCoachScenario(coached,completed);if(coachAfter)suggestNextCoach(null,fromTablePhoto());else if(quickAimAfter&&speedMode.checked)void aimNextQuickShot();if(!completed)seriesQueue=[];if(seriesQueue.length){seriesTimer=setTimeout(()=>{seriesTimer=0;replayShot(seriesQueue.shift(),true);},500);return;}if(seriesOriginal){lastShot=seriesOriginal.lastShot;lastResult=seriesOriginal.lastResult;seriesOriginal=null;draw();$('labStatus').textContent=completed?'Повтор серии завершён.':'Повтор серии остановлен.';}}
function paintReplayCue(){
 const view=replayView,pose=mouseStroke.pose(world?.time??0),pre=view.pre;
 if(view.execution?.handThrow){get('stick').style.display='none';paintCueHands(null,0,world.c.radius*S,0,0,false);replayAim.style.display='none';return;}
 if(pose?.following)view.cueHoldTravel=pose.follow??0;
 // Keep the cue at the end of its follow-through; don't move it with,
 // or hide it behind, the rolling balls. Hide only after a captured ball sinks.
 const visible=!!pre||view.dropFinishedAt===undefined;
 get('stick').style.display=visible?'':'none';
 paintCueHands(view.start,pre?view.sightAngle:view.execution.angle,renderedBallRadius(view.snap.striker)*S,(pre?view.beforeTip:view.tip).side,pre?pre.gap*scale:0,
  visible,!view.restEnabled,pre?0:(view.cueHoldTravel??0)*S,pre?0:pose?.flex);
 // Show the stationary guidance only in the setup, not over shot playback.
 replayAim.style.display=pre&&view.guide&&$('labGuides').checked?'':'none';
 if(view.restEnabled||pre)drawManualRest(view.start,view.sightAngle,visible,view.restEnabled);
}
function clearReplayView(){
 closedReplayPanes.clear();restoreReplayPanes.hidden=true;
 stopReplayArrowHold();
 if(!replayView)return;
 replayTimelineClient.cancel();cancelAnimationFrame(seekFrame);seekFrame=0;requestedSeek=null;
 replayView=null;
 delete svg.dataset.replayPhase;
 delete svg.dataset.replayResolution;
 delete svg.dataset.replayPotPhase;
 replayAim.style.display='none';
 autoRest.style.display='none';
 showBridgeStyle();
 cueHands.setRailBridge(null);mouseStroke.setRailBridge(null);
 mouseStroke.setReplayBridge(null);
 cueHands.setBridgeMM(mouseStroke.bridgeMM());
 applyCueSkin();
}
function tickReplaySetup(now,manual){
 const view=replayView,pre=view.pre;
 if(pre.advance(now,manual)){
  const a=view.execution;
  const speed=strikeExecution(world,view.snap.striker,a);
  view.pre=null;
  svg.dataset.replayPhase='flight';
  mouseStroke.startFlight(view.snap.manualStroke?.speed??speed,speed,a.power,!a.matchBreak);
  impactSound('cue',speed,(view.start[0]-field.x)/S);
  $('labStatus').textContent=view.message;
  // Start the physics clock at contact, without spending the wall-clock lead-in.
  const paused=clock.paused;
  clock.reset();if(paused)clock.pause(true);
  draw();
 }else{
  mouseStroke.setAutoTravel(pre.gap/1000);
  paintReplayCue();
  if(!sideReplayLens.box.hidden){sideReplayLens.paint(world,view);paintCueEyeLens(world,view);}
 }
 raf=clock.paused?0:requestAnimationFrame(tick);
}
function replayShot(override=null,series=false,withReview=null,scored=null,favorite=false){
 if(replaying){endReplay();return;}
 clearTrainingPlacement();
 const snap=override??lastShot;
 if(strokeRun||spaceCharge||demoRunning||!snap||snap.cancelled||!snap.layout[snap.striker])return;
 if(world){if(!override&&!series)fastSkipShot(true);return;}
 const knownEvents=!series&&snap===lastShot?lastResult?.events:null;
 clearCueTransfer();mouseStroke.cancel(false);cancelCalculation();hideReview(false);hideCueFault();hideDuplet();hideVocabulary();soundPanel?.cancelApplause();lensReview=withReview;lensDismissed=series;
 if(series)lastShot=snap;
 replayStatus=$('labStatus').textContent;replayTrace=trace;replayRateBefore=clock.rate;
 dropFrames.clear();impactEffects=[];pocketEffects=[];soundCursor=0;
 const ballMeta=normalizeMixedBalls(snap.mixedBalls,snap.layout);
 const balls=Object.entries(snap.layout).map(([id,p])=>physicalEntry(id,p,ballMeta));
 const replayParams={...equipmentPhysics({ballSet:snapshotBallSet(snap)}),...pocketProfileParams(snap.params?.pocketProfile),...snap.params,...snap.execution?.params,jawRound:snap.params?.jawRound??0,recordTrails:true,recordSpeed:true};
 const execution=snap.execution??{angle:snap.heading,power:snap.power,vertical:snap.vertical,side:snap.side};
 const stationary=()=>{
  const w=makeWorld(balls,replayParams);
  for(const b of w.balls)b.q=snap.orientations?.[b.id]?.slice()??initialBallOrientation(b.id);
  if(execution.tableCue)setTableCue(w,execution.tableCue);
  return w;
 };
 world=stationary();
 const radii=Object.fromEntries(world.balls.map(b=>[b.id,b.radius]));
 if(execution.handThrow){
  const h=execution.handThrow;launchSandboxAction(world,snap.striker,h);
  if(!world.running){world=null;return;}
  const rate=series?1:Number($('labReplayRate').value)||.5;
  replayView={snap,ballMeta,radii,pre:null,leadMs:0,makeWorld:stationary,resolution:null,autoPocket:!series,start:snap.layout[snap.striker],execution,knownEvents,cueFinish:snap.presentation?.cueFinish??'current',confirmedContact:snap.replayContact};
  replaying=true;svg.dataset.replayPhase='flight';
  trace=Object.fromEntries(Object.entries(snap.layout).map(([k,p])=>[k,[p]]));traceAt=0;
  clock.reset();clock.setRate(rate);startReplayTimeline(replayView,balls,replayParams,withReview,scored);draw();
  $('labStatus').textContent='Slow Mo · бросок рукой';
  raf=requestAnimationFrame(tick);return;
 }
 const ball=world.balls.find(x=>x.id===snap.striker),start=snap.layout[snap.striker];
 const rate=series?1:Number($('labReplayRate').value)||.5;
 const presentation=snap.presentation??{},bridgeMM=presentation.bridgeMM??mouseStroke.manualBridgeMM();
 const bridge=strokeGeometry(snap.power,bridgeMM).bridgeMM;
 const speed=execution.recordedSpeed??speedForPower(execution.power,world.c.speedScale,{...world.c,mass:ball.mass,ballSet:ball.ballSet,perBallImpulseReference:ball.radius!==world.c.radius||ball.mass!==world.c.mass});
 const sightAngle=snap.heading;
 const beforeTip=accessibleTip(ball,sightAngle,snap.side,snap.vertical,snap.params??world.c);
 const railBridge=snap.restEnabled?null:bridgeAtRail(start,sightAngle,beforeTip.side,world.c,bridge,presentation.railBridgeKind)??(presentation.railBridgeKind==='upper'?replayUpperBridge(ball,sightAngle,beforeTip.side,bridge,balls,world.c):null);
 const makePre=()=>createReplayPreshot({power:snap.power,speed,bridgeMM,maxTravel:railBridge?.maxBackswing==null?Infinity:railBridge.maxBackswing*1000,series,rate,gap:presentation.gapMM,bridgePauseMs:presentation.bridgePauseMs??0,matchBreak:execution.matchBreak===true||execution.trainingBreak===true});
 const pre=makePre();
 const tip=accessibleTip(ball,execution.angle,execution.side,execution.vertical,world.c);
 const match=firstAimContact(snap.layout,snap.striker,sightAngle,world.c.radius*S,Object.fromEntries(Object.entries(radii).map(([id,r])=>[id,r*S])));
 const edge=objectGuideEnd([ball.x,ball.y],[Math.cos(sightAngle),Math.sin(sightAngle)],{...world.c,radius:ball.radius}).point;
 const guide=match?.ghost??coords({x:edge[0],y:edge[1]});
 const captured=scored&&lastResult?.events?.includes(scored)?lastResult.pockets?.find(p=>p.id===scored.pocket):null;
 const selectedResolution=captured?{kind:'pocket',pocket:scored.pocket,id:scored.ids[0],time:scored.time,center:[captured.x,captured.y],points:[]}:null;
 const reviewShot=withReview?.kind?{...snap,intent:{ball:withReview.id,pocket:withReview.pocket},goalPocket:null}:snap;
 const resolution=series||snap!==lastShot?null:selectedResolution??replayPocketResolution(lastResult,reviewShot,withReview??review);
 replayView={snap,ballMeta,radii,start,sightAngle,execution,pre,makePre,makeWorld:stationary,leadMs:pre.duration,launchSpeed:speed,resolution,autoPocket:!series,restEnabled:!!snap.restEnabled,guide,tip,knownEvents,confirmedContact:snap.replayContact,
  cueFinish:presentation.cueFinish??'current',beforeTip,sideCueOrigin:{x:ball.x,y:ball.y,radius:ball.radius},
  railBridge,
  message:series?'Повтор серии · осталось '+seriesQueue.length:favorite?'Slow Mo · избранный удар':'Slow Mo · повтор последнего удара'};
 // The zero-velocity world supplies the recorded balls while locking live play.
 // No call to step() or strike() is made until the cue reaches contact.
 world.running=true;replaying=true;svg.dataset.replayPhase='setup';
 if(guide)for(const [key,value] of Object.entries({x1:start[0],y1:start[1],x2:guide[0],y2:guide[1]}))replayAim.setAttribute(key,value);
 if(Object.hasOwn(CUE_SKINS,presentation.cueSkin)){
  const markup=cueSkinMarkup(presentation.cueSkin);
  get('cueWood').innerHTML=markup;
  get('cueWood').setAttribute('transform','scale('+(world.c.cueLength*1000/CUE_DEFAULT.lengthMm||1)+' 1)');
  $('labMouseStroke').querySelector('[data-cue-motion]').innerHTML='<g transform="rotate(-90) scale(.36)">'+markup+'</g>';
 }
 if(typeof presentation.closedBridge==='boolean'){
  cueHands.setClosed(presentation.closedBridge);mouseStroke.setClosed(presentation.closedBridge);
 }
 mouseStroke.setReplayBridge(bridge);
 cueHands.setBridgeMM(bridge);
 if(match)renderStrokeTargetDistance(start,snap.layout[match.id],match.id,replayView);
 else mouseStroke.setTargetDistance(null,null);
 mouseStroke.setAutoTravel(pre.gap/1000);
 trace=Object.fromEntries(Object.entries(snap.layout).map(([k,p])=>[k,[p]]));
 traceAt=0;clock.reset();clock.setRate(rate);startReplayTimeline(replayView,balls,replayParams,withReview,scored);
 $('labStatus').textContent=series?replayView.message:favorite?'Slow Mo · избранный удар · исходная расстановка':'Slow Mo · исходная расстановка';
 draw();raf=requestAnimationFrame(tick);
}
var videoShotLastPot,videoExportRun,videoExportElements;
function rememberPotForVideo(finished){
 if(!lastShot||!finished||russianNoContact(finished,lastShot)||!pickReplayPot(finished))return;
 const pot=pickReplayPot(finished);
 const shot=structuredClone(lastShot);
 const prefs={entrySpeed:pot.entrySpeed,appearance:{}};
 const root=document.documentElement.dataset;
 for(const [key,val] of [['pantheon-theme-v1',root.theme],['onbill-interface-palette-v1',root.themePalette],['pantheon-lamp-v1',root.lamp],['onbill-lamp-style-v1',root.lampStyle],['onbill-lamp-tint-v1',root.lampTint]]){
  if(typeof val==='string'&&/^[#a-zA-Z0-9_-]{1,32}$/.test(val))prefs.appearance[key]=val;
 }
 for(const key of ['onbill-table-model','pantheon-rail-theme-v1','onbill-match-tv-felt','onbill-legend-corona-felt']){
  try{const val=localStorage.getItem(key);if(val&&/^[#a-zA-Z0-9_-]{1,32}$/.test(val))prefs.appearance[key]=val;}catch{}
 }
 videoShotLastPot={shot,prefs};
}
function syncLastPotExport(){
 if(!videoExportElements)return;
 const {pane,menu,button}=videoExportElements;
 pane.hidden=!!window.__onbillOfflineRenderer||!videoShotLastPot;
 if(pane.hidden){menu.hidden=true;button.setAttribute('aria-expanded','false');}
}
if(!window.__onbillOfflineRenderer){
 const pane=document.createElement('section');
 pane.id='labExportVideoPanel';pane.hidden=true;
 pane.innerHTML='<button id="labExportVideo" type="button" aria-expanded="false" aria-controls="labExportChoices">Выгрузить видео</button><div id="labExportChoices" hidden><button type="button" data-video="table">Только удар</button> <button type="button" data-video="replay">Удар + 4 камеры Slow Mo</button></div><small role="status" id="labExportStatus"></small>';
 $('labStatus').insertAdjacentElement('afterend',pane);
 const button=$('labExportVideo'),menu=$('labExportChoices'),status=$('labExportStatus');
 videoExportElements={pane,menu,button};
 const close=()=>{menu.hidden=true;button.setAttribute('aria-expanded','false');};
 button.onclick=()=>{if(videoExportRun)return;menu.hidden=!menu.hidden;button.setAttribute('aria-expanded',String(!menu.hidden));if(!menu.hidden)menu.querySelector('button').focus();};
 pane.addEventListener('keydown',e=>{if(e.key==='Escape'&&!menu.hidden){e.preventDefault();e.stopPropagation();close();button.focus();}});
 for(const option of menu.querySelectorAll('button'))option.onclick=async()=>{
  if(videoExportRun||!videoShotLastPot)return;
  const mode=option.dataset.video,{shot,prefs}=videoShotLastPot;
  const name='OnBill-'+(mode==='replay'?'удар-и-Slow-Mo':'удар')+'-1080p60.mp4';
  let file=null;
  videoExportRun=true;button.disabled=true;close();
  try{
   if(typeof window.showSaveFilePicker==='function'){
    try{file=await window.showSaveFilePicker({suggestedName:name,types:[{description:'Видео MP4',accept:{'video/mp4':['.mp4']}}]});}
    catch(e){if(e?.name==='AbortError')return;if(!['SecurityError','NotSupportedError','TypeError'].includes(e?.name))throw e;}
   }
   status.textContent=' Подготавливаю видео…';
   const {makeShotVideo,saveShotDownload}=await import('./shot-export-web.js?v=1');
   const blob=await makeShotVideo(shot,prefs,mode,msg=>{status.textContent=' '+msg;});
   if(file){const writer=await file.createWritable();try{await writer.write(blob);await writer.close();}catch(e){try{await writer.abort();}catch{}throw e;}}
   else saveShotDownload(blob,name);
   status.textContent=' MP4 готов.';
  }catch(e){status.textContent=' '+(e?.message||'Не удалось скачать видео.');}
  finally{button.disabled=false;videoExportRun=false;}
 };
}
syncLastPotExport();

var hdRenderMode,hdRenderStage,hdRenderRequested,hdRenderPot,hdRenderMeasuredSpeed,hdNormalParent,hdPaneStats;
function hdPaintMetrics(){
 if(hdRenderStage!=='slow'||!hdPaneStats||!world||!replayView)return;
 const number=(v,d=2)=>Number.isFinite(v)?v.toLocaleString('ru-RU',{maximumFractionDigits:d}):null;
 const speed=motion=>motion&&Number.isFinite(motion.vx)&&Number.isFinite(motion.vy)?Math.hypot(motion.vx,motion.vy):null;
 const shot=replayView.snap,hit=firstShotContact(lastResult,shot.striker),target=hit?.target??shot.target;
 const ball=world.balls.find(b=>b.id===(hdRenderPot?.ids?.[0]??target)&&!b.potted);
 const contact=hit?.event?.before?.[shot.striker];
 const impact=speed(contact);
 const entry=hdRenderMeasuredSpeed??hdRenderPot?.entrySpeed,angle=hdRenderPot?.entryAngle;
 const side=Number(replayView.execution?.side??shot.side),vert=Number(replayView.execution?.vertical??shot.vertical);
 const cueRadius=world.balls.find(b=>b.id===shot.striker)?.radius??world.c.radius;
 const lastMotion=ball??hdRenderPot?.before?.[hdRenderPot?.ids?.[0]];
 const spin=Number.isFinite(lastMotion?.wz)?(lastMotion.wz*60/(2*Math.PI)):null;
 const v=speed(lastMotion);
 const metrics=[
  [Number.isFinite(hit?.cut)?'Наложение: '+Math.round(100*(1-Math.abs(hit.cut)))+'%':null,Number.isFinite(impact)?'Биток при касании: '+number(impact)+' м/с':null],
  [hdRenderPot?.pocket?'Луза №'+POCKET_NUMBERS[hdRenderPot.pocket]:null,Number.isFinite(entry)?'Вход: '+number(entry)+' м/с':null,Number.isFinite(angle)?'Угол: '+number(Math.abs(angle),1)+'°':null],
  [Number.isFinite(v)?(ball?'Скорость: ':'Перед падением: ')+number(v)+' м/с':null,Number.isFinite(spin)?'Боковое: '+number(Math.abs(spin)<.5?0:spin,0)+' об/мин':null],
  [Number.isFinite(shot.power)?'Сила '+number(shot.power):null,Number.isFinite(side)&&Number.isFinite(vert)?'Точка, мм: X '+number(side*cueRadius*1000,1)+' / Y '+number(vert*cueRadius*1000,1):null]
 ];
 for(let i=0;i<metrics.length;i++){
  const line=metrics[i].filter(Boolean).join('   ·   ');
  if(hdPaneStats[i].textContent!==line)hdPaneStats[i].textContent=line;
 }
}
function hdFinishFrame(){
 if(!hdRenderMode)return false;
 if(hdRenderStage==='normal'&&world){
  hdRenderPot=pickReplayPot(world);
  lastResult=world;
 }
 clock.pause(true);cancelAnimationFrame(raf);raf=0;hdPaintMetrics();
 svg.dataset.offlineVideo=hdRenderStage==='normal'&&hdRenderRequested&&hdRenderPot?'slow-ready':'complete';
 return true;
}
if(window.__onbillOfflineRenderer===true){
 window.onbillPrepareVideo=(shot,preferences={},mode='replay')=>{
  if(hdRenderMode||!shot?.layout?.[shot.striker]||!restoreWorkspace({...shot,initial:shot.layout,workspaceMode:shot.workspaceMode??'free'}))return false;
  hdRenderMode=true;hdRenderStage='normal';hdRenderRequested=mode==='replay';
  hdRenderMeasuredSpeed=Number.isFinite(preferences.entrySpeed)&&preferences.entrySpeed>=0&&preferences.entrySpeed<25?preferences.entrySpeed:null;
  syncLastPotExport();
  if(!immersive)immersiveUI(true);
  for(const id of ['labGuides','labTrace','labContactGuides','labTangent','labRebound','labTableMarkings','labReplayZoom']){
   if(typeof preferences[id]==='boolean'&&$(id))$(id).checked=preferences[id];
  }
  $('labGuides').checked=false;
  const panel=$('labPanel');panel.setAttribute('data-hd-video','normal');
  hdNormalParent=svg.parentNode;
  panel.append(svg);
  svg.setAttribute('preserveAspectRatio','xMidYMid meet');
  svg.dataset.offlineVideo='ready';draw();
  return true;
 };
 window.onbillStartVideo=shot=>{
  if(!hdRenderMode||svg.dataset.offlineVideo!=='ready')return false;
  window.__onbillRenderSounds=[];window.__onbillRenderAudioStart=performance.now();
  replayShot(shot,true);
  if(!replaying)return false;
  svg.dataset.offlineVideo='active';return true;
 };
 window.onbillStartSlowVideo=()=>{
  if(!hdRenderMode||svg.dataset.offlineVideo!=='slow-ready'||!hdRenderPot||!lastShot)return false;
  endReplay(false);
  hdRenderStage='slow';
  hdNormalParent?.append(svg);
  $('labPanel').append(replayDock);
  hdPaneStats=[contactLens.box,pocketLens.box,sideReplayLens.box,cueEyeLens.box].map(pane=>{
   const metric=document.createElement('div');metric.className='labHdPaneMetric';pane.append(metric);return metric;
  });
  $('labPanel').setAttribute('data-hd-video','slow');
  replayZoom.checked=true;cueEyeOn=true;syncCueEyeOption();
  const speed=$('labReplayRate');
  if(!Array.from(speed.options).some(option=>Number(option.value)===.5))speed.add(new Option('0,5×','0.5'));
  speed.value=Array.from(speed.options).find(option=>Number(option.value)===.5).value;
  replayShot(null,false,null,hdRenderPot);
  if(!replaying)return false;
  svg.dataset.offlineVideo='active';hdPaintMetrics();return true;
 };
}

$('labReplay').onclick=()=>replayShot(null,false,null,settledPot&&scoringJaw(lastResult?.events??[],settledPot)?settledPot:null);$('labReplayRate').onchange=()=>{if(replayView){replayView.manualRate=true;clock.setRate(Number($('labReplayRate').value));syncReplayControls(replayView);}};
{
 const strikeButton=$('labStrike');
 strikeButton.onpointerdown=e=>{
  if(e.button!==0||!e.isPrimary||!startCharge('pointer',e.pointerId))return;
  e.preventDefault();
  spaceCharge.pointerBounds=strikeButton.getBoundingClientRect();
  if(e.pointerType==='touch')spaceCharge.touchPoint={x:e.clientX,y:e.clientY};
  strikeButton.setPointerCapture(e.pointerId);
  touchStrikePulse(e,12);
 };
 strikeButton.onpointermove=e=>{
  const charge=spaceCharge;
  if(charge?.pointerId!==e.pointerId||!charge.touchPoint)return;
  charge.touchPoint={x:e.clientX,y:e.clientY};
  if(charge.painted)drawPhoneCharge(charge,Number($('labPower').value));
 };
 strikeButton.onpointerup=e=>{
  if(spaceCharge?.source!=='pointer'||spaceCharge.pointerId!==e.pointerId)return;
  e.preventDefault();
  // The quiet drawers can slide while the finger stays put. Judge release
  // against the control's initial geometry as well as its current position.
  const inside=b=>b&&e.clientX>=b.left&&e.clientX<=b.right&&e.clientY>=b.top&&e.clientY<=b.bottom;
  if(!inside(strikeButton.getBoundingClientRect())&&!(quietTable&&inside(spaceCharge.pointerBounds))){cancelCharge(true);draw();return;}
  svg.focus({preventScroll:true});releaseCharge(()=>touchStrikePulse(e,22));
 };
 for(const event of ['pointercancel','lostpointercapture'])strikeButton.addEventListener(event,e=>{
  if(spaceCharge?.source!=='pointer'||spaceCharge.pointerId!==e.pointerId)return;
  cancelCharge(true);draw();
 });
 strikeButton.onclick=e=>{if(e.detail!==0)return;executeStrike();};
}

const handsToggle=$('labShowCueHands');
try{handsToggle.checked=localStorage.getItem('onbill-cue-hands-v1')!=='off';}catch(_){}
function showCueHands(){ $('labPanel').classList.toggle('labHideCueHands',!handsToggle.checked); }
showCueHands();
handsToggle.onchange=()=>{showCueHands();try{localStorage.setItem('onbill-cue-hands-v1',handsToggle.checked?'on':'off');}catch(_){}};
const sideBallModels=new Map();
const sideMarkerPoints=[
 [.8,0,.6],[.8,0,-.6],[-.8,0,.6],[-.8,0,-.6],
 [0,.8,.6],[0,.8,-.6],[0,-.8,.6],[0,-.8,-.6]
];
function paintSideSpin(art,id,color){
 const shotHeading=world?(replayView?.execution?.angle??lastShot?.execution?.angle??lastShot?.heading??heading):heading;
 const isCue=surfaceIdentity(id)==='cue',axes=isCue?CUE_ROTOR_AXES:sideMarkerPoints;
 const q=world?.balls.find(b=>b.id===id)?.q??orientations[id]??initialBallOrientation(id);
 for(let i=0;i<art.spin.length;i++){
  const node=art.spin[i];
  if(isCue&&!['yellow','burgundy','wornBurgundy'].includes(color)){node.style.display='none';continue;}
  const v=projectSideMarker(q,axes[i],shotHeading);
  if(isCue){paintCueRotor(node,ballRadius,v.x,v.y,v.depth,color);continue;}
  node.style.display=v.depth>.08?'':'none';
  if(v.depth<=.08)continue;
  node.setAttribute('cx',ballRadius*v.x);node.setAttribute('cy',ballRadius*v.y);
  node.setAttribute('opacity',String(.42+.48*v.depth));
  node.setAttribute('fill',color==='burgundy'?'#fff2d9':color==='white'?'#7e4732':'#a52835');
 }
}
function paintSideBall(anchor,slot,key,x,y,r,visible){
 const id=slot==='striker'?key??replayView?.snap.striker??(world?lastShot?.striker:null)??$('labStriker').value:key;
 if(!visible||!id||!keys.includes(id)){const old=sideBallModels.get(slot);if(old)old.node.style.display='none';return;}
 const isCue=surfaceIdentity(id)==='cue';
 let art=sideBallModels.get(slot);
 if(!art||art.id!==id||art.isCue!==isCue){
  art?.node.remove();
  const tile=get(id).cloneNode(true);
  tile.querySelector('[data-mixed-paint]')?.remove();delete tile.dataset.mixedArt;
  tile.querySelector('[data-cue-wear]')?.remove();
  for(const name of ['id','transform','clip-path','opacity','data-ball'])tile.removeAttribute(name);
  tile.setAttribute('data-side-model',slot);tile.setAttribute('pointer-events','none');
  tile.querySelector('[data-ball-number]')?.remove();
  anchor.setAttribute('fill-opacity','0');anchor.setAttribute('stroke-opacity','0');anchor.after(tile);
  const spin=(isCue?CUE_ROTOR_AXES:sideMarkerPoints).map(()=>{
  const dot=document.createElementNS(ns,isCue?'ellipse':'circle');if(isCue)dot.setAttribute('data-cue-rotor','');else dot.setAttribute('r',ballRadius*.085);dot.setAttribute('data-side-spin-marker','');tile.append(dot);return dot;
 });
 art={id,isCue,node:tile,color:null,spin};sideBallModels.set(slot,art);
 }
 const color=masterPaint(id),tile=art.node;
 tile.style.display='';
 const displayMeta=playbackMeta();
 const normal=mixedRadius((replayView?.snap.striker??$('labStriker').value),displayMeta);
 const projected=slot==='striker'?r:r*mixedRadius(id,displayMeta)/Math.max(normal,1e-8);
 tile.setAttribute('transform','translate('+x+' '+(y+r-projected)+') scale('+(projected/ballRadius)+')');
 stampMixedArt(tile,id,displayMeta,'side-'+slot,true);
 if(art.color!==color){
  const face=tile.querySelector('circle[stroke]');face.setAttribute('fill','url(#lab-'+color+')');face.setAttribute('stroke',ballEdge[color]);
  tile.querySelector('[data-burgundy-gloss]').style.display=color==='burgundy'?'inline':'none';
  tile.querySelector('[data-small-ball-gloss]').style.display=color==='burgundy'||color==='wornBurgundy'?'none':'inline';
  paintCueWear(tile,color==='wornBurgundy');
  tile.querySelector('[data-surface]').style.visibility=art.spin.length||color!==(isCue?'yellow':'white')?'hidden':'';
  art.color=color;
 }
 if(art.spin.length)paintSideSpin(art,id,color);else surface(tile,surfaceIdentity(id),world?.balls.find(b=>b.id===id)?.q??orientations[id]);
 stampMixedArt(tile,id,displayMeta,'side-'+slot,true);
}
const mouseStroke=mountMouseStroke({svg:$('labMouseStroke'),enabled:$('labMouseStrokeEnabled'),readout:$('labMouseStrokeMetrics'),readoutPanel:$('labMouseStrokeReadout'),bridgeInput:$('labBridgeLength'),bridgeValue:$('labBridgeValue'),onBridge:(mm,gap)=>{if(!replayView)cueHands.setBridgeMM(mm);if(gap===undefined||$('labPanel').hidden||world||strokeRun||spaceCharge||pullDrag!==null)return;const p=layout[$('labStriker').value];if(!p)return;const tip=accessibleTip({x:(p[0]-field.x)/S,y:(p[1]-field.y)/S},heading,side,vertical,config());paintCueHands(p,heading,ballRadius,tip.side,gap*S,true,!restEnabled);},canStart:()=>!world&&!strokeRun&&!spaceCharge&&!replaying&&!demoRunning&&!seriesOriginal&&!!layout[$('labStriker').value]&&!$('labPanel').hidden,getBall:()=>masterPaint(replayView?.snap.striker??$('labStriker').value),paintBall:paintSideBall,getProfile:()=>{if(replayView&&world){const t=replayView.pre?replayView.beforeTip:replayView.tip;return {...t,elevation:world.c.cueElevation,radius:world.balls.find(b=>b.id===replayView.snap.striker)?.radius??world.c.radius,cueLength:world.c.cueLength};}const p=layout[$('labStriker').value],cfg=config(),tip=p?accessibleTip({x:(p[0]-field.x)/S,y:(p[1]-field.y)/S},heading,side,vertical,cfg):{side,vertical};return {...tip,elevation:cfg.cueElevation,radius:world?.balls.find(b=>b.id===$('labStriker').value)?.radius??(mixedRadius($('labStriker').value)/S),cueLength:world?.c.cueLength??cfg.cueLength};},getMotion(targetId){
 const view=replayView,snapshot=view?.snap??lastShot;
 if(!world||!snapshot||view?.pre)return null;
 const start=snapshot.layout[snapshot.striker],angle=view?.execution?.angle??snapshot.execution?.angle??snapshot.heading;
 const striker=snapshot.striker;
 const first=world.events.find(e=>e.kind==='ball'&&e.ids.includes(striker));
 const object=first?.ids.find(id=>id!==striker)??snapshot.expectedTarget??targetId;
 const map=ballMap(world);
 const project=id=>{
  const b=map.get(id);if(!b)return null;
  const p=renderBallPoint(b)??coords(b),m=sideShotMotion(p,start,angle,b.radius*S);
  return m?{...m,forward:m.forward/S,lateral:m.lateral/S,radius:b.radius,id,potted:b.potted}:null;
 };
 return {time:world.time,cue:project(striker),object:object!==striker?project(object):null};
},onMotion(pose){if(world){draw(true);return;}if(strokeRun||spaceCharge)return;const p=layout[$('labStriker').value];if(!p)return;const tip=accessibleTip({x:(p[0]-field.x)/S,y:(p[1]-field.y)/S},heading,side,vertical,config());paintCueHands(p,heading,ballRadius,tip.side,pose?pose.gap*S:mouseStroke.setupGap()*S,true,!restEnabled);},onGrab(){stopPowerHold();stopAimHold();setKeyboardMode('aim');unlockAudio();},onHit(speed){if(!layout[$('labStriker').value]||world||strokeRun||spaceCharge)return;const power=limitStrokePower(powerForCueSpeed(speed,speedForPower,1,1));if(!(power>0))return;const call=goalPocket&&goalTarget?{ball:goalKind==='self'?$('labStriker').value:goalTarget,pocket:goalPocket}:null;pocketMode=false;const scalePower=Number($('labPower').value);$('labPower').value=Math.max(.01,Math.round(power*100)/100);executeStrike(0,false,null,{power,speed,call,scalePower});}});
let closedBridge=false,activeRailBridge=null,railGripOverride=null;
try{closedBridge=localStorage.getItem('onbill-bridge-grip-v1')==='closed';}catch(_){}
function showBridgeStyle(){
 cueHands.setClosed(closedBridge);mouseStroke.setClosed(closedBridge);paintBridgeLabel();
}
function paintBridgeLabel(){
 const b=$('labBridgeType'),rail=activeRailBridge,closed=rail?rail.kind==='closed':closedBridge;
 const name=rail?.kind==='upper'?(rail.blocked?'Нет места для моста до 30 см':'Верхний мост · второй этаж'):rail?.tight?'Мост вплотную к борту':rail?'Мост на борту: '+(closed?'закрытый':'открытый'):closed?'Мост: закрытый (дуля)':'Мост: открытый';
 if(b.textContent!==name)b.textContent=name;
 b.setAttribute('aria-pressed',String(closed));
 b.title=rail?.kind==='upper'?'Мост ставится за мешающими шарами, не дальше 30 см от битка.':rail?.tight?'Пальцы опираются на борт. Наклейка останавливается перед ложбинкой у указательного пальца.':rail?'На борту подбирается автоматически. Нажмите или дважды щёлкните по руке, чтобы сменить хват.':'Двойной клик по руке переключает мост. На борту положение подбирается автоматически.';
}
function bridgeAtRail(p,a,offset,params,bridgeMM,kind){
 if(!p)return null;
 const geometry=railBridgeGeometry([(p[0]-field.x)/S,(p[1]-field.y)/S],a,offset,bridgeMM/1000,{width:params.width??MODEL.width,height:params.height??MODEL.height,radius:params.radius??MODEL.radius,corner:params.corner??MODEL.corner,middle:params.middle??MODEL.middle});
 if(geometry&&!geometry.tight&&(kind==='open'||kind==='closed'))geometry.kind=kind;
 return geometry;
}
function replayUpperBridge(ball,a,h,bridge,balls,params){
 const g=upperBridgeGeometry(ball,a,h,bridge/1000,balls,params);
 return g?{...g,angle:a}:null;
}
function bridgeOverBalls(p,a,offset,params){
 const striker=$('labStriker').value,balls=inputLayout(),cue=balls.find(b=>b.id===striker);
 if(!p||!cue)return null;
 const bridge=upperBridgeGeometry(cue,a,offset,mouseStroke.visualBridgeMM()/1000,balls,params);
 return bridge?{...bridge,angle:a}:null;
}
function paintCueHands(p,a,radius,offset,travel,visible,showBridge=true,follow=0,flex=0){
 if(visible&&p){
  const params=world?.c??livePocketParams();
  let rail=replayView?replayView.railBridge:showBridge?bridgeAtRail(p,a,offset,params,mouseStroke.visualBridgeMM())??bridgeOverBalls(p,a,offset,params):null;
  if(!replayView){
   if(!rail?.edge||rail.gap<=RAIL_TIGHT_GAP||rail.edge!==railGripOverride?.edge||Math.hypot(p[0]-railGripOverride.ball[0],p[1]-railGripOverride.ball[1])>radius)railGripOverride=null;
   if(railGripOverride)rail.kind=railGripOverride.kind;
   activeRailBridge=rail;paintBridgeLabel();
  }
  $('labPanel').toggleAttribute('data-upper-bridge-blocked',!!rail?.blocked);
  $('labUpperBridgeHelp').hidden=!rail?.blocked;
  const local=q=>q?[field.x+q[0]*S,field.y+q[1]*S]:null;
  if(showBridge&&rail&&!rail.blocked){
   cueHands.setRailBridge({...rail,point:local(rail.point),fingerPoint:local(rail.fingerPoint),setback:rail.setback*1000});
   mouseStroke.setRailBridge(rail);
  }else{
   cueHands.setRailBridge(null);mouseStroke.setRailBridge(null);
  }
 }else if(!world){
  activeRailBridge=railGripOverride=null;
  $('labPanel').removeAttribute('data-upper-bridge-blocked');$('labUpperBridgeHelp').hidden=true;
  cueHands.setRailBridge(null);mouseStroke.setRailBridge(null);paintBridgeLabel();
 }
 cueHands.paint(p,a,radius,offset,travel,visible,showBridge&&!$('labPanel').hasAttribute('data-upper-bridge-blocked'),follow,flex);
}
function toggleBridgeStyle(){
 if(world||strokeRun||spaceCharge||mouseStroke.active()||markMode)return;
 if(activeRailBridge?.kind==='upper'||activeRailBridge?.gap<=RAIL_TIGHT_GAP)return;
 if(activeRailBridge){
  railGripOverride={edge:activeRailBridge.edge,kind:activeRailBridge.kind==='open'?'closed':'open',ball:layout[$('labStriker').value].slice()};
 }else{
  closedBridge=!closedBridge;showBridgeStyle();
  try{localStorage.setItem('onbill-bridge-grip-v1',closedBridge?'closed':'open');}catch(_){}
 }
 draw();
}
showBridgeStyle();$('labBridgeType').onclick=toggleBridgeStyle;
for(const bridge of [cueHands.bridge,$('labMouseStroke').querySelector('[data-cue-bridge]')]){
 bridge.style.cursor='pointer';
 bridge.addEventListener('pointerdown',e=>{if(!markMode)e.stopPropagation();});
 bridge.addEventListener('dblclick',e=>{if(markMode)return;e.preventDefault();e.stopPropagation();toggleBridgeStyle();});
}

function manualRollThroughFirstAim(e){
 const z=e.zone;
 const plan=planRollThroughDemo(0,inputLayout(),config(),b=>{
  const [x,y]=coords(b);return !!z&&x>=z.x&&x<=z.x+z.w&&y>=z.y&&y<=z.y+z.h;
 });
 if(!plan)return;
 selects(plan.id,plan.target);heading=normalizeHeading(plan.angle);
 $('labAngle').value=heading*180/Math.PI;$('labPower').value=plan.power;
 [side,vertical]=[plan.side,plan.vertical];
}

function cancelDemoPause(){
 if(!demoPauseCleanup)return;
 demoPauseCleanup();demoPauseCleanup=null;
 delete $('labPanel').dataset.demoPause;
}
function afterDemoPause(run,scrollToTable=false){
 cancelDemoPause();
 const panel=$('labPanel');panel.dataset.demoPause='waiting';
 let frame=0,timer=0;
 const schedule=()=>{
  cancelAnimationFrame(frame);clearTimeout(timer);
  if(document.hidden||panel.hidden)return;
  frame=requestAnimationFrame(()=>{
   if(scrollToTable)svg.closest('.labBoardWrap')?.scrollIntoView({block:'nearest'});
   timer=setTimeout(()=>{
    if(document.hidden||panel.hidden)return;
    cancelDemoPause();run();
   },1000);
  });
 };
 demoPauseCleanup=()=>{clearTimeout(timer);cancelAnimationFrame(frame);document.removeEventListener('visibilitychange',schedule);};
 document.addEventListener('visibilitychange',schedule);schedule();
}
function cancelDemo(){cancelDemoPause();clearTimeout(demoTimer);demoTimer=0;demoRunning=false;}
async function runDemoShot(){const shot=source?.shots?.[demoIndex];if(!shot){cancelDemo();$('labStatus').textContent='Для демонстрации пока не задан удар. Настройте его в редакторе.';return;}const ref=source.frames.filter(f=>f.t<=shot.start+1e-8).at(-1)??source.frames[0],reference=Object.fromEntries(keys.filter(k=>ballAt(ref,k)[2]!==false).map(k=>[k,ballAt(ref,k).slice(0,2)])),verifiedDemo=source.physicsDemo==='roll-through-v1',a=verifiedDemo?
 planRollThroughDemo(demoIndex,inputLayout(),config(),b=>{const [x,y]=coords(b),z=source.zone;return !!z&&x>=z.x&&x<=z.x+z.w&&y>=z.y&&y<=z.y+z.h;}):exerciseAim(layout,reference,shot,ballRadius);
 if(!a){cancelDemo();$('labStatus').textContent=verifiedDemo?'Демонстрация остановлена: с текущими настройками стола не найден подтверждённый удар.':'Продолжение невозможно с фактической расстановки. Откройте упражнение в симуляторе или повторите показ.';return;}selects(a.id,a.target??'');heading=normalizeHeading(a.angle);$('labAngle').value=heading*180/Math.PI;$('labPower').value=clamp(a.power??shot.power??(source.technique?.power?(source.technique.power[0]+source.technique.power[1])/2:2.5),0,MAX_POWER);[side,vertical]=tipOffset(a.side??shot.tipPoint?.[0]??0,a.vertical??shot.tipPoint?.[1]??0);lastResult=null;resetPrediction();draw();await executeStrike(0,false,null,null,verifiedDemo?{autoplay:true}:{});if(!world?.running){cancelDemo();return;}$('labStatus').textContent='Демонстрация · удар '+(demoIndex+1)+' из '+source.shots.length;}
function startDemo(){cancelDemo();demoIndex=0;demoRunning=true;runDemoShot();}
function loadMaster(shot,spin,open){
 const s=masterPracticeStart(shot,spin,config().speedScale,equipment);
 if(!s)return false;
 open?.();stop();
 trainingMarks=[];mode='masters';source=null;photoPractice=null;masterColors=s.colors;lastShot=lastResult=null;orientations={};
 historyCursor=shotHistory.length;replaceShotIndex=null;
 marks=[];markMode='';markSelected=-1;markStart=markDrag=null;drag=aimDrag=shelfDrag=null;
 goalPocket=goalTarget=null;goalKind='object';pocketMode=fineOpen=false;
 selected=chosenBall=null;world=null;layout=s.layout;mixedBalls={};initial=structuredClone(layout);trace={};resetPrediction();
 // Keep the measured centre line, rather than snapping it to the target centre.
 heading=s.heading;selects(s.striker,s.target);cut=aimGeometry()?.offset??0;
 $('labAngle').value=heading*180/Math.PI;$('labCut').value=cut;
 [side,vertical]=[s.side,s.vertical];$('labPower').value=s.power;$('labAuthor').checked=false;
 $('labSource').textContent=(shot.catalogSection==='video'?'Упражнения из видео':shot.catalogSection==='reference'?'Эталонные удары':'Удары мастеров')+' · '+s.title;
 shelf();draw();svg.focus({preventScroll:true});
 const note=s.label
  ?s.label+(s.kind==='position'?' Стартовая сила задана для тренировки.':'')
  :s.kind==='launch'?'Загружена стартовая расстановка. Сила близка к измеренной скорости шара, винт — гипотеза.'
  :s.kind==='position'?'Загружена видимая расстановка. Скорость удара неизвестна; сила задана для тренировки.'
  :'Загружена позиция с начала видимого отрезка, не исходный удар. Шары неподвижны; сила задана для тренировки.';
 $('labStatus').textContent=note+(s.beyondScale?' Измеренная скорость выше максимума тренажёра.':'')+' Пробел — новый удар.';
 return true;
}
function loadAcademy(id,play=false){
 const scene=academyPosition(id,config());
 if(!scene)return false;
 if(sessionType!=='training')sessionButtons.find(b=>b.dataset.sessionType==='training')?.click();
 $('labReality').value='exact';
 if(id==='stop-cut'){
  $('labGuides').checked=true;$('labContactGuides').checked=true;$('labTangent').checked=true;
 }
 loadPracticePosition(scene,'object',true);
 $('labSource').textContent='Онлайн-академия · '+scene.family;
 $('labStatus').textContent='Положение восстановлено по снимку. '+(id==='stop-cut'?'Сравните касательную с выходом битка.':'Проследите, где биток остановится.')+' Пробел — удар.';
 if(play)afterDemoPause(()=>{if($('labSource').textContent==='Онлайн-академия · '+scene.family)void executeStrike();},true);
 return true;
}
function loadVideoExercise(a,open){
 const photo=a.source==='Снимок реального стола';
 const direction=Number.isFinite(a.heading)?[Math.cos(a.heading),Math.sin(a.heading)]:undefined;
 const shot={...a,catalogSection:'video',sampleKind:'position',direction,
  balls:a.balls.map(b=>({...b,role:b.id===a.striker?'cue':undefined})),
  label:photo?'Расстановка восстановлена по фото.':'Позиция с отметки '+a.timestamp+'. Положение шаров восстановлено по видео.'};
 const loaded=loadMaster(shot,null,()=>{
  open?.();
  if(sessionType!=='training')sessionButtons.find(b=>b.dataset.sessionType==='training')?.click();
 });
 if(loaded&&photo){
  photoPractice=photoContext({rules:a.rules,detected:a.photoCueDetected});
  if(a.photoCueDetected===false)masterColors[$('labStriker').value]='white';
  const carried='Фото стола · '+a.balls.length+' шаров'+(a.photoCueDetected===false?' · биток не найден':'');
  $('labSource').textContent=carried;
  preparePhotoAim(direction,a.rules);
 }
 return loaded;
}
function preparePhotoAim(observed,rules){
 const striker=$('labStriker').value,balls=inputLayout(),cue=balls.find(b=>b.id===striker),status=$('labStatus');
 const ruleNote=rules==='moscow'?'Московская пирамида. ':rules==='free'?'Свободная пирамида. ':'Дисциплина не указана. ';
 if(!cue||balls.length<2){status.textContent=ruleNote+'Для прицела нужен второй шар.';return;}
 if(observed){status.textContent=ruleNote+'Направление кия восстановлено по фото. Сила и винт не определены.';return;}
 // Immediate editable heading towards the nearest visible ball. Worker results
 // may refine it, but must never override an aim or a position edited by hand.
 const map=Object.fromEntries(balls.map(b=>[b.id,[b.x,b.y]]));
 for(const b of balls.filter(b=>b!==cue).sort((a,b)=>Math.hypot(a.x-cue.x,a.y-cue.y)-Math.hypot(b.x-cue.x,b.y-cue.y))){
  const angle=Math.atan2(b.y-cue.y,b.x-cue.x);
  if(firstAimContact(map,striker,angle,config().radius)?.id!==b.id)continue;
  heading=normalizeHeading(angle);$('labAngle').value=heading*180/Math.PI;selects(striker,b.id);draw();break;
 }
 if(!aimAssisted()){status.textContent=ruleNote+'Стартовый прицел на доступный шар.';return;}
 const token=++calcEpoch,initialState=ballAutoState(),initialTarget=$('labTarget').value;
 const valid=()=>token===calcEpoch&&ballAutoState()===initialState&&$('labTarget').value===initialTarget&&!planBusy()&&!world;
 status.textContent=ruleNote+'Подбираю удар по текущей расстановке…';
 const fallback=()=>{if(valid())status.textContent=ruleNote+'Уверенный удар не найден. Оставил прицел на доступный шар.';};
 void photoAimPlanner.request('photo',[balls,config(),rules==='moscow'?'moscow':'free',striker]).then(result=>{
  if(result.cancelled||!valid())return;
  const shot=result.value;if(!shot||shot.kind==='creative'){fallback();return;}
  if(shot.kind==='safety'){
   setHeading(shot.angle);selects(striker,shot.target);draw();
   status.textContent=ruleNote+'Забитие не подтверждено. Поставил вариант отыгрыша.';return;
  }
  const desc=(shot.kind==='self'?'Свояк':'Чужой')+' · '+label(shot.target)+' → '+pocketLabel(shot.pocket);
  applyPocketShot({pocketId:shot.pocket,targetId:shot.target},shot.kind,desc,{aim:shot.angle,force:shot.power,tip:{side:shot.side,vertical:shot.vertical}});
  status.textContent=ruleNote+desc+' · предложение движка, не параметры с фото.';
 }).catch(fallback);
}
function loadReference(s){if(strokeRun||world?.running||spaceCharge)return;stop();trainingMarks=[];mode='reference';mixedBalls={};source=null;lastShot=lastResult=null;orientations={};marks=[];markMode='';markSelected=-1;markStart=markDrag=null;goalPocket=goalTarget=null;pocketMode=fineOpen=false;selected=chosenBall=null;world=null;layout=Object.fromEntries(s.layout.map(b=>[b.id,coords(b)]));initial=structuredClone(layout);trace={};resetPrediction();restoreCalibration({...MODEL,...s.params});restoreNumericControl('labRubberCompression',s.params.rubberCompression??0);$('labSquirt').value=s.params.squirtDegrees??0;$('labCueElevation').value=s.params.cueElevation??0;heading=normalizeHeading(s.angle);$('labAngle').value=heading*180/Math.PI;$('labPower').value=s.power;[side,vertical]=tipOffset(s.side,s.vertical);$('labAuthor').checked=false;selects('cue');$('labSource').textContent='Эталон '+s.id+' · '+s.title;shelf();draw();$('labStatus').textContent='Эталон загружен. Параметры сеанса установлены по эталону; нажмите «Удар».';}
for(const button of $('labFrenchDrill').querySelectorAll('[data-french-spin]'))button.onclick=()=>{
 if(world?.running||strokeRun||spaceCharge||replaying||demoRunning)return;
 const corner=$('labFrenchCorner').value,variant=button.dataset.frenchSpin;
 const spec=frenchSpinPosition(ballSet,corner,variant);
 const edge=corner==='BR'?'правый':'левый';
 const twist=variant==='no-side'?'накат без бокового':(variant==='follow'?'верхний ':'нижний ')+edge+' винт';
 loadReference({...spec,id:'ФР',title:'Француз · '+twist});
 selects('cue','one');
 $('labReality').value='exact';
 closePopup('labExtras');svg.focus({preventScroll:true});draw();
 $('labStatus').textContent='Француз · '+twist+' · сила '+spec.power.toLocaleString('ru-RU')+'. Пробел — удар, Q — вернуть позицию, R — Slow Mo.';
};
function rack(){moscowTraining=null;autoSuspended=null;historyCursor=shotHistory.length;replaceShotIndex=null;stop();trainingMarks=[];mode='pyramid';mixedBalls={};source=null;lastShot=lastResult=null;orientations={};marks=[];markMode='';markSelected=-1;markStart=markDrag=null;goalPocket=goalTarget=null;pocketMode=fineOpen=false;selected=chosenBall=null;world=null;layout=Object.fromEntries(pyramidLayout(keys,equipment).map(b=>[b.id,coords(b)]));initial=structuredClone(layout);trace={};resetPrediction();side=vertical=0;heading=0;$('labAngle').value=0;$('labPower').value=3.5;$('labAuthor').checked=false;selects('cue',keys[1]);$('labSource').textContent='Пирамида · 15 белых + биток на левой точке дома';shelf();draw();$('labStatus').textContent='Пирамида готова. Выберите силу и выполните разбой.';}
$('labPyramid').onclick=rack;
const randomPracticeIds=new Set(['any-object','any-self']);
const PRACTICE_MEMORY_KEY='onbill-generated-practice-v1';
const practiceHistoryByType=Object.create(null);
try{
 const saved=JSON.parse(localStorage.getItem(PRACTICE_MEMORY_KEY));
 for(const id of randomPracticeIds)practiceHistoryByType[id]=normalizePracticeHistory(saved?.[id]);
}catch(_){}
function rememberGeneratedLayout(id,position){
 if(!randomPracticeIds.has(id))return;
 practiceHistoryByType[id]=rememberPracticePosition(practiceHistoryByType[id]??[],position);
 try{localStorage.setItem(PRACTICE_MEMORY_KEY,JSON.stringify(practiceHistoryByType));}catch(_){}
}
async function newPractice(kind){
 if(world||strokeRun||spaceCharge||replaying||demoRunning)return;
 const id=kind==='self'?'any-self':'any-object';
 const token=++calcEpoch;calculations.cancel();$('labStatus').textContent='Подбираю проверенный удар…';
 let position;
 try{
  const result=await practiceClient.request('ready-variant',[id,{...MODEL,...config(),cueElevation:0,cueTipDiameter:cueSpec().tipDiameterMm/1000},[],
   keys,readyVariantSelections.get(id),practiceHistoryByType[id]]);
  if(result.cancelled||token!==calcEpoch||world||strokeRun||spaceCharge||$('labPanel').hidden)return;
  position=result.value;
 }catch(e){if(token===calcEpoch)$('labStatus').textContent=e.message;return;}
 if(!position.preset){$('labStatus').textContent='Движок не нашёл новую проверенную расстановку. Стол не изменён.';return;}
 loadPracticePosition(position,kind);
 rememberGeneratedLayout(id,position);
 readyVariantSelections.set(id,position.selection);
 if(sessionType==='training')showReadyShortcut(id,false,new Map());
}
// Catalog placements are atomic: resolve the complete position before
// replacing the cloth or adding to it.
const readyVariantSelections=new Map();let readyCategoryAdditive=false,lastScatterCount=null;
const readySeriesActive=()=>!!(seriesOriginal||trainingDrill.active()||['running','paused'].includes(trainingTray.view().phase));
const readyTableBusy=()=>!!(world||strokeRun||strikeUndo||spaceCharge||replaying||demoRunning||tableStroke||mouseStroke.active());
function forgetReadyPair(){readyLease=null;readyContext++;}
function carryReadyPair(next){
 // A real shot replaces all coordinate arrays. Carry only the exact balls
 // we owned before this shot; manually replaced IDs have new array references.
 if(readyLease){
  if(sessionType!==readyLease.session||mode!=='free'||readySeriesActive())forgetReadyPair();
  else readyLease.members=new Map([...readyLease.members].filter(([k,p])=>layout[k]===p&&next[k]).map(([k])=>[k,next[k]]));
 }
 return next;
}
let railPracticeKey=null;
const railPracticeIdentity=()=>JSON.stringify([layout,$('labStriker').value,goalTarget,goalPocket,goalKind,heading,side,vertical]);
function rememberRailPractice(on){railPracticeKey=on&&goalTarget&&goalPocket?railPracticeIdentity():null;}
function isCurrentRailPracticeGoal(){return railPracticeKey!==null&&railPracticeKey===railPracticeIdentity();}
function showReadyShortcut(id,additive,members){
 readyCategory=id;readyCategoryAdditive=additive;readyLease={id,session:sessionType,members};
 const card=readyCards.find(c=>c.id===id);if(!card)return;
 readyShortcut.hidden=false;readyNext.textContent=card.title;readyHint.hidden=true;
 readyNext.title=(card.variant==='checked'?'Следующий проверенный вариант: ':id==='scatter'?'Новая случайная позиция: ':'Повторить расстановку: ')+card.copy;
 syncReadyShortcut();
}
function syncReadyShortcut(busy=false){
 if(!readyCategory)return;
 const series=readySeriesActive();
 if(readyLease&&(sessionType!==readyLease.session||mode!=='free'||series))forgetReadyPair();
 readyNext.disabled=readyPending||busy||!canPlaceBalls()||series||readyTableBusy();
}
readyNext.onclick=async()=>{
 if(!readyCategory||readyNext.disabled||readyPending)return;
 const category=readyCategory;
 readyPending=true;readyHint.hidden=false;readyHint.textContent=category==='scatter'?'Расставляю шары…':'Подбираю расстановку…';syncReadyShortcut();
 let error;
 try{error=await addReadyLayout(category,()=>!$('labPanel').hidden,true,readyCategoryAdditive);}
 catch(_){error='Не удалось проверить расстановку. Попробуйте ещё раз.';}
 readyPending=false;readyHint.textContent=error??'';readyHint.hidden=!error;syncReadyShortcut();
 if(!error&&!$('labPanel').hidden)svg.focus({preventScroll:true});
};
const trainingQuick=$('labTrainingQuick'),trainingQuickStatus=$('labTrainingQuickStatus');
const trainingAnyBall=$('labTrainingAnyBall'),trainingAnyLayout=$('labTrainingAnyLayout');
let trainingQuickPending=false,trainingQuickSerial=0;
function syncTrainingQuick(busy=false){
 trainingQuick.hidden=sessionType!=='training';
 trainingAnyBall.disabled=trainingAnyLayout.disabled=busy||trainingQuickPending||readyTableBusy()||readySeriesActive();
}
async function runTrainingQuick(ids){
 if(trainingQuick.hidden||trainingQuickPending||readyTableBusy()||readySeriesActive())return;
 trainingQuickPending=true;trainingQuick.setAttribute('aria-busy','true');
 trainingQuickStatus.hidden=false;trainingQuickStatus.textContent=ids[0]==='scatter'?'Расставляю шары…':'Подбираю проверенный удар…';
 syncTrainingQuick();
 const serial=++trainingQuickSerial,current=()=>serial===trainingQuickSerial&&sessionType==='training'&&!$('labPanel').hidden;
 let error;
 try{
  for(const [i,id] of ids.entries()){
   error=await addReadyLayout(id,current,false,false,false);
   if(!current()||!error||error!==unverifiedReady||i===ids.length-1)break;
  }
 }catch(_){error='Не удалось подготовить расстановку. Попробуйте ещё раз.';}
 finally{
  trainingQuickPending=false;trainingQuick.removeAttribute('aria-busy');
  trainingQuickStatus.textContent=current()&&error?error:'';
  trainingQuickStatus.hidden=!trainingQuickStatus.textContent;
  syncTrainingQuick();
  if(current()&&!error)svg.focus({preventScroll:true});
 }
}
trainingAnyBall.onclick=()=>runTrainingQuick(Math.random()<.5?['any-object','any-self']:['any-self','any-object']);
trainingAnyLayout.onclick=()=>runTrainingQuick(['scatter']);
const unverifiedReady='Движок не подтвердил ни одного нового варианта с текущей расстановкой и настройками. Стол не изменён.';
async function addReadyLayout(id,isCurrent=()=>true,cycle=false,additive=false,showShortcut=true){
 if(!canPlaceBalls())return 'Добавление шаров доступно в тренировке и песочнице.';
 if(readySeriesActive())return 'Завершите или сбросьте тренировочную серию, чтобы выбрать расстановку.';
 if(readyTableBusy())return 'Дождитесь окончания удара и попробуйте снова.';
 const variant=Object.hasOwn(READY_VARIANTS,id),c=config(),balls=inputLayout();
 const reserved=new Set(cycle?[...trainingTray.view().ids,...trainingDrill.view().pairs.flatMap(p=>[p.cue,p.target])]:[]);
 const replace=additive&&cycle&&readyLease?.id===id?new Map([...readyLease.members].filter(([k,p])=>layout[k]===p&&!reserved.has(k))):new Map();
 const base=additive?balls.filter(b=>!replace.has(b.id)):[];
 let s;
 if(variant){
  const cfg=JSON.stringify(c),positions=JSON.stringify(balls),session=sessionType,context=readyContext,original=layout;
  const result=await practiceClient.request('ready-variant',[id,{...c,cueTipDiameter:cueSpec().tipDiameterMm/1000},base,
   keys.filter(k=>!reserved.has(k)),readyVariantSelections.get(id),practiceHistoryByType[id]]);
  if(!isCurrent())return null;
  if(result.cancelled||readyTableBusy()||readySeriesActive()||readyContext!==context||layout!==original||
    [...replace].some(([k,p])=>layout[k]!==p)||JSON.stringify(inputLayout())!==positions||JSON.stringify(config())!==cfg||sessionType!==session)
   return 'Стол изменился во время проверки. Выберите расстановку ещё раз.';
  s=result.value;
 }else s=planReadyInsertion(id,c,base,keys.filter(k=>!reserved.has(k)),{lastCount:lastScatterCount});
 if(s.error==='shelf')return 'Для добавления мало свободных шаров. Снимите флажок, чтобы открыть позицию на чистом столе.';
 if(s.error==='unverified')return unverifiedReady;
 if(s.error)return 'Расстановка не помещается: шары перекрывают позиции. Текущий стол не изменён.';
 historyCursor=shotHistory.length;replaceShotIndex=null;
 stop();mode='free';source=null;sourceLayout=null;lastShot=lastResult=null;
 goalPocket=s.pocket??null;goalTarget=null;goalKind=s.kind??'object';$('labPocketKind').value=goalKind;
 pocketMode=fineOpen=false;selected=chosenBall=null;world=null;trace={};
 // Commit once, after worker verification. Old drill balls excluded
 // from the proof are removed; the rest of the table never changes.
 const kept=additive?Object.fromEntries(Object.entries(layout).filter(([k])=>!replace.has(k))):{};
 if(!additive){orientations={};marks=[];trainingMarks=[];markMode='';markStart=markDrag=null;markSelected=-1;}
 else for(const k of replace.keys())delete orientations[k];
 const added=Object.fromEntries(s.added.map(b=>[b.id,coords(b)]));
 mixedBalls=normalizeMixedBalls(mixedBalls,kept);layout={...kept,...added};initial=structuredClone(layout);
 if(s.preset){
  const [shooter,target]=s.added;
  goalTarget=target.id;chosenBall=target.id;
  ({heading,side,vertical}=s.preset);
  $('labCueElevation').value=0;$('labPower').value=s.preset.power;
  // This is the existing French preset: the calibrated in-off is extremely
  // sensitive to shaft deflection with the ball barely touching the cushion.
  if(id.startsWith('french-'))$('labSquirt').value=0;
  selects(shooter.id,target.id);cut=aimGeometry()?.offset??0;
  $('labAngle').value=heading*180/Math.PI;$('labCut').value=cut;
 }else if(id==='scatter'&&!additive){
  const cue=s.added[0],target=s.added[1];
  side=vertical=cut=0;heading=target?Math.atan2(target.y-cue.y,target.x-cue.x):0;
  $('labAngle').value=heading*180/Math.PI;$('labCut').value=0;
  selects(cue.id,target?.id??'');
 }else if(!layout[$('labStriker').value]){selects(s.added[0].id,'');}
 $('labAuthor').checked=false;
 $('labSource').textContent='Готовая расстановка · '+s.title;
 storageReady=true;freeState=null;resetPrediction();
 if(variant){
  readyVariantSelections.set(id,s.selection);acceptedPocketPlan=pocketPlanKey(s.preset.power);
  rememberGeneratedLayout(id,s);
 }
 if(id==='scatter')lastScatterCount=s.added.length;
 rememberRailPractice(['any-duplet','any-abricol'].includes(id));
 if(showShortcut)showReadyShortcut(id,additive,new Map(Object.entries(added)));
 else {readyCategory=null;readyShortcut.hidden=true;}
 shelf();draw();saveFree();
 $('labStatus').textContent=s.title+(!additive?' · новая расстановка, шаров: ':replace.size?' · предыдущих шаров упражнения заменено: '+replace.size+' · подготовлено: ':' · добавлено шаров: ')+s.added.length+
  (s.alternate?' · использована свободная позиция':'')+(id.startsWith('french-')?' · сброс кия: выкл.':'')+
  (variant?' · подтверждено в идеальном режиме':'')+(s.preset?'. Прицел выставлен, удар не выполнен.':'.');
 return null;
}
function loadPracticePosition(position,kind,straight=false){
 const {preset,balls,target='one'}=position;
 historyCursor=shotHistory.length;replaceShotIndex=null;
 stop();mode='free';source=null;sourceLayout=null;trainingMarks=[];marks=[];markMode='';markSelected=-1;markStart=markDrag=null;lastShot=lastResult=null;orientations={};
 // Random drills come back solver-verified. Manual straight setups instead use
 // their exact geometric aim unchanged; editable power goes through the engine.
 goalPocket=straight?null:position.pocket;goalTarget=straight?null:target;goalKind=kind;$('labPocketKind').value=kind;
 pocketMode=fineOpen=false;selected=chosenBall=null;world=null;trace={};drag=aimDrag=shelfDrag=null;lastBallTap=null;layout=Object.fromEntries(balls.map(b=>[b.id,coords(b)]));mixedBalls={};initial=structuredClone(layout);
 ({heading,side,vertical}=preset);$('labCueElevation').value=0;$('labPower').value=preset.power;selects('cue',target);cut=aimGeometry()?.offset??0;
 $('labAngle').value=heading*180/Math.PI;$('labCut').value=cut;$('labAuthor').checked=false;$('labSource').textContent='Тренировочная расстановка · '+position.family;storageReady=true;freeState=null;resetPrediction();
 if(!straight)acceptedPocketPlan=pocketPlanKey(preset.power);
 shelf();draw();saveFree();
 const tipMM=Math.abs(vertical*ballSpec.radius*1000),tipText=tipMM<.05?'Точка в центре битка.':
  'Точка '+tipMM.toLocaleString('ru-RU',{maximumFractionDigits:2})+' мм '+(vertical<0?'ниже':'выше')+' центра'+(Math.abs(side)<.001?', без бокового.':'.');
 $('labStatus').textContent=position.family+' · '+(kind==='self'?'Накат на одну наклейку, без бокового винта.':tipText)+' Удар выставлен. Пробел — выполнить.';svg.focus({preventScroll:true});
}
$('labRandomObject').onclick=()=>newPractice('object');$('labRandomSelf').onclick=()=>newPractice('self');
userHotkeys=mountUserHotkeys($('labPanel'),{
 onAction:(title,enabled)=>{$('labStatus').textContent=title+' · '+(enabled?'вкл.':'выкл.');}
});
$('labPanel').addEventListener('onbill:hotkeys-changed',()=>{syncTouchPower();syncRailShortcut();releaseCueAimLock();releaseTargetAimLock();if(spaceCharge?.source==='keyboard')cancelCharge(true);});
syncTouchPower();
const resetMagnification=$('labZoomReset');
boardZoom=mountTableZoom(svg,{
 enabled:()=>immersive&&!quietTable&&!$('labPanel').hidden,
 canWheel:()=>!drag&&!aimDrag&&!sandboxDrag&&!tableStroke&&!ballMarquee&&!spaceCharge,
 onPrimary:()=>{zoomSeat={chosenBall,rulerAnchor,markStart};},
 onPinch:()=>{
  zoomPendingPlacement=null;cancelBallHold();cancelBallTaps();clearPocketClick();lastPocketTap=pocketTouch=null;
  stopTableStroke();cancelSandboxDrag();stopBallMarquee();
  if(zoomSeat){({chosenBall,rulerAnchor,markStart}=zoomSeat);}
  zoomSeat=null;drag=aimDrag=markDrag=null;svg.classList.remove('cueDragging');
  if(!$('labAnchorMenu').hidden)$('labAnchorClose').click();
  draw();
 },
 onChange:c=>{
  resetMagnification.hidden=c.scale===1;
  resetMagnification.textContent=c.scale.toLocaleString('ru-RU',{maximumFractionDigits:2})+'× → 1×';
  for(const tag of railOverlays)positionRailReplay(tag);queueCueReminder();
 }
});
resetMagnification.addEventListener('click',()=>{boardZoom.reset();svg.focus({preventScroll:true});});
return {stop,openFavoriteShots:()=>favorites.open(),openCoachArchive,showSiteSearchTarget,openImmersive,exitImmersive,resumeReload,loadMaster,loadVideoExercise,loadAcademy,hotkey:id=>userHotkeys?.hint(id),isBallNumberKey:e=>userHotkeys?.matches('labShowBallNumbers',e),sound:{getEffects:()=>soundEnabled,setEffects:setSoundEnabled,onPreview:previewImpact,attach:panel=>{soundPanel=panel;}},free(){stop();mode='free';lastShot=lastResult=null;orientations={};goalPocket=null;pocketMode=false;source=null;const saved=freeState??readFree();orientations=Object.fromEntries(Object.entries(saved?.orientations??{}).filter(([id,q])=>keys.includes(id)&&Array.isArray(q)&&q.length===4&&q.every(Number.isFinite)&&Math.abs(Math.hypot(...q)-1)<.01));trainingMarks=validTrainingMarks(saved?.trainingMarks);marks=workspaceMarks(saved?.marks);markMode='';markSelected=-1;markStart=null;markDrag=null;layout=saved?JSON.parse(JSON.stringify(saved.layout)):{cue:[520,224],one:[280,224]};mixedBalls=normalizeMixedBalls(saved?.mixedBalls,layout);initial=JSON.parse(JSON.stringify(layout));world=null;trace={};resetPrediction();selected=chosenBall=null;cut=snapCut(Number(saved?.cut)||0);[side,vertical]=tipOffset(Number(saved?.side)||0,Number(saved?.vertical)||0);selects(saved?.striker??'cue',saved?.target??'one');$('labPower').value=clamp(Number(saved?.power??DEFAULT_FREE_POWER),0,MAX_POWER);heading=Number.isFinite(Number(saved?.angle))?Number(saved?.angle)*Math.PI/180:Math.PI;$('labAngle').value=heading*180/Math.PI;fineOpen=false;$('labCut').value=cut;$('labAuthor').checked=false;$('labSource').textContent='Расставьте шары и выберите биток и цель. Симулятор не изменяет библиотеку.';storageReady=true;shelf();draw();$('labStatus').textContent='Готово к удару.';},load(e,demonstrate=false){stop();manualExerciseStep=0;if(['sandbox','auto'].includes(sessionType))sessionButtons.find(b=>b.dataset.sessionType==='training')?.click();trainingMarks=[];mixedBalls={};mode=demonstrate?'demo':'exercise';lastShot=lastResult=null;orientations={};goalPocket=null;pocketMode=false;source=structuredClone(e);$('labAuthor').checked=false;marks=validMarks((e.zones??(e.zone?.w?[e.zone]:[])).map(z=>({kind:'zone',color:z.color??'yellow',origin:'exercise',a:[z.x,z.y],b:[z.x+z.w,z.y+z.h]})));markMode='';markSelected=-1;layout=Object.fromEntries(keys.filter(k=>ballAt(e.frames[0],k)[2]!==false).map(k=>[k,ballAt(e.frames[0],k).slice(0,2)]));initial=JSON.parse(JSON.stringify(layout));world=null;trace={};resetPrediction();selected=null;const shot=e.shots?.[0],k=shot?.ball??'cue';selects(k,shot?.targetBall??(available().find(id=>id!==k)));const p=layout[k],q=layout[$('labTarget').value],base=p&&q?Math.atan2(q[1]-p[1],q[0]-p[0]):0,a=p&&shot?Math.atan2(shot.aim[1]-p[1],shot.aim[0]-p[0]):base,delta=Math.atan2(Math.sin(a-base),Math.cos(a-base))*180/Math.PI;heading=normalizeHeading(a);$('labAngle').value=heading*180/Math.PI;fineOpen=false;cut=0;$('labCut').value=cut;$('labPower').value=clamp(shot?.power??(e.technique?.power?(e.technique.power[0]+e.technique.power[1])/2:2.5),0,MAX_POWER);[side,vertical]=tipOffset(shot?.tipPoint?.[0]??0,shot?.tipPoint?.[1]??0);if(!demonstrate&&source.physicsDemo==='roll-through-v1')manualRollThroughFirstAim(source);$('labSource').textContent=(demonstrate?'Демонстрация · ':'Игровой режим · ')+'№'+e.id+' · '+e.title;shelf();draw();$('labStatus').textContent='Готово к расчёту. Расстановка и параметры меняются свободно.';if(demonstrate)afterDemoPause(startDemo,true);},rack,replay(){if(source&&!world?.running){const e=structuredClone(source),d=mode==='demo';this.load(e,d);}},currentExercise(){return source;}};}
