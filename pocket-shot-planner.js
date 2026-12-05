import {automaticObjectStroke,objectShotStrength} from './cue-equipment.js?v=285-coach';
import {tightRailPower} from './rail-bridge.js?v=224';
import {MODEL,MAX_POWER, makeWorld, strike, step, pocketGeometry, cutAim, pocketAim,
  firstAimContact, compensateCueHeading, tipOffset, accessibleTip, resolveBallEquipment} from './physics-russian.js?v=224';

// Positions in metres, aim in radians, tip in the simulator's side/vertical units.
// Call from a worker. A null result means the bounded search found no verified shot.
export function planPocketShots({balls, strikerId, targetId, pocketId, gameKey,
  force, tip, aim, physicsOptions = {}, onlyTarget = false, auto = false, autoKind = 'either', objectCueTipDiameter}, onObjectReady) {
  const plans = {object: null, inOffThick: null, inOffThin: null};
  if (gameKey === 'pool' || !Array.isArray(balls) || !Number.isFinite(aim)
      || !(force >= 0 && force <= MAX_POWER) || !Number.isFinite(tip?.side)
      || !Number.isFinite(tip?.vertical)) return plans;
  const active = balls.filter(b => !b.potted);
  const cue = active.find(b => b.id === strikerId);
  if (!cue || active.length < 2) return plans;
  const config = {...MODEL, ...physicsOptions, recordTrails: false, recordVisuals: false};
  const manualMenu=autoKind==='object'&&!auto;
  const [horizontal, vertical] = tipOffset(tip.side, tip.vertical);
  tip = {side: horizontal, vertical};
  const pocket = pocketGeometry(config).find(p => p.id === pocketId);
  const layout = Object.fromEntries(active.map(b => [b.id, [b.x, b.y]]));
  const from = layout[strikerId];if(!pocket)return plans;
  const radii=manualMenu?Object.fromEntries(active.map(b=>[b.id,resolveBallEquipment(b,config).radius])):null;
  const nearest=active.filter(b=>b.id!==strikerId&&Math.hypot(cue.x-b.x,cue.y-b.y)>=(radii?radii[strikerId]+radii[b.id]:2*config.radius)-1e-8)
    .sort((a,b)=>Math.hypot(a.x-pocket.x,a.y-pocket.y)-Math.hypot(b.x-pocket.x,b.y-pocket.y));
  const automaticPower=auto||manualMenu&&Number.isFinite(objectCueTipDiameter);
  const selected=nearest.find(b=>b.id===targetId);
  if((onlyTarget&&!selected)||!nearest.length)return plans;
  let target=selected??nearest[0],to=layout[target.id];
  const verifications = new Map();

  function verify(angle, power, point, kind, pairOnly=false, exactTip=false) {
    if(exactTip&&config.railCueAssist&&accessibleTip({...cue,radius:radii[strikerId]},angle,point.side,point.vertical,config).limited)return null;
    if(config.railPowerLimit)power=Math.min(power,tightRailPower(cue,angle,point.side,config,MAX_POWER));
    const key=JSON.stringify([target.id,angle,power,point.side,point.vertical,kind,pairOnly]);
    if(verifications.has(key))return verifications.get(key);
    const plan=simulate(angle,power,point,kind,pairOnly);
    verifications.set(key,plan);
    return plan;
  }
  function simulate(angle, power, point, kind, pairOnly) {
    const world = makeWorld(pairOnly?[cue,target]:active, config);
    strike(world, strikerId, angle, power, point.vertical, point.side);
    const wanted = kind === 'object' ? target.id : strikerId;
    const moving = world.balls.find(b=>b.id===wanted),struck=world.balls.find(b=>b.id===strikerId);
    let contact = false, cursor = 0, jaws = 0, scored = null;
    // A slow direct pot can take several seconds before the first hit,
    // with an additional long roll to the pocket after contact.
    const maxSeconds = kind === 'object' ? (automaticPower?config.maxTime:manualMenu?9:6.5) : 4;
    const maxSteps = Math.ceil(maxSeconds / MODEL.dt);
    for (let n = 0; n < maxSteps && world.running && world.time < maxSeconds; n++) {
      step(world);
      for (; cursor < world.events.length; cursor++) {
        const e = world.events[cursor];
        if(automaticPower&&kind==='object'&&e.kind==='pocket'&&e.ids[0]!==wanted)return null;
        if(scored)continue;
        if (!e.ids.includes(strikerId) && !e.ids.includes(wanted)) continue;
        if (e.kind === 'jaw' && e.ids.includes(wanted)) jaws++;
        if(manualMenu&&kind==='object'&&!contact&&e.kind==='jaw'&&e.ids.includes(strikerId))return null;
        if (e.kind === 'pocket' && e.ids.includes(wanted)){
          if(!contact||e.pocket!==pocketId)return null;
          const pot={aim:angle,force:power,tip:{...point},targetId:target.id,jaws};
          if(!automaticPower||kind!=='object')return pot;
          scored=pot;continue;
        }
        if (e.kind === 'rail' && (!contact || e.ids.includes(wanted))) return null;
        if (contact && kind === 'object' && !e.ids.includes(wanted)) continue;
        if (e.kind === 'ball') {
          if (contact || !e.ids.includes(strikerId) || !e.ids.includes(target.id)) return null;
          contact = true;
          const {vx, vy} = e.before[strikerId];
          const offset = Math.abs(vx*e.normal[1]-vy*e.normal[0])/Math.hypot(vx,vy);
          if ((kind === 'inOffThick' && offset > .60) || (kind === 'inOffThin' && offset < .72)) return null;
        }
      }
      // The selected ball already settled. Any later ball collision would
      // invalidate the direct route, so don't simulate unrelated rolling.
      if(scored)continue;
      if(manualMenu&&kind==='object'){
        const advancing=contact?moving:struck;
        if(advancing.potted||advancing.vx===0&&advancing.vy===0&&advancing.rx===0&&advancing.ry===0)return null;
      }else if(contact&&moving.vx===0&&moving.vy===0&&moving.rx===0&&moving.ry===0&&moving.wz===0)return null;
    }
    return scored&&world.termination==='rest'?scored:null;
  }

  function candidate(offset, power, point, kind, exactTip=false) {
    if (Math.abs(offset) >= .995 || !(power > 0)) return null;
    const direct=manualMenu&&kind==='object';
    const angle = cutAim(from,to,direct?radii[strikerId]:config.radius,offset,direct?radii[target.id]:config.radius).angle;
    const hit = firstAimContact(layout,strikerId,angle,config.radius,direct?radii:null);
    if (hit?.id !== target.id) return null;
    const heading = compensateCueHeading(cue,angle,hit.distance,power,point.vertical,point.side,config);
    // A direct in-off with no second contact can be rejected quickly using
    // the pair alone. A two-ball success still needs the entire layout.
    if(kind!=='object'&&active.length>2&&!verify(heading,power,point,kind,true))return null;
    return verify(heading,power,point,kind,false,exactTip);
  }

  const clampPower=n=>Math.round(Math.max(.15,Math.min(MAX_POWER,n))*100)/100;
  const aimed=manualMenu?firstAimContact(layout,strikerId,aim,config.radius,radii):null;
  const preferred=selected??nearest.find(b=>b.id===aimed?.id);
  const directTargets=autoKind==='self'?[]:onlyTarget?[selected]:preferred?[preferred,...nearest.filter(b=>b!==preferred)]:nearest;
  const directOffsets=manualMenu?[0,...[.0025,.005,.01,.015,.02,.025,.03,.035,.04,.05,.06,.075,.09,.12].flatMap(d=>[d,-d])]:
    [0,.005,-.005,.01,-.01,.025,-.025,.05,-.05,.08,-.08];
  // The straight-to-centre pocket line is only a seed. Throw at the first
  // collision and the mouth geometry may favor a slightly different cut.
  // With a blocker on that exact ray, still test neighbouring unobstructed
  // cuts, then require the actual first hit and pot on the full table.
  const directs=directTargets.map(ball=>{
    const goal=[pocket.x,pocket.y];
    let geometry=pocketAim(layout,strikerId,ball.id,goal,config.radius,radii);
    if(geometry.error&&manualMenu)geometry=pocketAim({[strikerId]:from,[ball.id]:layout[ball.id]},strikerId,ball.id,goal,config.radius,radii);
    return {ball,geometry,strength:objectShotStrength(cue,ball,pocket)};
  });
  const preferredPowers=[force,...(force>0?[force+.10,force+.20].map(clampPower):[]),
    ...(auto||manualMenu&&force>0?[1.6,2.1,2.7,3.3,4]:[])];
  const powerChoices=[...new Set(preferredPowers)];
  const centre={side:0,vertical:0};
  const points=(auto||manualMenu)&&(tip.side!==0||tip.vertical!==0)?(auto?[centre,tip]:[tip,centre]):[tip];
  // For the pocket menu, exhaust fixed power on all legal candidates before
  // suggesting a change in force. At each power prefer the player's tip.
  const directAttempts=automaticPower?directs.flatMap(({ball,geometry,strength})=>
    [...new Set(strength.type==='standard'?[...powerChoices,...strength.powers]:[...strength.powers,...powerChoices])].filter(power=>power>=strength.min).map(power=>({ball,geometry,power,min:strength.min}))):manualMenu||selected&&!onlyTarget?powerChoices.flatMap(power=>directs.map(({ball,geometry})=>({ball,geometry,power}))):
    directs.flatMap(({ball,geometry})=>powerChoices.map(power=>({ball,geometry,power})));
  function tryDirect(ball,geometry,power,point,tryCurrent=false,exactTip=false){
    target=ball;to=layout[target.id];
    if(tryCurrent&&(onlyTarget||aimed?.id===ball.id)){
      const exact=verify(aim,power,point,'object',false,exactTip);
      if(exact)return exact;
    }
    if(!geometry.error)for(const delta of directOffsets){
      const adjusted=candidate(geometry.offset+delta,power,point,'object',exactTip);
      if(adjusted)return adjusted;
    }
    return null;
  }
  if(manualMenu&&Number.isFinite(objectCueTipDiameter)){
    const {side,vertical}=automaticObjectStroke(radii[strikerId],objectCueTipDiameter);
    // The menu asks the engine to verify this trainer preset; it is not shown
    // when the ball does not really enter the called pocket with that stroke.
    coached:for(const {ball,geometry,strength} of directs)for(const power of strength.powers){
      const option=tryDirect(ball,geometry,power,{side,vertical:strength.type==='roll'?.20:vertical},true,true);
      if(option&&option.force>=strength.min){plans.object=option;break coached;}
    }
  }
  if(!plans.object)directSearch: for(const {ball,geometry,power,min=0} of directAttempts){
    if(!(power>0))continue;
    for(const point of points){
      const option=tryDirect(ball,geometry,power,point,manualMenu&&power===force);
      if(option&&option.force>=min){plans.object=option;break directSearch;}
    }
  }
  if(plans.object){
    // If a direct option tolerates both small angular changes and avoids the
    // jaws, it is the simplest reliable route for this same selected ball.
    if(auto){
      target=selected;to=layout[target.id];
      const d=Math.hypot(target.x-cue.x,target.y-cue.y);
      plans.object.toleranceHits=[-.003,.003].filter(delta=>verify(plans.object.aim+2*config.radius/d*delta,
        plans.object.force,plans.object.tip,'object')).length;
      if(plans.object.toleranceHits===2&&!plans.object.jaws)return plans;
    }
    onObjectReady?.(plans.object);
  }

  if(autoKind==='object')return plans;

  // Limit an unlocked in-off scan to the three nearest balls to keep the
  // worker responsive. A geometric contact only seeds offsets, not the pair.
  const list=onlyTarget?[selected]:nearest.slice(0,3);
  if(selected&&!list.includes(selected))list.push(selected);
  const current=firstAimContact(layout,strikerId,aim,config.radius);
  if(selected&&!onlyTarget&&current&&nearest.some(b=>b.id===current.id)&&!list.some(b=>b.id===current.id))list.push(nearest.find(b=>b.id===current.id));
  for(const ball of list){
    if(plans.inOffThick&&plans.inOffThin)break;
    target=ball;to=layout[target.id];
    const cross=(target.x-cue.x)*(pocket.y-target.y)-(target.y-cue.y)*(pocket.x-target.x);
    const sign=Math.sign(cross)||1;
    const center=current?.id===target.id?current.offset:null;
    const speeds=[force,clampPower(force*.8),clampPower(force*.65),2.5];
    const tested=new Set();
    function check(offset,power,point,kind){
      const k=[kind,offset,power,point.side,point.vertical].map(x=>typeof x==='number'?x.toFixed(5):x).join('/');
      if(tested.has(k))return null;tested.add(k);
      return candidate(offset,power,point,kind);
    }
    const currentPoint={side:tip.side,vertical:tip.vertical};
    const oneTip = (config.cueTipDiameter ?? .0125) / config.radius;
    const oneAbove = {side:0,vertical:Math.min(.53,oneTip)};
    // Use real combined tip offsets. Left follow/draw are distinct from a
    // horizontal-only spin and are clamped to the same legal strike radius.
    const tipPoint=(side,vertical)=>{
      const [x,y]=tipOffset(side,vertical);return {side:x,vertical:y};
    };
    const followLeft=[tipPoint(-.35,oneAbove.vertical),tipPoint(-.48,.24),tipPoint(-.23,.47)];
    const drawLeft=[tipPoint(-.35,-oneAbove.vertical),tipPoint(-.34,-.42),tipPoint(-.41,-.49),tipPoint(-.21,-.57)];
    const toward=Math.atan2(pocket.y-target.y,pocket.x-target.x);
    const incoming=Math.atan2(target.y-cue.y,target.x-cue.x);
    const backRoute=Math.cos(toward-incoming)<-.10;
    const spread=[.003,-.003];
    function checkTolerance(plan,kind){
      const d=Math.hypot(target.x-cue.x,target.y-cue.y);
      const good=spread.filter(delta=>verify(plan.aim+2*config.radius/d*delta,
        plan.force,plan.tip,kind)).length;
      return {...plan,toleranceHits:good};
    }
    function angledSearch(kind,points,powers,offsets,matchSign){
      let promising=null,checked=0;
      for(const dir of [matchSign,-matchSign])for(const point of points)
        for(const power of powers)for(const off of offsets){
          // A verified shot is kept even if its usable window is small.
          const plan=check(dir*off,power,point,kind);
          if(!plan)continue;
          const trial=checkTolerance(plan,kind);checked++;
          if(!promising||trial.toleranceHits>promising.toleranceHits||
             (trial.toleranceHits===promising.toleranceHits&&trial.jaws<promising.jaws))promising=trial;
          if((trial.toleranceHits===2&&!trial.jaws)||checked===4)return promising;
        }
      return promising;
    }
    const noSide={side:0,vertical:tip.vertical};
    const centerPoint={side:0,vertical:0};
    for(const [kind,offsets] of [['inOffThick',[.5,.4,.58,.3,.2,.1,0]],
      ['inOffThin',[.84,.92,.76,.97,.80,.88,.99]]]){
      if(auto&&plans.inOffThick?.toleranceHits===2&&!plans.inOffThick.jaws)return plans;
      if(plans[kind])continue;
      const shortPowers=backRoute?[3.35,3.15,force,clampPower(force*.85),2.4]:[clampPower(force*.65),clampPower(force*.85),force,2.4,3.15];
      const oldAim=center!==null&&force>0?verify(aim,force,tip,kind):null;
      if(oldAim&&Math.abs(tip.side)>.03){plans[kind]=checkTolerance(oldAim,kind);continue;}
      if(kind==='inOffThin'&&!backRoute)
        plans[kind]=angledSearch(kind,followLeft,shortPowers,[.84,.89,.93,.79,.96,.985],sign);
      if(kind==='inOffThick'){
        plans[kind]=angledSearch(kind,backRoute?drawLeft:[oneAbove],shortPowers,
          backRoute?[.28,.31,.25,.34,.22,.40,.48,.16,.08,.56]:[.428,.415,.44,.47,.51,.55,.39,.33,.28],sign);
      }
      if(kind==='inOffThin'&&backRoute)
        plans[kind]=angledSearch(kind,drawLeft,shortPowers,[.77,.82,.87,.92,.97],sign);
      if(oldAim&&!plans[kind])plans[kind]=checkTolerance(oldAim,kind);
      if(!plans[kind]&&onlyTarget&&!auto&&!backRoute&&kind==='inOffThick'){
        // Half-ball follow also has a right-side family. Probe it explicitly
        // instead of requiring the player to enter a right tip beforehand.
        const rightFollow=followLeft.map(p=>tipPoint(-p.side,p.vertical));
        plans[kind]=angledSearch(kind,rightFollow,[force,3.4,3.9,2.4],
          [.428,.415,.44,.47,.51,.55,.39,.33,.28],sign);
      }
      if(plans[kind])continue;
      const aimOffsets=center===null?[]:[center,center+.008,center-.008,center+.016,center-.016,center+.027,center-.027];
      const narrow=kind==='inOffThick'?[.428,.415,.44,.47]:[.86,.90,.94];
      existing: for(const point of [currentPoint,noSide,centerPoint]){
        for(const power of speeds)for(const off of [...aimOffsets,...narrow.map(x=>sign*x)]){
          plans[kind]=check(off,power,point,kind);
          if(plans[kind]){plans[kind]=checkTolerance(plans[kind],kind);break existing;}
        }
      }
      if(plans[kind])continue;
      const settings=[[force,tip],[2.5,{side:0,vertical:.55}],
        [3.4,{side:0,vertical:.62}],[1.6,{side:0,vertical:.35}],[3,{side:0,vertical:-.55}],
        [clampPower(force*.8),{side:-.5,vertical:tip.vertical}],[clampPower(force*.8),{side:.5,vertical:tip.vertical}]];
      search: for(const [power,point] of settings){
        for(const dir of [sign,-sign])for(const offset of offsets){
          plans[kind]=check(dir*offset,power,point,kind);
          if(plans[kind]){plans[kind]=checkTolerance(plans[kind],kind);break search;}
        }
      }
    }
  }
  if(auto)return plans;
  // The same thick (or thin) in-off can have useful separate stroked
  // alternatives. Show one only when a distinct side-spin mode also pots.
  const key=plans.inOffThick?'inOffThick':plans.inOffThin?'inOffThin':null;
  if(key){
    const first=plans[key];target=nearest.find(b=>b.id===first.targetId);to=layout[target.id];
    const g=firstAimContact(layout,strikerId,first.aim,config.radius);
    const cross=(target.x-cue.x)*(pocket.y-target.y)-(target.y-cue.y)*(pocket.x-target.x);
    const sign=Math.sign(cross)||1;
    const offsets=[g?.offset,...(key==='inOffThick'?[.428,.415,.44,.47,.5]:[.86,.90,.94]).map(x=>x*sign)].filter(Number.isFinite);
    const oneTip=Math.min(.53,(config.cueTipDiameter??.0125)/config.radius);
    const points=[...(Math.abs(first.tip.side)>.03?[{side:0,vertical:tip.vertical},{side:0,vertical:0}]:[]),{side:0,vertical:oneTip},{side:-.35,vertical:oneTip},
      {side:-.34,vertical:-.42},{side:.35,vertical:oneTip},
      {side:0,vertical:tip.vertical},{side:-.5,vertical:tip.vertical},{side:.5,vertical:tip.vertical}]
      .filter(q=>Math.abs(q.side-first.tip.side)>.05||Math.abs(q.vertical-first.tip.vertical)>.05);
    const powers=[force,first.force,clampPower(force*.8),clampPower(force*.65)];
    alternate: for(const point of points)for(const power of powers)for(const off of offsets){
      for(const delta of [0,.008,-.008,.016,-.016]){
        const trial=candidate(off+delta,power,point,key);
        if(trial){
          const d=Math.hypot(target.x-cue.x,target.y-cue.y);
          plans.inOffAlternate={...trial,toleranceHits:[-.003,.003].filter(delta=>
            verify(trial.aim+2*config.radius/d*delta,trial.force,trial.tip,key)).length};
          break alternate;
        }
      }
    }
  }
  return plans;
}

