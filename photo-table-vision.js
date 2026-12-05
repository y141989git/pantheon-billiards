// Local-only photo geometry. This is a bounded RGB heuristic, not a classifier
// trained on playing equipment. Coordinates approximate ball centres.
const W=3.5,H=1.75,R=.0335,NX=420,NY=210,S=NX/W;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const d=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const cross=(a,b,c)=>(b.x-a.x)*(c.y-a.y)-(b.y-a.y)*(c.x-a.x);
function area(p){
 let sum=0;
 for(let i=0;i<p.length;i++){const a=p[i],b=p[(i+1)%p.length];sum+=a.x*b.y-b.x*a.y;}
 return Math.abs(sum)/2;
}
function isImage(img){
 return Number.isInteger(img?.width)&&Number.isInteger(img?.height)&&img.width>=40&&img.height>=40&&img?.data?.length>=4*img.width*img.height;
}
function validCorners(p){
 if(!Array.isArray(p)||p.length!==4||!p.every(q=>Number.isFinite(q?.x)&&Number.isFinite(q?.y)))return false;
 const turns=p.map((q,i)=>cross(q,p[(i+1)%4],p[(i+2)%4]));
 return turns.every(t=>t>1e-5)||turns.every(t=>t< -1e-5);
}
function orient(p){
 const e=p.map((q,i)=>d(q,p[(i+1)%4]));
 const first=e[0]+e[2],second=e[1]+e[3];
 const spread=(a,b)=>Math.max(a,b)/Math.max(1e-6,Math.min(a,b));
 // A camera facing a short rail can make the opposite short rails look
 // longer than the foreshortened long rails. Discount that perspective
 // asymmetry, while keeping the ordinary top-down orientation unchanged.
 const adjusted=first/second/Math.sqrt(spread(e[0],e[2])/spread(e[1],e[3]));
 return adjusted<.965?[p[1],p[2],p[3],p[0]]:p;
}
function projection(corners){
 if(!validCorners(corners))return null;
 const [a,b,c,e]=orient(corners),sx=a.x-b.x+c.x-e.x,sy=a.y-b.y+c.y-e.y;
 const bx=b.x-c.x,ex=e.x-c.x,by=b.y-c.y,ey=e.y-c.y,den=bx*ey-ex*by;
 if(Math.abs(den)<1e-8)return null;
 const g=(sx*ey-ex*sy)/den,h=(bx*sy-sx*by)/den;
 const m=b.x-a.x+g*b.x,n=e.x-a.x+h*e.x,p=b.y-a.y+g*b.y,q=e.y-a.y+h*e.y;
 const photo=(u,v)=>{
  const t=1+g*u+h*v;
  return {x:(m*u+n*v+a.x)/t,y:(p*u+q*v+a.y)/t};
 };
 const table=(x,y)=>{
  const A=m-x*g,B=n-x*h,C=p-y*g,D=q-y*h;
  const X=x-a.x,Y=y-a.y,t=A*D-B*C;
  if(Math.abs(t)<1e-8)return null;
  return {x:W*(D*X-B*Y)/t,y:H*(A*Y-C*X)/t};
 };
 return {photo,table};
}
export function tablePointToPhoto(x,y,corners){
 return projection(corners)?.photo(x/W,y/H)??null;
}
export function photoPointToTable(x,y,corners){
 return projection(corners)?.table(x,y)??null;
}
function cloth(r,g,b){
 const m=Math.max(g,b);
 return m>=62&&m-r>=Math.max(19,m*.19)&&g>=r*.88&&b<=g*2;
}
function hullOf(points){
 if(points.length<3)return points;
 const sorted=points.slice().sort((a,b)=>a.x-b.x||a.y-b.y),lo=[],hi=[];
 for(const q of sorted){
  while(lo.length>1&&cross(lo.at(-2),lo.at(-1),q)<=0)lo.pop();
  lo.push(q);
 }
 for(let i=sorted.length-1;i>=0;i--){
  const q=sorted[i];while(hi.length>1&&cross(hi.at(-2),hi.at(-1),q)<=0)hi.pop();
  hi.push(q);
 }
 return lo.slice(0,-1).concat(hi.slice(0,-1));
}
function quadOf(hull){
 const p=hull.slice();
 while(p.length>22){
  let best=Infinity,at=0;
  for(let i=0;i<p.length;i++){
   const j=Math.abs(cross(p[(i+p.length-1)%p.length],p[i],p[(i+1)%p.length]));
   if(j<best){best=j;at=i;}
  }
  p.splice(at,1);
 }
 let best=0,out=null;
 for(let i=0;i<p.length-3;i++)for(let j=i+1;j<p.length-2;j++)for(let k=j+1;k<p.length-1;k++)for(let l=k+1;l<p.length;l++){
  const score=Math.abs(cross(p[i],p[j],p[k])+cross(p[i],p[k],p[l]));
  if(score>best){best=score;out=[p[i],p[j],p[k],p[l]];}
 }
 return out;
}
function fitEdge(points,a,b,step){
 const qx=b.x-a.x,qy=b.y-a.y,len=Math.hypot(qx,qy),ux=qx/len,uy=qy/len;
 const pointsNear=points.flatMap(p=>{
  const dx=p.x-a.x,dy=p.y-a.y,t=dx*ux+dy*uy,e=dy*ux-dx*uy;
  return t>len*.16&&t<len*.84&&Math.abs(e)<step*2.3?[[t,e]]:[];
 });
 let w=0,t=0,e=0,tt=0,te=0;
 for(const [x,y] of pointsNear){w++;t+=x;e+=y;tt+=x*x;te+=x*y;}
 const det=w*tt-t*t;
 if(w<6||Math.abs(det)<1)return {a,b};
 const slope=(w*te-t*e)/det,offset=(e-slope*t)/w;
 if(Math.abs(slope)>.09||Math.abs(offset)>step*2.3)return {a,b};
 const map=n=>({x:a.x+n*ux-(offset+slope*n)*uy,y:a.y+n*uy+(offset+slope*n)*ux});
 return {a:map(0),b:map(len)};
}
function intersection(l,r){
 const dx=l.b.x-l.a.x,dy=l.b.y-l.a.y,ux=r.b.x-r.a.x,uy=r.b.y-r.a.y;
 const den=dx*uy-dy*ux;if(Math.abs(den)<1e-6)return null;
 const t=((r.a.x-l.a.x)*uy-(r.a.y-l.a.y)*ux)/den;
 return {x:l.a.x+t*dx,y:l.a.y+t*dy};
}
// On some near-overhead photos the rail cap is covered in the exact same
// fabric as the bed. The cloth blob then includes the cap and makes shots
// look too far from cushions. Prefer a narrow, continuous interior seam,
// but only if it is independently present on the opposite edge as well.
function innerClothRailNoses(img,p){
 const lengths=p.map((q,i)=>d(q,p[(i+1)%4]));
 const spread=(a,b)=>Math.max(a,b)/Math.max(1e-6,Math.min(a,b));
 if(spread(lengths[0],lengths[2])>1.27||spread(lengths[1],lengths[3])>1.27)return p;
 const L=.2126,G=.7152,B=.0722;
 const blend=(a,b,t)=>({x:a.x+(b.x-a.x)*t,y:a.y+(b.y-a.y)*t});
 const median=a=>a.slice().sort((x,y)=>x-y)[a.length>>1];
 function rail(i){
  const a=p[i],b=p[(i+1)%4],c=p[(i+3)%4],e=p[(i+2)%4],hits=[];
  for(let n=0;n<25;n++){
   const u=.10+n*.8/24;
   if(u>.45&&u<.55)continue; // middle pocket and its surrounding metal
   const x=blend(a,b,u),y=blend(c,e,u);
   const at=t=>{const v=blend(x,y,t);return sample(img,v.x,v.y);};
   const lum=rgb=>L*rgb[0]+G*rgb[1]+B*rgb[2];
   const values=[];
   for(let k=0;k<=67;k++)values.push(at(k*.00125));
   const light=values.map(lum);
   let best=0,where=-1;
   const probe=Math.min(12,Math.max(4,Math.ceil(2.7/(d(x,y)*.00125))));
   for(let k=Math.max(12,probe+1);k<=50;k++){
    const recent=(light[k-probe-1]+light[k-probe]+light[k-probe+1])/3;
    const next=(light[k+probe+1]+light[k+probe+3]+light[k+probe+5])/3;
    if(!cloth(...values[k-probe])||!cloth(...values[k+probe+3]))continue;
    const strength=Math.min(recent,next)-light[k];
    if(strength>=Math.max(9,Math.min(recent,next)*.10)&&strength>best){
     best=strength;where=k;
    }
   }
   if(where>=0)hits.push([u,where*.00125,best]);
  }
  if(hits.length<12)return null;
  const middle=median(hits.map(q=>q[1]));
  const inliers=hits.filter(q=>Math.abs(q[1]-middle)<=.009);
  if(inliers.length<12||inliers.at(-1)[0]-inliers[0][0]<.57||median(inliers.map(q=>q[2]))<12)return null;
  let n=0,t=0,v=0,tt=0,tv=0;
  for(const [x,y] of inliers){n++;t+=x;v+=y;tt+=x*x;tv+=x*y;}
  const denom=n*tt-t*t;
  if(denom<=1e-6)return null;
  const slope=(n*tv-t*v)/denom,offset=(v-slope*t)/n;
  if(Math.abs(slope)>.024||Math.min(offset,offset+slope)<.008||Math.max(offset,offset+slope)>.068)return null;
  if(median(inliers.map(([t,v])=>Math.abs(v-(offset+slope*t))))>.0035)return null;
  return {a:blend(a,c,offset),b:blend(b,e,offset+slope),start:offset,end:offset+slope};
 }
 const lines=p.map((a,i)=>rail(i));
 for(let i=0;i<2;i++){
  if(!lines[i]||!lines[i+2]||Math.abs((lines[i].start+lines[i].end)-(lines[i+2].start+lines[i+2].end))>.045){
   lines[i]=null;lines[i+2]=null;
  }
 }
 if(!lines.some(Boolean))return p;
 const edges=p.map((a,i)=>lines[i]??{a,b:p[(i+1)%4]});
 const refined=p.map((q,i)=>intersection(edges[(i+3)%4],edges[i])??q);
 return validCorners(refined)&&area(refined)>area(p)*.82?refined:p;
}
// Trim local protrusions from the hull using the stable felt boundary
// across the middle of each side (a rail ornament need not be at a corner).
function stabilizeClothBoundary(img,p){
 const mix=(a,b,t)=>({x:a.x+(b.x-a.x)*t,y:a.y+(b.y-a.y)*t});
 const median=a=>[...a].sort((x,y)=>x-y)[a.length>>1];
 const edge=p.map((a,i)=>{
  const b=p[(i+1)%4],c=p[(i+3)%4],e=p[(i+2)%4],observations=[];
  for(let j=1;j<=25;j++){
   const u=j/26;if(u>.44&&u<.56||u<.10||u>.90)continue;
   const x=mix(a,b,u),y=mix(c,e,u);
   const isFelt=t=>{const q=mix(x,y,t);return cloth(...sample(img,q.x,q.y));};
   let consecutive=0,last=.13;
   for(let t=.13;t>=-.07;t-=.0025){
    if(isFelt(t)){consecutive=0;last=t;}
    else if(++consecutive>=5){observations.push([u,last]);break;}
   }
  }
  if(observations.length<12)return {a,b};
  const slopes=[];
  for(let i=0;i<observations.length;i++)for(let j=i+1;j<observations.length;j++){
   const [x,v]=observations[i],[y,w]=observations[j];if(y-x>.27)slopes.push((w-v)/(y-x));
  }
  if(!slopes.length)return {a,b};
  const m=median(slopes),n=median(observations.map(([u,t])=>t-u*m));
  const inliers=observations.filter(([u,t])=>Math.abs(t-(u*m+n))<.010);
  if(inliers.length<12||inliers.at(-1)[0]-inliers[0][0]<.57||Math.max(Math.abs(n),Math.abs(n+m))>.12)return {a,b};
  if(Math.max(Math.abs(n),Math.abs(n+m))<.008)return {a,b};
  return {a:mix(a,c,n),b:mix(b,e,n+m)};
 });
 const q=p.map((a,i)=>intersection(edge[(i+3)%4],edge[i])??a);
 return validCorners(q)&&area(q)>area(p)*.85&&area(q)<area(p)*1.10?q:p;
}
function order(p){
 const i=p.reduce((i,a,k)=>a.x+a.y<p[i].x+p[i].y?k:i,0);
 return p.slice(i).concat(p.slice(0,i));
}
export function detectTableCorners(img){
 if(!isImage(img))return null;
 const {width,height,data}=img,step=Math.max(1,Math.ceil(Math.max(width,height)/260));
 const nx=Math.floor(width/step),ny=Math.floor(height/step),mask=new Uint8Array(nx*ny),seen=new Uint8Array(nx*ny);
 for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){
  const k=(j*step*width+i*step)*4;if(cloth(data[k],data[k+1],data[k+2]))mask[j*nx+i]=1;
 }
 const todo=new Int32Array(mask.length);
 let size=0,outline=null;
 for(let start=0;start<mask.length;start++){
  if(!mask[start]||seen[start])continue;
  let head=0,end=1;todo[0]=start;seen[start]=1;
  while(head<end){
   const k=todo[head++],x=k%nx,y=(k-x)/nx;
   for(const m of [x?k-1:-1,x+1<nx?k+1:-1,y?k-nx:-1,y+1<ny?k+nx:-1]){
    if(m>=0&&mask[m]&&!seen[m]){seen[m]=1;todo[end++]=m;}
   }
  }
  if(end<=size)continue;
  size=end;outline=[];
  for(let i=0;i<end;i++){
   const k=todo[i],x=k%nx,y=(k-x)/nx;
   if(!x||x===nx-1||!y||y===ny-1||!mask[k-1]||!mask[k+1]||!mask[k-nx]||!mask[k+nx])outline.push({x:x*step,y:y*step});
  }
 }
 if(!outline||size<mask.length*.14||size>mask.length*.94)return null;
 const hull=hullOf(outline),q=quadOf(hull);
 if(!q||!validCorners(q))return null;
 const A=area(q),edges=q.map((a,i)=>d(a,q[(i+1)%4]));
 if(A<width*height*.15||A/area(hull)<.88||size*step*step/A<.72||Math.min(...edges)<Math.min(width,height)*.19)return null;
 const lines=q.map((p,i)=>fitEdge(outline,p,q[(i+1)%4],step));
 const refined=q.map((p,i)=>{
  const point=intersection(lines[(i+3)%4],lines[i]);
  return point&&d(point,p)<=step*5?point:p;
 });
 const found=validCorners(refined)?refined:q;
 // A clipped candidate can invent the location of a cushion. Ask for edits.
 if(found.some(p=>p.x<step||p.y<step||p.x>width-step*2||p.y>height-step*2))return null;
 return order(innerClothRailNoses(img,stabilizeClothBoundary(img,found)));
}
function sample(img,px,py){
 const {width,height,data}=img;
 const x=clamp(px,0,width-1),y=clamp(py,0,height-1),i=Math.floor(x),j=Math.floor(y);
 const a=x-i,b=y-j,k=(j*width+i)*4,l=i+1<width?k+4:k,m=j+1<height?k+width*4:k,n=m+(i+1<width?4:0);
 return [0,1,2].map(c=>(1-b)*((1-a)*data[k+c]+a*data[l+c])+b*((1-a)*data[m+c]+a*data[n+c]));
}
function classify(r,g,b,feltRed){
 const hi=Math.max(r,g,b),lo=Math.min(r,g,b),ch=hi-lo;
 if(ch<72&&r>g*.78&&g>b*.8&&r>=Math.max(98,feltRed+25)&&hi>138)return 1;
 if(r>Math.max(115,feltRed+24)&&g>95&&r>.84*g&&b<.73*Math.min(r,g)&&ch>39)return 2;
 if(r>Math.max(107,feltRed+26)&&r>1.27*g&&r>1.24*b&&ch>37)return 3;
 return 0;
}
// Resolve a joined foreground island against the known 67 mm ball scale.
// Accept only centers that independently show a bright core and a visible
// round edge in several directions. The global fit never guesses the count.
function splitTouchingIsland(labels,owners,id,bounds,size){
 const {minX,maxX,minY,maxY}=bounds,bw=maxX-minX+1,bh=maxY-minY+1;
 const fill=size/(bw*bh),slender=Math.max(bw,bh)/Math.min(bw,bh);
 if(size<36||size>1600||Math.max(bw,bh)>62||Math.min(bw,bh)<4)return null;
 const x=(minX+maxX+1)/2/S,y=(minY+maxY+1)/2/S;
 const region={x,y,radius:Math.hypot(bw,bh)/2/S,count:0,uncertain:true};
 // Broad merged racks can still be worth checking even when too saturated
 // to locate independent centers. Reject long cue shafts and boxy graphics.
 const rackLike=size>146&&slender<2.65&&fill>.35&&fill<.89&&Math.min(bw,bh)>R*S*2.6;
 if(size>850||fill>.90)return rackLike?{...region,balls:[]}:null;
 const belongs=(x,y)=>{
  const ix=Math.round(x),iy=Math.round(y);
  return ix>=0&&ix<NX&&iy>=0&&iy<NY&&owners[iy*NX+ix]===id?labels[iy*NX+ix]:0;
 };
 const directions=Array.from({length:24},(_,i)=>[Math.cos(i*Math.PI/12),Math.sin(i*Math.PI/12)]);
 const matches=[];
 for(let cy=minY;cy<=maxY;cy+=.5)for(let cx=minX;cx<=maxX;cx+=.5){
  if(!belongs(cx,cy))continue;
  for(const radius of [R*S*.84,R*S*.96,R*S*1.08,R*S*1.20]){
   const types=[0,0,0,0],sectors=new Set();
   let core=0,inCount=0,edge=0;
   for(let j=0;j<24;j++){
    const [dx,dy]=directions[j];
    const inner=belongs(cx+radius*.54*dx,cy+radius*.54*dy);
    if(inner){core++;types[inner]++;}
    if(belongs(cx+radius*.78*dx,cy+radius*.78*dy)){
     inCount++;
     if(!belongs(cx+radius*1.25*dx,cy+radius*1.25*dy)){edge++;sectors.add(j>>2);}
    }
   }
   if(core<21||inCount<18||edge<9||sectors.size<3)continue;
   const type=types[2]/core>.66?2:types[3]/core>.35?3:1;
   matches.push({cx,cy,radius,type,score:edge+.38*inCount+.18*core+1.2*sectors.size-Math.abs(radius-R*S)});
  }
 }
 const selected=[];
 // Require physical separation; permit only grid rounding before the
 // deterministic sub-grid separation below.
 for(const m of matches.sort((a,b)=>b.score-a.score)){
  if(selected.length>=16||selected.some(p=>Math.hypot(p.cx-m.cx,p.cy-m.cy)<R*S*1.85))continue;
  selected.push(m);
 }
 // More than one supported peak is required before replacing the blob.
 // An unresolved but compact shape still marks the region in the editor.
 const probable=rackLike||(size>75&&Math.max(bw,bh)>R*S*2.52&&slender<2.65&&fill<.84);
 if(!probable&&selected.length<2)return null;
 const seeds=selected.length>=2?selected:[];
 for(let pass=0;pass<6;pass++){
  for(let i=0;i<seeds.length;i++)for(let j=i+1;j<seeds.length;j++){
   const a=seeds[i],b=seeds[j],dx=b.cx-a.cx,dy=b.cy-a.cy,gap=Math.hypot(dx,dy),target=(2*R+.0004)*S;
   if(gap>=target||gap<1e-6)continue;
   const shift=(target-gap)/gap*.5;
   a.cx-=dx*shift;a.cy-=dy*shift;b.cx+=dx*shift;b.cy+=dy*shift;
  }
 }
 return {...region,balls:seeds.map(m=>({x:(m.cx+.5)/S,y:(m.cy+.5)/S,type:m.type,score:2}))};
}
const colorNames=['none','white','yellow','red'];
function empty(reason){return {balls:[],striker:null,confidence:'low',reasons:[reason],clusters:[]};}
export function detectTableBalls(img,corners){
 if(!isImage(img))return empty('image');
 if(!validCorners(corners)||area(corners)<200||corners.some(p=>p.x< -1||p.x>img.width||p.y< -1||p.y>img.height))return empty('corners');
 const proj=projection(corners);
 if(!proj)return empty('corners');
 const hueSample=[];
 for(let j=0;j<=13;j++)for(let i=0;i<=25;i++){
  const q=proj.photo((i+1)/27,(j+1)/15);
  if(!Number.isFinite(q.x)||!Number.isFinite(q.y))return empty('corners');
  const rgb=sample(img,q.x,q.y);if(cloth(...rgb))hueSample.push(rgb[0]);
 }
 const reasons=[];
 if(hueSample.length<180)reasons.push('cloth');
 const feltRed=hueSample.length?hueSample.sort((a,b)=>a-b)[hueSample.length>>1]:50;
 const labels=new Uint8Array(NX*NY),seen=new Uint8Array(NX*NY);
 for(let j=0;j<NY;j++)for(let i=0;i<NX;i++){
  const q=proj.photo((i+.5)/NX,(j+.5)/NY);
  labels[j*NX+i]=classify(...sample(img,q.x,q.y),feltRed);
 }
 const todo=new Int32Array(labels.length),owners=new Int32Array(labels.length),candidates=[],clusters=[];
 let ambiguous=false;
 for(let start=0;start<labels.length;start++){
  if(!labels[start]||seen[start])continue;
  seen[start]=1;todo[0]=start;
  let head=0,end=1,minX=NX,maxX=0,minY=NY,maxY=0,sx=0,sy=0,types=[0,0,0,0];
  while(head<end){
   const k=todo[head++],x=k%NX,y=(k-x)/NX;
   owners[k]=start+1;
   minX=Math.min(minX,x);minY=Math.min(minY,y);maxX=Math.max(maxX,x);maxY=Math.max(maxY,y);sx+=x;sy+=y;types[labels[k]]++;
   for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++){
    if((a||b)&&x+a>=0&&x+a<NX&&y+b>=0&&y+b<NY){
     const n=k+a+b*NX;if(labels[n]&&!seen[n]){seen[n]=1;todo[end++]=n;}
    }
   }
  }
  if(end<12)continue;
  const bw=maxX-minX+1,bh=maxY-minY+1,ratio=Math.max(bw,bh)/Math.min(bw,bh),fill=end/(bw*bh);
  if(end>=36&&Math.max(bw,bh)>R*S*2.52){
   const cluster=splitTouchingIsland(labels,owners,start+1,{minX,maxX,minY,maxY},end);
   if(cluster){
    const id=clusters.length;
    const {balls:found,...region}=cluster;
    clusters.push(region);
    for(const b of found){
     if(b.x<R||b.y<R||b.x>W-R||b.y>H-R)continue;
     candidates.push({...b,cluster:id});
    }
    ambiguous=true;
    continue;
   }
  }
  if(end>146||ratio>2.9||fill<.45||Math.min(bw,bh)<3||Math.max(bw,bh)>23){
   if(end>=28&&bw>=4&&bh>=4)ambiguous=true;
   continue;
  }
  const x=(sx/end+.5)/S,y=(sy/end+.5)/S;
  if(x<R*.7||y<R*.7||x>W-R*.7||y>H-R*.7){ambiguous=true;continue;}
  const type=types[2]/end>.66?2:types[3]/end>.35?3:1,score=Math.abs(Math.log(end/43))+.45*Math.log(ratio)+.45*Math.abs(fill-.73);
  candidates.push({x:clamp(x,R,W-R),y:clamp(y,R,H-R),type,score});
 }
 const accepted=[];
 for(const c of candidates.sort((a,b)=>a.score-b.score)){
  if(accepted.some(a=>d(a,c)<2*R)){ambiguous=true;continue;}
  accepted.push(c);
 }
 if(accepted.length>16){ambiguous=true;accepted.length=16;}
 if(ambiguous)reasons.push('ambiguous');
 if(clusters.length)reasons.push('touching');
 for(const c of accepted)if(c.cluster!==undefined)clusters[c.cluster].count++;
 if(!accepted.length)reasons.push('empty');
 const yellow=accepted.filter(c=>c.type===2),red=accepted.filter(c=>c.type===3);
 // The recognizable cue is independent of the quality of the whole layout.
 // Prefer a single clear yellow. In a set of whites, a unique clear red is
 // also a useful cue candidate; multiple reds or yellows are not guessed.
 const cue=yellow.length===1?yellow[0]:
  !yellow.length&&red.length===1&&accepted.length>1?red[0]:null;
 if(!cue)reasons.push('cue');
 accepted.sort((a,b)=>a.x-b.x||a.y-b.y);
 let k=0;
 const balls=accepted.map(b=>({
  id:b===cue?'cue':'ball-'+(++k),x:Math.round(b.x*10000)/10000,y:Math.round(b.y*10000)/10000,color:colorNames[b.type]
 }));
 return {balls,striker:cue?'cue':null,confidence:reasons.length?'low':'high',reasons,clusters};
}

