import {makeWorld,pocketGeometry,step,strike} from './physics-russian.js?v=pocket-audit';
import {equipmentPhysics,readBallSet,normalizeBallSet} from './equipment-profiles.js?v=133';
import {pocketProfileParams} from './pocket-profiles.js?v=146';

const variants=Object.freeze({
 reverse:{label:'Обратный винт',color:'#76e3ae',side:-.55,full:'follow'},
 zero:{label:'Без бокового',color:'#f9d98e',side:0,full:'no-side'},
 opposite:{label:'Противоположный винт',color:'#8fccff',side:.55,full:'opposite'}
});
const labConfig={...equipmentPhysics(),...pocketProfileParams('normal'),rubberCompression:.002};
const cornerId='BL',edge=.033,depth=.095;
// Center-of-rail study with separated balls; diagnostic, not footage.
const centerPresets={
 'super-pro-67':{x:0.0385,cueY:0.803,objectY:0.947,angle:1.5728907218972898,power:3.97,side:0.24,vertical:0.51},
 'premier-68':{x:0.0395,cueY:0.766,objectY:0.984,angle:1.5767304462516774,power:4,side:0.36,vertical:0.51}
};
const modeOf=mode=>mode==='lab'?'lab':'cue';
const variantOf=variant=>Object.hasOwn(variants,variant)?variant:'reverse';

export function fullFrenchExercise(variant,ballSet){
 const id=normalizeBallSet(ballSet),p=centerPresets[id],eq=equipmentPhysics({ballSet:id}),k=variantOf(variant);
 const params={...eq,...pocketProfileParams('normal'),pocketProfile:'normal',railRestitution:.82,slide:.20,roll:.018,
  cueMass:.7,cueLength:1.55,railCueAssist:true,railPowerLimit:true,rubberCompression:.002,cueElevation:0,squirtDegrees:1.8,swerveElevation:3.2};
 return {corner:cornerId,layout:[{id:'cue',x:p.x,y:p.cueY},{id:'one',x:p.x,y:p.objectY}],
  angle:p.angle,power:p.power,side:k==='zero'?0:k==='reverse'?p.side:-p.side,vertical:p.vertical,params,
  gap:p.objectY-p.cueY-2*eq.radius};
}
export function readyFrenchSnapshot(variant,ballSet){
 const spec=fullFrenchExercise(variant,ballSet);
 const layout=Object.fromEntries(spec.layout.map(b=>[b.id,[52+684*b.x/spec.params.width,53+342*b.y/spec.params.height]]));
 return {ballSet:spec.params.ballSet,layout,initial:layout,mode:'reference',heading:spec.angle,power:spec.power,side:spec.side,
  vertical:spec.vertical,params:{...spec.params,pocketProfile:'normal'},striker:'cue',target:'one',goalKind:'self',goalPocket:spec.corner,
  goalTarget:'one',pocketKind:'self',reality:'exact',immersive:true};
}

export function simulateFrenchExercise(mode,variant,ballSet){
 const lab=modeOf(mode)==='lab',k=variantOf(variant),choice=variants[k];
 let w,launchSpeed,spec=null;
 if(lab){
  const p=pocketGeometry(labConfig).find(p=>p.id===cornerId),a=-18*Math.PI/180;
  const x=p.x+p.tx*edge-p.nx*depth,y=p.y+p.ty*edge-p.ny*depth,v=.45;
  const vx=v*(p.nx*Math.cos(a)+p.tx*Math.sin(a)),vy=v*(p.ny*Math.cos(a)+p.ty*Math.sin(a));
  w=makeWorld([{id:'cue',x,y}],{...labConfig,recordVisuals:false});
  Object.assign(w.balls[0],{vx,vy,rx:.8*vx,ry:.8*vy,wz:choice.side});w.running=true;launchSpeed=v;
 }else{
  spec=fullFrenchExercise(k,ballSet);
  w=makeWorld(spec.layout,{...spec.params,recordVisuals:false});
  launchSpeed=strike(w,'cue',spec.angle,spec.power,spec.vertical,spec.side);
 }
 const positions=()=>w.balls.map(({id,x,y,potted,radius})=>({id,x,y,potted,radius}));
 const frames=[{time:w.time,balls:positions()}],points=[[w.balls[0].x,w.balls[0].y]];
 let i=0,activeUntil=0;
 while(w.running&&w.time<5){
  step(w);
  if(w.balls.some(b=>!b.potted&&Math.hypot(b.vx,b.vy)>.006))activeUntil=w.time;
  if(++i%5===0||!w.running){
   frames.push({time:w.time,balls:positions()});
   if(!w.balls[0].potted)points.push([w.balls[0].x,w.balls[0].y]);
  }
 }
 const events=w.events.filter(e=>e.ids.includes('cue'));
 const jaws=events.filter(e=>e.kind==='jaw'&&e.pocket===cornerId);
 const pot=events.find(e=>e.kind==='pocket');
 if(pot)points.push([pot.x,pot.y]);
 const duration=Math.min(w.time,Math.max(activeUntil+.10,(pot?.time??0)+.16));
 return {spec,world:w,launchSpeed,frames,points,jaws,pot,duration};
}

