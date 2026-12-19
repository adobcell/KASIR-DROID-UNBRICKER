/* PEMBELIAN BARANG + NOTA PEMBELIAN + AKAD JUAL BELI + NOTA SEBAGAI GAMBAR (rev31)
   - Menu "Beli": toko membeli unit rusak (tidak bisa diperbaiki), HP second, part/scrap, dll dari penjual (pelanggan).
   - Disimpan di sheet baru DB_BELI. TIDAK mengubah nota servis, nota jual, laporan, stok, atau data lama.
   - Uang keluar (opsional) dicatat sebagai Pengeluaran "BELI <no>" supaya Kas harian cocok.
   - Sisa pembayaran (opsional) dicatat sebagai Hutang di tab Utang.
   - Nota dibuat sebagai GAMBAR (PNG) berformat seperti contoh e-Nota, TANPA tulisan "Printed by e-Nota".
   - Tombol "Gambar" juga ditambahkan ke daftar nota penjualan (menu Jual) lewat pengamat, tanpa mengubah jual.js. */
(()=>{
'use strict';
const KAT=['UNIT RUSAK','HP SECOND','PART / SCRAP','AKSESORIS','LAINNYA'];
const KS=['MESIN HP','LCD BEKAS','BATERAI','FLEXIBEL','KAMERA','IC / PCB','LAINNYA'];
const SAT=['pcs','unit','kg','gram'];
const kats=()=>bf&&bf.mode==='scrap'?KS:KAT;
const satDef=(mode,k)=>mode==='scrap'&&k!=='MESIN HP'&&k!=='IC / PCB'?'kg':'pcs';
const IDJ=['KTP','SIM','Paspor','Lainnya'];
const BL=()=>S.data.beli||(S.data.beli={});
const role=()=>S.sess?.member?.role||'';

/* ---------- util ---------- */
const long=t=>{const d=new Date(t+'T12:00');return isNaN(d)?String(t||''):d.toLocaleDateString('id-ID',{day:'numeric',month:'long',year:'numeric'})};
const qn=v=>{const x=parseFloat(String(v==null?'':v).replace(',','.'));return isFinite(x)&&x>0?Math.round(x*1000)/1000:0};
const fq=q=>String(Math.round((+q||0)*1000)/1000).replace('.',',');
const nm=n=>Math.round(+n||0).toLocaleString('id-ID');
const lineTot=i=>Math.round(qn(i.q)*(+i.h||0));
const totOf=items=>(items||[]).reduce((s,i)=>s+lineTot(i),0);
const maskHp=h=>{let d=normWa(h);if(!d)return'';if(d.startsWith('62'))d='0'+d.slice(2);return d.length<8?'****':d.slice(0,4)+'****'+d.slice(-3)};
const maskId=s=>{s=String(s||'');return s.length<=7?s:s.slice(0,4)+'*'.repeat(s.length-7)+s.slice(-3)};
const bNo=tgl=>{const base='B'+tgl.replace(/-/g,''),all=Object.values(BL()),used=new Set(all.map(r=>r.no));let i=all.filter(r=>r.tgl===tgl).length+1,no;do{no=base+'-'+String(i).padStart(3,'0');i++}while(used.has(no));return no};
const cara=m=>m==='TF'?'Transfer / QRIS':'Tunai';
const stamp=t=>{const d=new Date(t||Date.now()),z=n=>String(n).padStart(2,'0');return`${z(d.getDate())}/${z(d.getMonth()+1)}/${d.getFullYear()} ${z(d.getHours())}:${z(d.getMinutes())}:${z(d.getSeconds())}`};
const serverOk=()=>LS.get('kp_beli_ok',null)!==false;
const sisaOf=r=>Math.max(0,(+r.tot||0)-(+r.bayar||0));

/* server lama (Code.gs belum diperbarui) tidak mengirim data pembelian: tandai agar data tidak hilang diam-diam */
const a0=applyServer;applyServer=function(r){LS.set('kp_beli_ok',Array.isArray(r&&r.beli));return a0(r)};

/* ---------- teks akad ---------- */
const AKAD_DEF=[
 'PENJUAL menyatakan barang tersebut adalah milik sah PENJUAL sendiri; bukan hasil kejahatan, bukan barang titipan, gadai, atau kredit yang belum lunas, dan tidak sedang dalam sengketa. Bila di kemudian hari ada pihak lain yang menuntut, PENJUAL bertanggung jawab penuh.',
 'Barang dijual dalam kondisi apa adanya, sebagaimana dilihat dan disepakati kedua pihak. PENJUAL telah menyampaikan kondisi dan kerusakan yang diketahuinya.',
 'PENJUAL telah melepas semua akun dan kunci pada perangkat (akun Google/FRP, Mi/Samsung/iCloud, PIN/pola, MDM). Data pribadi di dalam perangkat menjadi tanggung jawab PENJUAL.',
 'Harga telah disepakati kedua pihak. Setelah nota ini ditandatangani, jual beli bersifat final: barang tidak dapat ditarik, ditukar, atau dikembalikan, dan uang tidak dapat diminta kembali.',
 'Identitas yang tercantum dalam nota ini adalah benar milik PENJUAL.'];
const akadList=()=>{const t=String(cfg().akadBeli||'').split('\n').map(x=>x.trim()).filter(Boolean);return t.length?t:AKAD_DEF};
function akadParas(r,full){
 const c=cfg(),tot=+r.tot||0,byr=Math.min(+r.bayar||0,tot),sisa=tot-byr;
 const idn=r.idn?` (${r.idj||'ID'} ${full?r.idn:maskId(r.idn)})`:'';
 const pay=sisa>0?`PENJUAL telah menerima pembayaran Rp ${nm(byr)} (${cara(r.metode).toLowerCase()}); sisa Rp ${nm(sisa)} akan dibayar PEMBELI kemudian.`:`PENJUAL telah menerima pembayaran lunas sebesar Rp ${nm(byr)} (${cara(r.metode).toLowerCase()}).`;
 return{pre:`Pada tanggal ${long(r.tgl)}, ${r.nama||'-'}${idn} selanjutnya disebut PENJUAL, menjual barang yang tertulis pada nota ini kepada ${c.toko} selanjutnya disebut PEMBELI, dengan harga yang disepakati sebesar Rp ${nm(tot)}. ${pay}`,clauses:akadList()}}

/* ---------- spesifikasi nota (dipakai gambar, cetak, WA) ---------- */
function specBeli(r,full){
 const c=cfg(),tot=+r.tot||totOf(r.items),byr=Math.min(+r.bayar||0,tot),sisa=tot-byr;
 const items=(r.items||[]).map(i=>({n:i.n,sub:[i.imei&&('IMEI/SN: '+i.imei),i.kond].filter(Boolean).join('  •  '),q:fq(qn(i.q))+(['kg','gram'].includes(i.sat)?' '+i.sat:''),qty:qn(i.q),h:+i.h||0,j:lineTot(i)}));
 const to=[r.nama,r.alamat,r.hp&&maskHp(r.hp),r.idn&&`${r.idj||'ID'}: ${full?r.idn:maskId(r.idn)}`].filter(Boolean);
 const ak=r.akad?akadParas(r,full):null;
 return{title:r.mode==='scrap'?'NOTA PEMBELIAN SCRAP':'NOTA PEMBELIAN',no:r.no,tgl:r.tgl,logo:c.logo||'icon-192.png',toko:c.toko,alamat:c.alamat||'',telp:c.telp||'',toLabel:'Kepada Yth.',to,items,
  total:tot,rows:[['BAYAR',nm(byr)],['SISA',nm(sisa)]],notes:[`Pembayaran: ${cara(r.metode)}`,r.ket&&('Catatan: '+r.ket)].filter(Boolean),
  akad:ak&&{title:'AKAD KESEPAKATAN JUAL BELI',pre:ak.pre,clauses:ak.clauses},
  sigL:{label:'Penjual',name:r.nama,img:r.ttdP},sigR:{label:'Pembeli / Hormat Kami',name:r.pet||c.toko,img:r.ttdT},at:r.cr}}
function specJual(n){
 const c=cfg(),it=(n.items||[]).filter(i=>!i.sys),tot=(n.items||[]).reduce((q,i)=>q+(+i.biaya||0),0),dc=(n.items||[]).filter(i=>i.sys==='disc').reduce((q,i)=>q-(+i.biaya||0),0),byr=+((n.items||[])[0]||{}).byr||0;
 const items=it.map(i=>{const q=+i.qty||1;return{n:i.svc,sub:i.klk||'',q:fq(q),qty:q,h:+i.hs||(q>0?Math.round((+i.biaya||0)/q):+i.biaya||0),j:+i.biaya||0}});
 const rows=[];if(dc)rows.push(['DISKON','- '+nm(dc)]);
 if(n.metode==='CASH'&&byr>=tot&&byr){rows.push(['BAYAR',nm(byr)],['KEMBALI',nm(byr-tot)])}else rows.push(['BAYAR',nm(tot)]);
 return{title:'NOTA PENJUALAN',no:n.no,tgl:n.tgl,logo:c.logo||'icon-192.png',toko:c.toko,alamat:c.alamat||'',telp:c.telp||'',toLabel:'Kepada Yth.',to:[n.nama||'Pembeli umum',n.hp&&maskHp(n.hp)].filter(Boolean),
  items,total:tot,rows,notes:[`Pembayaran: ${cara(n.metode)}`,+n.war>0?`Garansi ${n.war} hari sejak ${long(n.tgl)}.`:'Barang yang sudah dibeli tidak dapat ditukar atau dikembalikan.'],akad:null,
  sigL:{label:'Tanda Terima',name:n.nama||''},sigR:{label:'Hormat Kami',name:c.toko},at:n.cr}}

/* ---------- gambar nota (canvas), format mengikuti contoh e-Nota ---------- */
const FONT='"Varela Round","Segoe UI",system-ui,-apple-system,Roboto,sans-serif';
const loadImg=src=>new Promise(res=>{if(!src)return res(null);const i=new Image();i.onload=()=>res(i);i.onerror=()=>res(null);i.src=src});
function wrapTxt(g,text,maxW){const out=[];String(text==null?'':text).split('\n').forEach(par=>{let line='';par.split(/\s+/).filter(Boolean).forEach(w=>{
 const t=line?line+' '+w:w;if(g.measureText(t).width<=maxW){line=t;return}if(line)out.push(line);let word=w;
 while(g.measureText(word).width>maxW&&word.length>1){let k=word.length;while(k>1&&g.measureText(word.slice(0,k)).width>maxW)k--;out.push(word.slice(0,k));word=word.slice(k)}line=word});out.push(line)});return out.length?out:['']}
async function renderNota(sp){
 const[logo,sl,sr]=await Promise.all([loadImg(sp.logo),loadImg(sp.sigL&&sp.sigL.img),loadImg(sp.sigR&&sp.sigR.img)]);
 const W=1080,M=34,R=W-M;
 const paint=g=>{
  g.fillStyle='#fff';g.fillRect(0,0,W,9000);g.textBaseline='alphabetic';
  const F=(w,s)=>g.font=`${w} ${s}px ${FONT}`;
  const T=(s,x,y,o={})=>{F(o.w||'400',o.f||26);g.fillStyle=o.c||'#111';g.textAlign=o.a||'left';g.fillText(String(s),x,y)};
  const bar=(y,th,c)=>{g.fillStyle=c||'#000';g.fillRect(M,y,W-2*M,th)};
  let y=M;
  /* kepala: logo + toko di kiri, nomor/tanggal/penerima di kanan */
  const lw=logo?128:0,lx=M+lw;let yl=y+34;
  if(logo){const k=Math.min(104/logo.width,104/logo.height);g.drawImage(logo,M,y,logo.width*k,logo.height*k)}
  F('700',34);wrapTxt(g,sp.toko,470-lw+60).forEach(s=>{T(s,lx,yl,{w:'700',f:34});yl+=40});
  F('400',23);[sp.alamat,sp.telp].filter(Boolean).forEach(t=>wrapTxt(g,t,470-lw+60).forEach(s=>{T(s,lx,yl-4,{f:23,c:'#333'});yl+=30}));
  const rx=600;let yr=y+30;
  T(sp.title,rx,yr,{w:'700',f:27});yr+=32;T('No: '+sp.no,rx,yr,{f:22,c:'#444'});yr+=40;
  T('Tanggal:',rx,yr,{f:24,c:'#333'});T(long(sp.tgl),R,yr,{f:24,a:'right'});yr+=44;
  T(sp.toLabel,rx,yr,{f:25});yr+=34;
  (sp.to||[]).forEach((s,i)=>{F(i?'400':'700',i?23:26);wrapTxt(g,s,R-rx).forEach(t=>{T(t,rx,yr,{w:i?'400':'700',f:i?23:26,c:i?'#333':'#111'});yr+=i?29:33})});
  y=Math.max(yl,yr,y+112)+14;
  /* tabel */
  bar(y,3);y+=36;
  const xQ=232,xN=262,xH=836,xJ=R;
  T('NO',M,y,{f:23});T('BANYAKNYA',150,y,{f:23,a:'center'});T('NAMA ITEM',xN,y,{f:23});T('HARGA',xH,y,{f:23,a:'right'});T('JUMLAH',xJ,y,{f:23,a:'right'});
  y+=16;bar(y,3);y+=8;
  const nameW=xH-170-xN-10;
  sp.items.forEach((it,k)=>{
   F('400',26);const ln=wrapTxt(g,it.n,nameW);F('400',20);const sb=it.sub?wrapTxt(g,it.sub,nameW):[];
   const h=14+ln.length*34+sb.length*27+8,b=y+14+25;
   T(k+1,M,b,{f:26});T(it.q,xQ,b,{f:26,a:'right'});ln.forEach((t,i)=>T(t,xN,b+i*34,{f:26}));
   T(nm(it.h),xH,b,{f:26,a:'right'});T(nm(it.j),xJ,b,{f:26,a:'right'});
   sb.forEach((t,i)=>T(t,xN,b+ln.length*34-6+i*27,{f:20,c:'#666'}));
   y+=h;if(k<sp.items.length-1){g.fillStyle='#dcdcdc';g.fillRect(M,y-3,W-2*M,2)}});
  y+=6;bar(y,3);y+=44;
  /* total */
  const qty=sp.items.reduce((s,i)=>s+(+i.qty||0),0);
  T('Total Qty:  '+fq(qty),M+6,y,{f:24,c:'#222'});
  T('TOTAL',600,y,{w:'700',f:32});T(nm(sp.total),R-8,y,{w:'700',f:34,a:'right'});y+=44;
  (sp.rows||[]).forEach(([a,b])=>{T(a,600,y,{f:25,c:'#222'});T(b,R-8,y,{f:25,a:'right'});y+=38});
  const notes=(sp.notes||[]).filter(Boolean);
  if(notes.length){y+=6;notes.forEach(t=>{F('400',22);wrapTxt(g,t,W-2*M).forEach(s=>{T(s,M+6,y,{f:22,c:'#444'});y+=30})})}
  /* akad */
  if(sp.akad){
   y+=22;bar(y,2,'#444');y+=40;T(sp.akad.title,W/2,y,{w:'700',f:26,a:'center'});y+=18;
   F('400',22);wrapTxt(g,sp.akad.pre,W-2*M-6).forEach(s=>{y+=31;T(s,M+6,y,{f:22,c:'#222'})});y+=10;
   (sp.akad.clauses||[]).forEach((cl,i)=>{F('400',22);const ls=wrapTxt(g,cl,W-2*M-50);ls.forEach((s,j)=>{y+=31;if(!j)T((i+1)+'.',M+6,y,{f:22,c:'#222'});T(s,M+46,y,{f:22,c:'#222'})});y+=5});
   y+=8}
  /* tanda tangan */
  y+=44;const cx1=W*0.27,cx2=W*0.73;
  T(sp.sigL.label,cx1,y,{f:25,a:'center'});T(sp.sigR.label,cx2,y,{f:25,a:'center'});
  const sy=y+14,sh=100;
  [[sl,cx1],[sr,cx2]].forEach(([im,cx])=>{if(im){const k=Math.min(280/im.width,sh/im.height);const w=im.width*k,h=im.height*k;g.drawImage(im,cx-w/2,sy+(sh-h)/2,w,h)}});
  y=sy+sh+8;g.fillStyle='#000';g.fillRect(cx1-130,y,260,2);g.fillRect(cx2-130,y,260,2);y+=30;
  [[sp.sigL.name,cx1],[sp.sigR.name,cx2]].forEach(([s,cx])=>{F('700',23);const t=wrapTxt(g,s||'',300);t.slice(0,2).forEach((u,i)=>T(u,cx,y+i*28,{w:'700',f:23,a:'center'}))});
  y+=62;
  T('*** Terima kasih ***',W/2,y,{f:24,a:'center',c:'#222'});y+=32;T(stamp(sp.at),W/2,y,{f:24,a:'center',c:'#222'});y+=M+6;
  return y};
 const t=document.createElement('canvas');t.width=W;t.height=10;const H=Math.ceil(paint(t.getContext('2d')));
 const c=document.createElement('canvas');c.width=W;c.height=H;paint(c.getContext('2d'));return c}
const toBlob=cv=>new Promise(r=>cv.toBlob(r,'image/png'));

/* ---------- pesan WA ---------- */
function waText(r){
 const c=cfg(),tot=+r.tot||0,byr=Math.min(+r.bayar||0,tot),sisa=tot-byr,L=[];
 L.push(`*${c.toko}*`,r.mode==='scrap'?'♻️ *Nota Pembelian Scrap / Limbah*':'🤝 *Nota Pembelian Barang*','',`Halo Kak ${r.nama||''} 👋`.replace('Kak  ','Kak '),`Terima kasih sudah bertransaksi dengan ${c.toko}. Berikut rincian pembelian barang dari Kakak:`,'',`🧾 No: ${r.no}`,`📅 Tanggal: ${long(r.tgl)}`,'','*Barang:*');
 (r.items||[]).forEach((i,k)=>L.push(`${k+1}. ${i.n}${i.imei?` (IMEI/SN ${i.imei})`:''}`,`    ${fq(qn(i.q))}${['kg','gram'].includes(i.sat)?' '+i.sat:''} × ${rp(i.h)} = ${rp(lineTot(i))}`));
 L.push('',`💰 *Total: ${rp(tot)}*`,`💳 Dibayar: ${rp(byr)} (${cara(r.metode)})`);if(sisa>0)L.push(`⏳ Sisa: ${rp(sisa)}`);
 if(r.akad)L.push('','📝 Transaksi ini disertai *akad kesepakatan jual beli* (lihat gambar nota terlampir). Penjual menyatakan barang adalah milik sendiri, dijual apa adanya, dan jual beli bersifat final.');
 L.push('','Simpan pesan dan gambar nota ini sebagai bukti transaksi ya, Kak.');
 if(c.telp)L.push(`Ada pertanyaan? Hubungi kami di ${c.telp}.`);if(c.alamat)L.push(`📍 ${c.alamat}`);return L.join('\n')}
const waUrl=(hp,text)=>{const h=normWa(hp);return h?`https://api.whatsapp.com/send?phone=${h}&text=${encodeURIComponent(text)}`:`https://wa.me/?text=${encodeURIComponent(text)}`};
function simpanFile(blob,name){const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},1500)}
async function kirimGambar(blob,name,text,hp){
 const f=new File([blob],name,{type:'image/png'});
 try{if(navigator.canShare&&navigator.canShare({files:[f]})){await navigator.share({files:[f],title:name,text});return}}catch(e){if(e&&e.name==='AbortError')return}
 simpanFile(blob,name);window.open(waUrl(hp,text),'_blank','noopener');
 toast('Gambar tersimpan di perangkat. Lampirkan ke chat WhatsApp yang terbuka.')}

