/* Nota & pesan WA: nomor disamarkan, merek HP, DP, kelengkapan unit */
(()=>{const BR=[[/redmi|poco|xiaomi|\bmi ?\d/i,'Xiaomi'],[/samsung|galaxy/i,'Samsung'],[/oppo|reno/i,'Oppo'],[/vivo|iqoo/i,'Vivo'],[/realme/i,'Realme'],[/iphone|ipad/i,'Apple'],[/infinix/i,'Infinix'],[/tecno/i,'Tecno'],[/itel/i,'Itel'],[/asus|rog/i,'Asus'],[/huawei/i,'Huawei'],[/nokia/i,'Nokia']];
const hpNama=t=>{const b=(BR.find(x=>x[0].test(t))||[])[1];return b&&!t.toLowerCase().includes(b.toLowerCase())?b+' '+t:t};
const unit=n=>devOf(n).split(' / ').filter(Boolean).map(hpNama).join(' / ')||'-';
const mask=h=>{let d=normWa(h);if(!d)return'';if(d.startsWith('62'))d='0'+d.slice(2);return d.length<8?'****':d.slice(0,4)+'****'+d.slice(-3)};
const info=n=>{const tot=(n.items||[]).reduce((q,i)=>q+(+i.biaya||0),0),a=(n.items||[])[0]||{},dp=+a.dp||0;return{tot,dp,sisa:Math.max(0,tot-dp),klk:a.klk||''}};
const svc=n=>(n.items||[]).filter(i=>!i.sys&&i.svc).map(i=>i.svc).join(', ')||'-';

waCust=n=>{const hp=normWa(n.hp);if(!hp)return'';const c=cfg(),x=info(n),lk=lacakLink(n);
const st={Diterima:['📥','Unit sudah kami terima'],Dikerjakan:['🔧','Unit sedang dikerjakan'],'Menunggu konfirmasi':['⏳','Mohon konfirmasi biaya sebelum kami lanjutkan'],Selesai:['✅','Unit sudah selesai dan siap diambil'],Diambil:['🤝','Unit sudah diserahkan'],Dibatalkan:['❌','Pengerjaan dibatalkan, unit bisa diambil']}[n.st||'Diterima']||['ℹ️','Info unit'];
const L=[`*${c.toko}*`,`${st[0]} *${st[1]}*`,'',`Halo Kak ${n.nama||''} 👋`,'',`🧾 No. Nota: ${n.no}`,`📅 Tanggal: ${fmtTgl(n.tgl)}`,`👤 Nama: ${n.nama||'-'}`,`📞 No. WA: ${mask(n.hp)}`,`📱 HP: ${unit(n)}`,`🛠️ Layanan: ${svc(n)}`,x.klk?`🎒 Kelengkapan: ${x.klk}`:0,'',`💰 Total: ${rp(x.tot)}`,x.dp&&`💵 DP: ${rp(x.dp)}`,x.dp&&`📌 Sisa: ${rp(x.sisa)}`,n.war>0&&`🛡️ Garansi: ${n.war} hari`,lk?`\n🔎 Lacak status:\n${lk}`:0,c.alamat?`\n📍 ${c.alamat}`:0,'',`Terima kasih sudah mempercayakan HP Kakak kepada kami 🙏`];
return'https://api.whatsapp.com/send?phone='+hp+'&text='+encodeURIComponent(L.filter(v=>v===''||v).join('\n'))};

const rowsN=n=>[['No',n.no],['Tanggal',fmtTgl(n.tgl)],['Nama',n.nama||'-'],n.hp&&['No WA',mask(n.hp)],['HP',unit(n)],['Bayar',n.metode]].filter(Boolean);
const totN=n=>{const x=info(n);return[['TOTAL',rp(x.tot)],x.dp&&['DP',rp(x.dp)],x.dp&&['SISA',rp(x.sisa)]].filter(Boolean)};

const test0=escposNota;
escposNota=(n,test)=>{if(test)return test0(n,test);const c=cfg(),W=c.kertas==='80'?48:32,o=[],raw=(...b)=>o.push(...b);
const enc=v=>String(v??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^\x20-\x7e]/g,'');
const ln=v=>{let t=enc(v);do{let k=t.length>W?t.lastIndexOf(' ',W):t.length;if(k<W/3)k=Math.min(W,t.length);for(const ch of t.slice(0,k))o.push(ch.charCodeAt(0));o.push(10);t=t.slice(k).trim()}while(t)};
const lr=(a,b)=>{a=enc(a);b=enc(b);const s=W-a.length-b.length;if(s>0)ln(a+' '.repeat(s)+b);else{ln(a);ln('  '+b)}},sep=()=>ln('-'.repeat(W));
raw(27,64,27,97,1,27,69,1);ln(c.toko);raw(27,69,0);if(c.alamat)ln(c.alamat);if(c.telp)ln('Telp/WA: '+c.telp);sep();raw(27,97,0);
rowsN(n).forEach(r=>lr(...r));sep();(n.items||[]).forEach(i=>lr(i.svc||i.tipe,rp(i.biaya)));sep();raw(27,69,1);totN(n).forEach(r=>lr(...r));raw(27,69,0);
const k=info(n).klk;if(k)ln('Kelengkapan: '+k);if(n.ket)ln('Ket: '+n.ket);if(n.war>0)ln('Garansi '+n.war+' hari');sep();raw(27,97,1);ln('Bawa nota ini saat ambil unit');if(c.footer)ln(c.footer);
const lk=lacakLink(n);if(lk&&prnQr()){const d=[...lk].map(ch=>ch.charCodeAt(0)&127),L=d.length+3;ln('Scan untuk lacak status unit');raw(29,40,107,4,0,49,65,50,0,29,40,107,3,0,49,67,W>32?7:6,29,40,107,3,0,49,69,49,29,40,107,L&255,L>>8,49,80,48,...d,29,40,107,3,0,49,81,48,10)}
raw(10,10,10);if(W>32)raw(29,86,66,0);return Uint8Array.from(o)};

printNotaBrowser=n=>{if(!n)return;const c=cfg(),w=c.kertas==='A5'?'148mm':c.kertas==='80'?'72mm':'48mm',lk=lacakLink(n),x=info(n),
tb=a=>'<table>'+a.map(r=>`<tr><td>${esc(r[0])}</td><td class="r">${esc(r[1])}</td></tr>`).join('')+'</table>';
printHtml(`<html><head><meta charset="utf-8"><title>Nota ${esc(n.no)}</title><style>@page{margin:4mm}body{font:${c.kertas==='A5'?'13px':'11px'}/1.4 monospace;width:${w};margin:0 auto;color:#000}h1{font-size:1.3em;margin:0}p,h1,.c{text-align:center;margin:0}hr{border:0;border-top:1px dashed #000;margin:5px 0}table{width:100%;border-collapse:collapse}td{vertical-align:top}.r{text-align:right}.b{font-weight:700}</style></head><body><h1>${esc(c.toko)}</h1><p>${esc(c.alamat||'')}</p>${c.telp?`<p>Telp/WA: ${esc(c.telp)}</p>`:''}<hr>${tb(rowsN(n))}<hr>${tb((n.items||[]).map(i=>[i.svc||i.tipe,rp(i.biaya)]))}<hr><div class="b">${tb(totN(n))}</div>${x.klk?`<p>Kelengkapan: ${esc(x.klk)}</p>`:''}${n.ket?`<p>${esc(n.ket)}</p>`:''}${n.war>0?`<p>Garansi ${n.war} hari</p>`:''}${lk&&window.qrSvg?`<div class="c">${qrSvg(lk,c.kertas==='A5'?120:100)}<div>Scan untuk lacak status</div></div>`:''}<hr><p>Bawa nota ini saat ambil unit</p><p>${esc(c.footer||'')}</p></body></html>`)};

const fill0=fillForm;fillForm=()=>{fill0();const k=$('#fKet');if(!k)return;
if(!$('#fDp')){k.closest('.grid').insertAdjacentHTML('afterend',`<div class="grid g2" style="margin-top:.7rem"><div><label>DP / uang muka</label>${rpIn('id="fDp"')}</div><div><label>Kelengkapan & kondisi unit</label><input id="fKlk" maxlength="120" placeholder="mis. SIM, casing, layar retak"></div></div>`);
$('#fDp').addEventListener('input',e=>form.dp=rpNum(e.target.value));$('#fKlk').addEventListener('input',e=>form.klk=e.target.value)}
$('#fDp').value=form.dp?(+form.dp).toLocaleString('id-ID'):'';$('#fKlk').value=form.klk||''};
let X=null;const eq=enqueue;enqueue=op=>{if(X&&op.t==='nota'&&op.v&&op.v.items?.[0])Object.assign(op.v.items[0],X);eq(op)};
const sv=saveNota;saveNota=(p,w)=>{X={dp:rpNum($('#fDp')?.value||''),klk:($('#fKlk')?.value||'').trim()};try{sv(p,w)}finally{X=null}};
const ed=editNota;editNota=id=>{ed(id);const a=S.data.notas[id]?.items?.[0]||{};form.dp=a.dp||0;form.klk=a.klk||'';fillForm()};
if($("#fKet"))fillForm()})();
