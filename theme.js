export function resolveTheme(saved,systemDark){return saved==='light'||saved==='dark'?saved:systemDark?'dark':'light';}
export function resolveLamp(saved,theme){return saved==='on'||saved==='off'?saved:theme==='dark'?'on':'off';}
export function resolveLampStyle(saved){return ['three','four','perimeter'].includes(saved)?saved:'perimeter';}
export function resolveLampTint(saved){return saved==='warm'?'warm':'white';}

export function mountTheme(){
 const root=document.documentElement,media=matchMedia('(prefers-color-scheme: dark)');
 const read=k=>{try{return localStorage.getItem(k);}catch(_){return null;}};
 const write=(k,v)=>{try{localStorage.setItem(k,v);}catch(_){}};
 const themeKey='pantheon-theme-v1',lampKey='pantheon-lamp-v1',styleKey='onbill-lamp-style-v1',tintKey='onbill-lamp-tint-v1';
 const themeButtons=[...document.querySelectorAll('[data-theme-toggle]')],lampButton=document.getElementById('labLampToggle');
 const stylePicker=document.getElementById('labLampStyle'),tintPicker=document.getElementById('labLampTint');
 let saved=read(themeKey),lamp=read(lampKey),lampStyle=resolveLampStyle(read(styleKey)),lampTint=resolveLampTint(read(tintKey));
 function apply(){
  const mode=resolveTheme(saved,media.matches),light=resolveLamp(lamp,mode);
  root.dataset.theme=mode;root.dataset.lamp=light;root.dataset.lampStyle=lampStyle;root.dataset.lampTint=lampTint;
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content',mode==='dark'?'#131a21':'#f4faff');
  for(const b of themeButtons){
   b.textContent=mode==='dark'?'☀':'☾';b.title=b.ariaLabel=mode==='dark'?'Светлая тема':'Тёмная тема';
   b.setAttribute('aria-pressed',String(mode==='dark'));
  }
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
 media.addEventListener?.('change',apply);
 apply();
}