/* ---------- pratinjau nota (gambar) ---------- */
async function bukaNota(kind,id){
 const rec=kind==='beli'?BL()[id]:S.data.notas[id];if(!rec)return;
 const isB=kind==='beli',name=(isB?'Nota-Beli-':'Nota-Jual-')+String(rec.no).replace(/[^A-Za-z0-9-]/g,'')+'.png';
 const d=dialog(`<h3>${isB?'Nota Pembelian':'Nota Penjualan'} ${esc(rec.no)}</h3><div id="nvBox" class="mut" style="text-align:center;padding:1.5rem">Membuat gambar nota…</div><div id="nvBtn" class="grid g2" style="margin-top:.7rem"></div><div class="row" style="margin-top:.6rem"><span class="sp"></span><button type="button" onclick="dlg.close()">Tutup</button></div>`);
 let blob;try{blob=await toBlob(await renderNota(isB?specBeli(rec,false):specJual(rec)))}catch(e){$('#nvBox',d).textContent='Gagal membuat gambar: '+(e&&e.message||e);return}
 const url=URL.createObjectURL(blob);d.addEventListener('close',()=>URL.revokeObjectURL(url),{once:true});
 $('#nvBox',d).style.padding='0';$('#nvBox',d).innerHTML=`<img src="${url}" alt="Nota" style="width:100%;border:1px solid var(--line);border-radius:8px;background:#fff;display:block">`;
 let text=`Nota ${rec.no} - ${cfg().toko}`;if(isB)text=waText(rec);else{try{const u=typeof waCust==='function'?waCust(rec):'';if(u)text=decodeURIComponent(u.split('text=')[1]||'')||text}catch{}}
 const canClip=!!(navigator.clipboard&&window.ClipboardItem);
 $('#nvBtn',d).innerHTML=`<button class="pri" id="nvSend" type="button">📤 Kirim gambar (WhatsApp)</button><button id="nvSave" type="button">💾 Simpan gambar</button>${canClip?'<button id="nvCopy" type="button">📋 Salin gambar</button>':''}<button id="nvWa" type="button">💬 Kirim teks WA</button><button id="nvPrint" type="button">🖨 Cetak</button>`;
 $('#nvSend',d).onclick=()=>kirimGambar(blob,name,text,rec.hp);
 $('#nvSave',d).onclick=()=>{simpanFile(blob,name);toast('Gambar nota disimpan')};
 if(canClip)$('#nvCopy',d).onclick=async()=>{try{await navigator.clipboard.write([new ClipboardItem({'image/png':blob})]);toast('Gambar disalin. Tempel di chat WhatsApp.')}catch{toast('Browser tidak mengizinkan salin gambar. Pakai Simpan gambar.')}};
 $('#nvWa',d).onclick=()=>window.open(waUrl(rec.hp,text),'_blank','noopener');
 $('#nvPrint',d).onclick=()=>cetak(kind,id)}

