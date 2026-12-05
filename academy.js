import {mountPopupFloat} from './popup-float.js?v=291';
mountPopupFloat(document);
// Stills from the simulator with the actual cue pose and the clean cloth setting.
const academyStill=name=>'./assets/academy/klapstos-'+name+'.webp?v=255';
const exerciseStills=new Map([
 ['stop-soft',academyStill('table')],['stop-medium',academyStill('table')],
 ['stop-strong',academyStill('strong')],['stop-cut',academyStill('cut')]
]);
let zoomDialog,zoomTitle,zoomTable,zoomInvoker;
function openAcademyPreview(figure,button,title){
 if(!zoomDialog){
  zoomDialog=document.createElement('dialog');zoomDialog.id='academyPreviewDialog';
  zoomDialog.setAttribute('aria-labelledby','academyPreviewTitle');
  zoomDialog.innerHTML='<header><h2 id="academyPreviewTitle"></h2><button type="button" aria-label="Закрыть расстановку" autofocus>×</button></header><div data-academy-zoom-table></div><p>Положение шаров перед ударом.</p>';
  zoomTitle=zoomDialog.querySelector('h2');zoomTable=zoomDialog.querySelector('[data-academy-zoom-table]');
  zoomDialog.querySelector('button').onclick=()=>zoomDialog.close();
  zoomDialog.addEventListener('click',e=>{if(e.target===zoomDialog)zoomDialog.close();});
  zoomDialog.addEventListener('close',()=>{zoomInvoker?.focus({preventScroll:true});});
  document.body.append(zoomDialog);
 }
 const table=figure.querySelector('img').cloneNode(true);
 table.loading='eager';
 zoomTable.replaceChildren(table);
 zoomTitle.textContent=title+' · расстановка';
 zoomInvoker=button;zoomDialog.showModal();
}
for(const figure of document.querySelectorAll('#exercise-cards [data-preview]')){
 const card=figure.closest('[data-shot]'),still=exerciseStills.get(card?.dataset.shot);
 if(!still)continue;
 const old=figure.querySelector('.diagram'),title=card.querySelector('h3')?.textContent??'Упражнение';
 const button=document.createElement('button');button.type='button';button.className='academyPreviewZoom';
 button.setAttribute('aria-label','Увеличить расстановку: '+title);
 button.setAttribute('aria-haspopup','dialog');button.title='Увеличить расстановку';
 const image=document.createElement('img');image.src=still;image.alt='Стол, шары и кий перед ударом в симуляторе OnBill';
 image.width=1600;image.height=884;image.loading='lazy';image.decoding='async';
 button.append(image);
 button.onclick=()=>openAcademyPreview(figure,button,title);
 old.replaceWith(button);
 figure.querySelector('figcaption').textContent='Расстановка перед ударом · нажмите для увеличения';
}

const cards = document.querySelector('#exercise-cards');
const switcher = document.querySelector('.view-switch');
const viewKey = 'onbill-academy-view-v1';
if (cards && switcher) {
  function setView(view) {
    cards.dataset.view = view;
    for (const button of switcher.querySelectorAll('button[data-view]')) {
      button.setAttribute('aria-pressed', String(button.dataset.view === view));
    }
  }
  let saved = null;
  try { saved = localStorage.getItem(viewKey); } catch {}
  setView(saved === 'tiles' ? 'tiles' : 'list');
  switcher.hidden = false;
  switcher.addEventListener('click', event => {
    const button = event.target.closest('button[data-view]');
    if (!button) return;
    setView(button.dataset.view);
    try { localStorage.setItem(viewKey, button.dataset.view); } catch {}
  });
}