// The tip's right side is clockwise from the travel direction on the top
// view (+y down). A pocket clockwise from the line of centres calls for a
// right tip for running side, and a left tip for reverse. This is a label
// for the selected in-off, not the "running" state at a later cushion.
export function pocketSpinSide(cue, target, pocket){
 const dx=target.x-cue.x,dy=target.y-cue.y,px=pocket.x-target.x,py=pocket.y-target.y;
 const length=Math.hypot(dx,dy)*Math.hypot(px,py);
 const cross=dx*py-dy*px;
 return length>0&&Math.abs(cross)>1e-6*length?Math.sign(cross):0;
}
const SELF_MODES=['inOffNoSide','inOffReverse','inOffRunning'];
const limitPower=power=>Math.round(Math.max(.15,Math.min(MAX_POWER,power))*100)/100;
export function planPocketSelfModes({balls, strikerId, targetId, pocketId, gameKey,
 force, tip, aim, physicsOptions={}, selfModes=SELF_MODES},onModeReady){
 const result=Object.fromEntries(SELF_MODES.map(kind=>[kind,null]));
 if(gameKey==='pool'||!Array.isArray(balls)||!Number.isFinite(aim)||!Number.isFinite(force)
    ||!Number.isFinite(tip?.side)||!Number.isFinite(tip?.vertical))return result;
 const active=balls.filter(b=>!b.potted);
 const cue=active.find(b=>b.id===strikerId);
 const config={...MODEL,...physicsOptions,recordTrails:false,recordVisuals:false};
 const pocket=pocketGeometry(config).find(p=>p.id===pocketId);
 const radius=b=>b.radius>0?b.radius:config.radius;
 if(!cue||!pocket)return result;
 const layout=Object.fromEntries(active.map(b=>[b.id,[b.x,b.y]]));
 const radii=Object.fromEntries(active.map(b=>[b.id,radius(b)]));
 const aimed=firstAimContact(layout,strikerId,aim,config.radius,radii);
 // Selecting only the pocket must not discard the actual ball in the
 // player's aim. An explicitly selected target still takes priority.
 targetId=targetId??aimed?.id;
 const target=active.find(b=>b.id===targetId);
 if(!target||cue===target)return result;
 const gap=Math.hypot(target.x-cue.x,target.y-cue.y),diameter=radius(cue)+radius(target);
 if(gap<diameter-1e-8)return result;
 const from=layout[strikerId],to=layout[targetId];
 const tangentSign=pocketSpinSide(cue,target,pocket);
 const direction=Math.atan2(target.y-cue.y,target.x-cue.x);
 const bearing=Math.atan2(pocket.y-target.y,pocket.x-target.x)-direction;
 const goalOffset=Math.max(.08,Math.min(.975,Math.abs(Math.cos(bearing))));
 const towardSign=tangentSign||1;
 const back=Math.cos(bearing)<-.08;
 const powers=[...new Set([force,force*.82,force*1.14,2.1,2.65,3.35,1.55,3.9,1.1,4.4].map(limitPower))];
 const mainPowers=powers.slice(0,5);
 // A near-rail object can rebound into the striker immediately after the
 // first hit. This is a verified two-ball kiss, not a free carom or bank
 // of the cue ball. Enable a bounded search only for that geometry.
 const cornerLongRail=pocket.id==='TL'||pocket.id==='TR'?target.y:
   pocket.id==='BL'||pocket.id==='BR'?config.height-target.y:Infinity;
 const cushionKiss=cornerLongRail<=diameter+.010&&Math.abs(pocket.x-target.x)>.20;
 const offsetSeeds=[...(aimed?.id===targetId?[aimed.offset]:[]),
   ...[.428,.5,goalOffset,.32,.6,.73,.86,.94,.18,.08,.985,0].map(x=>towardSign*x)];
 const point=(side,vertical)=>{
   const [x,y]=tipOffset(side,vertical);
   return {side:x,vertical:y};
 };
 const orderVert=back?[-.42,-.50,0,.37,.52,-.22,.18]:[.37,.52,0,-.42,.18,-.22,-.52];

 function probe(angle,power,q,sign,pairOnly,near=false,kiss=false){
   const w=makeWorld(pairOnly?[cue,target]:active,config);
   strike(w,strikerId,angle,power,q.vertical,q.side);
   const moving=w.balls.find(b=>b.id===strikerId);
   let contact=false,jaws=0,cursor=0,miss=Infinity,impactAt=0,objectRebounded=false,recontact=false;
   // The short rejected pair paths are cheap; the accepted route must
   // still pot on the full layout with the specified ball as first contact.
   const maxSeconds=5.5;
   while(w.running&&w.time<maxSeconds){
     step(w);
     for(;cursor<w.events.length;cursor++){
       const e=w.events[cursor];
       if(kiss&&e.kind==='rail'&&contact&&e.ids.includes(targetId)&&e.time-impactAt<=.10
          &&Math.abs(e.ny)>.99&&Math.sign(e.ny)===(pocket.y<config.height/2?1:-1))
         objectRebounded=true;
       if(!e.ids.includes(strikerId)){
         if(kiss&&e.kind==='pocket')return {miss};
         if(kiss&&contact&&e.kind==='ball'&&e.ids.includes(targetId)&&!recontact)return {miss};
         continue;
       }
       if(e.kind==='ball'){
         if(!e.ids.includes(targetId))return {miss};
         if(contact){
           if(!kiss||!objectRebounded||recontact||e.time-impactAt>.10)return {miss};
           recontact=true;
         }else{
           if(sign&&Math.sign(e.before[strikerId].wz)!==-sign)return {miss};
           contact=true;impactAt=e.time;
         }
       }
       if(e.kind==='jaw'&&contact){
         if(kiss&&e.pocket!==pocketId)return {miss};
         jaws++;
       }
       if(e.kind==='rail')return {miss};
       if(e.kind==='pocket'){
         if(contact&&(!kiss||recontact)&&e.pocket===pocketId)return {plan:{aim:angle,force:power,tip:q,targetId,jaws,...(kiss?{cushionKiss:true}:{})}};
         return {miss};
       }
     }
     if(contact&&near)miss=Math.min(miss,(moving.x-pocket.x)**2+(moving.y-pocket.y)**2);
     if(contact&&moving.vx===0&&moving.vy===0&&moving.rx===0&&moving.ry===0)return {miss};
   }
   return {miss};
 }
 const requested=SELF_MODES.filter(kind=>selfModes?.includes(kind));
 for(const kind of requested){
   const sign=kind==='inOffNoSide'?0:kind==='inOffRunning'?tangentSign:-tangentSign;
   if(kind!=='inOffNoSide'&&!sign){onModeReady?.(kind,null);continue;}
   const q0=point(tip.side,tip.vertical);
   const points=sign?[
     ...(Math.sign(q0.side)===sign&&Math.abs(q0.side)>=.07?[q0]:[]),
     // Current vertical first if there is genuinely selected side, then
     // follow or draw according to the shape. Lower & right is not forced.
     ...orderVert.map(v=>point(sign*.35,v)),
     ...[.22,.50,.12,.58].flatMap(a=>[orderVert[0],orderVert[1],0,-.35,.35].map(v=>point(sign*a,v)))
   ]:[point(0,tip.vertical),...orderVert.map(v=>point(0,v)),point(0,.63),point(0,-.63)];
   const tested=new Set(),nearMisses=[];
   let best=null,successes=0;
   function tryIt(offset,power,q,collect=false,actualAim,kiss=false){
     if(tested.size>=1050||Math.abs(offset)>=.995)return false;
     const key=[offset,power,q.side,q.vertical,actualAim].map(x=>x?.toFixed(5)??'auto').join('/')+(kiss?'/kiss':'');
     if(tested.has(key))return false;
     tested.add(key);
     const shot=cutAim(from,to,radius(cue),offset,radius(target)).angle;
     const ghost=firstAimContact(layout,strikerId,shot,config.radius,radii);
     if(ghost?.id!==targetId)return false;
     const angle=actualAim??compensateCueHeading(cue,shot,ghost.distance,power,q.vertical,q.side,config);
     const limited=config.railCueAssist?accessibleTip(cue,angle,q.side,q.vertical,config):q;
     if(sign&&Math.abs(limited.side)<.07)return false;
     const cap=config.railPowerLimit?tightRailPower(cue,angle,q.side,config,MAX_POWER):MAX_POWER;
     const launch=power>cap?Math.floor(cap*100)/100:power;
     const pair=active.length>2;
     const trial=probe(angle,launch,q,sign,pair,collect,kiss);
     if(!trial.plan){
       // Refine angularly close approaches before using the broad fallback.
       if(collect&&trial.miss<.0196){
         nearMisses.push({offset,power,q,miss:trial.miss,kiss});
         nearMisses.sort((a,b)=>a.miss-b.miss);
         if(nearMisses.length>16)nearMisses.length=16;
       }
       return false;
     }
     const plan=pair?probe(angle,launch,q,sign,false,false,kiss).plan:trial.plan;
     if(!plan)return false;
     plan.toleranceHits=[-.003,.003].filter(delta=>
       probe(angle+diameter/gap*delta,launch,q,sign,false,false,kiss).plan).length;
     if(!best||plan.toleranceHits>best.toleranceHits||
        (plan.toleranceHits===best.toleranceHits&&plan.jaws<best.jaws))best=plan;
     return (++successes>=4)||(plan.toleranceHits===2&&!plan.jaws);
   }
   search: {
     if(aimed?.id===targetId&&Math.sign(q0.side)===sign&&(!sign||Math.abs(q0.side)>=.07)
       &&tryIt(aimed.offset,limitPower(force),q0,true,aim))break search;
     if(cushionKiss&&sign===-tangentSign&&sign){
       const v0=Math.max(.33,q0.vertical), kissPoints=[
         point(sign*.40,.40),point(sign*.52,.39),point(sign*.45,.45),point(sign*.39,.51),
         ...(Math.sign(q0.side)===sign?[point(q0.side,v0)]:[])
       ];
       // Sample finer cuts for the immediate return off the rubber. A coarse
       // pass often steps across the viable jaw opening entirely.
       for(const power of [MAX_POWER,4.28,4.06])for(const q of kissPoints)
         for(const d of [0,-.005,.005,-.010,.010,-.016,.016,-.025,.025,-.04,.04,-.06,.06])
           if(tryIt(towardSign*(.642+d),power,q,true,undefined,true))break search;
       for(const {offset,power,q,kiss} of nearMisses.slice())if(kiss)
         for(const d of [-.002,.002,-.004,.004,-.008,.008,-.015,.015])
           if(tryIt(offset+d,power,q,false,undefined,true))break search;
       if(best)break search;
     }
     for(const q of points.slice(0,sign?8:points.length))
       for(const power of mainPowers)for(const off of offsetSeeds)
         if(tryIt(off,power,q,true))break search;
     for(const {offset,power,q,kiss} of nearMisses.slice())if(!kiss)
       for(const spread of [.012,-.012,.025,-.025,.045,-.045,.066,-.066,.006,-.006])
         if(tryIt(offset+spread,power,q))break search;
     for(const q of points)for(const power of powers)for(const off of offsetSeeds){
       if(tryIt(-off,power,q)||tryIt(off,power,q))break search;
       if(tested.size>=1050)break search;
     }
   }
   result[kind]=best;
   onModeReady?.(kind,best);
 }
 return result;
}

