import {prepareSearch,searchSite,searchExcerpt,deepLink,spotlight,staticSearchEntries} from './site-search-index.js?v=280';
const files=['index.html','academy.html','french-jaw-exercise.html','engine-compare.html'];
const here=location.pathname.split('/').at(-1)||'index.html';
const safeId=value=>typeof value==='string'&&/^[a-zA-Z0-9._-]{1,140}$/.test(value);
const toDoc=html=>new DOMParser().parseFromString(html,'text/html');
const read=async(url,type='json')=>{
 const r=await fetch(url,{cache:'no-cache'});if(!r.ok)throw Error(String(r.status));
 return type==='text'?r.text():r.json();
};
const row=(title,body,section,href,keywords='')=>({title,body,section,href,keywords});
const list=v=>Array.isArray(v)?v:[];
const join=(...v)=>v.flat(2).filter(x=>typeof x==='string'||typeof x==='number').join(' · ');
const sections=[
 ['Онлайн-академия','Занятия и тренировки','academy.html','уроки обучение'],
 ['Симулятор русского бильярда','Прицел и физика пирамиды','./#lab','русский тренировка'],
 ['Симулятор пула','Американский пул','./#pool','pool'],
 ['Готовые расстановки','Каталог позиций в симуляторе','./#find/lab/ready/all','позиции'],
 ['Теория','Движение шаров и техника удара','./#theory','винт физика'],
 ['Методички','Интерактивные уроки и инструкции','academy.html#methods','руководство'],
 ['Официальные правила','Правила и документы федераций','academy.html#official-rules','Россия Казахстан'],
 ['Удары мастеров','Измеренные удары для проверки физики','./#masters','видео матчи'],
 ['Разборы матчей','Счёт, отыгрыши, атаки и восстановленные позиции','./match-reviews.html','видео матчи статистика'],
 ['Сталев — Миронова · «Корона» 2020','Ход матча и ключевые эпизоды','./match-reviews.html#corona-2020','Legend Cup БК Легенда сетка статистика'],
 ['Эталонные удары','Проверочные замеры физики','./#master-references','замеры'],
 ['Верхние ракурсы','Записи матчей с видом сверху','./#master-overhead','видео'],
 ['Все упражнения','Тренировочный каталог','./#exercises','библиотека'],
 ['Упражнения из видео','Позиции из матчей','./#video-exercises','восстановленные'],
 ['Калибровка','Сверка с реальным столом','./#calibration-guide','измерения'],
 ['Сравнение с реальностью','Точность модели и ограничения','./#engine-realism','физика'],
 ['Оборудование','Столы, шары и характеристики','./#equipment-report','размер масса'],
 ['История версий','Изменения OnBill','./#find/history/release/latest','что нового']
].map(([t,b,url,k])=>row(t,b,'Разделы OnBill',url,k));
const namedControls=[
 ['Профиль движка','labEngineProfiles','Базовый · Легенда Короны · опыт · настройки физики'],
 ['Горячие клавиши','labQuickKeys','клавиатура управление шорткаты'],
 ['Точка на битке','labTip','наклейка центр винт вращение'],
 ['Сила удара','labPower','скорость шкала'],
 ['Риск удара · Монте-Карло','labRisk','вероятность промаха разброс попадание'],
 ['Упругость бортов','labCushionPreset','нормальные турнирные пробитые резина'],
 ['Вид сбоку','labStrokeMenuButton','имитация кия мост боковая проекция'],
 ['Готовые расстановки','labReadyToggle','упражнения каталог позиций'],
 ['Звуки','labSound','звук музыка'],
 ['Замедленный повтор · Slow Mo','labReplay','слоумо повтор анимация'],
 ['Прогноз траектории','labPredict','стрелки путь шаров'],
 ['Песочница','labSandboxTools','рука рогатка резинка бросок'],['Удар','labStrike','бить пробел кий']
];
async function loadIndex(){
 const tasks=files.map(async file=>{
  const doc=file===here?document:toDoc(await read('./'+file,'text'));
  if(file==='index.html'){
   // Index the same technical passport the app renders, without initializing the simulator.
   const copy=doc.createElement('div');copy.id='enginePanel';
   const engine=await import('./engine-guide.js?v=155');
   engine.renderEngineGuide(copy);
   if(file===here){
    const engineDoc=toDoc('<section id="enginePanel"></section>');
    engineDoc.getElementById('enginePanel').append(...copy.children);
    var engineRows=staticSearchEntries(engineDoc,file);
   }else if(!doc.getElementById('engineContent').children.length)doc.getElementById('engineContent').append(...copy.children);
  }
  const rows=staticSearchEntries(doc,file,file===here);
  if(engineRows)rows.push(...engineRows);
  if(file==='index.html'){
   for(const [id,title,keywords] of [
    ['poolAim','Направление кия','прицел угол'],['poolForce','Сила удара','скорость шкала'],
    ['poolReplay','Повтор удара','повторить'],['poolRack','Пирамида','разбой шары'],
    ['poolPlayMode','Режим игры / расстановки','пул редактор'],['poolStrike','Удар','бить кий']
   ])if(doc.getElementById(id))rows.push(row(title,'','Симулятор пула',deepLink('pool','entry',id),keywords));
   const {settingsCatalog,settingSearchId}=await import('./settings-search.js?v=252');
   const valid=new Set();
   for(const s of settingsCatalog(doc,true)){
    const id=settingSearchId(s);if(valid.has(id))continue;valid.add(id);
    rows.push(row(s.title,'', 'Симулятор · '+s.section,deepLink('lab','control',id),s.keywords));
   }
   for(const [t,id,k] of namedControls)if(!valid.has(id)&&(doc.getElementById(id)||id==='labEngineProfiles'))rows.push(row(t,'','Симулятор',deepLink('lab','control',id),k));
  }
  return rows;
 });
 tasks.push((async()=>{
  const {searchableManualSections}=await import('./simulator-manual.js?v=252');
  return searchableManualSections().map(x=>row(x.title+' · '+x.subtitle,toDoc(x.html).body.textContent,
   'Симулятор · инструкция',deepLink('lab','entry','instruction-'+x.id)));
 })());
 tasks.push((async()=>{
  const {mergeLibrary}=await import('./exercises.js?v=155');
  let local=[];try{local=list(JSON.parse(localStorage.getItem('pantheon-billiards-v1')||'[]'));}catch(_){}
  let xs;try{xs=mergeLibrary(local);}catch(_){xs=mergeLibrary();}
  return xs.map(e=>row(e.title,join(e.description,e.goal,e.features),'Упражнения · №'+e.id,deepLink('exercises','exercise',e.id),join(e.id,e.category,e.tags)));
 })(),(async()=>{
  const {readyCards}=await import('./ready-setups.js?v=full-tip');
  return readyCards.filter(x=>x.id!=='exercises').map(x=>row(x.title,x.copy,'Симулятор · готовые расстановки',deepLink('lab','ready',x.id)));
 })(),(async()=>{
  const {videoExercises}=await import('./video-exercises-data.js');
  return list(videoExercises).filter(x=>safeId(x.id)).map(x=>row(x.title,join(x.description,x.source,x.timestamp,x.note),'Упражнения из видео',deepLink('video-exercises','video',x.id)));
 })(),(async()=>{
  const v=await read('./academy-yura-notes.local.json');
  return list(v.cards).filter(x=>safeId(x.id)).map(x=>row(x.title,x.body,'Мои комментарии · '+x.topic,'./academy.html#yura-'+x.id,join(x.topic,x.source,x.time)));
 })(),(async()=>{
  const {releases}=await import('./history.js?v=253');
  return releases.filter(x=>safeId(x.version)).map(x=>row(x.version+' · '+x.title,x.body,'История версий',deepLink('history','release',x.version)));
 })(),(async()=>{
  const v=await read('./engine-compare-data.json');
  return list(v.cases).filter(x=>safeId(x.id)).map(x=>row(x.title,join(x.subtitle,x.details,x.observation),'Движок · сравнение версий','./engine-compare.html?case='+encodeURIComponent(x.id)+'#ec-viewer'));
 })());
 for(const url of [
  'masters-shots-101.json?v=150','masters-zverev-volodin-102.json?v=150',
  'masters-grankin-averyanov-104.json?v=150','masters-overhead-tracks-163.json?v=198'
 ])tasks.push((async()=>{
  const data=await read('./docs/match-analysis/'+url);
  return list(data.shots).filter(s=>safeId(s.id)&&/^[-a-z0-9]+$/.test(s.id)).map(s=>row(s.title,
   join(s.analysis,s.scope,s.evidence,s.observedOutcome,s.spinHint), 'Удары мастеров · '+(s.match??data.match??''),
   './#'+(s.catalogSection==='overhead'?'master-overhead':s.catalogSection==='masters'?'masters':'master-references')+'/'+s.id,join(s.tags,s.chapterS)));
 })());
 const settled=await Promise.allSettled(tasks);
 return prepareSearch([...sections,...settled.flatMap(r=>r.status==='fulfilled'?r.value:[])]);
}
function el(type,cls,text){
 const n=document.createElement(type);if(cls)n.className=cls;if(text)n.textContent=text;return n;
}
export function searchButton(className='onbSearchButton',mode='text'){
 const b=el('button',className);b.type='button';b.dataset.siteSearch='';b.setAttribute('aria-haspopup','dialog');b.setAttribute('aria-label','Поиск по сайту');if(mode==='icon')b.title='Поиск по сайту';
 const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
 svg.setAttribute('viewBox','0 0 24 24');svg.setAttribute('aria-hidden','true');
 const path=document.createElementNS(svg.namespaceURI,'path');path.setAttribute('d','M10.5 4a6.5 6.5 0 1 0 0 13 6.5 6.5 0 0 0 0-13Zm5.1 11.6L21 21');svg.append(path);
 b.append(svg);if(mode!=='icon')b.append(el('span','','Поиск по сайту'));
 return b;
}
const isTyping=n=>n?.closest?.('input,textarea,select,[contenteditable=true]');
let dialog,input,status,results,more,rec=null,pending,origin,cap,lastQ;
function initialize(){
 if(dialog)return;
 dialog=el('dialog','onbSearchDialog');dialog.setAttribute('aria-labelledby','onbSearchTitle');
 const top=el('header','onbSearchHead'),title=el('h2','','Поиск по OnBill'),close=el('button','onbSearchClose','×');title.id='onbSearchTitle';
 close.type='button';close.setAttribute('aria-label','Закрыть поиск');
 const form=el('form','onbSearchForm');form.setAttribute('role','search');
 input=el('input');input.type='search';input.autocomplete='off';input.spellcheck=false;input.maxLength=120;
 input.id='onbSearchQuery';input.placeholder='Например: клапштос, упругость бортов, Монте-Карло';
 const label=el('label','onbSearchLabel','Упражнения, комментарии, настройки и всё остальное');label.htmlFor=input.id;
 top.append(title,close);form.append(label,input);
 status=el('p','onbSearchStatus');status.setAttribute('role','status');
 results=el('ul','onbSearchResults');results.setAttribute('aria-label','Результаты поиска');
 more=el('button','onbSearchMore','Показать ещё');more.type='button';more.hidden=true;
 dialog.append(top,form,status,results,more);document.body.append(dialog);
 close.onclick=()=>dialog.close();
 dialog.addEventListener('cancel',e=>{e.preventDefault();dialog.close();});
 dialog.addEventListener('keydown',e=>{
  if(e.key==='Escape'){e.preventDefault();e.stopPropagation();dialog.close();return;}
  if(!['ArrowDown','ArrowUp'].includes(e.key))return;
  const links=[input,...results.querySelectorAll('a'),...(more.hidden?[]:[more])];
  const i=links.indexOf(document.activeElement);
  if(i<0)return;
  e.preventDefault();links[Math.max(0,Math.min(links.length-1,i+(e.key==='ArrowDown'?1:-1)))].focus();
 });
 dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close();});
 dialog.addEventListener('close',()=>{if(!dialog.open&&origin?.isConnected&&origin.getClientRects().length)origin.focus({preventScroll:true});});
 form.onsubmit=e=>{e.preventDefault();results.querySelector('a')?.click();};
 input.addEventListener('input',()=>{if(lastQ!==input.value){lastQ=input.value;cap=30;}draw();});
 more.onclick=()=>{const previous=cap;cap+=30;draw();results.querySelectorAll('a')[previous]?.focus();};
}
function draw(){
 const q=input.value.trim(),ready=rec??prepareSearch(sections),hits=q?searchSite(ready,q):ready.slice(0,9);
 status.textContent=q?(hits.length?'Найдено: '+hits.length+(rec?'':' · ищу в остальных разделах…'):rec?'Ничего не найдено. Попробуйте другое слово.':'Ищу по разделам…'):'Быстрые переходы';
 results.replaceChildren(...hits.slice(0,cap).map(x=>{
  const li=el('li'),a=el('a'),title=el('strong','',x.title),section=el('small','',x.section);
  a.href=x.href;a.append(title,section);
  if(x.body)a.append(el('span','onbSearchSnippet',searchExcerpt(x.body,q)));
  a.addEventListener('click',e=>{
   if(e.metaKey||e.ctrlKey||e.altKey||e.shiftKey)return;
   origin=null;dialog.close();
   if(a.href===location.href){e.preventDefault();window.dispatchEvent(new Event('hashchange'));}
  });
  li.append(a);return li;
 }));
 more.hidden=hits.length<=cap;
}
export function openSiteSearch(trigger){
 initialize();
 if(dialog.open)return;
 origin=trigger??document.activeElement;cap=30;lastQ=input.value;
 dialog.showModal();if(!matchMedia('(pointer:coarse)').matches){input.focus();input.select();}draw();
 if(!pending){
  pending=loadIndex().then(items=>{rec=items;if(dialog.open)draw();}).catch(()=>{rec??=prepareSearch(sections);if(dialog.open)draw();}).finally(()=>{pending=null;});
 }
}
document.addEventListener('click',e=>{
 const trigger=e.target.closest?.('[data-site-search]');
 if(!trigger)return;
 const toggle=trigger.closest('[data-site-nav]')?.querySelector('.onbMenuToggle');
 if(toggle?.getAttribute('aria-expanded')==='true')toggle.click();
 openSiteSearch(toggle??trigger);
});
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&dialog?.open){e.preventDefault();e.stopImmediatePropagation();dialog.close();return;}
 if(e.defaultPrevented||isTyping(e.target)||document.querySelector('dialog[open]'))return;
 if(e.key==='/'&&!e.metaKey&&!e.ctrlKey&&!e.altKey){e.preventDefault();e.stopImmediatePropagation();openSiteSearch();}
},true);
if(here!=='index.html'){
 staticSearchEntries(document,here,true);
 const follow=()=>{
  let id;try{id=decodeURIComponent(location.hash.slice(1));}catch(_){return;}
  if(!/^(?:find-|yura-|stop-|word-|close-ball-rule$|ec-viewer$)/.test(id))return;
  const go=()=>spotlight(document.getElementById(id));
  requestAnimationFrame(()=>{
   if(go())return;
   const lazy=new MutationObserver(()=>{if(go())lazy.disconnect();});
   lazy.observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:['hidden']});
   setTimeout(()=>lazy.disconnect(),5000);
  });
 };
 follow();window.addEventListener('hashchange',follow);
}
