// SVG-only illustration of lighting. The overlays sit between the cloth
// and table markings/balls, and cannot intercept pointer events.
export function tableLightingDefs({x,y,w,h}){
 const tint='var(--table-lamp-rgb, 246, 251, 255)';
 const stop=(offset,opacity)=>`<stop offset="${offset}" stop-color="rgb(${tint})" stop-opacity="${opacity}"/>`;
 return `<defs>
 <clipPath id="tableLightingField"><rect x="${x}" y="${y}" width="${w}" height="${h}"/></clipPath>
 <radialGradient id="tablePendantGlow">${stop(0,.29)}${stop(.28,.205)}${stop(.61,.091)}${stop(.86,.018)}${stop(1,0)}</radialGradient>
 <radialGradient id="tableEvenGlow" cx=".5" cy=".5" r=".75">${stop(0,.142)}${stop(.78,.131)}${stop(1,.115)}</radialGradient>
 <linearGradient id="tablePerimeterEdge" x1="0" x2="0" y1="0" y2="1">${stop(0,.09)}${stop(.12,.018)}${stop(.28,0)}${stop(.72,0)}${stop(.88,.018)}${stop(1,.09)}</linearGradient>
 </defs>`;
}

export function tableLightingMarkup({x,y,w,h}){
 const rect=(id)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="url(#${id})"/>`;
 const pendants=(xs,rx)=>xs.map(offset=>`<ellipse cx="${x+w*offset}" cy="${y+h*.5}" rx="${w*rx}" ry="${h*.65}" fill="url(#tablePendantGlow)"/>`).join('');
 return `<g data-table-lamp="1" clip-path="url(#tableLightingField)" pointer-events="none" aria-hidden="true">
 <g data-lamp-layout="three" display="none">${pendants([.18,.5,.82],.28)}</g>
 <g data-lamp-layout="four" display="none">${pendants([.14,.38,.62,.86],.22)}</g>
 <g data-lamp-layout="perimeter" display="none">${rect('tableEvenGlow')}${rect('tablePerimeterEdge')}</g>
 </g>`;
}
