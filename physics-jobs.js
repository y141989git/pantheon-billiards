import {analyzeShotRisk} from './risk-model.js?v=133';
import {solveSelectedPocket} from './pocket-solver.js?v=133';
import {runReferenceSuite} from './reference-shots.js?v=133';
// Pure dispatch shared by the worker and regression tests.
import {predict,solvePocket,exitGuide,bankGuide,masseGuide,cueApproachGuide} from './physics-russian.js?v=133';
import {pocketEntryMap} from './pocket-lab.js?v=133';
export function executePhysicsJob(kind,args){switch(kind){case 'shot-risk':return analyzeShotRisk(...args);case 'selected-pocket':return solveSelectedPocket(...args);case 'reference-suite':return runReferenceSuite(...args);case 'cue-approach':return cueApproachGuide(...args);case 'masse':return masseGuide(...args);case 'pocket-map':return pocketEntryMap(...args);case 'predict':return predict(...args);case 'pocket':return solvePocket(...args);case 'exit':return exitGuide(...args);case 'bank':return bankGuide(...args);default:throw new Error('Неизвестный тип расчёта: '+kind);}}
