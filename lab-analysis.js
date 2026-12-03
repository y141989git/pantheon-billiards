import {ballTelemetry,describeContact,cushionAngleHistory} from './shot-analysis.js?v=138';
export function mountShotAnalysis({svg,clock,coords,label,radius,field,onPause,onStep,onRate}){
 const $=id=>document.getElementById(id),toggle=$('labAnalysisToggle'),body=$('labAnalysisBody'),rate=$('labAnalysisRate'),pause=$('labAnalysisPause'),step=$('labAnalysisStep'),ball=$('labAnalysisBall'),events=$('labAnalysisEvents'),summary=$('labAnalysisMetrics'),detail=$('labAnalysisContact'),state=$('labAnalysisState'),ns='http://www.w3.org/2000/svg';
 // The vertical launch mark represents an impulse, not sustained acceleration.
 const traceBox=document.createElement('details');traceBox.open=true;
 const traceTitle=document.createElement('summary');traceTitle.textContent='Скорость битка по времени';
 const traceHelp=document.createElement('small');traceHelp.textContent='Кий разгоняется до касания. При толчке биток сразу получает стартовую скорость; трение сукна действует с первого движения. Скачки на графике — контакты.';
 const traceValue=document.createElement('p');traceValue.id='labSpeedTraceReading';
 const chart=document.createElementNS(ns,'svg');chart.id='labSpeedTrace';
 chart.setAttribute('viewBox','0 0 282 94');
 chart.setAttribute('role','img');chart.setAttribute('aria-label','Скорость ударного шара по времени, м/с');
 chart.style.cssText='display:block;width:100%;max-width:420px;height:auto;color:inherit';
 function traceNode(tag,attrs,text){
  const node=document.createElementNS(ns,tag);
  for(const [k,v] of Object.entries(attrs))node.setAttribute(k,v);
  if(text!==undefined)node.textContent=text;
  chart.append(node);return node;
 }
 traceNode('path',{d:'M27 10V73H260',fill:'none',stroke:'currentColor',opacity:'.55'});
 const highLabel=traceNode('text',{x:24,y:15,'text-anchor':'end','font-size':9,fill:'currentColor'});
 traceNode('text',{x:23,y:75,'text-anchor':'end','font-size':9,fill:'currentColor'},'0');
 const endLabel=traceNode('text',{x:260,y:87,'text-anchor':'end','font-size':9,fill:'currentColor'});
 traceNode('text',{x:27,y:87,'font-size':9,fill:'currentColor'},'0 с');
 const line=traceNode('path',{fill:'none',stroke:'currentColor','stroke-width':2});
 const launchMark=traceNode('line',{x1:27,x2:27,y1:73,stroke:'currentColor','stroke-width':3});
 const markers=traceNode('g',{fill:'currentColor'});
 traceBox.append(traceTitle,traceHelp,traceValue,chart);summary.after(traceBox);
 let traceSource=null,traceCount=-1;
 function renderSpeedTrace(trace){
  if(trace===traceSource&&traceCount===(trace?.points.length??0))return;
  traceSource=trace;traceCount=trace?.points.length??0;chart.style.display=trace?'block':'none';
  if(!trace){traceValue.textContent='Выполните удар, чтобы увидеть график.';return;}
  const points=trace.points,last=points.at(-1),elapsed=Math.max(.5,last.time-trace.launch.time);
  const top=Math.max(1,Math.ceil(points.reduce((max,p)=>Math.max(max,p.speed),0)));
  const x=time=>27+233*(time-trace.launch.time)/elapsed;
  const y=speed=>73-58*speed/top;
  const num=(v,d)=>v.toFixed(d).replace('.',',');
  line.setAttribute('d','M'+points.map(p=>x(p.time).toFixed(2)+','+y(p.speed).toFixed(2)).join('L'));
  launchMark.setAttribute('y2',y(trace.launch.speed));
  highLabel.textContent=top+'';
  endLabel.textContent=num(elapsed,2)+' с';
  markers.replaceChildren(...points.filter(p=>p.kind&&p.kind!=='launch').map(p=>{
   const mark=document.createElementNS(ns,'circle'),title=document.createElementNS(ns,'title');
   mark.setAttribute('cx',x(p.time));mark.setAttribute('cy',y(p.speed));mark.setAttribute('r',2.5);
   title.textContent=({ball:'Соударение',rail:'Борт',jaw:'Губка',pocket:'Луза'})[p.kind]+' · '+num(p.time-trace.launch.time,3)+' с';
   mark.append(title);return mark;
  }));
  traceValue.textContent='Старт '+num(trace.launch.speed,2)+' м/с · '+num(last.time-trace.launch.time,3)+' с: '+num(last.speed,2)+' м/с';
 }
 const rail=document.createElement('details');rail.className='labRailTelemetry';
 const railTitle=document.createElement('summary');railTitle.textContent='Углы отскоков от бортов';
 const railHelp=document.createElement('small');railHelp.textContent='К перпендикуляру борта: 0° в лоб, 90° вдоль борта.';
 const railList=document.createElement('ol');railList.id='labAnalysisRailAngles';
 rail.append(railTitle,railHelp,railList);traceBox.after(rail);
 const overlay=document.createElementNS(ns,'text');for(const [k,v] of Object.entries({'font-size':11,'font-weight':700,'text-anchor':'middle',fill:'#fff',stroke:'#18372f','stroke-width':1.6,'paint-order':'stroke','pointer-events':'none'}))overlay.setAttribute(k,v);overlay.style.display='none';svg.append(overlay);let current=null,live=false,previous=undefined,count=-1,selectedStriker=null,stamp='';
 const put=(root,rows)=>{root.replaceChildren(...rows.map(([k,v])=>{const line=document.createElement('div'),a=document.createElement('span'),b=document.createElement('strong');a.textContent=k;b.textContent=v;line.append(a,b);if(root===summary&&['Скорость','Боковой винт','Горизонтальная ось','По направлению движения'].includes(k))line.className='labReadoutKey';return line;}));};
 function contact(){const es=current?.events??[],i=events.value==='latest'?es.length-1:Number(events.value);put(detail,describeContact(es[i],label,current?.c?.radius));if(!es.length)detail.textContent='Контактов пока нет.';}
 function renderRail(){
  const items=cushionAngleHistory(current?.events??[],ball.value);
  railTitle.textContent='Углы отскоков от бортов · '+items.length;
  railList.replaceChildren(...items.map(({index,time,inAngle,outAngle})=>{
   const li=document.createElement('li'),button=document.createElement('button');
   button.type='button';button.title='Показать событие: вход → выход · Нет отдельной горячей клавиши';
   button.textContent=time.toFixed(2)+' с · '+inAngle.toFixed(1)+'° → '+outAngle.toFixed(1)+'°';
   button.onclick=()=>{events.value=String(index);contact();};
   li.append(button);return li;
  }));
  if(!items.length){const li=document.createElement('li');li.textContent='У выбранного шара пока нет отскоков.';railList.append(li);}
 }
 function paint(w){if(!toggle.checked||!w||!w.running){overlay.style.display='none';return;}const b=w.balls.find(x=>x.id===ball.value);if(!b||b.potted){overlay.style.display='none';return;}const [x,y]=coords(b);overlay.setAttribute('x',Math.max(field.x+36,Math.min(field.x+field.w-36,x)));overlay.setAttribute('y',Math.max(field.y+10,y-radius-4));overlay.style.display='';}
 function render(w,isLive,striker){current=w;live=isLive;selectedStriker=striker;body.hidden=!toggle.checked;if(!toggle.checked){overlay.style.display='none';return;}renderSpeedTrace(w?.speedTrace);pause.disabled=!isLive;step.disabled=!isLive||!clock.paused;pause.textContent=clock.paused?'Продолжить':'Пауза';rate.value=String(clock.rate);state.textContent=w?(isLive?(clock.paused?'Пауза':'Удар в процессе'):'Последний завершённый удар')+' · '+w.time.toFixed(3)+' с':'Выполните удар для анализа.';
 if(w!==previous){previous=w;count=-1;stamp='';const ids=w?.balls.map(b=>b.id)??[];ball.replaceChildren(...ids.map(id=>{const o=document.createElement('option');o.value=id;o.textContent=label(id);return o;}));ball.value=ids.includes(striker)?striker:ids[0]??'';events.replaceChildren(new Option('Последнее событие','latest'));}const es=w?.events??[];
 if(es.length!==count){for(let i=Math.max(0,count);i<es.length;i++){const e=es[i];events.add(new Option((i+1)+'. '+e.time.toFixed(3)+' с · '+({ball:'Шары',rail:'Борт',jaw:'Губка',pocket:'Луза'})[e.kind]+' · '+e.ids.map(label).join(' / '),String(i)));}count=es.length;contact();renderRail();}
 const b=w?.balls.find(x=>x.id===ball.value),t=ballTelemetry(b,w?.c?.radius),key=JSON.stringify(t);if(key!==stamp){stamp=key;if(t){const f=v=>v.toFixed(3),spin=t.sideRPM<0?'правый':t.sideRPM>0?'левый':'нет';put(summary,[['Скорость',f(t.speed)+' м/с'],['Боковой винт',Math.round(Math.abs(t.sideRPM))+' об/мин · '+spin],['Горизонтальная ось',Math.round(t.horizontalRPM)+' об/мин'],['По направлению движения',t.longitudinalRPM===null?'—':Math.round(t.longitudinalRPM)+' об/мин'],['Скольжение по сукну',f(t.slip)+' м/с'],['Путь',f(t.distance)+' м'],['Режим',t.state]]);overlay.textContent=f(t.speed)+' м/с · '+Math.round(Math.abs(t.sideRPM))+' об/мин';}else summary.textContent='Нет данных удара.';}paint(isLive?w:null);
 }
 toggle.onchange=()=>{if(!toggle.checked){clock.setRate(1);if(clock.paused)onPause(false);}render(current,live,selectedStriker);};rate.onchange=()=>{onRate(Number(rate.value));render(current,live,selectedStriker);};pause.onclick=()=>onPause(!clock.paused);step.onclick=()=>onStep();ball.onchange=()=>{stamp='';render(current,live,selectedStriker);renderRail();};events.onchange=contact;
 return {render,paint,hide(){overlay.style.display='none';current=null;previous=undefined;count=-1;stamp='';live=false;},enabled:()=>toggle.checked};
}
