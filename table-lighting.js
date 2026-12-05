// SVG-only illumination. Cloth scatters light, cushion faces receive a soft
// wash, and polished wood shows a narrow reflection above the broad highlight.
const tint='var(--table-lamp-rgb, 246, 251, 255)';
const stop=(offset,opacity)=>`<stop offset="${offset}" stop-color="rgb(${tint})" stop-opacity="${opacity}"/>`;
const radial=(id,stops)=>`<radialGradient id="${id}">${stops.map(pair=>stop(...pair)).join('')}</radialGradient>`;
export function tableLightingDefs({x,y,w,h}){
 const rubberGradient=(id,side)=>`<linearGradient id="${id}" x1="0" x2="${side?1:0}" y1="0" y2="${side?0:1}">${stop(0,0)}${stop(.15,.06)}${stop(.40,.29)}${stop(.67,.19)}${stop(1,.052)}</linearGradient>`;
 return `<defs>
 <clipPath id="tableLightingField"><rect x="${x}" y="${y}" width="${w}" height="${h}"/></clipPath>
 ${radial('tablePendantGlow',[[0,.29],[.28,.205],[.61,.091],[.86,.018],[1,0]])}
 ${radial('tableEvenGlow',[[0,.122],[.78,.108],[1,.094]])}
 ${radial('tableWoodWash',[[0,.25],[.43,.152],[.82,.044],[1,0]])}
 ${radial('tableWoodGlint',[[0,.64],[.22,.43],[.57,.14],[1,0]])}
 ${rubberGradient('tableRubberLight',false)}${rubberGradient('tableRubberLightSide',true)}
 <linearGradient id="tablePerimeterEdge" x1="0" x2="0" y1="0" y2="1">${stop(0,.1)}${stop(.16,.027)}${stop(.45,0)}${stop(.55,0)}${stop(.84,.027)}${stop(1,.1)}</linearGradient>
 </defs>`;
}
const layouts={three:[.18,.5,.82],four:[.14,.38,.62,.86]};
export function tableLightingMarkup({x,y,w,h}){
 const rect=(id)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="url(#${id})"/>`;
 const pendants=(xs,rx)=>xs.map(offset=>`<ellipse cx="${x+w*offset}" cy="${y+h*.5}" rx="${w*rx}" ry="${h*.65}" fill="url(#tablePendantGlow)"/>`).join('');
 return `<g data-table-lamp="cloth" clip-path="url(#tableLightingField)" pointer-events="none" aria-hidden="true">
 <g data-lamp-layout="three" display="none">${pendants(layouts.three,.28)}</g>
 <g data-lamp-layout="four" display="none">${pendants(layouts.four,.22)}</g>
 <g data-lamp-layout="perimeter" display="none">${rect('tableEvenGlow')}${rect('tablePerimeterEdge')}</g>
 </g>`;
}
export function tableWoodLighting({x,y,w,h}){
 const ellipse=(id,cx,cy,rx,ry,opacity)=>`<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="url(#${id})" opacity="${opacity}"/>`;
 const reflector=(center,width,power)=>ellipse('tableWoodWash',center,-20,width,5,power)+ellipse('tableWoodGlint',center,-20.4,width*.89,1.3,power);
 const face=(angle,tx,ty,content)=>`<g transform="translate(${tx} ${ty}) rotate(${angle})">${content}</g>`;
 const reflect=(id)=>{
  // Reflect the same lamp pattern as on the playing surface. The short
  // rails pick up only diffuse spill from a row of overhead fixtures.
  const uniform=id==='perimeter';
  const long=uniform?reflector(w*.5,w*.48,1):layouts[id].map(p=>reflector(w*p,w*(id==='three'?.116:.086),.83)).join('');
  const short=reflector(h*.5,h*(uniform?.46:.39),uniform?.8:.33);
  return `<g data-lamp-layout="${id}" display="none">${face(0,x,y,long)}${face(180,x+w,y+h,long)}${face(-90,x,y+h,short)}${face(90,x+w,y,short)}</g>`;
 };
 return `<g data-table-lamp="wood" pointer-events="none" aria-hidden="true">${['three','four','perimeter'].map(reflect).join('')}</g>`;
}
export function tableRubberLighting(path,side=false){
 // Reuse the cushion's actual outline so the wash cannot fill the pocket.
 return `<path data-table-lamp="rubber" d="${path}" fill="url(#${side?'tableRubberLightSide':'tableRubberLight'})" pointer-events="none" aria-hidden="true"/>`;
}
