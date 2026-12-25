// Keep the first paint independent of Three.js and the postcard renderer.
const world = document.getElementById('main');
const surface = document.getElementById('world-canvas');
const light = document.getElementById('study-light');
const camera = document.getElementById('walk-camera');
const clock = document.getElementById('world-clock');
const modes = ['auto', 'dusk', 'night', 'day'];
const names = {auto:'自動', dusk:'夕暮れ', night:'夜', day:'昼'};
let selected = 'auto';
function applyLight() {
  const hour = Number(clock.textContent.split(':')[0]);
  const local = hour < 6 || hour >= 19 ? 'night' : hour >= 16 || hour < 8 ? 'dusk' : 'day';
  const phase = selected === 'auto' ? local : selected;
  world.dataset.light = phase;
  const next = modes[(modes.indexOf(selected)+1)%modes.length];
  light.querySelector('span').textContent = selected==='auto' ? '光を変える' : names[selected]+'の書斎';
  light.title = '日本時間 '+clock.textContent+' ｜ '+names[selected]+' → '+names[next];
  light.setAttribute('aria-label','書斎の光を変更。現在は'+names[selected]+'。次は'+names[next]);
}
light.hidden = false;
applyLight();
new MutationObserver(applyLight).observe(clock,{childList:true,characterData:true,subtree:true});
light.addEventListener('click',()=>{
  selected = modes[(modes.indexOf(selected)+1)%modes.length];
  applyLight();
});
let notebook, lastState;
function count() {
  camera.querySelector('.camera-count').textContent = notebook ? notebook.stampCount()+'/4' : '';
}
function sync(state) {
  lastState = state;
  camera.hidden = !(state.region && state.mode==='outside' && state.geometryReady && !state.outdoorsLoading);
  if(camera.hidden || !state.placeKey || state.travel || world.dataset.displayMode!=='3d') return;
  if(notebook) { notebook.visit(state.placeKey); count(); }
  else import('./keepsake.js?v=20261225-1').then(mod=>{
    notebook=mod;
    if(lastState===state) { mod.visit(state.placeKey); count(); }
  }).catch(()=>{}); // A failed optional download must never interrupt walking.
}
surface.addEventListener('worldstate',event=>sync(event.detail));
window.addEventListener('study-mode-change',()=>{ if(lastState)sync(lastState); });
window.addEventListener('travel-stamps',count);
camera.addEventListener('click',async()=>{
  camera.disabled=true;
  try {
    notebook ??= await import('./keepsake.js?v=20261225-1');
    if(camera.hidden || world.dataset.displayMode!=='3d')return;
    let captured=false;
    surface.dispatchEvent(new CustomEvent('study-capture',{detail:{read(frame, state){
      // Copy while the WebGL backbuffer is still valid, before opening the dialog.
      notebook.openPostcard(frame, state.placeKey, state.region);
      captured=true;
    }}}));
    if(!captured)throw Error('No frame');
  } catch {
    const text=camera.querySelector('.camera-count');
    text.textContent='再試行';
    setTimeout(count,3200);
  } finally { camera.disabled=false; }
});
