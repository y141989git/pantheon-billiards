// Pure dispatch shared by the worker and regression tests.
import {predict,solvePocket,exitGuide,bankGuide} from './physics-russian.js?v=062';
import {pocketEntryMap} from './pocket-lab.js?v=061';
export function executePhysicsJob(kind,args){switch(kind){case 'pocket-map':return pocketEntryMap(...args);case 'predict':return predict(...args);case 'pocket':return solvePocket(...args);case 'exit':return exitGuide(...args);case 'bank':return bankGuide(...args);default:throw new Error('Неизвестный тип расчёта: '+kind);}}
