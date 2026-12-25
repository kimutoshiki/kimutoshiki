import {paintSeason} from './seasonal-frame.js?v=20261225-p1';
// Focal points are fractions of the existing, uncropped 3:2 views.
const views = [
  {
    key: 'okuma-auditorium', name: '大隈講堂', area: '東京・早稲田大学',
    source: 'https://www.waseda.jp/culture/news/2020/04/20/10208/',
    alt: '広場の奥に立つ大隈講堂。左に時計塔、正面に三つのアーチが並ぶ。',
    caption: '広い石畳の先に、空へ伸びる時計塔。正面の階段を目でたどると、三つのアーチが並びます。',
    details: [
      ['時計塔の頂部', .295, .20, 2.6, '時計の上に、細く尖った白い壁が立ち上がります。縦長の開口部の下には、四つ葉のような小さな飾りが並びます。'],
      ['三つのアーチ', .563, .675, 2.9, 'アーチの奥には円形の飾りが一つずつ。扉の下半分にも、細い線を組み合わせた透かし模様があります。'],
    ],
  },
  {
    key: 'okuma-statue', name: '大隈重信像', area: '東京・早稲田大学',
    source: 'https://www.waseda.jp/culture/archives/other/2026/04/27/7343/',
    alt: '秋の木々に囲まれた大隈重信像。角帽とガウンを身に着け、石の台座に立つ。',
    caption: '色づいた木々の間から、角帽の輪郭が空に浮かびます。ガウンの裾から足元へ、右手の杖がまっすぐ伸びています。',
    details: [
      ['角帽と房', .51, .135, 4, '四角い帽子の右端に、短い房が垂れています。帽子の影の下には、眉や頬の凹凸がくっきりと見えます。'],
      ['ガウンのひだと杖', .485, .37, 2.7, '右の袖口からのぞく手が握るのは、細かな節のある杖。ガウンには肩から裾へ、深い縦のひだが続きます。'],
    ],
  },
  {
    key: 'karatsu-castle', name: '唐津城', area: '佐賀・唐津市',
    source: 'https://www.asobo-saga.jp/spots/detail/83cd698f-0214-46e2-8fbd-3dc0e772f7c5',
    alt: '石段と石垣の上にそびえる唐津城の天守。白壁に灰色の瓦屋根が重なり、最上階には赤い高欄がある。',
    caption: '天守の白壁を横切る瓦屋根。軒先の反りを一段ずつ追うと、青空の下に赤い高欄が現れます。',
    details: [
      ['破風と赤い高欄', .555, .268, 2.25, '正面の大きな三角の破風と、その上の小さな破風。二つの間を、赤い高欄が建物の角まで回り込んでいます。'],
      ['石垣と石段', .595, .756, 2.25, '石段の右に、形も大きさも違う石が積み重なります。石垣の角では、横長の石の向きが交互に変わります。'],
    ],
  },
  {
    key: 'karatsu-bank', name: '旧唐津銀行', area: '佐賀・唐津市',
    source: 'https://karatsu-bank.jp/', alt: '旧唐津銀行の赤れんが色の壁。中央に三つのアーチ窓、左右に柱のある玄関が並ぶ。',
    caption: '赤いれんがと淡い色の縁取りが、窓の形を際立たせています。屋根を見上げると、三つの小窓も顔をのぞかせています。',
    details: [
      ['扇形の窓枠', .563, .399, 3.8, '半円の窓には、中心から放射状に伸びる線と弧を重ねた模様。外側のアーチでも、れんがと明るい色の石が交互に並びます。'],
      ['玄関の柱頭', .284, .582, 3.4, '左の玄関を囲む二本の丸い柱。柱の上端には小さな渦巻きがあり、三角の屋根の下には四角い飾りが連なります。'],
    ],
  },
];
const frameTime = 5500;
const number = i => String(i + 1).padStart(2, '0');

function picture(view, width, retry) {
  const img = new Image();
  img.alt = view.alt;
  img.draggable = false;
  img.width = 1536;
  img.height = 1024;
  const file = '../images/outdoors/' + view.key + '-' + width + '.webp?v=atelier1';
  img.src = new URL(file + (retry ? '&retry=' + Date.now() : ''), import.meta.url).href;
  return img.decode().then(() => img);
}

