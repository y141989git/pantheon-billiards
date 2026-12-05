// Telemetry from each actual cushion event. The live engine reports pre/post R·ω components,
// not accumulated rotations; no guide or predictor is used for this review.
import {formatTableDistance} from './table-distance.js?v=1';
const TAU=2*Math.PI;
export const RAIL_NAMES=Object.freeze({
 top:'Борт 1 · верхний длинный',
 right:'Борт 2 · правый короткий',
 bottom:'Борт 3 · нижний длинный',
 left:'Борт 4 · левый короткий'
});
const RAIL_NUMBERS=Object.freeze({top:1,right:2,bottom:3,left:4});
const usable=(...values)=>values.every(Number.isFinite);
function railState(state,radius,nx,ny,arrival){
 if(!state||!usable(state.vx,state.vy,state.rx,state.ry,state.wz))return null;
 const {vx,vy,rx,ry,wz}=state,speed=Math.hypot(vx,vy),normal=(vx*nx+vy*ny)*(arrival?-1:1);
 const tangent=-ny*vx+nx*vy,divisor=TAU*radius,vertical=Math.abs(nx)>Math.abs(ny),along=vertical?vy:vx;
 return {speed,velocity:[vx,vy],normalSpeed:Math.max(0,normal),angle:speed>1e-8?Math.atan2(Math.abs(tangent),Math.max(0,normal))*180/Math.PI:null,
  direction:Math.abs(along)<.001?null:vertical?(along>0?'вниз':'вверх'):(along>0?'вправо':'влево'),
  spin:Math.hypot(rx,ry,wz)/divisor,side:wz/divisor,
  forward:speed>1e-8?(rx*vx+ry*vy)/speed/divisor:null,
  cross:speed>1e-8?(-rx*vy+ry*vx)/speed/divisor:null};
}
function previousRailApproach(world,entry,id,starts){
 for(let i=entry-1;i>=0;i--){
  const e=world.events[i];
  if(!e.ids?.includes(id))continue;
  const pt=e.centers?.[id]??(['rail','jaw','pocket-wall'].includes(e.kind)&&e.ids[0]===id?[e.x,e.y]:null);
  if(Array.isArray(pt)&&pt.length===2&&usable(...pt))return {pt,from:'contact'};
 }
 const pt=starts?.[id]??world.trails?.[id]?.[0]?.points?.[0];
 return Array.isArray(pt)&&pt.length===2&&usable(...pt)?{pt,from:'start'}:null;
}
export function railReviewContacts(world,{from=0,count=0,starts=null}={}){
 if(!world||!Array.isArray(world.events)||!Array.isArray(world.balls))return [];
 const {width,height}=world.c??{};
 if(!usable(width,height)||width<=0||height<=0)return [];
 const balls=new Map(world.balls.map(b=>[b.id,b]));
 return world.events.slice(from).flatMap((event,index)=>{
  const id=event.ids?.[0],{radius,mass}=balls.get(id)??{};
  if(event.kind!=='rail'||!usable(event.nx,event.ny,event.x,event.y,event.time,radius)||radius<=0)return [];
  const {nx,ny}=event,vertical=Math.abs(nx)>Math.abs(ny);
  const rail=vertical?(nx>0?'left':'right'):(ny>0?'top':'bottom');
  const before=railState(event.before?.[id],radius,nx,ny,true),after=railState(event.after?.[id],radius,nx,ny,false);
  if(!before||!after)return [];
  // For a straight cushion, project the collision centre to its face.
  // Unlike subtracting one radius this is exact also with rubber compression.
  const point=vertical?[nx>0?0:width,event.y]:[event.x,ny>0?0:height];
  const compressionMm=Number.isFinite(event.compression)&&event.compression>=0?1000*event.compression:null;
  const start=previousRailApproach(world,from+index,id,starts);
  // Perpendicular clearance from the surface of the ball at the last
  // known impulse (or shot start), not the distance along a curved path.
  const approachM=start?Math.max(0,(start.pt[0]-point[0])*nx+(start.pt[1]-point[1])*ny-radius):null;
  const approach=approachM===null?null:{metres:approachM,diameters:approachM/(2*radius),from:start.from};
  const u=before.normalSpeed,v=after.normalSpeed,knownMass=Number.isFinite(mass)&&mass>0;
  return [{id,rail,point,time:event.time,before,after,compressionMm,approach,
   returnRatio:u>1e-8?v/u:null,normalImpulse:knownMass?mass*(u+v):null,
   normalEnergy:knownMass ? .5*mass*u*u : null}];
 }).map((contact,index)=>({...contact,number:count+index+1}));
}

