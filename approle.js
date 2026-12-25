/* Pembatas peran per aplikasi pembungkus.
   Aplikasi PC (EXE) membuka ?app=pc  -> hanya OWNER.
   Aplikasi HP (APK) membuka ?app=hp  -> hanya KASIR dan TEKNISI.
   Browser biasa tidak membawa ?app= sehingga tidak dibatasi. Server memeriksa lagi saat login. */
(()=>{let M='';try{const q=new URLSearchParams(location.search).get('app');if(q==='pc'||q==='hp')LS.set('kp_app',q);M=LS.get('kp_app','')||''}catch{}
if(M!=='pc'&&M!=='hp')return;
const NAMA={pc:'Aplikasi PC ini khusus untuk pemilik (owner). Karyawan memakai aplikasi HP.',hp:'Aplikasi HP ini khusus untuk kasir dan teknisi. Pemilik memakai aplikasi PC atau browser.'};
const ok=r=>M==='pc'?r==='OWNER':r==='KASIR'||r==='TEKNISI';
const st=document.createElement('style');st.textContent=(M==='hp'?'[data-lt=reg]{display:none!important}':'')+'#appTag{position:fixed;left:8px;bottom:6px;font-size:.68rem;opacity:.55;pointer-events:none;z-index:5}';document.head.appendChild(st);
const t=document.createElement('div');t.id='appTag';t.textContent=M==='pc'?'Mode PC • pemilik':'Mode HP • karyawan';document.body.appendChild(t);
const a0=api;api=async b=>a0(b&&(b.a==='login'||b.a==='aktivasi')?{...b,app:M}:b);
const e0=enterApp;enterApp=function(){const r=S.sess&&S.sess.member&&S.sess.member.role;if(!ok(r)){logout(NAMA[M]);return}return e0.apply(this,arguments)}})();
