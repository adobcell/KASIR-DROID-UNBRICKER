/* NOTA PEMBELIAN BARANG + AKAD JUAL BELI: toko membeli HP rusak/second, laptop, part, dll dari penjual.
   Dicatat sebagai pengeluaran (keluar kas) dengan rincian di kolom RINCIAN, sehingga otomatis masuk Kas dan Laporan (pengeluaran). */
(()=>{
const KAT=['HP RUSAK / MATI TOTAL','HP SECOND','LAPTOP / TABLET','PART / KOMPONEN','LAINNYA'];
const AKAD=`Pihak Pertama (Penjual) menjual dan menyerahkan barang di atas kepada Pihak Kedua (Toko) dengan harga yang telah disepakati bersama, dan menyatakan telah menerima pembayaran sebesar yang tertera.
Penjual menyatakan bahwa: (1) barang adalah milik sah Penjual, bukan hasil kejahatan, tidak dalam sengketa, gadai, jaminan, atau cicilan; (2) identitas dan data yang diberikan adalah benar; (3) akun pada perangkat (iCloud, Google/FRP, Mi Account, dan sejenisnya) sudah dilepas dan Penjual tidak akan menuntutnya kembali; (4) barang dijual apa adanya sesuai kondisi saat diperiksa bersama.
Setelah pembayaran diterima, Penjual melepaskan seluruh hak atas barang dan transaksi ini tidak dapat dibatalkan. Bila di kemudian hari terbukti barang bermasalah hukum, Penjual bertanggung jawab penuh dan bersedia mengembalikan uang pembelian.`;
const mkItem=md=>md==='limbah'?{k:'LIMBAH',n:'',s:'kg',q:'',h:'',j:''}:{k:KAT[0],n:'',im:'',kd:'',kl:'',q:1,h:'',j:''};
const akadDef=()=>{try{return localStorage.getItem('kp_akad')||AKAD}catch{return AKAD}};
const mkForm=keep=>({id:'',no:'',md:keep?.md||'unit',bayar:'',tgl:keep?.tgl||todayStr(),metode:keep?.metode||'CASH',pn:'',php:'',pid:'',pal:'',items:[mkItem(keep?.md)],akad:akadDef(),stok:false,cat:'',ps:'',pt:''});
let bf=null;const pads={};
const lt=i=>Math.round((+i.q||0)*(+i.h||0)),tot=f=>f.items.reduce((q,i)=>q+lt(i),0);
const bNo=(tgl,pre)=>{const base=(pre||'B')+tgl.replace(/-/g,''),used=new Set(Object.values(S.data.keluar).map(k=>(k.r&&k.r.no)||(noKet(k)||{}).no));let i=1,no;do{no=base+'-'+String(i).padStart(3,'0');i++}while(used.has(no));return no};
const ymd=t=>{const d=new Date(t+'T12:00');return isNaN(d)?t:d.toLocaleDateString('id-ID',{day:'numeric',month:'long',year:'numeric'})};
const nf=v=>Math.round(v).toLocaleString('id-ID'),qf=v=>(+v).toLocaleString('id-ID',{maximumFractionDigits:3});
function terbilang(n){n=Math.floor(Math.abs(n));const s=['','satu','dua','tiga','empat','lima','enam','tujuh','delapan','sembilan','sepuluh','sebelas'];
 const f=x=>x<12?s[x]:x<20?f(x-10)+' belas':x<100?f(Math.floor(x/10))+' puluh'+(x%10?' '+f(x%10):''):x<200?'seratus'+(x-100?' '+f(x-100):''):x<1000?f(Math.floor(x/100))+' ratus'+(x%100?' '+f(x%100):''):x<2000?'seribu'+(x-1000?' '+f(x-1000):''):x<1e6?f(Math.floor(x/1000))+' ribu'+(x%1000?' '+f(x%1000):''):x<1e9?f(Math.floor(x/1e6))+' juta'+(x%1e6?' '+f(x%1e6):''):f(Math.floor(x/1e9))+' miliar'+(x%1e9?' '+f(x%1e9):'');
 return n===0?'nol rupiah':f(n).trim()+' rupiah'}
const cap=t=>t.charAt(0).toUpperCase()+t.slice(1);

/* tanda tangan sederhana */
function padInit(host,key,init){host.innerHTML='<canvas width="300" height="120" style="width:100%;max-width:320px;height:120px;border:1px dashed var(--line,#999);border-radius:10px;background:#fff;touch-action:none"></canvas>';
 const cv=host.firstChild,g=cv.getContext('2d');let on=false;g.lineWidth=2.6;g.lineCap=g.lineJoin='round';g.strokeStyle='#000';
 const xy=e=>{const r=cv.getBoundingClientRect();return[(e.clientX-r.left)*300/r.width,(e.clientY-r.top)*120/r.height]};
 if(init){const i=new Image();i.onload=()=>g.drawImage(i,0,0,300,120);i.src=init}
 let ink=!!init;
 cv.onpointerdown=e=>{on=true;ink=true;cv.setPointerCapture(e.pointerId);const[x,y]=xy(e);g.beginPath();g.moveTo(x,y);g.lineTo(x+.1,y+.1);g.stroke();e.preventDefault()};
 cv.onpointermove=e=>{if(!on)return;const[x,y]=xy(e);g.lineTo(x,y);g.stroke();e.preventDefault()};
 cv.onpointerup=cv.onpointercancel=()=>{on=false};
 pads[key]={get:()=>ink?cv.toDataURL('image/png'):'',clear:()=>{g.clearRect(0,0,300,120);ink=false}}}

const CSS=`<style>.bi{border:1px solid var(--line);border-radius:12px;padding:.7rem;margin-bottom:.7rem;background:var(--card)}.bi .grid{margin-bottom:.5rem}.brow{border:1px solid var(--line);border-radius:10px;padding:.6rem .7rem;margin-bottom:.5rem;background:var(--bg)}</style>`;
const itemsHTML=()=>bf.md==='limbah'?bf.items.map((it,i)=>`<div class="bi" data-i="${i}"><div class="grid g2"><div><label>Nama item</label><input data-f="n" list="bLb" value="${esc(it.n)}" placeholder="mis. Mesin Redmi 5A (A++16) / Limbah baterai" autocomplete="off"></div><div><label>Jumlah</label><div class="row" style="gap:.4rem;flex-wrap:nowrap"><input data-f="q" type="number" min="0" step="any" inputmode="decimal" value="${esc(it.q)}"><select data-f="s" style="width:5.5rem">${['kg','pcs','unit','gram','lembar'].map(u=>`<option ${u===(it.s||'kg')?'selected':''}>${u}</option>`).join('')}</select></div></div></div><div><label>Harga per ${esc(it.s||'kg')}</label>${rpIn('data-f="h"',it.h)}</div><div class="row" style="margin-top:.4rem"><span class="mut">Subtotal <b class="bsub">${rp(lt(it))}</b></span><span class="sp"></span>${bf.items.length>1?'<button class="sm bad" data-a="rm" type="button">Hapus</button>':''}</div></div>`).join(''):bf.items.map((it,i)=>`<div class="bi" data-i="${i}"><div class="grid g2"><div><label>Jenis barang</label><select data-f="k">${KAT.map(k=>`<option ${k===it.k?'selected':''}>${k}</option>`).join('')}</select></div><div><label>Merk / tipe</label><input data-f="n" value="${esc(it.n)}" placeholder="mis. Samsung A12 / Asus X441"></div></div>
 <div class="grid g2"><div><label>IMEI / No seri</label><input data-f="im" value="${esc(it.im)}" inputmode="numeric" placeholder="ketik *#06# di HP"></div><div><label>Kondisi</label><input data-f="kd" value="${esc(it.kd)}" placeholder="mati total / bekas air / mulus"></div></div>
 <div><label>Kelengkapan</label><input data-f="kl" value="${esc(it.kl)}" placeholder="HP saja / dus + charger"></div>
 <div class="grid g3" style="margin-top:.5rem"><div><label>Jumlah</label><input data-f="q" type="number" min="0" step="any" inputmode="decimal" value="${esc(it.q)}"></div><div><label>Harga beli satuan</label>${rpIn('data-f="h"',it.h)}</div><div class="bj ${bf.stok?'':'hide'}"><label>Perkiraan harga jual</label>${rpIn('data-f="j"',it.j)}</div></div>
 <div class="row"><span class="mut">Subtotal <b class="bsub">${rp(lt(it))}</b></span><span class="sp"></span>${bf.items.length>1?'<button class="sm bad" data-a="rm" type="button">Hapus</button>':''}</div></div>`).join('');
const lbList=()=>{const m={};lst().forEach(k=>(k.r.it||[]).forEach(i=>{if(k.r.md==='limbah'&&i.n&&!m[i.n])m[i.n]=i}));return m};
const sumB=()=>{const t=tot(bf),by=+bf.bayar||0,ss=(bf.md==='limbah'&&by>0&&by<t)?t-by:0;const e=$('#bSs');if(e)e.textContent=ss?'Dibayar '+rp(by)+', sisa '+rp(ss)+' dicatat sebagai hutang':'';$('#bTot').textContent=rp(t);$('#bTer').textContent=t?cap(terbilang(t)):''};
function fillB(){const f=bf;const nn=$('#bPs')&&$('#bPs').closest('section').querySelector('h4 i');if(nn)nn.textContent=f.md==='limbah'?'4':'5';$$('#bMode button').forEach(x=>x.classList.toggle('on',x.dataset.md===f.md));$$('.mu').forEach(x=>x.classList.toggle('hide',f.md==='limbah'));$$('.ml').forEach(x=>x.classList.toggle('hide',f.md!=='limbah'));$('#bBayar').value=rpFmt(f.bayar);$('#bLbD').innerHTML=Object.keys(lbList()).map(x=>`<option value="${esc(x)}">`).join('');$('#bTgl').value=f.tgl;$('#bPn').value=f.pn;$('#bPhp').value=f.php;$('#bPid').value=f.pid;$('#bPal').value=f.pal;$('#bAkad').value=f.akad;$('#bCat').value=f.cat;
 $$('#bMet button').forEach(b=>b.classList.toggle('on',b.dataset.m===f.metode));$('#bStok').checked=!!f.stok;$('#bItems').innerHTML=itemsHTML();$('#bNo').textContent=f.no||bNo(f.tgl||todayStr(),f.md==='limbah'?'BL':'');{const e=$('#bEd');if(e){e.classList.toggle('hide',!f.id);e.querySelector('b').textContent=f.no||''}const sb=document.querySelector('[data-a=save]');if(sb)sb.textContent=f.id?'Simpan perubahan':'Simpan pembelian';const md=$('#bMode');if(md)md.classList.toggle('hide',!!f.id)}
 padInit($('#bPs'),'ps',f.ps);padInit($('#bPt'),'pt',f.pt||(window.TTD&&TTD.mine?TTD.mine():''));sumB()}
const bulan=()=>(bf?.tgl||todayStr()).slice(0,7);
const noKet=k=>{const m=/^BELI (LIMBAH )?([A-Z]{1,2}\d{8}-\d{3}) ?(.*)$/.exec(k.ket||'');return m?{no:m[2],lb:!!m[1]||/^BL/.test(m[2]),n:m[3]||''}:null};
const lst=()=>Object.values(S.data.keluar).map(k=>{if(k.r&&k.r.no)return k;const x=noKet(k);if(!x)return null;return{...k,lg:1,r:{no:x.no,md:x.lb?'limbah':'',pj:{n:x.n},it:[{k:'BARANG',n:'(rincian tidak tersimpan)',q:1,h:k.nom,s:'unit'}],ss:0}}}).filter(Boolean).sort((a,b)=>b.tgl.localeCompare(a.tgl)||(b.cr||0)-(a.cr||0));
window.RESYNCB=(auto)=>{if(!isOwner())return;let n=0;Object.values(S.data.keluar).forEach(k=>{if(k.r&&k.r.no){enqueue({t:'keluar',op:'put',id:k.id,v:k});n++}});if(!auto)toast(n?n+' nota pembelian dikirim ulang ke Sheet':'Tidak ada nota pembelian dengan rincian')};
let lap='';window.LAPB=v=>{lap=v||'';const e=$('#bList');if(e)e.innerHTML=listHTML()};
const lapData=ym=>{const l=lst().filter(k=>k.tgl.startsWith(ym)),g={};let nilai=0,bayar=0,sisa=0;
 l.forEach(k=>{nilai+=totL(k.r);bayar+=k.nom;sisa+=+k.r.ss||0;(k.r.it||[]).forEach(i=>{const lb=k.r.md==='limbah',key=lb?('Limbah '+i.n):(i.k||'Barang'),u=lb?(i.s||'kg'):'unit',o=g[key]||(g[key]={u,q:0,n:0});o.q+=+i.q||0;o.n+=lt(i)})});
 return{l,nilai,bayar,sisa,g}};
window.CSVB=()=>{const ym=lap||bulan(),{l}=lapData(ym),q=s=>'"'+String(s??'').replace(/"/g,'""')+'"',rows=[['No Nota','Tanggal','Jenis','Penjual','No HP','Barang','Jumlah','Nilai','Dibayar','Sisa Hutang','Metode']];
 l.slice().reverse().forEach(k=>rows.push([k.r.no,k.tgl,k.r.md==='limbah'?'Limbah':'Unit',k.r.pj.n||'',k.r.pj.hp||'',(k.r.it||[]).map(i=>i.n+' x'+qf(i.q)).join('; '),(k.r.it||[]).reduce((s,i)=>s+(+i.q||0),0),totL(k.r),k.nom,+k.r.ss||0,k.metode]));
 const blob=new Blob(['\ufeff'+rows.map(r=>r.map(q).join(';')).join('\r\n')],{type:'text/csv;charset=utf-8'}),a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='Pembelian '+ym+'.csv';document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},500)};
function lapHTML(ym){const d=lapData(ym),gk=Object.keys(d.g).sort((x,y)=>d.g[y].n-d.g[x].n);
 return`<div class="card" style="margin:0 0 .8rem;padding:.8rem"><div class="row" style="margin-bottom:.6rem"><h3 style="margin:0">Laporan pembelian</h3><span class="sp"></span><input type="month" id="bLap" value="${ym}" style="width:auto" onchange="LAPB(this.value)"><button class="sm" onclick="CSVB()" type="button">Ekspor CSV</button>${isOwner()?'<button class="sm" onclick="RESYNCB()" type="button" title="Kirim ulang rincian semua nota pembelian ke Google Sheet">Kirim ulang ke Sheet</button>':''}</div>
 <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:.5rem"><div><small class="mut">Jumlah nota</small><br><b>${d.l.length}</b></div><div><small class="mut">Total nilai</small><br><b>${rp(d.nilai)}</b></div><div><small class="mut">Sudah dibayar</small><br><b>${rp(d.bayar)}</b></div><div><small class="mut">Sisa hutang</small><br><b>${rp(d.sisa)}</b></div></div>
 ${gk.length?`<table style="width:100%;margin-top:.7rem;border-collapse:collapse;font-size:.85rem"><thead><tr style="text-align:left;color:var(--mut)"><th>Jenis barang</th><th style="text-align:right">Jumlah</th><th style="text-align:right">Nilai</th></tr></thead><tbody>${gk.map(x=>`<tr><td>${esc(x)}</td><td style="text-align:right">${qf(d.g[x].q)} ${esc(d.g[x].u)}</td><td style="text-align:right">${rp(d.g[x].n)}</td></tr>`).join('')}</tbody></table>`:''}</div>`}
function listHTML(){const ym=lap||bulan(),l=lst().filter(k=>k.tgl.startsWith(ym)),sum=l.reduce((q,k)=>q+k.nom,0);
 return lapHTML(ym)+`<h3>Pembelian ${esc(ym2name(ym))} <span class="badge">${l.length}</span></h3><p class="mut" style="margin:.2rem 0 .7rem">Total dibayarkan <b>${rp(sum)}</b></p>`+(l.length?l.map(k=>`<div class="brow"><div class="row"><b>${esc(k.r.no)}</b>${k.r.md==='limbah'?'<span class="badge">Limbah</span>':''}${k.lg?'<span class="badge">Data lama</span>':''}<span class="mut">• ${esc(k.metode)} • ${esc(fmtTgl(k.tgl))}</span><span class="sp"></span><b>${rp(k.nom)}</b></div>${+k.r.ss>0?`<div class="mut" style="font-size:.8rem">Total ${rp(totL(k.r))} • sisa ${rp(+k.r.ss)} (hutang)</div>`:''}
 <div style="margin:.2rem 0"><b>${esc(k.r.pj.n||'-')}</b><br><small>${(k.r.it||[]).map(i=>esc(i.n)+(+i.q>1?' ×'+qf(i.q):'')).join(' • ')}</small></div>
 ${k.lg?`<div class="row"><span class="mut" style="font-size:.8rem">Data lama: rincian barang tidak tersimpan.</span>${isOwner()?`<button class="sm bad" data-a="del" data-id="${k.id}">Hapus</button>`:''}</div></div>`:`<div class="row"><button class="sm" data-wa="1" data-a="img" data-id="${k.id}">Kirim gambar</button><button class="sm" data-wa="1" data-a="wa" data-id="${k.id}">Kirim teks WA</button><button class="sm" data-a="prn" data-id="${k.id}">Cetak</button>${isOwner()?`<button class="sm" data-a="edit" data-id="${k.id}">Edit</button><button class="sm bad" data-a="del" data-id="${k.id}">Hapus</button>`:''}</div></div>`}`).join(''):'<p class="mut">Belum ada pembelian di bulan ini.</p>')}

V.beli={render(){
 if(!bf)bf=mkForm();
 $('#main').innerHTML=CSS+`<div class="k2"><div class="kcol"><div class="card kf">
  <div class="kf-head"><div><div class="kf-t">Pembelian Barang</div><div class="mut" style="font-size:.85rem">Beli HP / laptop dari pelanggan (dengan akad), atau limbah kiloan</div></div><span class="sp"></span><button class="sm" type="button" onclick="document.getElementById('bList').scrollIntoView({behavior:'smooth'})">Daftar &amp; laporan ↓</button><div class="kf-no"><small>No. Nota</small><b id="bNo">—</b></div></div>
  <div id="bEd" class="hide" style="background:var(--soft,#eef);border-radius:10px;padding:.5rem .7rem;margin:.2rem 0 .6rem">Mengedit pembelian <b></b> <button class="sm" data-a="reset" type="button" style="margin-left:.5rem">Batal edit</button></div><div class="seg" id="bMode" style="margin:.2rem 0 .8rem"><button data-md="unit" type="button">HP / unit (dengan akad)</button><button data-md="limbah" type="button">Limbah / kiloan</button></div><datalist id="bLbD"></datalist>
  <section class="ks"><h4><i>1</i>Penjual / pembawa barang</h4><div class="grid g2"><div><label>Nama lengkap</label><input id="bPn" autocomplete="off"></div><div><label>No WA / HP</label><input id="bPhp" type="tel" inputmode="tel"></div><div class="mu"><label>No KTP / SIM (identitas)</label><input id="bPid" inputmode="numeric" placeholder="disarankan diisi"></div><div><label>Alamat / kota</label><input id="bPal"></div></div></section>
  <section class="ks"><h4><i>2</i>Barang yang dibeli</h4><div id="bItems"></div><button class="dash" data-a="add" type="button">＋ Tambah barang</button>
   <label class="mu" style="display:flex;gap:.5rem;align-items:center;margin-top:.7rem"><input type="checkbox" id="bStok" style="width:auto" ${isOwner()?'':'disabled'}> Masukkan ke stok (untuk dijual lagi)${isOwner()?'':' <small class="mut">(khusus pemilik)</small>'}</label></section>
  <section class="ks"><h4><i>3</i>Pembayaran</h4><div class="grid g3"><div><label>Tanggal</label><input type="date" id="bTgl"></div><div><label>Dibayar dengan</label><div class="seg" id="bMet"><button data-m="CASH" type="button">CASH</button><button data-m="TF" type="button">TF</button></div></div><div><label>Catatan</label><input id="bCat" placeholder="opsional"></div><div class="ml"><label>Dibayar sekarang (kosong = lunas)</label>${rpIn('id="bBayar"')}<small class="mut" id="bSs"></small></div></div></section>
  <section class="ks mu"><h4><i>4</i>Akad jual beli</h4><textarea id="bAkad" rows="9" style="width:100%;font-size:.85rem"></textarea><div class="row" style="margin-top:.4rem"><button class="sm" data-a="akadsimpan" type="button">Jadikan teks bawaan</button><button class="sm" data-a="akadreset" type="button">Kembalikan teks awal</button></div>
   <p class="mut" style="font-size:.78rem;margin:.4rem 0 0">Teks ini contoh umum, bukan nasihat hukum. Sesuaikan dengan kebutuhan toko Anda, bila perlu konsultasikan dulu.</p></section>
  <section class="ks"><h4><i>5</i>Tanda tangan</h4><div class="grid g2"><div><label>Penjual</label><div id="bPs"></div><button class="sm" data-a="clr" data-k="ps" type="button" style="margin-top:.3rem">Hapus</button></div><div><label>Petugas toko</label><div id="bPt"></div><button class="sm" data-a="clr" data-k="pt" type="button" style="margin-top:.3rem">Hapus</button></div></div></section>
 </div></div>
 <aside class="kside"><div class="card ksum"><div class="row"><h3 style="margin:0">Ringkasan</h3></div><div class="big"><small>Total dibayarkan ke penjual</small><b id="bTot">Rp 0</b></div><p class="mut" id="bTer" style="font-size:.85rem;margin:.3rem 0 .8rem"></p>
  <button class="pri wide" data-a="save" type="button">Simpan pembelian</button><div class="row" style="margin-top:.5rem"><button class="grow" data-wa="1" data-a="saveImg" type="button">Simpan & kirim gambar</button><button class="grow" data-wa="1" data-a="saveTxt" type="button">Simpan & kirim teks WA</button><button class="grow" data-a="savePrn" type="button">Simpan & cetak</button><button class="grow" data-a="reset" type="button">Kosongkan</button></div>
  <p class="mut" style="font-size:.78rem;margin:.6rem 0 0">Uang pembelian tercatat sebagai pengeluaran (masuk Kas Harian dan Laporan).</p></div><div class="card" id="bList"></div></aside></div>`;
 fillB();$('#bList').innerHTML=listHTML();try{if(isOwner()&&!LS.get('kp_beli_sync2')){LS.set('kp_beli_sync2',1);RESYNCB(true)}}catch{}
 const m=$('#main');
 m.oninput=e=>{const t=e.target,i=t.closest('.bi')?.dataset.i,f=t.dataset.f;
  if(i!=null&&f){const it=bf.items[i];const v=t.dataset.rp!==undefined?rpNum(t.value):t.value;it[f]=f==='q'?Math.max(0,+String(v).replace(',','.')||0):v;const el=t.closest('.bi').querySelector('.bsub');if(el)el.textContent=rp(lt(it));sumB();return}
  if(t.id==='bPn')bf.pn=t.value;else if(t.id==='bPhp')bf.php=t.value;else if(t.id==='bPid')bf.pid=t.value;else if(t.id==='bPal')bf.pal=t.value;else if(t.id==='bCat')bf.cat=t.value;else if(t.id==='bAkad')bf.akad=t.value;
  else if(t.id==='bBayar'){bf.bayar=rpNum(t.value);sumB()}
  else if(t.id==='bTgl'){bf.tgl=t.value;$('#bList').innerHTML=listHTML()}};
 m.onchange=e=>{const t=e.target,i=t.closest('.bi')?.dataset.i;
  if(i!=null&&t.dataset.f==='s'){bf.items[i].s=t.value;$('#bItems').innerHTML=itemsHTML();sumB();return}
  if(i!=null&&t.dataset.f==='n'&&bf.md==='limbah'){const old=lbList()[t.value.trim()],it=bf.items[i];if(old&&!(+it.h)){it.h=old.h;it.s=old.s||'kg';$('#bItems').innerHTML=itemsHTML();sumB();return}}
  if(i!=null&&t.dataset.f==='k')bf.items[i].k=t.value;else if(t.id==='bStok'){bf.stok=t.checked;$$('#bItems .bj').forEach(x=>x.classList.toggle('hide',!bf.stok))}};
 m.onclick=e=>{const b=e.target.closest('[data-a],[data-m],[data-md]');if(!b)return;
  if(b.dataset.md){if(b.dataset.md===bf.md)return;const kosong=bf.items.every(i=>!i.n&&!(+i.h));bf.md=b.dataset.md;if(kosong)bf.items=[mkItem(bf.md)];else bf.items=bf.items.map(i=>({...mkItem(bf.md),n:i.n,q:i.q,h:i.h}));fillB();return}
  if(b.dataset.m){bf.metode=b.dataset.m;$$('#bMet button').forEach(x=>x.classList.toggle('on',x===b));return}
  const a=b.dataset.a,id=b.dataset.id;
  if(a==='add'){bf.items.push(mkItem(bf.md));$('#bItems').innerHTML=itemsHTML();$$('#bItems .bi').pop()?.querySelector('[data-f=n]')?.focus()}
  else if(a==='rm'){bf.items.splice(+b.closest('.bi').dataset.i,1);$('#bItems').innerHTML=itemsHTML();sumB()}
  else if(a==='clr')pads[b.dataset.k].clear();
  else if(a==='akadsimpan'){try{localStorage.setItem('kp_akad',bf.akad)}catch{}toast('Teks akad disimpan sebagai bawaan di perangkat ini')}
  else if(a==='akadreset'){try{localStorage.removeItem('kp_akad')}catch{}bf.akad=AKAD;$('#bAkad').value=AKAD}
  else if(a==='save')simpan();else if(a==='saveImg')simpan('img');else if(a==='saveTxt')simpan('txt');else if(a==='savePrn')simpan('prn');
  else if(a==='reset'){bf=mkForm(bf);fillB();$('#bList').innerHTML=listHTML()}
  else if(a==='img')kirimWa(S.data.keluar[id]);else if(a==='prn')cetak(S.data.keluar[id]);else if(a==='wa')waB(S.data.keluar[id]);
  else if(a==='edit')editB(id);
  else if(a==='del'){const k=S.data.keluar[id];if(k&&lockedFor(k.tgl.slice(0,7)))return toast('Buku bulan itu sudah ditutup. Hubungi pemilik.');if(confirm('Hapus pembelian '+(k.r?k.r.no:(noKet(k)||{}).no)+'? Stok yang sudah ditambahkan tidak ikut dikurangi.')){delete S.data.keluar[id];enqueue({t:'keluar',op:'del',id});$('#bList').innerHTML=listHTML()}}}}};

function editB(id){const k=S.data.keluar[id];if(!k||!k.r)return;if(!isOwner())return toast('Hanya pemilik yang bisa mengubah pembelian');
 if(lockedFor(k.tgl.slice(0,7)))return toast('Buku bulan itu sudah ditutup.');const r=k.r,lb=r.md==='limbah';
 bf={id:k.id,no:r.no,cr:k.cr,md:lb?'limbah':'unit',bayar:lb&&+r.ss>0?r.by:'',tgl:k.tgl,metode:k.metode==='TF'?'TF':'CASH',pn:r.pj.n||'',php:r.pj.hp||'',pid:r.pj.id||'',pal:r.pj.al||'',
  items:(r.it||[]).map(i=>lb?{k:'LIMBAH',n:i.n,s:i.s||'kg',q:i.q,h:i.h,j:''}:{k:i.k,n:i.n,im:i.im||'',kd:i.kd||'',kl:i.kl||'',q:i.q,h:i.h,j:i.j||''}),
  akad:r.akad||akadDef(),stok:!!r.stok,stok0:!!r.stok,cat:r.cat||'',ps:r.ps||'',pt:r.pt||''};
 fillB();$('#bList').innerHTML=listHTML();window.scrollTo({top:0,behavior:'smooth'})}
function simpan(after){const f=bf;f.ps=pads.ps.get();f.pt=pads.pt.get();f.tgl=$('#bTgl').value;f.akad=$('#bAkad').value;if(f.md==='limbah')return simpanLimbah(after);
 if(!f.tgl)return toast('Tanggal wajib diisi');if(lockedFor(f.tgl.slice(0,7)))return toast('Buku bulan itu sudah ditutup. Hubungi pemilik.');
 if(!f.pn.trim())return toast('Nama penjual wajib diisi');
 const its=f.items.filter(i=>i.n.trim()||+i.h);if(!its.length)return toast('Isi minimal satu barang');
 for(const i of its){if(!i.n.trim())return toast('Merk / tipe barang belum diisi');if(!(+i.q>0))return toast('Jumlah '+i.n+' harus lebih dari 0');if(!(+i.h>0))return toast('Harga beli '+i.n+' belum diisi')}
 if(!f.pid.trim()&&!confirm('No KTP / identitas penjual belum diisi. Tetap simpan?'))return;
 if(!f.ps&&!confirm('Tanda tangan penjual belum ada. Tetap simpan?'))return;
 const nom=its.reduce((q,i)=>q+lt(i),0),no=f.id?f.no:bNo(f.tgl),id=f.id||uid('k');
 const r={no,pj:{n:f.pn.trim(),hp:f.php.trim(),id:f.pid.trim(),al:f.pal.trim()},it:its.map(i=>({k:i.k,n:i.n.trim(),im:String(i.im||'').trim(),kd:String(i.kd||'').trim(),kl:String(i.kl||'').trim(),q:+i.q,h:+i.h,j:+i.j||0})),akad:f.akad,ps:f.ps,pt:f.pt,nt:(S.sess&&S.sess.member&&S.sess.member.nama)||'',stok:f.stok&&isOwner()?1:0,cat:f.cat.trim()};
 const v={id,tgl:f.tgl,nom,ket:('BELI '+no+' '+f.pn.trim()).slice(0,120),metode:f.metode,cr:f.cr||Date.now(),upd:Date.now(),r};
 S.data.keluar[id]=v;enqueue({t:'keluar',op:'put',id,v});
 if(r.stok&&!f.stok0)r.it.forEach(i=>{const nm=i.k.startsWith('HP')?'HP SECOND':i.k.startsWith('LAPTOP')?'LAPTOP':i.k.startsWith('PART')?'PART':'LAINNYA',lbl=i.n+(i.im?' ('+i.im+')':''),sid=uid('s'),s={id:sid,k:nm,n:lbl,q:i.q,m:Math.round(i.h),j:Math.round(i.j||0),u:Math.round(i.j||0),upd:Date.now()};S.data.stok[sid]=s;enqueue({t:'stok',op:'put',id:sid,v:s})});
 toast(f.id?'Pembelian '+no+' diperbarui':'Pembelian '+no+' tersimpan');bf=mkForm(f);fillB();$('#bList').innerHTML=listHTML();
 if(after==='img')kirimWa(v);else if(after==='txt')waB(v);else if(after==='prn')cetak(v)}

function simpanLimbah(after){const f=bf;
 if(!f.tgl)return toast('Tanggal wajib diisi');if(lockedFor(f.tgl.slice(0,7)))return toast('Buku bulan itu sudah ditutup. Hubungi pemilik.');
 if(!f.pn.trim())return toast('Nama penjual wajib diisi');
 const its=f.items.filter(i=>i.n.trim()||+i.h||+i.q);if(!its.length)return toast('Isi minimal satu item');
 for(const i of its){if(!i.n.trim())return toast('Nama item belum diisi');if(!(+i.q>0))return toast('Jumlah '+i.n+' harus lebih dari 0');if(!(+i.h>0))return toast('Harga '+i.n+' belum diisi')}
 const total=its.reduce((q,i)=>q+lt(i),0),by=+f.bayar>0?Math.min(+f.bayar,total):total,sisa=total-by;
 if(sisa>0&&!f.pn.trim())return toast('Isi nama penjual bila ada sisa');
 const no=f.id?f.no:bNo(f.tgl,'BL'),id=f.id||uid('k');
 const r={md:'limbah',no,pj:{n:f.pn.trim(),hp:f.php.trim(),id:'',al:f.pal.trim()},it:its.map(i=>({k:'LIMBAH',n:i.n.trim(),s:i.s||'kg',q:+i.q,h:Math.round(+i.h)})),akad:'',ps:f.ps,pt:f.pt,nt:(S.sess&&S.sess.member&&S.sess.member.nama)||'',stok:0,cat:f.cat.trim(),by,ss:sisa};
 const v={id,tgl:f.tgl,nom:by,ket:('BELI LIMBAH '+no+' '+f.pn.trim()).slice(0,120),metode:f.metode,cr:f.cr||Date.now(),upd:Date.now(),r};
 S.data.keluar[id]=v;enqueue({t:'keluar',op:'put',id,v});
 const hOld=Object.values(S.data.hutang||{}).find(h=>h.ket==='Sisa beli '+no),paid=hOld?(hOld.bayar||[]).reduce((q,x)=>q+(+x.nom||0),0):0;
 if(hOld&&paid>0&&sisa!==+hOld.nom)toast('Hutang '+no+' sudah ada cicilan, ubah nominalnya lewat menu Utang');
 else if(hOld){if(sisa>0){hOld.nom=sisa;hOld.n=f.pn.trim();hOld.hp=f.php.trim();hOld.lunas=0;enqueue({t:'hutang',op:'put',id:hOld.id,v:hOld});toast('Pembelian '+no+' diperbarui, hutang jadi '+rp(sisa))}else{delete S.data.hutang[hOld.id];enqueue({t:'hutang',op:'del',id:hOld.id});toast('Pembelian '+no+' diperbarui, hutang dihapus (lunas)')}}
 else if(sisa>0){const hid=uid('h'),h={id:hid,tgl:f.tgl,j:'HUTANG',n:f.pn.trim(),hp:f.php.trim(),nom:sisa,tempo:'',ket:'Sisa beli '+no,lunas:0,bayar:[],cr:Date.now()};S.data.hutang[hid]=h;enqueue({t:'hutang',op:'put',id:hid,v:h});toast('Sisa '+rp(sisa)+' dicatat di menu Utang (hutang toko)')}
 else toast(f.id?'Pembelian '+no+' diperbarui':'Pembelian '+no+' tersimpan');
 bf=mkForm(f);fillB();$('#bList').innerHTML=listHTML();if(after==='img')kirimWa(v);else if(after==='txt')waB(v);else if(after==='prn')cetak(v)}

/* ---------- gambar akad ---------- */
const loadImg=u=>new Promise(r=>{if(!u)return r(null);const i=new Image();i.onload=()=>r(i);i.onerror=()=>r(null);i.src=u});
function wrapTxt(g,t,w){const out=[];String(t||'').split('\n').forEach(p=>{let cur='';p.split(' ').forEach(wd=>{const x=cur?cur+' '+wd:wd;if(g.measureText(x).width>w&&cur){out.push(cur);cur=wd}else cur=x});out.push(cur)});return out}
const totL=r=>r.it.reduce((q,i)=>q+Math.round(i.q*i.h),0);
/* nota limbah / kiloan: tata letak seperti nota barang biasa (NO, BANYAKNYA, NAMA ITEM, HARGA, JUMLAH) */
async function gambarLimbah(v){
 const c=cfg(),r=v.r,tot=totL(r),sisa=+r.ss||0,bayar=tot-sisa,W=1080,P=28,F='system-ui,Roboto,Arial,sans-serif',m=document.createElement('canvas').getContext('2d');
 const logo=await loadImg(c.logo),pt=await loadImg(r.pt),ps=await loadImg(r.ps);m.font='28px '+F;
 const rows=r.it.map(i=>({q:qf(i.q)+' '+(i.s||''),n:wrapTxt(m,i.n,380),h:nf(i.h),j:nf(Math.round(i.q*i.h))})),rowH=x=>x.n.length*34+6,alamat=wrapTxt(m,c.alamat||'',380);
 const headH=Math.max(190,70+alamat.length*34+(c.telp?40:0)+30);
 const H=headH+110+rows.reduce((q,x)=>q+rowH(x),0)+620+(r.cat?50:0);
 const cv=document.createElement('canvas');cv.width=W;cv.height=Math.ceil(H);const g=cv.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,W,H);g.fillStyle='#111';
 let x0=P,y=P;if(logo){const s=110/Math.max(logo.width,logo.height);g.drawImage(logo,P,y,logo.width*s,logo.height*s);x0=P+logo.width*s+22}
 g.font='bold 42px '+F;const tn=wrapTxt(g,c.toko||'',360).slice(0,2);tn.forEach((t,k)=>g.fillText(t,x0,y+42+k*46));let yy=y+42+(tn.length-1)*46+44;g.font='28px '+F;alamat.forEach(t=>{g.fillText(t,x0,yy);yy+=34});if(c.telp)g.fillText(c.telp,x0,yy+6);
 g.fillText('Tanggal:',600,y+30);g.textAlign='right';g.fillText(ymd(v.tgl),W-P,y+34);g.textAlign='left';
 let ry=y+92;g.fillText('Pembelian dari:',600,ry);ry+=40;g.font='bold 28px '+F;g.fillText(r.pj.n,600,ry);g.font='28px '+F;ry+=40;if(r.pj.al){g.fillText(r.pj.al,600,ry);ry+=40}if(r.pj.hp){g.fillText(r.pj.hp,600,ry);ry+=40}g.fillText('No: '+r.no,600,ry);
 let ty=Math.max(headH,ry+30)+10;const cNo=P,cQ=150,cN=270,cH=760,cJ=W-P;
 g.fillRect(P,ty,W-2*P,3);ty+=46;g.font='26px '+F;g.fillText('NO',cNo,ty);g.textAlign='center';g.fillText('BANYAKNYA',cQ+40,ty);g.textAlign='left';g.fillText('NAMA ITEM',cN+40,ty);g.textAlign='right';g.fillText('HARGA',cH+90,ty);g.fillText('JUMLAH',cJ,ty);g.textAlign='left';
 ty+=24;g.fillRect(P,ty,W-2*P,3);ty+=44;g.font='28px '+F;
 rows.forEach((x,k)=>{g.fillText(String(k+1),cNo,ty);g.textAlign='center';g.fillText(x.q,cQ+40,ty);g.textAlign='left';x.n.forEach((t,j)=>g.fillText(t,cN+40,ty+j*34));g.textAlign='right';g.fillText(x.h,cH+90,ty);g.fillText(x.j,cJ,ty);g.textAlign='left';const h=rowH(x);g.fillStyle='#ddd';g.fillRect(P,ty+h-24,W-2*P,2);g.fillStyle='#111';ty+=h});
 g.fillRect(P,ty-18,W-2*P,3);ty+=44;const lx=590,rx=W-P-10;
 g.font='bold 36px '+F;g.fillText('TOTAL',lx,ty+4);g.textAlign='right';g.fillText(nf(tot),rx,ty+4);g.textAlign='left';ty+=56;
 g.font='28px '+F;g.fillText('DIBAYAR'+(v.metode==='TF'?' (TF)':''),lx,ty);g.textAlign='right';g.fillText(nf(bayar),rx,ty);g.textAlign='left';ty+=46;g.fillText('SISA',lx,ty);g.textAlign='right';g.fillText(nf(sisa),rx,ty);g.textAlign='left';
 g.font='italic 24px '+F;wrapTxt(g,'Terbilang: '+cap(terbilang(tot)),520).forEach((t,k)=>g.fillText(t,P+10,ty-92+k*30));
 ty+=40;if(r.cat){g.font='24px '+F;g.fillText('Catatan: '+r.cat,P+10,ty);ty+=44}
 ty+=70;g.font='28px '+F;g.textAlign='center';g.fillText('Penjual',200,ty);g.fillText('Hormat Kami',W-200,ty);
 const sg=(im,cx)=>{if(im){const s=Math.min(190/im.width,90/im.height);g.drawImage(im,cx-im.width*s/2,ty+14,im.width*s,im.height*s)}};sg(ps,200);sg(pt,W-200);
 ty+=150;g.font='24px '+F;g.fillText('*** Terima Kasih ***',W/2,ty);const d=new Date(v.cr||Date.now()),p2=x=>String(x).padStart(2,'0');g.fillText(`${p2(d.getDate())}/${p2(d.getMonth()+1)}/${d.getFullYear()} ${p2(d.getHours())}:${p2(d.getMinutes())}:${p2(d.getSeconds())}`,W/2,ty+34);
 const fin=document.createElement('canvas');fin.width=W;fin.height=Math.ceil(ty+70);const fg=fin.getContext('2d');fg.fillStyle='#fff';fg.fillRect(0,0,W,fin.height);fg.drawImage(cv,0,0);return new Promise(res=>fin.toBlob(bb=>res(bb),'image/png'))}