// Automatic aim is limited to the ball the player actually double-clicked.
// A pocket is viable only when a simulation pots the intended ball.
export function sortedBallPockets(target,physicsOptions={}){
 if(!target||!Number.isFinite(target.x)||!Number.isFinite(target.y))return [];
 return pocketGeometry({...MODEL,...physicsOptions}).sort((a,b)=>
   Math.hypot(a.x-target.x,a.y-target.y)-Math.hypot(b.x-target.x,b.y-target.y));
}
export function planBallAutoAim(args,onPocket){
 const target=args.balls?.find(b=>b.id===args.targetId&&!b.potted);
 if(!target||target.id===args.strikerId)return null;
 const pockets=sortedBallPockets(target,args.physicsOptions);
 const complexity=kind=>kind==='object'?0:kind==='inOffThin'?2:1;
 const score=(kind,plan)=>4*(plan.toleranceHits??0)-Math.min(plan.jaws??0,4)
  -.5*complexity(kind)-.1*Math.abs(plan.force-args.force);
 const passes=args.preference==='object'?['object','self']:args.preference==='self'?['self']:['either'];
 for(const autoKind of passes)for(const pocket of pockets){
  onPocket?.(pocket.id);
  const plans=planPocketShots({...args,pocketId:pocket.id,onlyTarget:true,auto:true,autoKind});
  const options=Object.entries(plans).filter(([,p])=>p).sort(([ak,a],[bk,b])=>score(bk,b)-score(ak,a));
  if(options.length){const [kind,plan]=options[0];return {pocketId:pocket.id,kind,plan};}
 }
 return null;
}