// Visual seam offsets in SVG table units, measured from the inner cushion
// face (field edge). Standard uses the rubber surround (x=37, y=38);
// Match TV/Legend use their wooden rails' inner edge (27−16.5 / 25.7−15.2);
// Liverpool has a shared apron seam at 11.2, Start's cloth surround at 12.
// Only the marker moves: physical contacts and telemetry stay in metres.
const SEAMS=Object.freeze({standard:15,'liverpool-iii':11.2,'match-tv':10.5,'legend-corona':10.5,'start-classic':12});
export function railPinPosition(contact,position,model){
 const [x,y]=position(contact.point);
 const offset=Object.hasOwn(SEAMS,model)?SEAMS[model]:SEAMS.standard;
 switch(contact.rail){
 case 'top':return [x,y-offset];
 case 'bottom':return [x,y+offset];
 case 'left':return [x-offset,y];
 case 'right':return [x+offset,y];
 default:return [x,y];
 }
}

// Neighbouring contacts share a selectable pin, but retain individual times,
// balls and telemetry. Selecting the pin steps through every member.
const PIN_GROUP_DISTANCE=15;
function nearbyGroup(groups,rail,center,threshold=PIN_GROUP_DISTANCE){
 return groups.find(g=>g.contacts[0].rail===rail&&Math.hypot(g.center[0]-center[0],g.center[1]-center[1])<threshold);
}
export function groupRailContacts(contacts,position,threshold=PIN_GROUP_DISTANCE){
 const groups=[];
 for(const contact of contacts){
  const center=position(contact.point);
  const nearby=nearbyGroup(groups,contact.rail,center,threshold);
  if(nearby)nearby.contacts.push(contact);else groups.push({center,contacts:[contact]});
 }
 return groups;
}
function railTrend(before,after,scale){
 const delta=Math.round(after*scale)-Math.round(before*scale);
 return delta<0?'down':delta>0?'up':'same';
}
export const railSpeedTrend=(before,after)=>railTrend(before,after,100);
// Signed spin shows direction; its magnitude, not its sign, says how fast
// the ball spins. This also handles a true change of spin direction.
export const railRotationTrend=(before,after)=>railTrend(Math.abs(before),Math.abs(after),10);
const TRENDS={down:['↓','Скорость снизилась'],up:['↑','Скорость выросла'],same:['→','На показанной точности скорость не изменилась']};
const INWARD={top:[0,1],bottom:[0,-1],left:[1,0],right:[-1,0]};
const dec=(v,d)=>v.toLocaleString('ru-RU',{minimumFractionDigits:d,maximumFractionDigits:d});
const signedSide=v=>Math.abs(v)<.05?'≈ 0 об/с':(v>0?'+':'−')+dec(Math.abs(v),1)+' об/с'+(v>0?' · ↻ по часовой':' · ↺ против часовой');
const direction=(v,positive,negative)=>v===null?'—':Math.abs(v)<.05?'≈ 0':dec(Math.abs(v),1)+' · '+(v>0?positive:negative);
const values=state=>[
 dec(state.speed,2)+' м/с',
 dec(state.spin,1)+' об/с'
];
const secondarySpin=(state)=>direction(state.forward,'накат','обратное')+'; '+
 direction(state.cross,'поперёк вправо','поперёк влево');
