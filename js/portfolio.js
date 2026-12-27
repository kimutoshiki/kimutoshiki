import {mountWindow} from './study-window.js?v=20261225-f1';
import {mountDiorama} from './diorama.js?v=paper3';
import {mountCat} from './study-cat.js?v=paper3';
import {mountCraft} from './desk-craft.js?v=paper3';
import {mountFolds} from './fold-desk.js?v=paper3';
import {readLatestArticles} from './notebook-articles.js?v=editor1';

const mobile=document.querySelector('.nav-mobile');
document.addEventListener('click',e=>{
  if(!mobile.contains(e.target)||e.target.closest('a'))mobile.open=false;
});
document.addEventListener('keydown',e=>{
  if(mobile.open&&e.key==='Escape'){mobile.open=false;mobile.querySelector('summary').focus();}
});
document.addEventListener('focusin',e=>{if(!mobile.contains(e.target))mobile.open=false;});

function whenNear(element,load){
  if(!('IntersectionObserver' in window)){load();return;}
  const observer=new IntersectionObserver(([entry])=>{
    if(entry.isIntersecting){observer.disconnect();load();}
  },{rootMargin:'160px'});
  observer.observe(element);
}
// The server supplies links to real entries even without scripts or on a failed request.
whenNear(document.querySelector('#recent-entries'),async()=>{
  document.querySelector('.current').classList.add('in-view');
  try{
    const articles=await readLatestArticles();
    if(!articles.length)return;
    const entries=articles.map((post,i)=>{
      const row=document.createElement('li'),link=document.createElement('a'),title=document.createElement('strong');
      const date=document.createElement('time'),category=document.createElement('span');
      link.href=post.href;date.dateTime=post.dateTime;date.textContent=post.date;
      category.textContent=post.category;title.textContent=post.title;
      const art=document.createElement('span');
      art.className='cutout';
      art.dataset.paper=['palette','bulb','notes'][i];
      art.setAttribute('aria-hidden','true');
      link.append(art,date,category,title);
      if(post.state){
        const state=document.createElement('small');
        state.className='entry-state';state.textContent=post.state;link.append(state);
      }
      row.append(link);return row;
    });
    document.querySelector('#recent-entries').replaceChildren(...entries);
  }catch{}
});

document.querySelector('.desk-tools').hidden=false;
mountWindow();
mountCat(document.getElementById('study-cat'));
mountDiorama();
mountFolds();
mountCraft();
