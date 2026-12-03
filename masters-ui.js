const NS='http://www.w3.org/2000/svg';
const SPINS=[
 ['Центр',0,0],['Верх',.36,0],['Верхний правый',.30,.30],['Правый',0,.36],
 ['Нижний правый',-.30,.30],['Низ',-.36,0],['Нижний левый',-.30,-.30],['Левый',0,-.36],['Верхний левый',.30,-.30]
];
const pick=(x,a,b)=>Math.max(a,Math.min(b,x));
const number=(n,digits=2)=>Number.isFinite(n)?new Intl.NumberFormat('ru-RU',{maximumFractionDigits:digits,minimumFractionDigits:digits}).format(n):'—';
const time=t=>{
 const whole=Math.max(0,Math.round(t||0)),min=Math.floor(whole/60);
 const s=String(whole%60).padStart(2,'0');
 return min<60?min+':'+s:Math.floor(min/60)+':'+String(min%60).padStart(2,'0')+':'+s;
};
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
const kindName=k=>({ball:'соударение шаров',rail:'борт',jaw:'губка',pocket:'забитие'})[k]??k;
export function mountMasters(root,{shots,runShot,sourceUrl}){
 root.classList.add('masters');
 root.innerHTML=`<div class="masters-intro"><div><p class="masters-eyebrow">РЕАЛЬНЫЕ МАТЧИ · СВОБОДНАЯ ПИРАМИДА</p><h1>Удары мастеров</h1><p>Эпизоды из реальных матчей. Сравнивайте измеренную траекторию с расчётом движка и проверяйте, как меняет удар винт.</p></div><a class="masters-source" target="_blank" rel="noopener noreferrer">Официальная запись ↗</a></div>
 <div class="masters-layout"><div class="masters-picker"><h2>Эпизоды</h2><label>Выберите удар<select class="masters-select" aria-label="Выберите удар мастера"></select></label><div class="masters-options" role="group" aria-label="Эпизоды матча"></div></div>
 <div class="masters-main"><article class="masters-card"><div class="masters-shothead"><div><div class="masters-chapter"></div><h2 class="masters-title"></h2></div><div class="masters-scope"></div></div>
 <p class="masters-evidence"></p>
 <svg class="masters-board" viewBox="-.12 -.12 3.74 1.99" role="img" aria-label="Траектории шаров на столе, измеренные и рассчитанные"></svg>
 <div class="masters-legend"><span><i class="masters-solid"></i> Измерено по кадрам</span><span><i class="masters-dash"></i> Расчёт движка</span><span>Разрыв линии: нет замера</span></div>
 <div class="masters-controls"><button type="button" class="masters-play" aria-label="Воспроизвести">▶ Смотреть</button><button type="button" class="masters-reset">↺ Сначала</button><label>Темп <select class="masters-rate"><option value="0.25">0,25×</option><option value="0.5">0,5×</option><option value="1" selected>1×</option></select></label><output class="masters-clock" aria-live="off">0,00 с</output><input class="masters-range" aria-label="Время воспроизведения" type="range" min="0" max="1" step="0.001" value="0"></div></article>
 <div class="masters-info"><article class="masters-card"><h3>Измерение и модель</h3><dl class="masters-metrics"></dl><p class="masters-outcomes" role="status"></p></article><article class="masters-card"><h3>Точка на битке</h3><div class="masters-spin"><svg viewBox="0 0 100 100" width="94" height="94" role="img" aria-label="Выбранная точка на битке"><circle cx="50" cy="50" r="43" fill="#e8b754" stroke="#805b1d" stroke-width="2"/><path d="M14 50H86M50 14V86" stroke="#92651d" stroke-dasharray="3 4"/><circle class="masters-dot" cx="50" cy="50" r="5" fill="#b52832" stroke="#fff" stroke-width="2"/></svg><label>Гипотеза винта<select class="masters-spin-select"></select></label></div><p class="masters-spinnote"></p></article></div></div></div>`;
 const $=name=>root.querySelector('.masters-'+name);
 const board=$('board'), slide=$('range'),select=$('select'),options=$('options'),play=$('play'),spin=$('spin-select'),clock=$('clock');
 const source=$('source');source.href=sourceUrl;
 SPINS.forEach(([label],i)=>spin.append(new Option(label,i)));
 const gallery=shots.map((s,i)=>{
  select.append(new Option((i+1)+'. '+s.title+(s.match?' · '+s.match:''),i));
  const b=document.createElement('button');b.type='button';b.className='masters-option';b.setAttribute('aria-pressed','false');b.dataset.index=i;
  const mark=document.createElement('strong');mark.className='masters-number';mark.textContent=String(i+1).padStart(2,'0');
  const name=document.createElement('span');name.textContent=s.title;
  const stamp=document.createElement('small');stamp.textContent=time(s.chapterS);stamp.title=s.match??'Володин — Миронова';
  b.append(mark,name,stamp);b.onclick=()=>choose(i);options.append(b);return b;
 });
 let index=0,t=0,end=0,shot=null,result=null,modelTracks={},playing=false,raf=0,last=null;
 const surface=svg('g',{});
 surface.append(svg('rect',{x:-.09,y:-.09,width:3.68,height:1.93,rx:.09,fill:'#6b3927'}),
  svg('rect',{x:-.015,y:-.015,width:3.53,height:1.78,rx:.045,fill:'#16674f',stroke:'#094536','stroke-width':.029}),
  svg('path',{d:'M .875 0 V1.75 M2.625 0V1.75',stroke:'#55a181','stroke-width':.008,opacity:.42}));
 for(const x of [.875,1.75,2.625])surface.append(svg('circle',{cx:x,cy:.875,r:.017,fill:'#9dc6a3',opacity:.55}));
 for(const [x,y,r] of [[0,0,.067],[3.5,0,.067],[0,1.75,.067],[3.5,1.75,.067],[1.75,0,.061],[1.75,1.75,.061]]){
  surface.append(svg('circle',{cx:x,cy:y,r,fill:'#0c3029',stroke:'#826447','stroke-width':.01}));
 }
 const dynamic=svg('g',{});
 board.append(surface,dynamic);
 const msplay=()=>{play.textContent=playing?'Ⅱ Пауза':'▶ Смотреть';play.setAttribute('aria-label',playing?'Приостановить':'Воспроизвести');};
 function stop(){playing=false;last=null;cancelAnimationFrame(raf);raf=0;msplay();}
 function draw(){
  if(!shot||!result)return;
  slide.value=String(t);clock.value=number(t)+' с';clock.textContent=clock.value;
  const trace=result.frames??[],layers=[];
  const colors=new Map();
  const roles=[...new Set([...shot.balls.map(b=>b.id),...Object.keys(shot.track??{})])];
  roles.forEach((id,i)=>colors.set(id,id===shot.striker?'#ffd35b':i===1?'#f4f6ff':i%2?'#bee2ff':'#e5caff'));
  Object.entries(shot.track??{}).forEach(([id,pts])=>{
   const color=colors.get(id),reference=drawMeasured(pts,t);
   if(reference.path)layers.push(svg('path',{d:reference.path,stroke:color,'stroke-width':.017,fill:'none','stroke-linecap':'round','stroke-linejoin':'round',opacity:.92}));
   if(reference.position)layers.push(svg('circle',{cx:reference.position[0],cy:reference.position[1],r:.034,stroke:color,'stroke-width':.009,fill:color,'fill-opacity':.66}));
  });
  const frameIndex=latest(trace,t);
  if(frameIndex>=0){
   const model=framePosition(trace[frameIndex],trace[frameIndex+1],t);
   for(const b of model){
    let path='',lastX,lastY;
    for(const [pt,x,y] of modelTracks[b.id]??[]){
     if(pt>t+1e-8)break;
     path+=(path?' L':' M')+x+','+y;lastX=x;lastY=y;
    }
    if(path&&!b.potted&&Math.hypot(b.x-lastX,b.y-lastY)>=.003)path+=' L'+b.x+','+b.y;
    const color=colors.get(b.id)??'#fff';
    if(path)layers.push(svg('path',{d:path,stroke:color,'stroke-width':.011,'stroke-dasharray':'.027 .026',fill:'none','stroke-linecap':'round',opacity:.8}));
    if(!b.potted)layers.push(svg('circle',{cx:b.x,cy:b.y,r:.037,stroke:color,'stroke-width':.009,'stroke-dasharray':'.032 .019',fill:'none'}));
   }
  }
  dynamic.replaceChildren(...layers);
 }
 function tick(now){
  if(!playing)return;
  if(last!==null)t=Math.min(end,t+Math.min(.1,(now-last)/1000)*Number($('rate').value));
  last=now;draw();
  if(t>=end)stop();else raf=requestAnimationFrame(tick);
 }
 function calculate(keepPoint=false){
  stop();result=null;
  const guess=shot.recommendedSpin;
  const [,vertical,side]=spin.value==='model'?[guess.label,guess.vertical,guess.side]:(SPINS[Number(spin.value)]??SPINS[0]);
  $('dot').setAttribute('cx',50+side*43);
  $('dot').setAttribute('cy',50-vertical*43);
  try{
   result=runShot(shot,{vertical,side});
   if(!result||!result.frames?.length)throw Error('Траектория не рассчитана');
  }catch(error){$('outcomes').textContent='Не удалось рассчитать удар. Попробуйте выбрать его повторно.';dynamic.replaceChildren();slide.disabled=play.disabled=true;return;}
  modelTracks={};
  for(const f of result.frames){
   for(const b of f.balls){
    if(b.potted)continue;
    const history=modelTracks[b.id]??(modelTracks[b.id]=[]);
    const lastPoint=history.at(-1);
    if(!lastPoint||Math.hypot(b.x-lastPoint[1],b.y-lastPoint[2])>=.009)history.push([f.t,b.x,b.y]);
   }
  }
  end=Math.max(result.frames.at(-1).t,...Object.values(shot.track??{}).map(x=>x.at(-1)?.[0]??0),.01);
  t=keepPoint?Math.min(t,end):0;slide.max=String(end);slide.disabled=play.disabled=false;
  const metrics=$('metrics'),measuredSpeed=Number.isFinite(result.initialSpeed)?result.initialSpeed:Math.hypot(...shot.velocity);
  const rmse=result.comparison?.rmsM,samples=result.comparison?.samples;
  const rows=[
    [shot.sampleKind==='segment'?'Скорость шара в начале отрезка':'Начальная скорость шара',number(measuredSpeed)+' м/с'],
    ['Сила на шкале тренажёра',Number.isFinite(result.powerPercent)?(result.beyondScale?'Выше шкалы':('≈ '+number(result.powerPercent,0)+'%')):'—'],
    ['Расхождение с видео',Number.isFinite(rmse)&&samples>0?number(rmse*100,1)+' см по '+samples+' точкам':'Нет сопоставимых точек']
  ];
  metrics.replaceChildren(...rows.map(([label,value])=>{
   const row=document.createElement('div'),dt=document.createElement('dt'),dd=document.createElement('dd');
   dt.textContent=label;dd.textContent=value;row.append(dt,dd);return row;
  }));
  const evidence=document.createElement('small');evidence.textContent=(shot.speedLabel??'')+(shot.sampleKind==='segment'?' Сила относится к запуску отрезка, а не к исходному удару кия.':' Сила указана в условных единицах тренажёра, не в ньютонах.');
  metrics.append(evidence);
  const eventList=(result.events??[]).filter(e=>['ball','rail','jaw','pocket'].includes(e.kind)).slice(0,6).map(e=>kindName(e.kind));
  $('outcomes').textContent='Видео: '+(shot.observedOutcome??'нет надёжной разметки')+' Расчёт: '+(result.outcome??'не определено')+(eventList.length?' События модели: '+eventList.join(' → ')+'.':'');
  draw();
 }
 function choose(i){
  if(!shots[i])return;
  index=i;shot=shots[i];select.value=String(i);spin.querySelector('[value="model"]')?.remove();
  if(Number.isFinite(shot.recommendedSpin?.vertical)&&Number.isFinite(shot.recommendedSpin?.side)){
   spin.prepend(new Option('Подбор модели: '+(shot.recommendedSpin.label??'проверенная гипотеза'),'model'));
   spin.value='model';
  }else spin.value='0';
  gallery.forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)));
  source.href=shot.sourceUrl??sourceUrl;
  $('chapter').textContent=(shot.match??'Володин — Миронова')+' · '+time(shot.chapterS)+' '+(shot.clockLabel??'в официальном повторе');
  $('title').textContent=shot.title;
  $('scope').textContent=shot.scope??(shot.sampleKind==='launch'?'Запуск с измеренной скорости':'Измеренный отрезок');
  $('evidence').textContent=shot.evidence??'';
  $('spinnote').textContent=(shot.spinHint??'')+(shot.sampleKind==='segment'
   ?' На схеме условное эквивалентное вращение в начале отрезка, а не положение наклейки кия в исходном ударе.'
   :' Точка на схеме задаёт гипотезу для модели, а не подтверждённую точку удара мастера.');
  calculate();
 }
 select.onchange=()=>choose(Number(select.value));
 spin.onchange=()=>calculate(true);
 play.onclick=()=>{if(playing){stop();return;}if(!result)return;if(t>=end)t=0;playing=true;last=null;msplay();raf=requestAnimationFrame(tick);};
 $('reset').onclick=()=>{stop();t=0;draw();};
 slide.oninput=()=>{stop();t=Number(slide.value);draw();};
 return {open(){if(!shot)choose(index);},close(){stop();}};
}
