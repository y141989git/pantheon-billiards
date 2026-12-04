import {tableLightingMarkup} from './table-lighting.js?v=136';
// Top-down interpretation of new «Ливерпуль III». Only SVG styling belongs here;
// mouth tips and playing field are supplied by the common table renderer.
export const liverpoolModel='liverpool-iii';
export const liverpoolCloth='#12785f';

export function liverpoolDefs(){
  return `<defs>
    <linearGradient id="liverpool-apron" x2="0" y2="1">
      <stop stop-color="#161b1b"/><stop offset=".08" stop-color="#818786"/>
      <stop offset=".22" stop-color="#414948"/><stop offset=".55" stop-color="#242b2a"/>
      <stop offset=".93" stop-color="#535a58"/><stop offset="1" stop-color="#111615"/>
    </linearGradient>
    <linearGradient id="liverpool-cushion" x2="0" y2="1">
      <stop stop-color="#164739"/><stop offset=".19" stop-color="#236650"/>
      <stop offset=".74" stop-color="#225e4b"/><stop offset=".91" stop-color="#124337"/><stop offset="1" stop-color="#10372c"/>
    </linearGradient>
    <radialGradient id="liverpool-felt" cx=".46" cy=".39" r=".75">
      <stop stop-color="#1b896e"/><stop offset=".66" stop-color="${liverpoolCloth}"/><stop offset="1" stop-color="#106452"/>
    </radialGradient>
    <linearGradient id="liverpool-bracket" x2=".82" y2="1">
      <stop stop-color="#292e2d"/><stop offset=".23" stop-color="#aaaeab"/>
      <stop offset=".42" stop-color="#5a605b"/><stop offset=".78" stop-color="#333a36"/><stop offset="1" stop-color="#0e1410"/>
    </linearGradient>
    <radialGradient id="liverpool-well" cx=".49" cy=".39" r=".64">
      <stop stop-color="#040807"/><stop offset=".64" stop-color="#0a1110"/><stop offset="1" stop-color="#1a2821"/>
    </radialGradient>
    <linearGradient id="liverpool-leather" x1="0" y1="0" x2=".85" y2="1">
      <stop stop-color="#797469"/><stop offset=".27" stop-color="#4a4941"/><stop offset=".76" stop-color="#232822"/><stop offset="1" stop-color="#080c0a"/>
    </linearGradient>
  </defs>`;
}

export function liverpoolBase({x,y,w,h}){
  const inset=26,left=x-inset,top=y-inset,width=w+2*inset,height=h+2*inset;
  return `<g pointer-events="none">
    <rect x="${left-2}" y="${top+1}" width="${width+4}" height="${height+2}" rx="16" fill="#141b1a" opacity=".22"/>
    <rect x="${left}" y="${top}" width="${width}" height="${height}" rx="13" fill="#181e1c" stroke="#101514"/>
    <rect x="${left+1.4}" y="${top+1.4}" width="${width-2.8}" height="${height-2.8}" rx="11.6" fill="none" stroke="#676e69" stroke-width="1.25"/>
    <rect x="${left+3}" y="${top+3}" width="${width-6}" height="${height-6}" rx="10" fill="none" stroke="#272b29" stroke-width="2"/>
    <rect x="${x-13}" y="${y-13}" width="${w+26}" height="${h+26}" rx="3" fill="#1e2822"/>
    <rect x="${x}" y="${y}" width="${w}" height="${h}" fill="url(#liverpool-felt)"/>
    <rect data-cloth-nap="liverpool" x="${x}" y="${y}" width="${w}" height="${h}" fill="url(#clothWeave)" opacity=".74"/>
    ${tableLightingMarkup({x,y,w,h})}
  </g>`;
}

