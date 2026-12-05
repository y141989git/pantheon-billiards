import {defaultReplayMarkStyle,makeReplayMark,paintReplayMark,REPLAY_MARK_SLOTS,replayBallMarks} from './replay-ball-marks.js?v=285';
import {projectSideMarker} from './side-projection.js?v=distance-units';

const TAU=2*Math.PI,MIN_SPEED=.02,MIN_SPIN=.075;
const finite=(...n)=>n.every(Number.isFinite);

// The solver stores R·omega in rx/ry/wz. rx/ry express the velocity at
// which that horizontal rotation would roll; their projection on velocity
// distinguishes forward from backspin without reading a moving image.
export function sideSpinFrame(ball,setupHeading=0){
 if(!ball)return null;
 const {vx,vy,rx,ry,wz,radius,q}=ball;
 const speed=finite(vx,vy)?Math.hypot(vx,vy):null;
 const heading=speed>=MIN_SPEED?Math.atan2(vy,vx):Number.isFinite(setupHeading)?setupHeading:0;
 const orientation=Array.isArray(q)&&q.length===4&&finite(...q)&&Math.abs(Math.hypot(...q)-1)<.02?q:null;
 if(!finite(rx,ry,wz,radius)||radius<=0)return {speed,heading,orientation,kind:'unknown'};
 const k=TAU*radius,u=Math.cos(heading),v=Math.sin(heading);
 const sliding=speed>=MIN_SPEED?Math.hypot(vx-rx,vy-ry)>.015:null;
 const longitudinal=speed>=MIN_SPEED?(rx*u+ry*v)/k:null;
 const cross=speed>=MIN_SPEED?(-rx*v+ry*u)/k:null;
 const side=wz/k,total=Math.hypot(rx,ry,wz)/k;
 const roll=Math.abs(longitudinal)>=MIN_SPIN,across=Math.abs(cross)>=MIN_SPIN,sideways=Math.abs(side)>=MIN_SPIN;
 const kind=total<MIN_SPIN?'none':speed===null?'unknown':speed<MIN_SPEED?'stationary':
  roll&&(sideways||across)||sideways&&across?'mixed':across?'diagonal':sideways?'side':roll?(longitudinal>0?'forward':'back'):'none';
 return {speed,heading,orientation,longitudinal,cross,side,total,kind,sliding};
}

const SIDE_WIDTH=228,CLOTH_Y=83,CENTER=127,ORB_RADIUS=24,TOP_CENTER=48;
const norm=(value,lo,hi)=>Math.max(lo,Math.min(hi,value));
const coordinates=b=>!!b&&finite(b.x,b.y,b.radius)&&b.radius>0;
const isFlightBall=b=>coordinates(b)&&!b.potted;

function firstContact(world,view,striker){
 const event=!view.pre&&world.events?.find(e=>e.kind==='ball'&&e.ids?.includes(striker)&&
  (!Number.isFinite(world.time)||e.time<=world.time+1e-8));
 if(event)return {id:event.ids.find(id=>id!==striker),time:event.time,reached:true};
 const marker=view.confirmedContact??view.contactFrame?.marker;
 const known=(view.knownEvents??view.timeline?.events)?.find(e=>e.kind==='ball'&&e.ids?.includes(striker));
 return {id:known?.ids.find(id=>id!==striker)??marker?.target??(view.snap.expectedTarget||view.snap.target||view.snap.goalTarget),
  time:known?.time??marker?.time,reached:false};
}

// Frame-local contact is causal, while the auto selection may use the
// confirmed outcome of the complete replay. A predicted target or an intended
// svoyak never switches the tracked ball on its own.
export function resolveReplayFollow(world,view,mode='auto'){
 const striker=view.snap.striker,contact=firstContact(world,view,striker);
 const cue=world.balls.find(b=>b.id===striker),object=world.balls.find(b=>b.id===contact.id&&b.id!==striker);
 const cuePot=events=>events?.some(e=>e.kind==='pocket'&&e.ids?.[0]===striker);
 const cueScored=cue?.potted||cuePot(view.knownEvents)||cuePot(view.timelineComplete?view.timeline?.events:null)||
  cuePot(world.events)||(view.resolution?.kind==='pocket'&&view.resolution.id===striker);
 const followObject=!view.pre&&contact.reached&&mode!=='cue'&&object&&(mode==='object'||!cueScored);
 const ball=(followObject?object:cue)??null;
 return {ball,contact,striker,followed:ball?.id??''};
}