export function mountArchitecture(container) {
  if (container.querySelector('.arch-gallery')) return;
  container.innerHTML = '<div class="arch-gallery" role="group" aria-label="風景の図録">' +
    '<div class="arch-index" role="group" aria-label="風景を選ぶ">' +
    views.map((v, i) => '<button type="button"><span aria-hidden="true">' + number(i) + '</span>' + v.name + '</button>').join('') +
    '</div><div class="arch-layout"><div class="arch-media">' +
    '<div class="arch-screen"><button type="button" class="arch-photo" disabled></button>' +
    '<span class="arch-film-title" aria-hidden="true"></span>' +
    '<span class="arch-back" aria-hidden="true">全景に戻す</span>' +
    '<div class="arch-loading"><span role="status"></span><button type="button" hidden>再読み込み</button></div></div>' +
    '<div class="arch-controls"><button type="button" class="arch-play" disabled>4枚を自動再生</button>' +
    '<button type="button" class="arch-prev" aria-label="前の風景">←</button>' +
    '<span class="arch-number"></span><button type="button" class="arch-next" aria-label="次の風景">→</button></div></div>' +
    '<div class="arch-notes"><div class="arch-label" aria-live="polite" aria-atomic="true">' +
    '<p class="arch-area"></p><h3></h3><p class="arch-caption"></p></div>' +
    '<div class="arch-details" role="group" aria-label="細部を拡大">' +
    '<button type="button" disabled></button><button type="button" disabled></button></div>' +
    '<div class="arch-actions"><button type="button" class="arch-card" disabled>絵葉書を作る</button>' +
    '<a target="_blank" rel="noopener noreferrer">参考資料 <span aria-hidden="true">↗</span></a></div>' +
    '<p class="arch-message" role="status"></p></div></div></div>';
  const find = selector => container.querySelector(selector);
  const root = find('.arch-gallery'), photo = find('.arch-photo'), card = find('.arch-card');
  const choices = [...container.querySelectorAll('.arch-index button')];
  const details = [...container.querySelectorAll('.arch-details button')];
  const play = find('.arch-play'), loading = find('.arch-loading'), retry = find('.arch-loading button');
  const caption = find('.arch-caption'), message = find('.arch-message');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const allowMotion = () => !reduced.matches && document.documentElement.dataset.motion !== 'off';
  let index = 0, generation = 0, remaining = 0, timer, full, image, crop;
  const choicesFrame = document.getElementById('corners');
  const plate = document.createElement('canvas');
  plate.className = 'arch-frame';
  plate.hidden = true;
  plate.setAttribute('aria-hidden', 'true');
  photo.after(plate);
  if (choicesFrame) {
    choicesFrame.hidden = false;
    const choices = choicesFrame.querySelectorAll('button');
    for (const button of choices) button.onclick = () => {
      stop();
      if (crop) focusOn(null);
      choices.forEach(item => item.setAttribute('aria-pressed', String(button === item)));
      paintSeason(plate, button.value);
      plate.hidden = !button.value;
      if (allowMotion() && !plate.hidden) plate.animate?.([{opacity:0},{opacity:1}],{duration:380});
    };
  }

  function stop() {
    clearTimeout(timer);
    remaining = 0;
    root.classList.remove('arch-playing');
    if (image?.classList.contains('arch-fade')) {
      image.classList.remove('arch-fade');
      photo.replaceChildren(image);
    }
    play.textContent = '4枚を自動再生';
    play.disabled = photo.disabled;
    find('.arch-label').setAttribute('aria-live', 'polite');
  }

  // A single circuit, measured from each image's successful decode.
  function schedule() {
    if (!remaining) return;
    timer = setTimeout(() => {
      if (--remaining > 0) show(index + 1);
      else stop();
    }, frameTime);
  }

  function fullImage() {
    if (image.naturalWidth === 1536) return Promise.resolve(image);
    return full ??= picture(views[index], 1536);
  }

  function focusOn(point) {
    stop();
    message.textContent = '';
    crop = crop === point ? null : point;
    const view = views[index];
    caption.textContent = crop?.[4] || view.caption;
    details.forEach((button, i) => button.setAttribute('aria-pressed', String(crop === view.details[i])));
    root.classList.toggle('arch-zoomed', !!crop);
    photo.setAttribute('aria-label', view.alt + (crop ? ' 全景に戻す' : ' 選んだ位置を拡大'));
    if (!crop) {
      image.style.transform = '';
      return;
    }
    const [, x, y, requested] = crop;
    const zoom = Math.min(requested, Math.max(2, 1536 / photo.clientWidth));
    const offset = n => 100 * Math.max(1 - zoom, Math.min(0, .5 - n * zoom)) + '%';
    image.style.transform = 'translate(' + offset(x) + ',' + offset(y) + ') scale(' + zoom + ')';
    if (image.naturalWidth === 1536) return;
    const current = generation;
    fullImage().then(sharp => {
      if (current !== generation || !crop || image === sharp) return;
      sharp.style.transform = image.style.transform;
      image.replaceWith(sharp);
      image = sharp;
    }).catch(() => {
      if (current !== generation) return;
      full = null;
      if (crop) message.textContent = '高解像度の画像が読み込めないため、通常の画像を拡大しています。';
    });
  }

  async function show(next, refresh = false) {
    const current = ++generation;
    index = (next + views.length) % views.length;
    const view = views[index];
    crop = null;
    full = null;
    message.textContent = '';
    root.classList.remove('arch-zoomed');
    root.setAttribute('aria-busy', 'true');
    choices.forEach((button, i) => button.setAttribute('aria-pressed', String(i === index)));
    details.forEach((button, i) => {
      button.disabled = true;
      button.textContent = view.details[i][0];
      button.setAttribute('aria-pressed', 'false');
    });
    find('.arch-number').textContent = number(index) + ' / 04';
    find('.arch-area').textContent = view.area;
    find('.arch-notes h3').textContent = view.name;
    find('.arch-actions a').href = view.source;
    caption.textContent = view.caption;
    photo.disabled = card.disabled = true;
    play.disabled = !remaining;
    retry.hidden = true;
    loading.hidden = !!(remaining && image);
    find('.arch-loading span').textContent = view.name + 'を読み込んでいます…';
    const width = photo.clientWidth * devicePixelRatio;
    try {
      const incoming = await picture(view, width <= 768 ? 768 : width <= 1280 ? 1280 : 1536, refresh);
      if (current !== generation) return;
      const previous = image;
      image = incoming;
      if (previous && remaining && allowMotion()) {
        previous.setAttribute('aria-hidden', 'true');
        photo.replaceChildren(previous, image);
        image.className = 'arch-fade';
        image.addEventListener('animationend', () => previous.remove(), { once: true });
      } else photo.replaceChildren(image);
      photo.setAttribute('aria-label', view.alt + ' 選んだ位置を拡大');
      find('.arch-film-title').textContent = view.name;
      loading.hidden = true;
      photo.disabled = play.disabled = card.disabled = false;
      details.forEach(button => { button.disabled = false; });
      schedule();
    } catch {
      if (current !== generation) return;
      stop();
      play.disabled = true;
      photo.replaceChildren();
      image = null;
      find('.arch-loading span').textContent = '風景を読み込めませんでした。';
      loading.hidden = false;
      retry.hidden = false;
    } finally {
      if (current === generation) root.removeAttribute('aria-busy');
    }
  }

  function select(i) {
    stop();
    show(i);
  }
  choices.forEach((button, i) => button.onclick = () => select(i));
  details.forEach((button, i) => button.onclick = () => focusOn(views[index].details[i]));
  retry.onclick = () => show(index, true);
  find('.arch-prev').onclick = () => select(index - 1);
  find('.arch-next').onclick = () => select(index + 1);
  photo.onclick = event => {
    const rect = photo.getBoundingClientRect();
    const x = event.detail ? (event.clientX - rect.left) / rect.width : .5;
    const y = event.detail ? (event.clientY - rect.top) / rect.height : .5;
    focusOn(crop ? null : ['', x, y, 3.5]);
  };
  play.onclick = () => {
    if (remaining) { stop(); return; }
    if (crop) focusOn(null);
    remaining = views.length;
    root.classList.add('arch-playing');
    play.textContent = '再生を停止';
    find('.arch-label').setAttribute('aria-live', 'off');
    schedule();
  };
  card.onclick = async () => {
    stop();
    card.disabled = true;
    message.textContent = '';
    const current = generation;
    try {
      const [{ openPostcard }, source] = await Promise.all([
        import('./keepsake.js?v=20261225-p1'),
        fullImage().catch(() => {
          if (current === generation) full = null;
          return image;
        }),
      ]);
      if (current === generation) openPostcard(source, views[index].key, plate.hidden ? null : plate);
    } catch {
      if (current === generation) message.textContent = '絵葉書を作れませんでした。もう一度お試しください。';
    } finally {
      if (current === generation) card.disabled = false;
    }
  };
  root.addEventListener('keydown', event => {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    if (event.key === 'Escape') {
      stop();
      if (crop) focusOn(null);
    }
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    event.preventDefault();
    select(index + (event.key === 'ArrowLeft' ? -1 : 1));
    if (choices.includes(event.target)) choices[index].focus({ preventScroll: true });
  });
  document.addEventListener('visibilitychange', () => { if (document.hidden) stop(); });
  reduced.addEventListener('change', stop);
  new MutationObserver(stop).observe(document.documentElement, { attributes: true, attributeFilter: ['data-motion'] });
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(([entry]) => { if (!entry.isIntersecting) stop(); });
    observer.observe(photo);
  }
  show(0);
}
