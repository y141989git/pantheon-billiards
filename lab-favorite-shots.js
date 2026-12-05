import {createFavoriteLibrary} from './favorite-library-db.js?v=286';
import {favoriteKindLabels} from './favorite-shot-kind.js?v=211';
import {MAX_POWER} from './physics-russian.js?v=155';
import {readWorkspace,validPosition} from './workspace-state.js?v=155';

export const FAVORITE_SHOTS_KEY='onbill-favorite-shots-v1';
export const FAVORITE_SHOTS_LIMIT=100;
const snapshots=new WeakMap();
const stable=value=>value!==null&&typeof value==='object'
 ?Array.isArray(value)?value.map(stable):Object.fromEntries(Object.keys(value).sort().map(key=>[key,stable(value[key])]))
 :value;

export function favoriteSnapshot(entry,keys){
 const shot=entry?.before, execution=shot?.execution;
 if(!validPosition(shot,keys)||!Object.hasOwn(shot.layout,shot.striker)||shot.cancelled||!execution||
    ![execution.angle,execution.power,execution.vertical,execution.side].every(Number.isFinite)||
    execution.power<0||execution.power>MAX_POWER||(!execution.handThrow&&execution.power===0))return null;
 const h=execution.handThrow;
 if(h&&(![h.vx,h.vy,h.curve,h.spin].every(Number.isFinite)||
    Math.hypot(h.vx,h.vy)+Math.abs(h.spin)<=0))return null;
 return shot;
}

export function favoriteSignature(shot){
 const cueKey=JSON.stringify(shot.execution.tableCue??null);
 if(snapshots.get(shot)?.cueKey!==cueKey){
  const {angle,power,vertical,side,params,handThrow,recordedSpeed,matchBreak,trainingBreak}=shot.execution;
  snapshots.set(shot,{cueKey, signature:JSON.stringify(stable({
   layout:shot.layout,mixedBalls:shot.mixedBalls,orientations:shot.orientations,striker:shot.striker,target:shot.target,
   nominal:[shot.heading,shot.power,shot.vertical,shot.side],equipment:shot.ballSet,params:shot.params,
   actual:{angle,power,vertical,side,params,handThrow,recordedSpeed,matchBreak,trainingBreak}
  }))});
 }
 return snapshots.get(shot).signature+'|'+cueKey;
}

