const STORAGE='onbill-hotkeys-v1';
const TABLE_HOTKEY_SCHEMA='_tableHotkeyV2';
const AIM_HOTKEY_SCHEMA='_aimCorrectionV1';
const SHOT_HOTKEY_SCHEMA='_shotHotkeyV1';
const latin='QWERTYUIOPASDFGHJKLZXCVBNM';
const cyrillic='ЙЦУКЕНГШЩЗФЫВАПРОЛДЯЧСМИТ';
const structuralHints=Object.freeze({
 labCueBallMove:'Ctrl + ↑ ↓ ← →',
 labAimArrows:'← →',
 labForceArrows:'↑ ↓',
 labFineAimArrows:'Shift + ← →',
});
const commands=Object.freeze({
 labStrike:{key:'Space',title:'Удар'},
 labStrikeAlt:{key:'',title:'Удар (дополнительная клавиша)'},
 labAimCorrection:{key:'Enter',title:'Подобрать лузу или довести резку чужого'},
 labRepeatShot:{key:'KeyE',title:'Повторить последний удар'},
 labReset:{key:'KeyQ',title:'Вернуть позицию'},
 labReplay:{key:'KeyR',title:'Замедленный повтор'},
 labRemove:{key:'KeyB',title:'Убрать шар'},
 labTableMode:{key:'KeyG',title:'Режим «Стол»',targets:['labQuietToggle','labQuietToggleMobile']},
 labFullscreen:{key:'KeyF',title:'Полноэкранный режим',targets:['labFullscreen','labExitFullscreen','labFocusExit']},
 labAddBall:{key:'KeyN',title:'Добавить следующий шар в случайную свободную точку'},
 // Keep the stored command ID so existing custom bindings stay assigned.
 labLegacyAddBall:{key:'KeyH',title:'Убрать один шар (тренировка)'},
 labCueAimLock:{key:'KeyZ',title:'Удерживать привязку прицела'},
 labTargetAimLock:{key:'KeyX',title:'Перемещать прицельный шар с сохранением резки'},
 labShowBallNumbers:{key:'KeyY',title:'Показать номера шаров (удерживать)'},
 labLiftCue:{key:'MetaLeft',title:'Поднять кий со стола'},
 labShotBack:{key:'BracketLeft',title:'Предыдущий удар'},
 labShotForward:{key:'BracketRight',title:'Следующий удар'},
 labGuideModeCycle:{key:'KeyL',title:'Режим стрелок: выключены, короткие, полные'},
});
export const defaultHotkeys=Object.freeze({
 ...Object.fromEntries(Object.entries(commands).map(([id,{key}])=>[id,key])),
 labContactGuides:'',
});
const namedKeys=Object.freeze({
 Space:{label:'Пробел',aria:'Space',symbol:'␣'},
 Enter:{label:'Enter',aria:'Enter',symbol:'↵'},
 MetaLeft:{label:'Левый Command (⌘)',aria:'Meta',symbol:'⌘'},
 BracketLeft:{label:'[',aria:'[',symbol:'['},
 BracketRight:{label:']',aria:']',symbol:']'},
});
export const allowedCode=code=>typeof code==='string'&&(/^(Key[A-Z]|Digit[0-9])$/.test(code)||Object.hasOwn(namedKeys,code));
const pocketDigits=/^Digit[1-5]$/;
export const allowedAssignment=(id,code)=>allowedCode(code)&&!pocketDigits.test(code)&&(code!=='MetaLeft'||id==='labLiftCue');
export function keyCodeFor(e,action=''){
 // Physical left Command has precisely one use. Never let a generic key
 // handler match Meta, including synthetic events without a physical code.
 if(e.code==='MetaLeft')return action==='labLiftCue'?'MetaLeft':'';
 if(allowedCode(e.code))return e.code;
 if(e.code==='NumpadEnter'||e.key==='Enter')return 'Enter';
 if(/^Numpad[0-9]$/.test(e.code??'')&&/^[0-9]$/.test(e.key??''))return 'Digit'+e.key;
 const key=String(e.key??'').toUpperCase();
 if(key===' '||key==='SPACEBAR'||key==='SPACE')return 'Space';
 if(key==='['||key==='{'||key==='Х')return 'BracketLeft';
 if(key===']'||key==='}'||key==='Ъ')return 'BracketRight';
 if(/^[0-9]$/.test(key))return 'Digit'+key;
 if(/^[A-Z]$/.test(key))return 'Key'+key;
 const index=key.length===1?cyrillic.indexOf(key):-1;
 return index<0?'':'Key'+latin[index];
}
const tipArrows=Object.freeze({KeyA:'ArrowLeft',KeyD:'ArrowRight',KeyW:'ArrowUp',KeyS:'ArrowDown'});
// An assigned simulator action always owns its key. WASD are structural
// fallbacks and cannot silently take over a user's existing assignment.
export function cueTipLetterArrow(e,assigned=''){
 if(assigned||e.isComposing||e.altKey||e.ctrlKey||e.metaKey)return null;
 return tipArrows[keyCodeFor(e)]??null;
}
const keySymbol=code=>Object.hasOwn(namedKeys,code)?namedKeys[code].symbol:code.startsWith('Digit')?code.slice(5):/^Key[A-Z]$/.test(code)?code.slice(3):'';
const ariaHotkey=code=>Object.hasOwn(namedKeys,code)?namedKeys[code].aria:keySymbol(code);
export function formatHotkey(code){
 if(!allowedCode(code))return '';
 if(Object.hasOwn(namedKeys,code))return namedKeys[code].label;
 const key=keySymbol(code),other=code.startsWith('Key')?cyrillic[latin.indexOf(key)]:null;
 return other?key+' / '+other:key;
}
function migrateTableHotkey(raw){
 if(!raw||typeof raw!=='object'||raw[TABLE_HOTKEY_SCHEMA])return raw;
 const choices={...raw,[TABLE_HOTKEY_SCHEMA]:true};
 // The v1 settings saved every assignment, including the former G default.
 // Any custom assignment other than that indistinguishable old default stays.
 if(!Object.hasOwn(raw,'labTableMode')&&choices.labContactGuides==='KeyG')choices.labContactGuides='';
 return choices;
}
function migrateShotHotkeys(raw){
 if(!raw||typeof raw!=='object'||raw[SHOT_HOTKEY_SCHEMA])return raw;
 const choices={...raw,[SHOT_HOTKEY_SCHEMA]:true};
 const free=(code,omit)=>!Object.entries(choices).some(([id,value])=>!omit.includes(id)&&value===code);
 // Old complete snapshots stored default assignments along with explicit
 // edits. Only the exact old S/R pair is treated as the old default pair.
 if(raw.labReplay==='KeyS'&&raw.labRepeatShot==='KeyR'&&
    free('KeyE',['labReplay','labRepeatShot'])&&free('KeyR',['labReplay','labRepeatShot'])){
  choices.labReplay='KeyR';choices.labRepeatShot='KeyE';
 }
 if(raw.labReset==='KeyP'&&free('KeyQ',['labReset']))choices.labReset='KeyQ';
 return choices;
}
function migrateAimHotkey(raw){
 if(!raw||typeof raw!=='object'||raw[AIM_HOTKEY_SCHEMA])return raw;
 return {...raw,[AIM_HOTKEY_SCHEMA]:true,...(raw.labStrikeAlt==='Enter'?{labStrikeAlt:''}:{})};
}
const migrateHotkeys=raw=>migrateAimHotkey(migrateShotHotkeys(migrateTableHotkey(raw)));
export function loadHotkeyChoices(raw,ids){
 const result={},used=new Set(),options=migrateHotkeys(raw)??{};
 const configured=id=>Object.hasOwn(options,id);
 const newDefault=id=>['labStrikeAlt','labAimCorrection','labRepeatShot','labReplay','labReset','labGuideModeCycle','labTableMode','labTargetAimLock','labShowBallNumbers'].includes(id)&&!configured(id);
 for(const id of [...ids.filter(id=>!newDefault(id)),...ids.filter(newDefault)]){
  const value=configured(id)&&!pocketDigits.test(options[id])?options[id]:(defaultHotkeys[id]??'');
  const code=allowedAssignment(id,value)&&!used.has(value)?value:'';
  result[id]=code;if(code)used.add(code);
 }
 return result;
}

