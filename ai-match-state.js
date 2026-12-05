const allowed=new Set(['mixed','realistic','exact']);
export function normalizeAiReality(mode){return allowed.has(mode)?mode:'mixed';}
// Mixed chooses how accurately to execute a real planned shot. Both cases
// still use the same physics; neither a goal nor a miss is ever scripted.
export function aiShotReality(mode,plan,draw=Math.random()){
 const value=normalizeAiReality(mode);
 if(value!=='mixed')return value;
 const risk=plan?.kind==='creative'||plan?.kind==='safety'?.64:plan?.kind==='break-self'?.27:plan?.kind==='self'?.45:.43;
 const errorChance=Math.max(.16,Math.min(.78,risk+(Number(plan?.power??0)>3.8&&plan?.kind!=='break-self'?.09:0)));
 return draw<errorChance?'realistic':'exact';
}
export function preserveAiRun(run,{mode,ballsRemaining}){
 return !!run&&!run.complete&&mode==='pyramid'&&ballsRemaining>=2;
}
