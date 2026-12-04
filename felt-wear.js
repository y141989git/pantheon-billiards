// Fixed visual wear only. The table's physical dimensions, pocket shapes,
// cloth drag and mat orientation do not depend on these artwork layers.
const levels=Object.freeze({
 clean:{polish:0,marks:0,mouths:'0',label:'Новое · без следов игры'},
 worn:{polish:.84,marks:.35,mouths:'.48',label:'Чуть потёртое · слегка выбеленные дорожки и редкие точки'},
 // Retain the old saved ID, but depict heavy wear, not cigarette damage.
 burned:{polish:1,marks:.81,mouths:'.95',label:'В хлам · белые точки от ударов и накатанные дорожки к угловым лузам'}
});
export function feltWearStyle(level){return levels[level]??levels.clean;}

const number=x=>x.toFixed(2);
function fractions(i,salt){
 let n=Math.imul(i+1,0x45d9f3b)^Math.imul(salt,0x27d4eb2d);
 n=Math.imul(n^(n>>>16),0x45d9f3b);
 return ((n^(n>>>16))>>>0)/4294967296;
}

export function feltWearDefs(){
 return '<defs><radialGradient id="clothPolish" gradientTransform="translate(0 .21) scale(1 .60)"><stop stop-color="#f8efcd" stop-opacity=".29"/><stop offset=".48" stop-color="#e2e8c4" stop-opacity=".16"/><stop offset="1" stop-opacity="0"/></radialGradient><linearGradient id="wearFiber" x1="0" x2="1"><stop stop-color="#fff5d5" stop-opacity="0"/><stop offset=".36" stop-color="#fff5d5" stop-opacity=".76"/><stop offset=".73" stop-color="#f4e3b8" stop-opacity=".58"/><stop offset="1" stop-color="#f4e3b8" stop-opacity="0"/></linearGradient></defs>';
}

export function feltWearMarkup({x,y,w,h}){
 const spots=[[.24,.48,.07,.07,-8],[.49,.54,.07,.10,11],[.72,.47,.07,.09,8],[.82,.38,.04,.05,-17]];
 const fibers=spots.flatMap(([fx,fy,fw,fh,angle])=>Array.from({length:13},(_,i)=>{
  const ox=x+w*(fx+((i*643)%100)/100*fw-fw/2),oy=y+h*(fy+((i*379)%100)/100*fh-fh/2);
  const length=2+(i*957%23)*.41;
  return `<path d="M${ox.toFixed(2)} ${oy.toFixed(2)}q${(length*.54).toFixed(2)} ${(.75-i%4*.45).toFixed(2)} ${length.toFixed(2)} -.2" transform="rotate(${angle+i%5} ${ox.toFixed(2)} ${oy.toFixed(2)})" stroke-width="${i%5===0?'.65':'.38'}" stroke-linecap="round" stroke="url(#wearFiber)" opacity="${.52+(i%4)*.1}" fill="none"/>`;
 })).join('');
 const fade=(a,b,c,d,rotation,opacity)=>`<ellipse cx="${x+w*a}" cy="${y+h*b}" rx="${w*c}" ry="${h*d}" transform="rotate(${rotation} ${x+w*a} ${y+h*b})" fill="url(#clothPolish)" opacity="${opacity}"/>`;
 // The marks are fixed across frames and colors. Use slightly irregular
 // pale ellipses, in clusters around common strike areas and scattered
 // over the rest of the cloth. No dark holes, circles or chalk splatter.
 const dots=(count,start)=>Array.from({length:count},(_,j)=>{
  const i=start+j,u=fractions(i,1),v=fractions(i,2),z=fractions(i,3);
  const clustered=i%3===0,side=fractions(i,5)<.5?.24:.74;
  const px=x+w*(clustered?side+(u-.5)*.23:.046+.908*u);
  const py=y+h*(clustered?.50+(v-.5)*.51:.068+.864*v);
  const r=.34+1.6*z*z,aspect=.5+.38*fractions(i,9);
  return `<ellipse cx="${number(px)}" cy="${number(py)}" rx="${number(r)}" ry="${number(r*aspect)}" transform="rotate(${number(180*fractions(i,13))} ${number(px)} ${number(py)})" fill="${i%5===0?'#eadfc5':'#fdf8e8'}" opacity="${number(.2+.58*z)}"/>`;
 }).join('');
 const cornerPaths=[[0,0],[1,0],[0,1],[1,1]].map(([right,bottom],k)=>{
  const px=u=>number(x+w*(right?1-u:u)),py=v=>number(y+h*(bottom?1-v:v));
  const lane=Array.from({length:8},(_,i)=>{
   const d=i-3.5,veering=(k+i)%3===0;
   return `<path d="M${px(.015+.0013*i)} ${py(.013+.006*i)} Q${px(.080+.004*d)} ${py(.100+.009*d)} ${px(.19+.010*d)} ${py((veering?.24:.32)+.012*d)}" stroke="url(#wearFiber)" stroke-width="${number(.72+fractions(i,2+k)*1.5)}" opacity="${number(.22+.39*fractions(i,5+k))}"/>`;
  }).join('');
  return `<g data-felt-corner-lane="${k}">${lane}</g>`;
 }).join('');
 return `<g id="clothWear" pointer-events="none" aria-hidden="true">${fade(.25,.51,.28,.18,-7,1)}${fade(.72,.49,.25,.23,5,.82)}<g data-felt-wear-fibers="">${fibers}</g><g data-felt-light-marks="" opacity=".42">${dots(27,0)}</g><g data-felt-heavy-marks="" display="none">${dots(115,27)}<g opacity=".79" fill="none" stroke-linecap="round">${cornerPaths}</g></g></g>`;

}

export function applyFeltWear(board,prefix,level){
 const state=feltWearStyle(level),wear=board.querySelector('#'+prefix+'clothWear');
 if(wear){
  wear.style.display=state.polish?'':'none';
  wear.style.opacity=String(Math.min(1,state.polish));
  wear.querySelector('[data-felt-wear-fibers]')?.setAttribute('opacity',state.marks);
  const heavy=wear.querySelector('[data-felt-heavy-marks]');
  if(heavy){if(level==='burned')heavy.removeAttribute('display');else heavy.setAttribute('display','none');}
 }
 board.dataset.clothWear=level;
 board.querySelector('[data-pocket-felt-wear]')?.setAttribute('opacity',state.mouths);
}
