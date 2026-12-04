import {onbillSyncConfig} from './onbill-sync-config.js';
import {createPreferenceSync,makePreferenceApi} from './preferences-sync.js';

function configured({url,publishableKey}){
 try{
   const u=new URL(url);
   return u.protocol==='https:'&&u.hostname.endsWith('.supabase.co')&&!u.username&&!u.password&&
     u.pathname==='/'&&!u.search&&!u.hash&&/^sb_publishable_[A-Za-z0-9_-]+$/.test(publishableKey);
 }catch{return false;}
}
let bundle;
function createBrowserAuth(){
 return bundle??=new Promise((resolve,reject)=>{
  const script=document.createElement('script');
  script.src=new URL('./vendor/supabase.js',import.meta.url).href;
  script.async=true;
  script.onload=()=>typeof globalThis.supabase?.createClient==='function'?resolve(globalThis.supabase.createClient):
    reject(new Error('Supabase SDK unavailable'));
  script.onerror=()=>reject(new Error('Supabase SDK unavailable'));
  document.head.append(script);
 }).catch(error=>{bundle=null;throw error;});
}
export function mountOnBillAccount(button,{config=onbillSyncConfig,loadFactory=createBrowserAuth,canReload=()=>true}={}){
 if(!button)return;
 const dialog=document.createElement('dialog');
 dialog.className='labPositionDialog onbillAccount';
 dialog.setAttribute('aria-labelledby','onbillAccountTitle');
 dialog.innerHTML=`
 <div class="labExtrasHead"><strong id="onbillAccountTitle">Аккаунт и настройки</strong>
 <button type="button" data-close aria-label="Закрыть аккаунт">×</button></div>
 <p data-offline hidden>Облачная синхронизация пока не подключена. Настройки остаются на этом устройстве.</p>
 <form data-mail hidden><label>Почта <input type="email" name="email" maxlength="254" autocomplete="email" required></label>
 <button>Получить код</button></form>
 <form data-code hidden><label>Код из письма <input name="token" autocomplete="one-time-code" inputmode="numeric" pattern="[0-9]{6,10}" required></label>
 <button>Войти</button><button type="button" data-another>Изменить почту</button></form>
 <section data-account hidden><p>Настройки этого аккаунта: <strong data-identity></strong></p>
 <p>Синхронизируются оформление стола, сукно, лузы, шары и другие личные настройки. Расстановки, удары и файлы остаются только на устройстве.</p>
 <div class="labControls"><button type="button" data-pull>Проверить обновления</button>
 <button type="button" data-publish title="Перенести настройки этого устройства только там, где их ещё нет в аккаунте">Перенести первоначальные настройки</button>
 <button type="button" data-apply hidden>Применить после перезагрузки</button>
 <button type="button" data-out>Выйти</button></div></section>
 <p data-status role="status" aria-live="polite"></p>`;
 document.body.append(dialog);
 const $=selector=>dialog.querySelector(selector);
 const mail=$('[data-mail]'),code=$('[data-code]'),identity=$('[data-identity]'),status=$('[data-status]');
 const hasBackend=configured(config);
 let client=null,syncer=null,ready=null,email='',uid=null,busy=false,pendingApply=false;
 function say(message){status.textContent=message;}
 function refresh(){
  $('[data-offline]').hidden=hasBackend;
  $('[data-account]').hidden=!uid;
  mail.hidden=!hasBackend||!ready||!!uid||!!email;
  code.hidden=!hasBackend||!ready||!!uid||!email;
  $('[data-apply]').hidden=!pendingApply||!uid;
  for(const entry of dialog.querySelectorAll('form button,[data-pull],[data-publish],[data-out]'))entry.disabled=busy;
  $('[data-publish]').disabled=busy||pendingApply;
 }
 async function withBusy(fn){
  if(busy)return;
  busy=true;refresh();
  try{await fn();}catch{say('Не удалось связаться с аккаунтом. Локальные настройки сохранены.');}
  finally{busy=false;refresh();}
 }
 function attach(user){
  const next=user?.id??null;
  if(next===uid)return;
  syncer?.stop();uid=next;email='';pendingApply=false;identity.textContent=user?.email??'';
  syncer=next?createPreferenceSync({storage:localStorage,userId:next,api:makePreferenceApi(client)}):null;
  refresh();
  if(next)void syncNow(false,true);
 }
 async function start(){
  if(!hasBackend)return;
  if(ready)return ready;
  ready=(async()=>{
   const factory=await loadFactory();
   client=factory(config.url,config.publishableKey,{auth:{storageKey:'onbill-account-auth-v1',
     persistSession:true,autoRefreshToken:true,detectSessionInUrl:false}});
   client.auth.onAuthStateChange((_event,session)=>setTimeout(()=>attach(session?.user),0));
   const {data,error}=await client.auth.getSession();
   if(error)throw error;
   attach(data.session?.user);
  })();
  try{await ready;}catch(e){ready=null;throw e;}finally{refresh();}
 }
 async function syncNow(publish=false,quiet=false){
  if(!syncer||pendingApply)return;
  if(!navigator.onLine){if(!quiet)say('Нет подключения. Настройки остаются на устройстве.');return;}
  const instance=syncer;
  try{
   const r=await instance.sync({publishLocal:publish,canApply:canReload});
   if(instance!==syncer)return;
   if(!r.ok){
    if(!quiet)say('Настройки остались на устройстве. Сервер не принял обновление.');
    return;
   }
   pendingApply=r.applied.length>0;
   if(pendingApply)say('Новые настройки загружены. Примените их между ударами: страница обновится.');
   else if(r.deferred&&!quiet)say('Доиграйте удар, затем можно будет загрузить настройки.');
   else if(!quiet)say(publish?'Первоначальные настройки сохранены там, где их ещё не было.':'Настройки синхронизированы.');
  }catch{if(!quiet)say('Синхронизация недоступна. Настройки остались на устройстве.');}
  refresh();
 }
 button.onclick=()=>{
  if(!dialog.open)dialog.showModal();
  refresh();
  if(hasBackend)void withBusy(start);
 };
 $('[data-close]').onclick=()=>dialog.close();
 mail.onsubmit=e=>{
  e.preventDefault();const address=new FormData(mail).get('email')?.trim();if(!address||!client)return;
  void withBusy(async()=>{
   const {error}=await client.auth.signInWithOtp({email:address});
   if(error){say('Не удалось отправить код. Проверьте адрес или попробуйте через минуту.');return;}
   email=address;say('Код отправлен. Введите его из письма.');
  });
 };
 code.onsubmit=e=>{
  e.preventDefault();const token=new FormData(code).get('token')?.trim();if(!token||!email||!client)return;
  void withBusy(async()=>{
   const {data,error}=await client.auth.verifyOtp({email,token,type:'email'});
   if(error){say('Код не подошёл или истёк. Попробуйте ещё раз.');return;}
   code.reset();say('Вы вошли в аккаунт.');attach(data.user??data.session?.user);
  });
 };
 $('[data-another]').onclick=()=>{email='';code.reset();say('');refresh();mail.querySelector('input').focus();};
 $('[data-pull]').onclick=()=>void withBusy(()=>syncNow());
 $('[data-publish]').onclick=()=>void withBusy(()=>syncNow(true));
 $('[data-apply]').onclick=()=>{if(!pendingApply)return;if(!canReload()){say('Сначала дождитесь окончания удара.');return;}location.reload();};
 $('[data-out]').onclick=()=>void withBusy(async()=>{
  const {error}=await client.auth.signOut({scope:'local'});
  if(error)throw error;
  attach(null);say('Вы вышли. Локальные настройки сохранены.');
 });
 if(hasBackend){
  try{if(localStorage.getItem('onbill-account-auth-v1'))void start().catch(()=>{});}catch(_){};
  window.addEventListener('online',()=>void syncNow(false,true));
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)void syncNow(false,true);});
  setInterval(()=>{if(!document.hidden)void syncNow(false,true);},25000);
 }
 refresh();return {dialog};
}
