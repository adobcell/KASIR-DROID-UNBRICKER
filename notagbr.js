/* Nota servis sebagai GAMBAR (untuk dikirim lewat WhatsApp). Nota Jual dan Beli punya gambar sendiri di jual.js / beli.js */
(()=>{
const F='system-ui,Roboto,Arial,sans-serif',W=1080,P=28;
const nf=v=>Math.round(+v||0).toLocaleString('id-ID');
const tg=t=>{const d=new Date(t+'T12:00');return isNaN(d)?(t||''):d.toLocaleDateString('id-ID',{day:'numeric',month:'long',year:'numeric'})};
const maskHp=h=>{let d=normWa(h);if(!d)return'';if(d.startsWith('62'))d='0'+d.slice(2);return d.length<8?'****':d.slice(0,4)+'****'+d.slice(-3)};
const loadImg=u=>new Promise(r=>{if(!u)return r(null);const i=new Image();i.onload=()=>r(i);i.onerror=()=>r(null);i.src=u});
function wrapTxt(g,t,w){const out=[];String(t||'').split('\n').forEach(p=>{let cur='';p.split(' ').forEach(wd=>{const x=cur?cur+' '+wd:wd;if(g.measureText(x).width>w&&cur){out.push(cur);cur=wd}else cur=x});out.push(cur)});return out}
const plusHari=(t,h)=>{const d=new Date(t+'T12:00');d.setDate(d.getDate()+h);return d.toLocaleDateString('sv')};
const isServis=n=>n&&Array.isArray(n.items)&&!(n.items[0]||{}).jual;

async function gambarServis(n){
 const c=cfg(),a0=(n.items||[])[0]||{},its=(n.items||[]).filter(i=>!i.sys&&(i.svc||i.biaya)),sys=(n.items||[]).filter(i=>i.sys==='disc'||i.sys==='ret'),
  tot=(n.items||[]).reduce((q,i)=>q+(+i.biaya||0),0),dp=Math.min(Math.max(0,+a0.dp||0),Math.max(0,tot)),sisa=Math.max(0,tot-dp),st=n.st||'Diterima',
  lk=lacakLink(n),unit=[...new Set((n.items||[]).map(i=>i.tipe).filter(Boolean))].join(' / ')||'-';
 const logo=await loadImg(c.logo),ttd=await loadImg(window.TTD&&TTD.mine?TTD.mine():'');
 let qr=null;if(lk&&window.qrSvg){try{qr=await loadImg('data:image/svg+xml;charset=utf-8,'+encodeURIComponent(qrSvg(lk,240)))}catch{}}
 const m=document.createElement('canvas').getContext('2d');m.font='28px '+F;
 const rows=[...its.map(i=>({n:wrapTxt(m,((i.tipe?i.tipe+' - ':'')+(i.svc||'')).trim(),620),j:nf(+i.biaya||0)})),...sys.map(i=>({n:wrapTxt(m,i.sys==='disc'?'Diskon':'Pengembalian',620),j:nf(+i.biaya||0)}))];
 const rowH=r=>Math.max(1,r.n.length)*34+8;
 const alamat=wrapTxt(m,c.alamat||'',380),headH=Math.max(190,70+alamat.length*34+(c.telp?40:0)+30);
 const info=[n.ket&&('Keterangan: '+n.ket),a0.klk&&('Kelengkapan: '+a0.klk),a0.est&&!['Selesai','Diambil','Dibatalkan'].includes(st)&&('Estimasi selesai: '+tg(a0.est)),+n.war>0&&(st==='Diambil'?('Garansi '+n.war+' hari, berlaku sampai '+tg(plusHari(n.pick||n.done||n.tgl,+n.war))):('Garansi '+n.war+' hari sejak unit diambil'))].filter(Boolean).flatMap(t=>wrapTxt(m,t,W-2*P));
 const H=headH+120+rows.reduce((q,r)=>q+rowH(r),0)+60+(dp?150:0)+190+info.length*36+(qr?290:0)+520;
 const cv=document.createElement('canvas');cv.width=W;cv.height=Math.ceil(H);const g=cv.getContext('2d');
 g.fillStyle='#fff';g.fillRect(0,0,W,H);g.fillStyle='#111';g.textBaseline='alphabetic';
 let x0=P,y=P;
 if(logo){const s=110/Math.max(logo.width,logo.height);g.drawImage(logo,P,y,logo.width*s,logo.height*s);x0=P+logo.width*s+22}
 g.font='bold 42px '+F;const tk=wrapTxt(g,c.toko||'',360).slice(0,2);tk.forEach((t,k)=>g.fillText(t,x0,y+42+k*46));
 let yy=y+42+(tk.length-1)*46+44;g.font='28px '+F;alamat.forEach(t=>{g.fillText(t,x0,yy);yy+=34});if(c.telp)g.fillText(c.telp,x0,yy+6);
 g.fillText('Tanggal masuk:',600,y+30);g.textAlign='right';g.fillText(tg(n.tgl),W-P,y+66);g.textAlign='left';
 let ry=y+112;g.fillText('Pelanggan',600,ry);ry+=40;g.font='bold 28px '+F;if(n.nama){g.fillText(n.nama,600,ry);ry+=40}g.font='28px '+F;if(n.hp){g.fillText(maskHp(n.hp),600,ry);ry+=40}
 g.fillText('No: '+n.no,600,ry);
 let ty=Math.max(headH,ry+30)+10;
 g.fillStyle='#111';g.fillRect(P,ty,W-2*P,3);ty+=46;g.font='bold 28px '+F;
 g.fillText('UNIT: '+unit,P,ty);ty+=24;g.fillRect(P,ty,W-2*P,3);ty+=44;g.font='28px '+F;
 g.fillText('LAYANAN',P,ty-8+0);g.textAlign='right';g.fillText('BIAYA',W-P,ty-8);g.textAlign='left';ty+=14;g.fillStyle='#ddd';g.fillRect(P,ty,W-2*P,2);g.fillStyle='#111';ty+=40;
 rows.forEach(r=>{r.n.forEach((t,j)=>g.fillText(t,P,ty+j*34));g.textAlign='right';g.fillText(r.j,W-P,ty);g.textAlign='left';const h=rowH(r);g.fillStyle='#ddd';g.fillRect(P,ty+h-24,W-2*P,2);g.fillStyle='#111';ty+=h});
 g.fillRect(P,ty-18,W-2*P,3);ty+=40;
 const lx=560,rx=W-P-10;
 g.font='bold 36px '+F;g.fillText('TOTAL',lx,ty+4);g.textAlign='right';g.fillText(nf(tot),rx,ty+4);g.textAlign='left';ty+=56;
 g.font='28px '+F;const L=(a,b,bold)=>{g.font=(bold?'bold 30px ':'28px ')+F;g.fillText(a,lx,ty);g.textAlign='right';g.fillText(b,rx,ty);g.textAlign='left';ty+=bold?54:46};
 const cara=m=>m==='TF'?'Transfer / QRIS':m==='CASH'?'Tunai':'';
 if(st==='Diambil'){L('Metode bayar',cara(a0.lm||n.metode)||'Tunai');if(dp){L('DP dibayar',nf(dp));L('Pelunasan',nf(sisa))}L('STATUS','LUNAS',1)}
 else if(dp){L('Metode bayar (DP)',cara(n.metode)||'Tunai');L('DP dibayar',nf(dp));if(st==='Dibatalkan')L('STATUS','DIBATALKAN',1);else L('SISA',nf(sisa),1)}
 else if(st==='Dibatalkan'){L('STATUS','DIBATALKAN',1)}
 else{L('Metode bayar','Belum bayar');L('SISA TAGIHAN',nf(tot),1)}
 const rf=(window.GRF?GRF.of(n):[]),rft=rf.reduce((q,k)=>q+(+k.nom||0),0);
 if(rft>0){L('Refund garansi',' - '+nf(rft));L('PEMBAYARAN BERSIH',nf(Math.max(0,(st==='Diambil'?tot:dp)-rft)),1)}
 g.font='bold 28px '+F;g.fillText('Status: '+(typeof stLbl==='function'?stLbl(st):st),P,ty);ty+=50;g.font='26px '+F;
 info.forEach(t=>{g.fillText(t,P,ty);ty+=36});
 if(qr){ty+=20;g.drawImage(qr,P,ty,230,230);g.font='26px '+F;wrapTxt(g,'Scan QR untuk melacak status unit Anda kapan saja.',W-2*P-270).forEach((t,k)=>g.fillText(t,P+260,ty+110+k*34));ty+=260}
 ty+=40;g.font='28px '+F;g.textAlign='center';g.fillText('Pelanggan',200,ty);g.fillText('Hormat Kami',W-200,ty);
 if(ttd){const s=Math.min(190/ttd.width,90/ttd.height);g.drawImage(ttd,W-200-ttd.width*s/2,ty+14,ttd.width*s,ttd.height*s)}
 ty+=120;g.font='24px '+F;g.fillText(String(c.footer||'').trim()||'*** Terima kasih ***',W/2,ty);
 const fin=document.createElement('canvas');fin.width=W;fin.height=Math.ceil(ty+50);fin.getContext('2d').drawImage(cv,0,0);
 return new Promise(r=>fin.toBlob(b=>r(b),'image/png'))}

async function tampil(n,langsung){
 if(!isServis(n))return;
 if(window.WAOK&&!WAOK())return toast(WAPESAN);
 toast('Membuat gambar nota…');
 let blob;try{blob=await gambarServis(n)}catch(e){return toast('Gagal membuat gambar nota')}
 const url=URL.createObjectURL(blob),file=new File([blob],'Nota '+n.no+'.png',{type:'image/png'}),can=!!(navigator.canShare&&navigator.canShare({files:[file]}));
 const bagi=async()=>{try{await navigator.share({files:[file],title:'Nota '+n.no});return true}catch(e){if(e&&e.name!=='AbortError')toast('Gagal membagikan, pakai Simpan gambar');return e&&e.name==='AbortError'}};
 if(langsung&&can&&await bagi())return;
 dialog(`<h3>Nota ${esc(n.no)}</h3><img src="${url}" alt="Nota" style="width:100%;border:1px solid var(--line);border-radius:10px;background:#fff"><div class="row" style="margin-top:.8rem;gap:.5rem;flex-wrap:wrap">${can?'<button class="pri" id="gSh">Kirim lewat WhatsApp / bagikan</button>':''}<a id="gDl" download="Nota ${esc(n.no)}.png" href="${url}"><button type="button" class="${can?'':'pri'}">Simpan gambar</button></a><button id="gTx" type="button">Kirim teks WA</button><span class="sp"></span><button onclick="dlg.close()">Tutup</button></div>${can?'':'<p class="mut" style="font-size:.8rem;margin:.6rem 0 0">Di komputer: klik Simpan gambar, lalu lampirkan di WhatsApp Web. Di HP, tombol bagikan muncul otomatis.</p>'}`,d=>{
  const sh=$('#gSh',d);if(sh)sh.onclick=bagi;
  $('#gTx',d).onclick=()=>sendWa(n)})}

window.NOTASVC={gambar:gambarServis,tampil};
document.addEventListener('click',e=>{const b=e.target.closest('[data-gx]');if(!b)return;e.preventDefault();tampil(S.data.notas[b.dataset.id])});
const pasang=()=>{const r=$('#main');if(!r)return;r.querySelectorAll('[data-act="edit"][data-id],[data-a="edit"][data-id]').forEach(b=>{if(b.dataset.g0||b.closest('.lap'))return;b.dataset.g0=1;const n=S.data.notas&&S.data.notas[b.dataset.id];if(!isServis(n))return;b.insertAdjacentHTML('beforebegin',`<button class="sm" data-wa="1" data-gx="1" data-id="${b.dataset.id}">Gambar</button> `)})};
const mo=new MutationObserver(pasang);const go=()=>{const r=$('#main');if(r){mo.observe(r,{childList:true,subtree:true});pasang()}};
go();
})();
