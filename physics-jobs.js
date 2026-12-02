import {solveSelectedPocket} from './pocket-solver.js?v=075';
import {runReferenceSuite} from './reference-shots.js?v=076';
// Pure dispatch shared by the worker and regression tests.
import {predict,solvePocket,exitGuide,bankGuide,masseGuide,cueApproachGuide} from './physics-russian.js?v=076';
import {pocketEntryMap} from './pocket-lab.js?v=071';
export function executePhysicsJob(kind,args){switch(kind){case 'selected-pocket':return solveSelectedPocket(...args);case 'reference-suite':return runReferenceSuite(...args);case 'cue-approach':return cueApproachGuide(...args);case 'masse':return masseGuide(...args);case 'pocket-map':return pocketEntryMap(...args);case 'predict':return predict(...args);case 'pocket':return solvePocket(...args);case 'exit':return exitGuide(...args);case 'bank':return bankGuide(...args);default:throw new Error('Неизвестный тип расчёта: '+kind);}}
