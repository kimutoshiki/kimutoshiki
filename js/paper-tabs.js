// Two pieces of paper share each tab. Native navigation works independently.
(() => {
  const tabs = {
    profile: ['ランドセル', 'bag', 'books'],
    research: ['地球儀', 'globe', 'lens'],
    blog: ['ノート', 'notebook', 'pencils'],
    contact: ['折り紙の船', 'ship', 'tulip']
  };
  const heading = document.querySelector('#main .page-heading-inner');
  const tab = tabs[document.body.dataset.page];
  const stickers = [...document.querySelectorAll('.scrap')];
  if (heading && tab && !heading.querySelector('.paper-tab')) {
    const sticker = document.createElement('button');
    sticker.type = 'button';
    sticker.className = 'paper-tab';
    sticker.hidden = true;
    sticker.setAttribute('aria-label', tab[0] + 'のシールをめくる');
    sticker.setAttribute('aria-pressed', 'false');
    for (const name of tab.slice(1)) {
      const cut = document.createElement('span');
      cut.className = 'cutout';
      cut.dataset.paper = name;
      cut.setAttribute('aria-hidden', 'true');
      sticker.append(cut);
    }
    heading.append(sticker);
    stickers.push(sticker);
  }

  // Reserve the heading space, but don't offer an empty button on a slow connection.
  if (!stickers.length) return;
  const sheets = ['classroom', 'learning'].map(name => {
    const art = new Image();
    art.src = 'images/stickers/' + name + '.webp';
    return art.decode();
  });
  Promise.all(sheets).then(() => {
    for (const sticker of stickers) {
      sticker.hidden = false;
      sticker.addEventListener('click', () => {
        sticker.setAttribute('aria-pressed', String(sticker.getAttribute('aria-pressed') !== 'true'));
      });
    }
  }, () => {
    for (const sticker of stickers) sticker.remove();
  });
})();
