// Fixed SVG micro-detail: no stochastic redraw or per-frame filtering.
const ink=x=>Number(x.toFixed(2));
function yarn(tileWidth,tileHeight){
 let state=0x5e73a2bb;const next=()=>((state=(Math.imul(state,1664525)+1013904223)>>>0)/4294967296);
 const tones=['','','',''];
 for(let i=0;i<196;i++){
  const x=next()*tileWidth,y=next()*tileHeight,run=(next()-.24)*1.48,rise=-.25-next()*.73;
  tones[i%tones.length]+='M'+ink(x)+' '+ink(y)+'q'+ink(run*.6)+' '+ink(rise*.1)+' '+ink(run)+' '+ink(rise)+' ';
 }
 return tones.map((d,i)=>'<path d="'+d+'" stroke="'+(i%2?'#07140b':'#f1efd9')+'" stroke-opacity="'+[.26,.22,.11,.14][i]+'" stroke-width="'+[.17,.23,.29,.19][i]+'" fill="none" stroke-linecap="round"/>').join('');
}
const W=31,H=33,fibers=yarn(W,H);
export const closeupDefs=()=>`<defs><pattern id="closeup-yarn" width="${W}" height="${H}" patternUnits="userSpaceOnUse">${fibers}</pattern><linearGradient id="closeup-ball-sheen" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#fff" stop-opacity=".85"/><stop offset=".58" stop-color="#fff" stop-opacity=".16"/><stop offset="1" stop-color="#e0fff3" stop-opacity="0"/></linearGradient></defs>`;
export const closeupCloth=({x,y,w,h})=>`<rect data-table-closeup="" data-closeup-cloth="" x="${x}" y="${y}" width="${w}" height="${h}" fill="url(#closeup-yarn)" opacity=".74" pointer-events="none" aria-hidden="true"/>`;
export const closeupPocket=g=>`<g data-table-closeup="" pointer-events="none" aria-hidden="true"><path d="${g.rim}" fill="none" stroke="#e9ddbd" stroke-opacity=".38" stroke-width=".34" stroke-linecap="round"/><path d="${g.edge}" fill="none" stroke="#11140d" stroke-opacity=".38" stroke-width=".28"/></g>`;
export const closeupBall=r=>`<g data-table-closeup="" transform="scale(${r})" pointer-events="none" aria-hidden="true">
 <path d="M.94 0 A.94 .94 0 1 1 -.94 0 A.94 .94 0 1 1 .94 0Z" fill="none" stroke="url(#closeup-ball-sheen)" stroke-width=".029" opacity=".70"/>
 <path d="M-.69 -.49 Q-.61 -.65 -.45 -.73 M-.34 -.77 -.24 -.81" fill="none" stroke="#fff" stroke-width=".034" stroke-linecap="round" opacity=".63"/>
 <path d="M-.14 .85 Q.36 .92 .65 .59" fill="none" stroke="#d7f0dc" stroke-width=".037" opacity=".39"/>
 </g>`;
export function closeupCushions({x,y,w,h},{a,m}){
 const X=x+w,Y=y+h,C=x+w/2;
 const horizontal=(py,sign)=>`M${x+a+2} ${py+sign*2.35}H${C-m-2} M${C+m+2} ${py+sign*2.35}H${X-a-2}`;
 const vertical=px=>`M${px} ${y+a+2}V${Y-a-2}`;
 return `<path data-table-closeup="" d="${horizontal(y,-1)} ${horizontal(Y,1)} ${vertical(x-2.35)} ${vertical(X+2.35)}" fill="none" stroke="#c2e9df" stroke-opacity=".22" stroke-width=".34" stroke-linecap="round" pointer-events="none" aria-hidden="true"/>`;
}
