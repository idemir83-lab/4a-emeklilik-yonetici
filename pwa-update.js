(function(){
if(!('serviceWorker' in navigator)||!isSecureContext)return;
let reg, alerted=false, reload=false;
function show(){
 if(alerted)return; alerted=true;
 const b=document.createElement('button');
 b.type='button'; b.textContent='Yeni sürüm hazır · Güncelle';
 b.style.cssText='position:fixed;bottom:18px;right:18px;z-index:2147483647;background:#075985;color:white;border:0;border-radius:8px;padding:13px 16px;font:600 14px system-ui;box-shadow:0 3px 14px #0004';
 b.onclick=()=>{if(confirm('Açık işlemlerinizi kaydettiyseniz güncelleyin. Kaydedilmemiş girişler kaybolabilir. Diğer açık portal sekmeleri kapatılmadan yeni sürüm devreye girmeyebilir.')){alert('Güncelleme için bu portalın tüm açık sekme ve uygulama pencerelerini kapatıp yeniden açın.');}};
 document.body.append(b);
}
navigator.serviceWorker.register('./sw.js',{updateViaCache:'none'}).then(r=>{
 reg=r;if(r.waiting&&r.active)show();
 r.addEventListener('updatefound',()=>{let w=r.installing;if(w)w.addEventListener('statechange',()=>{if(w.state==='installed'&&r.active&&r.active!==w)show();});});
}).catch(e=>console.warn('PWA kaydı başarısız',e));
function check(){if(reg&&navigator.onLine)reg.update().catch(()=>{});}
window.addEventListener('focus',check);window.addEventListener('online',check);setInterval(check,300000);
navigator.serviceWorker.addEventListener('controllerchange',()=>{if(!reload&&navigator.serviceWorker.controller){reload=true; /* no forced reload: keep active calculations */}});
})();