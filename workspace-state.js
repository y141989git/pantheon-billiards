// Versioned, local-only workspace data. Store shots, not simulated world objects.
export const HISTORY_LIMIT=10, POSITION_LIMIT=50,FINE_CUT_STEP=.0005;
export function recordShot(history,entry,replaceAt=null){
 const out=history.slice();
 if(Number.isInteger(replaceAt)&&replaceAt>=0&&replaceAt<out.length){out.splice(replaceAt, out.length-replaceAt,structuredClone(entry));}else out.push(structuredClone(entry));
 return out.slice(-HISTORY_LIMIT);
}
export function readWorkspace(storage,key,fallback=[]){try{const data=JSON.parse(storage.getItem(key)||'null');return Array.isArray(data)?data:fallback;}catch{return fallback;}}
export function saveWorkspace(storage,key,data){try{storage.setItem(key,JSON.stringify(data));return true;}catch{return false;}}
export function validPosition(s,keys){return !!s&&s.layout&&Object.entries(s.layout).every(([k,p])=>keys.includes(k)&&Array.isArray(p)&&p.length===2&&p.every(Number.isFinite))&&Number.isFinite(s.heading)&&Number.isFinite(s.power);}
export function fineAimOffset(offset,sign){return Math.max(-.9949,Math.min(.9949,offset+Math.sign(sign)*FINE_CUT_STEP));}
export function fineAngleStep(radius,distance){return Math.atan2(radius*2*FINE_CUT_STEP,Math.max(distance,radius*2));}
export function rightToLeftPower(fraction,max=4){return Math.max(0,Math.min(max,Math.round((1-fraction)*max*100)/100));}
