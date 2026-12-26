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
 const c=cfg(),X=window.NOTAX||{},a0=(n.items||[])[0]||{},st=n.st||'Diterima',tot=(n.items||[]).reduce((q,i)=>q+(+i.biaya||0),0),
  dp=Math.min(Math.max(0,+a0.dp||0),Math.max(0,tot)),sisa=Math.max(0,tot-dp),lk=lacakLink(n),tek=a0.tek||'',
  unit=[...new Set((n.items||[]).map(i=>i.tipe).filter(Boolean))].join(' / ')||'-',
  cara=m=>m==='TF'?'Transfer / QRIS':m==='CASH'?'Tunai':'';
 const logo=await loadImg(c.logo),ttdP=await loadImg(window.TTD&&TTD.mine?TTD.mine():''),ttdC=await loadImg(a0.ttd||'');
 let qr=null;if(lk&&window.qrSvg){try{qr=await loadImg('data:image/svg+xml;charset=utf-8,'+encodeURIComponent(qrSvg(lk,240)))}catch{}}
 const qpay=(window.QRIS&&QRIS.tampil&&QRIS.tampil(n))?await loadImg(c.qrisW||c.qris):null;
 const cv=document.createElement('canvas');cv.width=W;cv.height=4600;const g=cv.getContext('2d');
 const AC='#0f766e',INK='#111827',MUT='#6b7280',LN='#e5e7eb',BG='#f0fdfa',PX=40,IW=W-2*PX;
 const f=(sz,b)=>g.font=(b?'bold ':'')+sz+'px '+F;
 const rr=(x,y,w,h,r,fill,stroke)=>{g.beginPath();g.roundRect?g.roundRect(x,y,w,h,r):g.rect(x,y,w,h);if(fill){g.fillStyle=fill;g.fill()}if(stroke){g.strokeStyle=stroke;g.lineWidth=2;g.stroke()}};
 const txt=(t,x,y,col,al)=>{g.fillStyle=col||INK;g.textAlign=al||'left';g.fillText(t,x,y);g.textAlign='left'};
 const lines=(t,w)=>{const o=wrapTxt(g,t,w);return o.length?o:['']};
 g.fillStyle='#fff';g.fillRect(0,0,W,4600);
 /* kepala toko */
 f(26);const al=lines((c.alamat||'')+(c.telp?'\nTelp/WA: '+c.telp:''),logo?IW-170:IW-20);
 f(46,1);const tk=lines(c.toko||'',logo?IW-170:IW-20).slice(0,2);
 const hh=Math.max(logo?190:150,48+tk.length*54+al.length*34+40);
 g.fillStyle=AC;g.fillRect(0,0,W,hh);
 let tx=PX+10;if(logo){rr(PX,(hh-130)/2,130,130,22,'#fff');const s=106/Math.max(logo.width,logo.height);g.drawImage(logo,PX+(130-logo.width*s)/2,(hh-130)/2+(130-logo.height*s)/2,logo.width*s,logo.height*s);tx=PX+160}
 let y=(hh-(tk.length*54+al.length*34))/2+40;f(46,1);tk.forEach(t=>{txt(t,tx,y,'#fff');y+=54});y-=8;f(26);al.forEach(t=>{txt(t,tx,y,'#d1fae5');y+=34});
 y=hh+54;
 /* judul */
 f(34,1);txt('NOTA SERVIS',PX,y,AC);f(34,1);txt(n.no,W-PX,y,INK,'right');y+=22;g.fillStyle=LN;g.fillRect(PX,y,IW,3);y+=24;
 /* data pelanggan dan unit */
 const bayar=st==='Diambil'?(dp?'':(cara(a0.lm||n.metode)||'Tunai')):dp?(cara(n.metode)||'Tunai')+' (DP)':st==='Dibatalkan'?'':'Belum bayar';
 const rows=(X.rowsN?X.rowsN(n).filter(r=>r[0]!=='Bayar'):[['Tanggal',tg(n.tgl)],['Nama',n.nama||'-'],['HP',unit]]);
 rows.push(['Status',typeof stLbl==='function'?stLbl(st):st]);if(bayar)rows.push(['Bayar',bayar]);
 rows.forEach(([k,v])=>{f(27);txt(k,PX,y+27,MUT);f(28,k==='Status'||k==='Nama');const L=lines(String(v),IW-230);L.forEach((t,m)=>txt(t,PX+230,y+27+m*34,INK));y+=Math.max(1,L.length)*34+10});
 y+=24;
 /* rincian layanan */
 f(26,1);txt('RINCIAN LAYANAN',PX,y+26,AC);y+=40;g.fillStyle=AC;g.fillRect(PX,y,IW,3);y+=12;
 (n.items||[]).filter(i=>i.svc||i.tipe||i.biaya).forEach(i=>{f(28);const L=lines(String(i.svc||i.tipe),IW-260);L.forEach((t,m)=>txt(t,PX,y+34+m*34,INK));txt('Rp '+nf(+i.biaya||0),W-PX,y+34,INK,'right');y+=Math.max(1,L.length)*34+22;g.fillStyle=LN;g.fillRect(PX,y-8,IW,2)});
 y+=26;
 /* total */
 const bx=W-PX-540;const T=(a,b,big,col)=>{f(big===2?30:big?34:28,big);txt(a,bx,y+(big?10:0),col||INK);txt(b,W-PX,y+(big?10:0),col||INK,'right');y+=big?64:46};
 T('TOTAL','Rp '+nf(tot),1,AC);
 if(st==='Diambil'){if(dp){T('DP dibayar ('+(cara(n.metode)||'Tunai')+')','Rp '+nf(dp));T('Pelunasan ('+(cara(a0.lm||n.metode)||'Tunai')+')','Rp '+nf(sisa))}T('STATUS','LUNAS',1)}
 else if(dp){T('DP dibayar','Rp '+nf(dp));if(st==='Dibatalkan')T('STATUS','DIBATALKAN',1);else T('SISA','Rp '+nf(sisa),1,'#b45309')}
 else if(st==='Dibatalkan')T('STATUS','DIBATALKAN',1);
 else T('SISA TAGIHAN','Rp '+nf(tot),1,'#b45309');
 const rf=window.GRF?GRF.of(n):[],rft=rf.reduce((q,k)=>q+(+k.nom||0),0);
 if(rft>0){T('Refund garansi','- Rp '+nf(rft));T('Pembayaran bersih','Rp '+nf(Math.max(0,(st==='Diambil'?tot:dp)-rft)),2)}
 y+=10;
 /* QR bayar */
 if(qpay){const mw=qpay.width>qpay.height*1.3?560:380,s=Math.min(mw/qpay.width,520/qpay.height),w=qpay.width*s,h=qpay.height*s;f(27,1);txt('Scan QR untuk bayar'+(dp?' (sisa)':''),W/2,y+27,INK,'center');y+=44;rr(W/2-w/2-14,y-6,w+28,h+28,18,'#fff',LN);g.drawImage(qpay,W/2-w/2,y+8,w,h);y+=h+60}
 /* garansi */
 if(+n.war>0){const awal=n.pick||n.done||n.tgl,t1='Garansi '+n.war+' hari',t2=st==='Diambil'?'Berlaku sampai '+tg(plusHari(awal,+n.war)):'Dihitung sejak unit diambil';rr(PX,y,IW,100,18,BG,'#99f6e4');f(32,1);txt(t1,PX+28,y+44,AC);f(27);txt(t2,PX+28,y+82,INK);y+=100+34}
 /* ketentuan */
 f(26,1);txt('KETENTUAN',PX,y+26,AC);y+=40;g.fillStyle=LN;g.fillRect(PX,y,IW,2);y+=14;f(25);
 const ket=['1. Harap membawa nota ini saat mengambil unit.','2. '+(X.SYARAT||'Mohon unit diambil paling lambat 30 hari sejak kami kabari (selesai maupun batal). Toko kami bukan tempat penitipan, sehingga unit yang melewati batas 30 hari berada di luar tanggung jawab kami.')];if(String(c.footer||'').trim())ket.push(String(c.footer).trim());
 ket.forEach(t=>lines(t,IW).forEach(l=>{txt(l,PX,y+28,'#374151');y+=33}));y+=30;
 /* tanda tangan */
 f(27);txt('Pelanggan',PX+IW*0.25,y+27,INK,'center');txt('Petugas',PX+IW*0.75,y+27,INK,'center');y+=40;
 const sg=(im,cx)=>{if(im){const s=Math.min(260/im.width,110/im.height);g.drawImage(im,cx-im.width*s/2,y+4,im.width*s,im.height*s)}};sg(ttdC,PX+IW*0.25);sg(ttdP,PX+IW*0.75);y+=130;
 g.fillStyle='#9ca3af';g.fillRect(PX+IW*0.25-130,y,260,2);g.fillRect(PX+IW*0.75-130,y,260,2);y+=34;f(25);
 txt('('+(ttdC&&n.nama?String(n.nama).slice(0,18):'..................')+')',PX+IW*0.25,y,MUT,'center');txt('('+(ttdP&&tek?String(tek).slice(0,18):'..................')+')',PX+IW*0.75,y,MUT,'center');y+=60;
 /* QR lacak */
 if(qr){g.fillStyle=LN;g.fillRect(PX,y,IW,2);y+=30;g.drawImage(qr,W/2-110,y,220,220);y+=250;f(26);txt('Scan untuk lacak status unit',W/2,y,INK,'center');y+=50}
 f(24);txt(String(c.toko||''),W/2,y+8,MUT,'center');y+=40;
 const fin=document.createElement('canvas');fin.width=W;fin.height=Math.ceil(y);fin.getContext('2d').drawImage(cv,0,0);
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