// Both real-table skins use exactly the sampled physical cut at each end.
export function roundedRailPath(length,start,end){
 const right=end.map(([x,y])=>[length-x,y]);
 return 'M'+start[0].join(' ')+' L'+right.map(p=>p.join(' ')).join(' L')+' L'+start.slice().reverse().map(p=>p.join(' ')).join(' L')+'Z';
}
export function liverpoolRails({x,y,w,h},{a,m,j,f,round},theme={id:"liverpool",apron:true,edge:"#103b30",highlight:"#a3d8b8",seam:"#080f0d"}){
  const X=x+w,Y=y+h,C=x+w/2;
  // Local rails join the same jaw endpoints as the physics: no bowing into
  // the mouth or straightening the diagonal corner edge to screen pixels.
  const segment=(length,start,end)=>{
    const d=round?roundedRailPath(length,start.points,end.points):
      'M0 0 H'+length+' L'+(length+end.dx)+' '+(-end.depth)+' L'+start.dx+' '+(-start.depth)+'Z';
    const outerStart=start.dx+1.8,outerEnd=length+end.dx-1.8;
    return (theme.apron?'<path d="M'+outerStart+' -11 H'+outerEnd+' L'+(outerEnd+2.6)+' -20.6 Q'+(outerEnd+2.9)+' -24 '+(outerEnd+.5)+' -24 H'+(outerStart-.5)+' Q'+(outerStart-2.9)+' -24 '+(outerStart-2.6)+' -20.6Z" fill="url(#liverpool-apron)" stroke="#141917" stroke-width=".5"/>'+
      '<path d="M'+(outerStart-1.6)+' -20.8 H'+(outerEnd+1.6)+' M'+(outerStart-1.1)+' -18.3 H'+(outerEnd+1.1)+'" stroke="#909990" stroke-opacity=".55" stroke-width=".42"/>':'')+
      '<path data-'+theme.id+'-cushion="1" d="'+d+'" fill="url(#'+theme.id+'-cushion)" stroke="' +theme.edge+ '" stroke-width=".46" stroke-linejoin="round"/>'+
      '<path d="'+d+'" fill="url(#clothWeave)" opacity=".35"/>'+
      '<path d="M1 -.75 H'+(length-1)+'" stroke="' +theme.highlight+ '" stroke-opacity=".24" stroke-width=".62" stroke-linecap="round"/>'+
      '<path d="M'+(outerStart+2)+' -11.2 H'+(outerEnd-2)+'" stroke="' +theme.seam+ '" stroke-opacity=".7" stroke-width=".78"/>';
  };
  const nose=(plan,offset)=>plan?.points.map(([x,y])=>[x-offset,y]);
  const corner={dx:(f-j)*Math.SQRT1_2,depth:(f+j)*Math.SQRT1_2,points:nose(round?.corner[0],a)};
  const middle={dx:f,depth:j,points:nose(round?.middle[1],m)};
  const end=p=>({...p,dx:-p.dx});
  const long=C-m-x-a,left=segment(long,corner,end(middle)),right=segment(long,middle,end(corner)),short=segment(h-2*a,corner,end(corner));
  return '<g pointer-events="none"><g transform="translate('+(x+a)+' '+y+')">'+left+'</g><g transform="translate('+(C+m)+' '+y+')">'+right+'</g>'+
    '<g transform="translate('+(x+a)+' '+Y+') scale(1 -1)">'+left+'</g><g transform="translate('+(C+m)+' '+Y+') scale(1 -1)">'+right+'</g>'+
    '<g transform="translate('+x+' '+(Y-a)+') rotate(-90)">'+short+'</g><g transform="translate('+X+' '+(y+a)+') rotate(90)">'+short+'</g></g>';
}

export function liverpoolPocket(g){
  // Keep the leather bracket and the outer well visibly distinct from the
  // playable mouth. The thin highlights do not paint the whole receiver.
  return '<path data-pocket-surface="1" d="'+g.cavity+'" fill="url(#liverpool-well)" stroke="#18211e" stroke-width=".42"/>'+
    '<path d="'+g.wall+'" fill="url(#liverpool-leather)" opacity=".60" pointer-events="none"/>'+
    '<path d="'+g.rim+'" fill="none" stroke="#292b25" stroke-width="'+(g.middle?3.6:4.4)+'" stroke-linecap="round"/>'+
    '<path d="'+g.rim+'" fill="none" stroke="url(#liverpool-bracket)" stroke-width="'+(g.middle?2.4:3.1)+'" stroke-linecap="round" pointer-events="none"/>'+
    '<path d="'+g.edge+'" fill="none" stroke="#667160" stroke-opacity=".71" stroke-width=".56" pointer-events="none"/>'+
    '<path d="'+g.rim+'" fill="none" stroke="#a48c6a" stroke-opacity=".44" stroke-dasharray=".65 1.65" stroke-width=".48" pointer-events="none"/>';
}


export function tableDecor(model,markup){
  return `<g data-table-decor="${model}"${model!=='standard'?' display="none"':''}>${markup}</g>`;
}
export function setTableModel(svg,model){
  for(const node of svg.querySelectorAll('[data-table-decor]')){
    if(node.dataset.tableDecor===model)node.removeAttribute('display');
    else node.setAttribute('display','none');
  }
  for(const node of svg.querySelectorAll('[data-table-sight]')){
    if(model!=='standard')node.setAttribute('display','none');
    else node.removeAttribute('display');
  }
  for(const node of svg.querySelectorAll('[data-table-match-extra]')){
    if(model==='match-tv')node.setAttribute('display','none');else node.removeAttribute('display');
  }
  svg.dataset.tableModel=model;
}