/* ---------- cetak ---------- */
function printImg(url){const f=document.createElement('iframe');f.style.cssText='position:fixed;right:0;bottom:0;width:0;height:0;border:0';document.body.appendChild(f);
 const w=f.contentWindow,doc=f.contentDocument;doc.open();doc.write(`<html><head><meta charset="utf-8"><title>Nota</title><style>@page{margin:5mm}html,body{margin:0}img{width:100%;display:block}</style></head><body><img id="i"></body></html>`);doc.close();
 const im=doc.getElementById('i');im.onload=()=>setTimeout(()=>{w.focus();w.print();setTimeout(()=>f.remove(),4000)},150);im.src=url}
async function escposBeli(r){
 const c=cfg(),W=c.kertas==='80'?48:32,o=[],raw=(...b)=>b.forEach(x=>o.push(x&255));
 const enc=v=>String(v==null?'':v).normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^\x20-\x7e]/g,'?');
 const ln=v=>{for(const ch of enc(v))o.push(ch.charCodeAt(0));o.push(10)},sep=()=>ln('-'.repeat(W)),al=x=>raw(27,97,x),bold=x=>raw(27,69,x?1:0);
 const lr=(a,b)=>{a=enc(a);b=enc(b);const sp=W-a.length-b.length;ln(sp>0?a+' '.repeat(sp)+b:a.slice(0,Math.max(0,W-b.length-1))+' '+b)};
 const wr=(v,w=W)=>{const res=[];let t=enc(v);while(t.length>w){let k=t.lastIndexOf(' ',w);if(k<w/3)k=w;res.push(t.slice(0,k).trim());t=t.slice(k).trim()}if(t)res.push(t);return res};
 const tot=+r.tot||0,byr=Math.min(+r.bayar||0,tot);
 raw(27,64);al(1);bold(1);const tk=enc(c.toko);if(tk.length<=W/2){raw(29,33,0x11);ln(tk);raw(29,33,0)}else wr(tk).forEach(ln);bold(0);
 if(c.alamat)wr(c.alamat).forEach(ln);if(c.telp)ln('Telp/WA: '+c.telp);sep();bold(1);ln(r.mode==='scrap'?'NOTA PEMBELIAN SCRAP':'NOTA PEMBELIAN');bold(0);sep();al(0);
 lr('No',r.no);lr('Tanggal',fmtTgl(r.tgl));lr('Penjual',String(r.nama||'').slice(0,W-9));if(r.hp)lr('WA',maskHp(r.hp));if(r.idn)lr(r.idj||'ID',r.idn);if(r.alamat)wr('Alamat: '+r.alamat).forEach(ln);sep();
 (r.items||[]).forEach(i=>{wr(i.n).forEach(ln);if(i.imei)wr('  IMEI/SN: '+i.imei).forEach(ln);if(i.kond)wr('  '+i.kond).forEach(ln);lr('  '+fq(qn(i.q))+(['kg','gram'].includes(i.sat)?' '+i.sat:'')+' x '+nm(i.h),nm(lineTot(i)))});sep();
 bold(1);lr('TOTAL',rp(tot));bold(0);lr('Bayar ('+cara(r.metode)+')',rp(byr));if(tot-byr>0)lr('SISA',rp(tot-byr));
 if(r.akad){sep();al(1);bold(1);ln('AKAD JUAL BELI');bold(0);al(0);const a=akadParas(r,true);wr(a.pre).forEach(ln);a.clauses.forEach((cl,i)=>wr((i+1)+'. '+cl).forEach(ln))}
 sep();al(1);ln('Penjual');
 if(r.ttdP&&window.TTD){const im=await loadImg(r.ttdP);if(im){const cv=document.createElement('canvas');cv.width=300;cv.height=120;const g=cv.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,300,120);g.drawImage(im,0,0,300,120);TTD.rasterOf(cv,176).forEach(b=>o.push(b))}else raw(10,10,10)}else raw(10,10,10);
 ln('( '+String(r.nama||'').slice(0,W-6)+' )');raw(10);ln('Pembeli / Hormat Kami');raw(10,10,10);ln('( '+String(r.pet||c.toko).slice(0,W-6)+' )');raw(10);
 ln('*** Terima kasih ***');ln(stamp(r.cr));raw(10,10,10);if(W>32)raw(29,86,66,0);return Uint8Array.from(o)}
