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
    <rect data-table-lamp="1" x="${x}" y="${y}" width="${w}" height="${h}" fill="url(#overheadLight)"/>
  </g>`;
}

export function liverpoolRails({x,y,w,h},a,m,r,rm,flare){
  const X=x+w,Y=y+h,C=x+w/2;
  // Each segment is drawn locally: +Y points onto the playing surface.
  const segment=(length,start,end)=>{
    // A middle jaw recedes from the 82 mm throat as it goes into the
    // pocket. Extending the rail into that opening narrowed it visually.
    const tipStart=(start.middle?1:-1)*start.round,tipEnd=length+(end.middle?-1:1)*end.round;
    const lipStart=(start.middle?1:-1)*start.flare,lipEnd=length+(end.middle?-1:1)*end.flare;
    const d=`M0 0 H${length} Q${tipEnd} 0 ${length+(tipEnd-length)*1.3} -2.5
      L${lipEnd} -12 H${lipStart} L${tipStart*1.3} -2.5 Q${tipStart} 0 0 0Z`;
    const outerStart=lipStart+(start.middle?2.2:0),outerEnd=lipEnd-(end.middle?2.2:0);
    return `<path d="M${outerStart} -11 H${outerEnd} L${outerEnd+2.6} -20.6 Q${outerEnd+2.9} -24 ${outerEnd+.5} -24
      H${outerStart-.5} Q${outerStart-2.9} -24 ${outerStart-2.6} -20.6Z" fill="url(#liverpool-apron)" stroke="#141917" stroke-width=".5"/>
      <path d="M${outerStart-1.6} -20.8 H${outerEnd+1.6} M${outerStart-1.1} -18.3 H${outerEnd+1.1}" stroke="#909990" stroke-opacity=".55" stroke-width=".42"/>
      <path data-liverpool-cushion="1" d="${d}" fill="url(#liverpool-cushion)" stroke="#103b30" stroke-width=".5" stroke-linejoin="round"/>
      <path d="${d}" fill="url(#clothWeave)" opacity=".35"/>
      <path d="M1 -.75 H${length-1}" stroke="#a3d8b8" stroke-opacity=".24" stroke-width=".62" stroke-linecap="round"/>
      <path d="M${outerStart+2} -11.2 H${outerEnd-2}" stroke="#080f0d" stroke-opacity=".7" stroke-width=".78"/>
      <path d="M0 -.3 Q${tipStart} -.3 ${tipStart*1.3} -2.5 L${lipStart} -11.6
       M${length} -.3 Q${tipEnd} -.3 ${length+(tipEnd-length)*1.3} -2.5 L${lipEnd} -11.6"
       fill="none" stroke="#a2c6ad" stroke-opacity=".42" stroke-width=".65" stroke-linecap="round"/>`;
  };
  const corner={round:r,flare:a-4},middle={round:rm,flare,middle:true};
  const long=C-m-x-a,left=segment(long,corner,middle),right=segment(long,middle,corner),short=segment(h-2*a,corner,corner);
  return `<g pointer-events="none">
    <g transform="translate(${x+a} ${y})">${left}</g><g transform="translate(${C+m} ${y})">${right}</g>
    <g transform="translate(${x+a} ${Y}) scale(1 -1)">${left}</g><g transform="translate(${C+m} ${Y}) scale(1 -1)">${right}</g>
    <g transform="translate(${x} ${Y-a}) rotate(-90)">${short}</g><g transform="translate(${X} ${y+a}) rotate(90)">${short}</g>
  </g>`;
}

export function liverpoolPocket(g){
  // Same projected throat as standard; leather lips, lip seams and shadow
  // separate the rounded back seat from the diagonal/straight playing mouth.
  return `<path data-pocket-surface="1" d="${g.cavity}" fill="url(#liverpool-well)" stroke="#0a1512" stroke-width=".7"/>
    <path d="${g.wall}" fill="url(#liverpool-leather)" opacity=".74" pointer-events="none"/>
    <path d="${g.rim}" fill="none" stroke="#141917" stroke-width="6.3" stroke-linecap="round"/>
    <path d="${g.rim}" fill="none" stroke="url(#liverpool-bracket)" stroke-width="5.1" stroke-linecap="round" pointer-events="none"/>
    <path d="${g.rim}" fill="none" stroke="#1b211d" stroke-width="2.9" stroke-linecap="round" pointer-events="none"/>
    <path d="${g.rim}" fill="none" stroke="#a48c6a" stroke-opacity=".48" stroke-dasharray=".65 1.65" stroke-width=".55" pointer-events="none"/>`;
}

export function tableDecor(model,markup){
  return `<g data-table-decor="${model}"${model===liverpoolModel?' display="none"':''}>${markup}</g>`;
}
export function setTableModel(svg,model){
  for(const node of svg.querySelectorAll('[data-table-decor]')){
    if(node.dataset.tableDecor===model)node.removeAttribute('display');
    else node.setAttribute('display','none');
  }
  for(const node of svg.querySelectorAll('[data-table-sight]')){
    if(model===liverpoolModel)node.setAttribute('display','none');
    else node.removeAttribute('display');
  }
  svg.dataset.tableModel=model;
}