// An orthographic camera that looks across the original cue axis. Tilt
// about that axis only if the strictly horizontal view hides a genuinely
// distinct ball. This reveals the real lateral separation without inventing
// a screen-space displacement or modifying either trajectory.
export function contactCameraPitch(dx,dy,sum){
 if(!finite(dx,dy,sum)||sum<=0||Math.abs(dy)<.12)return 0;
 const actual=Math.hypot(dx,dy),need=Math.min(actual,sum+1.15)-.22;
 if(Math.abs(dx)>=need)return 0;
 return Math.asin(norm(Math.sqrt(Math.max(0,need*need-dx*dx))/Math.abs(dy),0,1));
}
function elevateMarker(point,sin,cos){
 return {x:point.x,y:point.y*cos+point.depth*sin,depth:point.depth*cos-point.y*sin};
}

export function sideReplayScene(world,view,mode='auto'){
 const {ball,striker,contact,followed}=resolveReplayFollow(world,view,mode);
 const cue=world.balls.find(b=>b.id===striker);
 const target=world.balls.find(b=>b.id===contact.id&&b.id!==striker);
 const heading=[view.sightAngle,view.snap.heading,view.execution?.angle].find(Number.isFinite)??0;
 const u=Math.cos(heading),v=Math.sin(heading);
 const position=b=>({forward:b.x*u+b.y*v,depth:b.x*v-b.y*u});
 const cueReady=!!view.pre&&!view.execution?.handThrow&&coordinates(cue)&&view.beforeTip;
 const striking=!view.pre&&!view.execution?.handThrow&&coordinates(view.sideCueOrigin)&&world.time<=.014;
 const cueOrigin=cueReady?cue:striking?view.sideCueOrigin:null;
 const scale=ORB_RADIUS/(world.c?.radius||view.radii?.[striker]||cue?.radius||.0335);
 // Free aim clears the target if the ray narrowly misses; still show a
 // nearby real ball, rather than silently deleting it from the side camera.
 const neighbor=ball===cue&&!target&&coordinates(cue)?world.balls.reduce((nearest,b)=>{
  if(b===cue||!isFlightBall(b))return nearest;
  const distance=Math.hypot(b.x-cue.x,b.y-cue.y);
  return distance<.26&&(!nearest||distance<nearest.distance)?{ball:b,distance}:nearest;
 },null)?.ball:null;
 const other=ball===cue?target??neighbor:cue;
 const forward=coordinates(ball)?position(ball).forward:0;
 const fade=ball&&ball!==cue&&Number.isFinite(contact.time)?norm((world.time-contact.time)/.11,0,1):1;
 const ease=fade*fade*(3-2*fade);
 const camera=ease<1&&coordinates(cue)?position(cue).forward+(forward-position(cue).forward)*ease:forward;
 const focusPosition=isFlightBall(ball)?position(ball):null;
 const otherPosition=isFlightBall(other)?position(other):null;
 const otherX=otherPosition?CENTER-(otherPosition.forward-camera)*scale:NaN;
 const otherFits=otherPosition&&otherX+other.radius*scale>=3&&otherX-other.radius*scale<=225;
 const dx=focusPosition&&otherFits?(otherPosition.forward-focusPosition.forward)*scale:0;
 const dy=focusPosition&&otherFits?(otherPosition.depth-focusPosition.depth)*scale:0;
 // An object across the other side of the table is not in this close lens,
 // even if its horizontal component happens to fit the image.
 const depthFits=otherFits&&(!focusPosition||Math.abs(dy)<3.8*ORB_RADIUS);
 const radiusSum=focusPosition&&depthFits?(ball.radius+other.radius)*scale:0;
 const pitch=contactCameraPitch(dx,dy,radiusSum);
 const sin=Math.sin(pitch),cos=Math.cos(pitch);
 const depthCenter=focusPosition&&depthFits?(focusPosition.depth+otherPosition.depth)/2:focusPosition?.depth??0;
 const project=b=>{
  if(!isFlightBall(b))return null;
  const p=position(b),r=b.radius*scale,x=CENTER-(p.forward-camera)*scale;
  return {x,y:(CLOTH_Y-r)*cos+TOP_CENTER*(1-cos)+(p.depth-depthCenter)*scale*sin,
   r,depth:p.depth,cameraDepth:p.depth*cos+b.radius*sin,ball:b};
 };
 const focus=project(ball),partner=depthFits?project(other):null;
 const overlap=!!(focus&&partner&&Math.hypot(focus.x-partner.x,focus.y-partner.y)<focus.r+partner.r-.75);
 const nearImpact=contact.reached&&world.time>=contact.time&&world.time-contact.time<.06;
 const surfaceGap=focus&&partner?Math.max(0,Math.hypot(focus.ball.x-partner.ball.x,focus.ball.y-partner.ball.y)-focus.ball.radius-partner.ball.radius):null;
 let stick=null;
 if(cueOrigin&&(ball===cue||partner?.ball===cue)){
  const a=cueReady?heading:view.execution?.angle??heading,tip=cueReady?view.beforeTip:view.tip;
  const h=Number(tip?.side)||0,z=Number(tip?.vertical)||0;
  const cuePitch=norm(Number(world.c?.cueElevation)||0,0,45)*Math.PI/180;
  const gap=cueReady&&Number.isFinite(view.pre.gap)?Math.max(0,view.pre.gap)/1000:0;
  const radius=cueOrigin.radius,front=radius*Math.sqrt(Math.max(0,1-h*h-z*z));
  const relative=a-heading,p=position(cueOrigin),extension=front+gap*Math.cos(cuePitch);
  const x=CENTER+(camera-p.forward+Math.cos(relative)*extension+Math.sin(relative)*h*radius)*scale;
  const depth=p.depth+Math.sin(relative)*extension-Math.cos(relative)*h*radius;
  const height=radius*(1+z)+gap*Math.sin(cuePitch);
  const y=(CLOTH_Y-height*scale)*cos+TOP_CENTER*(1-cos)+(depth-depthCenter)*scale*sin;
  const angle=Math.atan2(Math.sin(relative)*Math.cos(cuePitch)*sin-Math.sin(cuePitch)*cos,Math.cos(relative)*Math.cos(cuePitch));
  stick={x,y,angle:angle*180/Math.PI,gap,
   phase:cueReady?'setup':'strike'};
 }
 return {ball,striker,followed,target:contact.id,contact,heading,scale,focus,partner,stick,floor:((camera*scale%22)+22)%22,
  overlap,nearImpact,surfaceGap,pitch,sin,cos,reached:contact.reached,flightTime:world.time};
}

