import {clock,filters,matches,metricNames,sampleStats} from './match-reviews-data.js?v=1';

const $ = id => document.getElementById(id);
const el = (tag,className,content) => {
 const node=document.createElement(tag);
 if(className)node.className=className;
 if(content!==undefined)node.textContent=content;
 return node;
};
function link(className,title,href) {
 const node=el('a',className,title);node.href=href;return node;
}
function href(match,episode=null) {return '#'+match.id+(episode?'/'+episode.id:'');}
function playerName(match,episode) {
 return match.players.find(x=>x[0]===episode.player)?.[1]??'Игрок не подтверждён';
}
function card(title) {
 const node=el('section','mr-card');node.append(el('h3',null,title));return node;
}
const selected=$('mr-matches'),root=$('mr-review');
let positions={}, localMatches={}, lastMatch='', filter='all', assetsReady=false;

function renderCatalog() {
 selected.hidden=true;
 root.removeAttribute('aria-labelledby');
 const h=el('h2','mr-catalog-title','Матчи в архиве');
 const grid=el('div','mr-catalog');
 for(const m of matches){
  const a=link('mr-catalog-card','',href(m));
  const head=el('header','mr-catalog-head');
  head.append(el('p','mr-eyebrow',m.event),el('h3',null,m.title));
  a.append(head,el('p',null,m.story.body),el('span','mr-link-label','Открыть карточку →'));
  grid.append(a);
 }
 root.replaceChildren(h,grid);
}

function overview(m) {
 const intro=el('header','mr-head'), copy=el('div');
 const name=el('h2',null,m.title);name.id='mr-title';
 copy.append(el('p','mr-match-event',m.event),name,el('p',null,m.venue));
 intro.append(copy,el('span','mr-chip',m.discipline+' · '+clock(m.duration)));
 const notes=card(m.story.title);
 notes.append(el('p',null,m.story.body),el('p',null,m.story.read));
 if(m.story.caveat)notes.append(el('p','mr-note',m.story.caveat));
 const coverage=card('Что проверено');coverage.dataset.firstRackAnchor='';
 const list=el('ul','mr-coverage');
 for(const [value,detail] of [[m.coverage.index,m.coverage.indexDetail],[m.coverage.checked,m.coverage.checkedDetail]]){
  const li=el('li');li.append(el('strong',null,value),el('small',null,detail));list.append(li);
 }
 coverage.append(list);
 if(!m.scoreboard.length)return [intro,notes,coverage];
 const score=card('Ход счёта');
 const times=el('ol','mr-score');
 for(const {time,games,points} of m.scoreboard){
  const li=el('li');
  li.append(el('small',null,clock(time)),el('strong',null,(games??points).join(':')),el('small',null,games?'по партиям':'очки в решающей'));
  times.append(li);
 }
 score.append(el('p','mr-muted','Контрольные отметки по записи. Слева '+m.players[0][1]+', справа '+m.players[1][1]+'.'),times);
 return [intro,notes,coverage,score];
}

const pointPair = value => Array.isArray(value)&&value.length===2&&value.every(n=>Number.isSafeInteger(n)&&n>=0);
const firstRackClock = seconds => clock(seconds)+(seconds%1?','+Math.round((seconds%1)*10):'');
function showFirstRack(m) {
 if(root.querySelector('[data-first-rack]'))return;
 const anchor=root.querySelector('[data-first-rack-anchor]');
 const r=Object.hasOwn(localMatches,m.id)?localMatches[m.id]?.firstRack:null;
 if(!anchor||!r||!pointPair(r.points)||!pointPair(r.games))return;
 const panel=card('Первая партия · '+r.points.join(':'));panel.dataset.firstRack='';
 const early=r.leadByMironova;
 if(pointPair(early?.points)&&Number.isFinite(early.time)&&Number.isFinite(r.finalTime)){
  panel.append(el('p',null,'Миронова повела '+early.points[1]+':'+early.points[0]+' ('+firstRackClock(early.time)+'). Сталев выиграл '+r.points.join(':')+' ('+firstRackClock(r.finalTime)+'). По партиям '+r.games.join(':')+'.'));
 }
 if(typeof r.scope==='string')panel.append(el('p','mr-muted',r.scope));
 if(Array.isArray(r.verifiedShots)){
  const shots=el('ul','mr-coverage');
  for(const entry of r.verifiedShots){
   if(!Number.isFinite(entry?.time)||typeof entry.text!=='string')continue;
   const li=el('li');li.append(el('strong',null,firstRackClock(entry.time)),el('small',null,entry.text));
   shots.append(li);
  }
  if(shots.children.length)panel.append(shots);
 }
 if(Array.isArray(r.scoreboard)){
  const stamps=el('ol','mr-score');
  for(const entry of r.scoreboard){
   if(!Number.isFinite(entry?.time)||!pointPair(entry.points))continue;
   const li=el('li');li.append(el('small',null,firstRackClock(entry.time)),el('strong',null,entry.points.join(':')),el('small',null,'очки'));
   stamps.append(li);
  }
  if(stamps.children.length)panel.append(stamps);
 }
 anchor.after(panel);
}