const NS='http://www.w3.org/2000/svg';
function mark(tag,attrs={}){
 const el=document.createElementNS(NS,tag);
 for(const [key,value] of Object.entries(attrs))el.setAttribute(key,value);
 return el;
}
// Ray positions lie on the cloth side of the impact. Motion on the incoming
// ray points from its outer end to the impact; outgoing motion is the reverse.
export function railAngleRays(contact){
 return [['in',contact.before],['out',contact.after]].flatMap(([kind,state])=>{
  if(!Number.isFinite(state?.angle)||!state.velocity||state.speed<=1e-8)return [];
  const motion=state.velocity.map(v=>v/state.speed),sign=kind==='in'?-1:1;
  return [{kind,angle:state.angle,motion,ray:motion.map(v=>sign*v)}];
 });
}
function rayLine(host,x,y,entry,length,head=7){
 const {kind,ray:[ux,uy],motion:[dx,dy]}=entry,endX=x+ux*length,endY=y+uy*length;
 const near=kind==='in'?length*.14:length,ax=x+ux*near,ay=y+uy*near;
 host.append(mark('line',{
  x1:kind==='in'?endX:x,y1:kind==='in'?endY:y,x2:kind==='in'?x:endX,y2:kind==='in'?y:endY,
  'data-rail-angle-ray':kind
 }),mark('path',{
  d:`M${ax-head*dx+head*.43*dy} ${ay-head*dy-head*.43*dx}L${ax} ${ay}L${ax-head*dx-head*.43*dy} ${ay-head*dy+head*.43*dx}`,
  'data-rail-angle-ray':kind,fill:'none'
 }));
 return [endX,endY];
}
function angleArc(host,x,y,inward,entry,radius){
 const [nx,ny]=inward,[ux,uy]=entry.ray,cross=nx*uy-ny*ux;
 if(Math.abs(cross)<.008)return;
 host.append(mark('path',{d:`M${x+nx*radius} ${y+ny*radius}A${radius} ${radius} 0 0 ${Number(cross>0)} ${x+ux*radius} ${y+uy*radius}`,
  'data-rail-angle-arc':entry.kind,fill:'none'}));
}
const miniAnchors={top:[120,10],right:[174,46],bottom:[120,82],left:[66,46]};
function drawAngleDiagram(svg,contact){
 svg.replaceChildren();
 const [x,y]=miniAnchors[contact.rail],[nx,ny]=INWARD[contact.rail],tx=-ny,ty=nx,edge=nx?42:77;
 svg.setAttribute('viewBox',nx?(nx<0?'109 0 78 92':'53 0 78 92'):'38 0 164 92');
 const title=mark('title');title.textContent='Движение битка или шара до и после касания. Пунктир — перпендикуляр к борту.';
 svg.append(title,mark('line',{x1:x-tx*edge,y1:y-ty*edge,x2:x+tx*edge,y2:y+ty*edge,'data-rail-diagram-cushion':''}),
  mark('line',{x1:x,y1:y,x2:x+nx*62,y2:y+ny*62,'data-rail-angle-normal':''}));
 for(const entry of railAngleRays(contact).reverse()){
  const [ux,uy]=entry.ray,maxY=uy<0?(y-5)/-uy:uy>0?(87-y)/uy:Infinity;
  rayLine(svg,x,y,entry,Math.min(entry.kind==='in'?39:52,maxY),6);
  angleArc(svg,x,y,[nx,ny],entry,entry.kind==='in'?13:21);
 }
 svg.append(mark('circle',{cx:x,cy:y,r:2.5,'data-rail-diagram-impact':''}));
}
// Clip illustrative table arrows to the field, not the next physical event.
// Their lengths grow with speed for readability; their directions are measured.
export function railArrowLength(origin,unit,bounds,preferred){
 const [x,y]=origin,[dx,dy]=unit,[left,top,right,bottom]=bounds;
 const tx=dx>1e-8?(right-x)/dx:dx< -1e-8?(left-x)/dx:Infinity;
 const ty=dy>1e-8?(bottom-y)/dy:dy< -1e-8?(top-y)/dy:Infinity;
 const fieldLimit=Math.min(tx,ty);
 return Math.max(0,Math.min(preferred,fieldLimit-Math.min(11,fieldLimit*.25)));
}

