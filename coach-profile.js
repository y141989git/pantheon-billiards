import {commentPosition,commentSnapshot} from './academy-comments.js?v=287';
import {readCoachFeedback} from './coach-feedback.js?v=292';

const q=id=>document.getElementById(id);
const el=(tag,text,className)=>{const a=document.createElement(tag);if(text)a.textContent=text;if(className)a.className=className;return a;};
const keys=['object-standard-half-tip','object-long-active','object-corner-roll','object-middle-roll','side-rail-active-follow','corner-choice'];
const defaults=[
 {topic:'Чужой',title:'Прямой удар по чужому',body:'Начни с контролируемой силы. Учитывай обе дистанции: от битка до прицельного и от прицельного до лузы.',position:{balls:{cue:[1.5,.75],one:[.66,.33]},target:'one',pocket:'TL',heading:Math.atan2(-.42,-.84),power:2.5}},
 {topic:'Чужой близко к лузе',title:'Тихий угловой накат',body:'Если вход прямой и прицельный стоит близко к лузе, попробуй тихий удар. На длинной дистанции такое решение легко не докатит шар.',position:{balls:{cue:[.51,.255],one:[.25,.125]},target:'one',pocket:'TL',heading:Math.atan2(-.13,-.26),power:1.5,vertical:.2}},
 {topic:'Свояк',title:'Вход вдоль длинного борта',body:'Смотри на путь битка после соударения, а не только на резку. Направление винта зависит от стороны захода и меняется в зеркальной позиции.'}
];
const clean=(value,limit)=>typeof value==='string'?value.trim().slice(0,limit):'';
const pockets={TL:[0,0],TM:[1.75,0],TR:[3.5,0],BR:[3.5,1.75],BM:[1.75,1.75],BL:[0,1.75]};
const NS='http://www.w3.org/2000/svg';
function diagram(position){
 const art=(tag,attrs)=>{const node=document.createElementNS(NS,tag);for(const [k,v] of Object.entries(attrs))node.setAttribute(k,v);return node;};
 const root=art('svg',{viewBox:'-.13 -.13 3.76 2.01',role:'img','aria-label':'Схема исходной позиции','class':'coach-table'});
 root.append(art('rect',{x:-.12,y:-.12,width:3.74,height:1.99,rx:.1,fill:'#603d2c'}),art('rect',{x:0,y:0,width:3.5,height:1.75,fill:'#277b66'}));
 for(const [id,[x,y]] of Object.entries(pockets))root.append(art('circle',{cx:x,cy:y,r:.045,fill:'#101a18',stroke:id===position.pocket?'#f8d172':'none','stroke-width':.025}));
 for(const [id,[x,y]] of Object.entries(position.balls))root.append(art('circle',{cx:x,cy:y,r:.038,fill:id===position.striker?'#f8d172':'#fff8df',stroke:'#23342c','stroke-width':.009}));
 return root;
}
function renderRule(rule,vetted){
 const card=el('article','','coach-card');
 card.append(el('p',clean(rule.topic,90),'coach-badge'),el('h3',clean(rule.title,150)),el('p',clean(rule.body,800)));
 const shot=commentPosition(rule.position);
 if(shot){
  card.append(diagram(shot),el('p',vetted?'Схема из игровой заметки, не кадр матча.':'Учебная схема, не запись матча.','coach-source'));
  const tryShot=el('button','Проверить в симуляторе','coach-try');tryShot.type='button';
  tryShot.setAttribute('aria-label','Проверить в симуляторе: '+clean(rule.title,150));
  tryShot.addEventListener('click',()=>{
   const snapshot=commentSnapshot(shot);
   if(!snapshot)return;
   try{sessionStorage.setItem('pantheon-lab-reload-v1',JSON.stringify(snapshot));location.assign('./#lab');}
   catch{q('coach-rules-status').textContent='Не удалось передать расстановку. Открой её из «Моих комментариев».';}
  });
  card.append(tryShot);
 }
 return card;
}
async function localData(path){
 try{const response=await fetch(path,{cache:'no-store',credentials:'same-origin'});if(response.ok)return await response.json();}catch{}
 return null;
}
function renderFeedback(){
 let feedback=[];
 try{feedback=readCoachFeedback(localStorage);}catch{}
 for(const [kind,id] of [['good','coach-good-count'],['bad','coach-bad-count'],['correction','coach-own-count']])q(id).textContent=String(feedback.filter(row=>row.rating===kind).length);
 if(!feedback.length){q('coach-feedback-status').textContent='В этом браузере пока нет оценок. Они появятся после проверки вариантов в симуляторе.';return;}
 const labels={good:'Понравился',bad:'Не подошёл',correction:'Свой вариант'};
 for(const row of feedback.slice(0,6)){
  const item=el('li');item.append(el('strong',labels[row.rating]+': '),document.createTextNode(row.label));
  if(row.note)item.append(el('p',row.note));
  q('coach-feedback-list').append(item);
 }
 q('coach-recent').hidden=false;
}
const minute=t=>Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0')+(t%1?','+Math.round((t%1)*10):'');
async function renderVideo(){
 const result=await localData('./match-reviews-local.json');
 const shots=result?.matches?.['corona-2020']?.firstRack?.verifiedShots;
 if(!Array.isArray(shots))return;
 for(const shot of shots.slice(0,8)){
  const text=clean(shot?.text,600);
  if(!Number.isFinite(shot?.time)||shot.time<0||!text)continue;
  const item=el('li');item.append(el('strong',minute(shot.time)+' '),document.createTextNode(text));q('coach-video-list').append(item);
 }
 if(q('coach-video-list').children.length){
  q('coach-video-list').hidden=false;
  q('coach-video-status').textContent='Проверенные эпизоды первой партии по кадрам записи. Это наблюдения, а не расшифровка аудиокомментария.';
 }
 const comparisons=result?.matches?.['corona-2020']?.coachComparisons;
 if(Array.isArray(comparisons)&&comparisons.length){
  const host=q('coach-video-list').parentElement,list=el('ul'),heading=el('h3','Совет и похожая позиция из матча');
  for(const sample of comparisons.slice(0,8)){
   const title=clean(sample?.title,140),evidence=clean(sample?.evidence,500),use=clean(sample?.use,500);
   if(!title||!evidence||!use)continue;
   const item=el('li');item.append(el('strong',title),el('p',evidence),el('p',use));list.append(item);
  }
  if(list.children.length)host.append(heading,list);
 }
}
async function renderRules(){
 const result=await localData('./academy-yura-notes.local.json');
 const notes=Array.isArray(result?.cards)?result.cards.filter(r=>clean(r?.title,150)&&clean(r?.body,800)):[];
 if(notes.length)q('coach-notes-count').textContent=String(notes.length);
 const chosen=keys.flatMap(key=>notes.find(r=>r.id===key)??[]);
 if(chosen.length){
  q('coach-rules-list').replaceChildren(...chosen.map(rule=>renderRule(rule,true)));
  q('coach-rules-status').textContent='Ключевые советы из «Моих комментариев». Полный список можно открыть в Академии.';
 }
}
q('coach-rules-list').append(...defaults.map(rule=>renderRule(rule,false)));
renderFeedback();
void renderRules();void renderVideo();
