import {mountSimulatorShowcase} from './simulator-showcase.js?v=288';
import {readDeepLink,spotlight,staticSearchEntries} from './site-search-index.js?v=280';
import {mountVideoExercises,normalizeVideoExercises} from './video-exercises.js?v=252';
import {guidePrefix,guideLength,readGuideMode} from './guide-display.js?v=284';
import {mountPopupFloat} from './popup-float.js?v=291';
import {mountMobileEntry} from './mobile-entry.js?v=1';
import {mountBallNumbers} from './hold-ball-numbers.js?v=290';
import {mountTablePhotoImport} from './photo-table-import.js?v=289';
import {mountTheme} from './theme.js?v=279';
mountTheme();
mountPopupFloat(document);
let historyReady=false,engineReady=false,mastersView=null,mastersLoading=null;

import {mountLabMusic} from './lab-music.js?v=290';
import {mountLab} from './lab.js?v=295-sync';
import {mountPool} from './pool.js?v=285';
import {sample,keys,validate,at,tags,exerciseTags,matches,mergeLibrary,attemptCount,difficultyOf,ballAt,zonesOf,shelfKeys,newLayout} from './exercises.js?v=155';
import {tableMarkup,scale} from './table.js?v=285';
import {readBallSet,ballRadiusPx} from './equipment-profiles.js?v=133';
import {shotAt,playbackTimeline,playerViewBox,guideAt,guideSegmentsAt,contactAt,shotProfile,shotPower,shotIndicator} from './motion.js?v=155';
import {drawPlayer} from './player.js?v=058';
const $=id=>document.getElementById(id);let library=mergeLibrary();try{const v=JSON.parse(localStorage.getItem('pantheon-billiards-v1')||'null');if(Array.isArray(v)&&v.length)library=mergeLibrary(v)}catch(e){console.warn(e)}


