/* Navigation and content stay functional without the 3D renderer. */
(() => {
'use strict';
const $=(s,c=document)=>c.querySelector(s), $$=(s,c=document)=>[...c.querySelectorAll(s)];
const nav=$('#navigation'),menu=$('#menuToggle'),mobile=matchMedia('(max-width:1180px)');
function close(){nav.classList.remove('active');menu.setAttribute('aria-expanded','false');menu.setAttribute('aria-label','メニューを開く');}
menu?.addEventListener('click',()=>{const open=!nav.classList.contains('active');nav.classList.toggle('active',open);menu.setAttribute('aria-expanded',String(open));menu.setAttribute('aria-label',open?'メニューを閉じる':'メニューを開く');});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&nav.classList.contains('active')){close();menu?.focus();}});
nav?.addEventListener('click',e=>{if(e.target.closest('a'))close();});
mobile.addEventListener('change',close);
const list=$('#homeNewsList');
if(list)fetch('blog.html').then(r=>{if(!r.ok)throw Error(r.status);return r.text();}).then(html=>{const doc=new DOMParser().parseFromString(html,'text/html');const posts=$$('.blog-item',doc).slice(0,Number(list.dataset.limit)||5);if(!posts.length)return;const fragment=document.createDocumentFragment();posts.forEach(post=>{const li=document.createElement('li');li.className='news-item';const a=document.createElement('a');a.className='news-link';a.href='blog.html#'+post.id;[['news-date',$('.blog-date',post)?.textContent],['news-cat cat-'+post.dataset.category,$('.cat-badge',post)?.textContent],['news-title',$('.blog-title',post)?.textContent],['news-arrow','→']].forEach(([cls,txt])=>{const span=document.createElement('span');span.className=cls;span.textContent=txt||'';a.append(span);});li.append(a);fragment.append(li);});list.replaceChildren(fragment);}).catch(()=>{});
})();
