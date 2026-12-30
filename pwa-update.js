(function(){
if(!('serviceWorker' in navigator)||!isSecureContext)return;
const sw=navigator.serviceWorker;
const pageBuild=document.querySelector('meta[name="emeklilik-build"]')?.content||'';
let reg, button=null, notice=null, generation=0, state='', watched=new WeakSet();
let checking=false;
function releaseOf(worker){
 if(!worker)return Promise.resolve(null);
 return new Promise(resolve=>{
  const channel=new MessageChannel();
  let done=false;
  const finish=value=>{if(done)return;done=true;clearTimeout(timer);channel.port1.close();resolve(value);};
  const timer=setTimeout(()=>finish(null),800);
  channel.port1.onmessage=e=>finish(typeof e.data?.release==='string'?e.data.release:null);
  try{worker.postMessage({type:'EMK_RELEASE'},[channel.port2]);}catch(e){finish(null);}
 });
}
function clearNotice(){if(notice){notice.remove();notice=null;}}
function hide(){if(button){button.remove();button=null;}clearNotice();state='';}
function show(kind){
 if(state!==kind)clearNotice();
 state=kind;
 if(!button){
  button=document.createElement('button');
  button.type='button';
  button.style.cssText='position:fixed;bottom:18px;right:18px;z-index:2147483647;background:#075985;color:white;border:0;border-radius:8px;padding:13px 16px;font:600 14px system-ui;box-shadow:0 3px 14px #0004';
  button.onclick=async()=>{
   await reconcile();
   if(!button)return;
   if(state==='refresh'){
    if(confirm('Yeni sürüm etkin. Kaydedilmemiş girişler kaybolabilir. Sayfayı yenilemek ister misiniz?'))location.reload();
    return;
   }
   // Still pending: never display repeated modal alerts or force an unsafe reload.
   if(!notice){
    notice=document.createElement('div');notice.setAttribute('role','status');
    notice.style.cssText='position:fixed;bottom:76px;right:18px;max-width:min(320px,calc(100vw - 36px));z-index:2147483647;background:#eaf4fa;color:#174e75;padding:12px;border-radius:8px;font:14px system-ui;box-shadow:0 3px 14px #0003';
    notice.textContent='Yeni sürüm beklemede. İşlemlerinizi kaydedip bu portalın açık sekme ve uygulama pencerelerini kapatın; tekrar açıldığında güncel sürüm yüklenir.';
    document.body.append(notice);
   }
  };
  document.body.append(button);
 }
 button.textContent=kind==='refresh'?'Yeni sürüm etkin · Yenile':'Yeni sürüm hazır · Güncelle';
}
async function reconcile(){
 if(!reg)return;
 const id=++generation;
 const waiting=reg.waiting, active=reg.active, controller=sw.controller;
 const [next,current]=await Promise.all([releaseOf(waiting),releaseOf(controller||active)]);
 if(id!==generation)return;
 // The controller may have changed while reading the build identifiers.
 if(waiting!==reg.waiting||active!==reg.active||controller!==sw.controller){return reconcile();}
 if(current&&pageBuild&&current!==pageBuild){show('refresh');return;}
 if(waiting&&active&&waiting!==active&&waiting.state==='installed'&&
    (!next||!pageBuild||next!==pageBuild)){show('waiting');return;}
 hide();
}
function watch(worker){
 if(!worker||watched.has(worker))return;watched.add(worker);
 worker.addEventListener('statechange',()=>{watch(reg?.waiting);void reconcile();});
}
async function check(){
 if(!reg||checking)return;
 checking=true;
 try{if(navigator.onLine)await reg.update();}catch(e){}
 finally{checking=false;watch(reg.waiting);watch(reg.installing);void reconcile();}
}
sw.register('./sw.js',{updateViaCache:'none'}).then(r=>{
 reg=r;watch(r.waiting);watch(r.installing);
 r.addEventListener('updatefound',()=>{watch(r.installing);void reconcile();});
 void reconcile();
}).catch(e=>console.warn('PWA kaydı başarısız',e));
sw.addEventListener('controllerchange',()=>{hide();void reconcile();});
window.addEventListener('focus',check);window.addEventListener('online',check);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)void check();});
setInterval(check,300000);
})();