// Detect a physical cue, not the heading of a row of balls. A shaft must
// appear as an isolated thin bright strip that begins beside one ball and
// points away from it for a sustained distance.
export function detectPhotoCueDirection(img,corners,balls,striker=null){
 if(!isImage(img)||!Array.isArray(balls)||!balls.length||balls.length>16)return null;
 const projectionFit=projection(corners);if(!projectionFit)return null;
 const usable=balls.filter(b=>typeof b?.id==='string'&&Number.isFinite(b.x)&&Number.isFinite(b.y)&&b.x>=0&&b.x<=W&&b.y>=0&&b.y<=H);
 if(!usable.length||striker!==null&&!usable.some(b=>b.id===striker))return null;
 const scale=240,width=Math.round(W*scale),height=Math.round(H*scale);
 const light=new Uint8Array(width*height),felt=new Uint8Array(width*height);
 for(let y=0;y<height;y++)for(let x=0;x<width;x++){
  const q=projectionFit.photo((x+.5)/width,(y+.5)/height),i=y*width+x;
  if(q.x<0||q.x>=img.width||q.y<0||q.y>=img.height)continue;
  const [r,g,b]=sample(img,q.x,q.y);light[i]=r>g*.74&&g>64?Math.round(r):0;
  felt[i]=cloth(r,g,b)?1:0;
 }
 const cell=(x,y)=>{
  const i=Math.floor(x*scale),j=Math.floor(y*scale);
  return i<0||i>=width||j<0||j>=height?-1:j*width+i;
 };
 function stripe(x,y,nx,ny){
  const m=cell(x,y);
  if(m<0||light[m]<117||felt[m])return false;
  // Flanking cloth is necessary to reject forearms, bright bulk objects,
  // fabric lettering and most rail trims. The shaft itself can be wood or ivory.
  const a=cell(x-nx*.017,y-ny*.017),b=cell(x+nx*.017,y+ny*.017);
  if(a<0||b<0||!felt[a]||!felt[b])return false;
  return light[m]-Math.max(light[a],light[b])>=42;
 }
 function evaluate(ball,theta,off){
  const ux=Math.cos(theta),uy=Math.sin(theta),nx=-uy,ny=ux;
  const bx=ball.x+nx*off,by=ball.y+ny*off;
  const at=(t,lateral=0)=>stripe(bx+t*ux+nx*lateral,by+t*uy+ny*lateral,nx,ny);
  if(!at(.047)&&!at(.062)&&!at(.077))return null;
  if(!at(.096)&&!at(.118)&&!at(.14))return null;
  let forward=0;
  for(const t of [.064,.086,.11,.134,.158,.182])if([-.016,-.008,0,.008,.016].some(l=>at(-t,l)))forward++;
  if(forward>=3)return null; // a straight line painted on both sides is not a cue
  let count=0,last=0,chain=0,longest=0,gap=0;
  for(let i=0;i<54;i++){
   const t=.044+.014*i;
   if(at(t)){count++;last=t;chain=gap>2?1:chain+1+gap;longest=Math.max(longest,chain);gap=0;}
   else if(++gap>2)chain=0;
  }
  if(count<22||last<.345||longest<14||count*.014<.57*(last-.044))return null;
  return {theta,off,score:count+.14*longest-0.45*forward-22*Math.abs(off)};
 }
 function scan(ball){
  let best=null;const near=[];
  for(let i=0;i<360;i++){
   const theta=i*Math.PI/180;
   for(const off of [-.024,-.016,-.008,0,.008,.016,.024]){
    const q=evaluate(ball,theta,off);
    if(q){near.push(q);if(!best||q.score>best.score)best=q;}
   }
  }
  if(!best)return null;
  const start=best;
  for(let j=-6;j<=6;j++)for(let k=-3;k<=3;k++){
   const off=start.off+k*.002;
   if(Math.abs(off)>.028)continue;
   const q=evaluate(ball,start.theta+j*Math.PI/720,off);
   if(q&&q.score>best.score)best=q;
  }
  const apart=(a,b)=>Math.abs(Math.atan2(Math.sin(a-b),Math.cos(a-b)));
  if(near.some(q=>q.score>=best.score*.83&&apart(q.theta,best.theta)>8*Math.PI/180))return null;
  return {...best,id:ball.id};
 }
 const candidates=usable.map(scan).filter(Boolean).sort((a,b)=>b.score-a.score);
 const first=candidates[0],second=candidates[1];
 if(!first||striker!==null&&first.id!==striker||second&&second.score>=.8*first.score)return null;
 // Ray was probed from the ball back towards the butt of the cue.
 return {striker:first.id,heading:Math.atan2(-Math.sin(first.theta),-Math.cos(first.theta))};
}
