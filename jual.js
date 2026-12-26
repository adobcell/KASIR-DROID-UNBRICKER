/* NOTA PENJUALAN: aksesoris, part, IC, HP second, dll. Disimpan sebagai nota biasa (status Diambil) dengan penanda jual:1,
   jadi otomatis masuk Laporan, Kas, Pajak, dan memotong stok. Tidak muncul di antrean Unit. */
(()=>{
const KAT=['AKSESORIS','PART','IC','HP SECOND','LAINNYA'];
const KATMAP={LCD:'PART',BATRE:'PART',SPAREPART:'PART',ACC:'AKSESORIS',AKSESORIS:'AKSESORIS',IC:'IC','HP SECOND':'HP SECOND'};
let jf=null,pending=null;
const mkItem=k=>({k:k||KAT[0],n:'',q:1,h:'',m:'',c:'',stokId:''});
const mkForm=keep=>({id:'',no:'',c:'',tgl:keep?.tgl||todayStr(),nama:'',hp:'',metode:keep?.metode||'CASH',disc:0,byr:'',bayar:'',war:0,items:[mkItem()],cr:0,pick:''});
const lineTot=i=>Math.round((+i.q||0)*(+i.h||0)),lineMod=i=>Math.round((+i.q||0)*(+i.m||0));
const subOf=f=>f.items.reduce((q,i)=>q+lineTot(i),0),totOf=f=>Math.max(0,subOf(f)-(+f.disc||0));
const jNo=tgl=>{const base='J'+tgl.replace(/-/g,''),used=new Set(Object.values(S.data.notas).map(n=>n.no));let i=Object.values(S.data.notas).filter(n=>n.tgl===tgl&&isJual(n)).length+1,no;do{no=base+'-'+String(i).padStart(3,'0');i++}while(used.has(no));return no};
const itemsOf=n=>(n.items||[]).filter(i=>!i.sys);
const discOf=n=>(n.items||[]).filter(i=>i.sys==='disc').reduce((q,i)=>q-(+i.biaya||0),0);
const totalOf=n=>(n.items||[]).reduce((q,i)=>q+(+i.biaya||0),0);
const unitP=i=>+i.hs||((+i.qty||1)>0?Math.round((+i.biaya||0)/(+i.qty||1)):+i.biaya||0);

/* ---------- tampilan ---------- */
const CSS=`<style>.ji{border:1px solid var(--line);border-radius:12px;padding:.7rem;margin-bottom:.7rem;background:var(--card)}.ji label{font-size:.78rem}.ji .grid{margin-bottom:.5rem}.jk{display:flex;flex-wrap:wrap;gap:.4rem;margin:.2rem 0 .6rem}.jrow{border:1px solid var(--line);border-radius:10px;padding:.6rem .7rem;margin-bottom:.5rem}.jrow small{color:var(--mut)}</style>`;
const itemsHTML=()=>jf.items.map((it,i)=>`<div class="ji" data-i="${i}"><div class="grid g2"><div><label>Kategori</label><select data-f="k">${KAT.map(k=>`<option ${k===it.k?'selected':''}>${k}</option>`).join('')}</select></div><div><label>Nama barang</label><input data-f="n" list="jNm" autocomplete="off" value="${esc(it.n)}" placeholder="mis. Case Samsung A14"></div></div>
 <div class="grid g3"><div><label>Jumlah</label><input data-f="q" type="number" min="0" step="any" inputmode="decimal" value="${esc(it.q)}"></div><div><label>Harga satuan</label>${rpIn('data-f="h"',it.h)}</div><div><label>Modal satuan</label>${rpIn('data-f="m"',it.m)}</div></div>
 <div><label>${it.k==='HP SECOND'?'IMEI / kondisi / kelengkapan':'Catatan (opsional)'}</label><input data-f="c" value="${esc(it.c)}" placeholder="${it.k==='HP SECOND'?'mis. IMEI 3567…, mulus, fullset dus + charger':'warna, tipe, dll'}"></div>
 <div class="row" style="margin-top:.5rem"><span class="mut">Subtotal <b class="jsub">${rp(lineTot(it))}</b>${it.stokId?` • <small>dari stok</small>`:''}</span><span class="sp"></span>${jf.items.length>1?'<button class="sm bad" data-a="rm" type="button">Hapus</button>':''}</div></div>`).join('');
const dlHTML=()=>{const nm=new Set();Object.values(S.data.stok||{}).forEach(s=>nm.add(s.n));Object.values(S.data.notas).forEach(n=>isJual(n)&&itemsOf(n).forEach(i=>i.svc&&nm.add(i.svc)));
 return`<datalist id="jNm">${[...nm].slice(-400).map(x=>`<option value="${esc(x)}">`).join('')}</datalist>`};
function sumJ(){const f=jf,sub=subOf(f),dc=+f.disc||0,tot=totOf(f),sisa=(+f.bayar>0&&+f.bayar<tot)?tot-(+f.bayar):0,mod=f.items.reduce((q,i)=>q+lineMod(i),0),byr=+f.byr||0,kem=f.metode==='CASH'&&byr?byr-tot:0;
 $('#jTot').textContent=rp(tot);$('#jCnt').textContent=f.items.filter(i=>i.n.trim()||+i.h).length+' barang';
 $('#jSum').innerHTML=`<div><dt>Subtotal</dt><dd>${rp(sub)}</dd></div>${sisa?`<div><dt>Dibayar</dt><dd>${rp(+f.bayar)}</dd></div><div class="ln"><dt>Sisa (piutang)</dt><dd>${rp(sisa)}</dd></div>`:''}${dc?`<div><dt>Diskon</dt><dd>− ${rp(dc)}</dd></div>`:''}${isOwner()?`<div><dt>Modal</dt><dd>${rp(mod)}</dd></div><div class="ln"><dt>Laba</dt><dd>${rp(tot-mod)}</dd></div>`:''}${f.metode==='CASH'&&byr?`<div><dt>Uang diterima</dt><dd>${rp(byr)}</dd></div><div class="ln"><dt>${kem>=0?'Kembalian':'Kurang'}</dt><dd style="${kem<0?'color:var(--bad)':''}">${rp(Math.abs(kem))}</dd></div>`:''}`}
function fillJ(){const f=jf;$('#jTgl').value=f.tgl;$('#jNama').value=f.nama;$('#jHp').value=f.hp;$('#jWar').value=f.war||0;$('#jDisc').value=rpFmt(f.disc);$('#jByr').value=rpFmt(f.byr);$('#jBayar').value=rpFmt(f.bayar);
 $$('#jMet button').forEach(b=>b.classList.toggle('on',b.dataset.m===f.metode));$('#jByrW').classList.toggle('hide',f.metode!=='CASH');
 $('#jItems').innerHTML=itemsHTML();$('#jTitle').textContent=f.id?'Edit Nota Penjualan':'Penjualan Baru';$('#jCancel').classList.toggle('hide',!f.id);$('#jSv').textContent=f.id?'Simpan perubahan':'Simpan penjualan';
 $('#jNo').textContent=f.no||'—';sumJ()}
function listHTML(){const day=jf?.tgl||todayStr(),l=Object.values(S.data.notas).filter(n=>isJual(n)&&n.tgl===day).sort((a,b)=>(b.cr||0)-(a.cr||0));
 const own=isOwner();
 return`<h3>Penjualan ${esc(fmtTgl(day))} <span class="badge">${l.length}</span></h3>`+(l.length?l.map(n=>`<div class="jrow"><div class="row"><b>${esc(n.no)}</b><span class="mut">• ${esc(n.metode)}</span><span class="sp"></span><b>${rp(totalOf(n))}</b></div>
  <div style="margin:.2rem 0"><b>${esc(n.nama||'Pembeli umum')}</b><br><small>${itemsOf(n).map(i=>`${esc(i.svc)}${(+i.qty||1)>1?' ×'+(+i.qty):''}`).join(' • ')}</small></div>
  <div class="row"><button class="sm" data-wa="1" data-a="img" data-id="${n.id}">Kirim gambar</button><button class="sm" data-wa="1" data-a="wa" data-id="${n.id}">Kirim teks WA</button><button class="sm" data-a="print" data-id="${n.id}">Cetak</button>${own?`<button class="sm" data-a="edit" data-id="${n.id}">Edit</button><button class="sm bad" data-a="del" data-id="${n.id}">Hapus</button>`:''}</div></div>`).join(''):'<p class="mut">Belum ada penjualan pada tanggal ini.</p>')}
function monthHTML(){const ym=(jf?.tgl||todayStr()).slice(0,7),l=Object.values(S.data.notas).filter(n=>isJual(n)&&n.st==='Diambil'&&rdN(n).startsWith(ym));
 const om=l.reduce((q,n)=>q+totalOf(n),0),md=l.reduce((q,n)=>q+(n.items||[]).reduce((z,i)=>z+(+i.merah||0),0),0);
 return`<h3>Ringkasan ${esc(ym2name(ym))}</h3><div class="usum"><div class="utile"><b>${l.length}</b><span>Transaksi</span></div><div class="utile"><b>${rp(om)}</b><span>Omzet penjualan</span></div>${isOwner()?`<div class="utile"><b>${rp(om-md)}</b><span>Laba kotor</span></div>`:''}</div>`}

V.jual={render(){
 if(!jf)jf=mkForm();
 $('#main').innerHTML=CSS+dlHTML()+`<div class="k2"><div class="kcol"><div class="card kf">
  <div class="kf-head"><div><div class="kf-t" id="jTitle">Penjualan Baru</div><div class="mut" style="font-size:.85rem">Aksesoris, part, IC, HP second, dan barang lain</div></div><span class="sp"></span><button class="sm hide" id="jCancel" data-a="cancel" type="button">Batal edit</button><div class="kf-no"><small>No. Struk</small><b id="jNo">—</b></div></div>
  <section class="ks"><h4><i>1</i>Barang yang dijual<span class="sp"></span><button class="sm" data-a="stok" type="button">📦 Dari stok</button></h4><div id="jItems"></div><button class="dash" data-a="add" type="button">＋ Tambah barang</button></section>
  <section class="ks"><h4><i>2</i>Pembeli (opsional)</h4><div class="grid g3"><div><label>Tanggal</label><input type="date" id="jTgl"></div><div><label>Nama pembeli</label><input id="jNama" list="dlCust" autocomplete="off" placeholder="boleh kosong"></div><div><label>No WA pembeli</label><input id="jHp" type="tel" inputmode="tel" placeholder="08… untuk kirim struk"></div></div></section>
  <section class="ks"><h4><i>3</i>Pembayaran</h4><div class="grid g3"><div><label>Metode bayar</label><div class="seg" id="jMet"><button data-m="CASH" type="button">CASH</button><button data-m="TF" type="button">TF</button></div></div><div><label>Diskon (potongan harga)</label>${rpIn('id="jDisc"')}</div><div id="jByrW"><label>Uang diterima (untuk kembalian)</label>${rpIn('id="jByr"')}</div><div><label>Dibayar sekarang (kosong = lunas)</label>${rpIn('id="jBayar"')}<small class="mut">Bila kurang dari total, sisanya otomatis jadi Piutang.</small></div></div>
   <div class="grid g3" style="margin-top:.6rem"><div><label>Garansi (hari)</label><input id="jWar" type="number" min="0" inputmode="numeric"></div></div><p class="mut" style="font-size:.8rem;margin:.3rem 0 0">Isi garansi bila ada (mis. 7 hari untuk HP second). Kosongkan / 0 bila tanpa garansi.</p></section>
 </div></div>
 <aside class="kside"><div class="card ksum"><div class="row"><h3 style="margin:0">Ringkasan</h3><span class="sp"></span><span class="mut" id="jCnt" style="font-size:.85rem"></span></div>
  <div class="big"><small>Total bayar</small><b id="jTot">Rp 0</b></div><dl id="jSum"></dl>
  <button class="pri wide" data-a="save" id="jSv" type="button">Simpan penjualan</button><div class="row" style="margin-top:.5rem"><button class="grow" data-a="savePrint" type="button">Simpan & cetak</button><button class="grow" data-wa="1" data-a="saveImg" type="button">Simpan & kirim gambar</button><button class="grow" data-wa="1" data-a="saveWa" type="button">Simpan & kirim teks WA</button><button class="grow" data-a="reset" type="button">Kosongkan</button></div></div>
  <div class="card" id="jMon"></div><div class="card" id="jList"></div></aside></div>`;
 fillJ();V.jual.list();
 const m=$('#main');
 m.oninput=e=>{const t=e.target,i=t.closest('.ji')?.dataset.i,f=t.dataset.f;
  if(i!=null&&f){const it=jf.items[i];let v=t.dataset.rp!==undefined?rpNum(t.value):t.value;it[f]=f==='q'?Math.max(0,+String(v).replace(',','.')||0):v;
   if(f==='n'){const s=Object.values(S.data.stok).find(x=>x.n===v);if(s&&!it.stokId)fromStok(it,s)}
   const el=t.closest('.ji').querySelector('.jsub');if(el)el.textContent=rp(lineTot(it));sumJ();return}
  if(t.id==='jDisc'){jf.disc=rpNum(t.value);sumJ()}else if(t.id==='jByr'){jf.byr=rpNum(t.value);sumJ()}else if(t.id==='jBayar'){jf.bayar=rpNum(t.value);sumJ()}
  else if(t.id==='jTgl'){jf.tgl=t.value;V.jual.list()}};
 m.onchange=e=>{const t=e.target,i=t.closest('.ji')?.dataset.i;if(i!=null&&t.dataset.f==='k'){jf.items[i].k=t.value;if(t.value==='HP SECOND'&&!(+jf.war))jf.war=7;fillJ()}
  else if(t.id==='jNama'){const h=custMap()[t.value.trim()],x=$('#jHp');if(h&&x&&!x.value)x.value=h}};
 m.onclick=e=>{const b=e.target.closest('[data-a],[data-m]');if(!b)return;
  if(b.dataset.m){jf.metode=b.dataset.m;fillJ();return}
  const a=b.dataset.a,id=b.dataset.id;
  if(a==='add'){jf.items.push(mkItem(jf.items[jf.items.length-1]?.k));$('#jItems').innerHTML=itemsHTML();sumJ();$$('#jItems .ji').pop()?.querySelector('[data-f=n]')?.focus()}
  else if(a==='rm'){jf.items.splice(+b.closest('.ji').dataset.i,1);$('#jItems').innerHTML=itemsHTML();sumJ()}
  else if(a==='stok')pickStokJ();else if(a==='save')save(false,false);else if(a==='savePrint')save(true,false);else if(a==='saveWa')save(false,true);else if(a==='saveImg')save(false,false,true);
  else if(a==='reset'||a==='cancel'){jf=mkForm(jf);fillJ();V.jual.list()}
  else if(a==='wa')waJ(S.data.notas[id]);else if(a==='img')kirimWaJ(S.data.notas[id]);else if(a==='print')printNota(S.data.notas[id]);else if(a==='edit')editJ(id);else if(a==='del')delNota(id)}},
 list(){const l=$('#jList');if(l)l.innerHTML=listHTML();const m=$('#jMon');if(m)m.innerHTML=monthHTML();const d=$('#jNm');if(d)d.outerHTML=dlHTML().replace(/\n/g,'')}};

function fromStok(it,s){it.k=KATMAP[String(s.k||'').toUpperCase()]||'AKSESORIS';it.n=s.n;it.h=s.j||'';it.m=s.m||'';it.stokId=s.id;if(!(+it.q))it.q=1}
function pickStokJ(){
 const render=(k,q)=>{const l=Object.values(S.data.stok).filter(s=>(!k||s.k===k)&&(!q||s.n.toLowerCase().includes(q.toLowerCase()))).sort((a,b)=>a.n.localeCompare(b.n)).slice(0,60);
  return l.length?l.map(s=>`<tr data-id="${s.id}" style="cursor:pointer"><td>${esc(s.n)}<br><small class="mut">${esc(s.k)} • stok ${s.q}</small></td><td class="n">${rp(s.j)}<br><small class="mut">umum ${rp(s.u)}</small></td></tr>`).join(''):'<tr><td class="mut">Tidak ada barang. Isi data di menu Stok.</td></tr>'};
 dialog(`<h3>Ambil dari stok</h3><div class="row" style="margin-bottom:.6rem"><select id="pkK" style="width:auto"><option value="">Semua</option>${katList().map(k=>`<option>${esc(k)}</option>`).join('')}</select><input id="pkQ" placeholder="Cari…" style="flex:1"></div>
  <table class="tl"><tbody id="pkL">${render('','')}</tbody></table><div class="row" style="margin-top:.7rem"><span class="sp"></span><button onclick="dlg.close()">Tutup</button></div>`,d=>{
  const re=()=>$('#pkL',d).innerHTML=render($('#pkK',d).value,$('#pkQ',d).value);$('#pkK',d).onchange=re;$('#pkQ',d).oninput=re;
  $('#pkL',d).onclick=e=>{const tr=e.target.closest('tr[data-id]');if(!tr)return;const s=S.data.stok[tr.dataset.id],cur=jf.items.length===1&&!jf.items[0].n&&!jf.items[0].h?jf.items[0]:null,x=cur||mkItem();
   fromStok(x,s);if(!cur)jf.items.push(x);$('#jItems').innerHTML=itemsHTML();sumJ();d.close();toast(s.n+' ditambahkan')}});
}

/* ---------- simpan ---------- */
function save(print,wa,img){
 const f=jf;f.tgl=$('#jTgl').value;f.nama=$('#jNama').value.trim();f.hp=$('#jHp').value.trim();f.war=+$('#jWar').value||0;f.disc=rpNum($('#jDisc').value);f.byr=rpNum($('#jByr').value);f.bayar=rpNum($('#jBayar').value);
 if(!f.tgl)return toast('Tanggal wajib diisi');
 if(lockedFor(f.tgl.slice(0,7)))return toast('Buku bulan itu sudah ditutup. Hubungi pemilik.');
 const its=f.items.filter(i=>i.n.trim()||+i.h);if(!its.length)return toast('Isi minimal satu barang');
 for(const i of its){if(!i.n.trim())return toast('Nama barang belum diisi');if(!(+i.q>0))return toast('Jumlah barang '+i.n+' harus lebih dari 0');if(!(+i.h>0))return toast('Harga barang '+i.n+' belum diisi')}
 if(f.disc>subOf({items:its}))return toast('Diskon melebihi total belanja');
 const kurang=its.filter(i=>i.stokId&&S.data.stok[i.stokId]&&+i.q>(+S.data.stok[i.stokId].q||0));
 if(kurang.length&&!confirm('Stok '+kurang.map(i=>i.n).join(', ')+' kurang dari jumlah yang dijual. Tetap simpan?'))return;
 const items=its.map(i=>({tipe:i.k,svc:i.n.trim(),biaya:lineTot(i),merah:lineMod(i),putih:0,tek:'',pct:0,stokId:i.stokId||'',qty:+i.q,jual:1,hs:+i.h,klk:String(i.c||'').trim().slice(0,120)}));
 if(f.disc>0)items.push({tipe:'',svc:'DISKON',biaya:-Math.round(f.disc),merah:0,putih:0,tek:'',pct:0,stokId:'',qty:0,jual:1,sys:'disc'});
 if(f.metode==='CASH'&&f.byr)items[0].byr=f.byr;
 const totB=its.reduce((q,i)=>q+lineTot(i),0)-Math.round(f.disc||0),sisa=(+f.bayar>0&&+f.bayar<totB)?totB-Math.round(+f.bayar):0;
 if(sisa>0){if(!f.nama)return toast('Isi nama pembeli bila ada sisa (piutang)');items[0].sisa=sisa}
 const old=f.id?S.data.notas[f.id]:null,id=f.id||uid('n');
 const n={id,tgl:f.tgl,no:f.no||jNo(f.tgl),c:f.c||old?.c||genCode(),nama:f.nama,hp:f.hp,metode:f.metode,ket:'',items,st:'Diambil',war:f.war,rw:0,done:old?.done||f.tgl,pick:old?.pick||f.tgl,cr:old?.cr||Date.now(),upd:Date.now()};
 if(!old&&Object.values(S.data.notas).some(x=>x.no===n.no))n.no=jNo(f.tgl);
 adjStok(old?.items,items);S.data.notas[id]=n;enqueue({t:'nota',op:'put',id,v:n});syncPiutang(n,sisa);
 toast('Penjualan '+n.no+' tersimpan');jf=mkForm(f);fillJ();V.jual.list();if(print)printNota(n);if(wa)waJ(n);if(img)kirimWaJ(n)}
function syncPiutang(n,sisa){const key='Sisa nota '+n.no,all=Object.values(S.data.hutang||{}),h=all.find(x=>x.j==='PIUTANG'&&x.ket===key);
 if(sisa>0){if(h){if(!(h.bayar||[]).length){h.nom=sisa;h.n=n.nama;h.hp=n.hp||'';h.upd=Date.now();enqueue({t:'hutang',op:'put',id:h.id,v:h})}}
  else{const id=uid('h'),v={id,tgl:n.tgl,j:'PIUTANG',n:n.nama,hp:n.hp||'',nom:sisa,tempo:'',ket:key,lunas:0,bayar:[],cr:Date.now()};S.data.hutang[id]=v;enqueue({t:'hutang',op:'put',id,v});toast('Sisa '+rp(sisa)+' dicatat di menu Utang (piutang)')}}
 else if(h&&!(h.bayar||[]).length){delete S.data.hutang[h.id];enqueue({t:'hutang',op:'del',id:h.id})}}
function editJ(id){const n=S.data.notas[id];if(!n)return;const a=(n.items||[])[0]||{};
 jf={id:n.id,no:n.no,c:n.c||'',tgl:n.tgl,nama:n.nama||'',hp:n.hp||'',metode:n.metode||'CASH',disc:discOf(n),byr:a.byr||'',bayar:(+a.sisa>0)?totalOf(n)-(+a.sisa):'',war:n.war||0,cr:n.cr,pick:n.pick||'',
  items:itemsOf(n).map(i=>({k:KAT.includes(i.tipe)?i.tipe:'LAINNYA',n:i.svc,q:+i.qty||1,h:unitP(i),m:(+i.qty||1)>0?Math.round((+i.merah||0)/(+i.qty||1)):+i.merah||0,c:i.klk||'',stokId:i.stokId||''}))};
 if(!jf.items.length)jf.items=[mkItem()];go('jual')}
const e0=editNota;editNota=id=>{const n=S.data.notas[id];if(n&&isJual(n))return editJ(id);return e0(id)};

/* ---------- pesan WA ke pembeli ---------- */
const ymd=t=>{const d=new Date(t+'T12:00');return isNaN(d)?t:d.toLocaleDateString('id-ID',{day:'numeric',month:'long',year:'numeric'})};
function waText(n){const c=cfg(),L=[],it=itemsOf(n),tot=totalOf(n),dc=discOf(n),a=it[0]||{},byr=+((n.items||[])[0]||{}).byr||0;
 L.push(`*${c.toko}*`,'🛍️ *Struk Pembelian*','',`Halo Kak ${n.nama||''} 👋`.replace('Kak  ','Kak '),`Terima kasih sudah berbelanja di ${c.toko} 🙏`,'Berikut rincian pembelian Kakak:','',`🧾 No: ${n.no}`,`📅 Tanggal: ${ymd(n.tgl)}`,'','*Barang:*');
 it.forEach((i,k)=>{const q=+i.qty||1;L.push(`${k+1}. ${i.svc}${i.klk?` (${i.klk})`:''}`,`    ${q} × ${rp(unitP(i))} = ${rp(+i.biaya||0)}`)});
 L.push('');if(dc)L.push(`🏷️ Diskon: −${rp(dc)}`);
 L.push(`💰 *Total: ${rp(tot)}*`,`💳 Bayar: ${n.metode==='TF'?'Transfer / QRIS':'Tunai'}`);
 if(n.metode==='CASH'&&byr>=tot&&byr)L.push(`💵 Uang diterima ${rp(byr)}, kembalian ${rp(byr-tot)}`);
 if(+a.sisa>0)L.push(`✅ Dibayar: ${rp(tot-(+a.sisa))}`,`⏳ *Sisa pembayaran: ${rp(+a.sisa)}*`);
 if(+n.war>0)L.push('',`🛡️ *Garansi ${n.war} hari* sejak ${ymd(n.tgl)} (simpan pesan ini sebagai bukti, garansi tidak berlaku bila rusak karena jatuh, terkena air, atau dibongkar pihak lain).`);
 else L.push('','ℹ️ Barang yang sudah dibeli tidak dapat ditukar atau dikembalikan, kecuali ada perjanjian dari toko.');
 L.push('','Simpan pesan ini sebagai bukti pembelian ya, Kak.');
 if(c.telp)L.push(`Ada pertanyaan? Hubungi kami di ${c.telp}.`);
 if(c.alamat)L.push(`📍 ${c.alamat}`);L.push('','Ditunggu kunjungan berikutnya 😊');return L.join('\n')}
function waJ(n){if(window.WAOK&&!WAOK())return toast(WAPESAN);if(!n)return;const hp=normWa(n.hp),t=encodeURIComponent(waText(n));window.open(hp?`https://api.whatsapp.com/send?phone=${hp}&text=${t}`:`https://wa.me/?text=${t}`,'_blank','noopener');if(!hp)toast('Pilih kontak pembeli di WhatsApp untuk mengirim struk')}
const wC=waCust;waCust=n=>isJual(n)?(normWa(n.hp)?`https://api.whatsapp.com/send?phone=${normWa(n.hp)}&text=${encodeURIComponent(waText(n))}`:''):wC(n);

/* ---------- struk cetak ---------- */
const sisaS=n=>Math.max(0,+((n.items||[])[0]||{}).sisa||0);
function strukBrowser(n){const c=cfg(),w=c.kertas==='A5'?'136mm':c.kertas==='80'?'72mm':'48mm',it=itemsOf(n),tot=totalOf(n),dc=discOf(n),byr=+((n.items||[])[0]||{}).byr||0,kasir=(S.sess&&S.sess.member&&S.sess.member.nama)||'';
 const row=(a,b,cl='')=>`<tr class="${cl}"><td>${esc(a)}</td><td class="r">${esc(b)}</td></tr>`;
 printHtml(`<html><head><meta charset="utf-8"><title>Struk ${esc(n.no)}</title><style>@page{margin:3mm}body{font:${c.kertas==='A5'?'13px':'11px'}/1.4 monospace;width:${w};margin:0 auto;color:#000}h1{font-size:1.3em;text-align:center;margin:0}p{margin:0;text-align:center}hr{border:0;border-top:1px dashed #000;margin:5px 0}table{width:100%;border-collapse:collapse}td{vertical-align:top;padding:1px 0}.r{text-align:right;white-space:nowrap;padding-left:6px}.b{font-weight:700}.s{font-size:.9em;color:#222}</style></head><body>
 <h1>${esc(c.toko)}</h1>${c.alamat?`<p>${esc(c.alamat)}</p>`:''}${c.telp?`<p>Telp/WA: ${esc(c.telp)}</p>`:''}<hr><p class="b">STRUK PENJUALAN</p><hr>
 <table>${row('No',n.no)}${row('Tanggal',fmtTgl(n.tgl))}${kasir?row('Kasir',kasir):''}${n.nama?row('Pembeli',n.nama):''}</table><hr>
 <table>${it.map(i=>{const q=+i.qty||1;return`<tr><td colspan="2"><b>${esc(i.svc)}</b>${i.klk?`<br><span class="s">${esc(i.klk)}</span>`:''}</td></tr>${row('  '+q+' x '+rp(unitP(i)),rp(+i.biaya||0))}`}).join('')}</table><hr>
 <table>${dc?row('Diskon','-'+rp(dc)):''}${row('TOTAL',rp(tot),'b')}${row('Bayar',n.metode==='TF'?'TRANSFER/QRIS':'TUNAI')}${n.metode==='CASH'&&byr>=tot&&byr?row('Tunai',rp(byr))+row('Kembali',rp(byr-tot)):''}${sisaS(n)>0?row('Dibayar',rp(tot-sisaS(n)))+row('SISA (belum lunas)',rp(sisaS(n)),'b'):''}</table>
 ${+n.war>0?`<hr><p>GARANSI ${n.war} HARI</p><p class="s">sejak ${esc(fmtTgl(n.tgl))}. Tidak berlaku bila rusak karena jatuh, air, atau dibongkar.</p>`:`<hr><p class="s">Barang yang sudah dibeli tidak dapat ditukar / dikembalikan.</p>`}<hr><p>Terima kasih telah berbelanja</p></body></html>`)}
function strukEsc(n){const c=cfg(),W=c.kertas==='80'?48:32,o=[],raw=(...b)=>b.forEach(x=>o.push(x&255));
 const enc=v=>String(v==null?'':v).normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^\x20-\x7e]/g,'?');
 const wrap=(v,w)=>{const r=[];let t=enc(v);while(t.length>w){let k=t.lastIndexOf(' ',w);if(k<w/3)k=w;r.push(t.slice(0,k).trim());t=t.slice(k).trim()}if(t)r.push(t);return r};
 const ln=v=>{for(const ch of enc(v))o.push(ch.charCodeAt(0));o.push(10)},lr=(a,b)=>{a=enc(a);b=enc(b);const sp=W-a.length-b.length;ln(sp>0?a+' '.repeat(sp)+b:a.slice(0,Math.max(0,W-b.length-1))+' '+b)},sep=()=>ln('-'.repeat(W)),al=x=>raw(27,97,x),bold=x=>raw(27,69,x?1:0);
 const it=itemsOf(n),tot=totalOf(n),dc=discOf(n),byr=+((n.items||[])[0]||{}).byr||0,kasir=(S.sess&&S.sess.member&&S.sess.member.nama)||'';
 raw(27,64);al(1);bold(1);const tk=enc(c.toko);if(tk.length<=W/2){raw(29,33,0x11);ln(tk);raw(29,33,0)}else wrap(tk,W).forEach(ln);bold(0);
 if(c.alamat)wrap(c.alamat,W).forEach(ln);if(c.telp)ln('Telp/WA: '+c.telp);sep();bold(1);ln('STRUK PENJUALAN');bold(0);sep();al(0);
 lr('No',n.no);lr('Tanggal',fmtTgl(n.tgl));if(kasir)lr('Kasir',String(kasir).slice(0,W-8));if(n.nama)lr('Pembeli',String(n.nama).slice(0,W-10));sep();
 it.forEach(i=>{const q=+i.qty||1;wrap(i.svc,W).forEach(ln);if(i.klk)wrap('  '+i.klk,W).forEach(ln);lr('  '+q+' x '+rp(unitP(i)),rp(+i.biaya||0))});sep();
 if(dc)lr('Diskon','-'+rp(dc));bold(1);lr('TOTAL',rp(tot));bold(0);lr('Bayar',n.metode==='TF'?'TRANSFER/QRIS':'TUNAI');
 if(n.metode==='CASH'&&byr>=tot&&byr){lr('Tunai',rp(byr));lr('Kembali',rp(byr-tot))}
 if(sisaS(n)>0){lr('Dibayar',rp(tot-sisaS(n)));bold(1);lr('SISA (belum lunas)',rp(sisaS(n)));bold(0)}
 sep();al(1);if(+n.war>0){bold(1);ln('GARANSI '+n.war+' HARI');bold(0);wrap('Sejak '+fmtTgl(n.tgl)+'. Tidak berlaku bila rusak karena jatuh, air, atau dibongkar.',W).forEach(ln)}else wrap('Barang yang sudah dibeli tidak dapat ditukar / dikembalikan.',W).forEach(ln);
 sep();ln('Terima kasih telah berbelanja');raw(10,10,10);if(W>32)raw(29,86,66,0);return Uint8Array.from(o)}

