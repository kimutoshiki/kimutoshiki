let catalogPromise;
const catalog = () => catalogPromise ||= import('../scene/photo-catalog.js?v=20261106-craft1').then(module => module.PHOTO_CATALOG);
const alt = photo => photo.originalName.replace(/\.[^.]+$/, '').replace('＠', ' / ');
const photoHash = photo => '#photo-' + photo.id;
const canView = () => typeof HTMLDialogElement !== 'undefined' && typeof HTMLDialogElement.prototype.showModal === 'function';
const ordinal = n => String(n).padStart(2, '0');

let viewer, activePhoto, previousFocus, sequence, useHistory = false;
function makeViewer() {
  if (viewer) return viewer;
  viewer = document.createElement('dialog');
  viewer.className = 'photo-viewer';
  viewer.setAttribute('aria-labelledby', 'photo-viewer-title');
  viewer.innerHTML = `
    <div class="photo-viewer-top">
      <span class="photo-counter"></span>
      <a class="photo-original" target="_blank" rel="noopener" aria-label="原寸の写真を新しいタブで開く"><span></span>原寸で開く ↗</a>
      <button type="button" class="photo-close" aria-label="写真を閉じる">×</button>
    </div>
    <div class="photo-viewer-image"></div>
    <div class="photo-viewer-bottom">
      <button type="button" class="photo-prev" aria-label="前の写真">←</button>
      <div aria-live="polite" aria-atomic="true"><h2 id="photo-viewer-title"></h2><p class="photo-subject"></p></div>
      <button type="button" class="photo-next" aria-label="次の写真">→</button>
    </div>`;
  document.body.append(viewer);
  viewer.querySelector('.photo-close').addEventListener('click', () => closeViewer());
  viewer.querySelector('.photo-prev').addEventListener('click', () => step(-1));
  viewer.querySelector('.photo-next').addEventListener('click', () => step(1));
  viewer.addEventListener('cancel', event => { event.preventDefault(); closeViewer(); });
  viewer.addEventListener('keydown', event => {
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault();
      step(event.key === 'ArrowLeft' ? -1 : 1);
    }
  });

  // Leave vertical gestures and pinch zoom to the browser.
  let swipe;
  const area = viewer.querySelector('.photo-viewer-image');
  area.addEventListener('pointerdown', event => {
    swipe = null;
    if (event.pointerType !== 'touch' || !event.isPrimary || window.visualViewport?.scale > 1) return;
    swipe = event;
    area.setPointerCapture(event.pointerId);
  });
  area.addEventListener('pointercancel', () => { swipe = null; });
  area.addEventListener('pointerup', event => {
    if (!swipe || event.pointerId !== swipe.pointerId) return;
    const dx = event.clientX - swipe.clientX, dy = event.clientY - swipe.clientY;
    swipe = null;
    if (Math.abs(dx) > Math.max(44, Math.abs(dy) * 1.6)) step(dx > 0 ? -1 : 1);
  });
  return viewer;
}

function closeViewer(fromURL = false) {
  if (!viewer?.open) return;
  viewer.close();
  document.documentElement.classList.remove('photo-open');
  viewer.querySelector('.photo-viewer-image').replaceChildren();
  previousFocus?.focus?.({preventScroll:true});
  if (useHistory && !fromURL && location.hash === photoHash(activePhoto)) {
    // A direct link may be the first page the visitor has seen here.
    if (history.state?.photoOverlay) history.back();
    else history.replaceState(history.state, '', location.pathname + location.search);
  }
  activePhoto = null;
}

function step(direction) {
  if (sequence.length < 2) return;
  const next = sequence[(sequence.indexOf(activePhoto) + direction + sequence.length) % sequence.length];
  if (useHistory) history.replaceState(history.state, '', photoHash(next));
  showPhoto(next);
}

function showPhoto(photo) {
  activePhoto = photo;
  const dialog = makeViewer(), image = document.createElement('img');
  const area = dialog.querySelector('.photo-viewer-image');
  image.alt = alt(photo);
  image.width = photo.width;
  image.height = photo.height;
  image.decoding = 'async';
  image.draggable = false;
  area.style.setProperty('--photo-placeholder', `url("${photo.thumb}")`);
  area.replaceChildren(image);
  image.addEventListener('load', async () => {
    // Keep the thumbnail visible while the standard image is decoding.
    if (image.decode) await image.decode().catch(() => {});
    if (image.isConnected) area.style.removeProperty('--photo-placeholder');
  }, {once:true});
  image.addEventListener('error', () => {
    if (!image.isConnected) return;
    image.src = photo.thumb;
    const warning = document.createElement('span');
    warning.setAttribute('role', 'status');
    warning.textContent = '標準画像を読み込めませんでした。';
    area.append(warning);
  }, {once:true});
  image.src = photo.src;
  const original = dialog.querySelector('.photo-original');
  original.href = photo.full || photo.src;
  original.querySelector('span').textContent = photo.width + ' × ' + photo.height;
  dialog.querySelector('#photo-viewer-title').textContent = photo.location;
  dialog.querySelector('.photo-subject').textContent = alt(photo).split(' / ')[0];
  dialog.querySelector('.photo-counter').textContent = ordinal(sequence.indexOf(photo) + 1) + ' / ' + ordinal(sequence.length);
  for (const button of dialog.querySelectorAll('.photo-prev,.photo-next')) button.disabled = sequence.length < 2;
  if (!dialog.open) {
    document.documentElement.classList.add('photo-open');
    dialog.showModal();
    dialog.querySelector('.photo-close').focus({preventScroll:true});
  }
}

