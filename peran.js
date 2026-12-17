/* Peran staf, logo toko, watermark, perbaikan form Atur */
(()=>{const WM='by. Deroid Unbricker';
const st=document.createElement('style');st.textContent=`.wm{text-align:center;font-size:.72rem;opacity:.6;padding:.6rem}#hdBrand{display:flex;align-items:center;gap:.4rem;font-size:.75rem;font-weight:700;width:100%;order:-1}#hdBrand img{width:24px;height:24px;border-radius:6px;object-fit:contain}@media(min-width:821px){#hdBrand{display:none}}
body[data-role=KASIR] [data-act=del],body[data-role=KASIR] [data-a=del],body[data-role=TEKNISI] :is([data-act=del],[data-a=del],[data-a=edit],[data-act=edit],[data-a=wa],[data-a=link],[data-a=print],[data-x=label]){display:none!important}`;document.head.appendChild(st);
for(const id of['app','login']){const d=document.createElement('div');d.className='wm';d.textContent=WM;(id==='app'?$('#main').parentNode:$('#login .lbox')||$('#login')).appendChild(d)}
const role=()=>S.sess?.member?.role||'';
const brand=()=>{const c=S.sess?cfg():LS.get('kp_brand',null);if(!c)return;if(S.sess)LS.set('kp_brand',{toko:c.toko,logo:c.logo||''});const src=c.logo||'icon-192.png';
$$('.brand img').forEach(i=>{if(i.getAttribute('src')!==src)i.src=src});const nm=$('#nvName')||$('#lbName');for(const e of[$('#nvName'),$('#lbName')])if(e&&e.textContent!==c.toko)e.textContent=c.toko;
let h=$('#hdBrand');const hd=$('header');if(hd&&!h){hd.insertAdjacentHTML('afterbegin','<div id="hdBrand"><img alt=""><span></span></div>');h=$('#hdBrand')}if(h){h.firstChild.getAttribute('src')!==src&&(h.firstChild.src=src);h.lastChild.textContent!==c.toko&&(h.lastChild.textContent=c.toko)}};
/* isian Atur tidak ditimpa sinkron otomatis */
let kotor=false;$('#main').addEventListener('input',()=>{if(S.tab==='set')kotor=true});
const od=onData;onData=f=>{if(S.tab==='set'&&kotor&&!f){brand();return}od(f);brand()};
const go0=go;go=t=>{kotor=false;document.body.dataset.role=role();go0(t);brand();pasang()};
let logoBaru;
document.addEventListener('click',e=>{if(e.target.id==='cSave'){kotor=false;if(logoBaru!==undefined){S.data.cfg={...(S.data.cfg||{}),logo:logoBaru};logoBaru=undefined}}},true);
function pasang(){document.body.dataset.role=role();
if(S.tab==='set'&&$('#cToko')&&!$('#cLogo')){$('#cToko').closest('.grid').insertAdjacentHTML('afterend','<div style="margin-top:.6rem"><label>Logo toko</label><div class="row" style="gap:.5rem;flex-wrap:wrap"><label class="sm" style="margin:0;cursor:pointer;border:1px solid var(--line);border-radius:9px;padding:.4rem .7rem;color:var(--ink);font-size:.85rem">📷 Pilih dari Galeri<input type="file" id="cLogo" accept="image/*" class="hide"></label><label class="sm" style="margin:0;cursor:pointer;border:1px solid var(--line);border-radius:9px;padding:.4rem .7rem;color:var(--ink);font-size:.85rem">📁 Pilih dari File / Download<input type="file" id="cLogo2" class="hide"></label></div><img id="cLogoP" alt="" style="display:none;width:96px;height:96px;object-fit:contain;border-radius:12px;margin:.5rem 0;background:#fff;border:1px solid var(--line)"><div class="row"><button class="sm" id="cLogoX" type="button">Pakai logo bawaan</button><button class="sm" id="cLog" type="button">Riwayat aktivitas staf</button></div><small class="mut">Pilih logo lalu tekan Simpan pengaturan.</small></div>');
 const lp=$('#cLogoP'),lg=(S.data.cfg||{}).logo;if(lg&&lp){lp.src=lg;lp.style.display='block'}
 $('#cLogo').onchange=$('#cLogo2').onchange=e=>{const f=e.target.files[0];e.target.value='';if(!f)return;const i=new Image();i.onerror=()=>toast('Gambar tidak bisa dibaca. Pakai file JPG atau PNG (HEIC/AVIF belum didukung).');i.onload=()=>{const c=document.createElement('canvas');c.width=c.height=160;const g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,160,160);const k=Math.min(160/i.width,160/i.height);g.drawImage(i,(160-i.width*k)/2,(160-i.height*k)/2,i.width*k,i.height*k);logoBaru=c.toDataURL('image/jpeg',.8);kotor=true;if(lp){lp.src=logoBaru;lp.style.display='block'}toast('Logo siap, tekan Simpan pengaturan')};i.src=URL.createObjectURL(f)};
 $('#cLogoX').onclick=()=>{logoBaru='';kotor=true;toast('Tekan Simpan')};
 $('#cLog').onclick=async()=>{try{const r=await call({a:'log'});dialog('<h3>Riwayat aktivitas staf</h3>'+(r.log.map(x=>`<p style="border-bottom:1px solid var(--line);font-size:.8rem">${esc(x.join(' • '))}</p>`).join('')||'<p>Belum ada.</p>'))}catch(e){toast(e.message)}}}
if($('#sAdd')&&!$('#sPeran'))$('#sAdd').insertAdjacentHTML('beforebegin','<select id="sPeran" aria-label="Peran"><option value="KASIR">Kasir</option><option value="TEKNISI">Teknisi</option></select> ');
if(role()==='TEKNISI')$$('#main select option').forEach(o=>{if(/Diambil|Dibatalkan/.test(o.value)&&!o.selected)o.remove()})}
new MutationObserver(()=>pasang()).observe($('#main'),{childList:true,subtree:true});
const c0=call;call=async b=>{if(b.a==='o_addstaf')b.peran=$('#sPeran')?.value;const r=await c0(b);if(r?.ditolak?.length)setTimeout(()=>toast('Ditolak: '+r.ditolak[0]),300);return r};
const pn=printHtml;printHtml=h=>{const l=cfg().logo;if(l&&h.includes('NOTA SERVIS'))h=h.replace('<div class="c"><h1>',`<div class="c"><img src="${l}" style="width:56px;height:56px;object-fit:contain"><h1>`);pn(h)};
new MutationObserver(brand).observe($('#login'),{attributes:true});document.body.dataset.role=role();brand();pasang()})();
