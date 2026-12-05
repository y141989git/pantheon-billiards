import {tableLightingMarkup} from './table-lighting.js?v=256';

export const startTableModel='start-classic';
export const startFelt=Object.freeze(['#087f71','#076d63','#054e48']);
export const startCushion=Object.freeze(['#0b594e','#107967','#0b6d5f','#064c44','#043a36']);
export const startRailTheme=Object.freeze({id:'start',apron:false,edge:'#123a33',highlight:'#dbede1',seam:'#182e24'});

const stops=colors=>colors.map((color,i)=>'<stop offset="'+(i/(colors.length-1))+'" stop-color="'+color+'"/>').join('');
export function startTableDefs(){
 const grain=Array.from({length:18},(_,i)=>{
  const y=(i*8.83)%18,k=(i*23.4)%66;
  return `<path d="M-5 ${y} Q ${42+k} ${y+.75*(i%3)} 210 ${y-.45*(i%2)}" fill="none" stroke="${i%4?'#150d0a':'#bb8657'}" opacity="${.1+i%4*.055}" stroke-width=".53"/>`;
 }).join('');
 return `<defs>
 <radialGradient id="start-felt" cx=".49" cy=".35" r=".82">${stops(startFelt)}</radialGradient>
 <linearGradient id="start-cushion" x2="0" y2="1">${stops(startCushion)}</linearGradient>
 <linearGradient id="start-wood" x2="0" y2="1">${stops(['#170e0a','#422219','#512f21','#3b2119','#1e120e'])}</linearGradient>
 <pattern id="start-grain" width="207" height="18" patternUnits="userSpaceOnUse">${grain}</pattern>
 <linearGradient id="start-brass" x2=".8" y2="1">${stops(['#6e4a32','#d9b786','#a1774f','#e3c195','#614731'])}</linearGradient>
 <radialGradient id="start-pocket" cx=".53" cy=".43" r=".84">${stops(['#302219','#1d1612','#0f0d0a'])}</radialGradient>
 <radialGradient id="pocket-chalk-wear" r=".5"><stop stop-color="#f8efc6" stop-opacity=".62"/><stop offset=".48" stop-color="#e4dcbb" stop-opacity=".38"/><stop offset="1" stop-color="#d5efdc" stop-opacity="0"/></radialGradient>
 </defs>`;
}

export function startTableBase({x,y,w,h}){
 const X=x+w,Y=y+h;
 const rail=(len,a,tx,ty)=>`<g transform="translate(${tx} ${ty}) rotate(${a})">
  <rect x="0" y="-27" width="${len}" height="15.4" rx="1.4" fill="url(#start-wood)" stroke="#21150f" stroke-width=".7"/>
  <rect x="0" y="-26.6" width="${len}" height="14.8" rx="1.2" fill="url(#start-grain)"/>
  <path d="M1 -25.6H${len-1}" stroke="#d09c70" stroke-opacity=".34" stroke-width=".5"/>
 </g>`;
 const inset=3.1,gap=19,C=x+w/2;
 const white=`M${x+24} ${y+inset}H${C-gap} M${C+gap} ${y+inset}H${X-24}
 M${x+24} ${Y-inset}H${C-gap} M${C+gap} ${Y-inset}H${X-24}
 M${x+inset} ${y+24}V${Y-24} M${X-inset} ${y+24}V${Y-24}`;
 return `<g data-rail-furniture="start-classic" pointer-events="none">
 <rect x="${x-29}" y="${y-29}" width="${w+58}" height="${h+58}" rx="16" fill="#28150e" stroke="#1b110d"/>
 ${rail(w,0,x,y)}${rail(w,180,X,Y)}${rail(h,-90,x,Y)}${rail(h,90,X,y)}
 <rect x="${x-12}" y="${y-12}" width="${w+24}" height="${h+24}" fill="#095448"/>
 <rect x="${x}" y="${y}" width="${w}" height="${h}" fill="url(#start-felt)"/>
 <rect data-cloth-nap="start" x="${x}" y="${y}" width="${w}" height="${h}" fill="url(#clothWeave)" opacity=".55"/>
 <path data-start-white-rails="" d="${white}" fill="none" stroke="#f1f0df" stroke-opacity=".46" stroke-linecap="round" stroke-width=".8"/>
 ${tableLightingMarkup({x,y,w,h})}</g>`;
}

export function startTablePocket(g){
 return `<path data-pocket-surface="1" d="${g.cavity}" fill="url(#start-pocket)" stroke="#1d160e" stroke-width=".8"/>
 <path d="${g.wall}" fill="#574033" opacity=".77"/>
 <path d="${g.rim}" fill="none" stroke="#231910" stroke-width="${g.middle?5:6}" stroke-linecap="round"/>
 <path d="${g.rim}" fill="none" stroke="url(#start-brass)" stroke-width="${g.middle?3.5:4.2}" stroke-linecap="round"/>
 <path d="${g.edge}" fill="none" stroke="#e1c49b" stroke-opacity=".64" stroke-width=".56" stroke-linecap="round"/>`;
}

export function pocketWearMarkup(pockets){
 return `<g data-pocket-felt-wear="" opacity="0" aria-hidden="true" pointer-events="none">${pockets.map(p=>{
  const main=p.middle?[[0,5,11,4,0],[0,11,6,9,0]]:[[12,7,9,4,-21],[6,14,3.8,9,-16]];
  return `<g data-felt-wear-pocket="${p.id}" transform="${p.transform}">${main.map(([x,y,rx,ry,r])=>
   `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" transform="rotate(${r} ${x} ${y})" fill="url(#pocket-chalk-wear)"/>`
  ).join('')}<path d="${p.middle?'M-3 5q3 10 2 17 M4 8l2 5':'M7 12l6 9 M12 9l10 4'}"
  fill="none" stroke="#ede7cb" stroke-linecap="round" stroke-opacity=".28" stroke-width=".43"/></g>`;
 }).join('')}</g>`;
}