/* ---------- NOTA GAMBAR (untuk dikirim lewat WhatsApp) ---------- */
const nf=v=>Math.round(v).toLocaleString('id-ID'),qf=v=>(+v).toLocaleString('id-ID',{maximumFractionDigits:3});
const loadImg=u=>new Promise(r=>{if(!u)return r(null);const i=new Image();i.onload=()=>r(i);i.onerror=()=>r(null);i.src=u});
function wrapTxt(g,t,w){const out=[];String(t||'').split('\n').forEach(p=>{let cur='';p.split(' ').forEach(wd=>{const x=cur?cur+' '+wd:wd;if(g.measureText(x).width>w&&cur){out.push(cur);cur=wd}else cur=x});out.push(cur)});return out}
async function notaGambar(n){
 const c=cfg(),it=itemsOf(n),tot=totalOf(n),dc=discOf(n),sisa=+((n.items||[])[0]||{}).sisa||0,bayar=tot-sisa,W=1080,P=28,F='system-ui,Roboto,Arial,sans-serif';
 const logo=await loadImg(c.logo),ttd=await loadImg(TTD&&TTD.mine?TTD.mine():'');
 const m=document.createElement('canvas').getContext('2d');m.font='28px '+F;
 const rows=it.map(i=>({q:qf(+i.qty||1),n:wrapTxt(m,i.svc+(i.klk?' ('+i.klk+')':''),400),h:nf(unitP(i)),j:nf(+i.biaya||0)}));
 const rowH=r=>Math.max(1,r.n.length)*34+6;
 const alamat=wrapTxt(m,c.alamat||'',380);
 const headH=Math.max(190,70+alamat.length*34+(c.telp?40:0)+30);
 const bodyH=rows.reduce((q,r)=>q+rowH(r),0);
 const H=headH+110+bodyH+60+(dc?44:0)+210+(+n.war>0?70:0)+330;
 const cv=document.createElement('canvas');cv.width=W;cv.height=Math.ceil(H);const g=cv.getContext('2d');
 g.fillStyle='#fff';g.fillRect(0,0,W,H);g.fillStyle='#111';g.textBaseline='alphabetic';
 let x0=P,y=P;
 if(logo){const s=110/Math.max(logo.width,logo.height);g.drawImage(logo,P,y,logo.width*s,logo.height*s);x0=P+logo.width*s+22}
 g.font='bold 42px '+F;wrapTxt(g,c.toko||'',360).slice(0,2).forEach((t,k)=>g.fillText(t,x0,y+42+k*46));
 let yy=y+42+(Math.min(2,wrapTxt(g,c.toko||'',360).length)-1)*46+44;g.font='28px '+F;
 alamat.forEach(t=>{g.fillText(t,x0,yy);yy+=34});if(c.telp){g.fillText(c.telp,x0,yy+6)}
 g.font='28px '+F;g.fillText('Tanggal:',600,y+30);g.textAlign='right';g.fillText(ymd(n.tgl),W-P,y+34);g.textAlign='left';
 let ry=y+92;g.fillText('Kepada Yth.',600,ry);ry+=40;if(n.nama){g.fillText(n.nama,600,ry);ry+=40}if(n.hp){g.fillText(n.hp,600,ry);ry+=40}
 g.fillText('No: '+n.no,600,ry);
 let ty=Math.max(headH,ry+30)+10;
 const cNo=P,cQ=150,cN=270,cH=760,cJ=W-P;
 g.fillStyle='#111';g.fillRect(P,ty,W-2*P,3);ty+=46;g.font='28px '+F;
 g.fillText('NO',cNo,ty);g.textAlign='center';g.fillText('BANYAKNYA',cQ+40,ty);g.textAlign='left';g.fillText('NAMA ITEM',cN+40,ty);g.textAlign='right';g.fillText('HARGA',cH+90,ty);g.fillText('JUMLAH',cJ,ty);g.textAlign='left';
 ty+=24;g.fillRect(P,ty,W-2*P,3);ty+=44;
 rows.forEach((r,k)=>{g.fillText(String(k+1),cNo,ty);g.textAlign='center';g.fillText(r.q,cQ+40,ty);g.textAlign='left';r.n.forEach((t,j)=>g.fillText(t,cN+40,ty+j*34));g.textAlign='right';g.fillText(r.h,cH+90,ty);g.fillText(r.j,cJ,ty);g.textAlign='left';
  const h=rowH(r);g.fillStyle='#ddd';g.fillRect(P,ty+h-24,W-2*P,2);g.fillStyle='#111';ty+=h});
 g.fillRect(P,ty-18,W-2*P,3);ty+=40;
 const qty=it.reduce((q,i)=>q+(+i.qty||0),0);
 g.font='26px '+F;g.fillText('Total Qty:  '+qf(qty),P+10,ty+20);
 const lx=590,rx=W-P-10;
 if(dc){g.font='28px '+F;g.fillText('DISKON',lx,ty);g.textAlign='right';g.fillText('- '+nf(dc),rx,ty);g.textAlign='left';ty+=44}
 g.font='bold 36px '+F;g.fillText('TOTAL',lx,ty+4);g.textAlign='right';g.fillText(nf(tot),rx,ty+4);g.textAlign='left';ty+=56;
 g.font='28px '+F;g.fillText('BAYAR'+(n.metode==='TF'?' (TF)':''),lx,ty);g.textAlign='right';g.fillText(nf(bayar),rx,ty);g.textAlign='left';ty+=46;
 g.fillText('SISA',lx,ty);g.textAlign='right';g.fillText(nf(sisa),rx,ty);g.textAlign='left';ty+=70;
 if(+n.war>0){g.font='24px '+F;g.textAlign='center';g.fillText('Garansi '+n.war+' hari sejak '+ymd(n.tgl),W/2,ty);g.textAlign='left';ty+=60}
 ty+=40;g.font='28px '+F;g.textAlign='center';g.fillText('Tanda Terima',200,ty);g.fillText('Hormat Kami',W-200,ty);
 if(ttd){const s=Math.min(190/ttd.width,90/ttd.height);g.drawImage(ttd,W-200-ttd.width*s/2,ty+14,ttd.width*s,ttd.height*s)}
 ty+=150;g.font='24px '+F;g.fillText('*** Thank You ***',W/2,ty);const d=new Date(n.cr||Date.now()),p2=x=>String(x).padStart(2,'0');
 g.fillText(`${p2(d.getDate())}/${p2(d.getMonth()+1)}/${d.getFullYear()} ${p2(d.getHours())}:${p2(d.getMinutes())}:${p2(d.getSeconds())}`,W/2,ty+34);
 const fin=document.createElement('canvas');fin.width=W;fin.height=Math.ceil(ty+70);fin.getContext('2d').drawImage(cv,0,0);
 return new Promise(r=>fin.toBlob(b=>r(b),'image/png'))}
