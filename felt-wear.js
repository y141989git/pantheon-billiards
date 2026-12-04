// Fixed visual wear only. The table's physical dimensions, pocket shapes,
// cloth drag and mat orientation do not depend on these artwork layers.
const levels=Object.freeze({
 clean:{polish:0,marks:0,mouths:'0',label:'Новое · без потёртостей'},
 worn:{polish:.90,marks:.42,mouths:'.57',label:'Потёртое · выбеленные дорожки и следы у луз'},
 burned:{polish:1,marks:1,mouths:'.86',label:'Прожжённое · выраженные следы и прожоги'}
});
export function feltWearStyle(level){return levels[level]??levels.clean;}

export function feltWearDefs(){
 return '<defs><radialGradient id="clothPolish" gradientTransform="translate(0 .21) scale(1 .60)"><stop stop-color="#f8efcd" stop-opacity=".29"/><stop offset=".48" stop-color="#e2e8c4" stop-opacity=".16"/><stop offset="1" stop-opacity="0"/></radialGradient><linearGradient id="wearFiber" x1="0" x2="1"><stop stop-color="#fff5d5" stop-opacity="0"/><stop offset=".36" stop-color="#fff5d5" stop-opacity=".76"/><stop offset=".73" stop-color="#f4e3b8" stop-opacity=".58"/><stop offset="1" stop-color="#f4e3b8" stop-opacity="0"/></linearGradient></defs>';
}

export function feltWearMarkup({x,y,w,h}){
 const spots=[[.24,.48,.07,.07,-8],[.49,.54,.07,.10,11],[.72,.47,.07,.09,8],[.82,.38,.04,.05,-17]];
 const fibers=spots.flatMap(([fx,fy,fw,fh,angle],n)=>Array.from({length:13},(_,i)=>{
  const ox=x+w*(fx+((i*643)%100)/100*fw-fw/2),oy=y+h*(fy+((i*379)%100)/100*fh-fh/2);
  const length=2+(i*957%23)*.41;
  return `<path d="M${ox.toFixed(2)} ${oy.toFixed(2)}q${(length*.54).toFixed(2)} ${(.75-i%4*.45).toFixed(2)} ${length.toFixed(2)} -.2" transform="rotate(${angle+i%5} ${ox.toFixed(2)} ${oy.toFixed(2)})" stroke-width="${i%5===0?'.65':'.38'}" stroke-linecap="round" stroke="${(i+n)%5===0?'#372c22':'url(#wearFiber)'}" opacity="${.52+(i%4)*.1}" fill="none"/>`;
 })).join('');
 const fade=(a,b,c,d,rotation,opacity)=>`<ellipse cx="${x+w*a}" cy="${y+h*b}" rx="${w*c}" ry="${h*d}" transform="rotate(${rotation} ${x+w*a} ${y+h*b})" fill="url(#clothPolish)" opacity="${opacity}"/>`;
 return `<g id="clothWear" pointer-events="none" aria-hidden="true">${fade(.25,.51,.28,.18,-7,1)}${fade(.72,.49,.25,.23,5,.82)}<g data-felt-wear-fibers="">${fibers}</g><g data-felt-wear-burns="" display="none" fill="none" stroke="#dac193" stroke-linecap="round" opacity=".62"><path stroke-width=".75" d="M${x+w*.21} ${y+h*.49}q8 -1 16 -1 M${x+w*.65} ${y+h*.52}q-11 0 -18 2 M${x+w*.55} ${y+h*.34}q-9 1 -18 5"/><path stroke-width=".45" d="M${x+w*.22} ${y+h*.50}q6 0 11 -1 M${x+w*.65} ${y+h*.53}q-5 0 -14 2"/></g></g>`;
}

export function applyFeltWear(board,prefix,level){
 const state=feltWearStyle(level),wear=board.querySelector('#'+prefix+'clothWear');
 if(wear){
  wear.style.display=state.polish?'':'none';
  wear.style.opacity=String(Math.min(1,state.polish));
  wear.querySelector('[data-felt-wear-fibers]')?.setAttribute('opacity',state.marks);
  const burns=wear.querySelector('[data-felt-wear-burns]');
  if(burns){if(level==='burned')burns.removeAttribute('display');else burns.setAttribute('display','none');}
 }
 board.dataset.clothWear=level;
 board.querySelector('[data-pocket-felt-wear]')?.setAttribute('opacity',state.mouths);
}