async function gambarBlob(v){if(v.r.md==='limbah')return gambarLimbah(v);
 const c=cfg(),r=v.r,W=1080,P=34,F='system-ui,Roboto,Arial,sans-serif',m=document.createElement('canvas').getContext('2d');
 const logo=await loadImg(c.logo),ps=await loadImg(r.ps),pt=await loadImg(r.pt);
 m.font='26px '+F;const rows=r.it.map(i=>{const d=[i.k].concat(i.im?['IMEI/SN: '+i.im]:[],i.kd?['Kondisi: '+i.kd]:[],i.kl?['Kelengkapan: '+i.kl]:[]);return{n:wrapTxt(m,i.n,430),d:d.flatMap(x=>wrapTxt(m,x,430)),q:qf(i.q),h:nf(i.h),j:nf(Math.round(i.q*i.h))}});
 m.font='25px '+F;const ak=wrapTxt(m,r.akad,W-2*P);
 const rowH=x=>(x.n.length+x.d.length)*32+22;
 const H=300+260+rows.reduce((q,x)=>q+rowH(x),0)+330+ak.length*33+340+(r.cat?50:0);
 const cv=document.createElement('canvas');cv.width=W;cv.height=Math.ceil(H);const g=cv.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,W,H);g.fillStyle='#111';
 let y=P,x0=P;if(logo){const s=100/Math.max(logo.width,logo.height);g.drawImage(logo,P,y,logo.width*s,logo.height*s);x0=P+logo.width*s+20}
 g.font='bold 40px '+F;g.fillText(c.toko||'',x0,y+40);g.font='25px '+F;let yy=y+78;wrapTxt(g,c.alamat||'',W-x0-P-260).forEach(t=>{g.fillText(t,x0,yy);yy+=32});if(c.telp){g.fillText(c.telp,x0,yy)}
 g.textAlign='right';g.font='25px '+F;g.fillText('No: '+r.no,W-P,y+34);g.fillText('Tanggal: '+ymd(v.tgl),W-P,y+70);g.textAlign='left';
 y=Math.max(y+130,yy+20);g.fillRect(P,y,W-2*P,3);y+=60;g.textAlign='center';g.font='bold 38px '+F;g.fillText('NOTA PEMBELIAN BARANG',W/2,y);y+=42;g.font='26px '+F;g.fillText('AKAD JUAL BELI',W/2,y);g.textAlign='left';y+=50;
 g.font='bold 26px '+F;g.fillText('Pihak Pertama (Penjual)',P,y);g.fillText('Pihak Kedua (Pembeli)',590,y);y+=38;g.font='26px '+F;
 const L=[r.pj.n,r.pj.id?'ID: '+r.pj.id:'',r.pj.hp?'HP: '+r.pj.hp:'',r.pj.al].filter(Boolean).flatMap(t=>wrapTxt(g,t,520)),R=[c.toko||'',r.nt?'Petugas: '+r.nt:''].filter(Boolean).flatMap(t=>wrapTxt(g,t,430));
 const n0=Math.max(L.length,R.length);L.forEach((t,k)=>g.fillText(t,P,y+k*33));R.forEach((t,k)=>g.fillText(t,590,y+k*33));y+=n0*33+26;
 g.fillRect(P,y,W-2*P,3);y+=40;g.font='bold 24px '+F;g.fillText('NO',P,y);g.fillText('NAMA BARANG',P+60,y);g.textAlign='center';g.fillText('QTY',640,y);g.textAlign='right';g.fillText('HARGA',820,y);g.fillText('JUMLAH',W-P,y);g.textAlign='left';y+=18;g.fillRect(P,y,W-2*P,2);y+=40;
 rows.forEach((x,k)=>{g.font='26px '+F;g.fillText(String(k+1),P,y);g.font='bold 26px '+F;x.n.forEach((t,j)=>g.fillText(t,P+60,y+j*32));g.font='23px '+F;g.fillStyle='#444';x.d.forEach((t,j)=>g.fillText(t,P+60,y+(x.n.length+j)*32));g.fillStyle='#111';
  g.font='26px '+F;g.textAlign='center';g.fillText(x.q,640,y);g.textAlign='right';g.fillText(x.h,820,y);g.fillText(x.j,W-P,y);g.textAlign='left';const h=rowH(x);g.fillStyle='#ddd';g.fillRect(P,y+h-34,W-2*P,2);g.fillStyle='#111';y+=h});
 g.fillRect(P,y-20,W-2*P,3);y+=34;g.font='bold 34px '+F;g.fillText('TOTAL DIBAYAR',P,y+6);g.textAlign='right';g.fillText('Rp '+nf(v.nom),W-P,y+6);g.textAlign='left';y+=46;
 g.font='italic 25px '+F;wrapTxt(g,'Terbilang: '+cap(terbilang(v.nom)),W-2*P).forEach(t=>{g.fillText(t,P,y);y+=32});
 g.font='25px '+F;g.fillText('Dibayar dengan: '+(v.metode==='TF'?'Transfer':'Tunai'),P,y+6);y+=40;if(r.cat){g.fillText('Catatan: '+r.cat,P,y+6);y+=44}
 y+=16;g.font='25px '+F;ak.forEach(t=>{g.fillText(t,P,y);y+=33});y+=40;
 g.textAlign='center';g.font='26px '+F;g.fillText('Penjual',230,y);g.fillText('Petugas Toko',W-230,y);
 const sg=(im,cx)=>{if(im){const s=Math.min(240/im.width,110/im.height);g.drawImage(im,cx-im.width*s/2,y+14,im.width*s,im.height*s)}};sg(ps,230);sg(pt,W-230);
 y+=150;g.font='bold 26px '+F;g.fillText(r.pj.n,230,y);g.fillText(r.nt||c.toko||'',W-230,y);g.fillRect(70,y-34,320,2);g.fillRect(W-390,y-34,320,2);
 y+=60;g.font='22px '+F;g.fillStyle='#555';const d=new Date(v.cr||Date.now()),p2=x=>String(x).padStart(2,'0');g.fillText(`Dicatat ${p2(d.getDate())}/${p2(d.getMonth()+1)}/${d.getFullYear()} ${p2(d.getHours())}:${p2(d.getMinutes())}`,W/2,y);
 const fin=document.createElement('canvas');fin.width=W;fin.height=Math.ceil(y+40);const fg=fin.getContext('2d');fg.fillStyle='#fff';fg.fillRect(0,0,W,fin.height);fg.drawImage(cv,0,0);
 return new Promise(res=>fin.toBlob(b=>res(b),'image/png'))}
