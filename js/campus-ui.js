// Native page links and the article archive work independently of decoration.
(() => {
  'use strict';
  const html = document.documentElement;
  const nav = document.querySelector('#navigation'), menu = document.querySelector('#menuToggle');
  const mobile = matchMedia('(max-width:1180px)');
  function toggle(open) {
    nav.classList.toggle('active',open);
    menu.setAttribute('aria-expanded',String(open));
    menu.setAttribute('aria-label',open?'メニューを閉じる':'メニューを開く');
  }
  function close(){ toggle(false); }
  menu.addEventListener('click',()=>{
    const open=!nav.classList.contains('active');
    toggle(open);
    if(open)nav.querySelector('a').focus({preventScroll:true});
  });
  document.addEventListener('keydown',event=>{
    if(event.key==='Escape'&&nav.classList.contains('active')){close();menu.focus();}
  });
  const leave=event=>{
    if(!nav.contains(event.target)&&!menu.contains(event.target))close();
  };
  document.addEventListener('focusin',leave);
  document.addEventListener('pointerdown',leave);
  nav.addEventListener('click',event=>{if(event.target.closest('a'))close();});
  mobile.addEventListener('change',close);
  window.addEventListener('pageshow',close);

  const control=document.querySelector('.motion-switch');
  const limited=matchMedia('(prefers-reduced-motion:reduce)');
  const key='kimutoshiki.reduceMotion';
  let chosen=false;
  function update(){
    const off=limited.matches||chosen;
    html.dataset.motion=off?'off':'on';
    control.setAttribute('aria-pressed',String(off));
    control.title=limited.matches?'端末の設定で動きを抑えています':off?'動きを再開する':'動きを抑える';
    control.disabled=limited.matches;
    control.hidden=false;
  }
  function restore(){
    try{chosen=localStorage.getItem(key)==='1';}catch{}
    update();
  }
  control.addEventListener('click',()=>{
    chosen=!chosen;
    try{localStorage.setItem(key,chosen?'1':'0');}catch{}
    update();
  });
  limited.addEventListener('change',update);
  window.addEventListener('storage',restore);
  window.addEventListener('pageshow',restore);
  restore();
  const targets=document.querySelectorAll('.reveal');
  if('IntersectionObserver' in window){
    const observer=new IntersectionObserver(entries=>{
      for(const {target,isIntersecting} of entries)if(isIntersecting){
        target.classList.add('in-view');
        observer.unobserve(target);
      }
    },{rootMargin:'0px 0px 20px'});
    for(const target of targets)observer.observe(target);
  }else for(const target of targets)target.classList.add('in-view');
})();