// The optional room viewer uses this entry point without changing its own URL.
export async function openPhotoById(id, source) {
  const photos = await catalog();
  const photo = photos.find(item => item.id === id);
  if (!photo) return false;
  if (!canView()) { location.href = photo.src; return true; }
  sequence = photos;
  previousFocus = source?.focus ? source : document.activeElement;
  useHistory = false;
  showPhoto(photo);
  return true;
}

function photoCard(photo, index, linked, open) {
  const figure = document.createElement('figure');
  figure.className = 'gallery-photo';
  figure.style.setProperty('--ratio', photo.width / photo.height);
  const link = document.createElement('a');
  link.href = linked ? photoHash(photo) : photo.src;
  link.setAttribute('aria-label', alt(photo) + 'の写真を大きく見る');
  const image = document.createElement('img');
  image.alt = alt(photo);
  image.width = photo.width;
  image.height = photo.height;
  image.loading = 'lazy';
  image.decoding = 'async';
  image.src = photo.thumb;
  link.append(image);
  if (canView()) {
    link.setAttribute('aria-haspopup', 'dialog');
    link.addEventListener('click', event => {
      if (event.button || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      if (linked) history.pushState({...history.state, photoOverlay:true}, '', photoHash(photo));
      open(photo);
    });
  }
  const caption = document.createElement('figcaption');
  const number = document.createElement('span'), place = document.createElement('strong');
  number.className = 'photo-number';
  number.textContent = ordinal(index + 1);
  place.textContent = photo.location;
  caption.append(number, place);
  figure.append(link, caption);
  return figure;
}

export async function populateGallery(container) {
  if (!container) return;
  try {
    const photos = await catalog();
    if (!container.isConnected) return;
    const page = container.id === 'photo-collection' && document.body.dataset.page === 'photos';
    const linked = page && canView();
    const finder = page && document.querySelector('.photo-finder');
    const search = finder && finder.querySelector('input');
    let visible = photos;
    function open(photo) {
      previousFocus = cards[photos.indexOf(photo)].querySelector('a');
      sequence = visible;
      useHistory = linked;
      showPhoto(photo);
    }
    const cards = photos.map((photo, i) => photoCard(photo, i, linked, open));
    const empty = document.createElement('p');
    empty.className = 'gallery-status';
    empty.hidden = true;
    empty.textContent = '写真が見つかりません。ほかの地名や言葉をお試しください。';
    container.replaceChildren(...cards, empty);
    if (search) {
      const normalize = value => value.normalize('NFKC').toLowerCase().replace(/[\u3041-\u3096]/g, c => String.fromCharCode(c.charCodeAt(0) + 96));
      const descriptions = photos.map(photo => normalize(photo.location + ' ' + alt(photo)));
      const count = finder.querySelector('.photo-count');
      function filter() {
        const terms = normalize(search.value.trim()).split(/\s+/);
        visible = photos.filter((_, i) => {
          cards[i].hidden = !terms.every(term => descriptions[i].includes(term));
          return !cards[i].hidden;
        });
        count.textContent = visible.length === photos.length ? '全' + photos.length + '枚' : visible.length + ' / ' + photos.length + '枚';
        empty.hidden = visible.length !== 0;
      }
      search.addEventListener('input', filter);
      finder.hidden = false;
      filter();
    }
    if (linked) {
      function syncHash() {
        const target = photos.find(photo => photoHash(photo) === location.hash);
        if (!target) { if (useHistory) closeViewer(true); return; }
        if (activePhoto === target) return;
        if (!visible.includes(target) && search) {
          search.value = '';
          search.dispatchEvent(new Event('input'));
        }
        open(target);
      }
      window.addEventListener('hashchange', syncHash);
      syncHash();
    }
  } catch (error) {
    const message = document.createElement('p'); message.className = 'gallery-status'; message.textContent = '写真を読み込めませんでした。';
    const retry = document.createElement('button'); retry.className = 'gallery-retry'; retry.textContent = 'もう一度読み込む';
    retry.addEventListener('click', () => { catalogPromise = null; populateGallery(container); });
    container.replaceChildren(message, retry); console.error('Photo catalog could not load', error);
  }
}