async function cetak(kind,id){
 const rec=kind==='beli'?BL()[id]:S.data.notas[id];if(!rec)return;
 if(kind==='jual')return printNota(rec);
 if(prnMode()==='bt'){try{await btPrintBytes(await escposBeli(rec));toast('Nota '+rec.no+' dicetak ke '+(BT.dev.name||'printer'));return}catch(e){if(e&&e.name==='NotFoundError')return toast('Pemilihan printer dibatalkan');toast('Cetak Bluetooth gagal: '+btMsg(e)+'. Membuka cetak biasa…')}}
 try{const cv=await renderNota(specBeli(rec,true));printImg(cv.toDataURL('image/png'))}catch(e){toast('Gagal mencetak: '+(e&&e.message||e))}}

/* ---------- tanda tangan penjual (coret di layar) ---------- */
function padInit(host,init,onChange){
 host.innerHTML='<canvas width="300" height="120" style="width:100%;max-width:340px;height:120px;border:1px dashed var(--line);border-radius:10px;background:#fff;touch-action:none"></canvas>';
 const cv=host.firstChild,g=cv.getContext('2d');let on=false,ink=false;g.lineWidth=2.6;g.lineCap=g.lineJoin='round';g.strokeStyle='#000';
 const xy=e=>{const r=cv.getBoundingClientRect();return[(e.clientX-r.left)*300/r.width,(e.clientY-r.top)*120/r.height]};
 const put=url=>{g.clearRect(0,0,300,120);ink=false;if(url){const i=new Image();i.onload=()=>{g.drawImage(i,0,0,300,120);ink=true};i.src=url}};
 const get=()=>{if(!ink)return'';let u=cv.toDataURL('image/png');if(u.length>11000){const t=document.createElement('canvas');t.width=200;t.height=80;t.getContext('2d').drawImage(cv,0,0,200,80);u=t.toDataURL('image/png')}return u.length>11400?'':u};
 cv.onpointerdown=e=>{on=true;cv.setPointerCapture(e.pointerId);const[x,y]=xy(e);g.beginPath();g.moveTo(x,y);g.lineTo(x+.1,y+.1);g.stroke();ink=true;e.preventDefault()};
 cv.onpointermove=e=>{if(!on)return;const[x,y]=xy(e);g.lineTo(x,y);g.stroke()};
 cv.onpointerup=cv.onpointercancel=()=>{if(on){on=false;onChange&&onChange(get())}};put(init);return{set:put,get}}

