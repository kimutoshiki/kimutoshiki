import { PHOTO_CATALOG } from '../scene/photo-catalog.js?v=20261106-craft1';
import { readNotebookArticles } from './notebook-articles.js';

// Hand-placed anchors on the original, uncropped 1672 × 941 atlas sheets.
// Each tuple contains the place, pin, label, catalog ID and optional journal ID.
// Labels sit outside the crowded coastlines so they remain selectable on phones.
const sheets = [
  {
    name: '日本', file: 'japan', places: [
      ['早稲田', 976, 510, 1330, 539, 'waseda-night', 'post-20260524-12'],
      ['石巻', 1037, 400, 1350, 228, 'okawa-remembrance', 'post-20260311-22'],
      ['米沢', 999, 428, 760, 212, 'yonezawa-stillness'],
      ['鈴鹿', 867, 537, 894, 770, 'suzuka-spring'],
      ['佐賀市', 638, 601, 348, 792, 'saga-aspiration', 'post-20260501-18'],
      ['唐津', 619, 582, 469, 506, 'hirano-memories', 'post-20260410-20']
    ]
  },
  {
    name: 'ヨーロッパ', file: 'europe', places: [
      ['ロンドン', 651, 445, 1156, 367, 'london-time'],
      ['エディンバラ', 609, 348, 397, 196, 'edinburgh-beginnings'],
      ['マンチェスター', 628, 397, 365, 590, 'manchester-matchday'],
      ['パリ', 673, 507, 836, 772, 'paris-blue-hour'],
      ['ニース', 751, 592, 1295, 665, 'nice-afternoon']
    ]
  },
  {
    name: '世界', file: 'world', places: [
      ['台北', 1358, 409, 1446, 570, 'taipei-time'],
      ['ソウル', 1373, 356, 1357, 173, 'seoul-lights'],
      ['インド', 1155, 395, 853, 479, 'taj-mahal-marble'],
      ['シンガポール', 1272, 517, 958, 769, 'singapore-waterfront'],
      ['モナコ', 846, 316, 395, 540, 'monaco-curves'],
      ['英国', 808, 276, 478, 202, 'greenwich-zero']
    ]
  }
];
const catalog = new Map(PHOTO_CATALOG.map(item => [item.id, item]));
const number = value => String(value).padStart(2, '0');

export function mountMap(container) {
  if (!container || container.querySelector('.mm-layout')) return;
  container.innerHTML = `
    <div class="mm-bar">
      <div class="mm-sheets" role="group" aria-label="地図を切り替える"></div>
      <p>地名から写真や記事をたどれます。</p>
    </div>
    <div class="mm-layout">
      <div class="mm-sheet" role="group" aria-label="地図の上の地名">
        <img alt="" width="1672" height="941" decoding="async">
        <svg aria-hidden="true" viewBox="0 0 1672 941"></svg>
        <div class="mm-labels"></div>
      </div>
      <div class="mm-detail">
        <div class="mm-nav">
          <span class="mm-count"></span>
          <button type="button" aria-label="前の場所">←</button>
          <button type="button" aria-label="次の場所">→</button>
        </div>
        <div class="mm-entry" aria-live="polite" aria-atomic="true">
          <a class="mm-photo">
            <span class="mm-print"></span>
            <span class="mm-caption"><strong></strong><span>写真を見る <span aria-hidden="true">↗</span></span></span>
          </a>
          <a class="mm-post" hidden><small></small><span></span></a>
        </div>
      </div>
    </div>`;
  const get = selector => container.querySelector(selector);
  const sheetImage = get('.mm-sheet img'), labels = get('.mm-labels'), lines = get('.mm-sheet svg');
  const photoLink = get('.mm-photo'), story = get('.mm-post');
  let sheet, index, articles = [];
  const buttons = sheets.map(item => {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = item.name;
    button.addEventListener('click', () => switchSheet(item));
    get('.mm-sheets').append(button);
    return button;
  });
  function updatePost() {
    const id = sheet.places[index][6];
    const article = articles.find(item => item.href === 'blog.html#' + id);
    story.hidden = !article;
    if (!article) { story.removeAttribute('href'); return; }
    story.href = article.href;
    story.querySelector('small').textContent = 'ブログ　' + article.date;
    story.querySelector('span').textContent = article.title;
  }
  function select(n) {
    index = (n + sheet.places.length) % sheet.places.length;
    const [place, , , , , id] = sheet.places[index];
    for (const [i, button] of [...labels.children].entries()) {
      button.setAttribute('aria-pressed', String(i === index));
      lines.children[i].classList.toggle('mm-current', i === index);
    }
    get('.mm-count').textContent = number(index + 1) + '  /  ' + number(sheet.places.length);
    const photo = catalog.get(id);
    const image = document.createElement('img');
    image.width = photo.width;
    image.height = photo.height;
    image.alt = photo.originalName.replace(/\.[^.]+$/, '').replace('＠', ' / ');
    image.decoding = 'async';
    image.src = photo.thumb;
    get('.mm-print').replaceChildren(image);
    const caption = place === '台北' ? '台湾・台北' : place + '・' + photo.location;
    get('.mm-caption strong').textContent = photo.location.includes(place) ? photo.location : caption;
    photoLink.href = 'photos.html#photo-' + id;
    updatePost();
  }
  function switchSheet(item) {
    sheet = item;
    for (const [i, button] of buttons.entries()) button.setAttribute('aria-pressed', String(sheets[i] === item));
    sheetImage.src = 'images/atlas/' + item.file + '.webp';
    labels.replaceChildren();
    lines.replaceChildren();
    item.places.forEach(([name, x, y, tx, ty], i) => {
      const button = document.createElement('button');
      button.style.left = 100 * tx / 1672 + '%';
      button.style.top = 100 * ty / 941 + '%';
      button.type = 'button';
      const label = document.createElement('span');
      label.textContent = name;
      button.append(label);
      button.addEventListener('click', () => select(i));
      labels.append(button);

      const marker = document.createElementNS(lines.namespaceURI, 'g');
      marker.innerHTML = `<path d="M${x} ${y} L${tx} ${ty}"/><circle cx="${x}" cy="${y}" r="11"/>`;
      marker.addEventListener('click', () => select(i));
      lines.append(marker);
    });
    select(0);
  }
  labels.addEventListener('keydown', event => {
    if (event.altKey || event.metaKey || event.ctrlKey || !['ArrowRight','ArrowLeft'].includes(event.key)) return;
    event.preventDefault();
    event.stopPropagation();
    select(index + (event.key === 'ArrowRight' ? 1 : -1));
    labels.children[index].focus({preventScroll:true});
  });
  get('.mm-nav button:first-of-type').addEventListener('click', () => select(index - 1));
  get('.mm-nav button:last-of-type').addEventListener('click', () => select(index + 1));
  switchSheet(sheets[0]);
  // Reuse the notebook's request and never expose empty or draft articles.
  readNotebookArticles().then(items => { articles = items; updatePost(); }).catch(() => {
    // The photo atlas remains usable offline if the blog request failed.
  });
}
