// Russian Pyramid throat widths in SI metres, measured tip to tip.
// Normal is the existing 72 / 82 mm ФБСР profile; strict uses the
// lower bound of its ±1 mm tolerance. The worn preset is a deliberately
// generous simulator practice setup, not another competition standard.
const preset=(id,label,cornerMm,middleMm,jawRound=0)=>Object.freeze({
 id,label,cornerMm,middleMm,corner:cornerMm/1000,middle:middleMm/1000,jawRound
});
export const POCKET_PROFILE_ORDER=Object.freeze(['strict','normal','worn']);
export const DEFAULT_POCKET_PROFILE='normal';
export const POCKET_PROFILE_STORAGE='onbill-pocket-profile-v1';
export const POCKET_PROFILES=Object.freeze({
 strict:preset('strict','Строгий',71,81),
 normal:preset('normal','Нормальный',72,82),
 worn:preset('worn','Ведро',79,90,.0035)
});
export function normalizePocketProfile(key){
 return typeof key==='string'&&Object.hasOwn(POCKET_PROFILES,key)?key:DEFAULT_POCKET_PROFILE;
}
export function getPocketProfile(key){return POCKET_PROFILES[normalizePocketProfile(key)];}
// The rail and pocket geometry both consume the same widths.
// No restitution, flare, depth, catch threshold or artificial pot is added.
export function pocketProfileParams(key){
 const {id,corner,middle,jawRound}=getPocketProfile(key);
 return {pocketProfile:id,corner,middle,...(jawRound?{jawRound}:{})};
}