/* ---------- form ---------- */
let bf=null,bView='hari',lewat=false;
const mkItem=k=>{const md=bf&&bf.mode||'unit',kk=k&&(md==='scrap'?KS:KAT).includes(k)?k:(md==='scrap'?KS:KAT)[0];return{k:kk,n:'',imei:'',kond:'',q:'1',sat:satDef(md,kk),h:''}};
const mkForm=keep=>{const f=mkForm0(keep),o=bf;bf=f;f.items=[mkItem()];bf=o;return f};
const mkForm0=keep=>({mode:keep?.mode||'unit',id:'',no:'',c:'',tgl:keep?.tgl||todayStr(),nama:'',hp:'',alamat:'',idj:'KTP',idn:'',metode:keep?.metode||'CASH',byr:0,byrAuto:true,ket:'',akad:(keep?.mode||'unit')==='unit',kas:true,utang:true,ttdP:'',items:[],cr:0});
const byrOf=(f,t)=>f.byrAuto?t:Math.max(0,Math.min(+f.byr||0,t));
const CSS=`<style>.bi{border:1px solid var(--line);border-radius:12px;padding:.7rem;margin-bottom:.7rem;background:var(--card)}.bi label{font-size:.78rem}.bi .grid{margin-bottom:.5rem}.brow{border:1px solid var(--line);border-radius:10px;padding:.6rem .7rem;margin-bottom:.5rem}.brow small{color:var(--mut)}.bchk{display:flex;gap:.5rem;align-items:flex-start;font-weight:500;color:var(--ink);font-size:.88rem;margin:.35rem 0}.bchk input{width:auto;margin-top:.2rem}.bwarn{border:1px solid var(--bad);background:var(--card);color:var(--bad);border-radius:10px;padding:.6rem .8rem;margin-bottom:.8rem;font-size:.88rem}</style>`;
const itemsHTML=()=>bf.items.map((it,i)=>`<div class="bi" data-i="${i}"><div class="grid g2"><div><label>Jenis barang</label><select data-f="k">${kats().map(k=>`<option ${k===it.k?'selected':''}>${k}</option>`).join('')}</select></div><div><label>Nama / model barang</label><input data-f="n" list="bNm" autocomplete="off" value="${esc(it.n)}" placeholder="${bf.mode==='scrap'?'mis. Mesin Xiaomi Redmi 5A':'mis. Samsung A12 mati total'}"></div></div>
 <div class="grid g3"><div><label>Jumlah</label><input data-f="q" inputmode="decimal" autocomplete="off" value="${esc(it.q)}" placeholder="1 atau 1,4"></div><div><label>Satuan</label><select data-f="sat">${SAT.map(s=>`<option ${s===it.sat?'selected':''}>${s}</option>`).join('')}</select></div><div><label>Harga satuan</label>${rpIn('data-f="h"',it.h)}</div></div>
 <div class="grid g2">${bf.mode==='scrap'?'':`<div><label>${it.k==='UNIT RUSAK'||it.k==='HP SECOND'?'IMEI / No. seri (disarankan)':'IMEI / No. seri (opsional)'}</label><input data-f="imei" autocomplete="off" value="${esc(it.imei)}" placeholder="mis. 3567…"></div>`}<div><label>${bf.mode==='scrap'?'Grade / spesifikasi':'Kondisi / kelengkapan'}</label><input data-f="kond" autocomplete="off" value="${esc(it.kond)}" placeholder="${bf.mode==='scrap'?'mis. A++ 16GB':'mis. mati total, fullset dus + charger'}"></div></div>
 <div class="row"><span class="mut">Subtotal <b class="bsub">${rp(lineTot(it))}</b></span><span class="sp"></span>${bf.items.length>1?'<button class="sm bad" data-a="rm" type="button">Hapus</button>':''}</div></div>`).join('');
const dlHTML=()=>{const n=new Set();Object.values(BL()).forEach(r=>(r.items||[]).forEach(i=>i.n&&n.add(i.n)));
 const s=Object.keys(sellers());return`<datalist id="bNm">${[...n].slice(-300).map(x=>`<option value="${esc(x)}">`).join('')}</datalist><datalist id="bSel">${s.slice(-300).map(x=>`<option value="${esc(x)}">`).join('')}</datalist>`};
/* harga terakhir untuk nama/kategori yang sama (nota scrap) */
function lastPrice(name,kat){const l=Object.values(BL()).filter(r=>r.mode==='scrap').sort((a,b)=>(b.cr||0)-(a.cr||0)),n=String(name||'').trim().toLowerCase();
 for(const r of l)for(const i of r.items||[])if(n&&String(i.n).toLowerCase()===n&&+i.h)return+i.h;
 for(const r of l)for(const i of r.items||[])if(i.k===kat&&i.sat==='kg'&&+i.h&&kat!=='MESIN HP')return+i.h;return 0}
function sellers(){const m={};Object.values(BL()).sort((a,b)=>(a.cr||0)-(b.cr||0)).forEach(r=>{const k=String(r.nama||'').trim();if(k.length>1)m[k]=r});return m}
function sumB(){const f=bf,t=totOf(f.items),b=byrOf(f,t),s=t-b;
 $('#bTot').textContent=rp(t);$('#bCnt').textContent=f.items.filter(i=>i.n.trim()||+i.h).length+' barang';
 if(f.byrAuto){const e=$('#bByr');if(e&&document.activeElement!==e)e.value=rpFmt(t)}
 $('#bSum').innerHTML=`<div><dt>Total harga beli</dt><dd>${rp(t)}</dd></div><div><dt>Dibayar ke penjual</dt><dd>${rp(b)}</dd></div><div class="ln"><dt>${s>0?'Sisa (belum dibayar)':'Status'}</dt><dd style="${s>0?'color:var(--bad)':''}">${s>0?rp(s):'LUNAS'}</dd></div>`;
 $('#bUtangW').classList.toggle('hide',s<=0);$('#bKasW').classList.toggle('hide',b<=0)}
function fillB(full){const f=bf;
 if(full){$('#bTgl').value=f.tgl;$('#bNama').value=f.nama;$('#bHp').value=f.hp;$('#bAlamat').value=f.alamat;$('#bIdj').value=f.idj;$('#bIdn').value=f.idn;$('#bKet').value=f.ket;$('#bAkad').checked=!!f.akad;$('#bKas').checked=!!f.kas;$('#bUtang').checked=!!f.utang;if(sig)sig.set(f.ttdP||'')}
 $$('#bMet button').forEach(b=>b.classList.toggle('on',b.dataset.m===f.metode));$$('#bMode button').forEach(b=>b.classList.toggle('on',b.dataset.md===f.mode));const sc=f.mode==='scrap';$$('#main .bid').forEach(e=>e.classList.toggle('hide',sc));$('#bAkadSec').classList.toggle('hide',sc);
 $('#bQuick').innerHTML=sc?'<small class="mut" style="align-self:center">Tambah cepat:</small>'+KS.map(k=>`<button class="sm" type="button" data-a="quick" data-k="${k}">+ ${k}</button>`).join(''):'';$('#bQuick').classList.toggle('hide',!sc);$('#bByr').value=rpFmt(byrOf(f,totOf(f.items)));
 $('#bItems').innerHTML=itemsHTML();$('#bTitle').textContent=f.id?'Edit Nota Pembelian':'Pembelian Baru';$('#bCancel').classList.toggle('hide',!f.id);$('#bSv').textContent=f.id?'Simpan perubahan':'Simpan pembelian';$('#bNo').textContent=f.no||'—';
 $('#bAkadBox').classList.toggle('hide',!f.akad);sumB()}
let sig=null;
function rowsOf(){const ym=bf?.tgl||todayStr(),all=Object.values(BL());return bView==='bulan'?all.filter(r=>r.tgl.startsWith(ym.slice(0,7))):all.filter(r=>r.tgl===ym)}
function listHTML(){const day=bf?.tgl||todayStr(),l=rowsOf().sort((a,b)=>(b.cr||0)-(a.cr||0)),own=isOwner();
 return`<div class="row"><h3 style="margin:0">${bView==='bulan'?'Pembelian '+esc(ym2name(day.slice(0,7))):'Pembelian '+esc(fmtTgl(day))} <span class="badge">${l.length}</span></h3><span class="sp"></span><button class="sm" data-a="view" type="button">${bView==='bulan'?'Tampilkan per tanggal':'Tampilkan sebulan'}</button></div><div style="margin-top:.6rem"></div>`+(l.length?l.map(r=>{const s=sisaOf(r);return`<div class="brow"><div class="row"><b>${esc(r.no)}</b>${r.mode==='scrap'?'<span class="badge">SCRAP</span>':''}<span class="mut">• ${esc(r.metode)}</span><span class="sp"></span><b>${rp(r.tot)}</b></div>
  <div style="margin:.2rem 0"><b>${esc(r.nama||'-')}</b>${bView==='bulan'?` <small>${esc(fmtTgl(r.tgl))}</small>`:''}<br><small>${(r.items||[]).map(i=>`${esc(i.n)}${qn(i.q)!==1?' ×'+fq(qn(i.q)):''}`).join(' • ')}</small>${s>0?`<br><small style="color:var(--bad)">Sisa belum dibayar ${rp(s)}</small>`:''}</div>
  <div class="row"><button class="sm" data-a="img" data-id="${r.id}" type="button">🖼 Nota</button><button class="sm" data-a="print" data-id="${r.id}" type="button">Cetak</button>${own?`<button class="sm" data-a="edit" data-id="${r.id}" type="button">Edit</button><button class="sm bad" data-a="del" data-id="${r.id}" type="button">Hapus</button>`:''}</div></div>`}).join(''):'<p class="mut">Belum ada pembelian.</p>')}
