import {tableLightingMarkup} from './table-lighting.js?v=136';

// Original vector reconstruction from the overhead broadcast reference.
// All playable coordinates come from table.js, not the photograph.
export const matchTvModel='match-tv';
export const matchTvFelt=Object.freeze(['#069480','#008776','#06796b']);
export const matchTvCushion=Object.freeze(['#096154','#0d8873','#087f6e','#075f54','#064b43']);
export const matchTvRailTheme=Object.freeze({id:'match-tv',apron:false,edge:'#07574d',
 highlight:'#74b5a5',seam:'#134e42'});

export function matchTvDefs(){
 const stops=colors=>colors.map((color,i)=>'<stop offset="'+(i/(colors.length-1))+'" stop-color="'+color+'"/>').join('');
 // Curved thin grain lines, including longer cathedral arches visible on
 // the photographed oak. Deterministic so live and replay views match.
 const grain=Array.from({length:42},(_,i)=>{
  const y=(i*13.71)%22,x=(i*57.19)%212,q=(i%7+.3)*.43;
  return `<path d="M-8 ${y} C${x*.28} ${y-q} ${x*.7} ${y+q} ${x+23} ${y-.8*q} S195 ${y-1.8*q} 248 ${y}" fill="none" stroke="${i%4===0?'#fbe4b3':'#574229'}" stroke-width="${.25+i%3*.16}" opacity="${.10+i%5*.04}"/>`;
 }).join('');
 return `<defs>
  <radialGradient id="match-tv-felt" cx=".48" cy=".34" r=".83">${stops(matchTvFelt)}</radialGradient>
  <linearGradient id="match-tv-cushion" x2="0" y2="1">${stops(matchTvCushion)}</linearGradient>
  <linearGradient id="match-tv-oak" x2="0" y2="1">${stops(['#55402c','#a98960','#c4a779','#b39064','#7a5c40'])}</linearGradient>
  <pattern id="match-tv-grain" width="236" height="22" patternUnits="userSpaceOnUse">${grain}</pattern>
  <linearGradient id="match-tv-mount" x2=".9" y2="1">${stops(['#493b34','#332e2d','#262929','#151b1c'])}</linearGradient>
  <linearGradient id="match-tv-metal" x2=".88" y2="1">${stops(['#303a38','#71807a','#363f3e','#111a1a','#67726b'])}</linearGradient>
  <radialGradient id="match-tv-pocket" cx=".5" cy=".67" r=".75">
   <stop stop-color="#1a2825"/><stop offset=".66" stop-color="#0d1516"/><stop offset="1" stop-color="#080e0e"/>
  </radialGradient>
 </defs>`;
}

export function matchTvBase({x,y,w,h}){
 const edge=29,X=x+w,Y=y+h,left=x-edge,top=y-edge,W=w+2*edge,H=h+2*edge;
 const board=(length,rotation,tx,ty)=>`<g transform="translate(${tx} ${ty}) rotate(${rotation})">
  <rect x="0" y="-27" height="16.5" width="${length}" rx="1.2" fill="url(#match-tv-oak)" stroke="#6f5840" stroke-width=".8"/>
  <rect x="0" y="-26.4" height="15.4" width="${length}" rx="1" fill="url(#match-tv-grain)"/>
  <path d="M1 -25.1 H${length-1}" stroke="#ead5a7" stroke-opacity=".38" fill="none" stroke-width=".8"/>
  <path d="M1 -12 H${length-1}" stroke="#5d4a36" stroke-opacity=".83" fill="none" stroke-width=".76"/>
 </g>`;
 const mount=(tx,ty,sx,sy)=>`<g transform="translate(${tx} ${ty}) scale(${sx} ${sy})">
  <path d="M-12 15 H-23 Q-32 15 -32 6 V-19 Q-32 -30 -22 -30 H6 Q16 -30 16 -22 V-12 H4 L-12 4Z" fill="url(#match-tv-mount)" stroke="#59493f" stroke-width="1"/>
  <path d="M-27 1 V-18 Q-27 -26 -20 -26 H8" fill="none" stroke="#7d7063" stroke-opacity=".4" stroke-width=".75"/>
 </g>`;
 return `<g data-rail-furniture="match-tv" pointer-events="none">
  <rect x="${left}" y="${top}" width="${W}" height="${H}" rx="6" fill="#302e2c" stroke="#252929"/>
  <rect x="${x-12}" y="${y-12}" width="${w+24}" height="${h+24}" rx="2" fill="#117e6c"/>
  ${board(w,0,x,y)}${board(w,180,X,Y)}${board(h,-90,x,Y)}${board(h,90,X,y)}
  ${mount(x,y,1,1)}${mount(X,y,-1,1)}${mount(x,Y,1,-1)}${mount(X,Y,-1,-1)}
  <rect x="${x}" y="${y}" width="${w}" height="${h}" fill="url(#match-tv-felt)"/>
  <rect data-cloth-nap="match-tv" x="${x}" y="${y}" width="${w}" height="${h}" fill="url(#clothWeave)" opacity=".47"/>
  ${tableLightingMarkup({x,y,w,h})}
 </g>`;
}

export function matchTvPocket(g){
 const strap=g.middle
  ?'<path d="M-17 -17h7m20 0h7" stroke="#292b25" stroke-width="3.1" stroke-linecap="round"/>'
  :'<path d="M-17 -8v10m9 -19h10" stroke="#292b25" stroke-width="3.1" stroke-linecap="round"/>';
 return strap+
  `<path data-pocket-surface="1" d="${g.cavity}" fill="url(#match-tv-pocket)" stroke="#152021" stroke-width=".55"/>
  <path d="${g.wall}" fill="#182624" opacity=".73"/>
  <path d="${g.rim}" fill="none" stroke="#161e1d" stroke-width="4" stroke-linecap="round"/>
  <path d="${g.rim}" fill="none" stroke="url(#match-tv-metal)" stroke-width="2.35" stroke-linecap="round"/>
  <path d="${g.edge}" fill="none" stroke="#354c44" stroke-width=".59"/>`;
}
