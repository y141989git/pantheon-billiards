// Display-only palette. The equipment and collision engine do not read this setting.
export const CUE_FINISH_KEY='onbill-cue-finish-v1';
export function normalizeCueFinish(value){return value==='burgundy'?'burgundy':'current';}
export function displayedBallColor(id,finish,recordedColors=null){
 const recorded=recordedColors?.[id];
 if(recorded==='white'||recorded==='yellow')return recorded;
 if(id!=='cue')return 'white';
 return !recordedColors&&normalizeCueFinish(finish)==='burgundy'?'burgundy':'yellow';
}
export const ballEdge={white:'#a49d6e',yellow:'#9b731c',burgundy:'#3b0c1a'};
export function burgundyGradient(id){
 return `<radialGradient id="${id}" cx="30%" cy="24%" r="80%"><stop stop-color="#aa526c"/><stop offset=".28" stop-color="#812c49"/><stop offset=".57" stop-color="#58152c"/><stop offset=".82" stop-color="#340a1b"/><stop offset="1" stop-color="#210712"/></radialGradient>`;
}
