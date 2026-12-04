const STORAGE='onbill-hotkeys-v1';
const latin='QWERTYUIOPASDFGHJKLZXCVBNM';
const cyrillic='ЙЦУКЕНГШЩЗФЫВАПРОЛДЯЧСМИТ';
const reserved=new Set(['KeyB','KeyF','KeyH','KeyN','KeyP','KeyS','KeyZ','Digit1','Digit2','Digit3','Digit4','Digit5']);
export const defaultHotkeys=Object.freeze({labContactGuides:'KeyG'});
export const allowedCode=code=>/^(Key[A-Z]|Digit[06789])$/.test(code)&&!reserved.has(code);
export function keyCodeFor(e){
 if(/^(Key[A-Z]|Digit[0-9])$/.test(e.code??''))return e.code;
 if(/^Numpad[0-9]$/.test(e.code??'')&&/^[0-9]$/.test(e.key??''))return 'Digit'+e.key;
 const key=String(e.key??'').toUpperCase();
 if(/^[0-9]$/.test(key))return 'Digit'+key;
 if(/^[A-Z]$/.test(key))return 'Key'+key;
 const index=key.length===1?cyrillic.indexOf(key):-1;
 return index<0?'':'Key'+latin[index];
}
export function formatHotkey(code){
 if(!code)return '';
 if(code.startsWith('Digit'))return code.slice(5);
 const key=code.slice(3),other=cyrillic[latin.indexOf(key)];
 return other?key+' / '+other:key;
}
export function loadHotkeyChoices(raw,ids){
 const result={},used=new Set(),options=raw&&typeof raw==='object'?raw:{};
 for(const id of ids){
  const value=Object.hasOwn(options,id)?options[id]:(defaultHotkeys[id]??'');
  const code=typeof value==='string'&&allowedCode(value)&&!used.has(value)?value:'';
  result[id]=code;if(code)used.add(code);
 }
 return result;
}

