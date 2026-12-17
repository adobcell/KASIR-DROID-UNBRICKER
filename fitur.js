/* Tutup kas server, persetujuan owner, klaim garansi, unit menginap, riwayat pelanggan, stok menipis */
(()=>{const role=()=>S.sess?.member?.role||'',own=()=>role()==='OWNER',hari=t=>Math.floor((new Date(todayStr()+'T12:00')-new Date(t+'T12:00'))/864e5);
const nota=()=>Object.values(S.data.notas),tot=n=>(n.items||[]).reduce((q,i)=>q+(+i.biaya||0),0),B=(g,id,t)=>`<button class="sm" data-g="${g}" data-id="${esc(id||'')}">${t}</button>`;
const rows=async t=>(await call({a:'x_list'})).rows.filter(r=>r.tipe===t);
const run=async f=>{try{await f()}catch(e){toast(e.message)}};
/* 1. tutup kas tersimpan di server */
let tm;const kirim=async()=>{const p=LS.get('kp_kaspend',null);if(!p||!S.sess||p.email!==S.sess.member.email)return;try{await call({a:'x_kas',tgl:p.tgl,data:p.data});if(JSON.stringify(LS.get('kp_kaspend',null))===JSON.stringify(p))LS.del('kp_kaspend')}catch(e){}};
const set0=LS.set;LS.set=(k,v)=>{set0(k,v);if(!S.sess||!String(k).startsWith('kp_kas_'))return;clearTimeout(tm);tm=setTimeout(()=>{const K=V.kas.calc(),f=v.fisik===''||v.fisik==null?null:rpNum(String(v.fisik)),awal=rpNum(String(v.awal||0))||0;
set0('kp_kaspend',{email:S.sess.member.email,tgl:kasD,data:{awal,masuk:K.inC,tf:K.inT,keluar:K.outC,fisik:f,selisih:f==null?null:f-(awal+K.inC-K.outC)}});kirim()},1200)};
addEventListener('online',kirim);
const rekap=()=>run(async()=>{const r=(await rows('kas')).sort((a,b)=>b.ref.localeCompare(a.ref));dialog('<h3>Tutup kas semua staf</h3>'+(r.map(x=>{const d=x.data;return`<p style="border-bottom:1px solid var(--line)"><b>${fmtTgl(x.ref)} • ${esc(x.email)}</b><br>Modal ${rp(d.awal)} • Cash ${rp(d.masuk)} • TF ${rp(d.tf)} • Keluar ${rp(d.keluar)}<br>Fisik ${d.fisik==null?'belum diisi':rp(d.fisik)} • <b style="color:${d.selisih?'#dc2626':'inherit'}">Selisih ${d.selisih==null?'-':rp(d.selisih)}</b></p>`}).join('')||'<p>Belum ada data.</p>'))});
/* 2. persetujuan owner */
const ajukan=id=>{const n=S.data.notas[id];dialog(`<h3>Ajukan ke owner — ${esc(n.no)}</h3><label>Jenis</label><select id="mJ"><option value="diskon">Diskon</option><option value="batal">Batalkan nota</option></select><label>Nominal diskon</label><input id="mN" inputmode="numeric"><label>Alasan</label><input id="mA" maxlength="120"><button class="pri" id="mK">Kirim</button>`,d=>$('#mK').onclick=()=>run(async()=>{const jenis=$('#mJ').value,nom=rpNum($('#mN').value),alasan=$('#mA').value.trim();if(!alasan)throw Error('Isi alasan');if(jenis==='diskon'&&!(nom>0&&nom<=tot(n)))throw Error('Nominal diskon tidak sesuai');await sync();await call({a:'x_minta',ref:id,data:{jenis,nom,alasan,no:n.no,nama:n.nama}});d.close();toast('Terkirim, menunggu owner')}))};
const setuju=()=>run(async()=>{const r=(await rows('minta')).filter(x=>x.status==='MENUNGGU');dialog('<h3>Menunggu persetujuan</h3>'+(r.map(x=>`<p><b>${esc(x.data.no)} • ${esc(x.data.nama||'-')}</b><br>${x.data.jenis==='batal'?'Batalkan nota':'Diskon '+rp(x.data.nom)} — ${esc(x.data.alasan)}<br><small>${esc(x.email)}</small><br><button class="pri sm" data-p="1" data-id="${x.id}">Setujui</button> <button class="sm" data-p="0" data-id="${x.id}">Tolak</button></p>`).join('')||'<p>Tidak ada pengajuan.</p>'),d=>d.querySelectorAll('[data-p]').forEach(b=>b.onclick=()=>run(async()=>{b.disabled=true;await sync();await call({a:'x_putus',id:b.dataset.id,ok:+b.dataset.p});await sync();d.close();toast('Keputusan disimpan');hitung();setuju()})))});
const hitung=async()=>{const b=$('#bel');if(!b||!own())return;try{const n=(await rows('minta')).filter(x=>x.status==='MENUNGGU').length;b.textContent='🔔'+(n||'')}catch(e){}};
/* 3. klaim garansi */
const sisaG=n=>n.st==='Diambil'&&n.war>0?n.war-hari(n.pick||n.done||n.tgl):-1;
const klaim=id=>{const n=S.data.notas[id];go('kasir');form=newForm();Object.assign(form,{nama:n.nama,hp:n.hp,klaim:1,ket:'Klaim garansi nota '+n.no});Object.assign(form.items[0],{tipe:devOf(n),svc:'KLAIM GARANSI',biaya:0});fillForm();toast('Sisa garansi '+sisaG(n)+' hari')};
/* 4. unit menginap */
const inap=()=>run(async()=>{const log=await rows('ingat'),r=nota().filter(n=>['Selesai','Dibatalkan'].includes(n.st)).map(n=>[hari(n.done||n.tgl),n]).filter(x=>x[0]>=7).sort((a,b)=>b[0]-a[0]);
dialog('<h3>Unit menginap (7 hari ke atas)</h3>'+(r.map(([h,n])=>{const l=log.filter(x=>x.ref===n.id).pop();return`<p style="border-bottom:1px solid var(--line)"><b style="color:${h>30?'#dc2626':'#d97706'}">${h} hari${h>30?' • LEWAT 30':''}</b><br>${esc(n.no)} • ${esc(n.nama||'-')} • ${esc(devOf(n))}<br><small>${l?'Diingatkan '+esc(l.waktu):'Belum pernah diingatkan'}</small><br>${n.hp&&role()!=='TEKNISI'?`<button class="sm" data-w="${n.id}">Ingatkan via WA</button>`:''}</p>`}).join('')||'<p>Tidak ada.</p>'),d=>d.querySelectorAll('[data-w]').forEach(b=>b.onclick=()=>{window.open(waCust(S.data.notas[b.dataset.w]));run(async()=>{await call({a:'x_ingat',ref:b.dataset.w,data:{}});b.textContent='✓ Tercatat'})}))});
/* 5 & 6 + tombol */
const riwayat=()=>{const h=normWa($('#fHp').value),r=h.length>=10?nota().filter(n=>normWa(n.hp)===h).sort((a,b)=>b.tgl.localeCompare(a.tgl)):[];let e=$('#fHist');if(!e){$('#fHp').insertAdjacentHTML('afterend','<small id="fHist" class="mut" style="display:block"></small>');e=$('#fHist')}
const t=r.length?`${r.length}x servis sebelumnya: `+r.slice(0,3).map(n=>`${fmtTgl(n.tgl)} ${devOf(n)} (${(n.items[0]||{}).svc||'-'})`).join('; '):'';if(e.textContent!==t)e.textContent=t};
document.addEventListener('input',e=>{if(e.target.id==='fHp')riwayat()});
document.addEventListener('click',e=>{if(e.target.id==='cSave'&&$('#cMin'))S.data.cfg={...(S.data.cfg||{}),stokMin:+$('#cMin').value||0}},true);
const top=(id,h)=>{if(!$('#'+id))$('#main').insertAdjacentHTML('afterbegin',`<div id="${id}" class="row noprint" style="margin-bottom:.6rem">${h}</div>`)};
const pasang=()=>{if(!S.sess)return;const t=S.tab,m=cfg().stokMin??2;
if(t==='kas'&&own())top('gKas',B('rekap','','📒 Tutup kas semua staf'));
if(t==='unit')top('gUnit',B('inap','','⏰ Unit menginap'));
if((t==='stok'||t==='kasir')&&role()!=='TEKNISI'){const l=Object.values(S.data.stok).filter(s=>+s.q<=m);if(l.length)top('gLow',`<div class="card" style="width:100%;border-color:#d97706">⚠️ Stok menipis: ${l.slice(0,6).map(s=>esc(s.n)+' ('+s.q+')').join(', ')}${l.length>6?` +${l.length-6} lainnya`:''}</div>`)}
if(t==='set'&&$('#cLama')&&!$('#cMin'))$('#cLama').parentNode.insertAdjacentHTML('afterend',`<div><label>Peringatan stok jika sisa ≤</label><input id="cMin" type="number" min="0" value="${m}"></div>`);
$$('#main [data-x=label]').forEach(b=>{if(b.dataset.g0)return;b.dataset.g0=1;const n=S.data.notas[b.dataset.id];if(!n)return;let h='';if(sisaG(n)>=0)h+=B('klaim',n.id,'Klaim');if(role()==='KASIR'&&!['Diambil','Dibatalkan'].includes(n.st))h+=B('ajukan',n.id,'Ajukan');if(h)b.insertAdjacentHTML('beforebegin',h+' ')})};
new MutationObserver(pasang).observe($('#main'),{childList:true,subtree:true});
document.addEventListener('click',e=>{const b=e.target.closest('[data-g]');if(!b)return;({rekap,inap,klaim:()=>klaim(b.dataset.id),ajukan:()=>ajukan(b.dataset.id),bel:setuju})[b.dataset.g]()});
const bel=()=>{const h=$('header');if(!h||!S.sess)return;if(!$('#bel'))$('#thBtn').insertAdjacentHTML('beforebegin','<button class="sm" id="bel" data-g="bel" title="Persetujuan">🔔</button>');$('#bel').classList.toggle('hide',!own());hitung();kirim()};
const g0=go;go=t=>{g0(t);pasang();bel()};pasang();bel()})();
