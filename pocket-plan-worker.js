import {planPocketShots} from './pocket-shot-planner.js?v=152';

self.onmessage = async ({data: {id, args}}) => {
  try {
    const value = await planPocketShots(args, object => self.postMessage({id, progress: {object}}));
    self.postMessage({id, ok: true, value});
  } catch (error) {
    self.postMessage({id, ok: false, error: error.message});
  }
};