export function mountUserHotkeys(root,straightButtons,{canLoadPreset,onAction}){
 const get=id=>root.querySelector('#'+id);
 const host=get('labCustomKeys'),list=get('labCustomKeysList'),status=get('labCustomKeysStatus'),guideMenu=get('labHotkeyGuideCustom');
 function name(input){
  const label=input.closest('label')??input.labels?.[0];
  if(!label)return input.getAttribute('aria-label')||input.id;
  const copy=label.cloneNode(true);copy.querySelectorAll('input,select,small').forEach(x=>x.remove());
  return copy.textContent.replace(/\s*·\s*G\s*$/,'').trim();
 }
 const switches=[...root.querySelectorAll('input[type=checkbox][id]:not([data-sidebar-check])')].map(target=>({target,title:name(target)}));
 const lamp=get('labLampToggle');
 if(lamp)switches.push({target:lamp,title:'Освещение стола'});
 for(const id of ['labContactGuides','labSpeedMode','labReplayZoom']){
  const index=switches.findIndex(v=>v.target.id===id);
  if(index>0)switches.unshift(switches.splice(index,1)[0]);
 }
 const ids=switches.map(s=>s.target.id);
 let raw;try{raw=JSON.parse(localStorage.getItem(STORAGE));}catch(_){}
 let codes=loadHotkeyChoices(raw,ids);
 const shortcuts=['',...[...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'].map(x=>'Key'+x),...[...'06789'].map(x=>'Digit'+x)].filter(k=>!k||allowedCode(k));
 const warning=value=>{status.textContent=value;};
 const save=()=>{try{localStorage.setItem(STORAGE,JSON.stringify(codes));}catch(_){}};
 const apply=()=>{
  for(const {target} of switches){
   const code=codes[target.id],text=formatHotkey(code);
   const group=[target,...root.querySelectorAll('[data-sidebar-check="'+target.id+'"]'),...(target.id==='labContactGuides'?[get('labQuickGuides')]:[])];
   for(const el of group.filter(Boolean)){
    el.dataset.customShortcut=text;
    if(code)el.setAttribute('aria-keyshortcuts',code.startsWith('Key')?code.slice(3):code.slice(5));
    else el.removeAttribute('aria-keyshortcuts');
    if(el.id==='labQuickGuides'){el.title=(target.checked?'Скрыть':'Показать')+' направляющие после контактов · '+(text||'Нет отдельной горячей клавиши');}
    if(el.tagName==='INPUT'){
     const base=(el.dataset.shortcutHelp??el.getAttribute('title')??el.closest('label')?.title??name(el)).replace(/\s*·\s*(?:Нет отдельной горячей клавиши|[A-Z]?(?:\s*\/\s*[А-ЯЁ])?|[0-9])$/,'');
     el.dataset.shortcutHelp=base;el.title=base+' · '+(text||'Нет отдельной горячей клавиши');
     if(el.closest('label'))el.closest('label').title=el.title;
    }
   }
  }
  const g=codes.labContactGuides,display=formatHotkey(g),guideButton=get('labQuickGuides'),guideHint=get('labGuideShortcutHint');
  if(guideMenu){guideMenu.textContent=display||'—';guideMenu.dataset.customShortcut=display;}
  if(guideButton)guideButton.textContent=g?(g.startsWith('Key')?g.slice(3):g.slice(5)):'↔';
  if(guideHint)guideHint.textContent=display?display+' стрелки':'стрелки в настройках';
  straightButtons.forEach((button,i)=>{button.dataset.customShortcut=String(i+1);button.setAttribute('aria-keyshortcuts',String(i+1));});
 };
 function show(){
  list.replaceChildren(...switches.map(({target,title})=>{
   const label=document.createElement('label'),span=document.createElement('span'),select=document.createElement('select');
   span.textContent=title;select.setAttribute('aria-label','Клавиша: '+title);
   select.dataset.customKeyFor=target.id;
   for(const k of shortcuts)select.add(new Option(formatHotkey(k)||'Не назначена',k));
   select.value=codes[target.id];
   select.addEventListener('change',()=>{
    const next=select.value;
    const other=next&&switches.find(s=>s.target!==target&&codes[s.target.id]===next);
    if(other){select.value=codes[target.id];warning('Клавиша '+formatHotkey(next)+' уже назначена: «'+other.title+'».');return;}
    codes[target.id]=next;save();apply();warning(next?'Назначено: '+formatHotkey(next)+' · '+title+'.':'Назначение снято: '+title+'.');
   });
   label.append(span,select);return label;
  }));
 }
 get('labResetCustomKeys').addEventListener('click',()=>{codes=loadHotkeyChoices(null,ids);save();apply();show();warning('Восстановлены исходные клавиши.');});
 guideMenu?.addEventListener('click',()=>get('labQuickGuides').click());
 const presetLegend=get('labPresetNumbers');
 straightButtons.forEach((button,i)=>{const li=document.createElement('li');li.textContent=(i+1)+' · '+[...button.childNodes].filter(n=>n.nodeType===3).map(n=>n.textContent).join(' ').trim()+' '+(button.querySelector('small')?.textContent??'');presetLegend.append(li);});
 show();apply();
 host.open=false;
 return {handle(e){
  if(e.defaultPrevented||e.repeat||e.isComposing||e.shiftKey||e.ctrlKey||e.altKey||e.metaKey||document.querySelector('dialog[open]'))return false;
  if(e.target.closest?.('button,input,select,textarea,[contenteditable]:not([contenteditable=false])')&&e.target.closest?.('#labHotkeys,#labExtras'))return false;
  const code=keyCodeFor(e);
  if(!code)return false;
  if(/^Digit[1-5]$/.test(code)){
   const button=straightButtons[Number(code.slice(5))-1];
   if(button&&canLoadPreset()){button.click();return true;}return false;
  }
  const action=switches.find(s=>codes[s.target.id]===code);
  if(!action||action.target.disabled)return false;
  const source=action.target;
  if(!source.closest('#labPanel')||source.hidden)return false;
  source.click();onAction(action.title,source.type==='checkbox'?source.checked:source.getAttribute('aria-pressed')==='true');
  return true;
 },hint(id){return formatHotkey(codes[id]);}};
}
