import {READY_VARIANTS,readyVariantPreview} from './ready-variants.js?v=full-tip';
import {cutAim,firstAimContact,MAX_POWER,pocketGeometry} from './physics-russian.js?v=184';
import {straightSetup} from './straight-setups.js?v=155';
import {frenchSpinPosition} from './french-spin.js?v=155';

// Authored positions, not match measurements. Physical metres, from the cloth corner.
const point=(x,y)=>({x,y});
const pair=(p,q,heading,power,vertical=0,side=0,pocket=null,kind='object')=>
 ({balls:[point(...p),point(...q)],preset:{heading,power,vertical,side},pocket,kind});
const stops=[
 [[1.75,.86],[1.75,.38],-Math.PI/2,1.9,-.19,0,'TM'],
 [[1.75,.47],[1.75,1.25],Math.PI/2,2.4,-.22,0,'BM']
];
const halves=[
 [[1.58635305,.49657268],[1.81406877,.30141653],-.5,1.5,'TM'],
 [[1.61709064,1.28047847],[1.81359223,1.45102350],.5,1.3,'BM']
];
function half(c,id){
 const [p,q,cut,power,pocket]=halves[id];
 const heading=cutAim(p,q,c.radius,cut).angle;
 return pair(p,q,heading,power,.37,0,pocket,'self');
}
function straight(c,id){
 const s=straightSetup(id,c);
 return {...s,kind:'object'};
}
function french(c,corner){
 const s=frenchSpinPosition(c.ballSet,corner);
 return {balls:s.layout,preset:{heading:s.angle,power:s.power,vertical:s.vertical,side:s.side},pocket:corner,kind:'self'};
}
// Aim directly through the mouth of a corner, without relying on jaw
// deflection or rubber compression. The softer control uses the same line.
function ironFinish(c){
 const p=pocketGeometry(c).find(p=>p.id==='TR');
 const onAxis=distance=>[p.x-distance*p.nx,p.y-distance*p.ny];
 return pair(onAxis(.80),onAxis(.23),Math.atan2(p.ny,p.nx),MAX_POWER,-.23,0,p.id);
}
const chaotic={balls:[[.46,.65],[.97,1.32],[1.59,.31],[2.18,1.08],[2.78,.44],[3.06,1.43]].map(([x,y])=>point(x,y))};
const card=(id,title,copy,make,variant=null)=>({id,title,copy,make,variant});
export const readyCards=Object.freeze([
 card('exercises','Упражнения','Открыть библиотеку и выбрать упражнение',c=>straight(c,'middle-up')),
 ...Object.entries(READY_VARIANTS).map(([id,d])=>card(id,d.title,d.hint,c=>readyVariantPreview(id,c),'checked')),
 card('scatter','Любая позиция','Случайная расстановка и разное число шаров, без готового удара',()=>chaotic,'scatter'),
 card('straight-middle','Прямой в середину','В лоб, без бокового винта',c=>straight(c,'middle-up')),
 card('straight-corner','Прямой в угол','В лоб, цель — верхний левый угол',c=>straight(c,'corner-left')),
 card('iron-finish','На забой · под железо','Сила 4,5 в угол. В Slow Mo виден удар о дальнюю стенку; сравните с силой 1,0.',ironFinish),
 card('half-top','Свояк в полшара','Верхняя средняя, лёгкий накат',c=>half(c,0)),
 card('half-bottom','Свояк в полшара · зеркально','Нижняя средняя, лёгкий накат',c=>half(c,1)),
 card('stop-top','Клапштос · ближний','Короткий прямой удар в верхнюю среднюю',()=>pair(...stops[0])),
 card('stop-bottom','Клапштос · дальний','Длиннее и сильнее, в нижнюю среднюю',()=>pair(...stops[1])),
 card('french-left','Француз · левый борт','Два шара по короткому борту · накат с винтом · сброс кия выкл.',c=>french(c,'BL')),
 card('french-right','Француз · правый борт','Зеркальный вариант · сброс кия выкл.',c=>french(c,'BR'))
]);