async function kirimGambar(n){if(!n)return;toast('Membuat gambar nota…');const blob=await notaGambar(n),url=URL.createObjectURL(blob),file=new File([blob],'Nota '+n.no+'.png',{type:'image/png'});
 const can=!!(navigator.canShare&&navigator.canShare({files:[file]}));
 dialog(`<h3>Nota ${esc(n.no)}</h3><img src="${url}" alt="Nota" style="width:100%;border:1px solid var(--line);border-radius:10px;background:#fff"><div class="row" style="margin-top:.8rem;gap:.5rem;flex-wrap:wrap">${can?'<button class="pri" id="gSh">Kirim lewat WhatsApp / bagikan</button>':''}<a id="gDl" download="Nota ${esc(n.no)}.png" href="${url}"><button type="button" class="${can?'':'pri'}">Simpan gambar</button></a><button id="gTx" type="button">Kirim teks WA</button><span class="sp"></span><button onclick="dlg.close()">Tutup</button></div>${can?'':'<p class="mut" style="font-size:.8rem;margin:.6rem 0 0">Peramban ini belum bisa membagikan gambar langsung. Simpan gambar, lalu lampirkan di WhatsApp.</p>'}`,d=>{
  const sh=$('#gSh',d);if(sh)sh.onclick=async()=>{try{await navigator.share({files:[file],title:'Nota '+n.no})}catch(e){if(e&&e.name!=='AbortError')toast('Gagal membagikan, pakai Simpan gambar')}};
  $('#gTx',d).onclick=()=>waJ(n)})}
async function kirimWaJ(n){if(window.WAOK&&!WAOK())return toast(WAPESAN);if(!n)return;toast('Menyiapkan nota…');try{const blob=await notaGambar(n),file=new File([blob],'Nota '+n.no+'.png',{type:'image/png'});
 if(navigator.canShare&&navigator.canShare({files:[file]})){try{await navigator.share({files:[file],title:'Nota '+n.no});return}catch(e){if(e&&e.name==='AbortError')return}}}catch(e){}
 kirimGambar(n)}
window.NOTAIMG={gambar:notaGambar,kirim:kirimGambar};
const pB=printNotaBrowser,pE=escposNota;
printNotaBrowser=n=>n&&isJual(n)?strukBrowser(n):pB(n);
escposNota=(n,test)=>(!test&&n&&isJual(n))?strukEsc(n):pE(n,test);
})();
