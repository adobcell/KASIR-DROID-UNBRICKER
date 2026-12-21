/* Kontrol pengiriman WhatsApp ke pelanggan: hanya pemilik dan "HP toko" (perangkat yang ditandai pemilik).
   Tujuannya agar nomor pribadi karyawan tidak dipakai menghubungi pelanggan toko dan data pelanggan tidak dipakai di luar toko. */
(()=>{
const digits=s=>String(s||'').replace(/\D/g,'').replace(/^0/,'62');
const dev=()=>{const l=(cfg().hpToko||[]);return Array.isArray(l)?l:[]};
const isTokoDev=()=>dev().some(d=>d.h===HWID);
const ok=()=>{try{return isOwner()||cfg().waMode==='semua'||isTokoDev()}catch{return true}};
const pesan='Kirim pesan ke pelanggan hanya bisa dari HP toko atau akun pemilik. Minta pemilik menandai HP ini sebagai HP toko di menu Atur.';
const mine=()=>{try{return digits(S.sess.member.wa)}catch{return ''}};
const adm=()=>digits((window.APP_CONFIG||{}).ADMIN_WA);
window.WAOK=ok;window.WAPESAN=pesan;
/* semua link WhatsApp ke nomor pelanggan lewat window.open diblok untuk perangkat tanpa izin */
const wo=window.open.bind(window);
window.open=function(u,...r){try{const s=String(u||'');if(/^https:\/\/(wa\.me|api\.whatsapp\.com)/.test(s)&&!ok()){const m=s.match(/(?:wa\.me\/|phone=)(\d+)/),p=m?m[1]:'';if(p!==adm()&&p!==mine()){toast(pesan);return null}}}catch{}return wo(u,...r)};
/* link kirim WA pada daftar unit */
const wc=window.waCust;window.waCust=n=>ok()?wc(n):'';
const sw=window.sendWa;window.sendWa=n=>{if(!ok())return toast(pesan);return sw(n)};
/* sembunyikan tombol kirim di perangkat tanpa izin */
const st=document.createElement('style');st.textContent='html.nowa [data-wa]{display:none!important}';document.head.appendChild(st);
const sync=()=>document.documentElement.classList.toggle('nowa',!ok());
setInterval(sync,1500);sync();
/* samarkan nomor pelanggan di daftar untuk perangkat tanpa izin */
window.HPV=h=>ok()?h:(typeof mask==='function'?mask(h):'****');
/* kartu pengaturan di menu Atur (pemilik) */
function kartu(){if(!isOwner()||!$('#main'))return;const c=cfg(),l=dev(),here=isTokoDev();
 const h=`<div class="card" id="waCard" style="margin-top:.8rem"><h3>Pengiriman WhatsApp ke pelanggan</h3>
 <p class="mut" style="font-size:.85rem;margin:.2rem 0 .7rem">Pesan keluar dari nomor WhatsApp yang terpasang di HP yang dipakai. Agar pelanggan hanya melihat nomor toko, tandai HP toko (sebaiknya WhatsApp Business dengan nomor toko).</p>
 <label>Siapa yang boleh mengirim WA ke pelanggan</label><select id="waMode"><option value="toko" ${c.waMode!=='semua'?'selected':''}>Hanya pemilik dan HP toko (disarankan)</option><option value="semua" ${c.waMode==='semua'?'selected':''}>Semua karyawan, dari HP mana pun</option></select>
 <div style="margin-top:.8rem"><b>HP toko terdaftar</b>${l.length?l.map((d,i)=>`<div class="row" style="padding:.35rem 0;border-bottom:1px solid var(--line)"><span>${esc(d.n||'HP toko')} <small class="mut">${esc(String(d.h).slice(0,8))}… • ${esc(d.t||'')}</small>${d.h===HWID?' <span class="badge">perangkat ini</span>':''}</span><span class="sp"></span><button class="sm bad" data-wd="${i}" type="button">Hapus</button></div>`).join(''):'<p class="mut" style="margin:.3rem 0">Belum ada. Login sebagai pemilik di HP toko, lalu tekan tombol di bawah.</p>'}</div>
 <div class="row" style="margin-top:.7rem;flex-wrap:wrap"><input id="waNm" placeholder="Nama HP, mis. HP kasir depan" maxlength="30" style="flex:1;min-width:10rem"><button id="waAdd" class="pri" type="button" ${here?'disabled':''}>${here?'HP ini sudah HP toko':'Jadikan HP ini HP toko'}</button></div>
 <p class="mut" style="font-size:.78rem;margin:.6rem 0 0">Karyawan di HP pribadi tetap bisa menyimpan dan mencetak nota, hanya tombol kirim WA yang disembunyikan dan nomor pelanggan di daftar disamarkan. Karyawan yang mengetik atau membuka nota sendiri masih bisa melihat nomor di formulirnya.</p></div>`;
 const old=$('#waCard');if(old)old.remove();$('#main').insertAdjacentHTML('beforeend',h);
 const save=p=>{S.data.cfg={...(S.data.cfg||{}),...p};enqueue({t:'cfg',v:S.data.cfg});toast('Tersimpan');kartu();sync()};
 $('#waMode').onchange=e=>save({waMode:e.target.value});
 $('#waAdd').onclick=()=>{const nm=$('#waNm').value.trim()||'HP toko';save({hpToko:[...dev(),{h:HWID,n:nm,t:todayStr()}]})};
 $('#waCard').onclick=e=>{const b=e.target.closest('[data-wd]');if(!b)return;if(!confirm('Hapus HP toko ini?'))return;const a=dev().slice();a.splice(+b.dataset.wd,1);save({hpToko:a})}}
const sr=V.set.render;V.set.render=function(){const r=sr.apply(this,arguments);try{kartu()}catch(e){}return r};
})();
