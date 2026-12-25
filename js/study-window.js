// The window occupies the upper left 16% of the original illustration.
// Small vector details sit behind the mullions. No animation loop is needed.
const palette={
  spring:['#fff0eb','#eeb3be','#f8d8d4'],
  summer:['#7d9d4b','#487343','#b4c66e'],
  autumn:['#db742a','#bc3c22','#f59d38'],
  winter:['#fffdf7','#e6f2fc','#f4f9ff']
};
const leaf='<path d="M0 0Q-10-2-9-13Q-1-12 0 0M0 0Q-4-10 3-19Q10-10 0 0M0 0Q6-10 13-8Q10 0 0 0M0 0Q8-2 8 6Q1 6 0 0M0 0Q-6 6-10 2Q-7-3 0 0"/><path stroke="#fbecb0" stroke-opacity=".54" stroke-width=".8" fill="none" d="M0 5L3-15M0 0L-7-11M0 0L10-7"/>';
const flower='<g>'+[0,72,144,216,288].map(angle=>'<path transform="rotate('+angle+')" d="M0 0Q-9-10-2-13L0-10 2-13Q9-10 0 0"/>').join('')+'<circle r="2.5" fill="#df9955"/></g>';
function windowImage(season){
  let seed=1509;
  const rand=()=>{seed=(seed*16807)%2147483647;return seed/2147483647;};
  const colors=palette[season];
  const winter=season==='winter';
  let scene='<defs><clipPath id="window-panes"><path d="M3 5L22 11V65L3 60ZM34 14L73 25V77L34 68ZM88 28L124 39V86L88 79ZM3 73L22 77V129L3 126ZM34 79L73 87V136L34 132ZM88 90L124 97V145L88 140ZM3 138L22 141V193L3 196ZM34 144L73 149V190L34 193ZM88 152L124 157V187L88 189ZM3 206L22 204V258L3 261ZM34 202L73 200V231L34 246ZM88 199L124 197V219L88 222Z"/></clipPath></defs>';
  scene+='<g clip-path="url(#window-panes)"><path fill="'+({winter:'#b7d5e8',spring:'#ffe0d8',summer:'#b1dfa8',autumn:'#ffbc63'})[season]+'" opacity=".32" d="M0 0h154v280H0Z"/>';
  if(winter){
    for(let i=0;i<79;i++){
      scene+='<circle cx="'+Math.round(rand()*132)+'" cy="'+Math.round(rand()*260)+'" r="'+(.7+rand()*2.1).toFixed(1)+'" fill="white" opacity="'+(.48+rand()*.51).toFixed(2)+'"/>';
    }
    scene+='<path fill="#f6fbffbe" d="M1 193Q25 189 50 190T103 187L128 185V188L0 197Z"/>';
  }else{
    scene+='<path d="M-2 57Q22 74 52 102L111 138M14 70L25 41M35 88L72 67M50 100L46 142M83 120L100 96" fill="none" stroke="#543222" stroke-width="2"/>';
    const item=season==='spring'?flower:leaf;
    for(const [x,y] of [[12,58],[23,76],[38,70],[24,115],[48,96],[69,67],[98,92],[71,119],[88,124],[49,140],[113,142]]){
      for(let j=0;j<5;j++){
        scene+='<g transform="translate('+Math.round(x+rand()*23-11)+' '+Math.round(y+rand()*22-11)+') rotate('+Math.round(rand()*360)+') scale('+(.32+rand()*.52).toFixed(2)+')" fill="'+colors[j%3]+'">'+item+'</g>';
      }
    }
  }
  return '<svg viewBox="0 0 154 282" preserveAspectRatio="none" aria-hidden="true">'+scene+'</g></svg>';
}
export function mountWindow(){
  const root=document.documentElement;
  const weather=document.querySelector('.window-weather');
  const menu=document.getElementById('preferences');
  const opener=document.getElementById('season-open');
  const lamp=document.querySelector('[data-object="lamp"]');
  const clock=document.getElementById('clock');
  const limited=matchMedia('(prefers-reduced-motion: reduce)');
  const motion=document.getElementById('motion');
  const names={spring:'春',summer:'夏',autumn:'秋',winter:'冬'};
  const settings={season:'auto',light:'auto'};
  const times=['auto','dusk','night','day'];
  const timeLabel={auto:'自動',dusk:'夕暮れ',night:'夜',day:'昼'};
  const format=new Intl.DateTimeFormat('en-GB',{month:'numeric',hourCycle:'h23',hour:'2-digit',minute:'2-digit',timeZone:'Asia/Tokyo'});
  let timer;
  function changeMotion(off){
    const disabled=off||limited.matches;
    root.dataset.motion=disabled?'off':'on';
    motion.setAttribute('aria-pressed',String(disabled));
    motion.disabled=limited.matches;
    if(disabled)weather.getAnimations?.({subtree:true}).forEach(a=>a.cancel());
  }
  function update(){
    clearTimeout(timer);
    const now=new Date(), local=Object.fromEntries(format.formatToParts(now).map(({type,value})=>[type,value]));
    clock.dateTime=now.toISOString();
    clock.textContent=local.hour+':'+local.minute;
    const month=Number(local.month),hour=Number(local.hour);
    const natural=month>=3&&month<6?'spring':month>=6&&month<9?'summer':month>=9&&month<12?'autumn':'winter';
    const season=settings.season==='auto'?natural:settings.season;
    const light=hour<6||hour>=19?'night':hour>=16||hour<8?'dusk':'day';
    if(root.dataset.season!==season){
      root.dataset.season=season;
      weather.innerHTML=windowImage(season);
      if(root.dataset.motion==='on' && weather.animate){
        weather.animate([{opacity:0},{opacity:1}],{duration:650,easing:'ease-out'});
        // A short flurry is tied to the light in the window, never to scrolling.
        weather.querySelectorAll('circle').forEach((flake,i)=>{
          if(i%3===0)flake.animate([{transform:'translate(5px,-28px)',opacity:0},{opacity:.9,offset:.35},{transform:'none'}],{duration:2600+(i%7)*190,easing:'ease-out'});
        });
      }
    }
    root.dataset.light=settings.light==='auto'?light:settings.light;
    opener.querySelector('span').textContent=names[season]+'の書斎';
    const current=timeLabel[settings.light],next=timeLabel[times[(times.indexOf(settings.light)+1)%times.length]];
    lamp.setAttribute('aria-label','卓上ランプ。現在は'+current+'、次は'+next);
    lamp.querySelector('span').textContent=next+'に変更';
    for(const button of menu.querySelectorAll('fieldset button')){
      button.setAttribute('aria-pressed',String(settings[button.closest('fieldset').dataset.pref]===button.value));
    }
    if(!document.hidden)timer=setTimeout(update,60020-Date.now()%60000);
  }
  function toggle(open,focus=false){
    menu.hidden=!open;opener.setAttribute('aria-expanded',String(open));
    if(focus)(open?menu.querySelector('[aria-pressed=true]'):opener)?.focus({preventScroll:true});
    if(open&&menu.getBoundingClientRect().bottom>innerHeight)menu.scrollIntoView({block:'nearest'});
  }
  opener.onclick=()=>toggle(menu.hidden,true);
  document.getElementById('prefs-close').onclick=()=>toggle(false,true);
  document.addEventListener('pointerdown',e=>{
    if(!menu.hidden&&!menu.contains(e.target)&&!opener.contains(e.target))toggle(false);
  });
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!menu.hidden)toggle(false,true);});
  document.addEventListener('focusin',e=>{
    if(!menu.hidden&&!menu.contains(e.target)&&!opener.contains(e.target))toggle(false);
  });
  for(const group of menu.querySelectorAll('fieldset'))group.addEventListener('click',e=>{
    if(!e.target.matches('button'))return;
    settings[group.dataset.pref]=e.target.value;update();
  });
  lamp.onclick=()=>{settings.light=times[(times.indexOf(settings.light)+1)%times.length];update();};
  lamp.hidden=false;
  let chosen=false;
  try{chosen=localStorage.getItem('kimutoshiki.reduceMotion')==='1';}catch{}
  motion.onclick=()=>{
    chosen=!chosen;changeMotion(chosen);
    try{localStorage.setItem('kimutoshiki.reduceMotion',chosen?'1':'0');}catch{}
  };
  limited.addEventListener('change',()=>changeMotion(chosen));
  function restoreMotion(){
    try{chosen=localStorage.getItem('kimutoshiki.reduceMotion')==='1';}catch{}
    changeMotion(chosen);
  }
  window.addEventListener('storage',restoreMotion);
  window.addEventListener('pageshow',restoreMotion);
  changeMotion(chosen);
  document.addEventListener('visibilitychange',update);
  window.addEventListener('pageshow',update);
  update();
}