// Show the simulator scale and an orthographic view of the cue ball face.
// The dot follows the signed offset in millimetres divided by ball radius.
const ruNumber = text => Number(text.trim().replace('−', '-').replace(',', '.').replace(/\s*мм$/, ''));
const powerMax = 4.5;
const radiusMM = 33.5;
const svgNS = 'http://www.w3.org/2000/svg';
for (const card of cards?.querySelectorAll('.card') ?? []) {
  const power = card.querySelector('.power-metric');
  const tip = card.querySelector('.tip-metric');
  const powerValue = ruNumber(power?.querySelector('dd')?.textContent ?? '');
  const tipValue = ruNumber(tip?.querySelector('dd')?.textContent ?? '');
  if (power && Number.isFinite(powerValue)) {
    const meter = document.createElement('meter');
    meter.setAttribute('aria-label', 'Сила от 0 до 4,5');
    meter.min = 0;
    meter.max = powerMax;
    meter.value = powerValue;
    power.append(meter);
  }
  if (tip && Number.isFinite(tipValue)) {
    const face = document.createElementNS(svgNS, 'svg');
    face.setAttribute('viewBox', '0 0 36 36');
    face.setAttribute('class', 'metric-tip-face');
    face.setAttribute('aria-hidden', 'true');
    face.innerHTML = '<circle cx="18" cy="18" r="15" class="metric-tip-ball"/><path d="M7 18H29M18 7V29" class="metric-tip-cross"/><circle cx="18" r="2.4" class="metric-tip-point"/>';
    const y = 18 - 15 * Math.max(-1, Math.min(1, tipValue / radiusMM));
    face.lastElementChild.setAttribute('cy', y.toFixed(3));
    tip.append(face);
  }
}