function mirror(s,c,fx,fy){
 if(!fx&&!fy)return s;
 const {width:w,height:h}=c;
 const pocket=s.pocket?.split('').map(v=>({T:fy?'B':'T',B:fy?'T':'B',L:fx?'R':'L',R:fx?'L':'R',M:'M'}[v])).join('');
 const a=s.preset?.heading;
 return {...s,pocket,balls:s.balls.map(b=>point(fx?w-b.x:b.x,fy?h-b.y:b.y)),
  preset:s.preset?{...s.preset,heading:Math.atan2((fy?-1:1)*Math.sin(a),(fx?-1:1)*Math.cos(a)),side:fx!==fy?-s.preset.side:s.preset.side}:null};
}
const segmentDistance=(b,p,q)=>{
 const dx=q.x-p.x,dy=q.y-p.y;
 const t=Math.max(0,Math.min(1,((b.x-p.x)*dx+(b.y-p.y)*dy)/(dx*dx+dy*dy||1)));
 return Math.hypot(p.x+dx*t-b.x,p.y+dy*t-b.y);
};
function randomReadyPosition(c,existing,unused,random,lastCount){
 if(!unused.length)return {error:'shelf'};
 const margin=c.radius+.013,spacing=2*c.radius+.016,pockets=pocketGeometry(c);
 const max=unused.length,min=max===1?1:2;
 const counts=Array.from({length:max-min+1},(_,i)=>min+i).filter(n=>n!==lastCount);
 const chosen=counts.length?counts[Math.min(counts.length-1,Math.floor(random()*counts.length))]:min;
 for(let count=chosen;count>=min;count--){
  // A sparse layout should not fail because a preceding sample happened to
  // block the next location. Retry the whole set but never move occupied balls.
  for(let restart=0;restart<5;restart++){
   const added=[];
   for(let i=0;i<count;i++){
    let valid=null;
    for(let tries=0;tries<90;tries++){
     const x=margin+(c.width-2*margin)*random(),y=margin+(c.height-2*margin)*random();
     if(!Number.isFinite(x+y)||x<margin||x>c.width-margin||y<margin||y>c.height-margin)continue;
     if(pockets.some(p=>Math.hypot(p.x-x,p.y-y)<p.m+c.radius+.012))continue;
     if(existing.concat(added).some(p=>Math.hypot(p.x-x,p.y-y)<spacing))continue;
     valid={id:unused[i],x,y};break;
    }
    if(!valid)break;
    added.push(valid);
   }
   if(added.length===count)return {balls:added,added,title:'Любая позиция'};
  }
 }
 return {error:'space'};
}
export function planReadyInsertion(id,c,balls,keys,{random=Math.random,lastCount=null}={}){
 const def=readyCards.find(x=>x.id===id);
 if(!def||id==='exercises'||def.variant==='checked')return {error:'unknown'};
 const first=def.make(c);
 const present=new Set(balls.map(b=>b.id));
 const unused=keys.filter(k=>!present.has(k));
 if(id==='scatter')return randomReadyPosition(c,balls,unused,random,lastCount);
 if(unused.length<first.balls.length)return {error:'shelf'};
 const pockets=pocketGeometry(c),diameter=c.radius*2+.001;
 let choices=[[false,false],[true,false],[false,true],[true,true]].map(([x,y])=>mirror(first,c,x,y));

 for(const s of choices){
  if(!s.balls.every((p,i)=>Number.isFinite(p.x)&&Number.isFinite(p.y)&&p.x>=c.radius&&p.x<=c.width-c.radius&&p.y>=c.radius&&p.y<=c.height-c.radius
   &&pockets.every(q=>Math.hypot(q.x-p.x,q.y-p.y)>q.m+c.radius)
   &&balls.concat(s.balls.slice(0,i)).every(q=>Math.hypot(q.x-p.x,q.y-p.y)>=diameter)))continue;
  const added=s.balls.map((b,i)=>({...b,id:unused[i]}));
  if(s.preset){
   const all=Object.fromEntries([...balls,...added].map(b=>[b.id,[b.x,b.y]]));
   const a=firstAimContact(all,added[0].id,s.preset.heading,c.radius);
   if(a?.id!==added[1].id)continue;
   const target=pockets.find(p=>p.id===s.pocket);
   const from=s.kind==='self'?point(...a.ghost):added[1];
   // Guard the intended lane against existing balls. Actual pot/roll still
   // depend on current equipment, execution mode and subsequent collisions.
   if(target&&balls.some(b=>segmentDistance(b,from,target)<diameter))continue;
  }
  return {...s,added,alternate:s!==first,title:def.title};
 }
 return {error:'space'};
}

