/* Pembukuan profesional: pendapatan, laba, komisi, zakat, pajak dihitung saat unit DIAMBIL (uang diterima lunas) */
(()=>{const rec=n=>n.st==='Diambil'?(n.pick||n.done||n.tgl):'';
window.inRec=(n,ym)=>rec(n).startsWith(ym);
monthData=ym=>({notas:Object.values(S.data.notas).filter(n=>inRec(n,ym)),keluar:Object.values(S.data.keluar).filter(k=>k.tgl.startsWith(ym))});
const tot=n=>(n.items||[]).reduce((q,i)=>q+(+i.biaya||0),0),dp=n=>+(n.items?.[0]?.dp)||0;
const ringkas=()=>{if(S.tab!=='laporan'||$('#gBlm'))return;const L=Object.values(S.data.notas),g=f=>{const a=L.filter(f);return[a.length,a.reduce((q,n)=>q+Math.max(0,tot(n)-dp(n)),0)]},
p=g(n=>['Diterima','Menunggu konfirmasi','Dikerjakan'].includes(n.st||'Diterima')),s=g(n=>n.st==='Selesai'),b=L.filter(n=>n.st==='Dibatalkan').length,bk=L.filter(n=>n.st==='Batal Dikembalikan').length;
$('#main').insertAdjacentHTML('afterbegin',`<div class="card noprint" id="gBlm"><b>Belum dihitung ke laporan</b><br><small class="mut">Pendapatan, laba, komisi, zakat, dan pajak dihitung saat unit berstatus <b>Diambil</b>. DP langsung masuk Kas harian.</small><div class="row" style="margin-top:.5rem;gap:.5rem"><div class="ni" style="flex:1"><b>${p[0]}</b> unit dalam proses<br><small>tagihan ${rp(p[1])}</small></div><div class="ni" style="flex:1"><b>${s[0]}</b> selesai, belum diambil<br><small>sisa tagih ${rp(s[1])}</small></div><div class="ni" style="flex:1"><b>${b}</b> dibatalkan<br><small>tidak dihitung${bk?` • ${bk} sudah dikembalikan`:''}</small></div></div></div>`)};
new MutationObserver(ringkas).observe($('#main'),{childList:true,subtree:true});ringkas()})();
