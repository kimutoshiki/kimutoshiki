// Each part has a fixed position in the uncropped 3:2 study. The doors, light,
// bird and dust are independent planes, leaving the photograph unchanged.
export function mountDiorama(){
  const art=document.getElementById('study-artwork');
  const root=document.documentElement;
  const stage=document.createElement('div');
  stage.className='theatre';
  art.before(stage);
  stage.append(art);
  stage.insertAdjacentHTML('beforeend',`
    <div class="moulding" aria-hidden="true"><i></i><i></i><i></i><i></i></div>
    <div class="fusuma left-door" aria-hidden="true"></div><div class="fusuma right-door" aria-hidden="true"></div>`);
  art.insertAdjacentHTML('beforeend',`
    <div class="clock-face" aria-hidden="true"><i></i><b></b></div>
    <div class="steam" aria-hidden="true"><i></i><i></i><i></i></div>
    <div class="slant" aria-hidden="true"></div>
    <div class="motes" aria-hidden="true"></div>
    <div class="beam" aria-hidden="true"></div>
    <button type="button" class="paper-lantern" aria-label="提灯で書斎の明かりを変える">
      <span class="lantern-rig" aria-hidden="true">
      <span class="string"></span><span class="lantern-body">
        <svg viewBox="0 0 100 100" aria-hidden="true">
          <g fill="none" stroke="currentColor"><circle cx="50" cy="50" r="43" stroke-width="3"/><circle cx="50" cy="50" r="38" stroke-width="1.2"/></g>
          <g fill="currentColor">${[0,72,144,216,288].map(a=>'<path transform="rotate('+a+' 50 50)" d="M50 44C29 38 35 19 45 18L50 24 55 18C65 19 71 38 50 44"/>').join('')}<circle cx="50" cy="50" r="4"/></g>
        </svg>
      </span>
      <span class="knot"><i></i></span>
      </span>
    </button>
    <button class="flier" type="button" aria-label="折り鶴を飛ばす">
      <span class="crane" aria-hidden="true"><i class="wing far-wing"></i><i class="tail"></i><i class="chest"></i><i class="bill"></i><i class="wing near-wing"></i></span>
    </button>`);
  const strings=stage.querySelector('.paper-lantern');
  const crane=stage.querySelector('.flier');
  const clock=document.getElementById('clock');
  const face=art.querySelector('.clock-face');
  const dust=art.querySelector('.motes');
  for(let i=0;i<16;i++){
    const speck=document.createElement('i');
    speck.style.cssText='left:'+(3+i*17%54)+'%;top:'+(5+i*13%60)+'%;--delay:-'+(i*41%74)/10+'s;--drift:'+(5+i%5)+'s';
    dust.append(speck);
  }
  function matchClock(){
    const [h,m]=clock.textContent.split(':').map(Number);
    face.style.setProperty('--hours',((h%12)*30+m/2)+'deg');
    face.style.setProperty('--minutes',(m*6)+'deg');
  }
  matchClock();
  new MutationObserver(matchClock).observe(clock,{childList:true,subtree:true});
  let visible=true;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const animate=()=>root.dataset.motion!=='off'&&!reduced.matches&&visible&&!document.hidden;
  const open=()=>stage.classList.add('opened');
  stage.querySelector('.right-door').addEventListener('animationend',open,{once:true});
  const reset=()=>{
    stage.style.setProperty('--look-x','0');
    stage.style.setProperty('--look-y','0');
  };
  function refresh(){
    stage.classList.toggle('paused',!animate());
    if(!animate())reset();
    if(root.dataset.motion==='off'||reduced.matches)open();
  }
  if('IntersectionObserver' in window)new IntersectionObserver(([entry])=>{
    visible=entry.isIntersecting;refresh();
  }).observe(stage);
  new MutationObserver(refresh).observe(root,{attributes:true,attributeFilter:['data-motion']});
  reduced.addEventListener('change',refresh);
  document.addEventListener('visibilitychange',refresh);
  refresh();

  // No continuous script loop. The compositor eases between pointer positions.
  let raf=0,box;
  stage.addEventListener('pointerenter',()=>{box=stage.getBoundingClientRect();});
  function look(e){
    const fraction=(position,size)=>Math.max(-1,Math.min(1,position*2/size-1)).toFixed(3);
    stage.style.setProperty('--look-x',fraction(e.clientX-box.left,box.width));
    stage.style.setProperty('--look-y',fraction(e.clientY-box.top,box.height));
  }
  stage.addEventListener('pointermove',e=>{
    if(!animate()||!box||raf||e.pointerType==='touch')return;
    raf=requestAnimationFrame(()=>{
      raf=0;
      if(!box||!animate())return;
      look(e);
    });
  },{passive:true});
  stage.addEventListener('pointerleave',e=>{box=null;if(e.pointerType!=='touch')reset();});
  let spring;
  stage.addEventListener('pointerdown',e=>{
    if(e.pointerType!=='touch'||!animate()||e.target.closest('a,button'))return;
    box=stage.getBoundingClientRect();
    look(e);
    clearTimeout(spring);
    spring=setTimeout(reset,520);
    breeze();
  },{passive:true});
  let settle;
  function breeze(){
    if(!animate())return;
    clearTimeout(settle);
    strings.classList.remove('sway');
    void strings.offsetWidth;
    strings.classList.add('sway');
    settle=setTimeout(()=>strings.classList.remove('sway'),2600);
  }
  const lamp=art.querySelector('[data-object=lamp]');
  function hint(){
    const label=lamp.querySelector('span').textContent;
    strings.title='提灯 · '+label;
    strings.setAttribute('aria-label','提灯で書斎の光を'+label);
  }
  hint();
  new MutationObserver(hint).observe(lamp,{subtree:true,childList:true});
  lamp.addEventListener('click',breeze);
  strings.onclick=()=>lamp.click();
  crane.addEventListener('animationend',e=>{
    if(e.target===crane)crane.classList.remove('flying');
  });
  function flight(){
    if(!animate()||crane.matches(':focus-visible'))return;
    crane.classList.add('flying');
    breeze();
  }
  crane.onclick=()=>{
    if(!animate()){
      crane.classList.toggle('turned');
      return;
    }
    crane.classList.add('flying');
    breeze();
  };
  // Keep the bird still on subsequent page visits in this tab.
  try{
    if(!sessionStorage.getItem('kimutoshiki.paper-flight')&&animate()){
      sessionStorage.setItem('kimutoshiki.paper-flight','1');
      setTimeout(flight,1250);
    }
  }catch{}
  new MutationObserver(()=>{
    if(!animate())crane.classList.remove('flying');
    crane.setAttribute('aria-label',animate()?'折り鶴を飛ばす':'折り鶴の色を変える');
  }).observe(root,{attributes:true,attributeFilter:['data-motion']});
  if(!animate())crane.setAttribute('aria-label','折り鶴の色を変える');
}