async function gambar(v){if(!v||!v.r)return;toast('Membuat gambar nota…');const blob=await gambarBlob(v),url=URL.createObjectURL(blob),file=new File([blob],'Pembelian '+v.r.no+'.png',{type:'image/png'}),can=!!(navigator.canShare&&navigator.canShare({files:[file]}));
 dialog(`<h3>Nota ${esc(v.r.no)}</h3><img src="${url}" alt="Nota pembelian" style="width:100%;border:1px solid var(--line);border-radius:10px;background:#fff"><div class="row" style="margin-top:.8rem;gap:.5rem;flex-wrap:wrap">${can?'<button class="pri" id="gSh">Kirim lewat WhatsApp / bagikan</button>':''}<a download="Pembelian ${esc(v.r.no)}.png" href="${url}"><button type="button" class="${can?'':'pri'}">Simpan gambar</button></a><button id="gTx" type="button">Kirim teks WA</button><span class="sp"></span><button onclick="dlg.close()">Tutup</button></div>${can?'':'<p class="mut" style="font-size:.8rem;margin:.6rem 0 0">Peramban ini belum bisa membagikan gambar langsung. Simpan gambar, lalu lampirkan di WhatsApp.</p>'}`,d=>{
  const sh=$('#gSh',d);if(sh)sh.onclick=async()=>{try{await navigator.share({files:[file],title:'Nota '+v.r.no})}catch(e){if(e&&e.name!=='AbortError')toast('Gagal membagikan, pakai Simpan gambar')}};$('#gTx',d).onclick=()=>waB(v)})}