function monthHTML(){const ym=(bf?.tgl||todayStr()).slice(0,7),l=Object.values(BL()).filter(r=>r.tgl.startsWith(ym)),tot=l.reduce((q,r)=>q+(+r.tot||0),0),sisa=l.reduce((q,r)=>q+sisaOf(r),0);
 return`<h3>Ringkasan ${esc(ym2name(ym))}</h3><div class="usum"><div class="utile"><b>${l.length}</b><span>Transaksi beli</span></div><div class="utile"><b>${rp(tot)}</b><span>Total pembelian</span></div>${sisa?`<div class="utile"><b style="color:var(--bad)">${rp(sisa)}</b><span>Belum dibayar</span></div>`:''}</div>`}

V.beli={render(){
  if(!bf)bf=mkForm();else if($('#bNama')&&!lewat)try{ambilForm()}catch{}
 lewat=false;
 $('#main').innerHTML=CSS+dlHTML()+`<div class="k2"><div class="kcol"><div class="card kf">
  <div class="kf-head"><div><div class="kf-t" id="bTitle">Pembelian Baru</div><div class="mut" style="font-size:.85rem">Beli unit rusak, HP second, part, dan barang lain dari penjual</div></div><span class="sp"></span><button class="sm hide" id="bCancel" data-a="cancel" type="button">Batal edit</button><div class="kf-no"><small>No. Nota Beli</small><b id="bNo">—</b></div></div>
  ${serverOk()?'':'<div class="ks"><div class="bwarn"><b>Server belum diperbarui.</b> Tempel Code.gs terbaru di Apps Script lalu Deploy &gt; Manage deployments &gt; Edit &gt; New version. Sebelum itu, pembelian belum bisa disimpan.</div></div>'}
  <section class="ks"><h4>Jenis nota</h4><div class="seg" id="bMode"><button data-md="unit" type="button">Beli unit / HP (dengan akad)</button><button data-md="scrap" type="button">Scrap / limbah (nota cepat)</button></div></section>
  <section class="ks"><h4><i>1</i>Penjual (pihak yang menjual barang)</h4><div class="grid g3"><div><label>Tanggal</label><input type="date" id="bTgl"></div><div><label>Nama penjual</label><input id="bNama" list="bSel" autocomplete="off" placeholder="nama sesuai identitas"></div><div><label>No WA penjual</label><input id="bHp" type="tel" inputmode="tel" placeholder="08… untuk kirim nota"></div></div>
   <div class="grid g3" style="margin-top:.6rem"><div><label>Alamat (opsional)</label><input id="bAlamat" autocomplete="off" placeholder="mis. Jl. Mawar No. 5, Depok"></div><div class="bid"><label>Jenis identitas</label><select id="bIdj">${IDJ.map(x=>`<option>${x}</option>`).join('')}</select></div><div class="bid"><label>No. identitas (disarankan)</label><input id="bIdn" autocomplete="off" inputmode="text" placeholder="No. KTP / SIM"></div></div>
   <p class="mut" style="font-size:.8rem;margin:.4rem 0 0">No. identitas tersimpan di database toko. Di gambar nota yang dikirim ke penjual, nomor disamarkan; di nota cetak ditulis lengkap.</p></section>
  <section class="ks"><h4><i>2</i>Barang yang dibeli</h4><div class="chips" id="bQuick" style="margin:0 0 .6rem"></div><div id="bItems"></div><button class="dash" data-a="add" type="button">＋ Tambah barang</button></section>
  <section class="ks"><h4><i>3</i>Pembayaran</h4><div class="grid g3"><div><label>Cara bayar ke penjual</label><div class="seg" id="bMet"><button data-m="CASH" type="button">CASH</button><button data-m="TF" type="button">TF</button></div></div><div><label>Dibayar sekarang</label>${rpIn('id="bByr"')}</div><div><label>Catatan (opsional)</label><input id="bKet" autocomplete="off" placeholder="mis. unit mati total, dibeli untuk part"></div></div>
   <div class="row" style="margin-top:.4rem"><button class="sm" data-a="lunas" type="button">Bayar lunas</button></div>
   <label class="bchk hide" id="bKasW"><input type="checkbox" id="bKas"><span>Catat uang keluar ke <b>Kas harian</b> (muncul di Keluar dan mengurangi laba bulan itu). Matikan bila uangnya bukan dari laci toko.</span></label>
   <label class="bchk hide" id="bUtangW"><input type="checkbox" id="bUtang"><span>Catat <b>sisa</b> yang belum dibayar sebagai Hutang di tab Utang.</span></label></section>
  <section class="ks" id="bAkadSec"><h4><i>4</i>Akad kesepakatan &amp; tanda tangan</h4><label class="bchk" style="margin-top:0"><input type="checkbox" id="bAkad"><span>Sertakan <b>akad kesepakatan jual beli</b> di nota (penjual menyatakan barang miliknya, dijual apa adanya, transaksi final).</span></label>
   <div id="bAkadBox"><label>Tanda tangan penjual (coret di layar, boleh dikosongkan untuk tanda tangan di kertas)</label><div id="bSig"></div><div class="row" style="margin-top:.4rem"><button class="sm" type="button" data-a="sigx">Hapus tanda tangan</button>${isOwner()?'<button class="sm" type="button" data-a="akadtext">Ubah teks akad</button>':''}<button class="sm" type="button" data-a="akadlihat">Lihat teks akad</button></div></div></section>
 </div></div>
 <aside class="kside"><div class="card ksum"><div class="row"><h3 style="margin:0">Ringkasan</h3><span class="sp"></span><span class="mut" id="bCnt" style="font-size:.85rem"></span></div>
  <div class="big"><small>Total harga beli</small><b id="bTot">Rp 0</b></div><dl id="bSum"></dl>
  <button class="pri wide" data-a="save" id="bSv" type="button">Simpan pembelian</button><div class="row" style="margin-top:.5rem"><button class="grow" data-a="saveImg" type="button">Simpan &amp; kirim nota (gambar)</button><button class="grow" data-a="savePrint" type="button">Simpan &amp; cetak</button><button class="grow" data-a="reset" type="button">Kosongkan</button></div></div>
  <div class="card" id="bMon"></div><div class="card" id="bList"></div></aside></div>`;
 sig=padInit($('#bSig'),bf.ttdP||'',u=>bf.ttdP=u);
 fillB(true);V.beli.list();
 const m=$('#main');
 m.oninput=e=>{const t=e.target,i=t.closest('.bi')?.dataset.i,f=t.dataset.f;
  if(i!=null&&f){const it=bf.items[i];it[f]=t.dataset.rp!==undefined?rpNum(t.value):t.value;const el=t.closest('.bi').querySelector('.bsub');if(el)el.textContent=rp(lineTot(it));sumB();return}
  if(t.id==='bByr'){bf.byr=rpNum(t.value);bf.byrAuto=false;sumB()}else if(t.id==='bTgl'){bf.tgl=t.value;V.beli.list()}};
 m.onchange=e=>{const t=e.target,i=t.closest('.bi')?.dataset.i;
  if(i!=null&&t.dataset.f==='k'){const it=bf.items[i];it.k=t.value;if(bf.mode==='scrap'){it.sat=satDef('scrap',t.value);const p=lastPrice(it.n,t.value);if(p&&!+it.h)it.h=p}$('#bItems').innerHTML=itemsHTML();sumB();return}
  if(i!=null&&t.dataset.f==='n'&&bf.mode==='scrap'){const it=bf.items[i],p=lastPrice(t.value,it.k);if(p&&!+it.h){it.h=p;$('#bItems').innerHTML=itemsHTML();sumB()}return}
  if(t.id==='bNama'){const r=sellers()[t.value.trim()];if(r){if(!$('#bHp').value)$('#bHp').value=r.hp||'';if(!$('#bAlamat').value)$('#bAlamat').value=r.alamat||'';if(!$('#bIdn').value&&r.idn){$('#bIdn').value=r.idn;$('#bIdj').value=r.idj||'KTP'}}}
  else if(t.id==='bAkad'){bf.akad=t.checked;$('#bAkadBox').classList.toggle('hide',!t.checked)}
  else if(t.id==='bKas')bf.kas=t.checked;else if(t.id==='bUtang')bf.utang=t.checked};
 m.onclick=e=>{const b=e.target.closest('[data-a],[data-m],[data-md]');if(!b)return;
  if(b.dataset.m){bf.metode=b.dataset.m;fillB();return}
  if(b.dataset.md){if(b.dataset.md===bf.mode)return;ambilForm();const kosong=bf.items.every(i=>!i.n.trim()&&!+i.h);bf.mode=b.dataset.md;bf.akad=bf.mode==='unit';if(kosong)bf.items=[mkItem()];else bf.items.forEach(i=>{if(!(bf.mode==='scrap'?KS:KAT).includes(i.k)){i.k=(bf.mode==='scrap'?KS:KAT)[0];i.sat=satDef(bf.mode,i.k)}});fillB(true);return}
  const a=b.dataset.a,id=b.dataset.id;
  if(a==='add'){bf.items.push(mkItem(bf.items[bf.items.length-1]?.k));$('#bItems').innerHTML=itemsHTML();sumB();$$('#bItems .bi').pop()?.querySelector('[data-f=n]')?.focus()}
  else if(a==='quick'){const k=b.dataset.k,cur=bf.items.length===1&&!bf.items[0].n.trim()&&!+bf.items[0].h?bf.items[0]:null,it=cur||mkItem(k);it.k=k;it.sat=satDef('scrap',k);if(!it.n)it.n=k==='MESIN HP'?'':k==='LCD BEKAS'?'LCD bekas':k==='BATERAI'?'Baterai bekas':k==='FLEXIBEL'?'Flexibel':k==='KAMERA'?'Kamera':k==='IC / PCB'?'IC / PCB':'';const p=lastPrice(it.n,k);if(p&&!it.h)it.h=p;if(!cur)bf.items.push(it);$('#bItems').innerHTML=itemsHTML();sumB();$$('#bItems .bi').pop()?.querySelector(k==='MESIN HP'?'[data-f=n]':'[data-f=q]')?.focus()}
  else if(a==='rm'){bf.items.splice(+b.closest('.bi').dataset.i,1);$('#bItems').innerHTML=itemsHTML();sumB()}
  else if(a==='lunas'){bf.byrAuto=true;sumB();$('#bByr').value=rpFmt(totOf(bf.items))}
  else if(a==='save')simpan('');else if(a==='saveImg')simpan('img');else if(a==='savePrint')simpan('print');
  else if(a==='reset'||a==='cancel'){bf=mkForm(bf);fillB(true);V.beli.list()}
  else if(a==='sigx'){bf.ttdP='';sig.set('')}
  else if(a==='akadtext')editAkad();else if(a==='akadlihat')lihatAkad();
  else if(a==='view'){bView=bView==='bulan'?'hari':'bulan';V.beli.list()}
  else if(a==='img')bukaNota('beli',id);else if(a==='print')cetak('beli',id);else if(a==='edit')editB(id);else if(a==='del')hapusB(id)}},
 list(){const l=$('#bList');if(l)l.innerHTML=listHTML();const m=$('#bMon');if(m)m.innerHTML=monthHTML();const d=$('#bNm');if(d){const w=document.createElement('div');w.innerHTML=dlHTML();$('#bNm').replaceWith(w.children[0]);$('#bSel').replaceWith(w.children[0])}}};

