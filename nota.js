/* Nota & pesan WA: nomor disamarkan, merek HP, DP, kelengkapan unit */
(()=>{const BR=[[/redmi|poco|xiaomi|\bmi ?\d/i,'Xiaomi'],[/samsung|galaxy/i,'Samsung'],[/oppo|reno/i,'Oppo'],[/vivo|iqoo/i,'Vivo'],[/realme/i,'Realme'],[/iphone|ipad/i,'Apple'],[/infinix/i,'Infinix'],[/tecno/i,'Tecno'],[/itel/i,'Itel'],[/asus|rog/i,'Asus'],[/huawei/i,'Huawei'],[/nokia/i,'Nokia']];
const hpNama=t=>{const b=(BR.find(x=>x[0].test(t))||[])[1];return b&&!t.toLowerCase().includes(b.toLowerCase())?b+' '+t:t};
const unit=n=>devOf(n).split(' / ').filter(Boolean).map(hpNama).join(' / ')||'-';
const mask=h=>{let d=normWa(h);if(!d)return'';if(d.startsWith('62'))d='0'+d.slice(2);return d.length<8?'****':d.slice(0,4)+'****'+d.slice(-3)};
const info=n=>{const tot=(n.items||[]).reduce((q,i)=>q+(+i.biaya||0),0),a=(n.items||[])[0]||{},dp=+a.dp||0;return{tot,dp,sisa:Math.max(0,tot-dp),klk:a.klk||'',est:a.est||'',foto:a.foto||'',lm:a.lm||'',ttd:a.ttd||''}};
const svc=n=>(n.items||[]).filter(i=>!i.sys&&i.svc).map(i=>i.svc).join(', ')||'-';
const plus=(t,h)=>{const d=new Date(t+'T12:00');d.setDate(d.getDate()+h);return d.toLocaleDateString('sv')};
const SYARAT='Mohon ambil unit (selesai/batal) paling lambat 30 hari sejak kami kabari. Toko bukan tempat penitipan; lewat 30 hari, unit di luar tanggung jawab kami. Terima kasih.';

waCust=n=>{const hp=normWa(n.hp);if(!hp)return'';const c=cfg(),x=info(n),lk=lacakLink(n),st=n.st||'Diterima';
const [ik,judul,buka]={Diterima:['📥','Unit sudah kami terima','Unit Kakak sudah kami terima dengan baik.'],Dikerjakan:['🔧','Unit sedang dikerjakan','Unit Kakak sedang kami kerjakan, mohon ditunggu ya.'],'Menunggu konfirmasi':['⏳','Menunggu konfirmasi Kakak','Mohon konfirmasi biaya di bawah sebelum kami lanjutkan ya.'],Selesai:['✅','Unit sudah selesai','Kabar baik! Unit Kakak sudah selesai dan siap diambil. 🎉'],Diambil:['🤝','Unit sudah diserahkan','Unit sudah Kakak terima. Semoga awet ya!'],Dibatalkan:['❌','Pengerjaan dibatalkan','Mohon maaf, pengerjaan dibatalkan. Unit Kakak bisa diambil di toko.']}[st]||['ℹ️','Info unit',''];
const L=[`*${c.toko}*`,`${ik} *${judul}*`,'',`Halo Kak ${n.nama||''} 👋`,st==='Selesai'&&n.done&&n.done<plus(todayStr(),-6)?`Kami ingin mengingatkan dengan hormat, unit Kakak sudah selesai sejak ${fmtTgl(n.done)} dan masih menunggu di toko.`:buka,'',`🧾 No. Nota: ${n.no}`,`📅 Masuk: ${fmtTgl(n.tgl)}`,`📞 No. WA: ${mask(n.hp)}`,`📱 HP: ${unit(n)}`,`🛠️ Layanan: ${svc(n)}`,x.klk?`🎒 Kelengkapan: ${x.klk}`:0,x.est&&!['Selesai','Diambil','Dibatalkan'].includes(st)?`🗓️ Estimasi selesai: ${fmtTgl(x.est)}`:0,'',`💰 Total: ${rp(x.tot)}`,x.dp?`💵 DP: ${rp(x.dp)}`:0,x.dp?`📌 Sisa: ${rp(x.sisa)}`:0,n.war>0?`🛡️ Garansi: ${n.war} hari`:0,lk?`\n🔎 Lacak status:\n${lk}`:0,
['Selesai','Dibatalkan','Diterima'].includes(st)?`\n📌 *Info pengambilan unit* 🙏\nSupaya unit Kakak tetap aman, mohon diambil paling lambat *30 hari* setelah kami kabari${n.done?` (sebelum ${fmtTgl(plus(n.done,30))})`:''}, baik unit yang sudah selesai maupun yang batal.\nToko kami bukan tempat penitipan barang, sehingga setelah lewat 30 hari, unit yang masih di toko tidak lagi menjadi tanggung jawab kami.\nKalau belum sempat mengambil, kabari kami dulu ya, Kak. Terima kasih atas pengertiannya 😊`:0,c.alamat?`\n📍 ${c.alamat}`:0,'',`Terima kasih sudah mempercayakan HP Kakak kepada kami 🙏😊`];
return'https://api.whatsapp.com/send?phone='+hp+'&text='+encodeURIComponent(L.filter(v=>v===''||v).join('\n'))};

const rowsN=n=>{const x=info(n);return[['Tanggal',fmtTgl(n.tgl)],['Nama',n.nama||'-'],n.hp&&['No WA',mask(n.hp)],['HP',unit(n)],x.klk&&['Aksesori',x.klk],n.ket&&['Ket',n.ket],x.est&&['Estimasi',fmtTgl(x.est)],['Bayar',n.metode]].filter(Boolean)};
const totN=n=>{const x=info(n);return[['TOTAL',rp(x.tot)],x.dp&&['DP',rp(x.dp)],x.dp&&['SISA',rp(x.sisa)]].filter(Boolean)};
const CSS=w=>`<style>@page{margin:3mm}body{font:12px/1.45 system-ui,Arial,sans-serif;width:${w};margin:0 auto;color:#000}h1{font-size:17px;margin:0}.c{text-align:center}h4{margin:8px 0 3px;border-bottom:1.5px solid #000;font-size:11px}table{width:100%;border-collapse:collapse}td{vertical-align:top;padding:1px 0;overflow-wrap:anywhere}.r{text-align:right}.no{border:2px solid #000;text-align:center;font-weight:800;font-size:15px;margin:6px 0;padding:3px}.t{font-size:15px;font-weight:800;border-top:2px solid #000;margin-top:4px}.s{font-size:10px}.ttd td{width:50%;text-align:center;padding-top:6px}.ttd div{height:42px;border-bottom:1px solid #000;margin:0 8px 2px}</style>`;
const tb=(a,cl='')=>`<table class="${cl}">`+a.map(r=>`<tr><td>${esc(r[0])}</td><td class="r">${esc(r[1])}</td></tr>`).join('')+'</table>';
const ttd=(a,b,na,nb,ia,ib)=>`<table class="ttd"><tr><td>${a}<div>${ia?`<img src="${ia}" style="max-height:40px;max-width:100%">`:''}</div>${esc(na||'')}</td><td>${b}<div>${ib?`<img src="${ib}" style="max-height:40px;max-width:100%">`:''}</div>${esc(nb||'')}</td></tr></table>`;
const page=(isi,extra='')=>{const c=cfg();return`<html><head><meta charset="utf-8">${CSS(c.kertas==='A5'?'136mm':c.kertas==='80'?'72mm':'48mm')}${extra}</head><body>${isi}</body></html>`};

const test0=escposNota;
escposNota=(n,test)=>{if(test)return test0(n,test);const c=cfg(),W=c.kertas==='80'?48:32,o=[],raw=(...b)=>o.push(...b);
const enc=v=>String(v??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^\x20-\x7e]/g,'');
const ln=v=>{let t=enc(v);do{let k=t.length>W?t.lastIndexOf(' ',W):t.length;if(k<W/3)k=Math.min(W,t.length);for(const ch of t.slice(0,k))o.push(ch.charCodeAt(0));o.push(10);t=t.slice(k).trim()}while(t)};
const lr=(a,b)=>{a=enc(a);b=enc(b);const s=W-a.length-b.length;if(s>0)ln(a+' '.repeat(s)+b);else{ln(a);ln('  '+b)}},sep=()=>ln('-'.repeat(W));
raw(27,64,27,97,1,27,69,1);ln(c.toko);raw(27,69,0);if(c.alamat)ln(c.alamat);if(c.telp)ln('Telp/WA: '+c.telp);sep();raw(27,97,0);
rowsN(n).forEach(r=>lr(...r));sep();(n.items||[]).forEach(i=>lr(i.svc||i.tipe,rp(i.biaya)));sep();raw(27,69,1);totN(n).forEach(r=>lr(...r));raw(27,69,0);
if(n.war>0)ln('Garansi '+n.war+' hari');sep();raw(27,97,1);ln('Bawa nota ini saat ambil unit');raw(27,97,0);ln(SYARAT);raw(10);const RA=TTD.raster(info(n).ttd),RB=TTD.raster(TTD.mine());if(RA||RB){raw(27,97,1);[['Pelanggan',RA,n.nama],['Petugas',RB,(n.items||[])[0]?.tek]].forEach(([l,r,nm])=>{ln(l);r?raw(...r,10):raw(10,10,10);ln('('+(nm||'..........')+')');raw(10)})}else{lr('Pelanggan','Petugas');raw(10,10,10);lr('(..........)','(..........)');raw(27,97,1)};if(c.footer)ln(c.footer);
const lk=lacakLink(n);if(lk&&prnQr()){const d=[...lk].map(ch=>ch.charCodeAt(0)&127),L=d.length+3;ln('Scan untuk lacak status unit');raw(29,40,107,4,0,49,65,50,0,29,40,107,3,0,49,67,W>32?7:6,29,40,107,3,0,49,69,49,29,40,107,L&255,L>>8,49,80,48,...d,29,40,107,3,0,49,81,48,10)}
raw(10,10,10);if(W>32)raw(29,86,66,0);return Uint8Array.from(o)};

printNotaBrowser=n=>{if(!n)return;const c=cfg(),lk=lacakLink(n),tek=(n.items||[])[0]?.tek;
printHtml(page(`<div class="c"><h1>${esc(c.toko)}</h1>${esc(c.alamat||'')}${c.telp?`<br>WA: ${esc(c.telp)}`:''}</div><div class="no">NOTA SERVIS<br>${esc(n.no)}</div>${tb(rowsN(n))}<h4>Rincian layanan</h4>${tb((n.items||[]).map(i=>[i.svc||i.tipe,rp(i.biaya)]))}<div class="t">${tb(totN(n))}</div>${n.war>0?`<p class="c"><b>Garansi ${n.war} hari</b></p>`:''}<h4>Ketentuan</h4><div class="s">1. Bawa nota ini saat mengambil unit.<br>2. ${SYARAT}<br>${esc(c.footer||'')}</div>${ttd('Pelanggan','Petugas',n.nama,tek,info(n).ttd,window.TTD?.mine())}${lk&&window.qrSvg?`<div class="c s">${qrSvg(lk,100)}<br>Scan untuk lacak status</div>`:''}`))};

const label=async n=>{const x=info(n),r=[n.nama||'-',mask(n.hp),unit(n),svc(n),x.klk].filter(Boolean);
if(prnMode()==='bt'){const e=t=>[...String(t).replace(/[^\x20-\x7e]/g,'')].map(c=>c.charCodeAt(0));try{await btPrintBytes(Uint8Array.from([27,64,27,97,1,29,33,1,...e(n.no),10,29,33,0,...r.flatMap(t=>[...e(t.slice(0,32)),10]),10,10,10]));return}catch(err){toast(btMsg(err))}}
printHtml(page(`<div class="no">${esc(n.no)}</div><div class="c">${r.map(esc).join('<br>')}</div>`))};

slipHtml=(r,ym)=>{const c=cfg(),pot=r.pot+r.plan;return`${CSS('136mm')}<div style="page-break-inside:avoid;border:1.5px solid #000;border-radius:8px;padding:12px;margin-bottom:14px"><div class="c"><h1>${esc(c.toko)}</h1>SLIP GAJI KARYAWAN — ${ym2name(ym)}</div><h4>${esc(r.n)}</h4>${tb([['Gaji pokok',rp(r.pokok)],['Tunjangan kerja',rp(r.tunj)],[`Bonus pengerjaan (${r.unit} item)`,rp(r.bp)],['Bonus margin',rp(r.bm)],[`Uang absensi (${r.ok}/4 minggu)`,rp(r.ab)],['Jumlah hak',rp(r.total)],['Potongan kasbon','- '+rp(pot)]])}<div class="t">${tb([['DITERIMA',rp(r.net)]])}</div>${r.kas?`<div class="s">Sisa kasbon: ${rp(r.kas)}</div>`:''}<p>Dengan tanda tangan ini, gaji di atas sudah saya terima lengkap.<br>Tanggal terima: ____ / ____ / ______</p>${ttd('Diserahkan oleh','Diterima oleh','Pemilik',r.n)}</div>`};
const serah=()=>{const R=payroll(S.ym).rows;printHtml(`<html><head><meta charset="utf-8">${CSS('180mm')}<style>.g td,.g th{border:1px solid #000;padding:6px;height:38px}</style></head><body><div class="c"><h1>${esc(cfg().toko)}</h1><b>SERAH TERIMA GAJI — TUTUP BUKU ${ym2name(S.ym)}</b></div><br><table class="g"><tr><th>No</th><th>Nama</th><th>Diterima</th><th>Tanggal</th><th>Tanda tangan</th></tr>${R.map((r,i)=>`<tr><td>${i+1}</td><td>${esc(r.n)}</td><td class="r">${rp(r.net)}</td><td></td><td></td></tr>`).join('')}<tr><td colspan="2"><b>Total</b></td><td class="r"><b>${rp(R.reduce((q,r)=>q+r.net,0))}</b></td><td colspan="2"></td></tr></table><p>Gaji bulan ini telah diserahkan dan diterima oleh seluruh staf yang menandatangani di atas.</p>${ttd('Pemilik','Saksi')}</body></html>`)};

/* foto unit */
const kecil=f=>new Promise((ok,no)=>{const i=new Image();i.onload=()=>{const k=Math.min(1,900/Math.max(i.width,i.height)),c=document.createElement('canvas');c.width=i.width*k;c.height=i.height*k;c.getContext('2d').drawImage(i,0,0,c.width,c.height);URL.revokeObjectURL(i.src);ok(c.toDataURL('image/jpeg',.6))};i.onerror=no;i.src=URL.createObjectURL(f)});
const ids=()=>String(form.foto||'').split(',').filter(Boolean);
const upload=async e=>{const fm=form;for(const f of [...e.target.files].slice(0,3-ids().length)){$('#fFt').textContent='Mengunggah…';try{const r=await call({a:'foto_simpan',data:await kecil(f)});fm.foto=[...String(fm.foto||'').split(',').filter(Boolean),r.id].join(',')}catch(err){toast('Foto gagal: '+err.message)}}e.target.value='';$('#fFt').textContent=ids().length+' foto tersimpan'};
const lihat=async n=>{const L=info(n).foto.split(',').filter(Boolean);if(!L.length)return toast('Nota ini belum ada foto');toast('Memuat foto…');try{const im=[];for(const id of L)im.push((await call({a:'foto_ambil',id})).data);dialog(`<h3>Foto unit ${esc(n.no)}</h3>`+im.map(d=>`<img src="${d}" style="width:100%;border-radius:8px;margin-bottom:8px">`).join(''))}catch(e){toast(e.message)}};

/* tombol tambahan */
document.addEventListener('click',e=>{const b=e.target.closest('[data-x]');if(!b)return;const n=S.data.notas[b.dataset.id];if(b.dataset.x==='label')label(n);else if(b.dataset.x==='foto')lihat(n);else serah()});
const pasang=()=>{$$('#main [data-act="edit"][data-id],#main [data-a="edit"][data-id]').forEach(b=>{if(b.dataset.x0||b.closest('.lap'))return;b.dataset.x0=1;b.insertAdjacentHTML('beforebegin',`<button class="sm" data-x="label" data-id="${b.dataset.id}">Label</button> <button class="sm" data-x="foto" data-id="${b.dataset.id}">Foto</button> `)});
const p=$('#main [data-prnall]');if(p&&!$('#main [data-x=serah]'))p.insertAdjacentHTML('afterend',' <button class="sm noprint" data-x="serah">Cetak serah terima</button>')};
new MutationObserver(pasang).observe($('#main'),{childList:true,subtree:true});

/* DP masuk kas pada tanggal nota, sisanya saat unit diambil */
const calc0=V.kas.calc;V.kas.calc=()=>{const K=calc0(),d=kasD,amt=new Map();let inC=0,inT=0;const ns=[];
Object.values(S.data.notas).forEach(n=>{const x=info(n);if(n.st==='Dibatalkan'&&!x.dp)return;const ev=x.dp?[[n.tgl,Math.min(x.dp,x.tot),n.metode],n.st==='Diambil'&&[n.pick,x.sisa,x.lm||n.metode]]:[[n.tgl,x.tot,n.metode]];
ev.forEach(v=>{if(!v||v[0]!==d)return;if(!amt.has(n))ns.push(n);amt.set(n,(amt.get(n)||0)+v[1]);v[2]==='TF'?inT+=v[1]:inC+=v[1]})});
return{...K,ns,inC,inT,tot:n=>amt.get(n)||0}};
const st0=setStatus;setStatus=(id,st)=>{const n=S.data.notas[id],x=n&&info(n);if(!(st==='Diambil'&&x.dp&&x.sisa))return st0(id,st);
dialog(`<h3>Pelunasan ${rp(x.sisa)}</h3><p>Dibayar lewat apa?</p><div class="row"><button class="pri grow" data-l="CASH">CASH</button><button class="grow" data-l="TF">TF</button></div>`,d=>d.querySelectorAll('[data-l]').forEach(b=>b.onclick=()=>{n.items[0].lm=b.dataset.l;d.close();st0(id,st)}))};

const fill0=fillForm;fillForm=()=>{fill0();const k=$('#fKet');if(!k)return;
if(!$('#fDp')){k.closest('.grid').insertAdjacentHTML('afterend',`<div class="grid g2" style="margin-top:.7rem"><div><label>DP / uang muka</label>${rpIn('id="fDp"')}</div><div><label>Kelengkapan & kondisi unit</label><input id="fKlk" maxlength="120" placeholder="mis. SIM, casing, layar retak"></div><div><label>Estimasi selesai</label><input type="date" id="fEst"></div><div><label>Foto kondisi unit (maks. 3)</label><input type="file" id="fFoto" accept="image/*" multiple><small class="mut" id="fFt"></small></div></div>`);$('#fEst').addEventListener('input',e=>form.est=e.target.value);$('#fFoto').addEventListener('change',upload);
$('#fDp').addEventListener('input',e=>form.dp=rpNum(e.target.value));$('#fKlk').addEventListener('input',e=>form.klk=e.target.value)}
$('#fDp').value=form.dp?(+form.dp).toLocaleString('id-ID'):'';$('#fKlk').value=form.klk||'';$('#fEst').value=form.est||'';$('#fFt').textContent=ids().length?ids().length+' foto tersimpan':''};
let X=null;const eq=enqueue;enqueue=op=>{if(X&&op.t==='nota'&&op.v&&op.v.items?.[0])Object.assign(op.v.items[0],X);eq(op)};
const sv=saveNota;saveNota=(p,w)=>{X={dp:rpNum($('#fDp')?.value||''),klk:($('#fKlk')?.value||'').trim(),est:$('#fEst')?.value||'',foto:form.foto||'',lm:form.lm||''};try{sv(p,w)}finally{X=null}};
const ed=editNota;editNota=id=>{ed(id);const a=S.data.notas[id]?.items?.[0]||{};Object.assign(form,{dp:a.dp||0,klk:a.klk||'',est:a.est||'',foto:a.foto||'',lm:a.lm||''});fillForm()};
if($("#fKet"))fillForm()})();
