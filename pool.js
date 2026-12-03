import {emptyBallSpot,isNewBallKey} from './table-session.js?v=127';
import {clothNapDef} from './cloth-nap.js?v=122';
// WPA 9-foot nominal playing surface; independent coordinate scale from pyramid.
export const poolEquipment=Object.freeze({length:2540,width:1270,diameter:57.15,corner:114.3,side:127,diamond:317.5,rail:165,cushion:50.8});
export const poolField=Object.freeze({x:52,y:53,w:684,h:342});
export const poolScale=poolField.w/poolEquipment.length,poolRadius=poolEquipment.diameter*poolScale/2;
export const poolColors=['#edc52b','#2362be','#d72c31','#663899','#ef8428','#21834c','#81243d','#191d25'];
export const poolKeys=Array.from({length:16},(_,i)=>i);
export function poolBall(n,r=poolRadius,uid='ball'){
 if(!Number.isInteger(n)||n<0||n>15)throw Error('Pool ball number 0–15');
 const color=n===0?'#fffdf4':poolColors[(n-1)%8],stripe=n>=9,clip=uid+'-clip';
 return `<defs><clipPath id="${clip}"><circle r="${r}"/></clipPath></defs><circle r="${r}" fill="${stripe?'#fffdf4':color}" stroke="#102939" stroke-opacity=".4" stroke-width="${r*.06}"/>${stripe?`<rect x="${-r}" y="${-r*.56}" width="${2*r}" height="${1.12*r}" fill="${color}" clip-path="url(#${clip})"/>`:''}${n?`<circle r="${r*.43}" fill="#fffdf8"/><text y="${r*.16}" font-size="${r*.58}" text-anchor="middle" fill="#19222a" font-family="system-ui,sans-serif" font-weight="700">${n}</text>${n===6||n===9?`<path d="M${-r*.15} ${r*.23}H${r*.15}" stroke="#19222a" stroke-width="${r*.055}"/>`:''}`:[[-.38,-.37],[.41,-.27],[.05,.44],[-.47,.31],[.05,-.05]].map(([x,y])=>`<circle cx="${r*x}" cy="${r*y}" r="${r*.085}" fill="#c93236"/>`).join('')}<ellipse cx="${-r*.33}" cy="${-r*.57}" rx="${r*.24}" ry="${r*.11}" fill="white" opacity=".5"/>`;
}
export function poolTableMarkup(){
 const {x,y,w,h}=poolField,X=x+w,Y=y+h,C=x+w/2,a=poolEquipment.corner*poolScale/Math.SQRT2,m=poolEquipment.side*poolScale/2,b=poolEquipment.cushion*poolScale,k=b/Math.tan(38*Math.PI/180),q=b/Math.tan(76*Math.PI/180),rail=poolEquipment.rail*poolScale,d=93.6625*poolScale;
 const corner=`<path d="M${a} 0 L${a-k} ${-b} Q5 -40 -18 -29 Q-38 -18 -29 3 L${-b} ${a-k} L0 ${a}Z" fill="#25272b" stroke="#181d21" stroke-width="1.5"/><path d="M${a-k} ${-b} Q5 -30 -13 -21 Q-29 -11 -21 5 L${-b} ${a-k}" fill="none" stroke="#4d4d50" stroke-width="5"/>`;
 const side=`<path d="M${-m} 0 L${-m-q} ${-b} Q${-m-8} -40 0 -40 Q${m+8} -40 ${m+q} ${-b} L${m} 0 Q0 9 ${-m} 0Z" fill="#25272b" stroke="#181d21" stroke-width="1.5"/><path d="M${-m-q} ${-b} Q${-m-8} -36 0 -36 Q${m+8} -36 ${m+q} ${-b}" fill="none" stroke="#4d4d50" stroke-width="5"/>`;
 const top=`<path d="M${x+a} ${y}H${C-m}L${C-m-q} ${y-b}H${x+a-k}Z M${C+m} ${y}H${X-a}L${X-a+k} ${y-b}H${C+m+q}Z" fill="#43acd0" stroke="#124960" stroke-width="1.2"/>`;
 const left=`<path d="M${x} ${y+a}V${Y-a}L${x-b} ${Y-a+k}V${y+a-k}Z" fill="#43acd0" stroke="#124960" stroke-width="1.2"/>`;
 const diamond=(cx,cy)=>`<path d="M${cx} ${cy-2.8}l1.6 2.8 -1.6 2.8 -1.6 -2.8Z" fill="#f3f1e7" stroke="#49332b" stroke-width=".65"/>`;
 return `<defs><linearGradient id="poolWood" x2="0" y2="1"><stop stop-color="#793b2d"/><stop offset=".5" stop-color="#462821"/><stop offset="1" stop-color="#824637"/></linearGradient><pattern id="poolGrain" width="93" height="9" patternUnits="userSpaceOnUse"><path d="M0 1Q30 4 55 1T93 2M0 6Q30 3 65 7T93 5" fill="none" stroke="#c36b4c" stroke-opacity=".28" stroke-width="1.2"/></pattern><linearGradient id="poolCloth" x2=".18" y2="1"><stop stop-color="#2c97bc"/><stop offset="1" stop-color="#217fa5"/></linearGradient>${clothNapDef('poolClothNap','pool')}</defs><rect x="${x-rail}" y="${y-rail}" width="${w+2*rail}" height="${h+2*rail}" rx="30" fill="url(#poolWood)" stroke="#38231d" stroke-width="1.3"/><rect x="${x-rail}" y="${y-rail}" width="${w+2*rail}" height="${h+2*rail}" rx="30" fill="url(#poolGrain)"/><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="url(#poolCloth)"/><rect data-cloth-nap="pool" x="${x}" y="${y}" width="${w}" height="${h}" fill="url(#poolClothNap)" pointer-events="none"/>`+
 Array.from({length:7},(_,i)=>`<path d="M${x+(i+1)*w/8} ${y}V${Y}" stroke="#bce9f5" stroke-width=".9" opacity=".43"/>`).join('')+
 Array.from({length:3},(_,i)=>`<path d="M${x} ${y+(i+1)*h/4}H${X}" stroke="#bce9f5" stroke-width=".9" opacity=".43"/>`).join('')+
 [[x,y,1,1],[X,y,-1,1],[x,Y,1,-1],[X,Y,-1,-1]].map(([px,py,sx,sy])=>`<g transform="translate(${px} ${py}) scale(${sx} ${sy})">${corner}</g>`).join('')+
 `<g transform="translate(${C} ${y})">${side}</g><g transform="translate(${C} ${Y}) scale(1 -1)">${side}</g>${top}<g transform="translate(0 ${y+Y}) scale(1 -1)">${top}</g>${left}<g transform="translate(${x+X} 0) scale(-1 1)">${left}</g>`+
 [1,2,3,5,6,7].flatMap(i=>[y-d,Y+d].map(py=>{const px=x+i*w/8;return diamond(px,py)+`<text x="${px-12}" y="${py+4}" fill="#efd9cc" font-size="12" text-anchor="middle">${i<4?i:8-i}</text>`;})).join('')+
 [1,2,3].flatMap(i=>[x-d,X+d].map(px=>{const py=y+i*h/4;return diamond(px,py)+`<text x="${px}" y="${py-10}" fill="#efd9cc" font-size="12" text-anchor="middle">${i}</text>`;})).join('')+'<g id="poolGhosts"></g><g id="poolObjects"></g>';
}
export function poolLayoutPreview(){const x=poolField.x+poolField.w/2,y=poolField.y+poolField.h*.75;return {0:[x,y-8*2*poolRadius],3:[x,y]};}
export function mountPool(){
 const $=id=>document.getElementById(id),svg=$('poolTable'),palette=$('poolPalette'),ns='http://www.w3.org/2000/svg';let selected=0,balls=poolLayoutPreview(),reference=true,grid=true;
 svg.innerHTML=poolTableMarkup();const base=svg.innerHTML;
 function draw(){const g=svg.querySelector('#poolObjects'),ghost=svg.querySelector('#poolGhosts');ghost.innerHTML=reference?Array.from({length:7},(_,i)=>`<circle cx="${balls[3][0]}" cy="${balls[3][1]-(i+1)*2*poolRadius}" r="${poolRadius}" fill="#bce9f5" opacity=".27"/>`).join('')+`<circle cx="${balls[3][0]}" cy="${balls[3][1]}" r="${poolRadius*5.2}" fill="#bce9f5" opacity=".16"/>`:'';g.innerHTML=Object.entries(balls).map(([n,[x,y]])=>`<g transform="translate(${x} ${y})" data-pool-ball="${n}">${poolBall(Number(n),poolRadius,'on-table-'+n)}</g>`).join('');for(const b of palette.children)b.setAttribute('aria-pressed',String(Number(b.dataset.ball)===selected));$('poolSelection').textContent=selected===0?'Биток':'Шар №'+selected;}
 for(const n of poolKeys){const b=document.createElement('button');b.type='button';b.dataset.ball=n;b.setAttribute('aria-label',n?'Выбрать шар '+n:'Выбрать биток');b.innerHTML=`<svg viewBox="-16 -16 32 32" aria-hidden="true">${poolBall(n,14,'palette-'+n)}</svg><span>${n||'Биток'}</span>`;b.onclick=()=>{selected=n;draw()};palette.append(b);}
 svg.addEventListener('click',e=>{const old=e.target.closest('[data-pool-ball]');if(old){selected=Number(old.dataset.poolBall);draw();return;}const p=new DOMPoint(e.clientX,e.clientY).matrixTransform(svg.getScreenCTM().inverse()),r=poolRadius,{x,y,w,h}=poolField;if(p.x<x+r||p.x>x+w-r||p.y<y+r||p.y>y+h-r)return;if(Object.entries(balls).some(([n,q])=>Number(n)!==selected&&Math.hypot(q[0]-p.x,q[1]-p.y)<2*r)){ $('poolSelection').textContent='Шары не должны пересекаться';return;}balls[selected]=[p.x,p.y];reference=false;draw();});
 document.addEventListener('keydown',e=>{
  if($('poolPanel').hidden||$('poolWorkspace').hidden||!isNewBallKey(e)||e.defaultPrevented||e.repeat||e.isComposing||e.altKey||e.ctrlKey||e.metaKey||e.shiftKey||e.target?.closest?.('input,textarea,select,[contenteditable]:not([contenteditable=false])')||document.querySelector('dialog[open]'))return;
  e.preventDefault();const n=poolKeys.find(id=>!Object.hasOwn(balls,id));
  if(n===undefined){$('poolSelection').textContent='Все шары уже на столе';return;}
  const p=emptyBallSpot(poolField,poolRadius,balls,n===0?[poolField.x+poolField.w/4,poolField.y+poolField.h/2]:undefined);
  if(p){balls[n]=[p.x,p.y];selected=n;reference=false;draw();}
 });
 $('poolRemove').onclick=()=>{delete balls[selected];reference=false;draw()};$('poolClear').onclick=()=>{balls={};reference=false;draw()};$('poolReference').onclick=()=>{balls=poolLayoutPreview();reference=true;draw()};draw();
}