const NS='http://www.w3.org/2000/svg';
function art(tag,attributes){
 const n=document.createElementNS(NS,tag);
 for(const [k,v] of Object.entries(attributes))n.setAttribute(k,v);
 return n;
}
export function readyPreview(scene,c,style={}){
 const {width:w,height:h,radius:r}=c;
 const svg=art('svg',{viewBox:`${-.12} ${-.12} ${w+.24} ${h+.24}`,'aria-hidden':'true',focusable:'false'});
 svg.append(art('rect',{x:-.12,y:-.12,width:w+.24,height:h+.24,rx:.1,fill:'#51352c',stroke:'#9b784d','stroke-width':.025}),
  art('rect',{x:0,y:0,width:w,height:h,fill:style.felt??'#278463'}));
 for(const p of pocketGeometry(c))svg.append(art('circle',{cx:p.x,cy:p.y,r:p.m,fill:p.id===scene.pocket?'#dcefa3':'#0c1915'}));
 for(const [i,p] of scene.balls.entries())svg.append(art('circle',{cx:p.x,cy:p.y,r,fill:i?'#fffdf2':style.cue??'#f5cd5b',stroke:'#18251b','stroke-width':.007}));
 if(scene.preset){
  const [b]=scene.balls,a=scene.preset.heading,p=distance=>point(b.x-distance*Math.cos(a),b.y-distance*Math.sin(a));
  const x=p(r+.018),y=p(r+.40);
  svg.append(art('line',{x1:x.x,y1:x.y,x2:y.x,y2:y.y,stroke:'#e8be80','stroke-width':.026,'stroke-linecap':'round'}));
 }
 return svg;
}

const readySynonyms={
 'stop-top':'остановка стоп шот stop shot клапштос', 'stop-bottom':'остановка стоп шот stop shot клапштос',
 'iron-finish':'железо забитие губка сильный',
 'any-duplet':'дуплетик рикошет от борта',
 'any-abricol':'абриколь свояк от борта',
 'any-self':'свой свояк', 'half-top':'свой свояк половина пол шара', 'half-bottom':'свой свояк половина пол шара',
 'french-left':'свояк француз винт', 'french-right':'свояк француз винт'
};
const searchText=value=>String(value??'').replace(/№/g,' ').normalize('NFKC').toLowerCase().replace(/ё/g,'е')
 .replace(/клап[ -]?ш?тос|клоп[ -]?ш?тос|клапстос/gu,'клапштос')
 .replace(/[^\p{L}\p{N}]+/gu,' ').trim();
export function matchesReadySearch(query,...fields){
 const words=searchText(query).split(' ').filter(Boolean);
 const index=searchText(fields.flat(2).join(' '));
 return words.every(word=>/^\d+$/.test(word)?index.split(' ').includes(word):index.includes(word));
}

const READY_VIEW_KEY='onbill-ready-catalog-view-v1';
const readyViewIcon={
 list:'<path d="M5.5 4h7M5.5 7.5h7M5.5 11h7M2.5 4h.3M2.5 7.5h.3M2.5 11h.3"/>',
 grid:'<rect x="2.5" y="2.5" width="4" height="4" rx=".7"/><rect x="8.5" y="2.5" width="4" height="4" rx=".7"/><rect x="2.5" y="8.5" width="4" height="4" rx=".7"/><rect x="8.5" y="8.5" width="4" height="4" rx=".7"/>'
};
function readyViewButton(view,label){
 return '<button type="button" class="labReadyViewButton" data-ready-view="'+view+'" title="'+label+'" aria-label="'+label+'" aria-controls="labReadyCards" aria-pressed="false"><svg viewBox="0 0 15 15" fill="none" stroke="currentColor" stroke-width="1.25" stroke-linecap="round" aria-hidden="true" focusable="false">'+readyViewIcon[view]+'</svg></button>';
}