/* ---------- pesan WA & cetak ---------- */
/* Kirim GAMBAR nota lewat menu bagikan HP (WhatsApp tidak bisa dilampiri gambar lewat link biasa). Teks dikirim terpisah lewat waB. */
async function kirimWa(v){if(window.WAOK&&!WAOK())return toast(WAPESAN);if(!v||!v.r)return;toast('Menyiapkan nota…');try{const blob=await gambarBlob(v),file=new File([blob],'Nota '+v.r.no+'.png',{type:'image/png'});
  if(navigator.canShare&&navigator.canShare({files:[file]})){try{await navigator.share({files:[file],title:'Nota '+v.r.no});return}catch(e){if(e&&e.name==='AbortError')return}}}catch(e){}
 gambar(v)}
function waLimbah(v){const c=cfg(),r=v.r,tot=totL(r),L=[`*${c.toko}*`,'🧾 *Nota Pembelian Limbah / Barang*','',`Halo ${r.pj.n} 👋`,'Terima kasih. Berikut rincian pembelian dari Anda:','',`No: ${r.no}`,`Tanggal: ${ymd(v.tgl)}`,''];
 r.it.forEach((i,k)=>L.push(`${k+1}. ${i.n}`,`    ${qf(i.q)} ${i.s||''} × ${rp(i.h)} = ${rp(Math.round(i.q*i.h))}`));
 L.push('',`💰 *Total: ${rp(tot)}*`,`✅ Dibayar: ${rp(tot-(+r.ss||0))}`);if(+r.ss>0)L.push(`⏳ *Sisa: ${rp(+r.ss)}*`);if(c.telp)L.push('',`Hubungi kami: ${c.telp}`);return L.join('\n')}
