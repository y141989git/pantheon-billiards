// Random two-/three-ball practice layouts, in physical metres.
export function randomPracticeLayout(count,model,pockets=[],random=Math.random){
 if(count!==2&&count!==3)throw Error('Выберите два или три шара.');
 const {width,height,radius}=model,margin=radius+.006,minDistance=radius*2+.010,balls=[];
 const valid=(x,y)=>balls.every(b=>Math.hypot(x-b.x,y-b.y)>=minDistance)&&pockets.every(p=>Math.hypot(x-p.x,y-p.y)>=radius*2.5);
 for(const id of ['cue','one','two'].slice(0,count)){
  let found=false;for(let attempt=0;attempt<2000;attempt++){
   const x=margin+random()*(width-2*margin),y=margin+random()*(height-2*margin);
   if(!valid(x,y))continue;
   balls.push({id,x,y});found=true;break;
  }
  if(!found)throw Error('Не удалось сформировать расстановку.');
 }
 return balls;
}
