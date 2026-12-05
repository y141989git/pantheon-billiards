import {pocketAim} from './physics-russian.js?v=236';
import {hangingBalls} from './shot-outcome.js?v=151';
const point=e=>Number.isFinite(e?.x)&&Number.isFinite(e?.y)?[e.x,e.y]:null;
const dist=(a,b)=>a&&b?Math.hypot(a[0]-b[0],a[1]-b[1]):Infinity;
function shotGoals(shot){
 const i=shot?.intent;
 if(i?.ball&&i.pocket)return [{id:i.ball,pocket:i.pocket}];
 return Array.isArray(i?.nominal)?i.nominal.filter(x=>x.id&&x.pocket):[];
}
// Measure overlap from the executed approach vector and centres at the first
// ball collision; never use the position of rolling balls as a new aim.
export function firstShotContact(world,striker){
 const event=world?.events?.find(e=>e.kind==='ball'&&e.ids?.includes(striker));
 if(!event)return null;
 const target=event.ids.find(k=>k!==striker),a=event.centers?.[striker],b=event.centers?.[target],v=event.before?.[striker];
 const speed=Math.hypot(v?.vx??0,v?.vy??0),radius=world.c?.radius??.034;
 const radiusOf=id=>world.balls?.find(b=>b.id===id)?.radius??radius;
 const diameter=radiusOf(striker)+radiusOf(target);
 const cut=a&&b&&speed>.01&&diameter>0?Math.max(-1,Math.min(1,-(v.vx*(b[1]-a[1])-v.vy*(b[0]-a[0]))/(speed*diameter))):null;
 return {event,target,cut:Number.isFinite(cut)?cut:null};
}

