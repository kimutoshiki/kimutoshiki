// Colour accents are shared by all pages. The throw and flower remain local.
const leads = [
  ['blue','青','#246192','#5eacdf'],
  ['red','赤','#b33e54','#ef7f86'],
  ['green','緑','#237765','#5fbea0'],
  ['violet','紫','#7450a2','#b38adc']
];
const cut = name => '<span aria-hidden="true" class="cutout" data-paper="'+name+'"></span>';

export function mountCraft() {
  const art = document.getElementById('study-artwork');
  if (!art || art.querySelector('.pencil-case')) return;
  const quiet = () => document.documentElement.dataset.motion === 'off' || !Element.prototype.animate;
  art.insertAdjacentHTML('beforeend', `
    <button class="craft-tool desk-pencils" type="button" aria-label="配色" aria-controls="desk-colors" aria-expanded="false">${cut('pencils')}</button>
    <button class="craft-tool desk-memo" type="button" aria-label="付箋">
      ${cut('notes')}<span class="memo-fold" aria-hidden="true"><i></i></span>
    </button>
    <button class="craft-tool desk-seed" type="button" aria-label="折り紙の花を咲かせる" aria-pressed="false">
      ${cut('plant')}${cut('tulip')}
      <span class="cut-petals" aria-hidden="true"><i></i><i></i><i></i><i></i></span>
    </button>
    <div class="pencil-case">
      <button class="craft-tool drawer-pull" type="button" aria-label="配色" aria-controls="desk-colors" aria-expanded="false">
        ${cut('palette')}<i aria-hidden="true"></i>
      </button>
      <div id="desk-colors" role="group" aria-label="配色" hidden>
        ${leads.map(([id,name,lead,paint])=>'<button type="button" class="color-pencil" data-pencil="'+id+'" aria-label="'+name+'" style="--lead:'+lead+';--paint:'+paint+'"><i></i></button>').join('')}
        <button type="button" class="color-pencil" data-pencil="default" aria-label="元の配色"><b aria-hidden="true"></b></button>
      </div>
    </div>
  `);

  const cup = art.querySelector('.desk-pencils');
  const memo = art.querySelector('.desk-memo');
  const plant = art.querySelector('.desk-seed');
  const drawer = art.querySelector('.pencil-case');
  const handle = drawer.querySelector('.drawer-pull');
  const colors = drawer.querySelector('#desk-colors');
  let trigger = handle;
  function openCase(value) {
    colors.hidden = !value;
    for (const control of [cup,handle]) control.setAttribute('aria-expanded', String(value));
    if (!value) return;
    for (const pencil of colors.children) {
      pencil.setAttribute('aria-pressed',String(pencil.dataset.pencil === (document.documentElement.dataset.palette || 'default')));
    }
  }
  for (const control of [cup,handle]) control.onclick = event => {
    trigger = control;
    openCase(colors.hidden);
    if (!colors.hidden && !event.detail) colors.querySelector('[aria-pressed=true]').focus({preventScroll:true});
  };
  let pulse;
  colors.addEventListener('click',event=>{
    if (!event.target.closest('[data-pencil]')) return;
    openCase(false);
    trigger.focus({preventScroll:true});
    clearTimeout(pulse);
    if (!quiet()) {
      art.classList.add('fresh-color');
      pulse = setTimeout(()=>art.classList.remove('fresh-color'),800);
    }
  });

  plant.onclick = () => {
    const open = plant.getAttribute('aria-pressed') !== 'true';
    plant.setAttribute('aria-pressed',String(open));
    plant.setAttribute('aria-label',open?'折り紙の芽に戻す':'折り紙の花を咲かせる');
  };
  memo.onclick = () => {
    if (quiet()) memo.classList.toggle('folded');
    else if (!memo.classList.contains('launched')) {
      memo.classList.add('launched');
      art.querySelector('#study-cat').dispatchEvent(new Event('cat-plane'));
    }
  };
  memo.addEventListener('animationend',e=>{
    if (e.animationName === 'memo-flight') memo.classList.remove('launched');
  });
  function elsewhere(e) {
    if (!colors.hidden && !drawer.contains(e.target) && !cup.contains(e.target)) openCase(false);
  }
  document.addEventListener('pointerdown',elsewhere,{passive:true});
  document.addEventListener('focusin',elsewhere);
  function reset() {
    if (colors.contains(document.activeElement)) trigger.focus({preventScroll:true});
    openCase(false);
    memo.classList.remove('folded','launched');
  }
  document.addEventListener('keydown',e=>{ if (e.key === 'Escape') reset(); });
  window.addEventListener('pagehide',reset);
  document.addEventListener('visibilitychange',()=>{ if (document.hidden) reset(); });
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry])=>{ if (!entry.isIntersecting) reset(); }).observe(art);
  }
  new MutationObserver(reset).observe(document.documentElement,{attributes:true,attributeFilter:['data-motion']});
  reset();

  // Keep the drawer handle usable even if the pictures were blocked.
  Promise.all(['learning','classroom'].map(name=>{
    const sheet = new Image();
    sheet.src = 'images/stickers/'+name+'.webp';
    return sheet.decode();
  })).catch(()=>{for (const tool of [cup,memo,plant]) tool.remove();});
}
