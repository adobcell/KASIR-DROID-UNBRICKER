/* MODE DEMO: server tiruan di browser. Tidak menyentuh Google Sheet asli. */
(()=>{const P=Storage.prototype;['getItem','setItem','removeItem'].forEach(f=>{const o=P[f];P[f]=function(k,...a){return o.call(this,'demo_'+k,...a)}});
if(localStorage.getItem('quick'))localStorage.removeItem('kp_sess');
const URL_='https://demo.invalid/exec';window.APP_CONFIG={API_URL:URL_,ADMIN_WA:'6280000000000',APP_NAME:'TOKO DEMO SERVIS'};localStorage.setItem('ad_url',URL_);
const day=(n=0)=>{const d=new Date(Date.now()+n*864e5);return d.toLocaleDateString('sv')};
const M=(email,wa,nama,role,cat='')=>({email,wa,nama,role,pass:'demo123',hwid:'',status:'AKTIF',act:1,seed:1,expired:day(30),cat,toko:'',login:'',dibuat:day()});
const sample=()=>{const n=(i,h,nama,tipe,svc,biaya,merah,tek,st,metode='CASH')=>({id:'n'+i,tgl:day(h),no:day(h).replace(/-/g,'')+'-00'+i,nama,metode,ket:'',items:[{tipe,svc,biaya,merah,putih:0,tek,stokId:'',qty:0}],cr:Date.now()-i*1000,upd:Date.now(),by:'demo',hp:'081200000009',c:'DEMO'+i,st,done:'',pick:'',war:7,rw:0});
const o=a=>Object.fromEntries(a.map(x=>[x.id,x]));return{nota:o([n(1,0,'Budi','Redmi Note 12','GANTI LCD',450000,250000,'DION','Dikerjakan'),n(2,0,'Sari','Samsung A14','GANTI BATRE',200000,90000,'FAHRUL','Selesai','TF'),n(3,-1,'Andi','Oppo A57','SOFTWARE',150000,0,'DION','Diterima')]),
keluar:o([{id:'k1',tgl:day(),nom:35000,ket:'MAKAN',metode:'CASH',cr:1,upd:1}]),stok:o([{id:'s1',k:'LCD',n:'LCD REDMI NOTE 12',q:3,m:250000,j:450000,u:500000,upd:1},{id:'s2',k:'BATRE',n:'BATRE SAMSUNG A14',q:5,m:90000,j:200000,u:220000,upd:1}]),absen:{},kasbon:{},hutang:{},cfg:{absenLok:false}}};
const seed=()=>({adm:'admin123',tokos:[],data:{'':sample()},members:[M('owner@demo.com','081200000001','OWNER','OWNER'),M('kasir@demo.com','081200000002','DION','KASIR','AUTO:owner@demo.com'),M('teknisi@demo.com','081200000003','FAHRUL','TEKNISI','AUTO:owner@demo.com')]});
const load=()=>JSON.parse(localStorage.getItem('db3')||'null')||seed();
const key=m=>{let h=7;for(const c of m.email+m.wa+m.hwid)h=(h*31+c.charCodeAt(0))>>>0;return h.toString(16).toUpperCase().padStart(8,'0').replace(/(....)(....)/,'$1-$2')};
const no=(err,code,auth)=>{throw{err,code,auth}};
const pub=m=>({...m,pass:undefined,haspass:m.pass?1:0,key:m.hwid?key(m):''});
function run(r){const db=load(),a=r.a,em=String(r.email||'').toLowerCase(),find=e=>db.members.find(x=>x.email===e);let out={};
 const done=o=>(localStorage.setItem('db3',JSON.stringify(db)),{ok:true,...o});
 const sess=m=>{m.login=day();return done({tok:'demo',exp:Date.now()+864e6,member:{...pub(m),key:'',tek:m.nama},toko:'TOKO DEMO SERVIS'})};
 if(a==='ping')return{ok:true,v:'2.4 demo'};
 if(a==='daftar'){const e=find(em);if(e&&!e.pass){if(e.wa!==r.wa)no('Nomor WA tidak sama dengan yang didaftarkan pemilik.');Object.assign(e,{pass:r.pass,hwid:r.hwid,act:1});return done({msg:'Password dibuat. Silakan masuk.'})}if(e)no('Gmail sudah terdaftar.');db.members.push({...M(em,r.wa,r.nama,'KASIR'),pass:r.pass,hwid:r.hwid,status:'PENDING',act:0,seed:0,expired:''});return done({msg:'Pendaftaran terkirim. Buka Panel Admin demo untuk menyetujui.'})}
 if(a==='login'||a==='aktivasi'){const m=find(em);if(!m)no('Akun belum terdaftar.','unreg');if(!m.pass)no('Buat password dulu di tab Daftar baru.','nopass');if(m.wa!==r.wa||m.pass!==r.pass)no('Gmail, No WA, atau Password tidak cocok.');
  if(m.status==='PENDING')no('Menunggu persetujuan admin.','pending');if(m.status==='BLOKIR')no('Akun diblokir.','blok');if(m.seed&&!m.hwid)m.hwid=r.hwid;
  if(m.hwid!==r.hwid)no('Perangkat belum terdaftar.','hwid');if(m.expired&&m.expired<day())no('Masa aktif habis.','expired');
  if(a==='aktivasi'){if(String(r.key).trim().toUpperCase()!==key(m))no('Key salah.','badkey');m.act=1}else if(!m.act)no('Masukkan key dari admin.','needkey');return sess(m)}
 if(a==='alogin'){if(r.pass!==db.adm)no('Password admin salah. Demo: admin123');return{ok:true,tok:'adm'}}
 if(a.startsWith('a_')){let m=find(em);
  if(a==='a_list')return{ok:true,today:day(),toko:'TOKO DEMO SERVIS',members:db.members.map(pub),tokos:db.tokos.map(t=>({...t,anggota:db.members.filter(x=>x.toko===t.id).length,url:''})),utama:{nama:'TOKO DEMO SERVIS',anggota:db.members.filter(x=>!x.toko).length,url:''},backup:{},maxStaf:5};
  if(a==='a_pass'){db.adm=r.baru;return done()}if(a==='a_backup'||a==='a_pasangbackup')return{ok:true,backup:{t:Date.now(),n:5,salin:1,gagal:0}};
  if(a==='a_save'){if(!m){m=M(em,r.wa,r.nama,r.role);m.seed=0;m.act=0;db.members.push(m)}if(r.hwid!==m.hwid)m.act=0;Object.assign(m,{nama:r.nama,wa:r.wa,hwid:r.hwid,status:r.status,role:r.role,expired:r.expired,toko:r.toko,cat:r.cat});if(r.pass)m.pass=r.pass}
  if(!m)no('Member tidak ditemukan.');
  if(a==='a_setuju'){m.status='AKTIF';m.expired=day(r.days||30)}
  if(a==='a_extend'){const d=new Date((m.expired>day()?m.expired:day())+'T12:00');d.setDate(d.getDate()+r.days);m.expired=d.toLocaleDateString('sv')}
  if(a==='a_status')m.status=r.status;if(a==='a_setpass')m.pass=r.pass;if(a==='a_resethwid'){m.hwid='';m.act=0;m.seed=0}
  if(a==='a_del')db.members.splice(db.members.indexOf(m),1);
  if(a==='a_tokobaru'){const t={id:'T'+(db.tokos.length+1),nama:r.nama||m.nama,owner:em,dibuat:day(),shared:1};db.tokos.push(t);m.toko=t.id;m.role='OWNER';return done({toko:t,member:pub(m)})}
  return done({member:pub(m)})}
 const m=find(em);if(!m||m.status!=='AKTIF'||m.hwid!==r.hwid||(m.expired&&m.expired<day()))no('Sesi berakhir atau akses dicabut admin.','',true);
 const D=db.data[m.toko]||(db.data[m.toko]={nota:{},keluar:{},stok:{},absen:{},kasbon:{},hutang:{},cfg:{absenLok:false}});
 if(a==='foto_simpan'){const id='f'+Date.now();localStorage.setItem(id,r.data);return{ok:true,id}}
 if(a==='foto_ambil')return{ok:true,data:localStorage.getItem(r.id)};
 if(a.startsWith('x_')){const C=D.catat||(D.catat=[]),own=m.role==='OWNER',add=(id,tipe,ref,status,data)=>C.push({id,tipe,ref,status,data,email:m.email,waktu:new Date().toLocaleString('id-ID')});
  if(a==='x_list')return done({rows:C.filter(x=>own||x.email===m.email||x.tipe==='ingat')});
  if(a==='x_kas'){const id='kas_'+r.tgl+'_'+m.email,i=C.findIndex(x=>x.id===id);if(i>=0)C.splice(i,1);add(id,'kas',r.tgl,'',r.data);return done()}
  if(a==='x_ingat'){add('i'+C.length,'ingat',r.ref,'',{});return done()}
  if(a==='x_minta'){add('m'+C.length,'minta',r.ref,'MENUNGGU',r.data);return done()}
  if(!own)no('Khusus pemilik.');const q=C.find(x=>x.id===r.id&&x.status==='MENUNGGU');if(!q)no('Pengajuan sudah diproses.');const n=D.nota[q.ref];if(r.ok){if(q.data.jenis==='batal')n.st='Dibatalkan';else n.items.push({tipe:'',svc:'DISKON',biaya:-q.data.nom,tek:'',sys:'disc'})}q.status=r.ok?'DISETUJUI':'DITOLAK';return done()}
 if(a==='log')return{ok:true,log:(D.log||[]).slice(-60).reverse()};
 if(a==='push'){const ditolak=[];r.ops.forEach(o=>{if(m.role!=='OWNER'){const old=o.t!=='cfg'&&D[o.t][o.id],tot=n=>(n.items||[]).reduce((q,i)=>q+(+i.biaya||0),0);let why='';if(o.t==='cfg'||o.op==='del')why='Hanya pemilik yang boleh';else if(o.t==='nota'){if(!old){if(m.role==='TEKNISI')why='Teknisi tidak boleh membuat nota'}else if(['Diambil','Dibatalkan'].includes(old.st))why='Nota sudah ditutup';else if(o.v.st==='Dibatalkan')why='Pembatalan hanya oleh pemilik';else if(m.role==='TEKNISI'){if(o.v.st==='Diambil')why='Serah unit dilakukan kasir';else o.v={...old,st:o.v.st,done:o.v.done,ket:o.v.ket}}else if(o.v.metode!==old.metode)why='Cara bayar hanya boleh diubah pemilik';else if(tot(o.v)<tot(old))why='Kasir tidak boleh menurunkan biaya'}else if(m.role==='TEKNISI'||(old&&o.t!=='stok'))why='Hanya pemilik yang boleh';(D.log||(D.log=[])).push([day(),m.email,o.t,why||'OK']);if(why){ditolak.push(why);return}}if(o.t==='cfg')D.cfg=o.v;else if(o.op==='del')delete D[o.t][o.id];else D[o.t][o.id]={...o.v,id:o.id}});return done({ditolak})}
 if(a==='pull'){const V=k=>Object.values(D[k]),own=m.role==='OWNER',mine=k=>V(k).filter(x=>own||x.n===m.nama);return done({member:{...pub(m),key:'',tek:m.nama},servis:m.role==='TEKNISI'?V('nota').filter(n=>n.items.some(i=>i.tek===m.nama)).map(n=>({...n,hp:''})):V('nota'),keluar:V('keluar'),stok:V('stok'),absen:mine('absen'),kasbon:mine('kasbon'),hutang:V('hutang'),cfg:D.cfg,ssUrl:''})}
 if(a==='gantipass'){if(r.lama!==m.pass)no('Password lama salah.');m.pass=r.baru;return done()}
 if(a.startsWith('o_')){const se=String(r.se||'').toLowerCase(),tag='AUTO:'+m.email;let t=find(se);
  if(a==='o_addstaf'){if(t)no('Gmail sudah terdaftar.');db.members.push({...M(se,r.wa,r.nama,r.peran==='TEKNISI'?'TEKNISI':'KASIR',tag),toko:m.toko,pass:'',act:0,seed:0})}
  if(a==='o_resetstaf'&&t){t.hwid='';t.seed=1}if(a==='o_delstaf'&&t)db.members.splice(db.members.indexOf(t),1);
  return done({max:5,staf:db.members.filter(x=>x.cat===tag).map(x=>({...pub(x),key:'',bound:x.hwid?1:0}))})}
 const id='a'+day()+'_'+m.nama,c=D.absen[id]||{},now=new Date().toTimeString().slice(0,5);
 if(a==='absen_in'){if(c.jm)no('Sudah absen masuk.');D.absen[id]={id,tgl:day(),n:m.nama,s:'HADIR',jm:now,jp:'',note:'Absen demo'}}
 if(a==='absen_out'){if(!c.jm||c.jp)no('Absen pulang tidak bisa.');c.jp=now}
 const x=D.absen[id]||{};const info={tek:m.nama,tgl:day(),now,s:x.s||'',jm:x.jm||'',jp:x.jp||'',wajib:false,lokOk:false,radius:100,jamMasuk:'09:00',jamPulang:'',telat:0};return done({msg:'Absen tercatat '+now,info})}
const F=window.fetch;window.fetch=async(u,o)=>{if(!String(u).startsWith(URL_))return F(u,o);let j;try{j=run(JSON.parse(o.body))}catch(e){j={ok:false,err:e.err||String(e),code:e.code||'',auth:!!e.auth}}return new Response(JSON.stringify(j))};
const S=[["0. Pasang dari nol (aplikasi asli)", ["Buat Google Sheet baru, buka Ekstensi → Apps Script.", "Tempel Code.gs dan appsscript.json dari paket, ganti ADMIN_PASSWORD_AWAL, simpan.", "Pilih fungsi setupAwal → Run → izinkan akses.", "Deploy → New deployment → Web app. Execute as: Me. Access: Anyone. Salin URL /exec.", "Isi URL dan nomor WA admin di config.js, upload semua file ke GitHub Pages, buka di Chrome → Tambahkan ke layar utama.", "Di demo, langkah ini tidak perlu."]], ["1. Daftar akun toko baru", ["Keluar dari akun contoh (menu Akun), buka tab Daftar baru.", "Isi nama, Gmail contoh, No WA, password minimal 6 karakter.", "Akun berstatus PENDING sampai disetujui admin."]], ["2. Admin menyetujui", ["Buka Panel Admin, password admin123.", "Tekan Setujui & buat key.", "OK = toko baru dengan database sendiri (pendaftar jadi OWNER). Batal = gabung ke Toko utama sebagai kasir.", "Salin KEY pada kartu member. Tombol WA hanya contoh di demo."]], ["3. Aktivasi dan login", ["Kembali ke aplikasi, masuk dengan Gmail, No WA, password.", "Masukkan KEY dari admin, tekan aktifkan. Aplikasi terkunci ke HWID perangkat ini."]], ["4. Atur toko (OWNER)", ["Menu → Atur: nama toko, alamat, kertas nota, komisi teknisi, zakat, garansi.", "Menu → Stok: tombol + Barang atau Muat stok awal dari Excel."]], ["5. Buat nota (Kasir)", ["Isi nama dan No WA pelanggan.", "Pilih layanan, isi tipe HP, biaya, modal part, teknisi. Tombol Dari stok mengurangi stok otomatis.", "Pilih CASH atau TF, simpan, cetak."]], ["6. Alur unit", ["Menu Unit: ubah status Dicek → Konfirmasi → Proses → Selesai → Diambil.", "Tombol WA memberi kabar pelanggan; Cetak membuat nota."]], ["7. Uang dan laporan", ["Keluar: catat pengeluaran. Kas: tutup kas harian. Utang: hutang dan piutang.", "Laporan: total, clean margin, zakat, ekspor CSV. Pajak: pantau omzet setahun."]], ["8. Tim dan gaji (OWNER)", ["Menu Tim: tata tertib, gaji dan slip, absensi, kasbon."]], ["9. Akun member (karyawan)", ["Pemilik menambah akun karyawan di menu Atur, lalu karyawan membuat password di Daftar baru.", "Contoh siap pakai: tombol Masuk akun member.", "Member melihat Dashboard: absen masuk/pulang, hak gaji, komisi. Menu pemilik tersembunyi."]], ["10. Panel admin", ["Cari dan saring member, + Member, Edit.", "Perpanjang +30/+90 hari; Blokir memutus akses saat sinkron.", "Reset HWID untuk ganti HP, ganti password, hapus, buat toko, backup."]]];
const Q={o:['owner@demo.com','081200000001'],k:['kasir@demo.com','081200000002'],t:['teknisi@demo.com','081200000003']};
addEventListener('DOMContentLoaded',()=>{const adm=!!document.getElementById('vLogin'),b=document.createElement('button'),d=document.createElement('dialog');
 b.textContent=innerWidth<=820?'📘':'📘 Demo';b.title='Panduan demo';b.style.cssText='position:fixed;right:10px;bottom:calc(72px + env(safe-area-inset-bottom));z-index:50;background:#f59e0b;color:#111;border:0;border-radius:99px;padding:8px 12px;min-height:0;opacity:.92;font-weight:700';
 d.style.cssText='width:min(560px,94vw);max-height:85vh;overflow:auto;border-radius:16px;border:0;padding:16px';
 d.innerHTML='<h3>Simulasi v2.4 — data tiruan</h3><p>Password akun contoh: demo123. Admin: admin123.</p><p><button data-q="o">Masuk akun toko</button> <button data-q="k">Masuk kasir</button> <button data-q="t">Masuk teknisi</button> <button data-q="a">'+(adm?'Ke aplikasi kasir':'Panel Admin')+'</button> <button data-q="r">Ulang dari nol</button></p>'+S.map((s,i)=>`<details ${i<2?'open':''}><summary><b>${s[0]}</b></summary><ol>${s[1].map(x=>'<li>'+x+'</li>').join('')}</ol></details>`).join('')+'<p><button data-q="x">Tutup</button></p>';
 document.body.append(b,d);b.onclick=()=>d.showModal();
 d.onclick=e=>{const q=e.target.dataset.q;if(!q)return;if(q==='x')return d.close();if(q==='a')return location.href=adm?'demo.html':'demo-admin.html';
  if(q==='r'){['db3','kp_sess','kp_login','kp_data_owner@demo.com','kp_data_kasir@demo.com'].forEach(k=>localStorage.removeItem(k));return location.reload()}
  if(adm){localStorage.setItem('quick',q);return location.href='demo.html'}go(q)};
 const go=q=>{d.close();localStorage.removeItem('kp_sess');localStorage.setItem('quick',q);location.reload()};
 const q=!adm&&localStorage.getItem('quick');if(q){localStorage.removeItem('quick');localStorage.removeItem('kp_sess');setTimeout(()=>{const f=document.getElementById('fLogin');lEmail.value=Q[q][0];lWa.value=Q[q][1];lPass.value='demo123';f.requestSubmit()},300)}
 else if(!adm&&!localStorage.getItem('seen')){localStorage.setItem('seen','1');d.showModal()}})})();
