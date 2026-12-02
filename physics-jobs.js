// Pure dispatch shared by the worker and regression tests.
import {predict,solvePocket,exitGuide,bankGuide,masseGuide,cueApproachGuide} from './physics-russian.js?v=066';
import {pocketEntryMap} from './pocket-lab.js?v=066';
export function executePhysicsJob(kind,args){switch(kind){case 'cue-approach':return cueApproachGuide(...args);case 'masse':return masseGuide(...args);case 'pocket-map':return pocketEntryMap(...args);case 'predict':return predict(...args);case 'pocket':return solvePocket(...args);case 'exit':return exitGuide(...args);case 'bank':return bankGuide(...args);default:throw new Error('Неизвестный тип расчёта: '+kind);}}
