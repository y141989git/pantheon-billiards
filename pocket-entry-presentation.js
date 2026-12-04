const cm=new Intl.NumberFormat('ru-RU',{maximumFractionDigits:1});

export function pocketOverflightLabel(event){
 const path=event?.overflight;
 if(event?.kind!=='pocket'||!Number.isFinite(path?.distanceM)||path.distanceM<0)return '';
 const rear=path.contacts?.some(e=>e.kind==='pocket-wall'&&e.surface==='back');
 const sides=path.contacts?.some(e=>e.surface?.startsWith('inside-'));
 const kind=rear?'Под железо':sides?'После касания стенки':path.hadJawContact?'После губки':'Чистый вход';
 return kind+' · пролёт '+cm.format(path.distanceM*100)+' см';
}

export function pocketEventAudio(event,measuredRear=false){
 if(event?.kind==='pocket-entry')return null;
 if(event?.kind==='pocket-wall')return event.surface==='back'?'iron':'jaw';
 // A measured wall has a separate contact event; the capture itself is a drop.
 if(event?.kind==='pocket')return event.overflight||measuredRear?'pocket':event.iron?'iron':'pocket';
 return undefined; // not a pocket event: continue with the normal audio route
}
