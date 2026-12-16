/* QR pembayaran toko (QRIS): gambar asli berwarna + QR bersih untuk thermal. Tampil saat unit Selesai */
(()=>{let R=null,last='';const QZ=4;
const prep=u=>{if(!u||u===last)return;last=u;R=null;const i=new Image();i.onload=()=>{const N=i.width,k=Math.max(2,Math.floor(370/(N+2*QZ))),S=(N+2*QZ)*k,Wp=Math.ceil(S/8)*8,cv=document.createElement('canvas');cv.width=Wp;cv.height=S;const g=cv.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,Wp,S);g.imageSmoothingEnabled=false;g.drawImage(i,0,0,N,N,QZ*k+((Wp-S)>>1),QZ*k,N*k,N*k);R=TTD.rasterOf(cv,Wp)};i.src=u};
const tampil=n=>{const x=(n.items||[]).reduce((q,i)=>q+(+i.biaya||0),0),dp=+(n.items?.[0]?.dp)||0;return!!cfg().qris&&n.st==='Selesai'&&x-dp>0};
window.QRIS={tampil,raster:()=>{const c=cfg();if(c.qrisN)prep(c.qrisN);return c.qrisN?R:null}};
const o0=onData;onData=f=>{o0(f);prep(cfg().qrisN)};prep(cfg().qrisN);
/* deteksi QR di dalam gambar poster, lalu bangun ulang matriks modul yang bersih */
function analisa(img){const sc=Math.min(1,900/Math.max(img.width,img.height)),w=Math.round(img.width*sc),h=Math.round(img.height*sc),c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d',{willReadFrequently:true});g.fillStyle='#fff';g.fillRect(0,0,w,h);g.drawImage(img,0,0,w,h);
const px=g.getImageData(0,0,w,h).data,D=new Uint8Array(w*h);for(let i=0;i<w*h;i++)D[i]=Math.max(px[4*i],px[4*i+1],px[4*i+2])<100?1:0;
const rc=new Int32Array(h);for(let y=0;y<h;y++){let s=0;for(let x=0;x<w;x++)s+=D[y*w+x];rc[y]=s}
let best=[0,0,0],st=-1;for(let y=0;y<=h;y++){const on=y<h&&rc[y]>.1*w;if(on&&st<0)st=y;if(!on&&st>=0){if(y-st>best[0])best=[y-st,st,y];st=-1}}
let[,y0,y1]=best;if(y1-y0<40)return null;
const col=x=>{let s=0;for(let y=y0;y<y1;y++)s+=D[y*w+x];return s};let x0=-1,x1=-1;for(let x=0;x<w;x++)if(col(x)>.25*(y1-y0)){if(x0<0)x0=x;x1=x+1}
if(x0<0)return null;while(x0>0&&col(x0-1)>2)x0--;while(x1<w&&col(x1)>2)x1++;
const row=y=>{let s=0;for(let x=x0;x<x1;x++)s+=D[y*w+x];return s};while(y0>0&&row(y0-1)>2)y0--;while(y1<h&&row(y1)>2)y1++;
const sw=x1-x0,sh=y1-y0,side=Math.max(sw,sh);if(Math.abs(sw-sh)>.08*side)return null;
let run=0;const ty=y0+3;while(x0+run<x1&&D[ty*w+x0+run])run++;const mod=run/7;if(mod<1.5)return null;
let N=Math.round(side/mod);N=21+4*Math.round((N-21)/4);if(N<21||N>177)return null;
const G=[];for(let r=0;r<N;r++){G.push([]);for(let q=0;q<N;q++)G[r].push(D[Math.floor(y0+(r+.5)*sh/N)*w+Math.floor(x0+(q+.5)*sw/N)])}
if(!(G[0][0]&&G[3][3]&&!G[1][1]&&G[N-1][0]&&G[0][N-1]&&G[N-4][3]&&G[3][N-4]))return null;
const o=document.createElement('canvas');o.width=o.height=N;const og=o.getContext('2d'),im=og.createImageData(N,N);for(let r=0;r<N;r++)for(let q=0;q<N;q++){const v=G[r][q]?0:255,i=4*(r*N+q);im.data[i]=im.data[i+1]=im.data[i+2]=v;im.data[i+3]=255}og.putImageData(im,0,0);return o.toDataURL('image/png')}
function warna(img){for(const L of[520,480,440,400,360])for(const q of[.72,.62,.55,.48]){const k=Math.min(1,L/Math.max(img.width,img.height)),c=document.createElement('canvas');c.width=Math.round(img.width*k);c.height=Math.round(img.height*k);const g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,c.width,c.height);g.drawImage(img,0,0,c.width,c.height);const u=c.toDataURL('image/jpeg',q);if(u.length<46000)return u}return''}
document.addEventListener('click',e=>{if(e.target.id==='cSave'&&$('#cPay')){S.data.cfg={...cfg(),payinfo:$('#cPay').value.trim().slice(0,200),...(qBaru!==undefined?qBaru:{})};qBaru=undefined}},true);
let qBaru;const pasang=()=>{if(S.tab!=='set'||!$('#cLogo')||$('#cQris'))return;$('#cLogo').parentNode.insertAdjacentHTML('afterend',`<div style="margin-top:.6rem"><label>QR pembayaran toko (QRIS)</label><input type="file" id="cQris" accept="image/*"><div id="cQrisV">${cfg().qris?`<img src="${cfg().qris}" alt="QR" style="width:150px;border-radius:8px;margin:.4rem 0">`:''}</div><div class="row"><button class="sm" id="cQrisX" type="button">Hapus QR</button><small class="mut" id="cQrisT">${cfg().qris?'QR tersimpan':'Belum ada QR'}</small></div><small class="mut">Pilih gambar QRIS apa adanya (poster atau screenshot, boleh berwarna). QR hanya muncul di nota dan halaman lacak saat unit berstatus Selesai.</small><label>Info rekening / e-wallet (teks, opsional)</label><textarea id="cPay" rows="2" maxlength="200" placeholder="mis. BCA 1234567 a.n. Toko">${esc(cfg().payinfo||'')}</textarea></div>`);
$('#cQris').onchange=e=>{const f=e.target.files[0];if(!f)return;const i=new Image();i.onload=()=>{const u=warna(i);if(!u){toast('Gambar terlalu rumit, coba screenshot yang lebih sederhana');return}const n=analisa(i);qBaru={qris:u,qrisN:n||''};$('#cQrisV').innerHTML=`<img src="${u}" alt="QR" style="width:150px;border-radius:8px;margin:.4rem 0">`;$('#cQrisT').textContent=n?'QR terdeteksi ✓ — tekan Simpan pengaturan':'QR tidak terdeteksi otomatis: tampil berwarna di halaman lacak, tidak dicetak di nota thermal';kotorSet()};i.src=URL.createObjectURL(f)};
$('#cQrisX').onclick=()=>{qBaru={qris:'',qrisN:''};$('#cQrisV').innerHTML='';$('#cQrisT').textContent='Tekan Simpan pengaturan';kotorSet()}};
const kotorSet=()=>$('#main').dispatchEvent(new Event('input',{bubbles:true}));
new MutationObserver(pasang).observe($('#main'),{childList:true,subtree:true});pasang()})();