// A near-pocket failure can be reviewed without a called pocket or a
// completed preview. This identifies an observed event, not an intention.
function observedNearPocket(world,shot,hit){
 const ids=new Set([shot.striker,shot.target,hit?.ids?.find(id=>id!==shot.striker)]);
 const events=world.events??[],pockets=world.pockets??[];
 for(const kind of ['jaw','rail'])for(const event of events){
  if(event.kind!==kind||hit&&event.time<hit.time)continue;
  const id=event.ids?.[0];if(!id||!ids.has(id)||events.some(e=>e.kind==='pocket'&&e.ids?.includes(id)))continue;
  const near=kind==='jaw'?pockets.find(p=>p.id===event.pocket):pockets
   .map(p=>({p,d:dist(point(event),[p.x,p.y])})).filter(x=>x.d<=.16).sort((a,b)=>a.d-b.d)[0]?.p;
  if(near)return {id,pocket:near.id};
 }
 if(world.termination==='rest'){
  const r=world.c?.radius??.034;
  for(const ball of world.balls??[]){
   if(!ids.has(ball.id)||ball.potted||!(ball.distance>r*.5))continue;
   const near=pockets.map(p=>({p,d:dist(point(ball),[p.x,p.y])}))
    .filter(x=>x.d<=r*2.7).sort((a,b)=>a.d-b.d)[0]?.p;
   if(near)return {id:ball.id,pocket:near.id};
  }
 }
 return null;
}
export function diagnoseMiss(world,shot){
 if(!world||!['exact','realistic'].includes(shot?.reality))return null;
 const events=world.events??[],goals=shotGoals(shot);
 // Prefer the selected object when the preview predicts more than one pot.
 const misses=goals.filter(g=>!events.some(e=>e.kind==='pocket'&&e.ids?.includes(g.id)&&e.pocket===g.pocket));
 const contact=firstShotContact(world,shot.striker),hit=contact?.event,cut=contact?.cut??null;
 const guessed=shot.reviewIntent?.ball&&shot.reviewIntent?.pocket?{id:shot.reviewIntent.ball,pocket:shot.reviewIntent.pocket}:null;
 const want=misses.find(g=>g.id===shot.target)??misses[0]??(!goals.length?
  observedNearPocket(world,shot,hit)??(guessed&&!events.some(e=>e.kind==='pocket'&&e.ids?.includes(guessed.id)&&e.pocket===guessed.pocket)?guessed:null):null);
 const p=world.pockets?.find(x=>x.id===want?.pocket);if(!p)return null;
 const pocket=[p.x,p.y],id=want.id,striker=shot.striker,has=(e,k)=>e.ids?.includes(k);
 // The first measured collision is relevant only to this ball/pocket.
 // A different ball hit first is not a measurement of the intended shot.
 const expectedTarget=shot.expectedTarget??shot.target;
 const intendedPartner=id===striker?expectedTarget:id;
 const relevantContact=!!contact&&(!intendedPartner||contact.target===intendedPartner);
 const actual=relevantContact?cut:null;
 const nominal=Number.isFinite(shot.expectedCut)&&expectedTarget&&expectedTarget===intendedPartner
  ?shot.expectedCut:null;
 const overlap=v=>Math.max(0,Math.min(100,Math.round((1-Math.abs(v))*100)));
 const cutPercent={planned:nominal===null?null:overlap(nominal),actual:actual===null?null:overlap(actual)};
 const difference=actual===null||nominal===null?0:Math.abs(actual)-Math.abs(nominal);
 const cutText=cutPercent.actual===null
  ?(cutPercent.planned===null?'':'Резка: задано '+cutPercent.planned+'% · при ударе не измерена.')
  :cutPercent.planned===null?'Фактическая резка: '+cutPercent.actual+'%.':
   'Резка: задано '+cutPercent.planned+'%, при ударе '+cutPercent.actual+'%'+(Math.abs(difference)>.025?(difference>0?' (тоньше)':' (толще)'):'')+'.';
 const result=(reason,e=null,at=pocket,kind=null,more='')=>({id,pocket:want.pocket,reason,kind,cutPercent,
  detail:[cutText,more].filter(Boolean).join(' '),center:at,time:Number.isFinite(e?.time)?e.time:null,contactTime:hit?.time??0});
 const wrong=events.find(e=>e.kind==='pocket'&&has(e,id));
 if(wrong)return result('Шар ушёл в другую лузу.',wrong,point(wrong)??pocket);
 const hung=hangingBalls(world).find(ball=>ball.id===id);
 if(hung)return result('Шар качнулся на губках и остался в створе лузы.',hung.jaw,point(hung),'hang');
 const contactNear=events.filter(e=>(e.kind==='jaw'||e.kind==='rail')&&has(e,id)&&(!hit||e.time>=hit.time)&&dist(point(e),pocket)<.46);
 const off=e=>(e.x-p.x)*p.tx+(e.y-p.y)*p.ty;
 const jaw=contactNear.find(e=>e.kind==='jaw'&&e.pocket===p.id);
 if(jaw){
  const v=jaw.before?.[id],speed=Math.hypot(v?.vx??0,v?.vy??0);
  const approach=hit?.centers?.[id]??hit?.centers?.[striker]??(speed>.01?[jaw.x-.12*v.vx/speed,jaw.y-.12*v.vy/speed]:null);
  const left=[p.x-p.tx*p.m,p.y-p.ty*p.m],right=[p.x+p.tx*p.m,p.y+p.ty*p.m];
  const l=dist(approach,left),r=dist(approach,right);
  const face=e=>Number.isFinite(l+r)&&Math.abs(l-r)>.012?((off(e)<0)===(l<r)?'ближнюю':'дальнюю'):(off(e)<0?'левую':'правую');
  const jaws=contactNear.filter(e=>e.kind==='jaw'&&e.pocket===p.id);
  const final=point(world.balls?.find(b=>b.id===id)),radius=world.c?.radius??.034;
  const escaped=final&&((final[0]-p.x)*p.nx+(final[1]-p.y)*p.ny<-radius*.45||dist(final,pocket)>radius*2.7);
  const contacts=jaws.length>1?'Касания по порядку: '+jaws.slice(0,6).map(face).join(' → ')+(jaws.length>6?' → …':'')+'.':'';
  return result('Шар ударился в '+face(jaw)+' губку'+(escaped?' и вышел из створа.':' и не упал.'),jaw,pocket,'jaw',contacts);
 }
 const rail=contactNear.find(e=>e.kind==='rail');
 if(rail){
  const long=Math.abs(rail.ny??0)>=Math.abs(rail.nx??0);
  // A pocket's tangent follows its own orientation; at BM it points
  // left on the table. Use table axes when speaking about screen sides.
  const along=long?rail.x-p.x:rail.y-p.y;
  const side=Math.abs(along)>(world.c?.radius??.034)*.7?
   (long?(along<0?' левее':' правее'):(along<0?' выше':' ниже'))+' лузы':' рядом с лузой';
  const face=long?'длинный':'короткий';
  return result('Шар попал в '+face+' борт'+side+'.',rail,pocket,'miss');
 }
 if(!hit&&id!==striker)return result('Биток не коснулся прицельного шара.');
 if(hit&&id!==striker&&!has(hit,id))return result('Первым биток задел другой шар.',hit,point(hit)??pocket);
 const trail=world.trails?.[id]?.flatMap(leg=>leg.points)??[];
 const close=trail.reduce((best,q)=>dist(q,pocket)<dist(best,pocket)?q:best,null);
 const body=world.balls?.find(b=>b.id===id),final=point(body);
 if(world.termination==='rest'&&final&&body.distance>(world.c?.radius??.034)*.5&&
     dist(final,pocket)<=(world.c?.radius??.034)*2.7)
   return result('Шар остановился у створа, не упав.',{time:world.time},final,'near');
 if(close&&dist(close,pocket)<.24){
  const u=(close[0]-p.x)*p.tx+(close[1]-p.y)*p.ty;
  if(Math.abs(u)>Math.max(.018,(p.m??.036)-(world.c?.radius??.034)))return result('Шар прошёл '+(u<0?'левее':'правее')+' створа лузы.');
 }
 if(final&&dist(final,pocket)>.10&&world.termination!=='time-limit')return result('Шар остановился, не дойдя до лузы.');
 return result('Шар не упал. Однозначной причины по событиям удара нет.');
}

