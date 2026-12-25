/* Pemberitahuan pembaruan aplikasi (web, EXE PC, dan APK HP).
   Aplikasi memeriksa sw.js di server tiap 5 menit dan saat jendela dibuka kembali.
   Kalau nomor versinya berubah, muncul tombol "Perbarui sekarang". */
(()=>{if(!/^https?:/.test(location.protocol))return;
let cur=null,shown=false;
const get=async()=>{try{const r=await fetch('sw.js?_='+Date.now(),{cache:'no-store'});if(!r.ok)return null;const m=/CACHE_NAME\s*=\s*'([^']+)'/.exec(await r.text());return m&&m[1]}catch{return null}};
const terapkan=async()=>{try{const rg=navigator.serviceWorker&&await navigator.serviceWorker.getRegistration();if(rg)await rg.update()}catch{}
 try{const ks=await caches.keys();await Promise.all(ks.map(k=>caches.delete(k)))}catch{}
 location.reload()};
const banner=v=>{const d=document.createElement('div');d.id='updBar';
 d.style.cssText='position:fixed;left:50%;transform:translateX(-50%);bottom:calc(14px + env(safe-area-inset-bottom,0px));z-index:99999;background:#1b1e33;color:#fff;border-radius:12px;padding:.65rem .9rem;display:flex;gap:.6rem;align-items:center;flex-wrap:wrap;max-width:94vw;box-shadow:0 8px 30px #0006;font:500 14px system-ui,sans-serif';
 d.innerHTML='<span>🔄 Pembaruan aplikasi tersedia</span><button id="updGo" style="background:#4f46e5;color:#fff;border:0;border-radius:9px;padding:.45rem .8rem;font:600 14px system-ui;cursor:pointer">Perbarui sekarang</button><button id="updNo" style="background:none;color:#cbd0e8;border:1px solid #4a4f72;border-radius:9px;padding:.4rem .7rem;font:500 13px system-ui;cursor:pointer">Nanti</button>';
 document.body.appendChild(d);
 d.querySelector('#updGo').onclick=()=>{d.querySelector('#updGo').textContent='Memuat…';terapkan()};
 d.querySelector('#updNo').onclick=()=>{d.remove();setTimeout(()=>{shown=false;cek()},30*60e3)}};
const cek=async()=>{const v=await get();if(!v)return;if(cur===null){cur=v;return}if(v!==cur&&!shown){shown=true;banner(v)}};
window.CEKUPDATE=cek;
get().then(v=>{if(cur===null)cur=v});
setInterval(cek,5*60e3);addEventListener('focus',cek);document.addEventListener('visibilitychange',()=>{if(!document.hidden)cek()});
})();
