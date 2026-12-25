// Coordinates are in the original 1536 × 1024 papercraft illustration.
// Use the actual responsive image, including its paper grain. The cutouts
// never request another copy and only allocate pixels on first interaction.
const pieces = {
  blog: [527, 518, 255, 50, 'M546 518H771L782 568H527V565Z'],
  contact: [818, 528, 194, 54, 'M819 528H988L1012 580L830 581Z'],
  pen: [1095, 539, 133, 16, 'M1096 547L1107 540H1221Q1228 540 1226 554H1107L1096 549Z'],
  profile: [578, 257, 120, 259, 'M579 515V503L585 490H591V480H603V437H600V423L608 417H616V410H621V394H610L613 361L601 345L612 302L629 288L625 282V269L616 267V264L635 258L655 264V267L645 269V284L642 290L658 301L667 345L662 346L666 393H657V410H664V417H675L678 437H675V479H684L686 489H694L697 503L694 515Z'],
  research: [299, 302, 263, 218, 'M313 487V304L323 320L331 320L338 302L345 320H352L358 303L366 321L373 304L376 355V401L405 382H508L542 404V465Q559 466 558 486L562 487V502L544 520H378V499H300Q299 484 313 487Z'],
  photos: [743, 313, 234, 205, 'M747 517L744 487H805V469H814V428H793V423L819 410V403Q805 403 804 397L831 386V379Q818 378 818 372Q851 367 848 347Q834 347 830 342Q849 341 854 314L858 316L860 322H894L897 314L902 320Q906 341 923 342Q920 348 907 348V364L936 372Q935 378 925 379V387L949 397Q948 404 932 403V410L963 424L959 428H947V469L969 487L976 503V517Z'],
  bank: [993, 369, 229, 152, 'M994 486L1000 482V420H1011L1018 403L1014 399Q1021 382 1037 378V370H1042V378Q1060 382 1064 407H1151L1186 426L1197 403L1211 425V503L1221 505V520H1025L994 496Z']
};

function cutout(image, name) {
  const [x, y, w, h, path] = pieces[name];
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;
  ctx.translate(-x, -y);
  ctx.clip(new Path2D(path));
  ctx.drawImage(image, 0, 0, 1536, 1024);
  return canvas;
}

export function mountFolds() {
  const art = document.getElementById('study-artwork');
  const image = art?.querySelector('.study-image');
  if (!image || art.querySelector('.desk-folds') || !window.Path2D) return;
  const layer = document.createElement('div');
  layer.className = 'desk-folds';
  layer.setAttribute('aria-hidden', 'true');
  art.insertBefore(layer, art.querySelector('.sunlight'));

  const pen = document.createElement('button');
  pen.className = 'desk-object';
  pen.type = 'button';
  pen.dataset.object = 'pen';
  pen.setAttribute('aria-label', 'ペンで便箋にハートを描く');
  pen.innerHTML = '<span>便箋に描く</span>';
  art.querySelector('[data-object=contact]').after(pen);

  const quiet = matchMedia('(prefers-reduced-motion: reduce)');
  const still = () => quiet.matches || document.documentElement.dataset.motion === 'off';
  const folds = new Map();
  function getFold(name) {
    if (!image.naturalWidth) return;
    if (folds.has(name)) return folds.get(name);
    const texture = cutout(image, name);
    if (!texture) return;
    const [x, y, w, h] = pieces[name];
    const piece = document.createElement('div');
    piece.className = 'desk-fold df-' + name;
    if (!['blog','contact','pen'].includes(name)) piece.classList.add('df-model');
    Object.assign(piece.style, {
      left: x/1536*100+'%', top: y/1024*100+'%',
      width: w/1536*100+'%', height: h/1024*100+'%'
    });
    piece.append(texture);
    if (name === 'blog') {
      piece.insertAdjacentHTML('afterbegin','<i></i><i></i><i></i>');
    } else if (name === 'contact') {
      piece.insertAdjacentHTML('beforeend',`
        <i class="df-flap"></i>
        <i class="df-note">
          <svg viewBox="0 0 100 66" fill="none" stroke-linecap="round">
            <path d="M13 41H87M13 50H72" stroke="#9dc5dc" stroke-width="2.4"/>
            <path class="df-ink" d="M14 30Q37 36 56 19C69 7 47 4 50 21C37-1 27 20 49 29Q62 34 85 23" stroke="#e4718c" stroke-width="3"/>
          </svg>
        </i>
        <i class="df-pocket"></i>`);
    }
    layer.append(piece);
    folds.set(name, piece);
    // Commit the resting pose once, so even the first hover unfolds.
    piece.getBoundingClientRect();
    return piece;
  }

  // A pen press demonstrates the letter without following the contact link.
  // No pointer capture, navigation delays or changes to link activation.
  let current, timer;
  function rest() {
    clearTimeout(timer);
    current = null;
    for (const piece of folds.values()) piece.classList.remove('df-up', 'df-writing');
  }
  function lift(name, write = false) {
    if (still() && !write) return;
    if (current !== name) rest();
    current = name;
    const piece = getFold(name);
    piece?.classList.add('df-up');
    if (write) {
      const envelope = getFold('contact');
      envelope?.classList.add('df-up', 'df-writing');
      piece?.classList.add('df-writing');
      clearTimeout(timer);
      timer = setTimeout(rest, 1850);
    }
  }
  for (const name of Object.keys(pieces)) {
    const link = art.querySelector('[data-object=' + name + ']');
    if (!link) continue;
    link.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') lift(name); });
    link.addEventListener('pointerdown', () => lift(name));
    link.addEventListener('focus', () => { if (link.matches(':focus-visible')) lift(name); });
    const leave = () => {
      if (current === name && !folds.get(name)?.classList.contains('df-writing')) rest();
    };
    link.addEventListener('pointerleave', leave);
    link.addEventListener('pointercancel', leave);
    link.addEventListener('blur', leave);
    if (name !== 'pen') link.addEventListener('click', rest);
  }
  pen.addEventListener('click', () => lift('pen', true));
  pen.addEventListener('keydown', e => { if (e.key === 'Escape') rest(); });
  window.addEventListener('pagehide', rest);
  quiet.addEventListener('change', rest);
  new MutationObserver(rest).observe(document.documentElement, {attributes:true, attributeFilter:['data-motion']});
  image.addEventListener('load', () => { rest(); layer.replaceChildren(); folds.clear(); });
}