export function mountReadyCards(root,trigger,actions){
 const dialog=document.createElement('dialog');dialog.id='labReadyCatalog';dialog.setAttribute('aria-labelledby','labReadyCatalogTitle');
 dialog.innerHTML='<header><div><h2 id="labReadyCatalogTitle">Готовые расстановки</h2><p>Схемы в масштабе; у подбираемых ударов показан пример.</p><label class="labReadyAddMode"><input id="labReadyAddExisting" type="checkbox"> Добавлять к текущей расстановке</label><small class="labReadyAddHint">Новая расстановка заменяет текущую.</small></div><div class="labReadyHeaderTools"><div class="labReadyViewToggle" role="group" aria-label="Вид готовых расстановок">'+readyViewButton('list','Списком')+readyViewButton('grid','Плитками')+'</div><button type="button" class="labReadyCatalogClose" aria-label="Закрыть готовые расстановки" autofocus>×</button></div></header><div class="labReadySearch"><label for="labReadySearchInput">Поиск по расстановкам и упражнениям</label><div><input id="labReadySearchInput" type="search" placeholder="Например: клапштос, свояк, №109" autocomplete="off" aria-controls="labReadyCards"><button type="button" class="labReadySearchClear" aria-label="Очистить поиск" hidden>×</button></div><small class="labReadySearchCount" aria-live="polite" hidden></small></div><div class="labReadyCatalogBody"><p class="labReadyCatalogStatus" role="status" hidden></p><div class="labReadyGrid" id="labReadyCards" data-view="list"></div></div><footer><button type="button" data-ready-action="series" hidden>Серия по всему столу</button><button type="button" data-ready-action="advanced" title="Некоторые точные расстановки заменяют текущую позицию">Точные расстановки и инструменты</button></footer>';
 root.append(dialog);
 const search=dialog.querySelector('#labReadySearchInput'),clearSearch=dialog.querySelector('.labReadySearchClear'),searchCount=dialog.querySelector('.labReadySearchCount');
 const catalogBody=dialog.querySelector('.labReadyCatalogBody');
 let readyRows=[],exerciseRows=new Map();
 const triggers=[trigger,actions.secondaryTrigger].filter(Boolean);
 for(const t of triggers){t.setAttribute('aria-haspopup','dialog');t.setAttribute('aria-controls',dialog.id+' labReadyPositions');t.setAttribute('aria-expanded','false');}
 const grid=dialog.querySelector('.labReadyGrid'),status=dialog.querySelector('[role=status]'),series=dialog.querySelector('[data-ready-action=series]');
 const additive=dialog.querySelector('#labReadyAddExisting'),addHint=dialog.querySelector('.labReadyAddHint');
 function syncAddMode(){
  const slots=actions.freeSlots?.()??Infinity;
  addHint.textContent=additive.checked?'Текущие шары остаются. Свободных шаров: '+slots+'. Чтобы открыть любую позицию, снимите флажок.':'Новая расстановка заменяет текущую.';
  for(const button of grid.querySelectorAll('button[data-ready-card]')){
   button.disabled=additive.checked&&Number(button.dataset.readyBalls)>slots;
   button.title=button.disabled?'Мало свободных шаров. Снимите флажок, чтобы открыть позицию на чистом столе.':button.dataset.readyTip;
  }
  for(const button of grid.querySelectorAll('button[data-ready-exercise]')){button.disabled=additive.checked;button.title=button.disabled?'Упражнение заменяет позицию. Снимите флажок, чтобы открыть его.':'';}
 }
 additive.addEventListener('change',()=>{status.hidden=true;syncAddMode();});
 const viewport=root.ownerDocument.defaultView,board=root.querySelector('#labTable');
 const viewButtons=[...dialog.querySelectorAll('[data-ready-view]')];
 let savedView='list';
 try{if(viewport.localStorage.getItem(READY_VIEW_KEY)==='grid')savedView='grid';}catch(_){}
 function setView(view){
  grid.dataset.view=view==='grid'?'grid':'list';
  for(const button of viewButtons)button.setAttribute('aria-pressed',String(button.dataset.readyView===grid.dataset.view));
 }
 setView(savedView);
 for(const button of viewButtons)button.addEventListener('click',()=>{
  setView(button.dataset.readyView);
  try{viewport.localStorage.setItem(READY_VIEW_KEY,grid.dataset.view);}catch(_){}
 });
 const fit=()=>dialog.style.setProperty('--ready-board-half',Math.round((board?.getBoundingClientRect().width??0)*.52)+'px');
 viewport.addEventListener('resize',()=>{if(dialog.open)viewport.requestAnimationFrame(fit);},{passive:true});
 let opening=0,pending=false;
 function close(){if(dialog.open){opening++;dialog.close();}}
 function renderSearch(){
  const query=search.value.trim();
  clearSearch.hidden=!search.value;searchCount.hidden=!query;
  const results=readyRows.filter(({d})=>matchesReadySearch(query,d.title,d.copy,readySynonyms[d.id]));
  const exercises=query?(actions.searchExercises?.()??[]).filter(e=>matchesReadySearch(query,e.id,e.title,e.description,e.category,e.tags,e.features,e.goal)):[];
  exerciseRows=new Map();
  const shown=exercises.map(e=>{
   const button=document.createElement('button');button.type='button';button.dataset.readyExercise=String(e.id);exerciseRows.set(button.dataset.readyExercise,e);
   const preview=actions.exercisePreview?.(e);
   if(preview)button.append(preview);
   const text=document.createElement('span'),title=document.createElement('strong'),copy=document.createElement('small');
   text.className='labReadyCardText';title.textContent='№'+e.id+' · '+e.title;copy.textContent=e.description||'Упражнение из библиотеки';
   text.append(title,copy);button.append(text);return button;
  });
  const count=results.length+shown.length;
  grid.replaceChildren(...results.map(row=>row.button),...shown);
  searchCount.textContent=count?'Найдено: '+count:'Ничего не найдено. Попробуйте другое слово или номер.';
  catalogBody.scrollTop=0;syncAddMode();
 }
 search.addEventListener('input',renderSearch);
 search.addEventListener('keydown',e=>{if(e.key==='Escape'&&search.value){e.preventDefault();e.stopPropagation();search.value='';renderSearch();}});
 clearSearch.onclick=()=>{search.value='';renderSearch();search.focus();};
 function open(){
  if(dialog.open)return;
  opening++;pending=false;additive.disabled=false;search.disabled=false;grid.removeAttribute('aria-busy');actions.beforeOpen();
  const c=actions.config(),style=actions.style?.();
  fit();
  series.hidden=!actions.hasSeries?.();
  status.hidden=true;status.textContent='';search.value='';
  readyRows=readyCards.map(d=>{
   const button=document.createElement('button');button.type='button';button.dataset.readyCard=d.id;button.title=d.copy+(d.variant==='checked'?' · Повторное нажатие предлагает другую проверенную позицию.':'');
   const scene=d.make(c);button.dataset.readyBalls=d.id==='exercises'?0:d.id==='scatter'?1:scene.balls.length;button.dataset.readyTip=button.title;
   const title=document.createElement('strong'),copy=document.createElement('small');title.textContent=d.title;copy.textContent=d.copy;
   const text=document.createElement('span');text.className='labReadyCardText';text.append(title,copy);
   button.append(readyPreview(scene,c,style),text);return {d,button};
  });
  renderSearch();for(const t of triggers)t.setAttribute('aria-expanded','true');dialog.showModal();
 }
 dialog.querySelector('.labReadyCatalogClose').onclick=close;
 dialog.addEventListener('close',()=>{if(!actions.advancedOpen?.())for(const t of triggers)t.setAttribute('aria-expanded','false');});
 dialog.addEventListener('click',async e=>{
  if(e.target===dialog){close();return;}
  const action=e.target.closest('button')?.dataset;
  if(!action)return;
  if(action.readyAction){close();actions[action.readyAction]?.();return;}
  if(action.readyExercise&&!pending&&!additive.checked){const exercise=exerciseRows.get(action.readyExercise);if(exercise){close();actions.openExercise?.(exercise);}return;}
  if(action.readyCard==='exercises'){close();actions.exercises();return;}
  if(!action.readyCard||pending)return;
  const token=opening,current=()=>dialog.open&&opening===token;
  let error;
  if(Object.hasOwn(READY_VARIANTS,action.readyCard)){
   pending=true;additive.disabled=true;search.disabled=true;grid.setAttribute('aria-busy','true');
   status.textContent='Подбираю проверенный удар…';status.hidden=false;
   status.scrollIntoView({block:'nearest'});
  }
  try{error=await actions.insert(action.readyCard,current,false,additive.checked);}
  catch(_){error='Не удалось проверить расстановку. Попробуйте ещё раз.';}
  if(!current())return;
  pending=false;additive.disabled=false;search.disabled=false;grid.removeAttribute('aria-busy');
  if(!error){close();actions.focus();return;}
  status.textContent=error;status.hidden=false;status.scrollIntoView({block:'nearest'});
 });
 dialog.addEventListener('keydown',e=>e.stopPropagation());
 return {open,close};
}