export function normalizeFavoriteEntries(value,keys){
 const ids=new Set();
 return (Array.isArray(value)?value:[]).flatMap((record,i)=>{
  const shot=favoriteSnapshot({before:record?.shot??record?.before??record},keys);
  if(!shot)return [];
  const savedAt=Number.isFinite(record.savedAt)?record.savedAt:0;
  let id=typeof record.id==='string'&&record.id?record.id:'legacy-'+savedAt+'-'+i;
  if(ids.has(id))id='legacy-'+savedAt+'-'+i;
  ids.add(id);
  const thumb=typeof record.thumbnail==='string'&&record.thumbnail.length<200000&&record.thumbnail.startsWith('<svg')?record.thumbnail:null;
  return [{id,savedAt,shot,...(thumb?{thumbnail:thumb}:{})}];
 }).slice(0,FAVORITE_SHOTS_LIMIT);
}
export function mountLabFavoriteShots(anchor,{parent,keys,storage,replay,play,preview,inspectOutcome,cancelInspection,notify,allowedSave,allowedOpen}){
 const wrap=document.createElement('span');
 wrap.id='labFavoriteShotControls';wrap.className='labFavoriteShotControls';
 wrap.innerHTML='<button id="labSaveFavoriteShot" type="button">В избранное</button><button id="labOpenFavoriteShots" type="button" aria-label="Открыть избранные удары" title="Открыть избранные удары" aria-haspopup="dialog" aria-controls="labFavoriteShotsDialog">★</button>';
 anchor.after(wrap);
 const save=wrap.firstElementChild,star=wrap.lastElementChild;
 const dialog=document.createElement('dialog');
 dialog.id='labFavoriteShotsDialog';dialog.className='labFavoriteShotsDialog';
 dialog.setAttribute('aria-labelledby','labFavoriteShotsTitle');
 dialog.innerHTML='<div class="labFavoriteShotsHead"><h2 id="labFavoriteShotsTitle">Избранные шары</h2><button type="button" aria-label="Закрыть избранные удары" autofocus>×</button></div><p>Нажмите на карточку: откроется расстановка, через секунду начнётся удар. Slow Mo показывает повтор, не меняя текущую расстановку.</p><p data-favorite-feedback role="status" hidden></p><div data-favorite-list></div>';
 parent.append(dialog);
 const list=dialog.querySelector('[data-favorite-list]'), feedback=dialog.querySelector('[data-favorite-feedback]');
 const close=dialog.querySelector('[aria-label="Закрыть избранные удары"]');
 close.onclick=()=>dialog.close();
 dialog.addEventListener('keydown',e=>e.stopPropagation());
 dialog.addEventListener('keyup',e=>e.stopPropagation());
 dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close();});
 let last=null,saveBlocked=true,openBlocked=false,confirm=null;
 const library=createFavoriteLibrary(storage,FAVORITE_SHOTS_KEY);
 let entries=normalizeFavoriteEntries(readWorkspace(storage,FAVORITE_SHOTS_KEY),keys),revision=0;
 function addImage(entry){
  if(entry.thumbnail)return false;
  try{entry.thumbnail=new XMLSerializer().serializeToString(preview(entry.shot));return true;}catch{return false;}
 }
 const pending=library.read().then(({entries:stored,primary})=>{
  if(revision)return;
  entries=normalizeFavoriteEntries(stored.length||primary?stored:entries,keys);
  const changed=entries.map(addImage).some(Boolean);
  if(entries.length&&(!primary||changed))void library.save(entries);
  sync();
 });
 async function persist(next){
  const before=entries,version=++revision;entries=next;sync();
  const ok=await library.save(next);
  if(!ok&&revision===version){entries=before;sync();}
  return ok;
 }
 let generation=0;
 const titleFor=result=>result?.pots?.length>1
  ?[...new Set(result.pots.map(p=>favoriteKindLabels[p.kind]).filter(Boolean))].join(' + ')+' · забито: '+result.pots.length
  :favoriteKindLabels[result?.kind]??'Определяю тип…';
 const outcomeTitles=new Map();
 function storeOutcome(index,outcome){
  const next=entries.slice();next[index]={...next[index],shot:{...next[index].shot,favoriteResult:outcome}};
  void persist(next);
  const e=entries[index],pair=outcomeTitles.get(e.id);
  if(pair){pair.title.textContent=titleFor(outcome);pair.control.setAttribute('aria-label','Выполнить: '+pair.title.textContent);}
 }
 async function inspectLegacy(version){
  for(const entry of entries){
   if(version!==generation||!dialog.open)return;
   if(entry.shot.favoriteResult&&entry.shot.favoriteResult.kind!=='pending')continue;
   try{
    const outcome=await inspectOutcome(entry.shot);
    if(version!==generation||!dialog.open)return;
    const i=entries.findIndex(e=>e.id===entry.id);
    if(i>=0&&outcome)storeOutcome(i,outcome);
   }catch{
    if(version!==generation||!dialog.open)return;
    const pair=outcomeTitles.get(entry.id);
    if(pair){pair.title.textContent=favoriteKindLabels.unknown;pair.control.setAttribute('aria-label','Выполнить сохранённый удар');}
   }
  }
 }
 dialog.addEventListener('close',()=>{if(!dialog.open){generation++;cancelInspection();}});
 const button=(name,action)=>{
  const el=document.createElement('button');el.type='button';el.textContent=name;el.onclick=action;return el;
 };
 const getDuplicate=()=>last&&entries.some(e=>favoriteSignature(e.shot)===favoriteSignature(last));
 function sync(){
  const duplicate=getDuplicate();
  save.disabled=saveBlocked||!last||!!duplicate;
  save.textContent=duplicate?'В избранном':'В избранное';
  save.title=saveBlocked?'Дождитесь контакта наклейки с битком':duplicate?'Этот удар уже в избранном':
   last?'Сохранить последний выполненный удар':'Сначала выполните удар';
  star.disabled=openBlocked;
  star.dataset.count=String(entries.length);
 }
 function say(message){feedback.hidden=!message;feedback.textContent=message;}
 function render(focusId=null,focusOp=null){
  list.replaceChildren();outcomeTitles.clear();generation++;cancelInspection();
  if(!entries.length){
   const text=document.createElement('p');text.textContent='Пока ничего нет. Выполните удар и нажмите «В избранное».';
   list.append(text);if(focusId)close.focus();return;
  }
  for(const entry of entries){
   const {shot}=entry,card=document.createElement('article'),title=document.createElement('strong');
   const time=document.createElement('small'),info=document.createElement('small'),actions=document.createElement('div');
   card.className='labFavoriteShotCard';card.dataset.favoriteId=entry.id;
   const launch=button('',()=>{
    if(openBlocked||!allowedOpen())return;
    dialog.close();play(structuredClone(shot));
   });
   title.textContent=titleFor(shot.favoriteResult);
   launch.className='labFavoriteShotPlay';
   launch.setAttribute('aria-label','Выполнить: '+title.textContent);
   outcomeTitles.set(entry.id,{title,control:launch});
   const diagram=entry.thumbnail?document.createElement('img'):preview(shot);
   if(entry.thumbnail){diagram.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(entry.thumbnail);diagram.alt='';diagram.loading='lazy';}
   diagram.classList.add('labFavoriteShotPreview');diagram.setAttribute('aria-hidden','true');
   actions.className='labFavoriteShotActions';
   time.textContent=entry.savedAt?new Date(entry.savedAt).toLocaleString('ru-RU',{dateStyle:'short',timeStyle:'short'}):'Без даты';
   const hand=shot.execution.handThrow;
   info.textContent=hand?'Бросок рукой · '+Math.hypot(hand.vx,hand.vy).toLocaleString('ru-RU',{maximumFractionDigits:2})+' м/с':
    'Сила '+shot.execution.power.toLocaleString('ru-RU',{maximumFractionDigits:2})+
    ' · '+(shot.reality==='realistic'?'Реалистичный':'Идеальный');
   let focusButton;
   if(confirm===entry.id){
    focusButton=button('Да, удалить',async()=>{
     const next=entries.filter(item=>item.id!==entry.id);
     if(!await persist(next)){say('Не удалось удалить удар.');return;}
     entries=next;confirm=null;sync();say('Удар удалён из избранного.');render();
     list.querySelector('button')?.focus();if(!entries.length)close.focus();
    });
    actions.append(focusButton,button('Отмена',()=>{confirm=null;say('');render(entry.id,'remove');}));
    say('Удалить этот удар из избранного?');
   }else{
    const slow=button('▶ Slow Mo',()=>{
     if(openBlocked||!allowedOpen())return;
     dialog.close();replay(structuredClone(shot));
    });
    focusButton=button('Удалить',()=>{confirm=entry.id;render(entry.id,'confirm');});
    actions.append(slow,focusButton);
   }
   const details=document.createElement('div');details.className='labFavoriteShotDetails';
   details.append(title,time,info,actions);card.append(details,diagram,launch);list.append(card);
   if(entry.id===focusId&&(['remove','confirm'].includes(focusOp)))focusButton.focus();
  }
  const version=generation;queueMicrotask(()=>void inspectLegacy(version));
 }
 async function open(){
  await pending;
  if(openBlocked||!allowedOpen()||dialog.open)return false;
  confirm=null;say('');render();dialog.showModal();
  return true;
 }
 star.onclick=()=>void open();
 save.onclick=async()=>{
  await pending;
  if(!last||saveBlocked||!allowedSave()||getDuplicate())return;
  if(entries.length>=FAVORITE_SHOTS_LIMIT){notify('Избранное заполнено. Удалите один из ударов.');return;}
  const entry={id:globalThis.crypto?.randomUUID?.()??Date.now()+'-'+Math.random(),savedAt:Date.now(),shot:structuredClone(last)};
  addImage(entry);const next=[entry,...entries];
  if(!await persist(next)){notify('Не удалось сохранить удар в этом браузере.');return;}
  notify('Удар сохранён в избранном.');
 };
 sync();
 return {
  controls:wrap,open,
  recordOutcome(historyId,contact,outcome){
   if(!historyId)return;
   const index=entries.findIndex(entry=>entry.shot?.historyId===historyId);
   if(index<0)return;
   const entry=structuredClone(entries[index]);entry.shot.replayContact=structuredClone(contact);entry.shot.favoriteResult=outcome;
   const next=entries.slice();next[index]=entry;
   void persist(next);
  },
  cueLifted(historyId,at){
   if(!historyId||!Number.isFinite(at))return;
   const index=entries.findIndex(entry=>entry.shot?.historyId===historyId&&entry.shot?.execution?.tableCue);
   if(index<0)return;
   const entry=structuredClone(entries[index]);entry.shot.execution.tableCue.removedAt=at;
   const next=entries.slice();next[index]=entry;
   void persist(next);
  },
  update(entry,blockSave,blockOpen){
   last=favoriteSnapshot(entry,keys);saveBlocked=!!blockSave;openBlocked=!!blockOpen;sync();
  }
 };
}
