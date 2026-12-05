const SAFE_ID=/^[a-z0-9][a-z0-9-]{0,80}$/i;
const COLORS={red:'#bc3127',yellow:'#e9bf29',white:'#f6edc6'};
const W=3.5,H=1.75;
export function videoBallColor(color){
 if(Object.hasOwn(COLORS,color))return color;
 if(typeof color!=='string'||!/^#[0-9a-f]{6}$/i.test(color))return null;
 const [r,g,b]=[1,3,5].map(i=>parseInt(color.slice(i,i+2),16));
 return r-b>75&&g-b>50?'yellow':r-g>48&&r-b>48?'red':'white';
}
function localPhoto(path){
 return typeof path==='string'&&/^(?:\.\/)?(?:[\w-]+\/)*[\w-]+\.(?:jpg|jpeg|png|webp)$/i.test(path)?path:null;
}
export function normalizeVideoExercises(data){
 if(!Array.isArray(data))return [];
 const seen=new Set(),out=[];
 for(const a of data){
  if(!a||!SAFE_ID.test(a.id??'')||seen.has(a.id)||typeof a.title!=='string'||typeof a.source!=='string'||
   typeof a.timestamp!=='string'||!Array.isArray(a.balls)||a.balls.length<1||a.balls.length>16)continue;
  const ids=new Set(),balls=[];
  for(const b of a.balls){
   if(!b||!SAFE_ID.test(b.id??'')||ids.has(b.id)||![b.x,b.y].every(Number.isFinite)||b.x<0||b.x>W||b.y<0||b.y>H)break;
   ids.add(b.id);balls.push({...b,color:videoBallColor(b.color)??(b.id===a.striker?'yellow':'white')});
  }
  if(balls.length!==a.balls.length||!ids.has(a.striker))continue;
  seen.add(a.id);out.push({...a,balls,photo:localPhoto(a.photo)});
 }
 return out;
}
const el=(name,text)=>{const a=document.createElement(name);if(text!==undefined)a.textContent=text;return a;};
const ns='http://www.w3.org/2000/svg';
function art(name,attr){const a=document.createElementNS(ns,name);for(const [k,v] of Object.entries(attr))a.setAttribute(k,v);return a;}
function diagram(a){
 const svg=art('svg',{viewBox:'-.13 -.13 3.76 2.01',role:'img','aria-label':'Схема расстановки: '+a.balls.length+' шаров'});
 svg.append(art('rect',{x:-.12,y:-.12,width:3.74,height:1.99,rx:.09,fill:'#51352c'}),art('rect',{x:0,y:0,width:W,height:H,fill:'#278463'}));
 for(const x of [0,W/2,W])for(const y of [0,H])svg.append(art('circle',{cx:x,cy:y,r:.045,fill:'#101d19'}));
 for(const b of a.balls)svg.append(art('circle',{cx:b.x,cy:b.y,r:.034,fill:COLORS[b.color],stroke:'#17271e','stroke-width':.006}));
 return svg;
}
export function mountVideoExercises(root,data,load){
 const grid=root.querySelector('.videoExercisesGrid'),empty=root.querySelector('.videoExercisesEmpty');
 const cards=normalizeVideoExercises(data);empty.hidden=cards.length>0;
 grid.replaceChildren(...cards.map(a=>{
  const card=el('article');card.className='videoExerciseCard';card.id='video-exercise-'+a.id;
  const picture=el('figure');picture.append(diagram(a));
  const cap=el('figcaption','Реконструкция положения');picture.append(cap);
  if(a.photo){
   const img=el('img');img.alt='Стоп-кадр: '+a.title;img.decoding='async';
   img.addEventListener('load',()=>{picture.querySelector('svg').hidden=true;picture.querySelector('svg').style.display='none';img.hidden=false;cap.textContent='Стоп-кадр до удара';});
   img.addEventListener('error',()=>img.remove());img.hidden=true;img.src=a.photo;picture.prepend(img);
  }
  const title=el('h2',a.title),src=el('p',a.source+' · '+a.timestamp),note=el('p',a.balls.length+' шаров · восстановлены по кадру');
  const button=el('button','Открыть в симуляторе');button.type='button';button.dataset.videoExercise=a.id;
  const status=el('p');status.setAttribute('role','status');
  button.onclick=()=>{if(!load(a))status.textContent='Не удалось перенести позицию.';};
  card.append(picture,title,src,note,button,status);return card;
 }));
}