const ballSet=readBallSet(),ballRadius=ballRadiusPx(ballSet);
let exercise=library[0],playback=playbackTimeline(exercise),time=0,playing=false,last=null,raf=0,autoRaf=0,edit=false,drag=null;
const svg=$('table');svg.innerHTML=tableMarkup(keys,{ballSet});
let poolView;let discipline='russian',activeTag='',activeLevel=0,page='library',catalogScroll=0,returnFocusId=null;
const stage=$('tableStage'),stageHome=stage.parentNode,stageNext=stage.nextSibling,wide=$('wideViewer');let wideOpen=false,wideNative=false,wideScrollY=0,wideFocus=null,wideEpoch=0;
// Results are independent of exercise drafts and synchronized between both views.
const ATTEMPT_KEY='pantheon-billiards-attempts-v1';let attemptData={};
try{const saved=JSON.parse(localStorage.getItem(ATTEMPT_KEY)||'{}');if(saved&&typeof saved==='object'&&!Array.isArray(saved))attemptData=saved}catch(_){}
let contactKey='';
function updateContact(timeline,t){const c=shotIndicator(timeline,t),key=JSON.stringify([exercise.id,c.index,c.point,c.ball,c.label,c.tentative,c.power]);$('shotNumber').textContent=c.index<0?'Расстановка':'Удар №'+(c.index+1);$('shotPhase').textContent=c.phase;for(const suffix of ['Normal','Wide']){const tech=$('tech'+suffix),value=tech.querySelector('.powerValue'),track=tech.querySelector('.powerTrack');if(value){value.textContent=String(c.power).replace('.',',');const fill=c.power*c.progress;for(let i=0;i<track.children.length;i++){const n=track.children[i],pct=Math.max(0,Math.min(100,(fill-i*.5)*200));n.style.background='linear-gradient(to right,#147dbd 0% '+pct+'%,#dce7ef '+pct+'% 100%)';}track.setAttribute('aria-label','Сила '+value.textContent+' из 4');}}if(key===contactKey)return;contactKey=key;for(const id of ['contactNormal','contactWide']){const root=$(id),ball=root.querySelector('.contactBall'),dot=root.querySelector('.contactDot');ball.setAttribute('fill',c.ball==='cue'||c.index<0?'#efc64e':'#fffdf4');dot.style.display=c.point?'':'none';if(c.point){dot.setAttribute('cx',38+31*c.point[0]);dot.setAttribute('cy',38-31*c.point[1]);dot.setAttribute('fill',c.tentative?'none':'#c52f35');dot.setAttribute('stroke',c.tentative?'#b66c30':'#fff');dot.setAttribute('stroke-dasharray',c.tentative?'2 2':'none');}root.querySelector('.contactTitle').textContent=c.index<0?'Биток':'Биток · удар '+(c.index+1);root.querySelector('.contactLabel').textContent=c.label??'Точка не задана';}}
function numberFor(e,k){return e.ballNumbers&&Object.hasOwn(e.ballNumbers,k)?e.ballNumbers[k]:k==='cue'?null:keys.indexOf(k);}
function drawNumbers(root,e){for(const k of keys){const g=root.querySelector('[data-ball="'+k+'"]');if(!g)continue;const label=g.querySelector('[data-ball-number]');if(label){const n=numberFor(e,k);label.textContent=n??'';label.style.display=n==null?'none':'';}}}
function attemptValues(){const a=attemptData[exercise.id];return Array.from({length:attemptCount(exercise)},(_,i)=>a?.[i]==='yes'||a?.[i]==='no'?a[i]:null);}
function saveAttempts(a){attemptData[exercise.id]=a;try{localStorage.setItem(ATTEMPT_KEY,JSON.stringify(attemptData));return true}catch(_){return false}}
function renderAttempts(){const values=attemptValues();for(const id of ['attemptNormal','attemptWide']){const root=$(id);root.querySelector('.attemptHead h3').textContent=values.length+' подходов';root.querySelector('.attemptScore').textContent=values.filter(v=>v==='yes').length+'/'+values.length;const targets=root.querySelector('.attemptTargets');if(targets){targets.hidden=!exercise.training;targets.textContent=exercise.training?'MIN '+exercise.training.min+'/'+values.length+' · MAX '+exercise.training.max+'/'+values.length:'';}const rows=root.querySelector('.attemptRows');if(rows.children.length!==values.length){rows.replaceChildren();for(let i=0;i<values.length;i++){const row=document.createElement('div');row.className='attemptRow';const n=document.createElement('span');n.textContent=String(i+1);row.append(n);for(const [v,txt,label] of [['yes','✓','Успешно'],['no','×','Неуспешно']]){const b=document.createElement('button');b.type='button';b.className='attemptMark '+v;b.dataset.result=v;b.textContent=txt;b.setAttribute('aria-label','Подход '+(i+1)+': '+label);b.onclick=()=>{const a=attemptValues();a[i]=a[i]===v?null:v;const saved=saveAttempts(a);renderAttempts();if(!saved)for(const panel of ['attemptNormal','attemptWide'])$(panel).querySelector('.attemptNote').textContent='Сохранение недоступно: результаты только до закрытия страницы.'};row.append(b);}rows.append(row);}}Array.from(rows.children).forEach((row,i)=>{for(const b of row.querySelectorAll('button'))b.setAttribute('aria-pressed',String(values[i]===b.dataset.result));});root.querySelector('.attemptReset').disabled=values.every(v=>v===null);root.querySelector('.attemptReset').onclick=()=>{if(!confirm('Начать новую серию? Текущие отметки будут очищены.'))return;const saved=saveAttempts(Array(attemptCount(exercise)).fill(null));renderAttempts();if(!saved)for(const panel of ['attemptNormal','attemptWide'])$(panel).querySelector('.attemptNote').textContent='Сохранение недоступно.'};}}
const categoryOrder=['клап-штос','накат','оттяжка','свояк'];
const tagTitle=t=>({'клап-штос':'Клапштос','накат':'Накат','оттяжка':'Оттяжка','свояк':'Свояки'}[t]||'Все упражнения');
function currentTimeline(){return edit?exercise:playback}function end(){return currentTimeline().frames.at(-1).t}function updateViewBox(){svg.setAttribute('viewBox',edit?'0 0 788 448':'12 13 764 422');}function stop(){playing=false;last=null;cancelAnimationFrame(raf);cancelAnimationFrame(autoRaf);autoRaf=0;$('play').textContent=page==='detail'?'▶ Смотреть как выполнить':'▶ Play';$('play').setAttribute('aria-label','Воспроизвести');$('play').setAttribute('aria-pressed','false')}
function draw(){if(!edit)hideCoachOverlay();const timeline=currentTimeline(),f=at(timeline,time);updateContact(timeline,time);drawNumbers(svg,exercise);for(const k of keys){const [x,y,v]=ballAt(f,k);$(k).setAttribute('transform','translate('+x+' '+y+')');$(k).style.display=v===false?'none':'';}for(const k of ['x','y','w','h'])$('zone').setAttribute(({w:'width',h:'height'})[k]||k,exercise.zone[k]);renderGuides(svg,timeline,time,!edit&&$('guides').checked);$('zone').style.display='none';renderZones(svg,exercise);if(edit){renderCoachOverlay();renderShelf();}$('timeline').max=end();$('timeline').value=time;$('clock').textContent=time.toFixed(1).replace('.',',')+' / '+end().toFixed(1).replace('.',',')+' с';const shot=edit?editorCue(timeline,time):shotAt(timeline,time,ballRadius);$('stick').style.display=shot?'':'none';if(shot)$('stick').setAttribute('transform','translate('+shot.x+' '+shot.y+') rotate('+shot.angle+')');drawPlayer(svg,shot,!edit&&$('showPlayer').checked,scale);const status=shot&&!shot.holding?shot.phase:f.label;if($('status').textContent!==status)$('status').textContent=status;}
function renderGuides(root,e,t,visible,prefix=''){const path=root.querySelector('[id="'+prefix+'path"]');const mode=edit?'full':readGuideMode();const segments=!visible||mode==='off'?[]:guideSegmentsAt(e,t).map(g=>mode!=='full'?{...g,points:guidePrefix(g.points,guideLength(mode,2*ballRadius))}:g).filter(g=>g.points.length>1);let group=root.querySelector('[data-guide-layer]');if(!group){group=document.createElementNS('http://www.w3.org/2000/svg','g');group.dataset.guideLayer='1';path.after(group);}const key=JSON.stringify(segments);if(group.dataset.key===key)return;group.dataset.key=key;path.style.display='none';group.replaceChildren();for(const g of segments){const line=path.cloneNode(false);line.removeAttribute('id');line.style.display='';line.setAttribute('points',g.points.map(p=>p.join(',')).join(' '));line.setAttribute('stroke',g.color==='yellow'?'#f8ce4d':g.color==='white'?'#fff':'#dcf8ba');line.setAttribute('opacity','.85');group.append(line);}}
function renderTechnique(){for(const suffix of ['Normal','Wide']){const root=$('tech'+suffix),t=exercise.technique,s=exercise.shots?.[0],range=[shotPower(exercise,s),shotPower(exercise,s)];root.replaceChildren();const heading=document.createElement('strong');heading.textContent='Сила удара';root.append(heading);const value=document.createElement('div');value.className='powerValue';value.textContent=range?[...new Set(range)].map(v=>String(v).replace('.',',')).join('–'):'Не задана';root.append(value);const levels=document.createElement('div');levels.className='powerCumulative';levels.setAttribute('role','img');levels.setAttribute('aria-label',range?'Накопительная шкала силы '+value.textContent+' из 4':'Сила не задана');const track=document.createElement('div');track.className='powerTrack';for(let i=0;i<8;i++){const cell=document.createElement('span'),lo=i*.5,fill=v=>Math.max(0,Math.min(100,(v-lo)*200)),solid=range?fill(range[0]):0,upper=range?fill(range[1]):0;cell.className='powerCell';cell.style.background='linear-gradient(to right,#147dbd 0% '+solid+'%,#75bde6 '+solid+'% '+upper+'%,#dce7ef '+upper+'% 100%)';track.append(cell);}const labels=document.createElement('div');labels.className='powerTicks';for(const v of [.5,1,2,3,4]){const n=document.createElement('span');n.textContent=String(v).replace('.',',');n.style.left=(v===.5?0:v===4?100:v/4*100)+'%';labels.append(n);}levels.append(track,labels);root.append(levels);const note=document.createElement('p');note.textContent=[t?.cut===.5?'Резка ½ · 50%':null,t?.stroke,t?.spin].filter(Boolean).join(' · ');root.append(note);const targets=$('targets'+suffix);targets.replaceChildren();if(exercise.training)for(const [label,v] of [['MIN',exercise.training.min],['MAX',exercise.training.max]]){const box=document.createElement('div'),small=document.createElement('small'),strong=document.createElement('strong');small.textContent='Цель '+label;strong.textContent=v+'/'+exercise.training.attempts;box.append(small,strong);targets.append(box);}}}
function show(){stop();contactKey='';time=0;playback=playbackTimeline(exercise);updateViewBox();$('meta').textContent='№'+exercise.id+' · '+exercise.category+' · '+(exercise.approved?'Проверено':'Черновик');$('title').textContent=exercise.title;$('description').textContent=exercise.description;$('goal').textContent=exercise.goal;for(const id of ['featuresNormal','featuresWide']){$(id).hidden=!exercise.features;$(id).querySelector('p').textContent=exercise.features??'';}renderTechnique();for(const id of ['playerTags','wideTags'])$(id).replaceChildren(...exerciseTags(exercise).map(tagButton),levelButton(difficultyOf(exercise)));draw();renderAttempts();renderList();syncEditor();}
function tagButton(t){const b=document.createElement('button');b.type='button';b.className='exerciseTag';b.dataset.tag=t;b.textContent=t==='свояк'?'Свояк':tagTitle(t);b.setAttribute('aria-label','Показать упражнения: '+b.textContent);b.onclick=()=>openTag(t);return b;}
function expandCategories(v){$('categoryMenu').hidden=!v;$('libraryTab').setAttribute('aria-expanded',String(v));}
function levelButton(level,filter=false){const b=document.createElement('button');b.type='button';b.className='levelChip';b.dataset.level=String(level);b.textContent=level?'Уровень '+level:'Все уровни';b.setAttribute('aria-label',level?'Показать упражнения уровня '+level:'Все уровни');if(filter){b.setAttribute('aria-pressed',String(activeLevel===level));b.onclick=()=>applyLevel(level);}else b.onclick=()=>openLevel(level);return b;}
function updateFilters(){for(const btn of [...$('tagFilters').children,...$('categoryMenu').children])btn.setAttribute('aria-pressed',String(btn.dataset.tag===activeTag));for(const btn of $('levelFilters').children)btn.setAttribute('aria-pressed',String(Number(btn.dataset.level)===activeLevel));$('catalogTitle').textContent=(activeTag?tagTitle(activeTag):'Библиотека упражнений')+(activeLevel?' · уровень '+activeLevel:'');renderList();}
function applyTag(t){activeTag=t;updateFilters();}
function applyLevel(l){activeLevel=l;updateFilters();}
function openLevel(l){$('search').value='';catalogScroll=0;returnFocusId=null;activeTag='';setPage('library');applyLevel(l);$('catalog').scrollIntoView({block:'start',behavior:'smooth'});}
function openTag(t){$('search').value='';catalogScroll=0;returnFocusId=null;activeLevel=0;setPage('library');expandCategories(true);applyTag(t);$('catalog').scrollIntoView({block:'start',behavior:'smooth'});}
function thumbnail(e,unique=''){const node=document.createElementNS('http://www.w3.org/2000/svg','svg');node.setAttribute('viewBox','0 0 788 448');node.setAttribute('aria-hidden','true');node.classList.add('exerciseThumb');const prefix='thumb-'+e.id+'-'+unique+'-';node.innerHTML=tableMarkup(keys,{ballSet}).replace(/id="([^"]+)"/g,(_,id)=>'id="'+prefix+id+'"').replace(/url\(#([^\)]+)\)/g,(_,id)=>'url(#'+prefix+id+')');const get=id=>node.querySelector('[id="'+prefix+id+'"]');const frame=e.frames[0];for(const k of keys){const [x,y,v]=ballAt(frame,k);const g=get(k);g.setAttribute('transform','translate('+x+' '+y+')');g.style.display=v===false?'none':'';}for(const k of ['x','y','w','h'])get('zone').setAttribute(({w:'width',h:'height'})[k]||k,e.zone[k]);drawNumbers(node,e);renderGuides(node,e,0,true,prefix);get('zone').style.display='none';renderZones(node,e);return node;}
function openExercise(e){catalogScroll=window.scrollY;returnFocusId=e.id;exercise=structuredClone(e);setPage('detail');show();window.scrollTo({top:0,behavior:'instant'});$('title').focus({preventScroll:true});}
function goBack(){setPage('library');renderList();requestAnimationFrame(()=>{window.scrollTo({top:catalogScroll,behavior:'instant'});if(returnFocusId!==null)document.getElementById('open-exercise-'+returnFocusId)?.focus({preventScroll:true});});}
const catalogViewButtons=[...$('exerciseListView').querySelectorAll('button')],catalogViewKey='onbill-exercise-library-view';
function setExerciseListView(view){
 const mode=view==='tiles'?'tiles':'list';$('list').dataset.view=mode;
 for(const b of catalogViewButtons)b.setAttribute('aria-pressed',String(b.dataset.viewMode===mode));
 try{localStorage.setItem(catalogViewKey,mode);}catch(_){}
}
try{setExerciseListView(localStorage.getItem(catalogViewKey));}catch(_){setExerciseListView('list');}
for(const button of catalogViewButtons)button.onclick=()=>setExerciseListView(button.dataset.viewMode);
function exerciseControlsPreview(e){
 const p=e.shots?.[0],storedPower=p?.power,tip=p?.tipPoint;
 if(!Number.isFinite(storedPower)&&!Array.isArray(tip))return null;
 const metrics=document.createElement('div');metrics.className='onbExerciseMetrics';
 if(Number.isFinite(storedPower)){
  const wrap=document.createElement('label'),bar=document.createElement('meter');
  wrap.textContent='Сила '+storedPower.toLocaleString('ru-RU',{maximumFractionDigits:2});
  bar.min=0;bar.max=4.5;bar.value=storedPower;wrap.append(bar);metrics.append(wrap);
 }
 if(Array.isArray(tip)&&tip.length>=2&&tip.slice(0,2).every(Number.isFinite)){
  const n=document.createElementNS('http://www.w3.org/2000/svg','svg');
  n.setAttribute('viewBox','0 0 36 36');n.setAttribute('role','img');n.setAttribute('aria-label','Точка удара на битке');
  const cx=18+15*tip[0],cy=18-15*tip[1];
  n.innerHTML='<circle cx="18" cy="18" r="16" fill="#efc153" stroke="#ad863a"/><circle cx="'+cx+'" cy="'+cy+'" r="2.6" fill="#9e2f27" stroke="#fff4e9"/>';metrics.append(n);
 }
 return metrics;
}
function renderList(){const s=$('search').value;const filtered=library.filter(e=>matches(e,s,activeTag,activeLevel));$('catalogCount').textContent='Упражнений: '+filtered.length;$('list').replaceChildren();for(const e of filtered){const item=document.createElement('article');item.className='exerciseCard';const b=document.createElement('button');b.type='button';b.className='exerciseOpen';b.id='open-exercise-'+e.id;const body=document.createElement('div');body.className='exerciseCardText';const a=document.createElement('small');a.textContent='№'+e.id+' · '+e.category;const c=document.createElement('strong');c.className='exerciseCardTitle';c.textContent=e.title;const d=document.createElement('span');d.className='exerciseExcerpt';d.textContent=e.description||'Описание готовится.';const more=document.createElement('span');more.className='exerciseMore';more.textContent='Открыть упражнение ›';body.append(a,c,d,more);b.append(thumbnail(e),body);b.onclick=()=>openExercise(e);const chips=document.createElement('div');chips.className='cardTags';chips.append(...exerciseTags(e).map(tagButton),levelButton(difficultyOf(e)));const modes=document.createElement('div');modes.className='exerciseModes';for(const [label,demo] of [['▶ Смотреть как выполнить',true],['В симулятор',false]]){const m=document.createElement('button');m.type='button';m.textContent=label;m.onclick=()=>openPhysical(e,demo);modes.append(m);}const foot=document.createElement('div');foot.className='onbExerciseActions';const metrics=exerciseControlsPreview(e);if(metrics)foot.append(metrics);foot.append(modes);item.append(b,chips,foot);$('list').append(item);}if(!filtered.length){const p=document.createElement('p');p.className='emptyCatalog';p.textContent=s?'По этому запросу ничего не найдено.':'В этой категории пока нет упражнений.';$('list').append(p);}}
function tick(now){if(!playing)return;const delta=last===null?0:Math.min(.1,Math.max(0,(now-last)/1000));last=now;time=Math.min(end(),time+delta*Number($('speed').value));draw();if(time>=end()){stop();return}raf=requestAnimationFrame(tick)}
function startPlayback(){if(playing)return;if(time>=end())time=0;draw();playing=true;last=null;$('play').textContent='Ⅱ Пауза';$('play').setAttribute('aria-label','Пауза');$('play').setAttribute('aria-pressed','true');raf=requestAnimationFrame(tick)}
$('play').onclick=e=>{e.stopPropagation();if(page==='detail'){openPhysical(exercise,true);return;}if(playing||autoRaf)stop();else startPlayback();};$('reset').onclick=()=>{stop();time=0;startPlayback()};$('timeline').oninput=e=>{stop();time=Number(e.target.value);draw()};$('guides').onchange=draw;$('showPlayer').onchange=()=>{updateViewBox();draw()};$('search').oninput=renderList;
$('next').onclick=()=>{stop();time=currentTimeline().frames.find(f=>f.t>time+.001)?.t??end();draw()};$('prev').onclick=()=>{stop();time=currentTimeline().frames.filter(f=>f.t<time-.001).at(-1)?.t??0;draw()};
// Reparent the actual SVG and controls: one clock, no duplicate animation or SVG IDs.
function openWide(){
  if(wideOpen||page!=='detail'||edit)return;
  const epoch=++wideEpoch;wideOpen=true;wideNative=false;wideScrollY=window.scrollY;wideFocus=document.activeElement;
  $('wideMeta').textContent=$('meta').textContent;$('wideTitle').textContent=exercise.title;$('wideDescription').textContent=exercise.description;$('wideGoal').textContent=exercise.goal;
  wide.hidden=false;document.body.classList.add('wideActive');for(const el of [document.querySelector('body > header'),document.querySelector('.layout')])el.inert=true;
  $('wideTableHost').append(stage);$('expandTable').textContent='⛶ Свернуть';stop();time=0;draw();renderAttempts();startPlayback();wide.querySelector('.wideScroll').scrollTop=0;$('closeWide').focus({preventScroll:true});
  // Use native fullscreen where supported; CSS overlay still works in iOS and embedded browsers.
  if(wide.requestFullscreen&&!document.fullscreenElement){try{Promise.resolve(wide.requestFullscreen()).then(()=>{if(!wideOpen||epoch!==wideEpoch){if(document.fullscreenElement===wide)document.exitFullscreen?.().catch(()=>{});return;}wideNative=document.fullscreenElement===wide;if(wideNative&&screen.orientation?.lock){try{Promise.resolve(screen.orientation.lock('landscape')).then(()=>{if(!wideOpen||epoch!==wideEpoch)screen.orientation?.unlock?.();}).catch(()=>{});}catch(_){}}}).catch(()=>{});}catch(_){}}
}
function closeWide(){if(!wideOpen)return;wideOpen=false;++wideEpoch;const wasNative=wideNative;wideNative=false;stageHome.insertBefore(stage,stageNext);$('expandTable').textContent='⛶ На весь экран';wide.hidden=true;document.body.classList.remove('wideActive');for(const el of [document.querySelector('body > header'),document.querySelector('.layout')])el.inert=false;if(wasNative){try{screen.orientation?.unlock?.()}catch(_){}}if(document.fullscreenElement===wide){try{Promise.resolve(document.exitFullscreen()).catch(()=>{})}catch(_){}}window.scrollTo(0,wideScrollY);if(wideFocus&&wideFocus.isConnected)wideFocus.focus({preventScroll:true});else $('expandTable').focus({preventScroll:true});}
$('expandTable').onclick=e=>{e.stopPropagation();if(page==='detail'){openPhysical(exercise,true);$('labFullscreen').click();}else if(wideOpen)closeWide();else openWide()};$('closeWide').onclick=closeWide;
svg.addEventListener('click',()=>{if(page==='detail'&&!wideOpen)openPhysical(exercise,true);});
document.addEventListener('visibilitychange',()=>{last=null;});
document.addEventListener('fullscreenchange',()=>{if(!wideOpen)return;if(document.fullscreenElement===wide)wideNative=true;else if(wideNative)closeWide()});
document.addEventListener('keydown',e=>{if(!wideOpen)return;if(e.key==='Escape'){e.preventDefault();closeWide();return;}if(e.key==='Tab'){const focusable=Array.from(wide.querySelectorAll('button:not(:disabled),[tabindex="0"]')).filter(el=>el.getClientRects().length);const i=focusable.indexOf(document.activeElement);if((e.shiftKey&&i<=0)||(!e.shiftKey&&i===focusable.length-1)||i<0){e.preventDefault();focusable[e.shiftKey?focusable.length-1:0].focus();}}});
function syncEditor(index=0){exercise.tags=exerciseTags(exercise);$('difficultyEdit').value=String(difficultyOf(exercise));$('json').value=JSON.stringify(exercise,null,2);document.querySelectorAll('#editTags input').forEach(c=>c.checked=exercise.tags.includes(c.value));$('frame').replaceChildren();exercise.frames.forEach((f,i)=>{const o=document.createElement('option');o.value=i;o.textContent=f.t+' с — '+f.label;$('frame').append(o)});$('frame').value=Math.min(index,exercise.frames.length-1);syncCoach();}
const isMastersHash=hash=>/^#(?:masters|master-references|master-overhead)(?:\/[-a-z0-9]+)?$/.test(hash);
function syncMasterCatalogNav(){
 const on=page==='masters',reference=on&&location.hash.startsWith('#master-references');
 for(const [id,active] of [['mastersTop',on&&!reference],['mastersTab',on&&!reference],['mastersReferencesTab',reference]]){
  const el=$(id);if(!el)continue;el.classList.toggle('active',active);el.setAttribute('aria-current',active?'page':'false');
  if(id==='mastersTop')el.setAttribute('aria-pressed',String(active));
 }
}
const showroom=document.createElement('section'),intro=$('labIntro'),introHome=document.createComment('simulator-intro-home');
showroom.id='simulatorLanding';showroom.className='panel';showroom.hidden=true;
intro.before(introHome);$('labPanel').before(showroom);
mountSimulatorShowcase(showroom);
function showSimulatorLanding(show){
 showroom.hidden=!show;
 if(show&&intro.parentElement!==showroom)showroom.prepend(intro);
 else if(!show&&intro.parentElement===showroom)introHome.after(intro);
}
let returnToSimulatorLanding=null;
function openSimulatorLanding(replace=false){
 setPage('simulator-home');window.scrollTo(0,0);
 if(location.hash!=='#simulator')history[replace?'replaceState':'pushState'](history.state,'',location.pathname+location.search+'#simulator');
}
function setPage(p){showSimulatorLanding(p==='simulator-home');if(poolWide)closePoolFullscreen(false);$('siteTheory').hidden=p!=='theory';$('siteSettings').hidden=p!=='settings';$('siteRules').hidden=p!=='rules';if(page==='video-exercises'&&p!=='video-exercises'&&location.hash==='#video-exercises')history.replaceState(history.state,'',location.pathname+location.search);$('videoExercisesPanel').hidden=p!=='video-exercises';$('videoExercisesTab').classList.toggle('active',p==='video-exercises');$('videoExercisesTab').setAttribute('aria-current',p==='video-exercises'?'page':'false');poolView?.setSimulator(false);if(page==='masters'&&p!=='masters'&&isMastersHash(location.hash))history.replaceState(history.state,'',location.pathname+location.search);if(page==='engine'&&p!=='engine'&&['#equipment-report','#engineEquipmentReport','#calibration-guide','#engine-realism'].includes(location.hash))history.replaceState(history.state,'',location.pathname+location.search);if(p!=='masters')mastersView?.close();$('mastersPanel').hidden=p!=='masters';$('mastersTop').setAttribute('aria-pressed',String(p==='masters'));if(wideOpen)closeWide();if(p!=='lab')lab.exitImmersive();document.body.classList.toggle('labActive',p==='lab');lab.stop();$('labPanel').hidden=p!=='lab';$('poolPanel').hidden=true;page=p;syncSimulatorNav();edit=p==='editor';const inLibrary=p==='library'||p==='detail';$('editor').hidden=!edit;$('coachShelf').hidden=!edit;clearCoachTools();$('catalog').hidden=p!=='library';$('playerPanel').hidden=!(p==='detail'||edit);$('manual').hidden=p!=='manual';$('enginePanel').hidden=p!=='engine';$('historyPanel').hidden=p!=='history';$('backToList').hidden=p!=='detail';$('expandTable').hidden=p!=='detail';$('attemptNormal').hidden=p!=='detail';svg.classList.toggle('expandable',p==='detail');for(const [id,on] of [['libraryTab',inLibrary],['editorTab',edit],['manualTab',p==='manual'],['labTab',p==='lab'],['engineTab',p==='engine'],['mastersTab',p==='masters'],['historyTab',p==='history']]){$(id).classList.toggle('active',on);$(id).setAttribute('aria-current',on?'page':'false');}syncMasterCatalogNav();svg.classList.toggle('editing',edit);stop();if(!edit){playback=playbackTimeline(exercise);time=0;}$('exerciseGame').hidden=p!=='detail';$('reset').hidden=p==='detail';if(p==='detail')$('play').textContent='▶ Смотреть как выполнить';updateViewBox();if(edit){syncEditor();time=0;draw()}if(p==='library')renderList();}
$('title').tabIndex=-1;
$('backToList').onclick=goBack;
function showPool(p='library'){showSimulatorLanding(false);if(p!=='pool-sim'&&poolWide)closePoolFullscreen(false);$('poolEnterFullscreen').hidden=p!=='pool-sim'||poolWide;$('siteTheory').hidden=$('siteSettings').hidden=$('siteRules').hidden=true;$('videoExercisesPanel').hidden=true;$('videoExercisesTab').classList.remove('active');$('videoExercisesTab').setAttribute('aria-current','false');if(location.hash==='#video-exercises')history.replaceState(history.state,'',location.pathname+location.search);const sim=p==='pool-sim';poolView?.setSimulator(sim);if(isMastersHash(location.hash))history.replaceState(history.state,'',location.pathname+location.search);mastersView?.close();$('mastersPanel').hidden=true;$('mastersTop').setAttribute('aria-pressed','false');$('mastersTab').setAttribute('aria-current','false');$('mastersTab').classList.remove('active');document.body.classList.remove('labActive');lab.exitImmersive();lab.stop();$('labPanel').hidden=true;$('labTab').classList.toggle('active',sim);$('labTab').setAttribute('aria-current',sim?'page':'false');$('historyTab').classList.remove('active');$('historyTab').setAttribute('aria-current','false');$('engineTab').classList.remove('active');$('engineTab').setAttribute('aria-current','false');stop();page=p;syncSimulatorNav();syncMasterCatalogNav();edit=false;$('coachShelf').hidden=true;clearCoachTools();for(const id of ['catalog','playerPanel','editor','manual','enginePanel','historyPanel','categoryMenu'])$(id).hidden=true;$('poolPanel').hidden=false;$('poolWorkspace').hidden=p==='manual';$('poolManual').hidden=p!=='manual';$('poolGameCategoryPool').parentElement.hidden=!sim;$('poolHeading').textContent=sim?'Симулятор · Американский пул':p==='editor'?'Конструктор расстановки · Пул':p==='manual'?'Методичка · Пул':'Упражнения · Пул';$('poolIntro').textContent=sim?'Свободная тренировка: наводите кий и бейте. Физика предварительная, без винтов и правил матча.':p==='editor'?'Выберите и расставьте шары. Пока это редактор начальной позиции, не анимации.':p==='manual'?'Техническая основа учебного стола.':'Упражнения будут добавляться после согласования. Ниже — интерактивная схема по авторскому макету.';for(const [id,on] of [['libraryTab',p==='library'],['editorTab',p==='editor'],['manualTab',p==='manual']]){$(id).classList.toggle('active',on);$(id).setAttribute('aria-current',on?'page':'false');}window.scrollTo(0,0);}
function switchDiscipline(mode){discipline=mode;document.body.dataset.discipline=mode;for(const b of document.querySelectorAll('[data-mode]'))b.setAttribute('aria-pressed',String(b.dataset.mode===mode));try{localStorage.setItem('pantheon-discipline',mode)}catch(_){}if(mode==='pool')showPool();else{setPage('library');window.scrollTo(0,0);}}
for(const b of document.querySelectorAll('[data-mode]'))b.onclick=()=>{if(page==='lab'||page==='pool-sim')openSimulatorCategory(b.dataset.mode);else switchDiscipline(b.dataset.mode);};
function openSimulatorCategory(mode){
 const focusMenu=$('labFocusMenu');if(focusMenu.open)focusMenu.close();
 if(!$('labExtras').hidden)$('labExtrasClose').click();
 if(discipline!==mode)switchDiscipline(mode);
 if(mode==='pool'){showPool('pool-sim');}
 else{setPage('lab');lab.free();}
 const hash=mode==='pool'?'#pool':'#lab';
 if(location.hash!==hash)history.replaceState(history.state,'',location.pathname+location.search+hash);
 window.scrollTo(0,0);
}
for(const button of document.querySelectorAll('[data-simulator-game]'))button.onclick=()=>openSimulatorCategory(button.dataset.simulatorGame);
function enterSimulator(full=false){
 if(discipline==='pool'){openSimulatorCategory('pool');return;}
 if(page!=='lab'||!full){setPage('lab');lab.free();}
 if(location.hash!=='#lab')history.replaceState(history.state,'',location.pathname+location.search+'#lab');
 window.scrollTo(0,0);
 if(full)void lab.openImmersive();
}
const homePrefs=$('homeSettings');
const homeModeButtons=[...homePrefs.querySelectorAll('[data-home-session],[data-home-reality]')];
const homeModeTarget=button=>{
 const field=button.dataset.homeSession?'session-type':'reality';
 return $('labPanel').querySelector('[data-'+field+'="'+(button.dataset.homeSession??button.dataset.homeReality)+'"]');
};
function syncHomePrefs(){
 for(const button of homeModeButtons){
  const target=homeModeTarget(button);
  button.setAttribute('aria-pressed',target?.getAttribute('aria-pressed')??'false');
  button.disabled=!!target?.disabled;
 }
}
function openSiteSettings(){setPage('settings');syncHomePrefs();window.scrollTo(0,0);}
for(const button of homeModeButtons)button.onclick=()=>{
 if(button.dataset.homeSession==='auto'){openSimulatorCategory('russian');homeModeTarget(button)?.click();return;}
 homeModeTarget(button)?.click();syncHomePrefs();
};
const simulatorHome=$('onbSimulator');
simulatorHome.onclick=e=>{
 if(e.metaKey||e.ctrlKey||e.altKey||e.shiftKey)return;
 e.preventDefault();
 openSimulatorLanding();
};
function syncSimulatorNav(){
 if(['lab','simulator-home','pool-sim'].includes(page))simulatorHome.setAttribute('aria-current','page');else simulatorHome.removeAttribute('aria-current');
}
let poolWide=false,poolNative=false,poolWideEpoch=0,poolWideOrigin=null;
function closePoolFullscreen(restore=true){
 if(!poolWide)return;
 const panel=$('poolPanel'),origin=poolWideOrigin;
 poolWide=false;poolNative=false;poolWideOrigin=null;++poolWideEpoch;
 document.body.classList.remove('poolImmersive');
 $('poolExitFullscreen').hidden=true;$('poolEnterFullscreen').hidden=page!=='pool-sim';
 if(document.fullscreenElement===panel)document.exitFullscreen?.().catch(()=>{});
 if(restore&&origin?.fromLanding&&page==='pool-sim')openSimulatorLanding(true);
 if(restore&&origin){window.scrollTo(0,origin.scroll);origin.button?.focus({preventScroll:true});}
}
function openPoolFullscreen(button){
 if(poolWide)return;
 const panel=$('poolPanel'),fromLanding=page==='simulator-home',scroll=window.scrollY;
 if(page!=='pool-sim')openSimulatorCategory('pool');
 poolWide=true;poolNative=false;poolWideOrigin={fromLanding,scroll,button};
 const epoch=++poolWideEpoch;
 document.body.classList.add('poolImmersive');
 $('poolEnterFullscreen').hidden=true;$('poolExitFullscreen').hidden=false;
 panel.scrollTop=0;$('poolExitFullscreen').focus({preventScroll:true});
 if(panel.requestFullscreen&&!document.fullscreenElement){
  try{Promise.resolve(panel.requestFullscreen()).then(()=>{
   if(epoch!==poolWideEpoch){if(document.fullscreenElement===panel)document.exitFullscreen?.().catch(()=>{});return;}
   poolNative=document.fullscreenElement===panel;
  }).catch(()=>{});}catch(_){}
 }
}
$('onbPoolFullscreen').onclick=e=>openPoolFullscreen(e.currentTarget);
$('poolEnterFullscreen').onclick=e=>openPoolFullscreen(e.currentTarget);
$('poolExitFullscreen').onclick=()=>closePoolFullscreen();
document.addEventListener('fullscreenchange',()=>{
 if(!poolWide)return;
 if(document.fullscreenElement===$('poolPanel'))poolNative=true;
 else if(poolNative)closePoolFullscreen();
});
document.addEventListener('keydown',e=>{
 if(poolWide&&e.key==='Escape'&&!document.querySelector('dialog[open]')){
  e.preventDefault();e.stopImmediatePropagation();closePoolFullscreen();
 }
},true);
let videoExerciseData;
async function openVideoExercises(){
 if(discipline!=='russian')switchDiscipline('russian');
 if(location.hash!=='#video-exercises'&&!location.hash.startsWith('#find/video-exercises/'))history.replaceState(history.state,'',location.pathname+location.search+'#video-exercises');
 setPage('video-exercises');window.scrollTo(0,0);
 videoExerciseData??=import('./video-exercises-data.js').then(m=>m.videoExercises).catch(()=>[]);
 const data=await videoExerciseData;
 if(page!=='video-exercises')return;
 mountVideoExercises($('videoExercisesPanel'),data,a=>{
  const from=currentExerciseOrigin(a);
  const ok=lab.loadVideoExercise(a,()=>{setPage('lab');window.scrollTo(0,0);});
  if(ok)enterExerciseFullscreen(from);
  return ok;
 });
}
$('videoExercisesTab').onclick=$('videoExercisesLibrary').onclick=()=>void openVideoExercises();
$('videoExercisesBack').onclick=()=>{setPage('library');window.scrollTo(0,0);};
function transferMaster(shot,spin){
  return lab.loadMaster(shot,spin,()=>{
    setPage('lab');
    if(isMastersHash(location.hash))history.replaceState(history.state,'',location.pathname+location.search);
    window.scrollTo(0,0);
  });
}
async function openMasters(){
  if(!isMastersHash(location.hash))history.replaceState(history.state,'',location.pathname+location.search+'#masters');
  if(discipline!=='russian'){const requested=location.hash;switchDiscipline('russian');history.replaceState(history.state,'',location.pathname+location.search+requested);}
  setPage('masters');window.scrollTo(0,0);
  if(mastersView){mastersView.open();return;}
  const panel=$('mastersPanel');
  panel.textContent='Загрузка ударов мастеров…';
  try{
    if(!mastersLoading)mastersLoading=Promise.all([
      import('./masters-ui.js?v=masters2'),import('./masters-engine.js?v=155'),
      fetch('./docs/match-analysis/masters-shots-101.json?v=150').then(r=>{
        if(!r.ok)throw Error('Загрузка матчевых данных: '+r.status);return r.json();
      }),
      fetch('./docs/match-analysis/masters-zverev-volodin-102.json?v=150').then(r=>{
        if(!r.ok)throw Error('Не удалось открыть эпизоды второго матча');return r.json();
      }),
      fetch('./docs/match-analysis/masters-grankin-averyanov-104.json?v=150').then(r=>{
        if(!r.ok)throw Error('Не удалось открыть эпизоды третьего матча');return r.json();
      }),
      fetch('./docs/match-analysis/shot-catalog-100.json?v=100').then(r=>r.ok?r.json():null).catch(()=>null),
      fetch('./docs/match-analysis/zverev-volodin-overhead-105.json?v=105').then(r=>r.ok?r.json():null).catch(()=>null),
      fetch('./docs/match-analysis/masters-overhead-tracks-163.json?v=198').then(r=>r.ok?r.json():null).catch(()=>null)
    ]).then(([ui,engine,data,extra,grankin,indexedVolodin,indexedZverev,volodinGrankin])=>ui.mountMasters(panel,{shots:[...data.shots,...extra.shots,...grankin.shots,...(volodinGrankin?.shots??[])],sourceUrl:data.sourceUrl,match:data.match,overhead:{indexedVolodin,indexedZverev,zverevSource:extra.sourceUrl},ballSet,runShot:engine.runMasterShot,onTransfer:transferMaster}));
    mastersView=await mastersLoading;
    if(page==='masters')mastersView.open();
  }catch(error){
    mastersLoading=null;
    panel.textContent='Не загрузились удары мастеров. Нажмите на раздел ещё раз.';
    console.warn(error);
  }
}
function openMastersSection(section){
 const hash=section==='reference'?'#master-references':'#masters';
 if(location.hash!==hash)history.pushState(history.state,'',location.pathname+location.search+hash);
 return openMasters();
}
$('mastersTop').onclick=$('mastersTab').onclick=$('labMenuMasters').onclick=()=>openMastersSection('masters');
$('mastersReferencesTab').onclick=()=>openMastersSection('reference');
$('labTab').onclick=()=>enterSimulator();$('labLibrary').onclick=()=>setPage('library');const openEngine=async()=>{
 setPage('engine');window.scrollTo(0,0);
 if(!engineReady){try{
  const m=await import('./engine-guide.js?v=155');
  if(!engineReady){m.renderEngineGuide($('engineContent'));const action=$('engineOpenHistory');if(action)action.onclick=openHistory;engineReady=true;}
 }catch(e){$('engineContent').textContent='Не удалось загрузить паспорт движка. Откройте раздел повторно.';}}
};
async function openEngineRealism(){
 await openEngine();
 const section=$('engine-realism');
 if(!section||page!=='engine'||location.hash!=='#engine-realism')return;
 section.focus({preventScroll:true});
 section.scrollIntoView({block:'start'});
}
async function openEquipmentReport(){
 await openEngine();
 const report=$('engineEquipmentReport');
 if(!report||page!=='engine')return;
 history.replaceState(history.state,'',location.pathname+location.search+'#equipment-report');
 report.tabIndex=-1;report.focus({preventScroll:true});report.scrollIntoView({block:'start'});
}
async function openCalibrationGuide(){
 await openEngine();
 const guide=$('engineCalibrationGuide');
 if(!guide||page!=='engine')return;
 history.replaceState(history.state,'',location.pathname+location.search+'#calibration-guide');
 guide.focus({preventScroll:true});guide.scrollIntoView({block:'start'});
}
$('labCalibrationGuide').onclick=openCalibrationGuide;
$('labEquipmentReport').onclick=$('engineToEquipment').onclick=$('historyToEquipment').onclick=openEquipmentReport;$('engineTab').onclick=$('labEngine').onclick=$('labMenuEngine').onclick=openEngine;$('engineBack').onclick=()=>{switchDiscipline('russian');setPage('lab');lab.free();window.scrollTo(0,0);};const openHistory=async()=>{setPage('history');window.scrollTo(0,0);if(!historyReady){try{const m=await import('./history.js?v=294');if(!historyReady){m.renderHistoryPage();historyReady=true;}}catch(e){$('historyCount').textContent='Не удалось загрузить историю. Откройте раздел повторно.';}}};$('historyTab').onclick=$('labHistory').onclick=$('labMenuHistory').onclick=$('engineToHistory').onclick=openHistory;$('historyToEngine').onclick=openEngine;$('historyBack').onclick=()=>{switchDiscipline('russian');setPage('lab');lab.free();window.scrollTo(0,0);};$('labEditor').onclick=()=>setPage('editor');
const EXERCISE_ORIGIN='onbill-exercise-origin-v1',EXERCISE_PENDING='onbill-exercise-pending-v1';
let exerciseOrigin=null;
function saveExerciseOrigin(origin){
 exerciseOrigin=origin;
 try{if(origin)sessionStorage.setItem(EXERCISE_ORIGIN,JSON.stringify(origin));else sessionStorage.removeItem(EXERCISE_ORIGIN);}catch(_){}
}
function takePendingOrigin(id){
 try{const item=JSON.parse(sessionStorage.getItem(EXERCISE_PENDING));sessionStorage.removeItem(EXERCISE_PENDING);
  return item?.shot===id?item:null;}catch(_){return null;}
}
function currentExerciseOrigin(e,insideLab='ready'){
 const kind=page==='lab'?insideLab:page;
 return {kind,scroll:window.scrollY,exId:e?.id??null,hash:location.hash};
}
function enterExerciseFullscreen(origin){
 saveExerciseOrigin(origin);
 if(location.hash!=='#lab')history.pushState(history.state,'',location.pathname+location.search+'#lab');
 void lab.openImmersive();
}
function scrollToExerciseOrigin(origin){
 requestAnimationFrame(()=>requestAnimationFrame(()=>{
  window.scrollTo({top:Number(origin.scroll)||0,behavior:'instant'});
  if(origin.kind==='library'&&origin.exId!=null)$('open-exercise-'+origin.exId)?.focus({preventScroll:true});
 }));
}
document.addEventListener('click',e=>{
 const a=e.target.closest?.('#manual a[href*="academyShot"]');
 if(!a||e.defaultPrevented||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
 const shot=new URL(a.href).searchParams.get('academyShot');
 try{sessionStorage.setItem(EXERCISE_PENDING,JSON.stringify({kind:'manual',shot,scroll:window.scrollY,hash:'#manual'}));}catch(_){}
});
document.addEventListener('onbill:exercise-exit',async()=>{
 if(returnToSimulatorLanding!==null&&!exerciseOrigin){const top=returnToSimulatorLanding;returnToSimulatorLanding=null;openSimulatorLanding(true);window.scrollTo(0,top);return;}
 const origin=exerciseOrigin;
 if(!origin)return;
 saveExerciseOrigin(null);
 if(origin.kind==='match-reviews'){
  const url=new URL('./match-reviews.html',location.href);
  if(/^[a-z0-9-]{1,80}$/i.test(origin.exId??''))url.hash='corona-2020/'+origin.exId;
  location.assign(url.href);return;
 }
 if(origin.kind==='academy'){
  const url=new URL('./academy.html',location.href);
  if(/^#[a-z0-9-]+$/i.test(origin.hash??''))url.hash=origin.hash;
  try{sessionStorage.setItem('onbill-academy-return-scroll-v1',JSON.stringify({scroll:origin.scroll}));}catch(_){}
  location.assign(url.href);return;
 }
 if(origin.kind==='ready'||origin.kind==='picker'){
  $(origin.kind==='ready'?'labReadyToggle':'labExercises').click();return;
 }
 const target={manual:'#manual',library:'#exercises',detail:'#exercises',editor:'#editor','video-exercises':'#video-exercises'}[origin.kind];
 if(!target)return;
 history.replaceState(history.state,'',location.pathname+location.search+target);
 if(origin.kind==='video-exercises')await openVideoExercises();
 else if(origin.kind==='detail'){
  const e=library.find(e=>e.id===origin.exId);
  if(e)openExercise(e);else setPage('library');
 }else routeSite(target);
 scrollToExerciseOrigin(origin);
});
function openPhysical(e,demo=false,insideLab='ready'){
 const from=page==='lab'&&exerciseOrigin?exerciseOrigin:currentExerciseOrigin(e,insideLab);
 exercise=structuredClone(e);if(page!=='lab')setPage('lab');lab.load(exercise,demo);
 window.scrollTo(0,0);if(!demo)enterExerciseFullscreen(from);
}
$('exerciseGame').onclick=()=>openPhysical(exercise,false);
$('labFromExercise').onclick=()=>{if(edit){try{exercise=fromJSON()}catch(e){message(e.message);return;}}openPhysical(exercise,false);};
$('labFreeMode').onclick=()=>lab.free();$('labExerciseReplay').onclick=()=>lab.replay();$('labExerciseCard').onclick=()=>{const e=lab.currentExercise();if(e)openExercise(e);};
$('labExerciseClose').onclick=()=>{$('labExercisePicker').hidden=true;};
$('labExercises').onclick=()=>{const list=$('labExerciseList');list.replaceChildren();for(const e of library){const row=document.createElement('div'),title=document.createElement('strong'),buttons=document.createElement('div');title.textContent='№'+e.id+' · '+e.title;for(const [label,demo] of [['Смотреть как выполнить',true],['В симулятор',false]]){const b=document.createElement('button');b.type='button';b.textContent=label;b.onclick=()=>{$('labExercisePicker').hidden=true;openPhysical(e,demo,'picker');};buttons.append(b);}row.append(title,buttons);list.append(row);}$('labExercisePicker').hidden=false;};
$('editorTab').onclick=()=>{if(discipline==='pool')showPool('editor');else{setPage('editor');window.scrollTo(0,0)}};$('libraryTab').onclick=()=>{if(discipline==='pool'){showPool();return;}const wasOpen=!$('categoryMenu').hidden;const wasLibrary=page==='library';setPage('library');expandCategories(wasLibrary?!wasOpen:true);if(!wasLibrary)window.scrollTo(0,0)};$('manualTab').onclick=()=>{if(discipline==='pool')showPool('manual');else{setPage('manual');window.scrollTo(0,0)}};
for(const t of categoryOrder){const btn=document.createElement('button');btn.type='button';btn.className='categoryLink';btn.textContent=tagTitle(t);btn.dataset.tag=t;btn.setAttribute('aria-pressed',String(t===activeTag));btn.onclick=()=>openTag(t);$('categoryMenu').append(btn);}
for(const t of ['',...categoryOrder]){const btn=document.createElement('button');btn.type='button';btn.className='tag';btn.textContent=t?tagTitle(t):'Все';btn.dataset.tag=t;btn.setAttribute('aria-pressed',String(t===activeTag));btn.onclick=()=>applyTag(t);$('tagFilters').append(btn);}
for(const l of [0,1,2,3])$('levelFilters').append(levelButton(l,true));
$('difficultyEdit').onchange=()=>safe(()=>{const e=fromJSON();e.difficulty=Number($('difficultyEdit').value);e.approved=false;$('json').value=JSON.stringify(e,null,2);message('Уровень изменён. Сохраните сценарий.')});
for(const t of tags){const label=document.createElement('label'),c=document.createElement('input');c.type='checkbox';c.value=t;c.onchange=()=>safe(()=>{const e=fromJSON();e.tags=Array.from($('editTags').querySelectorAll('input:checked'),x=>x.value);e.approved=false;$('json').value=JSON.stringify(e,null,2);message('Теги изменены. Сохраните сценарий.')});label.append(c,document.createTextNode(' '+t));$('editTags').append(label);}
// Coach tools: all edits share the exercise JSON and the same SVG coordinates.
const HISTORY_KEY='pantheon-coach-history-v1';let coachHistory=[];try{const v=JSON.parse(localStorage.getItem(HISTORY_KEY)||'[]');if(Array.isArray(v))coachHistory=v.filter(x=>x?.exercise&&Number.isFinite(x.savedAt)).slice(0,40);}catch(_){}
const lab=mountLab({searchExercises:()=>library,openExercise:e=>openPhysical(e,false),exercisePreview:e=>thumbnail(e,'ready-search')});
let labManual;
async function openLabManual(section='start'){
 if(!labManual){
  const {mountSimulatorManual}=await import('./simulator-manual.js?v=284');
  labManual=mountSimulatorManual({getHotkey:id=>lab.hotkey(id),openEngine,parent:$('labPanel')});
 }
 labManual.open(section);
}
$('labInstruction').onclick=()=>openLabManual();

const audioExtras=$('labSoundExtras');audioExtras.hidden=false;
const soundPanel=mountLabMusic($('labPanel'),{...lab.sound,extras:audioExtras});
lab.sound.attach(soundPanel);
let coachArrowStart=null,coachArrows=false,selectedShape=null,shelfSelected=null,aimSource=null,shelfPointer=null,shapeDrag=null,suppressTableClick=false;
const NS='http://www.w3.org/2000/svg';
function svgEl(tag,attrs={}){const n=document.createElementNS(NS,tag);for(const [k,v] of Object.entries(attrs))n.setAttribute(k,String(v));return n;}
function clearCoachTools(){coachArrowStart=null;coachArrows=false;selectedShape=null;shelfSelected=null;aimSource=null;shelfPointer=null;shapeDrag=null;drag=null;$('coachArrow').setAttribute('aria-pressed','false');}
function frameIndex(){return Math.max(0,Math.min(exercise.frames.length-1,Number($('frame').value)||0));}
function coachShotIndex(){return Number($('coachShot').value)||0;}
function activeFrame(){return exercise.frames[frameIndex()];}
function ballLabel(k,e=exercise){return k==='cue'?'Жёлтый биток':'Белый '+(numberFor(e,k)??keys.indexOf(k));}
function visibleKeys(f){return keys.filter(k=>ballAt(f,k)[2]!==false);}
function syncSelect(el,values,selected,empty){el.replaceChildren();if(empty){const o=document.createElement('option');o.value='';o.textContent=empty;el.append(o);}for(const k of values){const o=document.createElement('option');o.value=k;o.textContent=ballLabel(k);el.append(o);}if([...el.options].some(o=>o.value===selected))el.value=selected;}
function syncCoach(){const el=$('coachExercise');el.replaceChildren();for(const e of library){const o=document.createElement('option');o.value=e.id;o.textContent='№'+e.id+' · '+e.title;el.append(o);}if(!library.some(e=>e.id===exercise.id)){const o=document.createElement('option');o.value=exercise.id;o.textContent=exercise.title;el.append(o);}el.value=String(exercise.id);$('coachTitle').value=exercise.title;const s=$('coachShot'),old=Number(s.value)||0;s.replaceChildren();(exercise.shots??[]).forEach((shot,i)=>{const o=document.createElement('option');o.value=i;o.textContent='Удар '+(i+1)+' · '+shot.label;s.append(o);});s.value=String(Math.min(old,Math.max(0,(exercise.shots?.length??0)-1)));syncCoachShot();syncCoachNumber();renderHistory();}
function syncCoachShot(){const s=exercise.shots?.[coachShotIndex()],node=$('coachPoint'),f=s?exercise.frames.find(f=>f.t===s.start):activeFrame(),visible=visibleKeys(f??activeFrame());const striker=aimSource??s?.ball??(visible.includes('cue')?'cue':visible[0]);syncSelect($('coachStriker'),visible,striker,'Выбрать биток');syncSelect($('coachTarget'),visible.filter(k=>k!==striker),aimSource?null:s?.targetBall,'Выберите шар');syncSelect($('coachBall'),visibleKeys(activeFrame()),$('coachBall').value,'Выбрать шар');$('coachPower').value=shotPower(exercise,s);$('coachPower').disabled=!s;$('coachCenter').disabled=!s;$('coachArrow').disabled=false;$('coachUndoArrow').disabled=false;node.querySelector('circle').setAttribute('fill',s?.ball==='cue'||!s?'#efc64e':'#fffdf4');const d=$('coachPointDot');d.style.display=s?.tipPoint?'':'none';if(s?.tipPoint){d.setAttribute('cx',50+44*s.tipPoint[0]);d.setAttribute('cy',50-44*s.tipPoint[1]);}}
function syncCoachNumber(){$('coachNumber').value=String(numberFor(exercise,$('coachBall').value)??'');$('coachNumber').disabled=!$('coachBall').value;$('coachReturnBall').disabled=!$('coachBall').value;}
function coachChange(fn){safe(()=>{const e=fromJSON(),i=frameIndex();fn(e);e.approved=false;exercise=validate(e);contactKey='';syncEditor(i);time=exercise.frames[i].t;draw();$('coachHint').textContent='Изменено. Нажмите ОК для сохранения.';});}
function editShot(fn){coachChange(e=>{const s=e.shots?.[coachShotIndex()];if(!s)throw Error('Сначала выберите биток и прицельный шар');fn(s,e);});}
function pointLabel(x,y){const parts=[];if(Math.abs(y)>.05)parts.push(y>0?'Выше центра':'Ниже центра');if(Math.abs(x)>.05)parts.push(x>0?'вправо':'влево');return parts.join(', ')||'В центр';}
function setPoint(x,y){const d=Math.hypot(x,y);if(d>1){x/=d;y/=d;}editShot(s=>{s.tipPoint=[x,y];s.tipPointLabel=pointLabel(x,y);delete s.tipPointTentative;});}
function svgPoint(event,node){return new DOMPoint(event.clientX,event.clientY).matrixTransform(node.getScreenCTM().inverse());}
function coachGuideList(e,i=coachShotIndex()){const s=e.shots?.[i];return structuredClone(s?(s.guides??(i===0&&e.guide?.length>1?[{points:e.guide,color:'default'}]:s.guide?.length>1?[{points:s.guide,color:'default'}]:guideSegmentsAt(e,s.start))):(e.layoutGuides??(e.guide.length>1?[{points:e.guide,color:'default'}]:[])));}
function setGuideList(e,g,i=coachShotIndex()){if(e.shots?.[i])e.shots[i].guides=g;else e.layoutGuides=g;}
const bound=(v,a,b)=>Math.max(a,Math.min(b,v));
function clothPoint(p,margin=0){return [bound(p.x,52+margin,736-margin),bound(p.y,53+margin,395-margin)];}
function placeBall(k,p){if(!keys.includes(k))return;const xy=clothPoint(p,ballRadius),i=frameIndex();if(visibleKeys(activeFrame()).some(j=>j!==k&&Math.hypot(ballAt(activeFrame(),j)[0]-xy[0],ballAt(activeFrame(),j)[1]-xy[1])<2*ballRadius)){ $('coachHint').textContent='Шары не должны перекрываться.';return;}shelfSelected=null;coachChange(e=>{if(e.frames.every(f=>ballAt(f,k)[2]===false))for(const f of e.frames)f.balls[k]=[...xy];else updateBallFrame(e,i,k,xy,true);});$('coachBall').value=k;syncCoachNumber();}
function updateBallFrame(e,i,k,xy,show=false){const f=e.frames[i],old=ballAt(f,k);f.balls[k]=[...xy,...(show?[]:old.slice(2))];for(const s of e.shots??[]){if(f.t===s.start||f.t===s.hit){const other=e.frames.find(a=>a.t===(f.t===s.start?s.hit:s.start));if(other)other.balls[k]=[...xy,...(show?[]:ballAt(other,k).slice(2))];}if(s.targetBall===k){const p=ballAt(e.frames.find(a=>a.t===s.hit),k);s.aim=p.slice(0,2);}}}
function setAim(k,target){if(!k||!target||k===target)return;const i=coachShotIndex();coachChange(e=>{let s=e.shots?.[i];if(!s){const first=e.frames[0],hit=e.frames[1];if(ballAt(first,k)[2]===false||ballAt(first,target)[2]===false)throw Error('Поставьте оба шара в первый кадр');s={start:first.t,hit:hit.t,ball:k,aim:ballAt(hit,target).slice(0,2),targetBall:target,label:'Прицеливание',power:2.5,tipPoint:[0,0],tipPointLabel:'В центр',guides:structuredClone(e.layoutGuides??[])};e.shots=[s];}else{const first=e.frames.find(f=>f.t===s.start),hit=e.frames.find(f=>f.t===s.hit),p=ballAt(hit,k),q=ballAt(hit,target);if(p[2]===false||q[2]===false||ballAt(first,k)[2]===false)throw Error('Шары должны быть на столе в кадре удара');s.ball=k;s.targetBall=target;s.aim=q.slice(0,2);}aimSource=null;});$('coachHint').textContent='Кий направлен на выбранный шар. Проверьте траектории.';}
function editorCue(e,t){const s=e.shots?.[coachShotIndex()];if(!s)return null;try{return shotAt(e,s.start,ballRadius)}catch(_){return null;}}
function renderZones(root,e){let g=root.querySelector('[data-zone-layer]');if(!g){g=svgEl('g',{'data-zone-layer':'1','pointer-events':'none'});root.querySelector('[id$="zone"]').after(g);}g.replaceChildren();for(const z of zonesOf(e)){const col=z.color==='white'?'#ffffff':'#f6d54b';g.append(svgEl('rect',{x:z.x,y:z.y,width:z.w,height:z.h,fill:col,'fill-opacity':.22,stroke:col,'stroke-opacity':.9,'stroke-width':1.4,'stroke-dasharray':'5 3'}));}}
function renderShelf(){if(!edit)return;const available=shelfKeys(exercise,frameIndex()),root=$('shelfBalls'),key=available.join('|')+'|'+shelfSelected;if(root.dataset.key===key)return;root.dataset.key=key;root.replaceChildren();$('shelfCount').textContent=available.length+' из 16';for(const k of keys){const b=document.createElement('button');b.type='button';b.className='shelfSlot';b.dataset.shelf=k;b.disabled=!available.includes(k);b.setAttribute('aria-pressed',String(shelfSelected===k));b.setAttribute('aria-label',ballLabel(k)+(b.disabled?' на столе':' на полке'));const circle=document.createElement('span');circle.className='shelfBall'+(k==='cue'?' cueBall':'');circle.textContent=k==='cue'?'Б':String(numberFor(exercise,k)??keys.indexOf(k));b.append(circle);b.onclick=()=>{if(b.disabled)return;aimSource=null;coachArrows=false;coachArrowStart=null;selectedShape=null;$('coachArrow').setAttribute('aria-pressed','false');shelfSelected=k;renderShelf();$('shelfHint').textContent='Выбран '+ballLabel(k)+'. Нажмите на стол.';};b.onpointerdown=e=>{if(!b.disabled)shelfPointer={k,id:e.pointerId,x:e.clientX,y:e.clientY};};root.append(b);}}
function renderCoachOverlay(){let g=svg.querySelector('[data-coach-overlay]');if(!g){g=svgEl('g',{'data-coach-overlay':'1'});svg.append(g);}g.replaceChildren();if(!edit)return;const arrows=coachGuideList(exercise),zones=zonesOf(exercise);if(aimSource){const p=ballAt(activeFrame(),aimSource);if(p[2]!==false)g.append(svgEl('circle',{cx:p[0],cy:p[1],r:ballRadius+5,stroke:'#ffe579','stroke-width':2,fill:'none','pointer-events':'none'}));}const s=exercise.shots?.[coachShotIndex()];if(s?.targetBall){const f=exercise.frames.find(f=>f.t===s.hit),p=ballAt(f,s.ball),q=ballAt(f,s.targetBall);g.append(svgEl('line',{x1:p[0],y1:p[1],x2:q[0],y2:q[1],stroke:'#ffdf70','stroke-width':1.5,'stroke-dasharray':'4 4','pointer-events':'none'}));}arrows.forEach((v,i)=>{const p=v.points.map(x=>x.join(',')).join(' '),col=v.color==='yellow'?'#f8ce4d':'#fff';g.append(svgEl('polyline',{points:p,stroke:col,'stroke-width':selectedShape?.kind==='arrow'&&selectedShape.i===i?3:1.8,fill:'none','stroke-dasharray':'5 4','pointer-events':'none','marker-end':'url(#arrow)'}));g.append(svgEl('polyline',{points:p,stroke:'transparent','stroke-width':14,fill:'none','data-shape':'arrow','data-index':i,'pointer-events':'stroke'}));});zones.forEach((z,i)=>g.append(svgEl('rect',{x:z.x,y:z.y,width:z.w,height:z.h,stroke:selectedShape?.kind==='zone'&&selectedShape.i===i?'#fff':'transparent','stroke-width':selectedShape?.kind==='zone'&&selectedShape.i===i?2:10,fill:'none','data-shape':'zone','data-index':i,'pointer-events':'stroke'})));if(coachArrowStart)g.append(svgEl('circle',{cx:coachArrowStart[0],cy:coachArrowStart[1],r:5,fill:'#ffe579','pointer-events':'none'}));if(!selectedShape)return;const {kind,i}=selectedShape,points=kind==='arrow'?arrows[i]?.points:zones[i]?[[zones[i].x,zones[i].y],[zones[i].x+zones[i].w,zones[i].y],[zones[i].x+zones[i].w,zones[i].y+zones[i].h],[zones[i].x,zones[i].y+zones[i].h],[zones[i].x+zones[i].w/2,zones[i].y+zones[i].h/2]]:null;if(points)points.forEach(([x,y],j)=>g.append(svgEl('circle',{cx:x,cy:y,r:8,fill:'#fff',stroke:'#147dbd','stroke-width':2,'data-handle':j,'data-shape':kind,'data-index':i}))); }
function hideCoachOverlay(){svg.querySelector('[data-coach-overlay]')?.replaceChildren();}
function renderHistory(){const root=$('coachHistory');root.replaceChildren();for(const [i,entry] of coachHistory.entries()){let e;try{e=validate(entry.exercise)}catch(_){continue;}const item=document.createElement('button');item.type='button';item.className='coachHistoryCard';const t=document.createElement('span'),strong=document.createElement('strong'),small=document.createElement('small');strong.textContent=e.title;small.textContent=new Date(entry.savedAt).toLocaleString('ru-RU');t.append(strong,small);item.append(t,thumbnail(e,'history-'+i));item.onclick=()=>{if(!confirm('Открыть сохранённую версию упражнения? Несохранённые правки будут потеряны.'))return;clearCoachTools();exercise=structuredClone(e);show();};root.append(item);}if(!root.children.length)root.textContent='Завершённые упражнения появятся здесь.';}
for(const n of ['',...Array.from({length:15},(_,i)=>i+1)]){const o=document.createElement('option');o.value=n;o.textContent=n||'Без номера';$('coachNumber').append(o);}
$('coachNew').onclick=()=>{if(!confirm('Создать новую расстановку? Несохранённые правки будут потеряны.'))return;clearCoachTools();exercise=newLayout(Math.max(...library.map(e=>e.id))+1);show();};
$('coachTitle').onchange=()=>coachChange(e=>{const title=$('coachTitle').value.trim();if(!title)throw Error('Введите название');e.title=title;});
$('coachExercise').onchange=()=>{const e=library.find(e=>e.id===Number($('coachExercise').value));if(!e)return;stop();clearCoachTools();exercise=structuredClone(e);show();};
$('coachShot').onchange=()=>{stop();clearCoachTools();const s=exercise.shots?.[coachShotIndex()];if(s){const i=exercise.frames.findIndex(f=>f.t===s.start);if(i>=0){$('frame').value=String(i);time=s.start;}}syncCoachShot();draw();};
$('coachPower').onchange=()=>editShot(s=>{const v=Number($('coachPower').value);if(!Number.isFinite(v)||v<.5||v>4.5)throw Error('Сила от 0,5 до 4,5');s.power=v;});
$('coachPoint').onclick=e=>{if(!exercise.shots?.length)return;const p=svgPoint(e,$('coachPoint'));setPoint((p.x-50)/44,(50-p.y)/44);};
$('coachCenter').onclick=()=>setPoint(0,0);
$('coachBall').onchange=syncCoachNumber;
$('coachStriker').onchange=()=>{aimSource=$('coachStriker').value||null;shelfSelected=null;coachArrows=false;$('coachArrow').setAttribute('aria-pressed','false');syncCoachShot();draw();$('coachHint').textContent='Выберите прицельный шар на столе или в списке.';};
$('coachTarget').onchange=()=>setAim(aimSource??$('coachStriker').value,$('coachTarget').value);
$('coachNumber').onchange=()=>{const k=$('coachBall').value,v=$('coachNumber').value;if(!k)return;coachChange(e=>{e.ballNumbers??={};e.ballNumbers[k]=v===''?null:Number(v);});};
$('coachReturnBall').onclick=()=>{const k=$('coachBall').value;if(!k)return;coachChange(e=>{if(e.shots?.some(s=>s.ball===k||s.targetBall===k))throw Error('Сначала измените удар, использующий этот шар');for(const f of e.frames)f.balls[k]=[...ballAt(f,k).slice(0,2),false];});};
$('coachArrow').onclick=()=>{const next=!coachArrows;clearCoachTools();coachArrows=next;$('coachArrow').setAttribute('aria-pressed',String(next));$('coachHint').textContent=next?'Нажмите начало стрелки, затем её конец.':'Перетаскивайте шары на столе.';draw();};
$('coachUndoArrow').onclick=()=>coachChange(e=>{const g=coachGuideList(e);g.pop();setGuideList(e,g);selectedShape=null;});
$('coachZone').onclick=()=>{clearCoachTools();coachChange(e=>{const z=structuredClone(zonesOf(e));z.push({x:334,y:194,w:120,h:60,color:$('coachZoneColor').value});e.zones=z;selectedShape={kind:'zone',i:z.length-1};});};
$('coachZoneColor').onchange=()=>{if(selectedShape?.kind!=='zone')return;coachChange(e=>{e.zones=structuredClone(zonesOf(e));e.zones[selectedShape.i].color=$('coachZoneColor').value;});};
$('coachDeleteShape').onclick=()=>{if(!selectedShape)return;coachChange(e=>{const {kind,i}=selectedShape;if(kind==='zone'){e.zones=structuredClone(zonesOf(e));e.zones.splice(i,1);}else{const g=coachGuideList(e);g.splice(i,1);setGuideList(e,g);}selectedShape=null;});};
document.addEventListener('pointerup',e=>{if(!shelfPointer||shelfPointer.id!==e.pointerId)return;const start=shelfPointer;shelfPointer=null;if(!edit||Math.hypot(e.clientX-start.x,e.clientY-start.y)<8)return;const p=svgPoint(e,svg);if(p.x>=52&&p.x<=736&&p.y>=53&&p.y<=395)placeBall(start.k,p);});
document.addEventListener('pointercancel',()=>{shelfPointer=null;});
svg.addEventListener('click',e=>{if(!edit||suppressTableClick)return;const q=svgPoint(e,svg),p=clothPoint(q),k=e.target.closest('[data-ball]')?.dataset.ball;if(shelfSelected){placeBall(shelfSelected,q);return;}if(coachArrows){if(!coachArrowStart){coachArrowStart=p;$('coachHint').textContent='Теперь нажмите конец стрелки.';draw();return;}const start=coachArrowStart;coachArrowStart=null;if(Math.hypot(p[0]-start[0],p[1]-start[1])<2)return;coachChange(e=>{const g=coachGuideList(e);g.push({points:[start,p],color:$('coachArrowColor').value});setGuideList(e,g);selectedShape={kind:'arrow',i:g.length-1};});coachArrows=false;$('coachArrow').setAttribute('aria-pressed','false');return;}const shape=e.target.closest('[data-shape]');if(shape){selectedShape={kind:shape.dataset.shape,i:Number(shape.dataset.index)};if(selectedShape.kind==='zone')$('coachZoneColor').value=zonesOf(exercise)[selectedShape.i].color;draw();return;}if(k){$('coachBall').value=k;syncCoachNumber();if(aimSource&&k!==aimSource){setAim(aimSource,k);return;}if(k==='cue'){aimSource=k;selectedShape=null;syncCoachShot();draw();$('coachHint').textContent='Выберите белый прицельный шар.';return;}}const zi=zonesOf(exercise).findIndex(z=>p[0]>=z.x&&p[0]<=z.x+z.w&&p[1]>=z.y&&p[1]<=z.y+z.h);selectedShape=zi>=0?{kind:'zone',i:zi}:null;draw();});
$('coachOk').onclick=()=>safe(()=>{const e=fromJSON();commit(e);const next=[{savedAt:Date.now(),exercise:structuredClone(exercise)},...coachHistory].slice(0,40);try{localStorage.setItem(HISTORY_KEY,JSON.stringify(next));coachHistory=next;renderHistory();$('coachHint').textContent='Упражнение сохранено и добавлено в историю.';}catch(_){$('coachHint').textContent='Упражнение сохранено, но история не записана: память заполнена.';}clearCoachTools();draw();});
$('coachCancel').onclick=()=>{const e=library.find(e=>e.id===exercise.id);clearCoachTools();if(e){exercise=structuredClone(e);setPage('detail');show();}else setPage('library');};
function message(s){$('message').textContent=s}function commit(e,approve=false){validate(e);e.approved=approve;const next=library.filter(x=>x.id!==e.id).concat(e).sort((a,b)=>a.id-b.id);localStorage.setItem('pantheon-billiards-v1',JSON.stringify(next));library=next;exercise=structuredClone(e);show();message(approve?'Отмечено проверенным и сохранено.':'Сохранено локально.')}
function fromJSON(){return validate(JSON.parse($('json').value))}function safe(fn){try{fn()}catch(e){message(e.message)}}$('save').onclick=()=>safe(()=>commit(fromJSON()));$('approve').onclick=()=>safe(()=>commit(fromJSON(),true));$('frame').onchange=()=>{safe(()=>{exercise=fromJSON();stop();clearCoachTools();const i=Number($('frame').value);if(!exercise.frames[i])throw Error('Выберите существующий кадр');time=exercise.frames[i].t;syncCoachShot();syncCoachNumber();draw()})};
$('new').onclick=()=>$('coachNew').click();/* legacy new exercise */ const unusedNew=()=>safe(()=>{const e=structuredClone(sample);e.id=Math.max(...library.map(x=>x.id))+1;e.title='Новое упражнение';e.difficulty=1;e.tags=[];delete e.ballNumbers;delete e.training;delete e.technique;delete e.features;delete e.shots;for(const f of e.frames)delete f.curves;e.description='';e.goal='';e.approved=false;exercise=e;show();message('Черновик: измените сценарий и сохраните.')});
$('addFrame').onclick=()=>safe(()=>{const e=fromJSON(),f=structuredClone(e.frames.at(-1));f.t+=1;f.label='Новый кадр';delete f.curves;e.frames.push(f);exercise=validate(e);syncEditor(e.frames.length-1);time=f.t;draw()});$('delFrame').onclick=()=>safe(()=>{const e=fromJSON(),i=Number($('frame').value);if(i===0||e.frames.length<=2)throw Error('Нельзя удалить первый кадр или оставить менее двух.');e.frames.splice(i,1);exercise=validate(e);syncEditor(i-1);time=e.frames[i-1].t;draw()});
$('load').onclick=()=>$('file').click();$('file').onchange=async e=>{try{const f=e.target.files[0];if(!f)return;exercise=validate(JSON.parse(await f.text()));exercise.approved=false;show();message('Импортировано. Проверьте и сохраните.')}catch(err){message(err.message)}finally{e.target.value=''}};$('export').onclick=()=>safe(()=>{const e=fromJSON();const url=URL.createObjectURL(new Blob([JSON.stringify(e,null,2)],{type:'application/json'}));const a=document.createElement('a');a.href=url;a.download='exercise-'+e.id+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)});
svg.addEventListener('pointerdown',e=>{if(!edit||coachArrows||shelfSelected)return;const handle=e.target.closest('[data-handle]'),shape=e.target.closest('[data-shape]'),k=e.target.closest('[data-ball]')?.dataset.ball;safe(()=>{exercise=fromJSON();stop();const p=svgPoint(e,svg),zi=zonesOf(exercise).findIndex(z=>p.x>=z.x&&p.x<=z.x+z.w&&p.y>=z.y&&p.y<=z.y+z.h);if(handle||(!k&&(shape||zi>=0))){const kind=shape?.dataset.shape??'zone',i=shape?Number(shape.dataset.index):zi,j=handle?Number(handle.dataset.handle):(kind==='zone'?4:-1);selectedShape={kind,i};shapeDrag={kind,i,j,id:e.pointerId,p:[p.x,p.y],original:structuredClone(kind==='zone'?zonesOf(exercise)[i]:coachGuideList(exercise)[i])};aimSource=null;}else if(k){drag={k,i:frameIndex(),id:e.pointerId,p:[p.x,p.y],moved:false};time=exercise.frames[drag.i].t;}else return;svg.setPointerCapture(e.pointerId);});});
svg.addEventListener('pointermove',e=>{if(!edit)return;const d=shapeDrag??drag;if(!d||d.id!==e.pointerId)return;const q=svgPoint(e,svg),p=clothPoint(q);if(Math.hypot(q.x-d.p[0],q.y-d.p[1])<2&&!d.moved)return;d.moved=true;aimSource=null;if(shapeDrag){if(d.kind==='arrow'){const g=coachGuideList(exercise);if(d.j===-1){const pts=d.original.points,xs=pts.map(p=>p[0]),ys=pts.map(p=>p[1]),dx=bound(q.x-d.p[0],52-Math.min(...xs),736-Math.max(...xs)),dy=bound(q.y-d.p[1],53-Math.min(...ys),395-Math.max(...ys));g[d.i].points=pts.map(([x,y])=>[x+dx,y+dy]);}else g[d.i].points[d.j]=p;setGuideList(exercise,g);}else{const all=structuredClone(zonesOf(exercise)),z=d.original;let x1=z.x,y1=z.y,x2=z.x+z.w,y2=z.y+z.h;if(d.j===4){const dx=bound(q.x-d.p[0],52-x1,736-x2),dy=bound(q.y-d.p[1],53-y1,395-y2);x1+=dx;x2+=dx;y1+=dy;y2+=dy;}else{if(d.j===0||d.j===3)x1=bound(p[0],52,x2-5);else x2=bound(p[0],x1+5,736);if(d.j===0||d.j===1)y1=bound(p[1],53,y2-5);else y2=bound(p[1],y1+5,395);}all[d.i]={x:x1,y:y1,w:x2-x1,h:y2-y1,color:z.color};exercise.zones=all;}}else{const xy=clothPoint(q,ballRadius);if(visibleKeys(exercise.frames[d.i]).some(k=>k!==d.k&&Math.hypot(ballAt(exercise.frames[d.i],k)[0]-xy[0],ballAt(exercise.frames[d.i],k)[1]-xy[1])<2*ballRadius))return;updateBallFrame(exercise,d.i,d.k,xy);}exercise.approved=false;draw();});
function finishEdit(e){const d=shapeDrag??drag;if(!d||d.id!==e.pointerId)return;shapeDrag=null;drag=null;suppressTableClick=true;setTimeout(()=>{suppressTableClick=false;},0);if(!d.moved){if(d.k){$('coachBall').value=d.k;syncCoachNumber();if(aimSource&&d.k!==aimSource){setAim(aimSource,d.k);return;}if(d.k==='cue'){aimSource=aimSource===d.k?null:d.k;syncCoachShot();$('coachHint').textContent=aimSource?'Выберите прицельный шар.':'Биток можно перетащить.';}}else if(d.kind==='zone')$('coachZoneColor').value=zonesOf(exercise)[d.i].color;draw();return;}syncEditor(d.i!==undefined&&d.kind===undefined?d.i:frameIndex());draw();$('coachHint').textContent='Изменено. Проверьте схему и нажмите ОК.';}
svg.addEventListener('pointerup',finishEdit);svg.addEventListener('pointercancel',finishEdit);
async function routeSearch(hash,result){
 const {route,kind,id}=result;
 if(kind==='exercise'&&route==='exercises'){
  const e=library.find(e=>String(e.id)===id);
  if(e){if(discipline!=='russian')switchDiscipline('russian');openExercise(e);}
  else routeSite('#exercises');
  return;
 }
 if(route==='lab'&&['control','ready','entry'].includes(kind)){
  if(page!=='lab'){openSimulatorCategory('russian');history.replaceState(history.state,'',location.pathname+location.search+hash);}
  if(kind==='entry'&&id.startsWith('instruction-'))await openLabManual(id.slice('instruction-'.length));
  else lab.showSiteSearchTarget(kind,id);
  return;
 }
 if(route==='video-exercises')await openVideoExercises();
 else if(route==='history'){
  await openHistory();
  if(location.hash!==hash)return;
  if($('historySearch').value){$('historySearch').value='';$('historySearch').oninput?.();}
  const card=id==='latest'?$('historyEntries').firstElementChild:$('release-'+id);
  if(card){card.open=true;spotlight(card.querySelector('summary'));}
  return;
 }
 else if(route==='engine')await openEngine();
 else if(route==='pool'){
  if(page!=='pool-sim'){openSimulatorCategory('pool');history.replaceState(history.state,'',location.pathname+location.search+hash);}
 }else routeSite('#'+route);
 if(location.hash!==hash)return;
 staticSearchEntries(document,'index.html',true);
 requestAnimationFrame(()=>spotlight($(kind==='video'?'video-exercise-'+id:id)));
}
async function openMatchPosition(hash,id){
 openSimulatorCategory('russian');
 history.replaceState(history.state,'',location.pathname+location.search+hash);
 try{
  const response=await fetch('./match-reviews-local.json',{cache:'no-cache'});
  if(!response.ok)throw new Error('No local layout');
  const data=await response.json();
  if(location.hash!==hash)return;
  const [position]=normalizeVideoExercises([data?.positions?.[id]]);
  if(!position||position.id!==id||!lab.loadVideoExercise(position))throw new Error('No validated layout');
  history.replaceState(history.state,'',location.pathname+location.search+'#lab');
  saveExerciseOrigin({kind:'match-reviews',exId:id});
  void lab.openImmersive();
 }catch(_){
  if(location.hash!==hash)return;
  const status=document.createElement('p'),back=document.createElement('a');
  status.setAttribute('role','status');status.textContent='Расстановка этого эпизода недоступна на этом устройстве. ';
  back.textContent='Вернуться к матчу';back.href='./match-reviews.html#corona-2020/'+id;
  status.append(back);$('labPanel').prepend(status);
 }
}
function routeSite(hash){
 const match=/^#match-shot\/([a-z0-9-]{1,80})$/i.exec(hash);
 if(match){void openMatchPosition(hash,match[1]);return;}
 const result=readDeepLink(hash);
 if(result){void routeSearch(hash,result);return;}
 if(hash==='#simulator'){openSimulatorLanding();}
 else if(hash==='#favorites'){if(page!=='lab')openSimulatorCategory('russian');void lab.openFavoriteShots();}
 else if(hash==='#coach-feedback'){if(page!=='lab')openSimulatorCategory('russian');lab.openCoachArchive();}
 else if(hash==='#pool')openSimulatorCategory('pool');
 else if(hash==='#lab')openSimulatorCategory('russian');
 else if(hash==='#exercises'){if(discipline!=='russian')switchDiscipline('russian');setPage('library');window.scrollTo(0,0);}
 else if(hash==='#engine')void openEngine();
 else if(hash==='#settings')openSiteSettings();
 else if(hash==='#manual'){if(discipline!=='russian')switchDiscipline('russian');setPage('manual');window.scrollTo(0,0);}
 else if(hash==='#theory'){setPage('theory');window.scrollTo(0,0);}
 else if(hash==='#editor'){if(discipline!=='russian')switchDiscipline('russian');setPage('editor');window.scrollTo(0,0);}
 else if(hash==='#rules'){setPage('rules');window.scrollTo(0,0);}
 else if(hash==='#video-exercises')void openVideoExercises();
 else if(isMastersHash(hash))void openMasters();
 else if(hash==='#engine-realism')void openEngineRealism();
 else if(hash==='#calibration-guide')void openCalibrationGuide();
 else if(['#equipment-report','#engineEquipmentReport'].includes(hash))void openEquipmentReport();
}
exercise=structuredClone(exercise);show();poolView=mountPool();switchDiscipline('russian');setPage('lab');lab.free();
const academyQuery=new URLSearchParams(location.search);
const academyAutoPlay=academyQuery.get('play')==='1',academyShot=academyQuery.get('academyShot');
if(lab.loadAcademy(academyShot,academyAutoPlay)){
 const from=takePendingOrigin(academyShot)??{kind:'academy',hash:'#lesson',scroll:0};
 academyQuery.delete('academyShot');academyQuery.delete('play');const query=academyQuery.toString();
 history.replaceState(history.state,'',location.pathname+(query?'?'+query:'')+'#lab');
 if(!academyAutoPlay){saveExerciseOrigin(from);void lab.openImmersive();}else saveExerciseOrigin(null);
}else{
 if(!location.hash||location.hash==='#lab'||readDeepLink(location.hash)?.route==='lab'){
  lab.resumeReload();
  if(document.body.classList.contains('labImmersive'))try{exerciseOrigin=JSON.parse(sessionStorage.getItem(EXERCISE_ORIGIN));}catch(_){}
 }
 if(!location.hash&&!document.body.classList.contains('labImmersive'))openSimulatorLanding(true);
 else if(location.hash!=='#lab')routeSite(location.hash);
}
mountMobileEntry();
const fullSimulator=$('labFullscreen'),existingFull=fullSimulator.onclick;
fullSimulator.onclick=e=>{
 if(page==='simulator-home'){
  returnToSimulatorLanding=window.scrollY;openSimulatorCategory('russian');
 }
 return existingFull?.call(fullSimulator,e);
};
const shortSimulator=showroom.querySelector('.onbillWindowedEntry');
if(shortSimulator)shortSimulator.hidden=true;
const ballNumbers=mountBallNumbers({matches:e=>lab.isBallNumberKey(e),isActive:()=>['lab','pool-sim'].includes(page)});
const numberedCoach=$('labCoachFeedback'),numberedPane=$('labPanel');
if(numberedCoach&&numberedPane){
 const syncCoachNumbers=()=>ballNumbers.syncCoachNumbers(!numberedCoach.hidden&&!numberedPane.hidden&&
  numberedCoach.hasAttribute('data-next-ball-numbers')&&!numberedPane.hasAttribute('data-replay-lenses'));
 const updates=new MutationObserver(syncCoachNumbers);
 updates.observe(numberedCoach,{attributes:true,attributeFilter:['hidden','data-next-ball-numbers']});
 updates.observe(numberedPane,{attributes:true,attributeFilter:['hidden','data-replay-lenses']});
}
const photoImport=mountTablePhotoImport({onNotice(text){
 $('labStatus').textContent=text;
},onOpen(candidate){
 const [position]=normalizeVideoExercises([candidate]);if(!position)return false;
 openSimulatorCategory('russian');
 if(!lab.loadVideoExercise(position))return false;
 void lab.openImmersive();
 return true;
}});
const russianPhoto=$('onbTablePhoto');
if(russianPhoto)$('labIntroRussianActions').append(russianPhoto);
const poolPhotoTrigger=$('onbPoolPhotoOpen');
if(poolPhotoTrigger){
 poolPhotoTrigger.disabled=true;
 void import('./pool-photo-import.js?v=1').then(({mountPoolPhotoImport})=>{
  mountPoolPhotoImport({trigger:poolPhotoTrigger,onOpen:layout=>{
   if(typeof poolView?.loadPhotoLayout!=='function')return false;
   if(page!=='pool-sim')openSimulatorCategory('pool');
   return poolView.loadPhotoLayout(layout);
  }});
  poolPhotoTrigger.disabled=poolPhotoTrigger.dataset.poolPhotoMounted!=='true';
 }).catch(()=>{
  $('onbPoolPhotoHint').textContent='Ручная загрузка снимка пока недоступна.';
 });
}
document.addEventListener('onbill:table-photo-history',()=>{if(page==='lab')photoImport?.openHistory?.();});
document.documentElement.dataset.onbillAppReady='true';
try{sessionStorage.removeItem('onbill-load-retry-v1');}catch(_){}
window.addEventListener('hashchange',()=>{if(location.hash!=='#lab')saveExerciseOrigin(null);routeSite(location.hash||'#lab');});if(!window.__onbillOfflineRenderer&&'serviceWorker'in navigator)navigator.serviceWorker.register('./sw.js').catch(console.warn);
