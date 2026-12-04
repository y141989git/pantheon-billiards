import {planPocketShots,planBallAutoAim} from './pocket-shot-planner.js?v=223';

self.onmessage = async ({data: {id, kind, args}}) => {
  try {
    const value = kind==='auto' ? planBallAutoAim(args, pocketId => self.postMessage({id,progress:{pocketId}})) : planPocketShots(args, object => self.postMessage({id, progress: {object}}));
    self.postMessage({id, ok: true, value});
  } catch (error) {
    self.postMessage({id, ok: false, error: error.message});
  }
};
