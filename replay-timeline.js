import {makeWorld,setTableCue,step} from './physics-russian.js?v=242';
import {strikeExecution} from './break-2615.js?v=236';
import {launchFromHand} from './sandbox-throw.js?v=176';

export function makeReplayTimeline({balls,striker,params,execution,orientations},onProgress){
 const w=makeWorld(balls,{...params,recordTrails:false,recordSpeed:false});
 for(const b of w.balls)if(orientations?.[b.id])b.q=orientations[b.id].slice();
 if(execution.tableCue)setTableCue(w,execution.tableCue);
 const h=execution.handThrow;
 if(h)launchFromHand(w,striker,h.vx,h.vy,h.curve,h.spin);
 else strikeExecution(w,striker,execution);
 const {c,pockets,railsGeometry}=w,frames=[];
 const rackOrder=w.templateRackContacts?.map(b=>b.id)??null;
 const capture=()=>frames.push(structuredClone({time:w.time,balls:w.balls,eventCount:w.events.length,contacts:w.contacts,rails:w.rails,
  potted:w.potted,tableCue:w.tableCue,running:w.running,termination:w.termination}));
 const result=()=>({c,pockets,railsGeometry,events:w.events.slice(),frames:frames.slice(),rackOrder,duration:w.time,termination:w.termination});
 capture();
 onProgress?.(result()); // time zero: the lead-in is scrubbable before physics finishes
 let i=0,next=100;
 while(w.running){
  step(w);
  if(++i%100===0||!w.running)capture();
  if(onProgress&&w.running&&i===next){
   onProgress(result());
   next=i===100?1000:i*2;
  }
 }
 return result();
}
export function replayWorldAt(data,time){
 const end=Math.max(0,Math.min(time,data.duration)),frames=data.frames;
 let lo=0,hi=frames.length-1;
 while(lo<hi){const mid=Math.ceil((lo+hi)/2);if(frames[mid].time<=end+1e-8)lo=mid;else hi=mid-1;}
 const {eventCount,...state}=structuredClone(frames[lo]);
 const w={...state,c:data.c,pockets:data.pockets,railsGeometry:data.railsGeometry,events:data.events.slice(0,eventCount),trails:null};
 if(data.rackOrder)w.templateRackContacts=data.rackOrder.map(id=>w.balls.find(b=>b.id===id));
 // Preserve the integrator's 1 ms cadence; a partial step would change bounces.
 while(w.running&&w.time+w.c.dt<=end+1e-8)step(w);
 return w;
}

// Arrow keys move one 60-fps review frame, independently of playback rate.
export function stepReplayOffset(ms,direction,max){
 const cadence=60/1000,current=Math.round(ms*cadence);
 return Math.max(0,Math.min(max,Math.round((current+direction)/cadence)));
}

export function actualReplayPot(world,events,shot,selected=null){
 const pots=events?.filter(e=>e.kind==='pocket'&&e.ids?.length&&world.pockets.some(p=>p.id===e.pocket))??[];
 const intended=shot?.intent?.ball??(shot?.goalKind==='self'?shot.striker:shot?.goalTarget);
 const requested=pots.find(e=>e.pocket===selected?.pocket&&e.ids[0]===selected.ids?.[0]&&Math.abs(e.time-selected.time)<.001);
 const event=requested??pots.find(e=>e.ids[0]===intended&&e.pocket===(shot?.intent?.pocket??shot?.goalPocket))
  ??pots.find(e=>e.ids[0]===intended)??pots.find(e=>e.ids[0]===shot?.target)??pots[0];
 if(!event)return null;
 const p=world.pockets.find(p=>p.id===event.pocket);
 return {kind:'pocket',pocket:p.id,id:event.ids[0],time:event.time,center:[p.x,p.y],points:[]};
}
