/* Klaim garansi: servis ulang gratis, atau kembalikan uang (potong harga / refund / void). Refund masuk otomatis ke Kas dan Laporan sebagai pengeluaran "REFUND GARANSI <no nota>". */
(()=>{
const role=()=>S.sess?.member?.role||'';
const pre=n=>'REFUND GARANSI '+n.no;
const of=n=>Object.values(S.data.keluar||{}).filter(k=>String(k.ket||'').startsWith(pre(n)+' ')||String(k.ket||'')===pre(n));
const total=n=>(n.items||[]).reduce((q,i)=>q+(+i.biaya||0),0);
/* uang yang sudah diterima dari nota: DP bila belum diambil, seluruh total bila sudah diambil */
const diterima=n=>n.st==='Diambil'?Math.max(0,total(n)):Math.min(Math.max(0,+((n.items||[])[0]||{}).dp||0),Math.max(0,total(n)));
const hari=t=>Math.floor((new Date(todayStr()+'T12:00')-new Date(t+'T12:00'))/864e5);
const sisaG=n=>n.st==='Diambil'&&n.war>0?n.war-hari(n.pick||n.done||n.tgl):-1;
window.GRF={of,diterima,sisaG};

function servisUlang(n){go('kasir');form=newForm();Object.assign(form,{nama:n.nama,hp:n.hp,klaim:1,ket:'Klaim garansi nota '+n.no});Object.assign(form.items[0],{tipe:devOf(n),svc:'KLAIM GARANSI',biaya:0});fillForm();toast('Sisa garansi '+sisaG(n)+' hari. Isi nota merah bila ada modal sparepart.')}

function buka(id){
 const n=S.data.notas[id];if(!n)return;
 const sg=sisaG(n),sudah=of(n).reduce((q,k)=>q+(+k.nom||0),0),maks=Math.max(0,diterima(n)-sudah),boleh=role()!=='TEKNISI';
 const riw=of(n).map(k=>`<li>${fmtTgl(k.tgl)} - ${rp(k.nom)} (${esc(k.metode)})</li>`).join('');
 dialog(`<h3>Klaim garansi nota ${esc(n.no)}</h3>
 <p style="margin:.2rem 0 .6rem"><b>${esc(n.nama||'-')}</b> • ${esc(devOf(n))}<br><small class="mut">Total nota ${rp(total(n))} • diambil ${fmtTgl(n.pick||n.done||n.tgl)} • garansi ${n.war} hari</small><br>${sg>=0?`<span class="st d">Garansi masih berlaku, sisa ${sg} hari</span>`:`<span class="st w">Garansi sudah berakhir</span>`}</p>
 <div class="seg" id="gMode"><button type="button" data-gm="ulang" class="on">Servis ulang gratis</button>${boleh?'<button type="button" data-gm="refund">Kembalikan uang</button>':''}</div>
 <div id="gUlang" style="margin-top:.7rem"><p class="mut" style="font-size:.85rem;margin:0 0 .6rem">Membuat nota klaim baru dengan biaya Rp 0 yang terhubung ke nota ini. Modal sparepart bisa diisi di kolom Nota merah, dan akan masuk perhitungan laba.</p><div class="row"><button class="pri" id="gGo1" type="button">Buat nota klaim</button><span class="sp"></span><button onclick="dlg.close()" type="button">Batal</button></div></div>
 <div id="gRefund" class="hide" style="margin-top:.7rem"><p class="mut" style="font-size:.85rem;margin:0 0 .6rem">Uang dikembalikan ke pelanggan (potong harga dari nota awal, atau batal penuh / void). Otomatis tercatat sebagai uang keluar di Kas pada hari ini dan mengurangi laba di Laporan.</p>
  <div class="grid"><div><label>Nominal dikembalikan <small class="mut">(maksimal ${rp(maks)}${sudah?`, sudah dikembalikan ${rp(sudah)}`:''})</small></label>${rpIn('id="gNom"')}<div class="row" style="margin-top:.4rem"><button class="sm" type="button" id="gFull">Isi penuh ${rp(maks)}</button></div></div>
  <div><label>Dikembalikan lewat</label><select id="gMet"><option>CASH</option><option>TF</option></select></div>
  <div><label>Alasan</label><input id="gKet" placeholder="mis. layar masih rusak, tidak bisa diperbaiki" maxlength="60"></div>
  <label class="chk"><input type="checkbox" id="gUl"> Sekaligus buat nota servis ulang (Rp 0)</label></div>
  ${riw?`<p style="margin:.7rem 0 0"><b>Riwayat refund nota ini</b></p><ul style="margin:.2rem 0 0;padding-left:1.1rem">${riw}</ul>`:''}
  <div class="err" id="gErr"></div>
  <div class="row" style="margin-top:.7rem"><button class="pri" id="gGo2" type="button">Catat pengembalian uang</button><span class="sp"></span><button onclick="dlg.close()" type="button">Batal</button></div></div>`,d=>{
  const mode=m=>{$('#gUlang',d).classList.toggle('hide',m!=='ulang');$('#gRefund',d).classList.toggle('hide',m!=='refund');d.querySelectorAll('#gMode button').forEach(b=>b.classList.toggle('on',b.dataset.gm===m))};
  d.querySelectorAll('#gMode button').forEach(b=>b.onclick=()=>mode(b.dataset.gm));
  $('#gGo1',d).onclick=()=>{d.close();servisUlang(n)};
  $('#gFull',d).onclick=()=>{$('#gNom',d).value=rpFmt(maks)};
  $('#gGo2',d).onclick=()=>{
   const nom=rpNum($('#gNom',d).value),mt=$('#gMet',d).value,al=$('#gKet',d).value.trim(),er=m=>{$('#gErr',d).textContent=m};
   if(!(nom>0))return er('Isi nominal yang dikembalikan.');
   if(nom>maks)return er('Maksimal '+rp(maks)+' (uang yang sudah diterima dari nota ini dikurangi refund sebelumnya).');
   if(!al)return er('Isi alasan pengembalian.');
   const kid=uid('k'),kv={id:kid,tgl:todayStr(),nom,ket:(pre(n)+' '+(n.nama||'')+(al?' - '+al:'')).slice(0,120),metode:mt,cr:Date.now(),upd:Date.now()};
   S.data.keluar[kid]=kv;enqueue({t:'keluar',op:'put',id:kid,v:kv});onData();
   const ul=$('#gUl',d).checked;d.close();toast('Pengembalian '+rp(nom)+' ('+mt+') dicatat di Kas dan Laporan');if(ul)servisUlang(n)}})}

/* ganti alur tombol Klaim lama (fitur.js) dengan dialog ini */
document.addEventListener('click',e=>{const b=e.target.closest('[data-g="klaim"]');if(!b)return;e.preventDefault();e.stopImmediatePropagation();buka(b.dataset.id)},true);
window.GRF.buka=buka;
})();
