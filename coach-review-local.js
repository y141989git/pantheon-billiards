import {readCoachFeedback} from './coach-feedback.js?v=292';
const defaultEndpoint='http://127.0.0.1:8770/onbill-coach-review';

// The public site never sends training records anywhere. The private Mac
// preview talks only to its own loopback bridge; no account or external API.
export function mountLocalCoachReview(root, endpoint=defaultEndpoint, onPlay=null){
 if(location.origin!=='http://127.0.0.1:8769'&&endpoint===defaultEndpoint)return;
 const dialog=root.querySelector('#labCoachArchive');
 if(!dialog)return;
 let active=false,again=false,delay=0;
 const style=document.createElement('style');style.textContent=`
 #labCoachArchive .coachReviewReply{padding:.32rem .48rem;margin:.5rem 0 .1rem;border-inline-start:3px solid var(--accent,#73bfa2);border-radius:.32rem;background:var(--bg,var(--panel));font-size:.84rem;line-height:1.4}
 #labCoachArchive .coachReviewReply button{margin:.32rem 0 .1rem}
 #labCoachArchive .coachReviewReply small{display:block;color:var(--muted);margin-top:.22rem}
 `;root.append(style);
 function show(replies){
  const valid=new Map(replies.filter(x=>typeof x?.recordId==='string'&&typeof x.body==='string'&&x.body.trim()).map(x=>[x.recordId,x]));
  for(const card of dialog.querySelectorAll('[data-coach-record-id]')){
   const existing=card.querySelector('.coachReviewReply');
   const reply=valid.get(card.dataset.coachRecordId);
   if(!reply){existing?.remove();continue;}
   const para=document.createElement('p');para.textContent=reply.body;
   const box=document.createElement('aside');box.className='coachReviewReply';box.dataset.reply=JSON.stringify(reply);
   if(existing?.dataset.reply===box.dataset.reply)continue;
   const title=document.createElement('strong');title.textContent='Ответ тренера OnBill';
   box.append(title,para);
   if(reply.basis){const basis=document.createElement('small');basis.textContent=reply.basis;box.append(basis);}
   if(reply.proposal&&onPlay){
    const button=document.createElement('button');button.type='button';button.textContent='▶ В симулятор';
    button.setAttribute('aria-label','В симулятор: вариант тренера');
    button.onclick=()=>{
     const entry=readCoachFeedback(localStorage).find(x=>x.id===reply.recordId);
     if(entry&&onPlay(entry.position,reply))dialog.close();
    };
    box.append(button);
   }
   if(existing)existing.replaceWith(box);else card.lastElementChild?.append(box);
  }
 }
 async function refresh(){
  if(active){again=true;return;}
  active=true;
  try{
   const reviews=readCoachFeedback(localStorage);
   if(!reviews.length)return;
   const response=await fetch(endpoint,{method:'POST',headers:{'Content-Type':'application/json'},cache:'no-store',
    body:JSON.stringify({records:reviews.filter(x=>x.note),ids:reviews.map(x=>x.id)})});
   if(!response.ok)return;
   const result=await response.json();
   if(dialog.open&&Array.isArray(result.replies))show(result.replies);
  }catch{}finally{active=false;if(again){again=false;void refresh();}}
 }
 function queue(){clearTimeout(delay);delay=setTimeout(refresh,100);}
 new MutationObserver(()=>{if(dialog.open)queue();}).observe(dialog,{attributes:true,attributeFilter:['open']});
 root.addEventListener('onbill:coach-review-saved',queue);
 window.addEventListener('focus',queue);
 setInterval(()=>{if(dialog.open&&!document.hidden)queue();},45000);
 queue();
}