function mount(doc){
 const $=id=>doc.getElementById(id),svg=$('table'),ns='http://www.w3.org/2000/svg',win=doc.defaultView;
 const nfmt=(v,places=2)=>Number(v).toLocaleString('ru-RU',{minimumFractionDigits:places,maximumFractionDigits:places});
 const formValue=name=>doc.querySelector('input[name="'+name+'"]:checked').value;
 const node=(tag,attrs={},text=null)=>{
  const e=doc.createElementNS(ns,tag);for(const [k,v] of Object.entries(attrs))e.setAttribute(k,v);
  if(text)e.textContent=text;return e;
 };
 const cueColor='#eac74e';
 const map=(x,y)=>[x*1000,(y-1.6)*1000];
 let mode,variant,results,active,ballSet,t=0,last=null,raf=0,group;
 function showDiagram(){
  svg.querySelector('g')?.remove();
  svg.setAttribute('viewBox',mode==='lab'?'-42 -9 239 200':'-115 -1020 490 1195');
  group=node('g');svg.append(group);
  group.append(node('rect',{x:0,y:mode==='lab'?-140:-1025,width:mode==='lab'?223:375,height:mode==='lab'?290:1180,fill:'var(--felt)'}));
  if(mode==='cue'){
   const [x,y]=map(0,.875);
   group.append(node('line',{x1:x,y1:y,x2:x+240,y2:y,stroke:'#dfeee4','stroke-width':2,'stroke-dasharray':'7 8',opacity:.65}));
   group.append(node('text',{x:x+76,y:y-18,fill:'#f1f7f1','font-size':'28'},'Середина борта'));
  }
  const {world}=active,p=world.pockets.find(p=>p.id===cornerId),x=p.x,y=p.y;
  const lx=(side,deep)=>map(x+side*p.tx+deep*p.nx,y+side*p.ty+deep*p.ny);
  const a=lx(-p.m,0),b=lx(p.m,0),c=lx(p.m+p.flare,p.depth),d=lx(-p.m-p.flare,p.depth);
  group.append(node('polygon',{points:[a,b,c,d].map(z=>z.join(',')).join(' '),fill:'#0a1e16'}));
  group.append(node('line',{x1:a[0],y1:a[1],x2:b[0],y2:b[1],class:'lip'}));
  for(const {s:[x1,y1,x2,y2],kind,pocket} of world.railsGeometry){
   if(kind==='jaw'&&pocket!==cornerId)continue;
   const a=map(x1,y1),b=map(x2,y2);
   group.append(node('line',{x1:a[0],x2:b[0],y1:a[1],y2:b[1],class:kind}));
  }
  for(const k of [...Object.keys(variants).filter(k=>k!==variant),variant]){
   const r=results[k],style=variants[k];
   group.append(node('polyline',{points:r.points.map(q=>map(...q).join(',')).join(' '),class:'trajectory',
    stroke:style.color,'stroke-dasharray':k==='zero'?'5 3':k==='opposite'?'2 3':'none',opacity:k===variant?1:.75}));
   for(const e of r.jaws){
    const [cx,cy]=map(e.x,e.y);
    group.append(node('circle',{cx,cy,r:k===variant?4:3,fill:style.color,class:'hit'}));
   }
  }
  const [px,py]=map(x,y);
  group.append(node('text',{x:px+26,y:py+14,fill:'#e5f5e9','font-size':mode==='cue'?'28':'10'},'Угловая луза'));
  const overlay=node('g',{'data-moving-balls':''});group.append(overlay);
 }
 function paint(){
  const frames=active.frames;let lo=0,hi=frames.length-1;
  while(lo<hi){const mid=Math.ceil((lo+hi)/2);if(frames[mid].time<=t+.000001)lo=mid;else hi=mid-1;}
  const overlay=group.querySelector('[data-moving-balls]');overlay.replaceChildren();
  for(const b of frames[lo].balls){
   if(b.potted)continue;
   const [cx,cy]=map(b.x,b.y);
   overlay.append(node('circle',{cx,cy,r:b.radius*1000,fill:b.id==='cue'?cueColor:'#eee9d9',opacity:'.9',class:'ball','data-ball':b.id}));
   overlay.append(node('circle',{cx:cx-b.radius*350,cy:cy-b.radius*350,r:b.radius*207,fill:'#fff',opacity:'.4'}));
  }
  $('seek').value=Math.round(t*1000);$('time').value=nfmt(t)+' с';
  svg.dataset.motion=t===0?'ready':t>=active.duration?'finished':'moving';
  const happened=active.pot&&t>active.pot.time;
  $('outcome').textContent=happened?'Биток забит. Касаний губок: '+active.jaws.length+'.':
   t>=active.duration?'Биток не забит.':'';
 }
 function readout(){
  const jaw=active.jaws[0],rpm=jaw?jaw.sideBefore/active.world.balls[0].radius*60/(2*Math.PI):null;
  const rows=[
   ['Результат расчёта',active.pot?'Биток забит':'Биток не забит'],
   ['Первый приход к губке',jaw?nfmt(jaw.speedBefore)+' м/с':'Нет касания'],
   ['Боковое на первом касании',rpm===null?'—':nfmt(rpm/60)+' об/с'],
   ['Касаний губок',String(active.jaws.length)]
  ];
  if(active.spec)rows.splice(0,0,
   ['Зазор между шарами',nfmt(active.spec.gap*100,1)+' см'],
   ['Сила',nfmt(active.spec.power)],
   ['Точка на битке',(active.spec.side>0?'+':'')+nfmt(active.spec.side*active.spec.params.radius*1000,1)+' / +'+nfmt(active.spec.vertical*active.spec.params.radius*1000,1)+' мм']);
  const list=$('facts');list.replaceChildren();
  for(const [a,b] of rows){
   const dt=doc.createElement('dt'),dd=doc.createElement('dd');dt.textContent=a;dd.textContent=b;list.append(dt,dd);
  }
  const legend=$('legend');legend.replaceChildren();
  for(const [key,style] of Object.entries(variants)){
   const span=doc.createElement('span'),chip=doc.createElement('i');
   chip.style.setProperty('--track',style.color);span.append(chip,style.label+' · '+(results[key].pot?'забит':'не забит'));legend.append(span);
  }
 }
 function stop(){if(raf)win.cancelAnimationFrame(raf);raf=0;last=null;$('play').textContent='Проиграть выбранный вариант';}
 function reset(){
  stop();t=0;paint();$('outcome').textContent='Нажмите «Проиграть выбранный вариант».';
 }
 function select(){
  stop();t=0;
  const nextMode=formValue('mode');variant=formValue('variation');
  if(mode!==nextMode){
   mode=nextMode;ballSet=readBallSet();
   results=Object.fromEntries(Object.keys(variants).map(k=>[k,simulateFrenchExercise(mode,k,ballSet)]));
  }
  active=results[variant];
  $('seek').max=Math.round(active.duration*1000);
  $('method').textContent=mode==='lab'?
   'Лабораторный запуск к губке: шар 67 мм, одинаковый подвод. Меняется только боковое вращение. Линии показывают расчёт, не запись реального удара.':
   'Оба шара у середины короткого борта, между ними зазор. Сила и прицел одинаковы во всех вариантах. Точка на битке влияет и на подход к губке. Шары: '+(ballSet==='premier-68'?'68':'67')+' мм.';
  showDiagram();readout();reset();
 }
 for(const id of ['mode','variation'])$(id).addEventListener('change',select);
 $('reset').addEventListener('click',reset);
 $('play').addEventListener('click',()=>{
  if(raf){stop();return;}
  if(t>=active.duration)t=0;
  $('play').textContent='Пауза';
  function tick(now){
   if(last!==null)t=Math.min(active.duration,t+Math.min(50,now-last)*.36/1000);
   last=now;paint();
   if(t<active.duration)raf=win.requestAnimationFrame(tick);else stop();
  }
  raf=win.requestAnimationFrame(tick);
 });
 $('seek').addEventListener('input',()=>{
  stop();t=Math.min(active.duration,Number($('seek').value)/1000);paint();
 });
 $('open-sim').addEventListener('click',()=>{
  const snap=readyFrenchSnapshot(variant,readBallSet());
  if(!$('open-sim').dispatchEvent(new CustomEvent('onbill:academy-open',{bubbles:true,cancelable:true,
   detail:{url:'./#lab', title:'Француз: винт и губка',snapshot:snap}})))return;
  try{win.sessionStorage.setItem('pantheon-lab-reload-v1',JSON.stringify(snap));}
  catch(_){
   $('handoff-error').hidden=false;$('handoff-error').textContent='Браузер заблокировал передачу расстановки. В OnBill откройте «Готовые расстановки → Француз».';
   return;
  }
  win.location.assign(new URL('./#lab',win.location.href));
 });
 select();
}
if(typeof document!=='undefined')mount(document);