function mountSlowCushion(card){
 const btn=card.querySelector('[data-rail-contact-slow]'),stage=card.querySelector('[data-rail-contact-stage]');
 const surface=stage.querySelector('[data-rail-contact-face]'),ball=stage.querySelector('[data-rail-contact-ball]');
 const phase=stage.querySelector('[data-rail-contact-phase]'),value=card.querySelector('[data-rail-compression]');
 const hint=stage.querySelector('[data-rail-deformation-hint]');
 const readings=Object.fromEntries([...stage.querySelectorAll('[data-rail-impact-value]')].map(node=>[node.dataset.railImpactValue,node]));
 let contact=null,frame=0;
 function stop(){
  cancelAnimationFrame(frame);frame=0;stage.removeAttribute('data-playing');
 }
 function contactFrame(c,t){
  const [nx,ny]=INWARD[c.rail],tx=ny,ty=-nx;
  const r=16,base=45,impactX=130;
  const real=Number.isFinite(c.compressionMm)&&c.compressionMm>0;
  // Magnify the offset so a millimetre can be seen. This is a staged
  // illustration of an instantaneous solver event, not a contact time curve.
  const approach=t<.43,leave=t>.59;
  const q=approach?1-t/.43:leave?(t-.59)/.41:0;
  const gain=approach||leave?0:Math.sin(Math.PI*(t-.43)/.16);
  const u=c.before.normalSpeed;
  const illustrative=u>0?Math.min(7.5,2+1.65*u):0;
  const d=(real?Math.min(11,c.compressionMm*5):illustrative)*gain;
  const state=approach?c.before:c.after;
  const tangent=(state.velocity[0]*tx+state.velocity[1]*ty)/Math.max(1e-8,state.speed);
  const normal=Math.abs(state.velocity[0]*nx+state.velocity[1]*ny)/Math.max(1e-8,state.speed);
  const travel=approach?55:48;
  const x=impactX+(approach?-1:1)*q*travel*tangent,y=base+r+q*travel*normal-d;
  surface.setAttribute('d',`M10 ${base}H105C119 ${base} 120 ${base-d} ${impactX} ${base-d}S141 ${base} 155 ${base}H250`);
  ball.setAttribute('cx',x);ball.setAttribute('cy',y);
  const next=approach?'Подход':leave?'Отскок':'Касание';
  if(phase.textContent!==next)phase.textContent=next;
 }
 function play(){
  if(!contact)return;
  stop();
  if(matchMedia('(prefers-reduced-motion: reduce)').matches){contactFrame(contact,.51);return;}
  stage.setAttribute('data-playing','');
  contactFrame(contact,0);
  const start=performance.now();
  function tick(now){
   const t=Math.min(1,(now-start)/1450);
   contactFrame(contact,t);
   // Finish on the contact freeze frame so the indentation remains inspectable.
   if(t<1)frame=requestAnimationFrame(tick);
   else{stop();contactFrame(contact,.51);}
  }
  frame=requestAnimationFrame(tick);
 }
 btn.addEventListener('click',play);
 return {set(c){
  stop();contact=c;stage.hidden=!c;
  value.textContent=c?.compressionMm==null?'нет данных':dec(c.compressionMm,2)+' мм'+(c.compressionMm===0?' · жёсткая модель':'');
  if(!c)return;
  hint.textContent=c.compressionMm>0?'Прогиб увеличен для наглядности. Длительность касания движок не моделирует.':'Прогиб показан условно: жёсткая модель его не рассчитывает.';
  readings.entry.textContent=dec(c.before.normalSpeed,2)+' → '+dec(c.after.normalSpeed,2)+' м/с';
  readings.ratio.textContent=Number.isFinite(c.returnRatio)?dec(100*c.returnRatio,0)+'%':'—';
  readings.energy.textContent=Number.isFinite(c.normalEnergy)?dec(c.normalEnergy,3)+' Дж':'—';
  readings.impulse.textContent=Number.isFinite(c.normalImpulse)?dec(c.normalImpulse,3)+' Н·с':'—';
  readings.approach.textContent=c.approach?formatTableDistance(c.approach.metres)+' ('+dec(c.approach.diameters,1)+' шаров)':'—';
  readings.approach.parentElement.title=c.approach?.from==='contact'?'Перпендикулярный зазор от предыдущего касания до резины.':'Перпендикулярный зазор от начального положения шара до резины.';
  play();
 }};
}
export function mountTrainingRailReview(svg,position){
 const layer=mark('g',{'data-training-rail-marks':'','aria-label':'Фактические касания бортов'});
 svg.append(layer);
 const angleOverlay=mark('g',{'data-rail-angle-overlay':'','pointer-events':'none','aria-hidden':'true',display:'none'});

 const card=document.createElement('section');
 card.className='labTrainingRailReview';
 card.id='labTrainingRailReview';
 card.hidden=true;
 card.setAttribute('aria-labelledby','labTrainingRailReviewTitle');
 card.innerHTML=`<div class="labTrainingRailReviewHead" data-popup-grip title="Перетащите окно за заголовок"><h3 id="labTrainingRailReviewTitle"></h3><button type="button" data-rail-close aria-label="Закрыть касание">×</button></div>
 <p data-rail-ball aria-live="polite"></p>
 <div data-rail-nav hidden><button type="button" data-rail-prev aria-label="Предыдущее касание в точке">‹</button><span></span><button type="button" data-rail-next aria-label="Следующее касание в точке">›</button></div>
 <div class="labRailReviewColumns">
 <section class="labRailReviewSlow" aria-label="Замедленный повтор касания">
 <div class="labRailCompression">
  <span>Промятие в модели: <strong data-rail-compression></strong></span>
  <button type="button" data-rail-contact-slow aria-controls="labRailContactStage">↻ Повторить Slow Mo</button>
 </div>
 <div id="labRailContactStage" class="labRailContactStage" data-rail-contact-stage hidden>
  <svg viewBox="0 0 260 125" role="img" aria-label="Замедленная схема контакта шара с бортом">
   <path data-rail-contact-reference d="M10 45H250"></path>
   <path data-rail-contact-face></path><circle data-rail-contact-ball r="16"></circle>
  </svg>
  <strong data-rail-contact-phase></strong>
  <small data-rail-deformation-hint></small>
  <dl class="labRailImpactReadings">
   <div><dt>Скорость поперёк борта</dt><dd data-rail-impact-value="entry"></dd></div>
   <div><dt>Сохранилось после отскока</dt><dd data-rail-impact-value="ratio"></dd></div>
   <div title="Энергия движения шара в сторону борта до контакта."><dt>Энергия к борту</dt><dd data-rail-impact-value="energy"></dd></div>
   <div title="Насколько изменилось движение шара поперёк борта с учётом массы шара."><dt>Импульс от борта</dt><dd data-rail-impact-value="impulse"></dd></div>
   <div><dt>Зазор до борта до подхода</dt><dd data-rail-impact-value="approach"></dd></div>
  </dl>
  <small>Процент сравнивает только скорость поперёк борта до и после отскока, не общую скорость шара.</small>
  <small>Силу в ньютонах или кгс без длительности контакта не определить.</small>
 </div>
 </section>
 <section class="labRailReviewData" aria-label="Замеры касания">
 <table><thead><tr><th scope="col">Параметр</th><th scope="col">Вход</th><th scope="col">Выход</th></tr></thead><tbody></tbody></table>
 <figure class="labRailDiagram" aria-label="Углы входа и выхода относительно перпендикуляра">
  <div class="labRailDiagramAngle" data-rail-diagram-direction="in">
   <span>Угол входа</span><strong data-rail-diagram-value="in"></strong><small data-rail-angle-direction="in"></small>
  </div>
  <div class="labRailDiagramPlot">
   <svg viewBox="38 0 164 92" data-rail-diagram role="img"></svg>
   <span class="labRailDiagramNormal">⋯ Перпендикуляр</span>
  </div>
  <div class="labRailDiagramAngle" data-rail-diagram-direction="out">
   <span>Угол выхода</span><strong data-rail-diagram-value="out"></strong><small data-rail-angle-direction="out"></small>
  </div>
 </figure>
 <label class="railAngleToggle"><input type="checkbox" data-rail-angle-toggle> Показать углы входа и выхода на столе</label>
 <details class="labRailSpinDetails"><summary>Подробнее о вращении</summary><p></p></details>
 <small>Углы от перпендикуляра к борту. Направление в строке угла — движение вдоль борта на экране. Цвет стрелки показывает изменение скорости или вращения. Об/с в момент касания, не число накопленных оборотов. Боковое вращение: вид сверху.</small>
 </section>
 </div>`;
 svg.after(card);
 const slowCushion=mountSlowCushion(card);
 const closeButton=card.querySelector('[data-rail-close]'),prev=card.querySelector('[data-rail-prev]'),next=card.querySelector('[data-rail-next]');
 const title=card.querySelector('h3'),ball=card.querySelector('[data-rail-ball]'),nav=card.querySelector('[data-rail-nav]'),tbody=card.querySelector('tbody');
 const detail=card.querySelector('.labRailSpinDetails'),angleToggle=card.querySelector('[data-rail-angle-toggle]');
 const rows=['Скорость','Вращение'].map(name=>{
  const tr=tbody.insertRow(),th=document.createElement('th');
  th.scope='row';th.textContent=name;tr.append(th);
  return [tr.insertCell(),tr.insertCell()];
 });
 const newTrack=phase=>{
  const element=mark('g',{'data-training-rail-track':phase,display:'none'});
  layer.append(element);
  return {element,world:null,cursor:0,count:0,groups:[]};
 };
 const live=newTrack('live'),replay=newTrack('replay');
 layer.insertBefore(angleOverlay,live.element);

 let shown=live,active=null,visible=null;
 const pinPosition=contact=>railPinPosition(contact,position,svg.dataset.tableModel);
 const markerTransform=center=>'translate('+center.join(' ')+')';
 // Keep already drawn pins on the displayed seam when switching skins.
 new MutationObserver(()=>{
  for(const track of [live,replay])for(const group of track.groups){
   group.center=pinPosition(group.contacts[0]);
   group.marker.setAttribute('transform',markerTransform(group.center));
  }
 }).observe(svg,{attributes:true,attributeFilter:['data-table-model']});

 function updateAngle(){
  angleOverlay.replaceChildren();
  angleOverlay.setAttribute('display','none');
  const contact=active?.group.contacts[active.index];
  if(!angleToggle.checked||!visible||!contact)return;
  // Anchor the rays at the measured cushion face, not the UI pin on the wood.
  const [x,y]=position(contact.point);
  const inward=INWARD[contact.rail],[nx,ny]=inward;
  const max=shown.world?.c;
  if(!max)return;
  const [left,top]=position([0,0]),[right,bottom]=position([max.width,max.height]);
  const bounds=[left,top,right,bottom],unitsPerMetre=(right-left)/max.width;
  const normalLength=railArrowLength([x,y],inward,bounds,unitsPerMetre*.97);
  const normal=mark('line',{x1:x,y1:y,x2:x+nx*normalLength,y2:y+ny*normalLength,'data-rail-angle-normal':''});
  angleOverlay.append(normal);
  const clamp=(n,lo,hi)=>Math.max(lo,Math.min(hi,n));
  const rays=railAngleRays(contact);
  const similar=rays.length===2&&rays[0].ray[0]*rays[1].ray[0]+rays[0].ray[1]*rays[1].ray[1]>.95;
  for(const entry of rays.reverse()){
   const incoming=entry.kind==='in',[ux,uy]=entry.ray;
   const speed=incoming?contact.before.speed:contact.after.speed;
   const target=unitsPerMetre*clamp((incoming ? .44 : .59)+speed*.13,.45,1.22);
   const length=railArrowLength([x,y],entry.ray,bounds,target);
   if(length<3)continue;
   rayLine(angleOverlay,x,y,entry,length);
   angleArc(angleOverlay,x,y,inward,entry,Math.min(length*.6,incoming?24:35));
   // Place each label at the end of its own ray. Fixed top/bottom slots
   // wrongly swapped the two labels on a right-rail hit travelling upwards.
   const ax=x+ux*(length+(incoming?5:9)),ay=y+uy*(length+(incoming?5:9));
   const lx=clamp(ax,left+42,right-42),ly=clamp(ay,top+14,bottom-12);
   const shift=nx?(similar?incoming?-14:14:uy<-.04?-11:uy>.04?11:incoming?-11:11):
    (similar?incoming?-22:22:ux<-.04?-16:ux>.04?16:incoming?-21:21);
   const label=mark('text',{x:nx?lx:clamp(lx+shift,left+42,right-42),y:nx?clamp(ly+shift,top+14,bottom-12):ly,
    'data-rail-angle-label':entry.kind,'text-anchor':'middle','dominant-baseline':'central'});
   label.textContent=(incoming?'Вход':'Выход')+' '+dec(entry.angle,1)+'°';
   angleOverlay.append(label);
  }
  angleOverlay.setAttribute('display','');
 }
 angleToggle.addEventListener('change',updateAngle);
 function close(focus=false){
  const marker=active?.group.marker;
  if(marker){marker.setAttribute('aria-expanded','false');marker.querySelector('[data-rail-selected]')?.removeAttribute('data-rail-selected');}
  active=null;angleToggle.checked=false;updateAngle();detail.open=false;slowCushion.set(null);card.hidden=true;
  if(focus&&visible&&marker?.isConnected)marker.focus({preventScroll:true});
 }
 function appendTrend(host,type,trend){
  const [arrow,speedDescription]=TRENDS[trend],badge=document.createElement('span');
  const label=type==='side'?'Боковое вращение':'Общее вращение';
  const description=type==='speed'?speedDescription:label+(trend==='down'?' замедлилось':trend==='up'?' ускорилось':' не изменилось на показанной точности');
  if(type==='speed')badge.dataset.railSpeedTrend=trend;
  badge.dataset.railValueTrend=trend;badge.title=description;
  badge.setAttribute('role','img');badge.setAttribute('aria-label',description);
  badge.textContent=arrow;host.append(' ',badge);
 }
 function keepCardInView(){
  if(!active||card.hidden||card.hasAttribute('data-popup-moved'))return;
  const board=svg.parentElement,viewport=window.visualViewport;
  const panel=svg.closest('#labPanel');
  const rotated=panel&&getComputedStyle(panel).getPropertyValue('--lab-rotated').trim()==='1';
  const bounds=board.getBoundingClientRect();
  const top=viewport?.offsetTop??0,end=top+(viewport?.height??window.innerHeight);
  const clippedTop=rotated?0:Math.min(bounds.height,Math.max(0,top-bounds.top));
  const clippedBottom=rotated?0:Math.min(bounds.height,Math.max(0,bounds.bottom-end));
  // These offsets reserve only the clipped portion of the board. The
  // popup then scrolls rather than falling off the window or the table.
  const scale=board.clientHeight/Math.max(1,bounds.height);
  card.style.setProperty('--rail-visible-start',Math.round(clippedTop*scale)+'px');
  card.style.setProperty('--rail-visible-end',Math.round(clippedBottom*scale)+'px');
 }
 window.addEventListener('scroll',e=>{if(e.target!==card)keepCardInView();},{capture:true,passive:true});
 window.addEventListener('resize',keepCardInView);
 window.visualViewport?.addEventListener('resize',keepCardInView);
 window.visualViewport?.addEventListener('scroll',keepCardInView);
 function render(group,index,focus=false){
  if(!visible||!group)return;
  const contact=group.contacts[index];
  if(!contact)return;
  if(active?.group!==group)close();
  group.marker.querySelector('[data-rail-selected]')?.removeAttribute('data-rail-selected');
  group.marker.querySelector('[data-rail-index="'+index+'"]')?.setAttribute('data-rail-selected','');
  active={group,index};
  card.dataset.anchor=contact.rail==='bottom'?'top':'bottom';
  group.marker.setAttribute('aria-expanded','true');
  title.textContent=RAIL_NAMES[contact.rail];
  card.dataset.railNumber=RAIL_NUMBERS[contact.rail];
  ball.textContent=(shown===replay?'Slow Mo · ':'')+contact.label+' · касание №'+contact.number+' · '+dec(contact.time,3)+' с от удара';
  nav.hidden=group.contacts.length===1;
  nav.querySelector('span').textContent=(index+1)+' / '+group.contacts.length;
  // Cycle within a group so the focused button never becomes disabled.
  const l=values(contact.before),r=values(contact.after);
  rows.forEach(([a,b],i)=>{a.textContent=l[i];b.textContent=r[i];});
  appendTrend(rows[0][1],'speed',railSpeedTrend(contact.before.speed,contact.after.speed));
  appendTrend(rows[1][1],'spin',railRotationTrend(contact.before.spin,contact.after.spin));
  for(const [i,state] of [contact.before,contact.after].entries()){
   const sub=document.createElement('small');sub.textContent='Боковое: '+signedSide(state.side);
   if(i===1)appendTrend(sub,'side',railRotationTrend(contact.before.side,contact.after.side));
   rows[1][i].append(sub);
  }
  detail.querySelector('p').textContent='Вход: '+secondarySpin(contact.before)+' · Выход: '+secondarySpin(contact.after)+' (об/с)';

  slowCushion.set(contact);
  drawAngleDiagram(card.querySelector('[data-rail-diagram]'),contact);
  for(const [kind,state] of [['in',contact.before],['out',contact.after]]){
   const value=Number.isFinite(state.angle)?dec(state.angle,1)+'°':'—';
   card.querySelector('[data-rail-diagram-value="'+kind+'"]').textContent=value;
   const direction=card.querySelector('[data-rail-angle-direction="'+kind+'"]');
   direction.hidden=!state.direction;direction.textContent=state.direction?state.direction+' вдоль борта':'';
  }
  card.hidden=false;keepCardInView();card.scrollTop=0;updateAngle();
  if(focus)closeButton.focus({preventScroll:true});
 }
 function setEnabled(enabled){
  if(visible===enabled)return;
  if(!enabled)close();
  visible=enabled;
  layer.style.display=enabled?'':'none';
  shown.element.setAttribute('display',enabled?'':'none');
 }
 setEnabled(false);
 function reset(track,world=null){
  if(track===shown)close();
  track.world=world;track.cursor=track.count=0;track.groups=[];
  track.element.replaceChildren();
 }
 function trackContact(track,contact){
  const center=pinPosition(contact);
  let group=nearbyGroup(track.groups,contact.rail,center);
  if(!group){
   const marker=mark('g',{tabindex:0,role:'button','data-training-rail-contact':track.groups.length,
    'aria-controls':card.id,'aria-expanded':'false','data-rail-number':RAIL_NUMBERS[contact.rail],transform:markerTransform(center)});
   const tooltip=mark('title'),badge=mark('text',{'data-rail-dot':'count',x:8,y:-5,'aria-hidden':'true'});
   marker.append(tooltip);
   track.element.append(marker);
   group={center,contacts:[],marker,tooltip,badge};
   track.groups.push(group);
  }
  const i=group.contacts.length,[x,y]=group.center,[px,py]=center,cx=px-x,cy=py-y,{marker,tooltip,badge}=group;
  group.contacts.push(contact);
  marker.append(mark('circle',{cx,cy,r:6,'data-rail-dot':'hit','data-rail-member':i}),
   mark('circle',{cx,cy,r:i===0?5.5:3.5,'data-rail-dot':'ring'}),
   mark('circle',{cx,cy,r:i===0?3.1:2.2,'data-rail-dot':'center','data-rail-index':i}));
  if(i) {badge.textContent=i+1;marker.append(badge);}
  const desc=i===0?RAIL_NAMES[contact.rail]+': контакт №'+contact.number+', '+contact.label:RAIL_NAMES[contact.rail]+': касаний '+(i+1);
  marker.setAttribute('aria-label',desc);tooltip.textContent=desc;
  if(active?.group===group){nav.hidden=false;nav.querySelector('span').textContent=(active.index+1)+' / '+group.contacts.length;}
 }
 function update(world,label,inReplay=false,readStarts=null){
  const track=inReplay?replay:live;
  if(shown!==track){
   close();shown.element.setAttribute('display','none');
   shown=track;shown.element.setAttribute('display',visible?'':'none');
  }
  if(!world)return;
  if(track.world!==world||track.cursor>world.events.length)reset(track,world);
  if(track.cursor===world.events.length)return;
  const contacts=railReviewContacts(world,{from:track.cursor,count:track.count,starts:readStarts?.()});
  track.cursor=world.events.length;
  track.count+=contacts.length;
  for(const contact of contacts)trackContact(track,{...contact,label:label(contact.id)});
 }
 document.addEventListener('pointerdown',e=>{
  if(active&&!card.contains(e.target)&&!layer.contains(e.target))close();
 },true);
 const markerFrom=e=>e.target.closest?.('[data-training-rail-contact]');
 // Intercept marks before existing cloth-drag, cue and pocket handlers.
 for(const type of ['pointerdown','pointerup','dblclick','contextmenu'])svg.addEventListener(type,e=>{
  if(!markerFrom(e))return;
  if(type==='contextmenu')e.preventDefault();
  e.stopImmediatePropagation();
 },true);
 svg.addEventListener('click',e=>{
  const marker=markerFrom(e);if(!marker||e.button!==0)return;
  e.preventDefault();e.stopImmediatePropagation();
  const group=shown.groups[Number(marker.dataset.trainingRailContact)],index=Number(e.target.dataset.railMember??0);
  if(active?.group===group&&active.index===index)close(true);else render(group,index,true);
 },true);
 svg.addEventListener('keydown',e=>{
  const marker=markerFrom(e);if(!marker||![' ','Enter','Escape'].includes(e.key))return;
  e.preventDefault();e.stopImmediatePropagation();if(e.repeat)return;
  if(e.key==='Escape'){close(true);return;}
  render(shown.groups[Number(marker.dataset.trainingRailContact)],0,true);
 },true);
 card.addEventListener('keydown',e=>{
  if(e.key==='Tab')return;
  e.stopPropagation(); // Keep native button activation, suppress table hotkeys.
  if(e.key==='Escape'){e.preventDefault();close(true);}
 });
 const cycle=delta=>{
  if(!active)return;
  const {group,index}=active,n=group.contacts.length;
  render(group,(index+delta+n)%n);
 };
 closeButton.onclick=()=>close(true);
 prev.onclick=()=>cycle(-1);
 next.onclick=()=>cycle(1);
 return {update,setEnabled,clear(){reset(live);reset(replay);},close};
}