function waText(v){if(v.r.md==='limbah')return waLimbah(v);const c=cfg(),r=v.r,L=[`*${c.toko}*`,'🤝 *Nota Pembelian Barang*','',`Halo ${r.pj.n} 👋`,`Terima kasih sudah bertransaksi dengan ${c.toko}. Berikut rincian pembelian barang dari Anda:`,'',`🧾 No: ${r.no}`,`📅 Tanggal: ${ymd(v.tgl)}`,'','*Barang:*'];
 r.it.forEach((i,k)=>{L.push(`${k+1}. ${i.n} (${i.k})`);if(i.im)L.push(`    IMEI/SN: ${i.im}`);if(i.kd)L.push(`    Kondisi: ${i.kd}`);L.push(`    ${qf(i.q)} × ${rp(i.h)} = ${rp(Math.round(i.q*i.h))}`)});
 L.push('',`💰 *Total dibayar: ${rp(v.nom)}*`,`(${cap(terbilang(v.nom))})`,`💳 Dibayar dengan: ${v.metode==='TF'?'Transfer':'Tunai'}`,'','Dengan transaksi ini Penjual menyatakan barang adalah milik sah, tidak bermasalah hukum, akun sudah dilepas, dan melepaskan seluruh hak atas barang. Simpan pesan ini sebagai bukti.');
 if(c.telp)L.push('',`Hubungi kami: ${c.telp}`);return L.join('\n')}
