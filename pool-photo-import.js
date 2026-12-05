import {poolField,poolRadius} from './pool-geometry.js?v=1';

const MAX_BYTES=35*1024*1024;
const colors=['жёлтый','синий','красный','фиолетовый','оранжевый','зелёный','бордовый'];
const ballName=n=>n===0?'Биток':n===8?'8 · чёрный':n+' · '+colors[n<8?n-1:n-9]+' '+(n<8?'сплошной':'полосатый');
const edgeName=['верхний левый','верхний правый','нижний правый','нижний левый'];
const safe=n=>Number.isFinite(n);
export function poolPhotoPoint(x,y,corners){
 if(corners?.length!==4||!safe(x)||!safe(y)||corners.some(p=>!safe(p.x)||!safe(p.y)))return null;
 // Order is explicit. This avoids silently rotating a foreshortened table
 // and makes this geometry independent of Russian-ball radius/recognition.
 const turn=(a,b,c)=>(b.x-a.x)*(c.y-a.y)-(b.y-a.y)*(c.x-a.x);
 const turns=corners.map((a,i)=>turn(a,corners[(i+1)%4],corners[(i+2)%4]));
 if(!turns.every(t=>Math.abs(t)>1e-4&&Math.sign(t)===Math.sign(turns[0])))return null;
 const [a,b,c,d]=corners,sx=a.x-b.x+c.x-d.x,sy=a.y-b.y+c.y-d.y;
 const bx=b.x-c.x,dx=d.x-c.x,by=b.y-c.y,dy=d.y-c.y,den=bx*dy-dx*by;
 if(Math.abs(den)<1e-8)return null;
 const g=(sx*dy-dx*sy)/den,h=(bx*sy-sx*by)/den;
 const A=b.x-a.x+g*(b.x-x),B=d.x-a.x+h*(d.x-x);
 const C=b.y-a.y+g*(b.y-y),D=d.y-a.y+h*(d.y-y),det=A*D-B*C;
 if(Math.abs(det)<1e-8)return null;
 const u=(D*(x-a.x)-B*(y-a.y))/det,v=(A*(y-a.y)-C*(x-a.x))/det;
 const p=[poolField.x+u*poolField.w,poolField.y+v*poolField.h];
 return p.every(safe)?p:null;
}
export function validPoolPhotoLayout(layout){
 const {x,y,w,h}=poolField,r=poolRadius,entries=Object.entries(layout??{});
 return !!layout?.[0]&&entries.length<=16&&entries.every(([id,p],i)=>
  /^(?:[0-9]|1[0-5])$/.test(id)&&Array.isArray(p)&&p.length===2&&p.every(safe)&&
  p[0]>=x+r-1e-6&&p[0]<=x+w-r+1e-6&&p[1]>=y+r-1e-6&&p[1]<=y+h-r+1e-6&&
  entries.slice(0,i).every(([,q])=>Array.isArray(q)&&Math.hypot(p[0]-q[0],p[1]-q[1])>=2*r-1e-6));
}
export function mountPoolPhotoImport({trigger,onOpen}){
 if(!trigger||trigger.dataset.poolPhotoMounted)return;
 trigger.dataset.poolPhotoMounted='true';
 const el=document.createElement('dialog');el.id='onbPoolPhotoDialog';el.setAttribute('aria-labelledby','onbPoolPhotoTitle');
 el.style.cssText='width:min(740px,calc(100vw - 18px));max-height:calc(100dvh - 18px);box-sizing:border-box;background:var(--panel,#fff);color:var(--text,#182620);border:1px solid var(--line,#9ca99f);border-radius:12px;padding:12px';
 el.innerHTML=`<div style="display:flex;justify-content:space-between;align-items:center;gap:8px">
  <h2 id="onbPoolPhotoTitle" style="margin:0;font-size:clamp(1rem,5vw,1.35rem)">Фото стола · Пул</h2>
  <button type="button" data-pool-photo-close aria-label="Закрыть">×</button></div>
  <p style="margin:6px 0">Ручная расстановка. Автораспознавание номеров и полос пока недоступно. Фото остаётся в браузере.</p>
  <input type="file" data-pool-photo-input accept="image/*" aria-label="Выбрать фото пуловского стола">
  <p data-pool-photo-status role="status" style="margin:6px 0"></p>
  <div data-pool-photo-editor hidden>
   <div data-pool-photo-viewport style="width:100%;max-height:50dvh;overflow:auto">
    <canvas data-pool-photo-canvas aria-label="Разметка фото стола" style="display:block;cursor:crosshair;width:100%;height:auto"></canvas>
   </div>
   <div style="display:flex;align-items:center;flex-wrap:wrap;gap:5px;margin-top:7px">
    <button type="button" data-pool-photo-zoom aria-pressed="false">Увеличить ×2</button>
    <button type="button" data-pool-photo-clear>Сбросить метки</button>
    <label>Шар <select data-pool-photo-number aria-label="Номер шара"></select></label>
    <button type="button" data-pool-photo-remove>Убрать метку шара</button>
    <button type="button" data-pool-photo-use>В симулятор пула</button>
   </div>
  </div>`;
 document.body.append(el);
 const get=key=>el.querySelector('[data-pool-photo-'+key+']');
 const file=get('input'),canvas=get('canvas'),viewport=get('viewport'),ctx=canvas.getContext('2d'),number=get('number'),status=get('status'),use=get('use'),zoom=get('zoom'),editor=get('editor');
 for(let n=0;n<16;n++)number.add(new Option(ballName(n),n));
 let token=0,image=null,corners=[],marked={},magnified=false;
 const layout=()=>Object.fromEntries(Object.entries(marked).map(([id,p])=>[id,p.table]));
 const instruction=()=>corners.length<4
  ?'Отметьте '+edgeName[corners.length]+' угол сукна. Первые две метки должны идти вдоль одного длинного борта.'
  :'Выберите видимый номер (биток без номера), затем коснитесь центра шара. Отмечено: '+Object.keys(marked).length+'.';
 function draw(message){
  status.textContent=message??instruction();
  number.disabled=corners.length!==4;get('remove').disabled=!Object.hasOwn(marked,number.value);use.disabled=!validPoolPhotoLayout(layout());
  if(!image||!ctx)return;
  ctx.drawImage(image,0,0,canvas.width,canvas.height);
  const size=Math.max(10,canvas.width/79);
  function label(p,value,color){
   ctx.beginPath();ctx.arc(p.x,p.y,size*.69,0,Math.PI*2);ctx.fillStyle=color;ctx.fill();
   ctx.fillStyle='#173028';ctx.font='bold '+size+'px system-ui';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(value,p.x,p.y);
  }
  if(corners.length){
   ctx.beginPath();ctx.moveTo(corners[0].x,corners[0].y);
   corners.slice(1).forEach(p=>ctx.lineTo(p.x,p.y));if(corners.length===4)ctx.closePath();
   ctx.strokeStyle='#8ef5bd';ctx.lineWidth=2;ctx.stroke();
   corners.forEach((p,i)=>label(p,String(i+1),'#8ef5bd'));
  }
  for(const [id,p] of Object.entries(marked))label(p.photo,id==='0'?'Б':id,'#fbd173da');
 }
 function reset(){corners=[];marked={};number.value='0';}
 function setZoom(on){
  magnified=on;canvas.style.width=on?'200%':'100%';canvas.style.maxWidth=on?'none':'100%';
  zoom.textContent=on?'Весь снимок':'Увеличить ×2';zoom.setAttribute('aria-pressed',String(on));
  if(!on)viewport.scrollTo(0,0);
 }
 trigger.addEventListener('click',()=>{
  if(el.open)return;
  el.showModal();file.focus({preventScroll:true});
 });
 get('close').onclick=()=>el.close();
 el.addEventListener('close',()=>{++token;image=null;reset();editor.hidden=true;status.textContent='';setZoom(false);file.value='';});
 zoom.onclick=()=>setZoom(!magnified);
 get('clear').onclick=()=>{reset();draw();};
 get('remove').onclick=()=>{delete marked[number.value];draw();};
 number.onchange=()=>draw();
 file.onchange=()=>{
  const blob=file.files?.[0];file.value='';if(!blob)return;
  if(!blob.type.startsWith('image/')||!blob.size||blob.size>MAX_BYTES){status.textContent='Выберите изображение не больше 35 МБ.';return;}
  if(!ctx){status.textContent='В браузере недоступен просмотр фото.';return;}
  editor.hidden=true;image=null;reset();setZoom(false);const current=++token;
  const src=URL.createObjectURL(blob),img=new Image();
  img.onload=()=>{
   URL.revokeObjectURL(src);if(current!==token||!el.open)return;
   const factor=Math.min(1,1240/Math.max(img.naturalWidth,img.naturalHeight));
   canvas.width=Math.max(1,Math.round(img.naturalWidth*factor));canvas.height=Math.max(1,Math.round(img.naturalHeight*factor));
   image=img;editor.hidden=false;draw();
  };
  img.onerror=()=>{URL.revokeObjectURL(src);if(current===token)status.textContent='Не удалось открыть фото. Попробуйте JPEG, PNG или WebP.';};
  img.src=src;
 };
 canvas.onclick=e=>{
  if(!image)return;
  const rect=canvas.getBoundingClientRect(),p={x:(e.clientX-rect.left)*canvas.width/rect.width,y:(e.clientY-rect.top)*canvas.height/rect.height};
  if(corners.length<4){
   if(corners.some(c=>Math.hypot(c.x-p.x,c.y-p.y)<8)){draw('Эта угловая метка уже есть. '+instruction());return;}
   const next=[...corners,p];
   if(next.length===4&&!poolPhotoPoint(p.x,p.y,next)){draw('Углы не образуют стол. Проверьте порядок или сбросьте метки.');return;}
   corners=next;draw();number.disabled=corners.length!==4;return;
  }
  const at=poolPhotoPoint(p.x,p.y,corners),r=poolRadius,{x,y,w,h}=poolField;
  if(!at||at[0]<x+r-.25||at[0]>x+w-r+.25||at[1]<y+r-.25||at[1]>y+h-r+.25){draw('Центр шара должен быть внутри сукна.');return;}
  const q=[Math.max(x+r,Math.min(x+w-r,at[0])),Math.max(y+r,Math.min(y+h-r,at[1]))];
  if(Object.entries(marked).some(([id,other])=>id!==number.value&&Math.hypot(other.table[0]-q[0],other.table[1]-q[1])<2*r-1e-6)){
   draw('Метки шаров пересекаются. Увеличьте снимок и отметьте точнее.');return;
  }
  marked[number.value]={photo:p,table:q};
  const next=Array.from({length:16},(_,n)=>n).find(n=>!Object.hasOwn(marked,n));
  if(next!==undefined)number.value=String(next);
  draw();
 };
 use.onclick=()=>{
  const positions=layout();if(!validPoolPhotoLayout(positions))return;
  if(onOpen?.(positions)===true)el.close();
  else draw('Не удалось открыть расстановку. Метки сохранены, пока открыт этот снимок.');
 };
 return true;
}
