/* Tanda tangan: digital (coret di layar) atau manual (kolom kosong di nota) */
(()=>{const RS=new Map(),email=()=>S.sess?.member?.email||'';
const rasterOf=(cv,W=176)=>{const h=Math.max(8,Math.round(cv.height*W/cv.width)),t=document.createElement('canvas');t.width=W;t.height=h;const g=t.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,W,h);g.drawImage(cv,0,0,W,h);const px=g.getImageData(0,0,W,h).data,bw=W/8,d=[];
for(let y=0;y<h;y++)for(let b=0;b<bw;b++){let v=0;for(let k=0;k<8;k++)v=v<<1|(px[(y*W+b*8+k)*4]<170?1:0);d.push(v)}return[29,118,48,0,bw&255,bw>>8,h&255,h>>8,...d]};
const prep=url=>{if(!url||RS.has(url))return;RS.set(url,null);const i=new Image();i.onload=()=>{const c=document.createElement('canvas');c.width=300;c.height=120;c.getContext('2d').drawImage(i,0,0,300,120);RS.set(url,rasterOf(c))};i.src=url};
window.TTD={rasterOf,raster:u=>u?RS.get(u)||null:null,mine:()=>LS.get('kp_ttdon',0)?LS.get('kp_ttd_'+email(),''):''};
const pad=(host,init,onChange)=>{host.innerHTML='<canvas width="300" height="120" style="width:100%;max-width:320px;height:120px;border:1px dashed var(--line,#999);border-radius:10px;background:#fff;touch-action:none"></canvas>';const cv=host.firstChild,g=cv.getContext('2d');let on=false,ink=false;g.lineWidth=2.6;g.lineCap=g.lineJoin='round';g.strokeStyle='#000';
const xy=e=>{const r=cv.getBoundingClientRect();return[(e.clientX-r.left)*300/r.width,(e.clientY-r.top)*120/r.height]};
const put=url=>{g.clearRect(0,0,300,120);ink=false;if(url){const i=new Image();i.onload=()=>{g.drawImage(i,0,0,300,120);ink=true};i.src=url}};
const get=()=>{if(!ink)return'';let u=cv.toDataURL('image/png');if(u.length>11000){const t=document.createElement('canvas');t.width=200;t.height=80;t.getContext('2d').drawImage(cv,0,0,200,80);u=t.toDataURL('image/png')}RS.set(u,rasterOf(cv));return u};
cv.onpointerdown=e=>{on=true;cv.setPointerCapture(e.pointerId);const[x,y]=xy(e);g.beginPath();g.moveTo(x,y);g.lineTo(x+.1,y+.1);g.stroke();ink=true;e.preventDefault()};
cv.onpointermove=e=>{if(!on)return;const[x,y]=xy(e);g.lineTo(x,y);g.stroke()};
cv.onpointerup=cv.onpointercancel=()=>{if(on){on=false;onChange&&onChange(get())}};put(init);return{set:put,get}};
/* tanda tangan pelanggan di form nota */
let P=null;const f0=fillForm;fillForm=()=>{f0();const k=$('#fKlk');if(!k)return;if(!$('#fTtd')){k.closest('.grid').insertAdjacentHTML('afterend','<div style="margin-top:.7rem"><label>Tanda tangan pelanggan (opsional — kosongkan jika ingin tanda tangan manual di kertas)</label><div id="fTtd"></div><button class="sm" type="button" id="fTtdX">Hapus tanda tangan</button></div>');P=pad($('#fTtd'),form.ttd||'',u=>form.ttd=u);$('#fTtdX').onclick=()=>{P.set('');form.ttd=''}}else P.set(form.ttd||'')};
let T='';const e0=enqueue;enqueue=op=>{if(T&&op.t==='nota'&&op.v?.items?.[0])op.v.items[0].ttd=T;e0(op)};
const s0=saveNota;saveNota=(p,w)=>{T=P?P.get():'';try{s0(p,w)}finally{T=''}};
const ed=editNota;editNota=id=>{ed(id);form.ttd=S.data.notas[id]?.items?.[0]?.ttd||'';fillForm()};
const o0=onData;onData=f=>{o0(f);Object.values(S.data.notas||{}).slice(-40).forEach(n=>prep(n.items?.[0]?.ttd))};prep(TTD.mine());
/* tanda tangan petugas (tersimpan di perangkat ini) */
const kartu=()=>{if(S.tab!=='akun'||$('#ttdMine'))return;$('#main').insertAdjacentHTML('beforeend','<div class="card" id="ttdMine"><h3>Tanda tangan saya</h3><small class="mut">Dicetak otomatis di nota sebagai tanda tangan petugas. Tersimpan di perangkat ini saja.</small><div id="tmPad"></div><label><input type="checkbox" id="tmOn"> Cetak otomatis di nota</label><div class="row"><button class="sm" id="tmHapus">Hapus</button><button class="pri sm" id="tmSimpan">Simpan</button></div></div>');
const p=pad($('#tmPad'),LS.get('kp_ttd_'+email(),''));$('#tmOn').checked=!!LS.get('kp_ttdon',0);$('#tmHapus').onclick=()=>p.set('');$('#tmSimpan').onclick=()=>{const u=p.get();LS.set('kp_ttd_'+email(),u);LS.set('kp_ttdon',$('#tmOn').checked&&u?1:0);prep(u);toast(u?'Tanda tangan tersimpan':'Tanda tangan dihapus')}};
new MutationObserver(kartu).observe($("#main"),{childList:true,subtree:true});if($("#fKet"))fillForm()})();