function waB(v){if(window.WAOK&&!WAOK())return toast(WAPESAN);if(!v)return;const hp=normWa(v.r.pj.hp),t=encodeURIComponent(waText(v));window.open(hp?`https://api.whatsapp.com/send?phone=${hp}&text=${t}`:`https://wa.me/?text=${t}`,'_blank','noopener');if(!hp)toast('Pilih kontak penjual di WhatsApp')}
function cetakLimbah(v){const c=cfg(),r=v.r,tot=totL(r),sisa=+r.ss||0,tr=r.it.map((i,k)=>`<tr><td>${k+1}</td><td class="c">${qf(i.q)} ${esc(i.s||'')}</td><td>${esc(i.n)}</td><td class="r">${nf(i.h)}</td><td class="r">${nf(i.q*i.h)}</td></tr>`).join('');
 printHtml(`<html><head><meta charset="utf-8"><title>Pembelian ${esc(r.no)}</title><style>@page{margin:10mm}body{font:13px/1.5 system-ui,Arial,sans-serif;color:#000;max-width:190mm;margin:0 auto}h1{font-size:18px;margin:0}.c{text-align:center}.r{text-align:right}table{width:100%;border-collapse:collapse}th,td{border-bottom:1px solid #bbb;padding:4px 3px;vertical-align:top}th{text-align:left;border-top:2px solid #000;border-bottom:2px solid #000}.two td{border:0;width:50%}.tt td{border:0;text-align:center;height:90px;vertical-align:bottom}.tt img{max-height:70px;max-width:90%}</style></head><body>
 <table class="two"><tr><td>${c.logo?`<img src="${c.logo}" style="width:56px;height:56px;object-fit:contain;float:left;margin-right:8px">`:''}<h1>${esc(c.toko)}</h1>${esc(c.alamat||'')}${c.telp?'<br>'+esc(c.telp):''}</td><td>Tanggal: ${esc(ymd(v.tgl))}<br>Pembelian dari:<br><b>${esc(r.pj.n)}</b>${r.pj.al?'<br>'+esc(r.pj.al):''}${r.pj.hp?'<br>'+esc(r.pj.hp):''}<br>No: ${esc(r.no)}</td></tr></table>
 <table style="margin-top:10px"><tr><th>No</th><th class="c">Banyaknya</th><th>Nama item</th><th class="r">Harga</th><th class="r">Jumlah</th></tr>${tr}</table>
 <table class="two" style="margin-top:8px"><tr><td><i>Terbilang: ${esc(cap(terbilang(tot)))}</i>${r.cat?'<br>Catatan: '+esc(r.cat):''}</td><td><table><tr><td><b style="font-size:16px">TOTAL</b></td><td class="r"><b style="font-size:16px">${nf(tot)}</b></td></tr><tr><td>DIBAYAR${v.metode==='TF'?' (TF)':''}</td><td class="r">${nf(tot-sisa)}</td></tr><tr><td>SISA</td><td class="r">${nf(sisa)}</td></tr></table></td></tr></table>
 <table class="tt"><tr><td>Penjual<br>${r.ps?`<img src="${r.ps}">`:''}<br>${esc(r.pj.n)}</td><td>Hormat Kami<br>${r.pt?`<img src="${r.pt}">`:''}<br>${esc(r.nt||c.toko)}</td></tr></table><p class="c">*** Terima Kasih ***</p></body></html>`)}
