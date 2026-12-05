const NS='http://www.w3.org/2000/svg';
const W=1920,H=1080;
const plainURL=/url\(\s*(['"]?)([^)'"\s]+)\1\s*\)/giu;
const stripURLs=s=>s.replace(plainURL,(all,q,url)=>url.startsWith('#')?all:'none');
const FONT='OnBillVideoCaption';
const titles=['Соударение','Луза','Вид сбоку','Вид от кия'];
function snapshot(svg,style){
 if(!svg||svg.namespaceURI!==NS)throw Error('Камера симулятора недоступна.');
 const size=svg.viewBox.baseVal,rect=svg.getBoundingClientRect();
 const w=size.width||rect.width||764,h=size.height||rect.height||422;
 const clone=svg.cloneNode(true);
 clone.setAttribute('width',String(w));clone.setAttribute('height',String(h));
 clone.removeAttribute('hidden');clone.style.removeProperty('display');
 clone.querySelectorAll('image,foreignObject,script,style,animate,set,animateTransform,animateMotion').forEach(n=>n.remove());
 for(const el of [clone,...clone.querySelectorAll('*')])for(const attr of [...el.attributes]){
  if(/^on/i.test(attr.name)||(/(?:^|:)href$/i.test(attr.name)&&!attr.value.startsWith('#')))el.removeAttributeNode(attr);
  else if(attr.value.includes('url('))attr.value=stripURLs(attr.value);
 }
 if(style){const sheet=document.createElementNS(NS,'style');sheet.textContent=style;clone.prepend(sheet);}
 return {w,h,xml:new XMLSerializer().serializeToString(clone)};
}
export async function createCompositor({table,dock}){
 const url=new URL('./shot-caption.woff',import.meta.url);
 if(![...document.fonts].some(f=>f.family===FONT&&f.status==='loaded')){
  const face=await new FontFace(FONT,'url('+url+')').load();document.fonts.add(face);
 }
 const bytes=new Uint8Array(await (await fetch(url)).arrayBuffer());
 let binary='';for(let i=0;i<bytes.length;i+=8192)binary+=String.fromCharCode(...bytes.subarray(i,i+8192));
 const style='@font-face{font-family:OnBillEmbed;src:url(data:font/woff;base64,'+btoa(binary)+') format("woff");} text{font-family:OnBillEmbed,sans-serif;}';
 const canvas=document.createElement('canvas');canvas.width=W;canvas.height=H;
 const ctx=canvas.getContext('2d',{alpha:false}),previous=new Map();
 if(!ctx)throw Error('Canvas для видео недоступен.');
 async function load(frame,key){
  const last=previous.get(key);if(last?.xml===frame.xml)return last.img;
  const temp=URL.createObjectURL(new Blob([frame.xml],{type:'image/svg+xml;charset=utf-8'}));
  try{const img=new Image();img.src=temp;await img.decode();previous.set(key,{xml:frame.xml,img});return img;}
  finally{URL.revokeObjectURL(temp);}
 }
 function paint(img,frame,x,y,w,h){
  const k=Math.min(w/frame.w,h/frame.h),sw=frame.w*k,sh=frame.h*k;
  ctx.drawImage(img,x+(w-sw)/2,y+(h-sh)/2,sw,sh);
 }
 let busy=false;
 return {canvas,async draw(stage){
  if(busy)throw Error('Кадры видео должны строиться последовательно.');
  busy=true;
  try{
   ctx.fillStyle='#101915';ctx.fillRect(0,0,W,H);
   if(stage==='table'){
    const frame=snapshot(table,style);paint(await load(frame,'table'),frame,4,4,W-8,H-8);return;
   }
   if(stage!=='replay')throw Error('Неизвестный вид повтора.');
   const panes=[...dock.querySelectorAll(':scope > figure')].slice(0,4);
   if(panes.length!==4)throw Error('Для видео нужны все четыре окна Slow Mo.');
   const data=panes.map(pane=>({frame:snapshot(pane.querySelector('svg'),style),line:pane.querySelector('.labHdPaneMetric')?.textContent?.trim()??''}));
   const images=await Promise.all(data.map(({frame},i)=>load(frame,'pane'+i)));
   const gap=12,bw=(W-gap*3)/2,bh=(H-gap*3)/2;
   data.forEach(({frame,line},i)=>{
    const x=gap+(i%2)*(bw+gap),y=gap+Math.floor(i/2)*(bh+gap);
    ctx.fillStyle='#1b2b25';ctx.fillRect(x,y,bw,bh);
    ctx.fillStyle='#f0f7f0';ctx.font='29px '+FONT;ctx.fillText(titles[i],x+16,y+35,bw-32);
    paint(images[i],frame,x+8,y+46,bw-16,bh-94);
    ctx.fillStyle='#fff4d3';ctx.font='24px '+FONT;ctx.fillText(line,x+16,y+bh-15,bw-32);
   });
  }finally{busy=false;}
 }};
}
