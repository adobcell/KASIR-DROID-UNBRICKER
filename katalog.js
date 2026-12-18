/* KATALOG HARGA SERVIS: harga otomatis terisi di nota saat model + kerusakan dipilih.
   Pemilik bisa tambah/ubah/hapus/impor; kasir hanya melihat. Disimpan di cfg.katalog = [{t:model, s:layanan, h:harga, m:modal}] */
(()=>{
const U=x=>String(x||'').toUpperCase().trim().replace(/\s+/g,' ');
const kat=()=>Array.isArray(cfg().katalog)?cfg().katalog:[];
const own=()=>isOwner();
/* cari harga: model persis > awalan model (mis. OPPO untuk OPPO A57) > semua model (*) */
function cari(tipe,svc){const T=U(tipe),Sv=U(svc);if(!Sv)return null;let best=null,sc=-1;
 kat().forEach(e=>{if(U(e.s)!==Sv)return;const t=U(e.t);let p=-1;if(!t||t==='*'||t==='SEMUA')p=0;else if(t===T)p=3;else if(T&&(T.startsWith(t+' ')||T.includes(' '+t+' ')||T.endsWith(' '+t)))p=1+t.length/100;if(p>sc){sc=p;best=e}});return best}
window.KATALOG={cari,kat};
function simpan(arr,pesan){if(arr.length>800)return toast('Katalog maksimal 800 baris.'),false;if(JSON.stringify(arr).length>46000)return toast('Katalog terlalu besar. Kurangi baris.'),false;
 S.data.cfg={...(S.data.cfg||{}),katalog:arr};enqueue({t:'cfg',v:S.data.cfg});if(pesan)toast(pesan);return true}

/* ---------- isi otomatis di form nota ---------- */
function isi(row){const i=+row.dataset.i,it=form&&form.items&&form.items[i];if(!it)return;const e=cari(it.tipe,it.svc),bI=row.querySelector('[data-f=biaya]'),mI=row.querySelector('[data-f=merah]');
 const mAuto=it._catm!=null&&+it.merah===+it._catm,mKosong=it.merah===''||it.merah==null||+it.merah===0;
 if(!e){if(mAuto&&!(+it.biaya)){it.merah='';it._catm=null;if(mI)mI.value=''}return}
 const kosong=it.biaya===''||it.biaya==null||+it.biaya===0||(it._cat!=null&&+it.biaya===+it._cat);if(!kosong)return;
 it.biaya=e.h||'';it._cat=e.h||0;if(mAuto||mKosong){it.merah=e.m||'';it._catm=e.m||0}
 if(bI)bI.value=rpFmt(it.biaya);if(mI)mI.value=it.merah?rpFmt(it.merah):'';sumForm();toast('Harga katalog: '+rp(e.h)+' ('+(e.t&&e.t!=='*'?e.t+' ':'')+e.s+')')}
document.addEventListener('input',ev=>{const t=ev.target;if(!t||!t.dataset||(t.dataset.f!=='svc'&&t.dataset.f!=='tipe'))return;const row=t.closest('.it');if(row&&typeof form!=='undefined'&&form)isi(row)});
document.addEventListener('change',ev=>{const t=ev.target;if(!t||!t.dataset||(t.dataset.f!=='svc'&&t.dataset.f!=='tipe'))return;const row=t.closest('.it');if(row&&typeof form!=='undefined'&&form)isi(row)});

/* daftar saran layanan: katalog + daftar layanan bawaan */
const dl0=dlHTML;
dlHTML=()=>{let h=dl0();const k=[...new Set(kat().map(e=>e.s))];if(k.length){const base=cfg().layanan.split(',').map(x=>x.trim()).filter(Boolean),all=[...new Set([...k,...base])];h=h.replace(/<datalist id="dlSvc">.*?<\/datalist>/s,`<datalist id="dlSvc">${all.map(t=>`<option value="${esc(t)}">`).join('')}</datalist>`)}return h};

/* ---------- pilih dari katalog (di form nota) ---------- */
function pilih(){const L=kat();if(!L.length)return toast(own()?'Katalog masih kosong. Buka menu Katalog untuk mengisi.':'Katalog harga belum diisi pemilik.');
 const T=U(form.items[0]?.tipe),render=q=>{q=U(q);const l=L.filter(e=>!q||(U(e.t)+' '+U(e.s)).includes(q)).sort((a,b)=>(U(a.t)===T?0:1)-(U(b.t)===T?0:1)||U(a.t).localeCompare(U(b.t))||U(a.s).localeCompare(U(b.s))).slice(0,80);
  return l.length?l.map(e=>`<tr data-k="${L.indexOf(e)}" style="cursor:pointer"><td><b>${esc(e.s)}</b><br><small class="mut">${esc(e.t&&e.t!=='*'?e.t:'Semua model')}</small></td><td class="n">${rp(e.h)}</td></tr>`).join(''):'<tr><td class="mut">Tidak ditemukan.</td></tr>'};
 dialog(`<h3>Pilih dari katalog harga</h3><input id="kpQ" placeholder="Cari model atau kerusakan…" value="${esc(form.items[0]?.tipe||'')}" style="width:100%;margin-bottom:.6rem"><div class="tw" style="max-height:50vh"><table class="tl"><tbody id="kpL">${render(form.items[0]?.tipe||'')}</tbody></table></div><div class="row" style="margin-top:.7rem"><span class="sp"></span><button onclick="dlg.close()">Tutup</button></div>`,d=>{
  $('#kpQ',d).oninput=e=>$('#kpL',d).innerHTML=render(e.target.value);
  $('#kpL',d).onclick=e=>{const tr=e.target.closest('tr[data-k]');if(!tr)return;const x=L[+tr.dataset.k];let it=form.items.find(i=>!i.svc&&!(+i.biaya))||null;
   if(!it){form.items.push(newItem());it=form.items[form.items.length-1]}
   if(x.t&&x.t!=='*'&&!it.tipe)it.tipe=x.t;it.svc=x.s;it.biaya=x.h||'';it._cat=x.h||0;if(x.m){it.merah=x.m;it._catm=x.m}
   $('#items').innerHTML=itemsHTML();sumForm();d.close();toast(x.s+' ditambahkan')}})}
document.addEventListener('click',e=>{if(e.target.closest&&e.target.closest('[data-act=kat]')&&typeof form!=='undefined'&&form)pilih()});

/* ---------- halaman Katalog ---------- */
let q='',kEdit=null;
function dariRiwayat(){const m={};Object.values(S.data.notas).forEach(n=>{if(n.st==='Batal'||isJual(n))return;(n.items||[]).forEach(i=>{if(i.sys||!i.svc||!(+i.biaya>0))return;const k=U(i.tipe)+'|'+U(i.svc);(m[k]=m[k]||{t:U(i.tipe),s:U(i.svc),h:[],m:[],c:0});m[k].h.push(+i.biaya);m[k].m.push(+i.merah||0);m[k].c++})});
 const mod=a=>{const f={};a.forEach(x=>f[x]=(f[x]||0)+1);return +Object.entries(f).sort((x,y)=>y[1]-x[1]||y[0]-x[0])[0][0]};
 return Object.values(m).map(x=>({t:x.t,s:x.s,h:mod(x.h),m:mod(x.m),c:x.c}))}
function editor(i){const e=i>=0?kat()[i]:{t:'',s:'',h:'',m:''};const tipe=[...new Set(Object.values(S.data.notas).flatMap(n=>(n.items||[]).map(x=>x.tipe)).filter(Boolean))].slice(-300);
 dialog(`<h3>${i>=0?'Ubah':'Tambah'} harga katalog</h3><datalist id="kdT">${tipe.map(t=>`<option value="${esc(t)}">`).join('')}</datalist><datalist id="kdS">${cfg().layanan.split(',').map(t=>`<option value="${esc(t.trim())}">`).join('')}</datalist>
  <label>Model HP</label><input id="keT" list="kdT" value="${esc(e.t)}" placeholder="mis. OPPO A57  (kosongkan = berlaku semua model)"><p class="mut" style="font-size:.78rem;margin:.2rem 0 .6rem">Bisa merk saja (mis. OPPO) untuk semua tipe merk itu. Harga model yang lebih spesifik diutamakan.</p>
  <label>Kerusakan / layanan</label><input id="keS" list="kdS" value="${esc(e.s)}" placeholder="mis. GANTI LCD"><div class="grid g2" style="margin-top:.6rem"><div><label>Harga ke pelanggan</label>${rpIn('id="keH"',e.h)}</div><div><label>Modal / nota merah (opsional)</label>${rpIn('id="keM"',e.m)}</div></div><div class="err" id="keE"></div>
  <div class="row" style="margin-top:.8rem"><button onclick="dlg.close()">Batal</button><span class="sp"></span><button class="pri" id="keOk">Simpan</button></div>`,d=>{$('#keOk',d).onclick=()=>{const x={t:U($('#keT',d).value),s:U($('#keS',d).value),h:rpNum($('#keH',d).value),m:rpNum($('#keM',d).value)};
   if(!x.s){$('#keE',d).textContent='Kerusakan / layanan wajib diisi.';return}if(!(x.h>0)){$('#keE',d).textContent='Harga wajib diisi.';return}
   const L=kat().slice(),dup=L.findIndex((y,k)=>k!==i&&U(y.t)===x.t&&U(y.s)===x.s);if(dup>=0)L.splice(dup,1);const idx=i>=0?L.findIndex(y=>y===kat()[i]):-1;if(idx>=0)L[idx]=x;else L.push(x);
   if(simpan(L,'Katalog disimpan')){d.close();V.katalog.render()}}})}
function impor(){dialog(`<h3>Impor katalog dari file</h3><p class="mut" style="font-size:.85rem">CSV/Excel dengan kolom <b>MODEL;LAYANAN;HARGA;MODAL</b> (kolom MODAL boleh dikosongkan). Baris dengan model dan layanan yang sama akan diperbarui.</p><div class="grid"><button id="ipT">Unduh template CSV</button><label class="btn" style="text-align:center;cursor:pointer">📁 Pilih file CSV<input type="file" id="ipF" style="display:none"></label></div><div class="row" style="margin-top:.8rem"><span class="sp"></span><button onclick="dlg.close()">Tutup</button></div>`,d=>{
 $('#ipT',d).onclick=()=>unduhFile('template-katalog.csv','\ufeffMODEL;LAYANAN;HARGA;MODAL\nOPPO A57;GANTI LCD;450000;250000\nOPPO;GANTI BATRE;150000;70000\n;SOFTWARE;100000;0\n','text/csv');
 $('#ipF',d).onchange=async e=>{const f=e.target.files[0];e.target.value='';if(!f)return;try{const R=parseCsv(await f.text());if(R.length<2)throw new Error('File kosong');const h=R[0].map(x=>x.toLowerCase().replace(/[^a-z]/g,'')),ix=(...n)=>h.findIndex(x=>n.includes(x)),it=ix('model','tipe','hp','tipehp'),is=ix('layanan','kerusakan','service','servis'),ih=ix('harga','hargajual','biaya'),im=ix('modal','merah','notamerah');
  if(is<0||ih<0)throw new Error('Kolom LAYANAN dan HARGA tidak ditemukan');const L=kat().slice();let n=0;R.slice(1).forEach(r=>{const x={t:it>=0?U(r[it]):'',s:U(r[is]),h:Math.round(numId(r[ih])),m:im>=0?Math.round(numId(r[im])):0};if(!x.s||!(x.h>0))return;const k=L.findIndex(y=>U(y.t)===x.t&&U(y.s)===x.s);if(k>=0)L[k]=x;else L.push(x);n++});
  if(!n)throw new Error('Tidak ada baris valid');if(simpan(L,n+' harga diimpor')){d.close();V.katalog.render()}}catch(er){toast('Gagal impor: '+er.message)}}})}
function ekspor(){const L=kat();if(!L.length)return toast('Katalog masih kosong');unduhFile('katalog-harga-'+todayStr()+'.csv','\ufeffMODEL;LAYANAN;HARGA;MODAL\n'+L.map(e=>[e.t,e.s,e.h,e.m||0].map(v=>/[;"\n]/.test(v)?'"'+String(v).replace(/"/g,'""')+'"':v).join(';')).join('\n'),'text/csv')}
function buatRiwayat(){const R=dariRiwayat(),ada=new Set(kat().map(e=>U(e.t)+'|'+U(e.s))),baru=R.filter(x=>!ada.has(x.t+'|'+x.s)).sort((a,b)=>b.c-a.c);
 if(!baru.length)return toast('Tidak ada harga baru dari riwayat nota.');
 dialog(`<h3>Buat katalog dari riwayat nota</h3><p class="mut" style="font-size:.85rem">Harga yang paling sering dipakai pada nota sebelumnya. Hilangkan centang yang tidak perlu, lalu tambahkan. Harga bisa diubah setelahnya.</p><div class="tw" style="max-height:48vh"><table class="tl"><tbody>${baru.slice(0,200).map((x,k)=>`<tr><td style="width:1.6rem"><input type="checkbox" data-r="${k}" checked></td><td><b>${esc(x.s)}</b><br><small class="mut">${esc(x.t||'Semua model')} • dipakai ${x.c}x</small></td><td class="n">${rp(x.h)}</td></tr>`).join('')}</tbody></table></div><div class="row" style="margin-top:.8rem"><button onclick="dlg.close()">Batal</button><span class="sp"></span><button class="pri" id="brOk">Tambahkan yang dicentang</button></div>`,d=>{
  $('#brOk',d).onclick=()=>{const L=kat().slice();let n=0;d.querySelectorAll('[data-r]:checked').forEach(c=>{const x=baru[+c.dataset.r];L.push({t:x.t,s:x.s,h:x.h,m:x.m});n++});if(n&&simpan(L,n+' harga ditambahkan')){d.close();V.katalog.render()}}})}

V.katalog={render(){const L=kat(),o=own();
 $('#main').innerHTML=`<div class="card"><div class="row" style="flex-wrap:wrap;gap:.5rem"><h3 style="margin:0">Katalog Harga Servis</h3><span class="badge">${L.length}</span><span class="sp"></span>${o?'<button class="pri sm" id="kaAdd">＋ Tambah harga</button><button class="sm" id="kaRw">Buat dari riwayat nota</button><button class="sm" id="kaImp">⬆ Impor</button>':''}${L.length?'<button class="sm" id="kaExp">⬇ Ekspor</button>':''}</div>
  <p class="mut" style="font-size:.85rem;margin:.4rem 0 .6rem">${o?'Di menu Kasir, saat model HP dan kerusakan dipilih, harga langsung terisi dari sini. Kasir tidak perlu bertanya lagi.':'Daftar harga resmi toko. Harga terisi otomatis saat Anda memilih model dan kerusakan di nota.'}</p>
  <input id="kaQ" placeholder="Cari model atau kerusakan…" value="${esc(q)}" style="width:100%"><div id="kaL"></div></div>`;
 $('#kaQ').oninput=e=>{q=e.target.value;V.katalog.list()};const g=id=>$(id);if(o){g('#kaAdd').onclick=()=>editor(-1);g('#kaRw').onclick=buatRiwayat;g('#kaImp').onclick=impor}const x=g('#kaExp');if(x)x.onclick=ekspor;V.katalog.list()},
 list(){const el=$('#kaL');if(!el)return;const L=kat(),Q=U(q),o=own();const rows=L.map((e,i)=>({e,i})).filter(r=>!Q||(U(r.e.t)+' '+U(r.e.s)).includes(Q)).sort((a,b)=>(U(a.e.t)||'~').localeCompare(U(b.e.t)||'~')||U(a.e.s).localeCompare(U(b.e.s)));
  el.innerHTML=rows.length?`<div class="tw" style="max-height:none;margin-top:.6rem"><table class="tl"><thead><tr><th>Model</th><th>Kerusakan / layanan</th><th class="n">Harga</th>${o?'<th class="n">Modal</th><th></th>':''}</tr></thead><tbody>${rows.map(r=>`<tr><td>${esc(r.e.t&&r.e.t!=='*'?r.e.t:'Semua model')}</td><td><b>${esc(r.e.s)}</b></td><td class="n">${rp(r.e.h)}</td>${o?`<td class="n">${r.e.m?rp(r.e.m):'-'}</td><td class="n" style="white-space:nowrap"><button class="sm" data-ed="${r.i}">Ubah</button> <button class="sm bad" data-del="${r.i}">✕</button></td>`:''}</tr>`).join('')}</tbody></table></div>`:`<p class="mut" style="margin-top:.8rem">${L.length?'Tidak ditemukan.':(o?'Katalog masih kosong. Tekan "Buat dari riwayat nota" atau "＋ Tambah harga".':'Katalog harga belum diisi pemilik.')}</p>`;
  el.onclick=e=>{const b=e.target.closest('[data-ed],[data-del]');if(!b||!o)return;if(b.dataset.ed!=null)editor(+b.dataset.ed);else{const L=kat(),x=L[+b.dataset.del];if(x&&confirm('Hapus harga "'+x.s+'"'+(x.t?' ('+x.t+')':'')+'?')){simpan(L.filter((_,k)=>k!==+b.dataset.del),'Dihapus');V.katalog.render()}}}}};
})();