function cetak(v){if(!v||!v.r)return;if(v.r.md==='limbah')return cetakLimbah(v);const c=cfg(),r=v.r,tr=r.it.map((i,k)=>`<tr><td>${k+1}</td><td><b>${esc(i.n)}</b><br><small>${esc(i.k)}${i.im?' • IMEI/SN: '+esc(i.im):''}${i.kd?' • '+esc(i.kd):''}${i.kl?' • '+esc(i.kl):''}</small></td><td class="c">${qf(i.q)}</td><td class="r">${nf(i.h)}</td><td class="r">${nf(i.q*i.h)}</td></tr>`).join('');
 printHtml(`<html><head><meta charset="utf-8"><title>Pembelian ${esc(r.no)}</title><style>@page{margin:10mm}body{font:12px/1.5 system-ui,Arial,sans-serif;color:#000;max-width:190mm;margin:0 auto}h1{font-size:18px;margin:0}h2{text-align:center;margin:10px 0 0;font-size:16px}.c{text-align:center}.r{text-align:right}table{width:100%;border-collapse:collapse}th,td{border-bottom:1px solid #999;padding:4px 3px;vertical-align:top}th{text-align:left;border-top:2px solid #000;border-bottom:2px solid #000}.two td{border:0;width:50%}.tt td{border:0;text-align:center;height:90px;vertical-align:bottom}.tt img{max-height:70px;max-width:90%}.ak{white-space:pre-wrap;margin:10px 0}</style></head><body>
 <table class="two"><tr><td>${c.logo?`<img src="${c.logo}" style="width:56px;height:56px;object-fit:contain;float:left;margin-right:8px">`:''}<h1>${esc(c.toko)}</h1>${esc(c.alamat||'')}${c.telp?'<br>'+esc(c.telp):''}</td><td class="r">No: <b>${esc(r.no)}</b><br>Tanggal: ${esc(ymd(v.tgl))}</td></tr></table>
 <h2>NOTA PEMBELIAN BARANG</h2><div class="c">AKAD JUAL BELI</div>
 <table class="two" style="margin:10px 0"><tr><td><b>Pihak Pertama (Penjual)</b><br>${esc(r.pj.n)}<br>${r.pj.id?'ID: '+esc(r.pj.id)+'<br>':''}${r.pj.hp?'HP: '+esc(r.pj.hp)+'<br>':''}${esc(r.pj.al||'')}</td><td><b>Pihak Kedua (Pembeli)</b><br>${esc(c.toko)}${r.nt?'<br>Petugas: '+esc(r.nt):''}</td></tr></table>
 <table><tr><th>No</th><th>Nama barang</th><th class="c">Qty</th><th class="r">Harga</th><th class="r">Jumlah</th></tr>${tr}</table>
 <p style="font-size:15px;margin:8px 0 0"><b>TOTAL DIBAYAR: Rp ${nf(v.nom)}</b> (${v.metode==='TF'?'Transfer':'Tunai'})<br><i style="font-size:12px">Terbilang: ${esc(cap(terbilang(v.nom)))}</i>${r.cat?'<br>Catatan: '+esc(r.cat):''}</p>
 <div class="ak">${esc(r.akad)}</div>
 <table class="tt"><tr><td>Penjual<br>${r.ps?`<img src="${r.ps}">`:''}<br>${esc(r.pj.n)}</td><td>Petugas Toko<br>${r.pt?`<img src="${r.pt}">`:''}<br>${esc(r.nt||c.toko)}</td></tr></table></body></html>`)}
window.BELI={gambar,cetak,terbilang};
})();
