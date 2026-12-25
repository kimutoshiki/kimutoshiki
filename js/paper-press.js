// One small folded-paper burst per real activation. No sound or animation loop.
const system=matchMedia('(prefers-reduced-motion: reduce)');
const root=document.documentElement;
const quiet=()=>system.matches||root.dataset.motion==='off';
const layers=new Set();
const key='kimutoshiki.paper-landing';
function burst(x,y) {
  if(quiet()||document.hidden||!document.body)return;
  if(layers.size>=3){
    const oldest=layers.values().next().value;
    oldest.remove();layers.delete(oldest);
  }
  const layer=document.createElement('span');
  layer.className='paper-pop';
  layer.setAttribute('aria-hidden','true');
  const host=document.querySelector('dialog[open]')||document.body;
  host.append(layer);
  const box=layer.getBoundingClientRect();
  layer.style.left=x-box.left+'px';
  layer.style.top=y-box.top+'px';
  for(let i=0;i<7;i++){
    const petal=document.createElement('i');
    const angle=i*2*Math.PI/7+Math.random()*.3;
    const radius=24+Math.random()*19;
    petal.style.setProperty('--px',Math.cos(angle)*radius+'px');
    petal.style.setProperty('--py',Math.sin(angle)*radius+'px');
    petal.style.setProperty('--turn',(Math.random()-.5)*320+'deg');
    layer.append(petal);
  }
  layers.add(layer);
  const cleanup=()=>{layer.remove();layers.delete(layer)};
  setTimeout(cleanup,670);
}
function clear(){
  for(const layer of layers)layer.remove();
  layers.clear();
}
window.addEventListener('pagehide',clear);
system.addEventListener('change',clear);
new MutationObserver(()=>{if(quiet())clear()}).observe(root,{attributes:true,attributeFilter:['data-motion']});
document.addEventListener('click',event=>{
  if(!event.isTrusted||event.button!==0||quiet()||event.target.closest('#motion,.motion-switch,input,select,textarea,[contenteditable]'))return;
  let x=event.clientX,y=event.clientY;
  if(!event.detail&&event.target instanceof Element){
    const b=event.target.getBoundingClientRect();
    x=b.left+b.width/2;y=b.top+b.height/2;
  }
  burst(x,y);
  const link=event.target.closest('a[href]');
  if(!link||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey||link.target||link.origin!==location.origin||link.pathname===location.pathname)return;
  // A page can change before the first frame. Finish that gesture on arrival.
  queueMicrotask(()=>{
    if(event.defaultPrevented)return;
    try{sessionStorage.setItem(key,JSON.stringify([link.pathname,Date.now(),x/innerWidth,y/innerHeight]));}catch{}
  });
},true);
window.addEventListener('pageshow',()=>{
  try{
    const value=sessionStorage.getItem(key);
    if(value===null)return;
    sessionStorage.removeItem(key);
    const [path,time,x,y]=JSON.parse(value);
    if(path===location.pathname&&Date.now()-time<1800)burst(x*innerWidth,y*innerHeight);
  }catch{}
});
