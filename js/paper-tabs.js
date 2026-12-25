// A local, reversible peel. The page and its links remain usable without the sticker.
(() => {
  const page = document.body.dataset.page;
  const labels = new Map([
    ['profile', '本と名札'],
    ['research', 'ノートと鉛筆'],
    ['blog', '便箋と万年筆'],
    ['photos', 'カメラと写真'],
    ['contact', '手紙'],
  ]);
  const heading = document.querySelector('#main .page-heading-inner');
  if (!heading || !labels.has(page) || heading.querySelector('.paper-tab')) return;

  const sticker = document.createElement('button');
  sticker.type = 'button';
  sticker.className = 'paper-tab';
  sticker.setAttribute('aria-label', labels.get(page) + 'のシールをめくる');
  sticker.setAttribute('aria-pressed', 'false');
  sticker.addEventListener('click', () => {
    sticker.setAttribute('aria-pressed', String(sticker.getAttribute('aria-pressed') !== 'true'));
  });

  const art = new Image(256, 208);
  art.alt = '';
  art.draggable = false;
  art.addEventListener('load', () => {
    sticker.append(art);
    heading.append(sticker);
  }, { once: true });
  art.src = 'images/stickers/tab-' + page + '.svg';
})();