const simulatorOverlay=document.getElementById('academy-simulator');
const simulatorFrame=simulatorOverlay?.querySelector('iframe');
const loadingExit=simulatorOverlay?.querySelector('[data-academy-exit-loading]');
const exerciseNote=document.getElementById('academy-exercise-note');
let overlaySession=null;
let overlayFullscreen=false;
function closeAcademySimulator(){
 const session=overlaySession;
 if(!session)return;
 overlaySession=null;
 overlayFullscreen=false;
 if(exerciseNote){exerciseNote.dispatchEvent(new Event('onbill:reset-popup',{bubbles:true}));exerciseNote.hidden=true;}
 simulatorOverlay.hidden=true;
 simulatorFrame.removeAttribute('src');
 for(const [element,prior] of session.previousInert)element.inert=prior;
 const restore=()=>{
  if(overlaySession)return;
  session.link?.focus({preventScroll:true});window.scrollTo({top:session.scroll,behavior:'instant'});
 };
 if(document.fullscreenElement===simulatorOverlay)document.exitFullscreen().catch(()=>{}).finally(restore);
 restore();requestAnimationFrame(()=>requestAnimationFrame(restore));setTimeout(restore,110);
 if(session.snapshot){
  try{if(sessionStorage.getItem('pantheon-lab-reload-v1')===session.snapshot)sessionStorage.removeItem('pantheon-lab-reload-v1');}catch(_){}
 }
}
loadingExit?.addEventListener('click',closeAcademySimulator);
exerciseNote?.querySelector('[data-academy-note-close]').addEventListener('click',()=>{
 if(overlaySession)overlaySession.noteClosed=true;
 exerciseNote.hidden=true;simulatorFrame.contentDocument?.querySelector('#labTable')?.focus({preventScroll:true});
});
exerciseNote?.querySelector('[data-academy-note-return]').addEventListener('click',closeAcademySimulator);
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&overlaySession){
  e.preventDefault();e.stopPropagation();closeAcademySimulator();
 }
},true);
document.addEventListener('fullscreenchange',()=>{
 if(document.fullscreenElement===simulatorOverlay){
  if(overlaySession)overlayFullscreen=true;
  else document.exitFullscreen().catch(()=>{});
 }else if(overlayFullscreen)closeAcademySimulator();
});
simulatorFrame?.addEventListener('load',()=>{
 if(!overlaySession)return;
 const child=simulatorFrame.contentDocument;
 if(!child||child.URL==='about:blank')return;
 // Rebind after the simulator's built-in refresh too. Capture its existing
 // exit event before navigation so the Academy lesson remains in this page.
 child.addEventListener('onbill:exercise-exit',e=>{
  if(!overlaySession)return;
  e.stopPropagation();
  closeAcademySimulator();
 },true);
 const table=child.querySelector('#labPanel.labGame:not([hidden]) #labTable');
 if(!table||!child.body.classList.contains('labImmersive'))return;
 loadingExit.hidden=true;
 if(exerciseNote&&overlaySession.note&&!overlaySession.noteClosed)exerciseNote.hidden=false;
 if(!overlaySession.note)table.focus({preventScroll:true});
});
document.addEventListener('click',e=>{
 const link=e.target.closest?.('.actions a[href*="academyShot"]:not([href*="play=1"])');
 if(!link||e.defaultPrevented||e.button!==0||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
 const url=new URL(link.href);
 if(url.origin!==location.origin)return;
 if(!simulatorOverlay||!simulatorFrame||!loadingExit){
  try{sessionStorage.setItem('onbill-exercise-pending-v1',JSON.stringify({kind:'academy',shot:url.searchParams.get('academyShot'),hash:location.hash,scroll:window.scrollY}));}catch(_){}
  return;
 }
 if(openAcademySimulator(link,url))e.preventDefault();
});
function openAcademySimulator(link,url,title,snapshot,note){
 if(overlaySession||!simulatorOverlay||!simulatorFrame||!loadingExit)return false;
 let serializedSnapshot=null;
 if(snapshot){
  try{serializedSnapshot=JSON.stringify({...snapshot,immersive:true});sessionStorage.setItem('pantheon-lab-reload-v1',serializedSnapshot);}
  catch(_){return false;}
 }
 const previousInert=[...document.body.children].filter(element=>element!==simulatorOverlay&&element.tagName!=='SCRIPT')
  .map(element=>[element,element.inert]);
 const reading=note&&typeof note.body==='string'&&note.body.trim()?note:null;
 overlaySession={link,scroll:window.scrollY,previousInert,snapshot:serializedSnapshot,note:reading,noteClosed:false};
 if(exerciseNote&&reading){
  exerciseNote.dispatchEvent(new Event('onbill:reset-popup',{bubbles:true}));
  exerciseNote.querySelector('[data-academy-note-title]').textContent=String(reading.title??'Мои комментарии');
  exerciseNote.querySelector('[data-academy-note-body]').textContent=reading.body;
  exerciseNote.querySelector('[data-academy-note-source]').textContent=String(reading.source??'');
 }
 for(const [element] of previousInert)element.inert=true;
 simulatorOverlay.hidden=false;
 simulatorFrame.title=typeof title==='string'&&title.trim()?title:'Упражнение в симуляторе OnBill';
 loadingExit.hidden=!!reading;
 if(reading&&exerciseNote){exerciseNote.hidden=false;exerciseNote.querySelector('[data-academy-note-return]').focus({preventScroll:true});}
 else loadingExit.focus({preventScroll:true});
 // Native fullscreen needs the user activation from this click. Do not await
 // the iframe load first. Browsers without native support keep the CSS overlay.
 if(document.fullscreenEnabled&&!document.fullscreenElement&&typeof simulatorOverlay.requestFullscreen==='function'){
  try{simulatorOverlay.requestFullscreen().catch(()=>{});}catch(_){}
 }
 simulatorFrame.src=url.href;
 return true;
}
document.addEventListener('onbill:academy-open',e=>{
 const {url='./#lab',title,snapshot,note}=e.detail??{};
 let destination;try{destination=new URL(url,location.href);}catch(_){return;}
 const simulator=new URL('./',location.href);
 if(destination.origin!==simulator.origin||
    ![simulator.pathname,simulator.pathname+'index.html'].includes(destination.pathname)||
    (snapshot&&destination.hash!=='#lab'))return;
 const trigger=e.target.closest?.('button,a')??document.activeElement;
 if(openAcademySimulator(trigger,destination,title,snapshot,note))e.preventDefault();
});
try{
 const saved=JSON.parse(sessionStorage.getItem('onbill-academy-return-scroll-v1'));
 sessionStorage.removeItem('onbill-academy-return-scroll-v1');
 if(saved&&Number.isFinite(saved.scroll)){
  const restore=()=>requestAnimationFrame(()=>requestAnimationFrame(()=>window.scrollTo({top:saved.scroll,behavior:'instant'})));
  if(document.readyState==='complete')restore();else window.addEventListener('load',restore,{once:true});
 }
}catch(_){}
