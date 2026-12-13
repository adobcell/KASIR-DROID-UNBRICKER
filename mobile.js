(()=>{const n=document.getElementById('nav');if(!n)return;
const add=()=>{if(n.querySelector('.mm')||!n.querySelector('[data-tab]'))return;const b=document.createElement('button');b.type='button';b.className='mm';b.innerHTML='<i>☰</i>Menu';n.appendChild(b)};
new MutationObserver(add).observe(n,{childList:true});add();
n.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;b.classList.contains('mm')?n.classList.toggle('open'):n.classList.remove('open')});
document.addEventListener('click',e=>{if(!n.contains(e.target))n.classList.remove('open')})})();
