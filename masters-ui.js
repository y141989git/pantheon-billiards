import {readBallSet,ballRadiusPx,normalizeBallSet,ballSetProfile,DEFAULT_BALL_SET} from './equipment-profiles.js?v=133';
import {setPocketLabels,tableMarkup,field,scale} from './table.js?v=175';
import {buildOverheadCatalog,mountOverheadCatalog} from './overhead-views.js?v=198';
import {matchCommentary,trainingCommentary} from './masters-commentary.js?v=1';
const NS='http://www.w3.org/2000/svg';
const CATALOG={
 masters:{title:'Удары мастеров',hash:'#masters',intro:'Подборка забитых ударов из реальных матчей. Смотрите то, что удалось измерить по видео, и сравнивайте с расчётом движка.'},
 overhead:{title:'Верхние ракурсы',hash:'#master-overhead',intro:'Проверенные эпизоды с видом сверху и отдельные неполные фрагменты. Замеры и подборка забитых ударов остаются в своих разделах.'},
 reference:{title:'Эталонные удары',hash:'#master-references',intro:'Отдельные замеры для проверки физики: скорость, отскоки от бортов, контакты с губками и движение после разбоя. Замер сам по себе не означает, что физика была изменена.'}
};
export function mastersCatalogSection(shot){return ['masters','overhead'].includes(shot.catalogSection)?shot.catalogSection:'reference';}
export function mastersCatalogRoute(hash){
 const match=/^#(masters|master-references|master-overhead)(?:\/([-a-z0-9]+))?$/.exec(hash??'');
 return {section:match?.[1]==='master-references'?'reference':match?.[1]==='master-overhead'?'overhead':'masters',id:match?.[2]??null};
}
const SPINS=[
 ['Центр',0,0],['Верх',.36,0],['Верхний правый',.30,.30],['Правый',0,.36],
 ['Нижний правый',-.30,.30],['Низ',-.36,0],['Нижний левый',-.30,-.30],['Левый',0,-.36],['Верхний левый',.30,-.30],['Накат',.4,0]
];
const pick=(x,a,b)=>Math.max(a,Math.min(b,x));
const number=(n,digits=2)=>Number.isFinite(n)?new Intl.NumberFormat('ru-RU',{maximumFractionDigits:digits,minimumFractionDigits:digits}).format(n):'—';
const time=t=>{
 const whole=Math.max(0,Math.round(t||0)),min=Math.floor(whole/60);
 const s=String(whole%60).padStart(2,'0');
 return min<60?min+':'+s:Math.floor(min/60)+':'+String(min%60).padStart(2,'0')+':'+s;
};
const timeRange=({start,end})=>time(start).padStart(5,'0')+'–'+time(end).padStart(5,'0');
function svg(tag,attributes){
 const e=document.createElementNS(NS,tag);
 Object.entries(attributes).forEach(([key,value])=>e.setAttribute(key,value));
 return e;
}
function latest(list,t,read=x=>x.t){
 let lo=0,hi=list.length;
 while(lo<hi){const middle=(lo+hi)>>1;if(read(list[middle])<=t+1e-8)lo=middle+1;else hi=middle;}
 return lo-1;
}
function interpolate(a,b,u){return a+(b-a)*u;}
function drawMeasured(points,t){
 if(!points?.length)return {path:'',position:null};
 const i=latest(points,t,p=>p[0]);
 if(i<0)return {path:'',position:null};
 let path='',p=null;
 for(let j=0;j<=i;j++){
  const [pt,x,y]=points[j],gap=j===0||pt-points[j-1][0]>.12;
  path+=(gap?' M':' L')+x+','+y;
 }
 const current=points[i],next=points[i+1],delta=t-current[0];
 if(Math.abs(delta)<1e-7)p=current.slice(1,3);
 else if(next&&next[0]-current[0]<=.12){
  const u=pick(delta/(next[0]-current[0]),0,1);
  p=[interpolate(current[1],next[1],u),interpolate(current[2],next[2],u)];
  path+=' L'+p.join(',');
 }
 return {path,position:p};
}
function framePosition(a,b,t){
 const u=b&&b.t>a.t?pick((t-a.t)/(b.t-a.t),0,1):0;
 const next=new Map((b?.balls??[]).map(x=>[x.id,x]));
 return a.balls.map(x=>{
  const q=next.get(x.id);
  return q&&!q.potted&&!x.potted?{...x,x:interpolate(x.x,q.x,u),y:interpolate(x.y,q.y,u)}:x;
 });
}
const ROLE={
 cue:{label:'Биток',fill:'#ffd350',rim:'#513815',mark:'Б'},
 object:{label:'Прицельный шар',fill:'#fff8eb',rim:'#474840',mark:'П'},
 other:{label:'Другой шар',fill:'#cfdbe4',rim:'#344453',mark:''},
 segment:{label:'Шар на отрезке',fill:'#82e1ed',rim:'#194c55',mark:'Ш'}
};
const FILM_PALETTE={
 white:{fill:'#fff8eb',rim:'#42463c'},
 yellow:{fill:'#ffd350',rim:'#513815'}
};
function ballAppearance(type,color){
 return {...ROLE[type],...(Object.hasOwn(FILM_PALETTE,color)?FILM_PALETTE[color]:{})};
}
function drawBall(b,type,source,color,radius){
 const {label,fill,rim,mark}=ballAppearance(type,color),group=svg('g',{'data-ball-id':b.id,'data-ball-role':type,'data-ball-source':source});
 if(Object.hasOwn(FILM_PALETTE,color))group.setAttribute('data-ball-color',color);
 const title=svg('title',{});title.textContent=label;
 group.append(title,svg('circle',{cx:b.x,cy:b.y,r:radius,stroke:rim,'stroke-width':.005,fill}));
 if(mark){
  const text=svg('text',{x:b.x,y:b.y+.0005,'text-anchor':'middle','dominant-baseline':'central','font-size':.031,'font-weight':900,fill:rim,'pointer-events':'none'});
  text.textContent=mark;group.append(text);
 }
 return group;
}
// A ghost marks a recorded ball centre, not a guessed line kink or the impact point on rubber.
export function masterContactMarkers(shot,events,mode,t){
  const modeled=mode==='model';
  const hits=modeled?(events??[]).map(e=>({...e,ball:e.ids?.[0]})):(shot.observedContacts??[]);
  const ids=new Set((shot.balls??[]).map(b=>b.id));
  return hits.filter(e=>['rail','jaw','lip'].includes(e.kind)&&ids.has(e.ball)
    &&[e.t,e.x,e.y].every(Number.isFinite)&&e.t>=0&&e.t<=t+1e-8);
}
const kindName=k=>({ball:'соударение шаров',rail:'борт',jaw:'губка',pocket:'забитие'})[k]??k;
export function mountMasters(root,{shots,runShot,sourceUrl,onTransfer,match,overhead={},ballSet=readBallSet()}){
 let evidenceSet=DEFAULT_BALL_SET;
 let radius=ballRadiusPx(evidenceSet)/(scale*1000);
 root.classList.add('masters');
 root.tabIndex=-1;
 root.innerHTML=`<div class="masters-intro"><div><p class="masters-eyebrow">РЕАЛЬНЫЕ МАТЧИ · СВОБОДНАЯ ПИРАМИДА</p><h1 class="masters-heading"></h1><p class="masters-intro-text"></p></div><a class="masters-source" target="_blank" rel="noopener noreferrer">Открыть запись матча ↗</a></div>
 <nav class="masters-catalog" aria-label="Каталоги ударов"><a class="masters-catalog-masters" href="#masters">Удары мастеров</a><a class="masters-catalog-overhead" href="#master-overhead">Верхние ракурсы</a><a class="masters-catalog-reference" href="#master-references">Эталонные удары</a></nav>
 <section class="masters-overhead" aria-label="Каталог верхних ракурсов" hidden></section>
 <p class="masters-overhead-back" hidden><a href="#master-overhead">← Все верхние ракурсы</a></p>
 <p class="masters-method" hidden><a href="https://github.com/y141989git/pantheon-billiards/tree/main/docs/match-analysis/accuracy" target="_blank" rel="noopener noreferrer">Методика и полный набор проверки ↗</a></p>
 <section class="masters-card masters-coaching" aria-labelledby="masters-coaching-title" hidden>
 <h2 id="masters-coaching-title">Учебные видео · объяснения тренера</h2>
 <p class="masters-coaching-source"></p>
 <ol class="masters-coaching-list"></ol>
 <p class="masters-coaching-note">Пересказ упражнений. «Борта» — ориентиры силы от тренера, а не замеры скорости в м/с.</p></section>
 <p class="masters-empty" hidden>В этом разделе пока нет эпизодов.</p>
 <div class="masters-layout"><div class="masters-picker"><h2 class="masters-list-heading">Эпизоды</h2><label><span class="masters-select-label">Выберите эпизод</span><select class="masters-select" aria-label="Выберите эпизод"></select></label><div class="masters-options" role="group" aria-label="Эпизоды матча"></div></div>
 <div class="masters-main"><article class="masters-card masters-stage"><div class="masters-shothead"><div><div class="masters-chapter"></div><h2 class="masters-title"></h2></div><div class="masters-scope"></div></div>
 <p class="masters-benchmark" hidden></p>
 <section class="masters-reading" aria-labelledby="masters-reading-heading">
  <h3 id="masters-reading-heading">Что видно в этом эпизоде</h3>
  <p class="masters-result-summary"></p>
  <p class="masters-evidence"></p>
  <dl><div><dt>Время в записи</dt><dd class="masters-timecode"></dd></div><div><dt>Точки на схеме</dt><dd class="masters-coverage"></dd></div></dl>
  <p class="masters-limits"></p>
 </section>
 <aside class="masters-broadcast" aria-labelledby="masters-broadcast-title" hidden>
 <div class="masters-broadcast-head"><h3 id="masters-broadcast-title">Комментарий трансляции</h3><span class="masters-broadcast-time masters-commentary-time"></span></div>
 <p class="masters-broadcast-summary"></p><p class="masters-broadcast-note">Короткий пересказ. Это контекст из трансляции, а не замер скорости, винта или результата.</p></aside>
 <div class="masters-modes" role="group" aria-label="Режим повтора"><button type="button" class="masters-mode-match" aria-pressed="true">По матчу</button><button type="button" class="masters-mode-model" aria-pressed="false">А если бы?</button><label class="masters-compare" hidden><input type="checkbox" class="masters-reference"> Показать след матча</label></div>
 <p class="masters-mode-note"></p>
 <svg class="masters-board" viewBox="12 13 764 422" preserveAspectRatio="xMinYMid meet" role="img" aria-label="Траектории шаров на столе, измеренные и рассчитанные"></svg>
 <div class="masters-legend"><span class="masters-legend-match"><i class="masters-solid"></i> Путь по видео</span><span class="masters-legend-model" hidden><i class="masters-dash"></i> Путь модели</span><span class="masters-legend-ring" hidden><i class="masters-ring"></i> Положение по видео</span><span class="masters-legend-gap">Разрыв линии: нет замера</span><span class="masters-legend-contacts" hidden><i class="masters-contact-key"></i> Шар в момент контакта</span></div>
 <div class="masters-roles" aria-label="Роли шаров"></div>
 <div class="masters-controls"><button type="button" class="masters-play" aria-label="Воспроизвести">▶ Смотреть</button><button type="button" class="masters-reset">↺ Сначала</button><label>Темп <select class="masters-rate"><option value="0.25">0,25×</option><option value="0.5">0,5×</option><option value="1" selected>1×</option></select></label><output class="masters-clock" aria-live="off">0,00 с</output><input class="masters-range" aria-label="Время воспроизведения" type="range" min="0" max="1" step="0.001" value="0"></div>
 <div class="masters-action"><button type="button" class="masters-transfer" hidden>Перенести в симулятор →</button><span class="masters-shortcut"><kbd>Пробел</kbd> Смотреть / пауза</span><p class="masters-transfer-status" role="status" hidden></p></div></article>
 <article class="masters-card masters-tactics" hidden><h3 class="masters-analysis-heading">Тактический разбор</h3><div class="masters-analysis"></div></article>
 <div class="masters-info"><article class="masters-card"><h3>Измерение и модель</h3><div class="masters-speed-checks"></div><dl class="masters-metrics"></dl><p class="masters-outcomes" role="status"></p></article><article class="masters-card masters-spin-card" hidden><h3>Точка на битке</h3><div class="masters-spin"><svg viewBox="0 0 100 100" width="94" height="94" role="img" aria-label="Выбранная точка на битке"><circle cx="50" cy="50" r="43" fill="#e8b754" stroke="#805b1d" stroke-width="2"/><path d="M14 50H86M50 14V86" stroke="#92651d" stroke-dasharray="3 4"/><circle class="masters-dot" cx="50" cy="50" r="5" fill="#b52832" stroke="#fff" stroke-width="2"/></svg><label>Гипотеза винта<select class="masters-spin-select"></select></label></div><p class="masters-spinnote"></p></article></div></div></div>`;
 const $=name=>root.querySelector('.masters-'+name);
 const coaching=$('coaching');
 $('coaching-source').textContent=trainingCommentary.source;
 $('coaching-list').replaceChildren(...trainingCommentary.clips.map(clip=>{
  const card=document.createElement('li');
  card.dataset.coachingClip=clip.id;
  const stamp=document.createElement('span');stamp.className='masters-commentary-time';stamp.textContent=timeRange(clip);
  const title=document.createElement('h3');title.textContent=clip.title;
  const description=document.createElement('p');description.textContent=clip.summary;
  card.append(stamp,title,description);return card;
 }));
 const board=$('board'), slide=$('range'),select=$('select'),options=$('options'),play=$('play'),spin=$('spin-select'),clock=$('clock');
 const source=$('source'),bySection=Object.keys(CATALOG).map(key=>[key,$('catalog-'+key)]);
 const defaultMatch=match??'Володин — Миронова';
 const overheadCatalog=mountOverheadCatalog($('overhead'),buildOverheadCatalog({...overhead,shots}),{
  ballRadii:Object.fromEntries([...new Set(shots.map(s=>s.ballSet).filter(Boolean))].map(id=>[id,ballSetProfile(id).diameterMm/2000])),
  onTransfer:typeof onTransfer==='function'?s=>{
   stop();
   return onTransfer(s,{...(s.transferStart?.recommendedSpin??s.recommendedSpin??{}),ballSet});
  }:null
 });
 const shotMatch=s=>s.match??defaultMatch;
 SPINS.forEach(([label],i)=>spin.append(new Option(label,i)));
 const gallery=shots.map((s,i)=>{
  const b=document.createElement('button');b.type='button';b.className='masters-option';b.setAttribute('aria-pressed','false');b.dataset.index=i;b.dataset.shotId=s.id;
  const mark=document.createElement('strong');mark.className='masters-number';mark.textContent=String(i+1).padStart(2,'0');mark.title='Номер эпизода в каталоге, не номер шара';
  const name=document.createElement('span');name.textContent=s.title;
  const stamp=document.createElement('small');stamp.textContent=time(s.chapterS);stamp.title=shotMatch(s);
  b.append(mark,name,stamp);b.onclick=()=>choose(i,true);options.append(b);return b;
 });
 let section=null,index=-1,t=0,end=0,shot=null,result=null,modelTracks={},ballRoles=new Map(),ballColors=new Map(),mode='match',playing=false,active=false,raf=0,last=null;
 board.innerHTML=tableMarkup([],{free:true,ballSet}).replace(/id="([^"]+)"/g,(_,id)=>'id="master-'+id+'"').replace(/url\(#([^\)]+)\)/g,(_,id)=>'url(#master-'+id+')');
 function syncFurniture(){
  const lab=document.getElementById('labTable');
  if(!lab)return;
  for(const name of ['cloth','rubber','tournamentWood','woodSide']){
   const source=lab.querySelector('#lab-'+name),dest=board.querySelector('#master-'+name);
   if(!source||!dest)continue;
   const sourceStops=source.querySelectorAll('stop');
   dest.querySelectorAll('stop').forEach((stop,i)=>{
    const color=sourceStops[i]?.getAttribute('stop-color');
    if(color)stop.setAttribute('stop-color',color);
   });
  }
  const labWear=lab.querySelector('#lab-clothWear'),masterWear=board.querySelector('#master-clothWear');
  if(labWear&&masterWear)masterWear.style.display=labWear.style.display;
  const furniture=lab.querySelector('[data-rail-furniture]'),oldFurniture=board.querySelector('[data-rail-furniture]');
  if(furniture&&oldFurniture){
   const cloned=furniture.cloneNode(true);
   for(const node of [cloned,...cloned.querySelectorAll('*')]){
    for(const attr of [...node.attributes]){
     const changed=attr.value
      .replace(/url\(#lab-([^\)]+)\)/g,'url(#master-$1)')
      .replace(/^#lab-/,'#master-');
     if(attr.name==='id'&&changed.startsWith('lab-'))node.setAttribute(attr.name,'master-'+changed.slice(4));
     else if(changed!==attr.value)node.setAttribute(attr.name,changed);
    }
   }
   oldFurniture.replaceWith(cloned);
  }
  setPocketLabels(board,lab.dataset.pocketLabels);
 }
 const dynamic=svg('g',{transform:'translate('+field.x+' '+field.y+') scale('+(field.w/3.5)+')',class:'masters-overlay'});
 board.append(dynamic);
 const msplay=()=>{play.textContent=playing?'Ⅱ Пауза':'▶ Смотреть';play.setAttribute('aria-label',playing?'Приостановить':'Воспроизвести');};
 function stop(){playing=false;last=null;cancelAnimationFrame(raf);raf=0;msplay();}
 function observedPosition(id,points,position,t){
  if(position)return position;
  const observed=shot.observedStop;
  const direct=observed&&typeof observed==='object'&&Object.hasOwn(observed,id)?observed[id]:null;
  const stop=direct??(observed===true&&id===shot.striker?true:null);
  const lastPoint=points?.at(-1);
  if(stop===true&&lastPoint&&t>=lastPoint[0])return lastPoint.slice(1,3);
  if(stop&&typeof stop==='object'&&[stop.t,stop.x,stop.y].every(Number.isFinite)&&t>=stop.t)return [stop.x,stop.y];
  return null;
 }
 function draw(){
  if(!shot)return;
  slide.value=String(t);clock.value=number(t)+' с';clock.textContent=clock.value;
  const modeled=mode==='model',referenceShown=!modeled||$('reference').checked;
  const trace=result?.frames??[],layers=[],modelBalls=[],videoMarkers=[];
  if(referenceShown){
   const pointsById=shot.track??{},stop=shot.observedStop;
   const ids=new Set([...Object.keys(pointsById),...(stop&&typeof stop==='object'?Object.keys(stop):[])]);
   for(const id of ids){
    const pts=pointsById[id]??[],type=ballRoles.get(id)??'other',actual=ballColors.get(id),color=actual==='yellow'||(!actual&&type==='cue')?'#ffdc69':'#b2f3ff',reference=drawMeasured(pts,t);
    if(reference.path)layers.push(svg('path',{d:reference.path,'data-path-source':'video',stroke:color,'stroke-width':.017,fill:'none','stroke-linecap':'round','stroke-linejoin':'round',opacity:.93}));
    const position=observedPosition(id,pts,reference.position,t);
    if(position){
     const [x,y]=position;
     videoMarkers.push(modeled?svg('circle',{cx:x,cy:y,r:radius+.011,stroke:color,'stroke-width':.007,fill:'none',opacity:.85,'data-ball-id':id,'data-ball-source':'video'}):drawBall({id,x,y},type,'video',actual,radius));
    }
   }
  }
  const frameIndex=modeled?latest(trace,t):-1;
  if(frameIndex>=0){
   const positions=framePosition(trace[frameIndex],trace[frameIndex+1],t);
   for(const b of positions){
    let path='',lastX,lastY;
    for(const [pt,x,y] of modelTracks[b.id]??[]){
     if(pt>t+1e-8)break;
     path+=(path?' L':' M')+x+','+y;lastX=x;lastY=y;
    }
    if(path&&!b.potted&&Math.hypot(b.x-lastX,b.y-lastY)>=.003)path+=' L'+b.x+','+b.y;
    const type=ballRoles.get(b.id)??'other',actual=ballColors.get(b.id),color=ballAppearance(type,actual).fill;
    if(path){
     const attr={d:path,'data-path-source':'model',stroke:color,'stroke-width':.013,fill:'none','stroke-linecap':'round',opacity:.88};
     if(referenceShown)attr['stroke-dasharray']='.032 .026';
     layers.push(svg('path',attr));
    }
    if(!b.potted)modelBalls.push(drawBall(b,type,'model',actual,radius));
   }
  }
  const allContacts=masterContactMarkers(shot,result?.events,mode,Infinity);
  $('legend-contacts').hidden=!allContacts.length;
  const contacts=allContacts.filter(e=>e.t<=t+1e-8).map(hit=>{
    const type=ballRoles.get(hit.ball)??'other',color=ballAppearance(type,ballColors.get(hit.ball)).fill;
    const mark=svg('circle',{cx:hit.x,cy:hit.y,r:radius,fill:color,'fill-opacity':.21,
      stroke:color,'stroke-opacity':.82,'stroke-width':.007,
      'data-contact-ball':hit.ball,'data-contact-kind':hit.kind,'data-contact-source':modeled?'model':'video',
      'pointer-events':'none'});
    const title=svg('title',{});title.textContent=hit.label??(hit.kind==='jaw'?'Положение шара при контакте с губкой.':'Положение шара при контакте с бортом.');
    mark.append(title);return mark;
  });
  dynamic.replaceChildren(...layers,...contacts,...modelBalls,...videoMarkers);
 }
 function tick(now){
  if(!playing)return;
  if(last!==null)t=Math.min(end,t+Math.min(.1,(now-last)/1000)*Number($('rate').value));
  last=now;draw();
  if(t>=end)stop();else raf=requestAnimationFrame(tick);
 }
 function selectedSpin(){
  const guess=shot.recommendedSpin;
  const [,vertical,side]=spin.value==='model'?[guess.label,guess.vertical,guess.side]:(SPINS[Number(spin.value)]??SPINS[0]);
  return {vertical,side};
 }
 function speedChecks(){
  const rows=$('speed-checks'),video=Array.isArray(shot.velocity)&&shot.velocity.length===2&&shot.velocity.every(Number.isFinite)?Math.hypot(...shot.velocity):null,alt=mode==='model';
  const init=result?.initialSpeed,spin=selectedSpin();
  const speed=n=>Number.isFinite(n)?number(n)+' м/с':'—';
  const list=[
   {label:shot.sampleKind==='segment'?'Скорость в начале отрезка':'Скорость в начале удара',video,model:init,
    method:alt&&Number.isFinite(init)&&Number.isFinite(video)&&Math.abs(init-video)<1e-8?'Расчёт стартует с измеренной скорости. Дальше скорости могут различаться.':''},
   ...(Array.isArray(shot.speedChecks)?shot.speedChecks:[]).filter(x=>x&&typeof x.label==='string').map((check,i)=>{
    const modeled=(result?.speedChecks??[]).find(x=>(check.id&&x.id===check.id)||x.label===check.label)??result?.speedChecks?.[i];
    const vStatic=check.modelSpin;
    const validStatic=alt&&result&&!result.ballSet&&vStatic&&vStatic.vertical===spin.vertical&&vStatic.side===spin.side;
    return {...check,model:modeled?.model??(validStatic?check.model:null)};
   })
  ];
  rows.replaceChildren(...list.map(r=>{
   const item=document.createElement('div'),heading=document.createElement('div'),values=document.createElement('dl');
   item.className='masters-speed-check';heading.className='masters-speed-label';heading.textContent=r.label;item.append(heading,values);
   for(const [label,n] of [['На видео',r.video],...(alt?[['В расчёте',r.model]]:[])]){
    const value=document.createElement('div'),dt=document.createElement('dt'),dd=document.createElement('dd');
    dt.textContent=label;dd.textContent=speed(n);value.append(dt,dd);values.append(value);
   }
   if(typeof r.method==='string'&&r.method.trim()){const note=document.createElement('small');note.textContent=r.method;item.append(note);}
   return item;
  }));
 }
 function updateMetrics(){
  speedChecks();
  const metrics=$('metrics');
  const rmse=result?.comparison?.rmsM,samples=result?.comparison?.samples;
  const rows=[];
  if(result)rows.push(
    ['Сила на шкале тренажёра',Number.isFinite(result.powerPercent)?(result.beyondScale?'Выше шкалы':('≈ '+number(result.powerPercent,0)+'%')):'—'],
    ['Расхождение с видео',Number.isFinite(rmse)&&samples>0?number(rmse*100,1)+' см по '+samples+' точкам':'Нет сопоставимых точек']
  );
  metrics.replaceChildren(...rows.map(([label,value])=>{
   const row=document.createElement('div'),dt=document.createElement('dt'),dd=document.createElement('dd');
   dt.textContent=label;dd.textContent=value;row.append(dt,dd);return row;
  }));
  const evidence=document.createElement('small');evidence.textContent=(shot.speedLabel??'')+(result?(shot.sampleKind==='segment'?' Сила относится к запуску отрезка, а не к исходному удару кия.':' Сила указана в условных единицах тренажёра, не в ньютонах.'):'');
  metrics.append(evidence);
  const setup=document.createElement('small');
  setup.textContent='Эталон сравнения: '+ballSetProfile(evidenceSet).diameterMm+' мм. При переносе в симулятор: '+ballSetProfile(ballSet).diameterMm+' мм. Координаты и время видео не меняются.';metrics.append(setup);
  const eventList=(result?.events??[]).filter(e=>['ball','rail','jaw','pocket'].includes(e.kind)).slice(0,6).map(e=>kindName(e.kind));
  $('outcomes').textContent='Видео: '+(shot.observedOutcome??'нет надёжной разметки')+(result?' Расчёт: '+(result.outcome??'не определено')+(eventList.length?' События модели: '+eventList.join(' → ')+'.':''):'');
 }
 function calculate(keepPoint=false){
  stop();result=null;modelTracks={};
  const {vertical,side}=selectedSpin(),modeled=mode==='model';
  $('dot').setAttribute('cx',50+side*43);$('dot').setAttribute('cy',50-vertical*43);
  if(modeled){
   try{
    result=runShot(shot,{vertical,side,ballSet:evidenceSet});
    if(!result||!result.frames?.length)throw Error('Траектория не рассчитана');
   }catch(error){updateMetrics();$('outcomes').textContent+=' Не удалось рассчитать вариант. Попробуйте выбрать другой винт.';dynamic.replaceChildren();slide.disabled=play.disabled=true;return;}
   for(const f of result.frames){
    for(const b of f.balls){
     if(b.potted)continue;
     const history=modelTracks[b.id]??(modelTracks[b.id]=[]),lastPoint=history.at(-1);
     if(!lastPoint||Math.hypot(b.x-lastPoint[1],b.y-lastPoint[2])>=.009)history.push([f.t,b.x,b.y]);
    }
   }
  }
  const stops=shot.observedStop&&typeof shot.observedStop==='object'?Object.values(shot.observedStop):[];
  const measuredEnd=Math.max(...Object.values(shot.track??{}).map(x=>x.at(-1)?.[0]??0),...stops.map(x=>Number(x?.t)||0),Number.isFinite(shot.observedDuration)?shot.observedDuration:0,0);
  end=modeled?Math.max(result.frames.at(-1).t,$('reference').checked?measuredEnd:0,.001):Math.max(measuredEnd,.001);
  t=keepPoint?Math.min(t,end):0;slide.max=String(end);slide.disabled=play.disabled=!modeled&&measuredEnd<=0;
  updateMetrics();draw();
 }
 function modeUI(){
  const alt=mode==='model',compare=$('reference').checked;
  $('mode-match').setAttribute('aria-pressed',String(!alt));$('mode-model').setAttribute('aria-pressed',String(alt));
  $('spin-card').hidden=$('compare').hidden=$('legend-model').hidden=!alt;
  $('legend-match').hidden=$('legend-gap').hidden=alt&&!compare;
  $('legend-ring').hidden=!alt||!compare;
  $('legend-model').classList.toggle('masters-with-reference',alt&&compare);
  $('mode-note').textContent=alt
   ?(shot.sampleKind==='segment'?'Движок пересчитывает только этот отрезок от размеченного начала. Это не новый расчёт исходного удара кием.':'Движок заново разыгрывает эпизод от размеченной позиции. Это расчёт, а не кадры матча.')
     +' Вращение задаётся как гипотеза. Включите «Показать след матча», чтобы сравнить с замерами.'
   :'Это схема по отметкам на видео, не сама запись. Разрывы и отсутствующие линии означают, что положение шара на этих кадрах не измерено.';
 }
 function setMode(next){
  if(mode===next)return;
  mode=next;
  if(mode==='model'){spin.value='9';$('reference').checked=false;}
  modeUI();calculate();
 }
 $('mode-match').onclick=()=>setMode('match');
 $('mode-model').onclick=()=>setMode('model');
 $('reference').onchange=()=>{modeUI();calculate(true);};
 function choose(i,updateLink=false){
  if(!shots[i]||mastersCatalogSection(shots[i])!==section)return;
  if(updateLink)window.history.replaceState(window.history.state,'',CATALOG[section].hash+'/'+shots[i].id);
  index=i;shot=shots[i];
  evidenceSet=normalizeBallSet(shot.ballSet,DEFAULT_BALL_SET);radius=ballRadiusPx(evidenceSet)/(scale*1000);board.dataset.ballSet=evidenceSet;
  mode='match';select.value=String(i);spin.querySelector('[value="model"]')?.remove();
  if(Number.isFinite(shot.recommendedSpin?.vertical)&&Number.isFinite(shot.recommendedSpin?.side)){
   spin.prepend(new Option('Подбор модели: '+(shot.recommendedSpin.label??'проверенная гипотеза'),'model'));
   spin.value='model';
  }else spin.value='0';
  gallery.forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)));
  ballRoles=new Map(shot.balls.map(b=>{
   const raw=b.role==='target'?'object':b.role==='striker'?'cue':b.role;
   const role=Object.hasOwn(ROLE,raw)?raw:b.id===shot.striker?(shot.sampleKind==='segment'?'segment':'cue'):b.id==='target'||b.id==='object'||b.id===shot.expected?.ball?'object':'other';
   return [b.id,role];
  }));
  ballColors=new Map(shot.balls.filter(b=>Object.hasOwn(FILM_PALETTE,b.color)).map(b=>[b.id,b.color]));
  const keys=new Map();
  for(const [id,role] of ballRoles){
   const c=ballColors.get(id),appearance=ballAppearance(role,c);
   keys.set(role+':'+c,appearance);
  }
  $('roles').replaceChildren(...Array.from(keys.values(),appearance=>{
   const tag=document.createElement('span'),dot=document.createElement('i');
   dot.style.setProperty('--master-ball-color',appearance.fill);
   dot.style.setProperty('--master-ball-rim',appearance.rim);dot.textContent=appearance.mark;
   tag.append(dot,document.createTextNode(appearance.label));return tag;
  }));
  const analysis=Array.isArray(shot.analysis)?shot.analysis:[shot.analysis];
  const paragraphs=analysis.filter(v=>typeof v==='string'&&v.trim()).map(v=>{
   const p=document.createElement('p');p.textContent=v;return p;
  });
  const tactical=$('tactics');
  tactical.hidden=paragraphs.length===0;$('analysis').replaceChildren(...paragraphs);
  $('transfer-status').hidden=true;
  const link=shot.sourceUrl??(section==='overhead'?null:sourceUrl);
  source.hidden=!link;
  if(link){source.href=link;source.title='В записи найдите время, указанное в эпизоде';}else source.removeAttribute('href');
  const benchmark=$('benchmark');benchmark.hidden=section!=='reference';
  benchmark.textContent=shot.benchmarkId
   ?'В наборе регрессии: движок автоматически сравнивается с видео по размеченным параметрам. Это не означает, что весь удар совпадает.'
   :'Диагностический замер: пока не входит в автоматическую проверку движка.';
  if(shot.benchmarkUse==='exploratory')benchmark.textContent+=' Разведочный эпизод, не независимая проверка калибровки.';
  $('chapter').textContent=shotMatch(shot)+' · '+time(shot.chapterS)+' '+(shot.clockLabel??'в официальном повторе');
  $('title').textContent=shot.title;
  $('scope').textContent=shot.scope??(shot.sampleKind==='launch'?'Запуск с измеренной скорости':'Измеренный отрезок');
  $('result-summary').textContent=shot.observedOutcome??'Итог по видео надёжно не размечен.';
  $('evidence').textContent=shot.evidence??'';
  const samples=Object.values(shot.track??{}).map(points=>Array.isArray(points)?points.filter(p=>Array.isArray(p)&&p.length>=3&&p.slice(0,3).every(Number.isFinite)):[]).filter(points=>points.length);
  const count=samples.reduce((n,points)=>n+points.length,0);
  const timeCodes=samples.flatMap(points=>points.map(point=>point[0]));
  const duration=timeCodes.length?Math.max(...timeCodes)-Math.min(...timeCodes):0;
  $('timecode').textContent=time(shot.chapterS)+' '+(shot.clockLabel??'в официальном повторе');
  $('coverage').textContent=count?'Отметок: '+count+' · шаров: '+samples.length+(duration>0?' · интервал '+number(duration)+' с':''):'Нет размеченных координат траектории';
  $('limits').textContent=shot.sampleKind==='segment'
   ?'На схеме только размеченная часть движения, не весь удар. Скорость в начале отрезка не равна скорости сразу после удара кием. Точка на битке и вращение не следуют из этих координат напрямую.'
   :'Показаны только размеченные шары и моменты. Если отдельно не указано, точка удара по битку и вращение на видео не измерены.';
  const note=section==='masters'&&Object.hasOwn(matchCommentary,shot.id)?matchCommentary[shot.id]:null;
  $('broadcast').hidden=!note;
  $('broadcast-time').textContent=note?timeRange(note):'';
  $('broadcast-summary').textContent=note?.summary??'';
  $('spinnote').textContent=(shot.spinHint??'')+(shot.sampleKind==='segment'
   ?' На схеме условное эквивалентное вращение в начале отрезка, а не положение наклейки кия в исходном ударе.'
   :' Точка на схеме задаёт гипотезу для модели, а не подтверждённую точку удара мастера.');
  modeUI();calculate();
 }
 function openCatalog(route){
  if(route.section!=='overhead'||route.id)overheadCatalog?.close();
  const next=route.section,config=CATALOG[next];
  if(section!==next){
   stop();section=next;shot=null;index=-1;
   $('heading').textContent=config.title;
   $('intro-text').textContent=config.intro;
   $('method').hidden=coaching.hidden=next!=='reference';
   $('list-heading').textContent=next==='reference'?'Замеры':'Эпизоды';
   $('analysis-heading').textContent=next==='reference'?'Что показывает замер':'Тактический разбор';
   bySection.forEach(([key,link])=>{if(key===next)link.setAttribute('aria-current','page');else link.removeAttribute('aria-current');});
   select.replaceChildren();
   shots.forEach((s,i)=>{
    const visible=mastersCatalogSection(s)===next;
    gallery[i].hidden=!visible;
    if(visible)select.append(new Option((i+1)+'. '+s.title+' · '+shotMatch(s),i));
   });
   $('layout').hidden=!select.options.length;
   $('empty').hidden=!!select.options.length;
   if(!select.options.length)source.hidden=true;
  }
  const requested=route.id?shots.findIndex(s=>s.id===route.id&&mastersCatalogSection(s)===next):-1;
  $('overhead').hidden=next!=='overhead'||requested>=0;
  $('overhead-back').hidden=next!=='overhead'||requested<0;
  if(next==='overhead'){
   $('layout').hidden=requested<0;
   $('empty').hidden=true;
   if(requested>=0){if(requested!==index)choose(requested);}
   else{stop();shot=null;index=-1;source.hidden=true;}
   return;
  }
  if(requested>=0&&requested!==index)choose(requested);
  else if(!shot&&select.options.length)choose(Number(select.options[0].value));
 }
 select.onchange=()=>choose(Number(select.value),true);
 spin.onchange=()=>calculate(true);
 function toggle(){
  if(playing){stop();return;}
  if(play.disabled||!shot)return;
  if(t>=end)t=0;playing=true;last=null;msplay();raf=requestAnimationFrame(tick);
 }
 play.onclick=toggle;
 function spaceKey(e){
  if(!active||root.hidden||e.defaultPrevented||e.isComposing||e.repeat||e.altKey||e.ctrlKey||e.metaKey||e.shiftKey)return;
  if(e.code!=='Space'&&e.key!==' ')return;
  if(e.target?.closest?.('button,input,textarea,select,option,a[href],summary,[role="button"],[role="slider"],[role="combobox"],[role="listbox"],[contenteditable]:not([contenteditable=false]),dialog[open]'))return;
  if(play.disabled||!shot)return;
  e.preventDefault();toggle();
 }
 const transfer=$('transfer'),transferStatus=$('transfer-status');
 transfer.hidden=typeof onTransfer!=='function';
 transfer.onclick=async()=>{
  if(transfer.disabled||typeof onTransfer!=='function'||!shot)return;
  stop();transfer.disabled=true;transferStatus.hidden=true;
  try {
   if(await onTransfer(shot,{...selectedSpin(),ballSet})===false)throw Error('transfer');
  }catch(_){transferStatus.textContent='Не удалось перенести расстановку. Попробуйте выбрать эпизод и повторить.';transferStatus.hidden=false;}
  finally{transfer.disabled=false;}
 };
 $('reset').onclick=()=>{stop();t=0;draw();};
 slide.oninput=()=>{stop();t=Number(slide.value);draw();};
 return {
  open(){
   syncFurniture();
   openCatalog(mastersCatalogRoute(window.location.hash));
   if(!active){active=true;document.addEventListener('keydown',spaceKey);}
   if(!root.contains(document.activeElement))root.focus({preventScroll:true});
  },
  close(){active=false;document.removeEventListener('keydown',spaceKey);overheadCatalog?.close();stop();}
 };
}