const kinds={none:'Без заметного вращения',stationary:'Вращение на месте',mixed:'Смешанное вращение',
 diagonal:'Диагональное вращение',side:'Боковой винт',forward:'Накат',back:'Оттяжка',unknown:'Нет данных о вращении'};
const num=(n,d=1)=>n.toLocaleString('ru-RU',{minimumFractionDigits:d,maximumFractionDigits:d});
function signed(n,positive,negative){
 if(!Number.isFinite(n))return '—';
 if(Math.abs(n)<MIN_SPIN)return '0,0 об/с';
 return (n>0?'+':'−')+num(Math.abs(n))+' об/с · '+(n>0?positive:negative);
}
const write=(node,value)=>{if(node.textContent!==value)node.textContent=value;};
const attr=(node,key,value)=>{if(node.getAttribute(key)!==String(value))node.setAttribute(key,value);};

export function mountReplaySideSpin(name,colors){
 const box=document.createElement('figure');
 box.id='labReplaySideLens';box.className='labReplaySideLens';box.hidden=true;
 box.setAttribute('aria-labelledby','labReplaySideTitle');
 box.innerHTML=`<figcaption id="labReplaySideTitle">Вид сбоку</figcaption>
 <div class="labSideSpinFollow"><label for="labReplaySideBall">После контакта</label>
 <select id="labReplaySideBall"><option value="auto">Авто</option><option value="cue">Биток</option><option value="object">Чужой</option></select></div>
 <div class="labSideSpinCamera">
 <svg viewBox="0 0 228 99" role="img" aria-label="Биток, прицельный шар и линия сукна в боковой проекции">
 <defs>
 <radialGradient id="labSideReplayBallGradient" cx=".35" cy=".29" r=".72"><stop stop-color="#fffcef"/><stop offset=".62" stop-color="#efd6a1"/><stop offset="1" stop-color="#a78250"/></radialGradient>
 <radialGradient id="labSideReplayTargetGradient" cx=".35" cy=".29" r=".72"><stop stop-color="#ffffff"/><stop offset=".66" stop-color="#f0e5cf"/><stop offset="1" stop-color="#9e8c6e"/></radialGradient>
 <linearGradient id="labSideReplayCueWood" x1="0%" y1="0%" x2="0%" y2="100%"><stop stop-color="#efd0a0"/><stop offset=".52" stop-color="#cba174"/><stop offset="1" stop-color="#805337"/></linearGradient>
 <clipPath id="labSideReplayFloorClip"><rect x="3" y="77" width="222" height="20"/></clipPath>
 <clipPath id="labSideReplaySceneClip"><rect x="3" y="0" width="222" height="98"/></clipPath>
 </defs>
 <g data-side-cloth clip-path="url(#labSideReplayFloorClip)"><path data-side-felt d="M3 83H225V98H3Z" fill="#287c67"/><path d="M3 83H225" fill="none" stroke="#88ac9a"/>
 <path data-side-floor d="M-25 88H252" stroke="#43906e" stroke-width="2" stroke-dasharray="4 18"/></g>
 <g clip-path="url(#labSideReplaySceneClip)">
 <g data-side-stick display="none" aria-hidden="true">
 <path d="M0 -1.6H113L215 -3.4V3.4L113 1.7H0Z" fill="url(#labSideReplayCueWood)" stroke="#754c35" stroke-width=".6"/>
 <path d="M1 -1.7H7V1.75H1Z" fill="#ffffdd"/><path d="M0 -1.65V1.65" stroke="#84bfd6" stroke-width="1.15"/>
 </g>
 <g data-side-orbs></g>
 <g data-side-names></g>
 <g data-side-overlap display="none" pointer-events="none">
  <rect x="4" y="3" width="56" height="43" rx="4" fill="#152e27" stroke="#90b5a2" stroke-width=".7"/>
  <text x="32" y="12" text-anchor="middle" fill="#dbece2" font-size="7">Сверху</text>
  <circle data-depth-primary fill="#eaca7b" stroke="#faf4df" stroke-width=".6"/>
  <circle data-depth-partner fill="#ecf1e8" stroke="#faf4df" stroke-width=".6"/>
 </g>
 </g>
 </svg></div>
 <p class="labSidePerspective" data-side-perspective hidden></p>
 <p class="labSideSpinStatus"><strong data-side-ball-name></strong><span data-side-spin-summary></span></p>
 <dl class="labSideSpinValues">
 <div><dt>Вдоль хода</dt><dd data-side-long></dd></div>
 <div><dt>Боковое</dt><dd data-side-english></dd></div>
 <div><dt>Поперёк</dt><dd data-side-cross></dd></div>
 </dl>`;
 const chooser=box.querySelector('select'),track=box.querySelector('[data-side-floor]'),floor=box.querySelector('[data-side-cloth]'),
  cueSvg=box.querySelector('[data-side-stick]'),orbs=box.querySelector('[data-side-orbs]'),names=box.querySelector('[data-side-names]'),
  overlapInset=box.querySelector('[data-side-overlap]'),insetPrimary=box.querySelector('[data-depth-primary]'),
  insetPartner=box.querySelector('[data-depth-partner]'),perspective=box.querySelector('[data-side-perspective]'),
  summary=box.querySelector('[data-side-spin-summary]'),label=box.querySelector('[data-side-ball-name]'),
  long=box.querySelector('[data-side-long]'),side=box.querySelector('[data-side-english]'),cross=box.querySelector('[data-side-cross]');
 const node=(type,attributes={})=>{
  const svg=document.createElementNS('http://www.w3.org/2000/svg',type);
  for(const [key,value] of Object.entries(attributes))attr(svg,key,value);
  return svg;
 };
 function makeOrb(key){
  const element=node('g',{[key]:'',display:'none'});
  element.append(node('ellipse',{cx:0,cy:28,rx:25,ry:3,fill:'#131f18',opacity:'.70'}));
  const disc=node('circle',{r:29,stroke:'#f6e8c1','stroke-width':'.8'});
  const surface=node('g',{[key==='data-side-ball'?'data-side-markers':'data-side-partner-markers']:''});
  const spots=Array.from({length:REPLAY_MARK_SLOTS},()=>{
   const art=makeReplayMark(node);surface.append(art.group);return art;
  });
  const title=node('text',{'text-anchor':'middle','font-size':'8','font-weight':'650',fill:'#e8fbef',
   stroke:'#1b3128','stroke-width':'1.8','paint-order':'stroke',display:'none'});
  const outline=node('circle',{r:29,fill:'none',stroke:'#faf4df','stroke-width':'1.4','stroke-dasharray':'3 2',display:'none'});
  element.append(disc,surface);orbs.append(element);names.append(title);names.append(outline);
  return {element,disc,surface,spots,title,outline};
 }
 const defs=box.querySelector('defs'),finishes=new Map();let appearance=-1;
 function palette(p){
  if(!p||p.revision===appearance)return;
  appearance=p.revision;attr(floor.querySelector('[data-side-felt]'),'fill',p.cloth);
  for(const id of ['white','yellow','red','burgundy','wornBurgundy']){
   const values=p.stops(id);if(!values.length)continue;
   let grad=finishes.get(id);
   if(!grad){grad=node('radialGradient',{id:'labSideReplayFinish-'+id,cx:'.32',cy:'.27',r:'.78'});finishes.set(id,grad);defs.append(grad);}
   grad.replaceChildren(...values.map((color,i)=>node('stop',{offset:String(i/Math.max(1,values.length-1)),'stop-color':color})));
  }
 }
 const primary=makeOrb('data-side-ball'),secondary=makeOrb('data-side-partner');
 let args=null,painted=null;
 function paintOrb(art,projection,scene,painter){
  const visible=!!projection&&projection.x+projection.r>=3&&projection.x-projection.r<=225;
  attr(art.element,'display',visible?'inline':'none');
  attr(art.title,'display',visible?'inline':'none');
  if(!visible){art.element.removeAttribute('data-ball-id');return false;}
  const {x,y,r,ball}=projection;
  attr(art.element,'data-ball-id',ball.id);attr(art.element,'data-side-x',x.toFixed(3));attr(art.element,'data-side-radius',r.toFixed(3));
  attr(art.element,'transform','translate('+x.toFixed(3)+' '+y.toFixed(3)+') scale('+(r/29).toFixed(5)+')');
  const finish=painter?.ball(ball.id);attr(art.element,'data-ball-color',finish??'');
  attr(art.disc,'fill','url(#'+(finishes.get(finish)?.id??('labSideReplay'+(ball.id===scene.striker?'Ball':'Target')+'Gradient'))+')');
  const overlaid=scene.overlap;
  const other=art===primary?scene.partner:scene.focus;
  const raised=scene.pitch>.23&&other;
  const labelSide=raised?(y<other.y?-1:1):0;
  attr(art.title,'text-anchor',labelSide>0?'start':labelSide<0?'end':'middle');
  attr(art.title,'x',norm(x+labelSide*(r+3),21,SIDE_WIDTH-31).toFixed(1));
  attr(art.title,'y',raised?norm(y,10,89):overlaid?(ball.id===scene.striker?24:12):Math.max(12,y-r-7).toFixed(1));
  write(art.title,ball.id===scene.striker?'Биток':art===secondary&&ball.id===scene.target?'Цель':name(ball.id));
  const orientation=sideSpinFrame(ball,scene.heading)?.orientation;
  const projectionOf=axis=>elevateMarker(projectSideMarker(orientation,axis,scene.heading),scene.sin,scene.cos);
 const marks=orientation?replayBallMarks(painter?.mark?.(ball.id)??defaultReplayMarkStyle(ball.id)).flatMap(mark=>{
  const n=projectionOf(mark.axis);
  if(n.depth<=.08)return [];
  const u=projectionOf(mark.u),v=projectionOf(mark.v);
  return [{...mark,matrix:[u.x,u.y,v.x,v.y,n.x,n.y].map(x=>29*x)}];
 }):[];
 for(const [i,mark] of art.spots.entries())paintReplayMark(mark,marks[i],attr);
  return true;
 }
 function paint(world,view){
  if(!world||!view)return;
  args=[world,view];
  const painter=colors?.();palette(painter);
  const scene=sideReplayScene(world,view,chooser.value);
  const {striker,target}=scene;
  const ball=scene.ball,setupAt=view.pre?.elapsed??null;
  box.hidden=false;
  if(painted?.world===world&&painted.time===world.time&&painted.setupAt===setupAt&&painted.selection===chooser.value&&painted.target===target&&painted.view===view&&painted.known===view.knownEvents&&painted.resolution===view.resolution&&painted.complete===view.timelineComplete&&painted.followed===scene.followed)return;
  painted={world,time:world.time,setupAt,selection:chooser.value,target,view,known:view.knownEvents,resolution:view.resolution,complete:view.timelineComplete,followed:scene.followed};
  const d=sideSpinFrame(ball,scene.heading);
  const completed=!view.pre&&(view.timelineComplete||Array.isArray(view.knownEvents)||!world.running&&world.time>0);
  const noContact=completed&&!scene.reached&&!Number.isFinite(scene.contact.time);
  const raised=scene.pitch>.06;
  perspective.hidden=!scene.overlap&&!scene.nearImpact&&!noContact&&!raised;
  if(!perspective.hidden){
   const gap=scene.surfaceGap>.0005?' · зазор '+num(scene.surfaceGap*1000,1)+' мм':'';
   write(perspective,scene.nearImpact?'Касание подтверждено'+(raised?' · ракурс сверху':''):raised?
    'Ракурс приподнят'+(!scene.reached?gap:''):scene.overlap?(noContact?'Без касания':'Перекрытие в ракурсе')+gap:'Касания шаров не было');
   attr(perspective,'title',perspective.textContent);
  }
  attr(overlapInset,'display',scene.overlap?'inline':'none');
  if(scene.overlap){
   const a=scene.focus,b=scene.partner,dx=-(b.x-a.x)/scene.scale,dy=(b.depth-a.depth),s=Math.min(185,17/Math.max(.09,Math.abs(dx),Math.abs(dy)));
   for(const [orb,z,sign] of [[insetPrimary,a,-1],[insetPartner,b,1]]){
    attr(orb,'cx',32+sign*dx*s/2);attr(orb,'cy',29+sign*dy*s/2);
    attr(orb,'r',z.ball.radius*s);attr(orb,'fill',z.ball.id===striker?'#eaca7b':'#ecf1e8');
   }
  }
  const visible=!!ball&&!ball.potted;
  box.dataset.replayTime=String(world.time);
  box.dataset.replayStage=view.pre?'setup':scene.reached?'after-contact':'flight';
  box.dataset.ball=ball?.id??'';
  box.dataset.spinKind=visible?d?.kind??'unknown':'unavailable';
  box.dataset.rollRps=visible&&Number.isFinite(d?.longitudinal)?String(d.longitudinal):'';
  box.dataset.sideRps=visible&&Number.isFinite(d?.side)?String(d.side):'';
  box.dataset.crossRps=visible&&Number.isFinite(d?.cross)?String(d.cross):'';
  write(label,ball?name(ball.id):'Нет шара на столе');
  write(summary,visible?(kinds[d.kind]+(d.speed>=MIN_SPEED?' · '+num(d.speed,2)+' м/с':'')+(!scene.reached&&d.kind==='back'&&d.sliding?' · скольжение':'')):ball?.potted?'Шар в лузе':'');
  for(const [el,value,up,down] of [[long,d?.longitudinal,'накат','оттяжка'],[side,d?.side,'↻ сверху','↺ сверху'],[cross,d?.cross,'вправо','влево']]){
   const detailed=visible?signed(value,up,down):'—';
   write(el,detailed.split(' · ')[0]);attr(el,'title',detailed);
  }
  for(const node of [label,summary])attr(node,'title',node.textContent);
  attr(track,'transform','translate('+scene.floor.toFixed(2)+' 0)');
  attr(floor,'opacity',Math.pow(scene.cos,3).toFixed(2));
  box.toggleAttribute('data-side-raised-camera',raised);
  box.toggleAttribute('data-orientation-available',visible&&!!d.orientation);
  attr(cueSvg,'display',scene.stick?'inline':'none');
  if(scene.stick){
   const {x,y,angle,gap,phase}=scene.stick;
   attr(cueSvg,'transform','translate('+x.toFixed(3)+' '+y.toFixed(3)+') rotate('+angle.toFixed(3)+')');
   attr(cueSvg,'data-cue-gap-mm',(gap*1000).toFixed(3));
   attr(cueSvg,'data-cue-phase',phase);
  }else cueSvg.removeAttribute('data-cue-phase');
  paintOrb(primary,scene.focus,scene,painter);
  const showedPartner=paintOrb(secondary,scene.partner,scene,painter);
  const partnerInFront=showedPartner&&scene.focus&&scene.partner.cameraDepth>scene.focus.cameraDepth;
  const front=partnerInFront?secondary:primary,back=partnerInFront?primary:secondary;
  if(orbs.lastElementChild!==front.element)orbs.append(front.element);
  const backProjection=partnerInFront?scene.focus:scene.partner;
  attr(front.outline,'display','none');
  attr(back.outline,'display',scene.overlap?'inline':'none');
  if(scene.overlap){
   attr(back.outline,'cx',backProjection.x);attr(back.outline,'cy',backProjection.y);
   attr(back.outline,'r',backProjection.r);
  }
  box.toggleAttribute('data-side-projection-overlap',scene.overlap);
 }
 chooser.onchange=()=>{painted=null;if(args)paint(...args);};
 return {box,paint,hide(){box.hidden=true;args=painted=null;}};
}
