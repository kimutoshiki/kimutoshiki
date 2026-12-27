// Keep the reading order identical for sighted and screen-reader users.
(() => {
  const path = document.getElementById('study-path');
  const order = document.querySelector('.path-order');
  if (!path || !order || path.children.length < 2) return;
  const recent = Array.from(path.children);
  const early = recent.slice().reverse();
  function arrange() {
    const items = order.querySelector('[value="early"]').checked ? early : recent;
    if (path.firstElementChild === items[0]) return;
    path.replaceChildren(...items);
  }
  order.addEventListener('change', arrange);
  window.addEventListener('pageshow', arrange);
  arrange();
  order.hidden = false;
})();

// The printed information and its links are still present without scripting.
(() => {
  const notes = [
    ['sakura', '学びの道のり', '#path-heading'],
    ['ship', '唐津市の地理', 'https://www.city.karatsu.lg.jp/page/5050.html'],
    ['books', 'カリキュラム', 'https://www.waseda.jp/fedu/gted/about/curriculum/'],
    ['bulb', '研究テーマ', 'research.html#themes']
  ];
  document.querySelectorAll('.about-grid .about-item').forEach((item,i)=>{
    if (!notes[i]) return;
    const [paper,text,url] = notes[i];
    const opener = document.createElement('button');
    const slip = document.createElement('div');
    const link = document.createElement('a');
    const sticker = document.createElement('span');
    sticker.className = 'cutout';
    sticker.dataset.paper = paper;
    sticker.setAttribute('aria-hidden','true');
    slip.className = 'note-insert';
    slip.id = 'note-extra-'+i;
    slip.hidden = true;
    link.href = url;
    link.textContent = text;
    link.className = 'source-link';
    slip.append(link);
    opener.type = 'button';
    opener.className = 'note-button';
    opener.setAttribute('aria-label',item.querySelector('strong').textContent+'・'+text);
    opener.setAttribute('aria-controls',slip.id);
    opener.setAttribute('aria-expanded','false');
    opener.onclick = () => {
      slip.hidden = !slip.hidden;
      opener.setAttribute('aria-expanded',String(!slip.hidden));
    };
    item.append(sticker,opener,slip);
  });
})();
