import {detectTableCorners,detectTableBalls,detectPhotoCueDirection,tablePointToPhoto,photoPointToTable} from './photo-table-vision.js?v=275';
import {saveTablePhoto,updateTablePhoto,listTablePhotos,readTablePhoto,deleteTablePhoto} from './photo-table-history.js?v=271';

const WIDTH=3.5,HEIGHT=1.75,R=.0335;
const MAX_BYTES=35*1024*1024;
const colors={white:'#fff8dd',yellow:'#ffc33d',red:'#d74852'};
const cross=(a,b,c)=>(b.x-a.x)*(c.y-a.y)-(b.y-a.y)*(c.x-a.x);
const cornerHint='Нажмите на устья четырёх угловых луз в любом порядке: туда, где пересеклись бы внутренние кромки бортов. Не на внешнюю раму и не в глубину лузы.';
function orderedCorners(points){
 const center=points.reduce((q,p)=>({x:q.x+p.x/4,y:q.y+p.y/4}),{x:0,y:0});
 const loop=points.slice().sort((a,b)=>Math.atan2(a.y-center.y,a.x-center.x)-Math.atan2(b.y-center.y,b.x-center.x));
 // Prefer the top, left-to-right long edge on a horizontal frame. For
 // portrait frames the top short edge stays the origin before calibration.
 const edge=(i)=>({dx:loop[(i+1)%4].x-loop[i].x,dy:loop[(i+1)%4].y-loop[i].y,y:(loop[(i+1)%4].y+loop[i].y)/2});
 const horizontal=[0,1,2,3].map(edge).filter(({dx,dy})=>dx>Math.abs(dy));
 const widest=Math.max(0,...horizontal.map(e=>e.dx));
 const top=horizontal.filter(e=>e.dx>widest*.45).sort((a,b)=>a.y-b.y)[0];
 const start=top?[0,1,2,3].find(i=>{const a=edge(i);return a.y===top.y&&a.dx===top.dx;}):loop.reduce((i,p,j)=>p.x+p.y<loop[i].x+loop[i].y?j:i,0);
 return loop.slice(start).concat(loop.slice(0,start));
}
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const gap=(p,q)=>Math.hypot(p.x-q.x,p.y-q.y);
const asPoint=p=>Array.isArray(p)?{x:p[0],y:p[1]}:p;
function loadImage(blob){
 const url=URL.createObjectURL(blob),img=new Image();
 return new Promise((resolve,reject)=>{
  img.onload=()=>{URL.revokeObjectURL(url);resolve(img);};
  img.onerror=()=>{URL.revokeObjectURL(url);reject(new Error('Не удалось прочитать фото. Попробуйте JPEG, PNG или WebP.'));};
  img.src=url;
 });
}
function validScene(balls,striker){
 return Array.isArray(balls)&&balls.length>=1&&balls.length<=16&&(striker==null||balls.some(b=>b.id===striker))&&
  balls.every((b,i)=>Number.isFinite(b.x)&&Number.isFinite(b.y)&&b.x>=R&&b.x<=WIDTH-R&&b.y>=R&&b.y<=HEIGHT-R&&balls.slice(0,i).every(a=>gap(a,b)>=2*R-.00001));
}
const safePosition=b=>({id:b.id,x:clamp(b.x,R,WIDTH-R),y:clamp(b.y,R,HEIGHT-R),color:Object.hasOwn(colors,b.color)?b.color:'white'});
function mapCoordinate({x,y},from,to){
 const p=asPoint(tablePointToPhoto(x,y,from));
 return p&&asPoint(photoPointToTable(p.x,p.y,to));
}
function mapHeading(layout,from,to){
 if(!Number.isFinite(layout.heading))return null;
 const cue=layout.balls.find(b=>b.id===layout.striker);
 if(!cue)return null;
 const p=mapCoordinate(cue,from,to),h=layout.heading;
 const q=mapCoordinate({x:cue.x+.15*Math.cos(h),y:cue.y+.15*Math.sin(h)},from,to);
 return p&&q&&gap(p,q)>1e-7?Math.atan2(q.y-p.y,q.x-p.x):null;
}
function mapBalls(balls,from,to){
 const moved=[];
 for(const b of balls){
  const q=mapCoordinate(b,from,to);
  if(!q||!Number.isFinite(q.x)||!Number.isFinite(q.y)||q.x<R-.00002||q.x>WIDTH-R+.00002||q.y<R-.00002||q.y>HEIGHT-R+.00002)return null;
  const found=safePosition({...b,...q});
  if(moved.some(a=>gap(a,found)<2*R-.00001))return null;
  moved.push(found);
 }
 return moved;
}
export function canonicalPhotoLayout(layout,marks){
 if(!layout?.balls||!Array.isArray(marks)||marks.length!==4||!validScene(layout.balls,layout.striker))return null;
 const from=marks.map(asPoint);
 if(!from.every(p=>Number.isFinite(p?.x)&&Number.isFinite(p?.y)))return null;
 const corners=orderedCorners(from);
 if(!corners.every((p,i)=>cross(p,corners[(i+1)%4],corners[(i+2)%4])>1e-5))return null;
 if(corners.every((p,i)=>gap(p,from[i])<1e-6))return {corners,layout};
 const balls=mapBalls(layout.balls,from,corners);
 if(!balls)return null;
 return {corners,layout:{...layout,balls,heading:mapHeading(layout,from,corners)}};
}
export function photoSimulatorLayout(layout){
 const cue=layout.balls.find(b=>b.id===layout.striker&&(b.color==='red'||b.color==='yellow'));
 const neutral=layout.balls.find(b=>b.color==='white')??layout.balls[0];
 return {...layout,striker:cue?.id??neutral?.id??null,heading:cue?layout.heading:null,photoCueDetected:!!cue};
}
export function mountTablePhotoImport({onOpen,onNotice}){
 const intro=document.getElementById('labIntro');
 if(!intro||document.getElementById('onbTablePhoto'))return;
 const controls=document.createElement('div');controls.id='onbTablePhoto';
 controls.innerHTML='<button id="onbTablePhotoPick" type="button">Загрузить фото стола</button><input id="onbTablePhotoFile" type="file" accept="image/*" hidden>';
 intro.append(controls);
 const dialog=document.createElement('dialog');dialog.id='onbPhotoDialog';dialog.setAttribute('aria-labelledby','onbPhotoTitle');
 dialog.innerHTML=`<header><h2 id="onbPhotoTitle">Фото стола · русская пирамида</h2><button type="button" id="onbPhotoClose" aria-label="Закрыть">×</button></header>
 <p id="onbPhotoStatus" role="status"></p>
 <div id="onbPhotoEditor" hidden>
 <div class="onbPhotoToolbar">
 <p id="onbPhotoSummary" aria-live="polite"></p>
 <button type="button" id="onbPhotoUse" aria-keyshortcuts="Enter" disabled>В симулятор</button>
 </div>
 <div class="onbPhotoZoom" role="group" aria-label="Приближение фото">
 <button type="button" id="onbPhotoZoomOut" aria-label="Отдалить">−</button>
 <output id="onbPhotoZoomValue">1×</output>
 <button type="button" id="onbPhotoZoomIn" aria-label="Приблизить">+</button>
 <button type="button" id="onbPhotoPan" aria-pressed="false">Сдвиг фото</button>
 </div>
 <canvas id="onbPhotoCanvas" tabindex="0" aria-label="Фото стола с отмеченными шарами"></canvas>
 <section id="onbPhotoClusters" hidden aria-label="Проверка скоплений шаров">
 <p>Шары соприкасаются: точное число может отличаться. Увеличьте отмеченные зоны и добавьте только те шары, которые видны на фото.</p>
 <div id="onbPhotoClusterButtons"></div>
 <label><input id="onbPhotoReviewed" type="checkbox"> Сверил отмеченные зоны с фото</label>
 </section>
 <div class="onbPhotoActions">
 <div class="onbPhotoUndoRedo" role="group" aria-label="История правок">
 <button type="button" id="onbPhotoUndo" title="Отменить правку" aria-label="Отменить правку" disabled>←</button>
 <button type="button" id="onbPhotoRedo" title="Вернуть правку" aria-label="Вернуть правку" disabled>→</button>
 </div>
 <button type="button" id="onbPhotoCorners">Выбрать 4 угла заново</button>
 <button type="button" id="onbPhotoDetectAgain" title="Пересчитать отметки по текущим углам; можно отменить">Распознать заново</button>
 <label>Правка <select id="onbPhotoTool"><option value="move">Переместить шар</option><option value="add">Добавить белый</option><option value="erase">Убрать шар</option></select></label>
 <label>Игра <select id="onbPhotoRules"><option value="">Не указана</option><option value="free">Свободная пирамида</option><option value="moscow">Московская пирамида</option></select></label>
 </div>
 <small>Угловые метки можно перетаскивать. Ставьте их в устьях луз по внутренним кромкам бортов. Стол в симуляторе всегда 3,50 × 1,75 м. Сила и винт по фото не определяются.</small>
 </div>
 <section id="onbPhotoHistoryPane" hidden><p>Хранится в этом браузере. Снимки не отправляются на сервер.</p><ol id="onbPhotoHistoryRows"></ol></section>`;
 document.body.append(dialog);
 const $=id=>document.getElementById(id),status=$('onbPhotoStatus'),canvas=$('onbPhotoCanvas'),ctx=canvas.getContext('2d',{willReadFrequently:true}),file=$('onbTablePhotoFile');
 const editor=$('onbPhotoEditor'),historyPane=$('onbPhotoHistoryPane'),action=$('onbPhotoUse'),tool=$('onbPhotoTool');
 let session=0,entry=null,pendingBlob=null,source=null,pixels=null,corners=[],balls=[],striker=null,heading=null,picking=false,drag=null,serial=0,activeTab='';
 const undo=$('onbPhotoUndo'),redo=$('onbPhotoRedo');
 const before=[],after=[];
 const clusterPane=$('onbPhotoClusters'),clusterButtons=$('onbPhotoClusterButtons'),reviewed=$('onbPhotoReviewed');
 let clusters=[],checked=false,focused=-1;
 let rebase=null,manualView=null,panMode=false;
 const summary=$('onbPhotoSummary'),rules=$('onbPhotoRules'),zoomIn=$('onbPhotoZoomIn'),zoomOut=$('onbPhotoZoomOut'),pan=$('onbPhotoPan');
 function changeZoom(f){
  const v=view(),w=clamp(v.w*f,canvas.width/6,canvas.width),h=w*canvas.height/canvas.width;
  manualView={x:clamp(v.x+(v.w-w)/2,0,canvas.width-w),y:clamp(v.y+(v.h-h)/2,0,canvas.height-h),w,h};draw();
 }
 zoomIn.onclick=()=>changeZoom(.72);zoomOut.onclick=()=>changeZoom(1/.72);
 pan.onclick=()=>{panMode=!panMode;draw();};
 rules.onchange=draw;
 const clone=seed=>JSON.parse(JSON.stringify(seed));
 const snapshot=()=>clone({corners,balls,striker,heading,picking,rebase,clusters,checked,focused,tool:tool.value});
 function apply(snapshot){
  ({corners,balls,striker,heading,picking,rebase,clusters,checked,focused}=clone(snapshot));
  tool.value=snapshot.tool;drag=null;
 }
 function remember(was){
  before.push(was);if(before.length>50)before.shift();
  after.length=0;
 }
 function restore(from,to){
  if(!from.length||drag)return;
  to.push(snapshot());apply(from.pop());draw();
  setStatus(picking?cornerProgress():'Сверьте отметки на фото и откройте симулятор.');
 }
 undo.onclick=()=>restore(before,after);
 redo.onclick=()=>restore(after,before);
 const cornerProgress=()=>cornerHint+' Отмечено: '+corners.length+' из 4.';
 const setStatus=value=>{status.textContent=value;};
 function clearPhoto(){manualView=null;panMode=false;rules.value='';entry=pendingBlob=source=pixels=null;balls=[];corners=[];striker=heading=null;drag=null;picking=false;rebase=null;clusters=[];checked=false;focused=-1;before.length=after.length=0;}
 function show(tab){
  activeTab=tab;editor.hidden=tab!=='edit';historyPane.hidden=tab!=='history';
  if(!dialog.open)dialog.showModal();
  if(tab==='edit')canvas.focus({preventScroll:true});
 }
 $('onbPhotoClose').onclick=()=>{++session;clearPhoto();dialog.close();};
 dialog.addEventListener('cancel',()=>{++session;clearPhoto();});
 $('onbTablePhotoPick').onclick=()=>file.click();
 const photoPoint=(x,y)=>asPoint(tablePointToPhoto(x,y,corners));
 const clusterOutline=c=>Array.from({length:24},(_,i)=>{
  const a=i*Math.PI/12;return photoPoint(c.x+Math.cos(a)*c.radius,c.y+Math.sin(a)*c.radius);
 }).filter(p=>p&&Number.isFinite(p.x)&&Number.isFinite(p.y));
 function view(){
  const full={x:0,y:0,w:canvas.width,h:canvas.height};
  if(!picking&&manualView)return manualView;
  if(picking||corners.length!==4||!clusters[focused])return full;
  const pts=clusterOutline(clusters[focused]);if(!pts.length)return full;
  const minX=Math.min(...pts.map(p=>p.x)),maxX=Math.max(...pts.map(p=>p.x));
  const minY=Math.min(...pts.map(p=>p.y)),maxY=Math.max(...pts.map(p=>p.y));
  const fraction=clamp(Math.max((maxX-minX)/full.w,(maxY-minY)/full.h)*1.65,.22,1);
  const w=full.w*fraction,h=full.h*fraction;
  return {x:clamp((minX+maxX-w)/2,0,full.w-w),y:clamp((minY+maxY-h)/2,0,full.h-h),w,h};
 }
 function updateClusterControls(){
  clusterPane.hidden=picking||!clusters.length;
  reviewed.checked=checked;
  if(clusterButtons.childElementCount!==clusters.length+(clusters.length?1:0)){
   clusterButtons.replaceChildren();
   clusters.forEach((_,i)=>{
    const button=document.createElement('button');button.type='button';button.onclick=()=>{focused=i;manualView=null;panMode=false;draw();};clusterButtons.append(button);
   });
   if(clusters.length){
    const button=document.createElement('button');button.type='button';button.textContent='Весь стол';
    button.onclick=()=>{focused=-1;manualView=null;panMode=false;draw();};clusterButtons.append(button);
   }
  }
  clusters.forEach((c,i)=>{
   const label='Зона '+(i+1)+': отмечено '+balls.filter(b=>gap(b,c)<=c.radius).length+' · число требует проверки';
   const button=clusterButtons.children[i];button.textContent=label;button.setAttribute('aria-pressed',String(focused===i));
  });
  if(clusters.length)clusterButtons.lastElementChild.setAttribute('aria-pressed',String(focused===-1));
 }
 reviewed.onchange=()=>{checked=reviewed.checked;draw();};
 function draw(){
  if(!source)return;
  ctx.clearRect(0,0,canvas.width,canvas.height);
  const crop=view(),scale=canvas.width/crop.w;
  zoomIn.disabled=picking||scale>=5.99;zoomOut.disabled=picking||scale<1.01;
  pan.disabled=picking||scale<1.01;pan.setAttribute('aria-pressed',String(panMode&&!pan.disabled));
  $('onbPhotoZoomValue').value=Number(scale.toFixed(1))+'×';
  canvas.style.cursor=panMode&&!pan.disabled?'grab':'crosshair';
  ctx.save();ctx.scale(scale,scale);ctx.translate(-crop.x,-crop.y);
  ctx.drawImage(source,0,0,canvas.width,canvas.height);
  const size=Math.max(9,canvas.width/94)/scale,ink='#042b26';
  if(corners.length){
   ctx.beginPath();ctx.moveTo(corners[0].x,corners[0].y);
   corners.slice(1).forEach(p=>ctx.lineTo(p.x,p.y));if(corners.length===4)ctx.closePath();
   ctx.lineWidth=2;ctx.strokeStyle='#63efbb';ctx.stroke();
   corners.forEach((p,i)=>{ctx.beginPath();ctx.arc(p.x,p.y,size*.56,0,2*Math.PI);ctx.fillStyle='#99ffce';ctx.fill();ctx.fillStyle=ink;ctx.font='bold '+size+'px system-ui';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(String(i+1),p.x,p.y);});
  }
  if(corners.length===4)clusters.forEach((c,i)=>{
   const pts=clusterOutline(c);if(pts.length<3)return;
   ctx.save();ctx.beginPath();ctx.moveTo(pts[0].x,pts[0].y);
   pts.slice(1).forEach(p=>ctx.lineTo(p.x,p.y));ctx.closePath();
   ctx.fillStyle='#ffb52c24';ctx.fill();ctx.strokeStyle='#ffe194';ctx.lineWidth=(focused===i?3:2)/scale;
   ctx.setLineDash([6/scale,4/scale]);ctx.stroke();ctx.setLineDash([]);
   const top=pts.reduce((a,b)=>a.y<b.y?a:b);
   ctx.font='bold '+size+'px system-ui';ctx.textAlign='center';ctx.textBaseline='middle';
   ctx.fillStyle='#483109';ctx.fillRect(top.x-size,top.y-size*1.5,size*2,size*1.5);
   ctx.fillStyle='#ffe194';ctx.fillText(String(i+1)+'?',top.x,top.y-size*.75);ctx.restore();
  });
  if(corners.length===4)for(const b of balls){
   const p=asPoint(tablePointToPhoto(b.x,b.y,corners));if(!p||!Number.isFinite(p.x)||!Number.isFinite(p.y))continue;
   const edge=photoPoint(b.x+R,b.y),cross=photoPoint(b.x,b.y+R);
   const radius=clamp(Math.sqrt(gap(p,edge??p)*gap(p,cross??p))*.97,2,canvas.width*.025);
   ctx.beginPath();ctx.arc(p.x,p.y,radius,0,2*Math.PI);
   ctx.fillStyle=b.id===striker?'#ffd359aa':colors[b.color]+'65';ctx.fill();
   ctx.strokeStyle=b.id===striker?'#fff0aa':'#fff5';ctx.lineWidth=(b.id===striker?2:1.3)/scale;ctx.stroke();
   if(b.id===striker){ctx.fillStyle='#1c2927';ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='bold '+Math.min(size,radius*1.35)+'px system-ui';ctx.fillText('Б',p.x,p.y);}
  }
  if(corners.length===4&&Number.isFinite(heading)){
   const cue=balls.find(b=>b.id===striker);
   if(cue){
    const at=t=>asPoint(tablePointToPhoto(cue.x+t*Math.cos(heading),cue.y+t*Math.sin(heading),corners));
    const p=at(.08),q=at(.50);
    if(p&&q&&[p.x,p.y,q.x,q.y].every(Number.isFinite)){
     const h=Math.atan2(q.y-p.y,q.x-p.x);ctx.strokeStyle='#fff484';ctx.lineWidth=2.3;
     ctx.beginPath();ctx.moveTo(p.x,p.y);ctx.lineTo(q.x,q.y);
     for(const delta of [-.50,.50]){
      ctx.moveTo(q.x,q.y);ctx.lineTo(q.x-size*Math.cos(h+delta),q.y-size*Math.sin(h+delta));
     }
     ctx.stroke();
    }
   }
  }
  ctx.restore();updateClusterControls();
  undo.disabled=!!drag||!before.length;redo.disabled=!!drag||!after.length;
  tool.disabled=picking||corners.length!==4;
  $('onbPhotoDetectAgain').disabled=!!drag||!pixels||picking||corners.length!==4;
  action.disabled=picking||!!drag||corners.length!==4||!validScene(balls,striker);
  summary.hidden=picking||corners.length!==4;
  const cue=balls.find(b=>b.id===striker);
  const detected=cue?.color==='red'?'красный':cue?.color==='yellow'?'жёлтый':null;
  const overview='Найдено шаров: '+balls.length+'. '+(detected?'Биток: '+detected: 'Биток не найден');
  if(summary.textContent!==overview)summary.textContent=overview;
 }
 function resetCorners(record=true){
  if(record)remember(snapshot());
  if(corners.length===4)rebase=clone({corners,balls,striker,heading,clusters});
  focused=-1;manualView=null;panMode=false;checked=false;
  corners=[];balls=[];striker=heading=null;picking=true;drag=null;draw();
  setStatus(cornerProgress());
 }
 function validQuad(q){
  const spacing=Math.max(8,Math.min(canvas.width,canvas.height)*.014);
  return q.length===4&&q.every((a,i)=>gap(a,q[(i+1)%4])>=spacing&&cross(a,q[(i+1)%4],q[(i+2)%4])>spacing*spacing)
   &&!!photoPointToTable(q[0].x,q[0].y,q);
 }
 function remapClusters(base,next){
  return (base.clusters??[]).map(c=>{
   const center=mapCoordinate(c,base.corners,next);
   const edge=mapCoordinate({x:c.x+c.radius,y:c.y},base.corners,next);
   return center&&edge?{...c,...center,radius:gap(center,edge)}:c;
  });
 }
 function reproject(base,next){
  return validQuad(next)?mapBalls(base.balls,base.corners,next):null;
 }
 function readCueDirection(){
  if(!pixels||corners.length!==4||!balls.length||!striker)return;
  const result=detectPhotoCueDirection(pixels,corners,balls,striker);
  if(result?.striker===striker&&Number.isFinite(result.heading))heading=result.heading;
 }
 function analyze(){
  const result=detectTableBalls(pixels,corners);
  clusters=(result.clusters??[]).filter(c=>c?.uncertain&&[c.x,c.y,c.radius].every(Number.isFinite)&&c.radius>0);
  checked=false;focused=-1;manualView=null;panMode=false;
  balls=(result.balls??[]).slice(0,16).map(safePosition);striker=balls.find(b=>b.id===result.striker&&(b.color==='red'||b.color==='yellow'))?.id??null;heading=null;
  readCueDirection();
  picking=false;drag=null;rebase=null;draw();
  if(!balls.length){tool.value='add';setStatus('Не смог уверенно найти шары. Добавьте их касанием по фото или уточните углы.');return;}
  tool.value=clusters.length?'add':'move';
  if(clusters.length){setStatus('Сверьте скопления. Enter или «В симулятор» подтверждают отметки.');return;}
  setStatus((Number.isFinite(heading)?'Направление отмечено по кию. ':'')+'Сверьте отметки и нажмите Enter или «В симулятор».');
 }
 $('onbPhotoDetectAgain').onclick=()=>{if($('onbPhotoDetectAgain').disabled)return;remember(snapshot());analyze(false);};
 async function openPhoto(blob,saved,token){
  if(!ctx)throw new Error('В этом браузере недоступен просмотр фото.');
  const im=await loadImage(blob);if(token!==session)return;
  const down=Math.min(1,960/Math.max(im.naturalWidth,im.naturalHeight));
  canvas.width=Math.max(1,Math.round(im.naturalWidth*down));canvas.height=Math.max(1,Math.round(im.naturalHeight*down));
  source=im;ctx.drawImage(im,0,0,canvas.width,canvas.height);pixels=ctx.getImageData(0,0,canvas.width,canvas.height);
  const canonical=canonicalPhotoLayout(saved?.layout,saved?.corners);
  const found=canonical?null:detectTableCorners(pixels);
  corners=canonical?.corners??(found?orderedCorners(found.map(asPoint)):[]);balls=[];striker=heading=null;picking=false;drag=null;
  show('edit');
  if(corners.length!==4){resetCorners(false);return;}
  if(canonical){
   const restored=canonical.layout;rules.value=['free','moscow'].includes(restored.rules)?restored.rules:'';
   balls=restored.balls.map(safePosition);striker=balls.find(b=>b.id===restored.striker&&(b.color==='red'||b.color==='yellow'))?.id??null;heading=striker&&Number.isFinite(restored.heading)?restored.heading:null;
   if(heading===null)readCueDirection();
   tool.value='move';draw();setStatus('Восстановленная расстановка. Можно поправить её или открыть в симуляторе.');
   return;
  }
  analyze();
 }
 file.onchange=async()=>{
  const blob=file.files?.[0];file.value='';if(!blob)return;
  if(!blob.size||blob.size>MAX_BYTES||blob.type&&!blob.type.startsWith('image/')){
   show('info');setStatus('Выберите один снимок в JPEG, PNG или WebP, не больше 35 МБ.');return;
  }
  const token=++session;clearPhoto();pendingBlob=blob;show('info');setStatus('Проверяю снимок…');
  try{await openPhoto(blob,null,token);}
  catch(err){if(token!==session)return;clearPhoto();show('info');setStatus(err?.message||'Не получилось распознать фото.');}
 };
 function point(e){const r=canvas.getBoundingClientRect();const crop=view();return{x:crop.x+(e.clientX-r.left)/r.width*crop.w,y:crop.y+(e.clientY-r.top)/r.height*crop.h};}
 function nearestPhoto(p){
  return balls.map(b=>[b,gap(asPoint(tablePointToPhoto(b.x,b.y,corners))??{x:Infinity,y:Infinity},p)]).sort((a,b)=>a[1]-b[1]).find(([,dist])=>dist<=Math.max(18,canvas.width*.026)*view().w/canvas.width)?.[0];
 }
 const hitRadius=()=>Math.max(12,Math.min(canvas.width*.055,21*canvas.width/canvas.getBoundingClientRect().width));
 function nearestCorner(p){
  const i=corners.reduce((i,q,j)=>i===-1||gap(p,q)<gap(p,corners[i])?j:i,-1);
  return i>=0&&gap(corners[i],p)<=hitRadius()?i:-1;
 }
 canvas.addEventListener('pointerdown',e=>{
  if(e.button!==0||!e.isPrimary||!source||drag)return;
  if(panMode&&!pan.disabled){
   drag={id:e.pointerId,kind:'pan',view:view(),x:e.clientX,y:e.clientY};canvas.setPointerCapture(e.pointerId);draw();return;
  }
  const p=point(e);
  if(picking){
   if(nearestCorner(p)!==-1){setStatus('Эта метка уже есть. '+cornerProgress());return;}
   const was=snapshot(),next=[...corners,p];
   if(next.length<4){remember(was);corners=next;draw();setStatus(cornerProgress());return;}
   const ordered=orderedCorners(next);
   if(!validQuad(ordered)){setStatus('Метки не образуют четырёхугольник. Выберите другое устье.');return;}
   const fixed=rebase?.balls.length?reproject(rebase,ordered):null;
   if(rebase?.balls.length&&!fixed){
    setStatus('При такой разметке шары накладываются или выходят за сукно. Попробуйте другую точку.');return;
   }
   remember(was);corners=ordered;
   if(fixed){
    clusters=remapClusters(rebase,corners);balls=fixed;striker=rebase.striker;heading=mapHeading(rebase,rebase.corners,corners);rebase=null;picking=false;draw();
    setStatus('Углы обновлены. Положения шаров на фото сохранены.');
   }else analyze(false);
   return;
  }
  if(corners.length!==4)return;
  const corner=focused<0&&!manualView?nearestCorner(p):-1,found=nearestPhoto(p);
  if(corner!==-1){
   drag={id:e.pointerId,kind:'corner',index:corner,was:snapshot()};canvas.setPointerCapture(e.pointerId);draw();return;
  }
  if(tool.value==='erase'&&found){remember(snapshot());checked=false;balls=balls.filter(b=>b.id!==found.id);if(striker===found.id)striker=heading=null;}
  if(tool.value==='add'&&balls.length<16){
   const q=asPoint(photoPointToTable(p.x,p.y,corners));
   if(q&&q.x>=0&&q.x<=WIDTH&&q.y>=0&&q.y<=HEIGHT){
    const b=safePosition({...q,id:'manual-'+Date.now().toString(36)+'-'+(++serial),color:'white'});
    if(!balls.some(a=>gap(a,b)<2*R)){remember(snapshot());checked=false;balls.push(b);}
   }
  }
  if(tool.value==='move'&&found){drag={id:e.pointerId,kind:'ball',ballId:found.id,was:snapshot()};canvas.setPointerCapture(e.pointerId);}
  draw();
 });
 canvas.addEventListener('pointermove',e=>{
  if(drag?.id!==e.pointerId)return;
  if(drag.kind==='pan'){
   const v=drag.view,r=canvas.getBoundingClientRect();
   manualView={...v,x:clamp(v.x-(e.clientX-drag.x)*v.w/r.width,0,canvas.width-v.w),y:clamp(v.y-(e.clientY-drag.y)*v.h/r.height,0,canvas.height-v.h)};
   draw();return;
  }
  const raw=point(e),p={x:clamp(raw.x,0,canvas.width),y:clamp(raw.y,0,canvas.height)};
  if(drag.kind==='corner'){
   const next=drag.was.corners.map((pt,i)=>i===drag.index?p:pt),fixed=reproject(drag.was,next);
   if(!fixed){setStatus('Угол нельзя перенести сюда: разметка станет неверной.');return;}
   corners=next;clusters=remapClusters(drag.was,next);checked=false;balls=fixed;heading=mapHeading(drag.was,drag.was.corners,next);setStatus('Угол смещён. Положения шаров на фото сохранены.');draw();return;
  }
  const ball=balls.find(b=>b.id===drag.ballId);
  const q=asPoint(photoPointToTable(p.x,p.y,corners));if(!ball||!q||!Number.isFinite(q.x)||!Number.isFinite(q.y))return;
  const next=safePosition({...ball,...q});if(balls.some(b=>b!==ball&&gap(b,next)<2*R))return;
  if(ball.id===striker&&gap(ball,next)>1e-6)heading=null;
  if(gap(ball,next)>1e-6)checked=false;
  Object.assign(ball,next);draw();
 });
 for(const event of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(event,e=>{
  if(drag?.id!==e.pointerId)return;
  const {was,kind,ballId}=drag;drag=null;
  if(kind==='pan'){draw();return;}
  if(event==='pointercancel'){apply(was);draw();return;}
  if(kind==='ball'&&ballId===striker&&heading===null)readCueDirection();
  if(JSON.stringify(was)!==JSON.stringify(snapshot()))remember(was);
  draw();
 });
 $('onbPhotoCorners').onclick=()=>resetCorners();
 function thumbnail(im){
  if(!im||!im.naturalWidth||!im.naturalHeight)return null;
  try{
   const thumb=document.createElement('canvas'),ratio=Math.min(1,192/Math.max(im.naturalWidth,im.naturalHeight));
   thumb.width=Math.max(1,Math.round(im.naturalWidth*ratio));thumb.height=Math.max(1,Math.round(im.naturalHeight*ratio));
   thumb.getContext('2d').drawImage(im,0,0,thumb.width,thumb.height);
   return thumb.toDataURL('image/webp',.76);
  }catch(_){return null;}
 }
 function warning(text){
  try{onNotice?.(text);}catch(_){}
  const message=document.createElement('p');message.className='onbPhotoNotice';message.setAttribute('role','status');message.textContent=text;
  const full=document.fullscreenElement;
  (full&&!full.contains(document.body)?full:document.body).append(message);setTimeout(()=>message.remove(),7000);
 }
 function position(layout,name,createdAt,id){
  return {...photoSimulatorLayout(layout),id:'photo-'+id,title:name,source:'Снимок реального стола',timestamp:new Date(createdAt).toLocaleDateString('ru-RU')};
 }
 function accept(pos,fallback){
  dialog.close();
  let opened=false;try{opened=onOpen(pos)===true;}catch(_){}
  if(!opened){show(fallback);setStatus('Не удалось открыть расстановку. Проверьте разметку.');if(fallback==='edit')draw();return false;}
  ++session;return true;
 }
 async function launch(){
  if((!pendingBlob&&!entry)||!validScene(balls,striker)||picking||drag)return;
  if(clusters.length&&!checked){checked=true;draw();}
  const saved=entry,original=pendingBlob,im=source;
  const canonical=canonicalPhotoLayout({balls:balls.map(b=>({...b})),striker,heading,rules:rules.value},corners);
  if(!canonical){setStatus('Не удалось проверить сторону стола. Уточните углы на фото.');return;}
  const {layout,corners:edges}=canonical;
  const name=saved?.name??original?.name??'Фото стола',createdAt=saved?.createdAt??Date.now();
  const id=saved?.id??globalThis.crypto.randomUUID?.()??createdAt;
  action.disabled=true;
  if(!accept(position(layout,name,createdAt,id),'edit'))return;
  clearPhoto();
  try{
   if(saved)await updateTablePhoto(saved.id,{layout,corners:edges,thumbnail:saved.thumbnail??thumbnail(im)});
   else await saveTablePhoto(original,{name,layout,corners:edges,thumbnail:thumbnail(im)});
  }catch(err){
   warning(err?.name==='QuotaExceededError'?'Расстановка открыта, но для фото не хватило места.':'Расстановка открыта, но фото не сохранилось в истории.');
  }
 }
 action.onclick=()=>void launch();
 dialog.addEventListener('keydown',e=>{
  if(e.key!=='Enter'||e.isComposing||e.ctrlKey||e.altKey||e.metaKey||e.shiftKey||activeTab!=='edit')return;
  const control=e.target.closest?.('input,select,textarea,[contenteditable]:not([contenteditable="false"]),button,a[href]');
  if(control&&control!==action)return;
  e.preventDefault();e.stopImmediatePropagation();
  if(!e.repeat&&!action.disabled&&!picking&&!drag)void launch();
 },true);
 async function renderHistory(){
  const token=++session;clearPhoto();show('history');setStatus('Загружаю историю фото…');const list=$('onbPhotoHistoryRows');list.replaceChildren();
  try{
   const records=(await listTablePhotos()).filter(row=>row.layout?.balls&&validScene(row.layout.balls,row.layout.striker));if(token!==session)return;
   setStatus(records.length?'Снимков: '+records.length:'История пока пуста.');
   list.replaceChildren(...records.map(row=>{
    const li=document.createElement('li'),label=document.createElement('strong'),time=document.createElement('time');
    const img=document.createElement('img'),date=new Date(row.createdAt);
    img.className='onbPhotoThumb';img.alt='Миниатюра: '+row.name;img.loading='lazy';img.decoding='async';
    img.width=85;img.height=63;
    if(typeof row.thumbnail==='string'&&/^data:image\/(?:webp|png|jpeg);base64,/i.test(row.thumbnail))img.src=row.thumbnail;
    else { // Restore a real preview for v1 rows that have a layout but no thumbnail.
     void readTablePhoto(row.id).then(saved=>saved&&loadImage(saved.blob)).then(im=>{
      const src=thumbnail(im);if(src&&token===session)img.src=src;
     }).catch(()=>{});
    }
    label.textContent=row.name;time.dateTime=date.toISOString();time.textContent=date.toLocaleString('ru-RU');
    const open=document.createElement('button');open.type='button';open.textContent='Открыть фото';open.onclick=async()=>{
     const rid=++session;show('info');setStatus('Открываю фото…');
     try{const saved=await readTablePhoto(row.id);if(rid!==session)return;if(!saved)throw Error('Фото не найдено.');entry=saved;await openPhoto(saved.blob,saved,rid);}
     catch(err){if(rid===session)setStatus(err?.message||'Фото не открылось.');}
    };
    const del=document.createElement('button');del.type='button';del.textContent='Удалить';del.onclick=async()=>{
     if(!window.confirm('Удалить этот снимок и связанную с ним расстановку с устройства?'))return;
     try{await deleteTablePhoto(row.id);if(dialog.open&&activeTab==='history')void renderHistory();}
     catch(_){setStatus('Не удалось удалить фото.');}
    };
    const resume=document.createElement('button');resume.type='button';resume.textContent='В симулятор';
    resume.onclick=()=>{
     const canonical=canonicalPhotoLayout(row.layout,row.corners);
     if(!canonical){open.click();return;}
     if(accept(position(canonical.layout,row.name,row.createdAt,row.id),'history'))clearPhoto();
    };
    const details=document.createElement('div');details.className='onbPhotoHistoryDetails';details.append(label,time);
    const buttons=document.createElement('div');buttons.className='onbPhotoHistoryActions';buttons.append(open,resume,del);
    li.append(img,details,buttons);return li;
   }));
  }catch(_){if(token===session)setStatus('История не открылась. Проверьте доступ к локальному хранилищу.');}
 }
 return {openHistory:renderHistory};
}
