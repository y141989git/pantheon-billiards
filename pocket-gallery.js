import {POCKET_PROFILE_ORDER,getPocketProfile,pocketProfileParams} from './pocket-profiles.js?v=146';
import {pocketVisualGeometry} from './table.js?v=152';

// Identical projection scale on every card; the local contours are the same
// paths used on the playing table, including the real rounded training lip.
export function pocketThumbnail(id,profile){
 const g=pocketVisualGeometry(id,pocketProfileParams(profile));
 const paths=g.contours.map((points,i)=>{
  const rail=g.middle?(i?[33,0]:[-33,0]):(i?[0,34]:[34,0]);
  const outer=g.middle?[rail[0],-17]:(i?[-17,rail[1]]:[rail[0],-17]);
  return 'M'+[rail,...points,outer].map(p=>p.join(' ')).join(' L')+'Z';
 });
 return `<svg data-pocket-thumbnail="${id}" data-opening-mm="${g.openingMm}" viewBox="${g.middle?'-31 -21 62 54':'-24 -21 62 54'}" aria-hidden="true" focusable="false">
  <rect x="-35" y="-24" width="82" height="63" rx="5" fill="#463b32"/>
  <path d="${g.middle?'M-36 0 H44 V38 H-36Z':'M0 0 H44 V38 H0Z'}" fill="#277459"/>
  <path d="${g.cavity}" fill="#161e1a"/>
  <path d="${g.wall}" fill="#49433a"/>
  ${paths.map(d=>`<path d="${d}" fill="#385846" stroke="#102e21" stroke-width=".3"/>`).join('')}
  <path d="${g.rim}" fill="none" stroke="#baaa88" stroke-linecap="round" stroke-width="1.35"/>
  <path data-pocket-thumbnail-contour d="${g.edge}" fill="none" stroke="#d2bc8f" stroke-width=".65" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M${g.tips[0].join(' ')} L${g.tips[1].join(' ')}" fill="none" stroke="#c0dbcc" stroke-opacity=".82" stroke-width=".53" stroke-dasharray=".85 1.3"/>
  ${g.tips.map(([x,y])=>`<circle cx="${x}" cy="${y}" r=".75" fill="#e2f0e7"/>`).join('')}
 </svg>`;
}

export function mountPocketGallery(select){
 const gallery=document.createElement('div');
 gallery.id='labPocketGallery';
 gallery.setAttribute('role','group');
 gallery.setAttribute('aria-label','Формы угловых и средних луз');
 const piece=(id,profile,label,mm)=>`<span class="labPocketGalleryPiece">${pocketThumbnail(id,profile)}<span>${label} <b>${mm} мм</b></span></span>`;
 gallery.innerHTML=POCKET_PROFILE_ORDER.map(id=>{
  const p=getPocketProfile(id),worn=id==='worn'?'Закруглённые тренировочные губки. ':'';
  return `<button type="button" class="labPocketGalleryCard" data-pocket-gallery-profile="${id}" aria-pressed="false" title="${worn}Угловая ${p.cornerMm} мм, средняя ${p.middleMm} мм. Нет отдельной горячей клавиши.">
   <strong>${p.label}</strong>
   ${piece('TL',id,'Угловая',p.cornerMm)}
   ${piece('TM',id,'Средняя',p.middleMm)}
  </button>`;
 }).join('');
 select.after(gallery);
 const buttons=[...gallery.querySelectorAll('button')];
 let previous='';
 const sync=()=>{
  const state=select.value+'/'+select.disabled;if(state===previous)return;
  previous=state;
  for(const b of buttons){
   b.disabled=select.disabled;
   b.setAttribute('aria-pressed',String(b.dataset.pocketGalleryProfile===select.value));
  }
 };
 for(const b of buttons)b.addEventListener('click',()=>{
  if(select.disabled)return;
  select.value=b.dataset.pocketGalleryProfile;
  select.dispatchEvent(new Event('change',{bubbles:true}));
  sync();
 });
 select.addEventListener('change',sync);
 sync();
 return {sync};
}
