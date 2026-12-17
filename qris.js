/* QR pembayaran toko (QRIS): tampil di nota, pesan WA, dan halaman lacak hanya saat unit Selesai */
(()=>{let R=null,last='';const bw=30;
const prep=u=>{if(!u||u===last)return;last=u;R=null;const i=new Image();i.onload=()=>{const c=document.createElement('canvas');c.width=c.height=300;const g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,300,300);g.drawImage(i,0,0,300,300);R=TTD.rasterOf(c,bw*8)};i.src=u};
const tampil=n=>{const x=(n.items||[]).reduce((q,i)=>q+(+i.biaya||0),0),dp=+(n.items?.[0]?.dp)||0;return!!(cfg().qris||cfg().qrisW)&&n.st==='Selesai'&&x-dp>0};
window.QRIS={tampil,raster:()=>(cfg().qris&&prep(cfg().qris),R)};
const o0=onData;onData=f=>{o0(f);prep(cfg().qris)};prep(cfg().qris);
document.addEventListener('click',e=>{if(e.target.id==='cSave'&&$('#cPay')){S.data.cfg={...cfg(),payinfo:$('#cPay').value.trim().slice(0,200),...(qBaru!==undefined?{qris:qBaru}:{}),...(qBaruW!==undefined?{qrisW:qBaruW}:{})};qBaru=qBaruW=undefined}},true);
let qBaru,qBaruW;const pasang=()=>{if(S.tab!=='set'||!$('#cLogo')||$('#cQris'))return;$('#cLogo').parentNode.insertAdjacentHTML('afterend',`<div style="margin-top:.6rem"><label>QR pembayaran toko (QRIS)</label><div class="row" style="gap:.5rem;flex-wrap:wrap;margin:.3rem 0"><label class="sm" style="margin:0;cursor:pointer;border:1px solid var(--line);border-radius:9px;padding:.4rem .7rem;color:var(--ink);font-size:.85rem">📷 Pilih dari Galeri<input type="file" id="cQris" accept="image/*" class="hide"></label><label class="sm" style="margin:0;cursor:pointer;border:1px solid var(--line);border-radius:9px;padding:.4rem .7rem;color:var(--ink);font-size:.85rem">📁 Pilih dari File / Download<input type="file" id="cQris2" class="hide"></label></div><div class="row"><button class="sm" id="cQrisX" type="button">Hapus QR</button><small class="mut" id="cQrisT">${cfg().qrisW?`<img id="cQrisP" src="${cfg().qrisW}" style="display:block;width:150px;border-radius:10px;margin:.3rem 0">QR tersimpan (berwarna)`:cfg().qris?'QR tersimpan (hitam-putih, unggah ulang untuk warna)':'Belum ada QR'}</small></div><small class="mut">Unggah gambar QRIS utuh seperti aslinya (poster/screenshot dari aplikasi), tampil berwarna di halaman lacak dan nota cetak. Printer thermal otomatis memakai bagian QR-nya saja. QR hanya muncul di nota dan lacak saat unit berstatus Selesai.</small><label>Info rekening / e-wallet (teks, opsional)</label><textarea id="cPay" rows="2" maxlength="200" placeholder="mis. BCA 1234567 a.n. Toko">${esc(cfg().payinfo||'')}</textarea></div>`);
$('#cQris').onchange=$('#cQris2').onchange=e=>{const f=e.target.files[0];e.target.value='';if(!f)return;const i=new Image();i.onerror=()=>toast('Gambar tidak bisa dibaca. Pakai file JPG atau PNG (HEIC/AVIF belum didukung).');i.onload=()=>{
 /* 1) versi WARNA utuh (untuk halaman lacak dan nota cetak) */
 let W=560,uw='';for(let t=0;t<6&&!uw;t++){const k=Math.min(1,W/i.width),c=document.createElement('canvas');c.width=Math.round(i.width*k);c.height=Math.round(i.height*k);const g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,c.width,c.height);g.drawImage(i,0,0,c.width,c.height);
  for(const q of[.85,.75,.65,.55,.45]){const u=c.toDataURL('image/jpeg',q);if(u.length<=46000){uw=u;break}}W=Math.round(W*.85)}
 /* 2) versi hitam-putih hanya QR-nya (untuk printer thermal): potong otomatis bagian QR dari poster */
 const sw=Math.min(700,i.width),sh=Math.round(i.height*sw/i.width),c0=document.createElement('canvas');c0.width=sw;c0.height=sh;const g0=c0.getContext('2d');g0.fillStyle='#fff';g0.fillRect(0,0,sw,sh);g0.drawImage(i,0,0,sw,sh);
 const d=g0.getImageData(0,0,sw,sh).data,blk=new Uint8Array(sw*sh);for(let p=0;p<sw*sh;p++)blk[p]=(d[p*4]*.299+d[p*4+1]*.587+d[p*4+2]*.114)<85?1:0;
 let x0=0,x1=sw-1,y0=0,y1=sh-1;{const B=14,gw=Math.ceil(sw/B),gh=Math.ceil(sh/B),G=new Uint8Array(gw*gh);
  for(let by=0;by<gh;by++)for(let bx=0;bx<gw;bx++){let n=0,t=0;for(let y=by*B;y<Math.min(sh,by*B+B);y++)for(let x=bx*B;x<Math.min(sw,bx*B+B);x++){t++;n+=blk[y*sw+x]}const f=n/t;G[by*gw+bx]=f>.18&&f<.92?1:0}
  const seen=new Uint8Array(gw*gh);let best=null;
  for(let a=0;a<gw*gh;a++){if(!G[a]||seen[a])continue;const st=[a];seen[a]=1;let cnt=0,mx0=gw,mx1=0,my0=gh,my1=0;
   while(st.length){const q=st.pop(),qx=q%gw,qy=(q/gw)|0;cnt++;mx0=Math.min(mx0,qx);mx1=Math.max(mx1,qx);my0=Math.min(my0,qy);my1=Math.max(my1,qy);
    for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1]]){const nx=qx+dx,ny=qy+dy;if(nx<0||ny<0||nx>=gw||ny>=gh)continue;const m=ny*gw+nx;if(G[m]&&!seen[m]){seen[m]=1;st.push(m)}}}
   if(!best||cnt>best.cnt)best={cnt,mx0,mx1,my0,my1}}
  if(best&&best.cnt>12){x0=Math.max(0,best.mx0*B-B*2);x1=Math.min(sw-1,best.mx1*B+B*3);y0=Math.max(0,best.my0*B-B*2);y1=Math.min(sh-1,best.my1*B+B*3)}}
 const cw=x1-x0+1,ch=y1-y0+1;let ub='';
 for(const s of[300,260,220]){const c=document.createElement('canvas');c.width=c.height=s;const g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,s,s);const k=Math.min((s-8)/cw,(s-8)/ch);g.imageSmoothingEnabled=false;g.drawImage(c0,x0,y0,cw,ch,(s-cw*k)/2,(s-ch*k)/2,cw*k,ch*k);
  const im=g.getImageData(0,0,s,s),p=im.data;for(let j=0;j<p.length;j+=4){const v=(p[j]*.299+p[j+1]*.587+p[j+2]*.114)<110?0:255;p[j]=p[j+1]=p[j+2]=v}g.putImageData(im,0,0);const u=c.toDataURL('image/png');if(u.length<30000){ub=u;break}}
 if(!uw){toast('Gambar terlalu rumit, pakai gambar QR yang lebih sederhana');return}
 qBaruW=uw;qBaru=ub||(cfg().qris||'');$('#cQrisT').innerHTML='QR siap, tekan <b>Simpan pengaturan</b>';const pv=$('#cQrisP');if(pv)pv.src=uw;else $('#cQrisT').insertAdjacentHTML('beforebegin',`<img id="cQrisP" src="${uw}" style="display:block;width:150px;border-radius:10px;margin:.4rem 0">`)};i.src=URL.createObjectURL(f)};
$('#cQrisX').onclick=()=>{qBaru='';qBaruW='';$('#cQrisT').textContent='Tekan Simpan pengaturan'}};
new MutationObserver(pasang).observe($('#main'),{childList:true,subtree:true});pasang()})();