export function mountUserHotkeys(root,{onAction}){
 const get=id=>root.querySelector('#'+id);
 const host=get('labCustomKeys'),list=get('labCustomKeysList'),status=get('labCustomKeysStatus'),guideMenu=get('labHotkeyGuideCustom');
 function name(input){
  const label=input.closest('label')??input.labels?.[0];
  if(!label)return input.getAttribute('aria-label')||input.id;
  const copy=label.cloneNode(true);copy.querySelectorAll('input,select,small').forEach(x=>x.remove());
  return copy.textContent.replace(/\s*·\s*G\s*$/,'').trim();
 }
 const switches=[...root.querySelectorAll('input[type=checkbox][id]:not([data-sidebar-check])')].map(target=>({id:target.id,target,title:name(target),type:'toggle'}));
 const lamp=get('labLampToggle');
 if(lamp)switches.push({id:lamp.id,target:lamp,title:'Освещение стола',type:'toggle'});
 for(const id of ['labContactGuides','labSpeedMode','labReplayZoom']){
  const index=switches.findIndex(v=>v.id===id);
  if(index>0)switches.unshift(switches.splice(index,1)[0]);
 }
 const core=Object.entries(commands).map(([id,entry])=>({id,...entry,type:'command'}));
 const ordered=[...core,...switches];
 const ids=ordered.map(({id})=>id);
 let raw;try{raw=JSON.parse(localStorage.getItem(STORAGE));}catch(_){}
 const migrated=migrateHotkeys(raw);
 if(migrated!==raw)try{localStorage.setItem(STORAGE,JSON.stringify(migrated));}catch(_){}
 let codes=loadHotkeyChoices(migrated,ids),byKey=new Map();
 const shortcuts=['', 'Space','Enter','BracketLeft','BracketRight',...[...latin].sort().map(x=>'Key'+x),...[...'0123456789'].map(x=>'Digit'+x)];
 const warning=value=>{status.textContent=value;};
 const save=()=>{try{localStorage.setItem(STORAGE,JSON.stringify({...codes,[TABLE_HOTKEY_SCHEMA]:true,[SHOT_HOTKEY_SCHEMA]:true,[AIM_HOTKEY_SCHEMA]:true}));}catch(_){}};
 const getHint=id=>Object.hasOwn(structuralHints,id)?structuralHints[id]:Object.hasOwn(codes,id)?formatHotkey(codes[id]):undefined;
 const buttonBindings={
  labStrike:['labStrike'],
  labReplay:['labQuietReplay','labReplay','labMissReplay','labLiveReplay'],
  labReset:['labReset'],labRemove:['labRemove'],labShotBack:['labShotBack','labQuietBack'],labShotForward:['labShotForward','labQuietForward'],
  labLiftCue:['labLiftCue'],labGuideModeCycle:['labQuietGuides','labGuideMode','labGuideAppearanceMode'],
  labFullscreen:commands.labFullscreen.targets,labTableMode:commands.labTableMode.targets,
 };
 const setShortcuts=(el,code,extra='')=>{
  el.dataset.customShortcut=formatHotkey(code);
  const aria=[ariaHotkey(code),extra].filter(Boolean).join(' ');
  if(aria)el.setAttribute('aria-keyshortcuts',aria);
  else el.removeAttribute('aria-keyshortcuts');
 };
 function updateHintText(el,id,label){
  el.textContent=label||'—';
  if(el.tagName==='BUTTON'){
   el.disabled=!codes[id];
   el.title=label?'Выполнить: '+label:'Горячая клавиша не назначена';
   el.setAttribute('aria-label',el.title);
  }
  el.dataset.customShortcut=label;
 }
 function apply(emit=false){
  byKey=new Map(ordered.filter(({id})=>codes[id]).map(entry=>[codes[entry.id],entry]));
  for(const {id,target} of switches){
   const code=codes[id],label=formatHotkey(code);
   const group=[target,...root.querySelectorAll('[data-sidebar-check="'+id+'"]'),...(id==='labContactGuides'?[get('labQuickGuides')]:[])];
   for(const el of group.filter(Boolean)){
    setShortcuts(el,code);
    if(el.id==='labQuickGuides'){el.title=(target.checked?'Скрыть':'Показать')+' направляющие после контактов · '+(label||'Нет отдельной горячей клавиши');}
    if(el.tagName==='INPUT'){
     const base=(el.dataset.shortcutHelp??el.getAttribute('title')??el.closest('label')?.title??name(el)).replace(/\s*·\s*(?:Нет отдельной горячей клавиши|[A-Z]?(?:\s*\/\s*[А-ЯЁ])?|[0-9])$/,'');
     el.dataset.shortcutHelp=base;el.title=base+' · '+(label||'Нет отдельной горячей клавиши');
     if(el.closest('label'))el.closest('label').title=el.title;
    }
   }
  }
  for(const [id,targets] of Object.entries(buttonBindings))for(const target of targets){
   const el=get(target);if(!el)continue;
   const code=codes[id],label=formatHotkey(code);
   const escape=target==='labExitFullscreen'||target==='labFocusExit';
   setShortcuts(el,code,escape?'Escape':'');
   // The strike caption is synchronized by the lab when touch/desktop changes.
   if(id==='labStrike')continue;
   const title=el.dataset.shortcutHelp??(el.title||commands[id].title).split(' · ')[0];
   el.dataset.shortcutHelp=title;
   el.title=title+' · '+([label,escape?'Esc':''].filter(Boolean).join(' / ')||'Нет отдельной горячей клавиши');
  }
  const g=codes.labContactGuides,cycle=codes.labGuideModeCycle,display=formatHotkey(cycle)+(cycle==='KeyL'&&!byKey.has('KeyK')?' / Л':''),guideButton=get('labQuickGuides'),guideHint=get('labGuideShortcutHint');
  if(guideMenu)updateHintText(guideMenu,'labGuideModeCycle',display);
  if(guideButton)guideButton.textContent=g?keySymbol(g):'↔';
  if(guideHint)guideHint.textContent=display?display+' стрелки':'стрелки в настройках';
  for(const el of root.querySelectorAll('[data-command-key]')){
   const id=el.dataset.commandKey,label=getHint(id);
   if(label!==undefined)updateHintText(el,id,label);
  }
  if(emit)root.dispatchEvent(new CustomEvent('onbill:hotkeys-changed',{bubbles:true}));
 }
 function show(){
  list.replaceChildren(...ordered.map(({id,title})=>{
   const label=document.createElement('label'),span=document.createElement('span'),select=document.createElement('select');
   span.textContent=title;select.setAttribute('aria-label','Клавиша: '+title);
   select.dataset.customKeyFor=id;
   const choices=id==='labLiftCue'?[shortcuts[0],'MetaLeft',...shortcuts.slice(1)]:shortcuts;
   for(const k of choices)select.add(new Option(formatHotkey(k)||'Не назначена',k));
   select.value=codes[id];
   select.addEventListener('change',()=>{
    const next=select.value;
    if(pocketDigits.test(next)){select.value=codes[id];warning('Клавиша '+formatHotkey(next)+' уже назначена для вариантов в выбранную лузу.');return;}
    const other=next&&byKey.get(next);
    if(other&&other.id!==id){select.value=codes[id];warning('Клавиша '+formatHotkey(next)+' уже назначена: «'+other.title+'».');return;}
    if(next===codes[id])return;
    if(next&&!allowedAssignment(id,next)){select.value=codes[id];return;}
    codes[id]=next;save();apply(true);warning(next?'Назначено: '+formatHotkey(next)+' · '+title+'.':'Назначение снято: '+title+'.');
   });
   label.append(span,select);return label;
  }));
 }
 get('labResetCustomKeys').addEventListener('click',()=>{codes=loadHotkeyChoices(null,ids);save();apply(true);show();warning('Восстановлены исходные клавиши.');});
 guideMenu?.addEventListener('click',()=>get('labGuideMode')?.click());
 show();apply();
 host.open=false;
 return {
  handle(e){
   if(e.defaultPrevented||e.repeat||e.isComposing||e.shiftKey||e.ctrlKey||e.altKey||e.metaKey||document.querySelector('dialog[open]'))return false;
   if(e.target?.closest?.('button,input,select,textarea,[contenteditable]:not([contenteditable=false])')&&e.target.closest?.('#labHotkeys,#labExtras'))return false;
   const entry=byKey.get(keyCodeFor(e));
   if(!entry||entry.type==='command')return false;
   const source=entry.target;
   if(source.disabled||!source.closest('#labPanel')||source.hidden)return false;
   source.click();onAction(entry.title,source.type==='checkbox'?source.checked:source.getAttribute('aria-pressed')==='true');
   return true;
  },
  hint:getHint,
  owner:e=>byKey.get(keyCodeFor(e))?.id??'',
  code:id=>codes[id]??'',
  matches:(id,e)=>!!codes[id]&&codes[id]===keyCodeFor(e,id),
 };
}