function lihatAkad(){const r={tgl:bf.tgl,nama:$('#bNama')?.value||'(nama penjual)',idj:$('#bIdj')?.value,idn:$('#bIdn')?.value,tot:totOf(bf.items),bayar:byrOf(bf,totOf(bf.items)),metode:bf.metode},a=akadParas(r,false);
 dialog(`<h3>Teks akad pada nota</h3><p style="font-size:.88rem">${esc(a.pre)}</p><ol style="font-size:.88rem;padding-left:1.2rem">${a.clauses.map(x=>`<li style="margin-bottom:.4rem">${esc(x)}</li>`).join('')}</ol><p class="mut" style="font-size:.78rem">Ini contoh teks umum, bukan nasihat hukum. Untuk transaksi bernilai besar, konsultasikan dengan ahli hukum.</p><div class="row"><span class="sp"></span><button type="button" onclick="dlg.close()">Tutup</button></div>`)}
function editAkad(){if(!isOwner())return;
 const d=dialog(`<h3>Ubah teks akad</h3><p class="mut" style="font-size:.85rem;margin:.2rem 0 .6rem">Satu poin per baris. Kalimat pembuka (tanggal, nama penjual, harga, status pembayaran) dibuat otomatis oleh aplikasi. Kosongkan lalu simpan untuk memakai teks bawaan.</p><textarea id="akT" rows="12" style="width:100%">${esc(akadList().join('\n'))}</textarea><div class="row" style="margin-top:.7rem"><button type="button" id="akDef">Pakai teks bawaan</button><span class="sp"></span><button type="button" onclick="dlg.close()">Batal</button><button class="pri" type="button" id="akSv">Simpan</button></div>`);
 $('#akDef',d).onclick=()=>{$('#akT',d).value=AKAD_DEF.join('\n')};
 $('#akSv',d).onclick=()=>{let t=$('#akT',d).value.split('\n').map(x=>x.trim()).filter(Boolean).join('\n').slice(0,2400);if(t===AKAD_DEF.join('\n'))t='';S.data.cfg={...cfg(),akadBeli:t};enqueue({t:'cfg',v:S.data.cfg});d.close();toast(t?'Teks akad disimpan':'Teks akad bawaan dipakai')}}

