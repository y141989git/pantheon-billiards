import {ballTelemetry,describeContact,cushionAngleHistory} from './shot-analysis.js?v=138';
export function mountShotAnalysis({svg,clock,coords,label,radius,field,onPause,onStep,onRate}){
 const $=id=>document.getElementById(id),toggle=$('labAnalysisToggle'),body=$('labAnalysisBody'),rate=$('labAnalysisRate'),pause=$('labAnalysisPause'),step=$('labAnalysisStep'),ball=$('labAnalysisBall'),events=$('labAnalysisEvents'),summary=$('labAnalysisMetrics'),detail=$('labAnalysisContact'),state=$('labAnalysisState'),ns='http://www.w3.org/2000/svg';
 const rail=document.createElement('details');rail.className='labRailTelemetry';
 const railTitle=document.createElement('summary');railTitle.textContent='Углы отскоков от бортов';
 const railHelp=document.createElement('small');railHelp.textContent='К перпендикуляру борта: 0° в лоб, 90° вдоль борта.';
 const railList=document.createElement('ol');railList.id='labAnalysisRailAngles';
 rail.append(railTitle,railHelp,railList);summary.after(rail);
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
 function render(w,isLive,striker){current=w;live=isLive;selectedStriker=striker;body.hidden=!toggle.checked;if(!toggle.checked){overlay.style.display='none';return;}pause.disabled=!isLive;step.disabled=!isLive||!clock.paused;pause.textContent=clock.paused?'Продолжить':'Пауза';rate.value=String(clock.rate);state.textContent=w?(isLive?(clock.paused?'Пауза':'Удар в процессе'):'Последний завершённый удар')+' · '+w.time.toFixed(3)+' с':'Выполните удар для анализа.';
 if(w!==previous){previous=w;count=-1;stamp='';const ids=w?.balls.map(b=>b.id)??[];ball.replaceChildren(...ids.map(id=>{const o=document.createElement('option');o.value=id;o.textContent=label(id);return o;}));ball.value=ids.includes(striker)?striker:ids[0]??'';events.replaceChildren(new Option('Последнее событие','latest'));}const es=w?.events??[];
 if(es.length!==count){for(let i=Math.max(0,count);i<es.length;i++){const e=es[i];events.add(new Option((i+1)+'. '+e.time.toFixed(3)+' с · '+({ball:'Шары',rail:'Борт',jaw:'Губка',pocket:'Луза'})[e.kind]+' · '+e.ids.map(label).join(' / '),String(i)));}count=es.length;contact();renderRail();}
 const b=w?.balls.find(x=>x.id===ball.value),t=ballTelemetry(b,w?.c?.radius),key=JSON.stringify(t);if(key!==stamp){stamp=key;if(t){const f=v=>v.toFixed(3),spin=t.sideRPM<0?'правый':t.sideRPM>0?'левый':'нет';put(summary,[['Скорость',f(t.speed)+' м/с'],['Боковой винт',Math.round(Math.abs(t.sideRPM))+' об/мин · '+spin],['Горизонтальная ось',Math.round(t.horizontalRPM)+' об/мин'],['По направлению движения',t.longitudinalRPM===null?'—':Math.round(t.longitudinalRPM)+' об/мин'],['Скольжение по сукну',f(t.slip)+' м/с'],['Путь',f(t.distance)+' м'],['Режим',t.state]]);overlay.textContent=f(t.speed)+' м/с · '+Math.round(Math.abs(t.sideRPM))+' об/мин';}else summary.textContent='Нет данных удара.';}paint(isLive?w:null);
 }
 toggle.onchange=()=>{if(!toggle.checked){clock.setRate(1);if(clock.paused)onPause(false);}render(current,live,selectedStriker);};rate.onchange=()=>{onRate(Number(rate.value));render(current,live,selectedStriker);};pause.onclick=()=>onPause(!clock.paused);step.onclick=()=>onStep();ball.onchange=()=>{stamp='';render(current,live,selectedStriker);renderRail();};events.onchange=contact;
 return {render,paint,hide(){overlay.style.display='none';current=null;previous=undefined;count=-1;stamp='';live=false;},enabled:()=>toggle.checked};
}
