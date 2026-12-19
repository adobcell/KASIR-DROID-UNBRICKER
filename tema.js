/* Tema latar bergerak: gelembung air, arus, semut. Per perangkat (kp_theme.bg). */
(function(){
const MODES=['off','bubble','flow','ant'];
let cv=null,cx=null,raf=0,mode='off',W=0,H=0,last=0,items=[],T0=0,col=[15,118,110],ink=[0,0,0];
const rm=()=>{try{return matchMedia('(prefers-reduced-motion:reduce)').matches}catch{return false}};
const small=()=>Math.min(innerWidth,innerHeight)<640;
function rgb(s){s=(s||'').trim();let m=s.match(/^#([0-9a-f]{6})$/i);if(m){const n=parseInt(m[1],16);return[n>>16,n>>8&255,n&255]}
 m=s.match(/^#([0-9a-f]{3})$/i);if(m){const h=m[1];return[parseInt(h[0]+h[0],16),parseInt(h[1]+h[1],16),parseInt(h[2]+h[2],16)]}return null}
function colors(){const st=getComputedStyle(document.documentElement);col=rgb(st.getPropertyValue('--pri'))||col;ink=rgb(st.getPropertyValue('--ink'))||ink}
function size(){const d=1;W=innerWidth;H=innerHeight;if(cv){cv.width=Math.round(W*d);cv.height=Math.round(H*d)}}
function make(){items=[];const n=small();
 if(mode==='bubble'){for(let i=0;i<(n?22:40);i++)items.push(bub(true))}
 else if(mode==='ant'){for(let i=0;i<(n?16:30);i++)items.push({x:Math.random()*W,y:Math.random()*H,a:Math.random()*6.283,v:22+Math.random()*26,p:Math.random()*9,s:.8+Math.random()*.7,tn:0})}}
function bub(init){const r=5+Math.random()*(small()?16:26);return{x:Math.random()*W,y:init?Math.random()*H:H+r+Math.random()*60,r,v:14+Math.random()*30,w:Math.random()*6.283,f:.6+Math.random()*1}}
function rgba(c,a){return'rgba('+c[0]+','+c[1]+','+c[2]+','+a+')'}
function drawBub(dt,t){for(const b of items){b.y-=b.v*dt;b.w+=b.f*dt;const x=b.x+Math.sin(b.w)*14;
  if(b.y<-b.r*2){Object.assign(b,bub(false))}
  cx.beginPath();cx.arc(x,b.y,b.r,0,6.283);cx.fillStyle=rgba(col,.08);cx.fill();cx.lineWidth=1.5;cx.strokeStyle=rgba(col,.5);cx.stroke();
  cx.beginPath();cx.arc(x-b.r*.35,b.y-b.r*.35,b.r*.22,0,6.283);cx.fillStyle='rgba(255,255,255,.55)';cx.fill()}}
function drawFlow(dt,t){const L=small()?5:9;cx.lineWidth=2;
 for(let i=0;i<L;i++){const y0=H*(i+.5)/L,amp=18+i%3*14,k=.004+i%4*.0012,sp=.5+i*.07*(i%2?-1:1),al=.2+.1*(i%3);
  cx.beginPath();for(let x=-10;x<=W+10;x+=14){const y=y0+Math.sin(x*k+t*sp)*amp+Math.sin(x*k*2.3-t*sp*1.4)*amp*.4;x<0?cx.moveTo(x,y):cx.lineTo(x,y)}
  cx.strokeStyle=rgba(col,al+.15);cx.stroke();
  /* titik arus yang mengalir di sepanjang garis */
  for(let j=0;j<3;j++){const px=((t*60*(sp>0?1:-1)*(1+j*.2)+j*W/3+i*97)%(W+40)+W+40)%(W+40)-20,py=y0+Math.sin(px*k+t*sp)*amp+Math.sin(px*k*2.3-t*sp*1.4)*amp*.4;
   cx.beginPath();cx.arc(px,py,3,0,6.283);cx.fillStyle=rgba(col,.55);cx.fill()}}}
function drawAnt(dt,t){for(const a of items){a.tn-=dt;if(a.tn<=0){a.tn=.4+Math.random()*1.2;a.d=(Math.random()-.5)*2.2}
  a.a+=a.d*dt;a.x+=Math.cos(a.a)*a.v*dt;a.y+=Math.sin(a.a)*a.v*dt;a.p+=a.v*dt*.35;
  const m=20;if(a.x<-m)a.x=W+m;else if(a.x>W+m)a.x=-m;if(a.y<-m)a.y=H+m;else if(a.y>H+m)a.y=-m;
  cx.save();cx.translate(a.x,a.y);cx.rotate(a.a);cx.scale(a.s,a.s);
  const c=rgba(ink,.5);cx.strokeStyle=c;cx.fillStyle=c;cx.lineWidth=1.1;cx.lineCap='round';
  for(let k=0;k<3;k++){const x=-1+k*3.2,sw=Math.sin(a.p+k*2)*2.2;
   cx.beginPath();cx.moveTo(x,0);cx.lineTo(x+sw,-6.5);cx.moveTo(x,0);cx.lineTo(x-sw,6.5);cx.stroke()}
  cx.beginPath();cx.ellipse(-5,0,3.6,2.4,0,0,6.283);cx.fill();
  cx.beginPath();cx.ellipse(0,0,2.4,1.8,0,0,6.283);cx.fill();
  cx.beginPath();cx.ellipse(4.6,0,2.3,2,0,0,6.283);cx.fill();
  cx.beginPath();cx.moveTo(6,-1);cx.lineTo(9,-3.5);cx.moveTo(6,1);cx.lineTo(9,3.5);cx.lineWidth=.8;cx.stroke();
  cx.restore()}}
function loop(ts){raf=requestAnimationFrame(loop);if(ts-last<33)return;const dt=Math.min(.1,(ts-last)/1000);last=ts;
 cx.clearRect(0,0,W,H);const t=(ts-T0)/1000;(mode==='bubble'?drawBub:mode==='flow'?drawFlow:drawAnt)(dt,t)}
function stop(){if(raf)cancelAnimationFrame(raf);raf=0}
function start(){if(raf||!cv)return;last=0;T0=performance.now();raf=requestAnimationFrame(loop)}
function set(m){m=MODES.includes(m)?m:'off';mode=m;const r=document.documentElement;
 if(m==='off'||rm()){stop();if(cv){cv.remove();cv=null;cx=null}r.removeAttribute('data-bg');return}
 if(!cv){cv=document.createElement('canvas');cv.id='bgAnim';cv.setAttribute('aria-hidden','true');cv.style.cssText='position:fixed;inset:0;width:100%;height:100%;z-index:-1;pointer-events:none';document.body.prepend(cv);cx=cv.getContext('2d')}
 r.dataset.bg=m;colors();size();make();document.hidden?stop():start()}
const css=document.createElement('style');
css.textContent='html[data-bg]{background:var(--bg)}html[data-bg] body{background:transparent}html[data-bg] .card,html[data-bg] header,html[data-bg] nav{background:color-mix(in srgb,var(--card) 90%,transparent)}';
document.head.appendChild(css);
addEventListener('resize',()=>{if(cv){size();make()}});
document.addEventListener('visibilitychange',()=>{if(!cv)return;document.hidden?stop():start()});
window.TEMA={set,recolor(){if(cv)colors()},modes:MODES};
})();
