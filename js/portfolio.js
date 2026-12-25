import {mountWindow} from './study-window.js?v=20261225-p1';
import {mountCat} from './study-cat.js?v=20261225-p1';
import {readNotebookArticles} from './notebook-articles.js';

const mobile=document.querySelector('.nav-mobile');
document.addEventListener('click',e=>{
  if(!mobile.contains(e.target)||e.target.closest('a'))mobile.open=false;
});
document.addEventListener('keydown',e=>{
  if(mobile.open&&e.key==='Escape'){mobile.open=false;mobile.querySelector('summary').focus();}
});
document.addEventListener('focusin',e=>{if(!mobile.contains(e.target))mobile.open=false;});

const sheets=new Map();
function loadSheet(name){
  if(!sheets.has(name))sheets.set(name,new Promise((resolve,reject)=>{
    const sheet=document.createElement('link');
    sheet.rel='stylesheet';sheet.href='css/'+name+'.css?v=20261225-p1';
    sheet.onload=resolve;
    sheet.onerror=()=>{sheets.delete(name);sheet.remove();reject(new Error(name));};
    document.head.append(sheet);
  }));
  return sheets.get(name);
}
function whenNear(element,load){
  if(!('IntersectionObserver' in window)){load();return;}
  const observer=new IntersectionObserver(([entry])=>{
    if(entry.isIntersecting){observer.disconnect();load();}
  },{rootMargin:'160px'});
  observer.observe(element);
}
function enhance(id,styles,load,mount){
  const root=document.getElementById(id), fallback=root.firstElementChild;
  let revision=0;
  async function start(){
    root.setAttribute('aria-busy','true');
    try{
      const [module]=await Promise.all([load(revision++),...styles.map(loadSheet)]);
      module[mount](root);
      fallback?.remove();
    }catch{
      const retry=document.createElement('button');
      retry.type='button';retry.textContent='もう一度読み込む';retry.onclick=start;
      root.replaceChildren(fallback,retry);
    }finally{root.removeAttribute('aria-busy');}
  }
  whenNear(root,start);
}
enhance('memory-map',['memory-map'],n=>import('./memory-map.js?v=20261225-p1'+(n?'&retry='+n:'')),'mountMap');
enhance('architecture-view',['architecture','keepsake'],n=>import('./architecture.js?v=20261225-p1'+(n?'&retry='+n:'')),'mountArchitecture');

// The server supplies links to real entries even without scripts or on a failed request.
whenNear(document.querySelector('#recent-entries'),async()=>{
  try{
    const articles=await readNotebookArticles();
    const entries=articles.slice(0,3).map(post=>{
      const row=document.createElement('li'),link=document.createElement('a'),title=document.createElement('strong');
      const date=document.createElement('time'),category=document.createElement('span');
      link.href=post.href;date.dateTime=post.date.replaceAll('.','-');date.textContent=post.date;
      category.textContent=post.category;title.textContent=post.title;
      link.append(date,category,title);row.append(link);return row;
    });
    document.querySelector('#recent-entries').replaceChildren(...entries);
  }catch{}
});

const book=document.getElementById('book-open');
let busy=false,dismissBook;
async function readBook(event){
  if(event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return;
  event.preventDefault();
  if(busy||dismissBook)return;
  const source=event.currentTarget;
  busy=true;book.setAttribute('aria-busy','true');
  const card=document.createElement('div');
  card.className='study-link-card';
  card.innerHTML='<span class="study-link-object">緑の手帖</span><a class="study-link-go" href="blog.html">ブログへ</a><button type="button" class="study-link-close" aria-label="手帖をしまう">×</button>';
  const parking=document.createDocumentFragment();parking.append(card);
  const dismiss=()=>{dismissBook?.();dismissBook=null;card.remove();source.focus({preventScroll:true});};
  card.querySelector('button').onclick=dismiss;
  try{
    const [{presentNotebook}]=await Promise.all([import('./notebook-view.js?v=20261225-p1'),loadSheet('notebook')]);
    dismissBook=presentNotebook({card,artwork:document.getElementById('study-artwork'),dismiss,keyboard:!event.detail});
    if(!dismissBook)location.assign('blog.html');
  }catch{location.assign('blog.html');}
  finally{busy=false;book.removeAttribute('aria-busy');}
}
book.onclick=readBook;
document.querySelector('[data-object=blog]').onclick=readBook;
document.querySelector('.desk-tools').hidden=false;
mountWindow();
mountCat(document.getElementById('study-cat'));
