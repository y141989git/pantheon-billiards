import {planPocketShots} from './pocket-shot-planner.js?v=133';

self.onmessage = async ({data: {id, args}}) => {
  try {
    const value = await planPocketShots(args);
    self.postMessage({id, ok: true, value});
  } catch (error) {
    self.postMessage({id, ok: false, error: error.message});
  }
};
