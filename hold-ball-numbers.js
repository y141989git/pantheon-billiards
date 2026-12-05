import {keyCodeFor} from './user-hotkeys.js?v=269';
const textEntry='input,textarea,select,[contenteditable]:not([contenteditable=false]),[role=textbox]';
const numberScaleKey='onbill-above-ball-number-scale-v1';
const numberScales=[.85,1,1.25,1.5];
const ns='http://www.w3.org/2000/svg';
const svgEl=(tag,attrs={})=>{
 const node=document.createElementNS(ns,tag);
 for(const [key,value] of Object.entries(attrs))node.setAttribute(key,value);
 return node;
};
// Small unboxed labels clear neighbouring balls and other labels.
export function placeCoachNumbers(balls,bounds,fontSize=7){
 const out=[],dirs=[0,-.65,.65,-1.25,1.25,-1.90,1.90,-2.55,2.55,Math.PI];
 const dist=(x,y,b)=>Math.hypot(x-b.x,y-b.y);
 for(const ball of balls){
  let choice=null;
  const halfWidth=fontSize*(ball.text.length>1?.66:.36),halfHeight=fontSize*.50;
  search:for(const gap of [0,4,9,15,23,33,44,59,76].map(g=>g+halfHeight+1.5))for(const offset of dirs){
   const a=offset-Math.PI/2,d=ball.r+gap,x=ball.x+Math.cos(a)*d,y=ball.y+Math.sin(a)*d;
   if(bounds&&(x<bounds.x+halfWidth||y<bounds.y+halfHeight||
      x>bounds.x+bounds.width-halfWidth||y>bounds.y+bounds.height-halfHeight))continue;
   if(balls.some(b=>Math.hypot(Math.max(0,Math.abs(x-b.x)-halfWidth),Math.max(0,Math.abs(y-b.y)-halfHeight))<b.r+1)||
      out.some(b=>dist(x,y,b)<8.7||Math.abs(x-b.x)<halfWidth+b.halfWidth+1&&Math.abs(y-b.y)<halfHeight+b.halfHeight+1))continue;
   choice={x,y,ball,halfWidth,halfHeight};break search;
  }
  if(choice)out.push(choice);
 }
 return out;
}
export function mountBallNumbers({matches,isActive}){
 const root=document.documentElement;
 let held='',coachActive=false,coachLayer=null,frame=0,last='';
 const observers=new MutationObserver(scheduleCoach);
 const sizeInput=document.getElementById('labAboveBallNumberSize');
 let numberScale=1;
 try{
  const saved=Number(localStorage.getItem(numberScaleKey));
  if(numberScales.includes(saved))numberScale=saved;
 }catch{}
 if(sizeInput){
  sizeInput.value=String(numberScale);
  sizeInput.addEventListener('change',()=>{
   const next=Number(sizeInput.value);
   numberScale=numberScales.includes(next)?next:1;
   try{localStorage.setItem(numberScaleKey,String(numberScale));}catch{}
   scheduleCoach();
  });
 }
 function updateNumberSize(svg=document.getElementById('labTable')){
  const reference=svg?.querySelector('[data-pocket-number]');
  const pocketFont=reference?parseFloat(getComputedStyle(reference).fontSize):0;
  const fontSize=(pocketFont||8.5)*numberScale;
  svg?.style.setProperty('--onbill-above-ball-number-size',fontSize+'px');
  return fontSize;
 }
 function scheduleCoach(){if(coachActive&&!frame)frame=requestAnimationFrame(paintCoach);}
 function paintCoach(){
  frame=0;if(!coachActive||!coachLayer)return;
  const svg=coachLayer.ownerSVGElement;
  const view=svg.viewBox.baseVal;
  const base=svg.getScreenCTM()?.inverse();
  if(!base||!view.width)return;
  // Read the same numbered groups used by held Y, including live scales.
  const balls=[...svg.querySelectorAll('[data-peek-ball-number]')].flatMap(label=>{
   const g=label.closest('[data-ball]')??label.parentElement;
   if(!g.getClientRects().length||getComputedStyle(g).visibility==='hidden'||getComputedStyle(g).display==='none')return [];
   const matrix=g.getScreenCTM();if(!matrix)return [];
   const transform=base.multiply(matrix),text=label.textContent.trim();
   const face=g.querySelector('circle[stroke][r]');
   return text?[{x:transform.e,y:transform.f,r:(Number(face?.getAttribute('r'))||6.5)*Math.hypot(transform.a,transform.b),text}]:[];
  });
  const fontSize=updateNumberSize(svg);
  const result=placeCoachNumbers(balls,view,fontSize);
  const signature=JSON.stringify([fontSize,...result.map(({x,y,ball})=>[x,y,ball.x,ball.y,ball.r,ball.text])]);
  if(signature===last)return;
  const wasEmpty=!coachLayer.children.length;
  last=signature;
  coachLayer.replaceChildren(...result.map(({x,y,ball})=>{
   const group=svgEl('g',{transform:'translate('+x+' '+y+')','data-coach-ball-number':ball.text});
   const badge=svgEl('g',{class:'coachBallNumberBadge'});
   if(wasEmpty)badge.classList.add('coachBallNumberEnter');
   badge.style.setProperty('--from-x',(ball.x-x)+'px');
   badge.style.setProperty('--from-y',(ball.y-y+3)+'px');
   const text=svgEl('text');text.textContent=ball.text;
   text.style.fontSize=fontSize+'px';
   badge.append(text);group.append(badge);return group;
  }));
 }
 function syncCoachNumbers(active){
  if(coachActive===Boolean(active))return;
  coachActive=Boolean(active);
  observers.disconnect();cancelAnimationFrame(frame);frame=0;last='';
  coachLayer?.remove();coachLayer=null;
  if(!coachActive)return;
  const svg=document.getElementById('labTable');
  if(!svg){coachActive=false;return;}
  coachLayer=svgEl('g',{'data-coach-ball-numbers':'','aria-hidden':'true','pointer-events':'none'});
  svg.append(coachLayer);
  for(const ball of svg.querySelectorAll('[data-ball]')){
   observers.observe(ball,{attributes:true,attributeFilter:['transform','style','display','visibility']});
  }
  observers.observe(svg,{attributes:true,attributeFilter:['viewBox','data-pocket-labels']});
  scheduleCoach();
 }

 const hide=()=>{held='';root.removeAttribute('data-onbill-ball-numbers');};
 document.addEventListener('keydown',e=>{
  if(e.key==='Escape'){hide();return;}
  if(held||e.repeat||e.defaultPrevented||e.isComposing||e.altKey||e.ctrlKey||e.metaKey||e.shiftKey||
     !isActive()||!matches(e)||e.target?.closest?.(textEntry)||
     document.querySelector('dialog[open],[role="dialog"]:not([hidden])'))return;
  held=keyCodeFor(e);
  if(!held)return;
  updateNumberSize();
  root.setAttribute('data-onbill-ball-numbers','');
  e.preventDefault();
 },true);
 document.addEventListener('keyup',e=>{if(held&&keyCodeFor(e)===held)hide();},true);
 document.addEventListener('focusin',e=>{if(e.target?.closest?.(textEntry+',dialog,[role="dialog"]'))hide();},true);
 document.addEventListener('visibilitychange',hide);
 document.addEventListener('fullscreenchange',hide);
 document.addEventListener('onbill:hotkeys-changed',hide);
 window.addEventListener('blur',hide);window.addEventListener('hashchange',hide);
 window.addEventListener('resize',scheduleCoach);
 return Object.assign(hide,{syncCoachNumbers});
}