/* ---------- simpan ---------- */
function ambilForm(){const f=bf;f.tgl=$('#bTgl').value;f.nama=$('#bNama').value.trim();f.hp=$('#bHp').value.trim();f.alamat=$('#bAlamat').value.trim();f.idj=$('#bIdj').value;f.idn=$('#bIdn').value.replace(/[^A-Za-z0-9.\- ]/g,'').trim();f.ket=$('#bKet').value.trim();f.akad=$('#bAkad').checked;f.kas=$('#bKas').checked;f.utang=$('#bUtang').checked;if(f.akad&&sig){const u=sig.get();if(u)f.ttdP=u}}
function simpan(act){
 if(!serverOk())return toast('Server belum diperbarui. Tempel Code.gs terbaru lalu deploy versi baru.');
 ambilForm();const f=bf;
 if(!f.tgl)return toast('Tanggal wajib diisi');
 if(lockedFor(f.tgl.slice(0,7)))return toast('Buku bulan itu sudah ditutup. Hubungi pemilik.');
 if(!f.nama)return toast('Nama penjual wajib diisi');
 const its=f.items.filter(i=>i.n.trim()||qn(i.q)&&+i.h);if(!its.length)return toast('Isi minimal satu barang');
 for(const i of its){if(!i.n.trim())return toast('Nama barang belum diisi');if(!(qn(i.q)>0))return toast('Jumlah '+i.n+' harus lebih dari 0');if(!(+i.h>0))return toast('Harga '+i.n+' belum diisi')}
 const items=its.map(i=>({k:i.k,n:i.n.trim(),imei:String(i.imei||'').trim(),kond:String(i.kond||'').trim(),q:qn(i.q),sat:i.sat||'pcs',h:Math.round(+i.h)}));
 const dup=bf.mode==='scrap'?[]:(()=>{const used={};Object.values(BL()).forEach(r=>{if(r.id===f.id)return;(r.items||[]).forEach(i=>{const k=String(i.imei||'').replace(/\s/g,'').toLowerCase();if(k.length>=6)used[k]=r.no})});return items.filter(i=>{const k=i.imei.replace(/\s/g,'').toLowerCase();return k.length>=6&&used[k]}).map(i=>i.n+' (nota '+used[i.imei.replace(/\s/g,'').toLowerCase()]+')')})();
 if(dup.length&&!confirm('IMEI/No. seri ini sudah pernah dibeli: '+dup.join(', ')+'. Tetap simpan?'))return;
 const hpItem=bf.mode!=='scrap'&&items.some(i=>i.k==='UNIT RUSAK'||i.k==='HP SECOND');
 if(f.akad&&!f.idn&&hpItem&&!confirm('Identitas penjual belum diisi. Untuk pembelian HP, sebaiknya catat No. KTP/SIM. Tetap simpan tanpa identitas?'))return;
 const tot=totOf(items),byr=byrOf(f,tot),sisa=tot-byr;
 const old=f.id?BL()[f.id]:null,id=f.id||uid('b'),no=f.no||bNo(f.tgl),stf=S.sess?.member?.nama||'';
 let kid='',hid='';
 /* uang keluar ke Kas harian (pengeluaran) */
 if(f.kas&&byr>0){kid='kb_'+id;const kv={id:kid,tgl:f.tgl,nom:byr,ket:('BELI '+no+' - '+f.nama).slice(0,120),metode:f.metode,cr:S.data.keluar[kid]?.cr||Date.now(),upd:Date.now()};S.data.keluar[kid]=kv;enqueue({t:'keluar',op:'put',id:kid,v:kv})}
 else if(old?.kid&&S.data.keluar[old.kid]){if(role()!=='OWNER')return toast('Hanya pemilik yang boleh mengubah pengeluaran terkait.');delete S.data.keluar[old.kid];enqueue({t:'keluar',op:'del',id:old.kid})}
 /* sisa pembayaran sebagai hutang */
 const oh=old?.hid&&S.data.hutang[old.hid];
 if(f.utang&&sisa>0){hid='hb_'+id;if(!(oh&&(oh.bayar||[]).length)){const hv={id:hid,tgl:f.tgl,j:'HUTANG',n:f.nama,hp:f.hp,nom:sisa,tempo:'',ket:('Sisa pembayaran nota beli '+no).slice(0,160),lunas:0,bayar:[],cr:oh?.cr||Date.now()};S.data.hutang[hid]=hv;enqueue({t:'hutang',op:'put',id:hid,v:hv})}}
 else if(oh&&!(oh.bayar||[]).length){delete S.data.hutang[old.hid];enqueue({t:'hutang',op:'del',id:old.hid})}
 else if(oh){hid=old.hid;toast('Catatan hutang tetap ada karena sudah ada cicilan. Cek tab Utang.')}
 const staffTtd=(window.TTD&&TTD.mine&&TTD.mine())||'';
 const rec={mode:f.mode==='scrap'?'scrap':'',id,tgl:f.tgl,no,c:old?.c||f.c||genCode(),nama:f.nama,hp:f.hp,alamat:f.alamat,idj:f.idj,idn:f.idn,metode:f.metode,tot,bayar:byr,ket:f.ket,items,akad:f.mode==='scrap'?0:(f.akad?1:0),kid,hid,
  ttdP:f.akad?f.ttdP:'',ttdT:old?old.ttdT||'':staffTtd,pet:old?old.pet||stf:stf,cr:old?.cr||Date.now(),upd:Date.now()};
 BL()[id]=rec;enqueue({t:'beli',op:'put',id,v:rec});
 toast('Pembelian '+no+' tersimpan');bf=mkForm(f);fillB(true);V.beli.list();
 if(act==='img')bukaNota('beli',id);else if(act==='print')cetak('beli',id)}
function editB(id){const r=BL()[id];if(!r||!isOwner())return;
 bf={mode:r.mode==='scrap'?'scrap':'unit',id:r.id,no:r.no,c:r.c||'',tgl:r.tgl,nama:r.nama||'',hp:r.hp||'',alamat:r.alamat||'',idj:r.idj||'KTP',idn:r.idn||'',metode:r.metode||'CASH',byr:+r.bayar||0,byrAuto:(+r.bayar||0)>=(+r.tot||0),ket:r.ket||'',akad:!!r.akad,kas:!!r.kid,utang:!!r.hid||sisaOf(r)>0,ttdP:r.ttdP||'',cr:r.cr,
  items:(r.items||[]).map(i=>({k:i.k||(r.mode==='scrap'?KS:KAT)[0],n:i.n,imei:i.imei||'',kond:i.kond||'',q:fq(qn(i.q)),sat:i.sat||'pcs',h:i.h}))};
 if(!bf.items.length)bf.items=[mkItem()];lewat=true;go('beli')}
function hapusB(id){const r=BL()[id];if(!r||!isOwner())return;
 if(!confirm(`Hapus nota pembelian ${r.no} (${r.nama})?\nCatatan pengeluaran Kas yang terkait ikut dihapus. Data yang dihapus tercatat di sheet NOTA DIHAPUS.`))return;
 if(r.kid&&S.data.keluar[r.kid]){delete S.data.keluar[r.kid];enqueue({t:'keluar',op:'del',id:r.kid})}
 const h=r.hid&&S.data.hutang[r.hid];if(h){if((h.bayar||[]).length)toast('Catatan hutang tidak dihapus karena sudah ada cicilan.');else{delete S.data.hutang[r.hid];enqueue({t:'hutang',op:'del',id:r.hid})}}
 delete BL()[id];enqueue({t:'beli',op:'del',id});V.beli.list();toast('Pembelian dihapus')}

/* ---------- tombol "Gambar" pada daftar nota penjualan (menu Jual), tanpa mengubah jual.js ---------- */
const pasangJual=()=>{if(S.tab!=='jual'||!S.sess)return;$$('#main .jrow [data-a=print]').forEach(b=>{if(b.dataset.bg)return;b.dataset.bg=1;b.insertAdjacentHTML('beforebegin',`<button class="sm" data-bgambar="${esc(b.dataset.id)}" type="button">🖼 Gambar</button>`)})};
new MutationObserver(pasangJual).observe($('#main'),{childList:true,subtree:true});
document.addEventListener('click',e=>{const b=e.target.closest('[data-bgambar]');if(b){e.preventDefault();bukaNota('jual',b.dataset.bgambar)}});

window.BELI={render:renderNota,specBeli,specJual,waText,akadParas};
})();