// A geometric call only describes where the guide was pointing. It does not
// declare a nominal pot, and never supplies a fluke or a collision reason.
export function suggestedReviewPocket(from,direction,end,pockets){
 const [x,y]=from??[],[dx,dy]=direction??[],length=Math.hypot(dx,dy);
 if(![x,y,dx,dy].every(Number.isFinite)||length<1e-8)return null;
 if(end?.kind==='pocket'&&end.id)return end.id;
 const ux=dx/length,uy=dy/length,limit=dist(from,end?.point);
 if(!Number.isFinite(limit))return null;
 const candidates=pockets.map(p=>{
  const x1=p.x-x,y1=p.y-y;
  return {p,along:x1*ux+y1*uy,off:Math.abs(ux*y1-uy*x1)};
 }).filter(({p,along,off})=>along>0&&along<=limit+.11&&off<=p.m+.008);
 return candidates.sort((a,b)=>a.along-b.along)[0]?.p.id??null;
}


// Keep the rail label short and keep missing measurements distinct from zero overlap.
export function railMissCutLabel(info,compact=false){
 const {planned,actual}=info?.cutPercent??{},before=Number.isFinite(planned),after=Number.isFinite(actual);
 if(!before&&!after)return '';
 if(compact&&before&&after)return 'Резка '+planned+'% → '+actual+'%';
 return 'Резка: '+[before?'задано '+planned+'%':'',
  after?'при ударе '+actual+'%':compact?'нет замера':'при ударе не измерена'].filter(Boolean).join(' · ');
}


