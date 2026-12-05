export function resolveTheme(saved,systemDark){return saved==='light'||saved==='dark'?saved:systemDark?'dark':'light';}
export function resolveLamp(saved,theme){return saved==='on'||saved==='off'?saved:theme==='dark'?'on':'off';}
export function resolveLampStyle(saved){return ['three','four','perimeter'].includes(saved)?saved:'perimeter';}
export function resolveLampTint(saved){return saved==='warm'?'warm':'white';}

export function resolveThemePalette(saved){return ['blue','green','violet','gray'].includes(saved)?saved:'blue';}

let mounted=false;
export function mountTheme(){
 if(mounted)return;mounted=true;
 const root=document.documentElement,media=matchMedia('(prefers-color-scheme: dark)');
 const read=k=>{try{return localStorage.getItem(k);}catch(_){return null;}};
 const write=(k,v)=>{try{localStorage.setItem(k,v);}catch(_){}};
 const themeKey='pantheon-theme-v1',lampKey='pantheon-lamp-v1',styleKey='onbill-lamp-style-v1',tintKey='onbill-lamp-tint-v1';
 const paletteKey='onbill-interface-palette-v1',triggerSelector='.labThemePickerTrigger:not([data-table-appearance]),.onbHeaderThemeTrigger';
 let activeTrigger=null,activePicker=null;
 let palette=resolveThemePalette(read(paletteKey));
 const themeButtons=[...document.querySelectorAll('[data-theme-toggle]')],lampButton=document.getElementById('labLampToggle');
 const stylePicker=document.getElementById('labLampStyle'),tintPicker=document.getElementById('labLampTint');
 let saved=read(themeKey),lamp=read(lampKey),lampStyle=resolveLampStyle(read(styleKey)),lampTint=resolveLampTint(read(tintKey));
 function apply(){
  const choice=saved==='light'||saved==='dark'?saved:'system',mode=resolveTheme(choice,media.matches),light=resolveLamp(lamp,mode);
  root.dataset.theme=mode;root.dataset.themePalette=palette;root.dataset.lamp=light;root.dataset.lampStyle=lampStyle;root.dataset.lampTint=lampTint;
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content',mode==='dark'?'#131a21':'#f4faff');
  for(const b of themeButtons){
   b.textContent=mode==='dark'?'☀':'☾';b.title=b.ariaLabel=mode==='dark'?'Светлая тема':'Тёмная тема';
   b.setAttribute('aria-pressed',String(mode==='dark'));
  }
  for(const b of document.querySelectorAll('[data-theme-choice]'))b.setAttribute('aria-pressed',String(b.dataset.themeChoice===choice));
  for(const b of document.querySelectorAll('[data-palette-choice]'))b.setAttribute('aria-pressed',String(b.dataset.paletteChoice===palette));
  if(lampButton){
   lampButton.textContent=light==='on'?'Освещение: вкл.':'Освещение: выкл.';
   lampButton.setAttribute('aria-pressed',String(light==='on'));
  }
  if(stylePicker)stylePicker.value=lampStyle;
  if(tintPicker)tintPicker.value=lampTint;
 }
 for(const b of themeButtons)b.addEventListener('click',()=>{
  saved=resolveTheme(saved,media.matches)==='dark'?'light':'dark';
  write(themeKey,saved);apply();
 });
 function closePicker(returnFocus=false){
  if(!activePicker)return;
  activePicker.hidden=true;activeTrigger?.setAttribute('aria-expanded','false');
  if(returnFocus)(document.getElementById(activeTrigger?.dataset.themeReturnFocus??'')??activeTrigger)?.focus({preventScroll:true});
  activeTrigger=null;activePicker=null;
 }
 document.addEventListener('click',e=>{
  const target=e.target;
  const trigger=target.closest?.(triggerSelector);
  if(trigger){
   if(activeTrigger===trigger&&activePicker&&!activePicker.hidden){closePicker(true);return;}
   closePicker();
   const picker=document.getElementById(trigger.getAttribute('aria-controls')||'labThemePicker');
   if(!picker)return;
   apply();
   activeTrigger=trigger;activePicker=picker;picker.hidden=false;
   trigger.setAttribute('aria-expanded','true');
   return;
  }
  if(target.closest?.('[data-theme-picker-close]')){closePicker(true);return;}
  const mode=target.closest?.('[data-theme-choice]');
  if(mode){saved=mode.dataset.themeChoice;write(themeKey,saved);apply();return;}
  const swatch=target.closest?.('[data-palette-choice]');
  if(swatch){palette=resolveThemePalette(swatch.dataset.paletteChoice);write(paletteKey,palette);apply();}
 });
 document.addEventListener('pointerdown',e=>{
  if(activePicker&&!activePicker.hidden&&!activePicker.contains(e.target)&&!e.target.closest?.(triggerSelector))closePicker();
 },true);
 document.addEventListener('keydown',e=>{
  if(!activePicker||activePicker.hidden||e.key!=='Escape')return;
  e.preventDefault();e.stopImmediatePropagation();closePicker(true);
 },true);
 lampButton?.addEventListener('click',()=>{
  lamp=resolveLamp(lamp,resolveTheme(saved,media.matches))==='on'?'off':'on';
  write(lampKey,lamp);apply();
 });
 stylePicker?.addEventListener('change',()=>{
  lampStyle=resolveLampStyle(stylePicker.value);write(styleKey,lampStyle);lamp='on';write(lampKey,lamp);apply();
 });
 tintPicker?.addEventListener('change',()=>{
  lampTint=resolveLampTint(tintPicker.value);write(tintKey,lampTint);lamp='on';write(lampKey,lamp);apply();
 });
 window.addEventListener('storage',e=>{
  if(e.key!==null&&![themeKey,paletteKey,lampKey,styleKey,tintKey].includes(e.key))return;
  saved=read(themeKey);palette=resolveThemePalette(read(paletteKey));lamp=read(lampKey);
  lampStyle=resolveLampStyle(read(styleKey));lampTint=resolveLampTint(read(tintKey));apply();
 });
 media.addEventListener?.('change',apply);
 apply();
}