function statTable(m) {
 const wrap=card(m.coverage.full?'Статистика матча':'Что подтверждено по игрокам');
 const t=el('table','mr-stats');
 const head=t.createTHead().insertRow();
 for(const name of ['Показатель',...m.players.map(x=>x[1])]){
  const th=el('th',null,name);th.scope='col';head.append(th);
 }
 const stats=m.players.map(([id])=>sampleStats(m,id));
 const body=t.createTBody();
 for(const [key,label] of Object.entries(metricNames)){
  const row=body.insertRow(), th=el('th',null,label);th.scope='row';row.append(th);
  for(const side of stats){
   const n=side[key];const cell=row.insertCell();
   cell.textContent=n===null?'—':m.coverage.full?String(n):'≥ '+n;
   if(n===null)cell.setAttribute('aria-label','Не подтверждено');
   else if(!m.coverage.full)cell.setAttribute('aria-label','Подтверждено не менее '+n);
  }
 }
 wrap.append(t);
 if(!m.coverage.full)wrap.append(el('p','mr-muted','«≥» — минимум в проверенных эпизодах, не итог матча. «—» — нет подтверждённого значения, не ноль. Промах не равен невынужденной ошибке.'));
 return wrap;
}

function safePhoto(path) {
 if(typeof path!=='string'||!path||path.startsWith('/')||path.includes('\\'))return null;
 try {
  const url=new URL(path,document.baseURI);
  const scope=new URL('./',document.baseURI);
  return url.origin===scope.origin&&url.pathname.startsWith(scope.pathname)&&/\.(jpg|jpeg|webp|png)$/i.test(url.pathname)?url.href:null;
 } catch{return null;}
}
function fillAsset(box,m,e) {
 box.replaceChildren();
 const record=positions[e.id];
 const photo=safePhoto(record?.photo);
 let hasAction=false;
 if(photo){
  const img=el('img','mr-match-photo');
  img.src=photo;img.alt='Кадр из матча перед эпизодом «'+e.title+'»';img.decoding='async';
  img.addEventListener('error',()=>img.remove(),{once:true});
  box.append(img);
  if(Number.isFinite(record.photoFrameS)&&clock(record.photoFrameS)!==clock(e.time)){
   const stamp=el('small','mr-photo-stamp','Кадр до удара · '+clock(record.photoFrameS));
   img.addEventListener('error',()=>stamp.remove(),{once:true});box.append(stamp);
  }
 }
 if(record&&Array.isArray(record.balls)&&record.balls.length>=2&&record.balls.some(b=>b.id===record.striker)){
  box.append(link('mr-simulator','В симулятор →','./#match-shot/'+encodeURIComponent(e.id)));
  const note=el('small','mr-muted',record.note||'Расстановка восстановлена по кадру приблизительно.');
  box.append(note);hasAction=true;
 }
 if(!hasAction&&e.link){box.append(link('mr-source-link','В каталог ударов →',e.link));}
 if(!photo&&!hasAction&&!e.link&&assetsReady){
  box.append(el('small','mr-muted','Кадр и расстановка пока недоступны.'));
 }
}
function episodeEvidence(m,e) {
 const article=el('article','mr-episode mr-episode-open');article.id=e.id;
 const meta=el('div','mr-episode-meta');
 meta.append(el('time','mr-time',clock(e.time)),el('span',null,playerName(m,e)),el('span',null,e.miss?'Промах':filters.find(([id])=>id===e.kind)?.[1]??e.kind));
 const asset=el('div','mr-asset');asset.dataset.episodeAsset=e.id;fillAsset(asset,m,e);
 const title=el('h4',null,e.title);
 const back=link('mr-episode-back','← К карточке матча',href(m));
 article.append(back,meta,title,asset,el('p',null,e.observation),el('p',null,e.reading),el('p','mr-evidence',e.evidence));
 return article;
}
function episodes(m,current) {
 const section=el('section','mr-episodes');
 const title=el('h3',null,'Эпизоды');title.id='mr-episodes-title';section.setAttribute('aria-labelledby',title.id);
 const controls=el('div','mr-filters'), content=el('div');
 controls.setAttribute('aria-label','Фильтр эпизодов');controls.role='group';
 function show(){
  for(const b of controls.children)b.setAttribute('aria-pressed',String(b.dataset.kind===filter));
  const rows=m.episodes.filter(e=>filter==='all'||(filter==='miss'?e.miss:e.kind===filter));
  const choices=el('div','mr-episodes-grid');
  for(const e of rows){
   const a=link('mr-episode-choice','',href(m,e));
   if(e===current)a.setAttribute('aria-current','true');
   a.append(el('time','mr-time',clock(e.time)),el('strong',null,e.title),el('small',null,playerName(m,e)));
   choices.append(a);
  }
  content.replaceChildren(...(rows.length?[choices]:[el('p','mr-empty','Нет подтверждённых эпизодов для этого фильтра.')]));
 }
 for(const [kind,label] of filters){
  const b=el('button',null,label);b.type='button';b.dataset.kind=kind;b.onclick=()=>{filter=kind;show();};
  controls.append(b);
 }
 section.append(title,controls,content);
 show();
 return section;
}
function route({moveFocus=false}={}) {
 const [id,episodeId]=location.hash.slice(1).split('/',2);
 const match=matches.find(m=>m.id===id);
 if(!match){lastMatch='';renderCatalog();if(moveFocus)focusHeading(root.querySelector('h2'));return;}
 if(lastMatch!==id){lastMatch=id;filter='all';}
 const current=match.episodes.find(e=>e.id===episodeId);
 if(current&&filter!=='all'&&!(filter==='miss'?current.miss:current.kind===filter))filter='all';
 selected.hidden=false;
 selected.replaceChildren(link('mr-back','← Все матчи','./match-reviews.html'));
 root.setAttribute('aria-labelledby','mr-title');
 const analysis=episodes(match,current);
 if(current)analysis.firstElementChild.after(episodeEvidence(match,current));
 root.replaceChildren(...overview(match),statTable(match),analysis);
 showFirstRack(match);
 if(moveFocus||current)requestAnimationFrame(()=>focusHeading(current?root.querySelector('.mr-episode-open'): $('mr-title')));
}
function focusHeading(node){
 if(!node)return;
 node.tabIndex=-1;node.scrollIntoView({block:'start'});node.focus({preventScroll:true});
}
window.addEventListener('hashchange',()=>route({moveFocus:true}));
route();
// Local-only frames/positions are supplied by the local preview, not in the release or offline cache.
fetch('./match-reviews-local.json',{cache:'no-store'}).then(response=>response.ok?response.json():null).then(local=>{
 if(local?.positions&&typeof local.positions==='object')positions=local.positions;
 if(local?.matches&&typeof local.matches==='object')localMatches=local.matches;
}).catch(()=>{}).finally(()=>{
 assetsReady=true;
 const m=matches.find(item=>item.id===lastMatch);
 if(!m)return;
 showFirstRack(m);
 for(const box of root.querySelectorAll('[data-episode-asset]')){
  const e=m.episodes.find(item=>item.id===box.dataset.episodeAsset);
  if(e)fillAsset(box,m,e);
 }
});