// A retry badge needs a known calling pocket: the nearest observed rail/jaw
// alone is sufficient for replay, but is not evidence of the player's goal.
export function trainingRetryGoal(shot){
 if(!shot)return null;
 if(shot.retryGoal)return shot.retryGoal;
 const striker=shot.striker,partner=shot.expectedTarget??shot.target;
 const calledPartner=shot.goalTarget??partner;
 const called=shot.goalPocket&&calledPartner?
  {id:shot.goalKind==='self'?striker:calledPartner,pocket:shot.goalPocket}:null;
 const intent=shot.intent?.ball&&shot.intent?.pocket?{id:shot.intent.ball,pocket:shot.intent.pocket}:null;
 const nominal=(Array.isArray(shot.intent?.nominal)?shot.intent.nominal:[]).filter(g=>g?.id===partner||g?.id===striker);
 const geom=shot.reviewIntent?.ball&&shot.reviewIntent?.pocket?{id:shot.reviewIntent.ball,pocket:shot.reviewIntent.pocket}:null;
 const predicted=nominal.length===1&&nominal[0].id===(shot.goalKind==='self'?striker:partner)?nominal[0]:null;
 const goal=called??intent??geom??predicted;
 return goal?.id&&goal.pocket?{id:goal.id,pocket:goal.pocket,striker,
  partner:goal.id===striker?(shot.goalTarget??partner):goal.id}:null;
}

export function trainingRetryCut(world,shot,start){
 const goal=trainingRetryGoal(shot),p=world?.pockets?.find(p=>p.id===goal?.pocket);
 if(!p||!goal.partner)return null;
 const {id,striker,partner}=goal,events=world.events??[];
 const on=e=>e.ids?.includes(id),pots=events.filter(e=>e.kind==='pocket'&&on(e));
 if(pots.some(e=>e.pocket===p.id))return null;
 const contact=firstShotContact(world,striker),hit=contact?.event;
 const cut=contact?.target===partner?contact.cut:null;
 const prefix=Number.isFinite(cut)?'Прошлая резка: '+Math.round((1-Math.abs(cut))*100)+'%':'Прошлая резка не измерена';
 const tag=reason=>({...goal,text:prefix+(reason?' · '+reason:'')});
 if(pots.length)return tag('другая луза');
 if(!hit)return tag('не было касания');
 if(contact.target!==partner)return tag('первым задет другой шар');
 if(events.some(e=>e.kind==='cueContact'))return tag('шар задел кий');
 const contacts=events.slice(events.indexOf(hit)+1).filter(on),jaw=contacts.find(e=>e.kind==='jaw'&&e.pocket===p.id);
 if(jaw)return tag(hangingBalls(world).some(b=>b.id===id)?'остался на губках':'касание губки');
 const rail=contacts.find(e=>['rail','jaw','ball'].includes(e.kind));
 const r=world.c?.radius??.034;
 if(!rail){
  const ball=world.balls?.find(b=>b.id===id),where=point(ball);
  return tag(world.termination==='rest'&&where&&dist(where,[p.x,p.y])>.10?'не дошёл до лузы':null);
 }
 const from=hit.centers?.[id],cue=hit.centers?.[striker],v=hit.after?.[id],at=point(rail);
 // Only a direct object shot supports this inference. Compare the signed
 // measurement with the unobstructed center route and require both the impact
 // normal and departing velocity to agree with the first observed rail miss.
 if(id===striker||!Number.isFinite(cut)||!from||!cue||!v||rail.kind!=='rail'||!at||
   dist(at,[p.x,p.y])>.46||events.slice(0,events.indexOf(hit)).some(e=>e.ids?.includes(striker)))return tag(null);
 const radii=Object.fromEntries((world.balls??[]).map(b=>[b.id,b.radius??r]));
 const desired=pocketAim(start??{},striker,id,[p.x,p.y],r,radii);
 if(desired.error||Math.abs(desired.offset)>.025&&desired.offset*cut<0)return tag(null);
 const need=[p.x-from[0],p.y-from[1]],l=Math.hypot(...need),speed=Math.hypot(v.vx,v.vy);
 if(l<r||speed<.01)return tag(null);
 const projection=(x,y)=>(need[0]*y-need[1]*x)/l;
 const miss=projection(at[0]-p.x,at[1]-p.y);
 const diverge=projection(v.vx,v.vy)/speed;
 const normal=projection(from[0]-cue[0],from[1]-cue[1]);
 const delta=Math.abs(cut)-Math.abs(desired.offset);
 if(Math.abs(miss)>Math.max(.018,(p.m??r)-r)&&miss*diverge>0&&miss*normal>0&&Math.abs(delta)>.025)
  return tag(delta>0?'перерезал':'недорезал');
 return tag(null);
}
