import {correctSelectedPocket} from './pocket-solver.js?v=enter2';
import {planPocketShots,planBallAutoAim,planPocketSelfModes} from './pocket-shot-planner.js?v=full-tip';
import {planUnusualPocketShot} from './pocket-unusual.js?v=2';

self.onmessage = async ({data: {id, kind, args}}) => {
  try {
    const value = kind==='correction' ? correctSelectedPocket(...args) : kind==='unusual' ? planUnusualPocketShot(args) : kind==='selfModes' ? planPocketSelfModes(args,(mode,plan)=>self.postMessage({id,progress:{[mode]:plan}})) : kind==='object' ? {object:planPocketShots({...args,autoKind:'object'}).object} : kind==='auto' ? planBallAutoAim(args, pocketId => self.postMessage({id,progress:{pocketId}})) : planPocketShots(args, object => self.postMessage({id, progress: {object}}));
    self.postMessage({id, ok: true, value});
  } catch (error) {
    self.postMessage({id, ok: false, error: error.message});
  }
};
