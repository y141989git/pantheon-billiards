import {tableLightingMarkup} from './table-lighting.js?v=256';

// Original visual interpretation of the table seen in the Legend Cup recording.
// The model/supplier is unconfirmed. The common renderer owns all geometry.
export const legendCoronaModel='legend-corona';
export const legendCoronaFelt=Object.freeze(['#21b64d','#149640','#0d7534']);
export const legendCoronaCushion=Object.freeze(['#0b562b','#1b9950','#178344','#0d7036','#084a24']);
export const legendCoronaRailTheme=Object.freeze({id:'legend-corona',apron:false,edge:'#075128',highlight:'#a4f0a3',seam:'#064428'});
const stops=colors=>colors.map((color,i)=>'<stop offset="'+i/(colors.length-1)+'" stop-color="'+color+'"/>').join('');

export function legendCoronaDefs(){
 const grain=Array.from({length:10},(_,i)=>{
  const y=2*i+(i%3)*.57;
  return '<path d="M-1 '+y+' Q29 '+(y+1.35)+' 62 '+(y+.5)+' T122 '+y+'" stroke="'+(i%3?'#1e0e0a':'#d19165')+'" stroke-opacity="'+(i%3?.18:.26)+'" stroke-width=".34" fill="none"/>';
 }).join('');
 return `<defs>
 <radialGradient id="legend-corona-felt" cx=".49" cy=".45" r=".72">${stops(legendCoronaFelt)}</radialGradient>
 <linearGradient id="legend-corona-cushion" x2="0" y2="1">${stops(legendCoronaCushion)}</linearGradient>
 <linearGradient id="legend-corona-apron" x2="0" y2="1">${stops(['#2f1b15','#634033','#462a23','#261714','#160f0c'])}</linearGradient>
 <linearGradient id="legend-corona-wood" x2="0" y2="1">${stops(['#35221b','#794c38','#905d48','#6e4634','#3b241b'])}</linearGradient>
 <linearGradient id="legend-corona-glint" x2="1" y2=".13"><stop stop-color="#f8d7b8" stop-opacity=".04"/><stop offset=".23" stop-color="#f8d7b8" stop-opacity=".1"/><stop offset=".37" stop-color="#fff3d4" stop-opacity=".71"/><stop offset=".57" stop-color="#fff3d4" stop-opacity=".10"/><stop offset=".71" stop-color="#fff3d4" stop-opacity=".42"/><stop offset="1" stop-color="#f8d7b8" stop-opacity=".02"/></linearGradient>
 <pattern id="legend-corona-grain" width="122" height="20" patternUnits="userSpaceOnUse">${grain}</pattern>
 <linearGradient id="legend-corona-metal" x2=".8" y2="1">${stops(['#6b5541','#c4a983','#fff9df','#d4bda0','#806953'])}</linearGradient>
 <radialGradient id="legend-corona-well" cx=".52" cy=".29" r=".82">${stops(['#302b21','#141812','#080d09'])}</radialGradient>
 <pattern id="legend-corona-net" width="2.7" height="2.7" patternUnits="userSpaceOnUse"><path d="M-1 1L1 -1M0 2.7L2.7 0M1.7 3.7L3.7 1.7M0 0L2.7 2.7" fill="none" stroke="#fdf1d9" stroke-opacity=".64" stroke-width=".36"/></pattern>
 </defs>`;
}

export function legendCoronaBase({x,y,w,h}){
 const X=x+w,Y=y+h,inset=27;
 const rail=(len,a,tx,ty)=>`<g transform="translate(${tx} ${ty}) rotate(${a})">
  <rect x="1" y="-25.7" width="${len-2}" height="15.2" rx="1.8" fill="url(#legend-corona-wood)" stroke="#251610" stroke-width=".65"/>
  <rect x="2" y="-25.4" width="${len-4}" height="14.3" rx="1.1" fill="url(#legend-corona-grain)"/>
  <path d="M3 -24.4H${len-3}" fill="none" stroke="url(#legend-corona-glint)" stroke-width="1.35" stroke-linecap="round"/>
 </g>`;
 return `<g data-rail-furniture="${legendCoronaModel}" pointer-events="none">
 <rect x="${x-inset-1}" y="${y-inset+.8}" width="${w+2*inset+2}" height="${h+2*inset+1}" rx="14" fill="#17100d" opacity=".32"/>
 <rect x="${x-inset}" y="${y-inset}" width="${w+2*inset}" height="${h+2*inset}" rx="13" fill="url(#legend-corona-apron)" stroke="#271914" stroke-width="1.25"/>
 ${rail(w,0,x,y)}${rail(w,180,X,Y)}${rail(h,-90,x,Y)}${rail(h,90,X,y)}
 <rect x="${x-10}" y="${y-10}" width="${w+20}" height="${h+20}" rx="2.5" fill="#0b542b"/>
 <rect x="${x}" y="${y}" width="${w}" height="${h}" fill="url(#legend-corona-felt)"/>
 <rect data-cloth-nap="legend-corona" x="${x}" y="${y}" width="${w}" height="${h}" fill="url(#clothWeave)" opacity=".46"/>
 ${tableLightingMarkup({x,y,w,h})}</g>`;
}

export function legendCoronaPocket(g){
 // Use the common cavity, throat and rim without moving their coordinates.
 const net=g.middle?'M-8 -21 Q0 -29 8 -21L6 -18H-6Z':'M-18 -14Q-22 -22 -12 -22L-7 -17L-13 -12Z';
 return `<path d="${net}" fill="url(#legend-corona-net)" opacity=".8" pointer-events="none"/>
 <path data-pocket-surface="1" d="${g.cavity}" fill="url(#legend-corona-well)" stroke="#191714" stroke-width=".55"/>
 <path d="${g.wall}" fill="#211710" opacity=".6" pointer-events="none"/>
 <path d="${g.rim}" fill="none" stroke="#322a20" stroke-width="${g.middle?4.7:5.7}" stroke-linecap="round"/>
 <path data-legend-corona-pocket-rim="" d="${g.rim}" fill="none" stroke="url(#legend-corona-metal)" stroke-width="${g.middle?2.45:3.05}" stroke-linecap="round" pointer-events="none"/>
 <path d="${g.rim}" fill="none" stroke="#fff9db" stroke-width=".63" stroke-opacity=".88" stroke-linecap="round" pointer-events="none"/>
 <path d="${g.edge}" fill="none" stroke="#243721" stroke-width=".6" stroke-opacity=".85" stroke-linecap="round" pointer-events="none"/>`;
}
