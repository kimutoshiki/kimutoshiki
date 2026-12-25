// The original archive owns the entries, search, links and copy actions.
// Only posts with a real body receive an expanded-state button in blog-reader.js.
(() => {
  'use strict';
  const motifs = ['pencils','plant','books','crane','bulb','bag','notes','tulip','rulers','blocks','globe','ship','sakura','palette'];
  const tools = document.getElementById('blog-tools');
  const posts = Array.from(document.querySelectorAll('#blog-posts .blog-item[id]'))
    .filter(item => item.querySelector('.blog-header[aria-expanded]'))
    .map(item => {
      const read = selector => item.querySelector(selector).textContent.trim();
      return { item, id:item.id, type:item.dataset.category, title:read('.blog-title'),
        category:read('.cat-badge'), date:read('.blog-date'), text:read('.blog-content-inner') };
    });
  if (!tools || !posts.length || !window.ResizeObserver) return;

  const reader = document.createElement('section');
  reader.className = 'journal';
  reader.setAttribute('aria-label','本で読む');
  reader.innerHTML = `
    <div class="journal-head">
      <label class="journal-index">
        <svg aria-hidden="true" viewBox="0 0 24 24"><path d="M12 6C9 4 5 4 2 5v14q5-1 10 1 5-2 10-1V5q-6-1.5-10 1v14"/></svg>
        目次 <span aria-hidden="true">⌄</span>
        <select aria-label="目次から記事を選ぶ"><option value="">目次</option></select>
      </label>
      <button type="button" data-jump hidden>しおりへ</button>
      <button type="button" data-index>一覧・検索 <span aria-hidden="true">↓</span></button>
    </div>
    <div class="journal-cover">
      <div class="journal-stage" role="group" aria-label="ブログの本文。左右の矢印キーでページを移動" tabindex="0">
        <div class="journal-spread"></div>
      </div>
    </div>
    <div class="journal-controls">
      <button type="button" data-step="-1"><span aria-hidden="true">←</span> 前へ</button>
      <span role="status" aria-atomic="true" class="journal-count"></span>
      <button type="button" data-step="1">次へ <span aria-hidden="true">→</span></button>
    </div>`;
  const find = selector => reader.querySelector(selector);
  const stage = find('.journal-stage');
  const spread = find('.journal-spread');
  const back = find('[data-step="-1"]');
  const next = find('[data-step="1"]');
  const jump = find('[data-jump]');
  const index = find('select');
  const count = find('.journal-count');
  const motion = matchMedia('(prefers-reduced-motion:reduce)');
  const quiet = () => motion.matches || document.documentElement.dataset.motion === 'off';
  const key = 'kimutoshiki.blog.bookmark';
  let sheets = [], current = 0, columns = 1, stamp, turn, reading;
  try { stamp = JSON.parse(localStorage.getItem(key)); } catch {}
  if (!posts.some(p=>p.id === stamp?.id) || !Number.isInteger(stamp.offset) || stamp.offset < 0) stamp = null;
  for (const post of posts) index.add(new Option(post.date + '　' + post.title, post.id));

  function createSheet() {
    const page = document.createElement('article');
    page.className = 'journal-page';
    page.innerHTML = `
      <div class="leaf-meta"><time></time><span></span><small>つづき</small></div>
      <button class="leaf-ribbon" type="button"><span aria-hidden="true"></span></button>
      <div class="leaf-copy"><h3><a></a></h3><p></p></div>
      <div class="leaf-coda" aria-hidden="true"></div>
      <span class="leaf-number" aria-hidden="true"></span>
      <button class="leaf-corner" type="button"></button>`;
    return page;
  }
  function fill(page, post, offset, text) {
    const label = page.querySelector('.leaf-meta');
    page.dataset.category = post.type;
    label.firstElementChild.textContent = post.date;
    label.firstElementChild.dateTime = post.date.replaceAll('.','-');
    label.children[1].textContent = post.category;
    label.lastElementChild.hidden = !offset;
    const title = page.querySelector('h3');
    title.hidden = !!offset;
    title.firstChild.textContent = post.title;
    title.firstChild.href = '#' + post.id;
    page.querySelector('p').textContent = text;
    page.setAttribute('aria-label',post.title + (offset ? '、つづき' : ''));
  }

  // Find the last printed line using character ranges, then check the page
  // with its final punctuation, paragraph spacing and Japanese line breaks.
  function paginate() {
    const probe = createSheet();
    probe.classList.add('leaf-probe');
    probe.inert = true;
    stage.append(probe);
    const body = probe.querySelector('.leaf-copy');
    const text = body.querySelector('p');
    const range = document.createRange();
    const result = [];
    for (const post of posts) {
      let offset = 0;
      while (offset < post.text.length) {
        const rest = post.text.slice(offset);
        fill(probe,post,offset,rest);
        const bottom = body.getBoundingClientRect().bottom;
        const node = text.firstChild;
        let end = rest.length;
        if (text.getBoundingClientRect().bottom > bottom) {
          let lo = 0, hi = end;
          range.setStart(node,0);
          while (lo < hi) {
            const mid = Math.ceil((lo + hi) / 2);
            range.setEnd(node, mid);
            if (range.getBoundingClientRect().bottom <= bottom - 6) lo = mid;
            else hi = mid - 1;
          }
          end = lo;
          // Prefer paragraph and sentence breaks, preserving every character.
          for (const sep of ['\n','。']) {
            const cut = rest.lastIndexOf(sep, end - 1) + 1;
            if (cut > end * .76) { end = cut; break; }
          }
          if (end && /[\uD800-\uDBFF]/.test(rest[end - 1])) end--;
          while (end && /\s/.test(rest[end] || '')) end++;
          if (end) {
            text.textContent = rest.slice(0,end);
            if (body.scrollHeight > body.clientHeight) {
              lo = 0;
              hi = end - 1;
              while (lo < hi) {
                const mid = Math.ceil((lo + hi) / 2);
                text.textContent = rest.slice(0,mid);
                if (body.scrollHeight <= body.clientHeight) lo = mid;
                else hi = mid - 1;
              }
              end = lo;
              if (end && /[\uD800-\uDBFF]/.test(rest[end - 1])) end--;
            }
          }
        }
        // Unusually enlarged text or a title taller than the page can scroll.
        if (!end) end = rest.length;
        result.push({ post, offset, text:rest.slice(0,end) });
        offset += end;
      }
    }
    probe.remove();
    return result;
  }

  function locate(position) {
    if (!position) return -1;
    let found = -1;
    sheets.forEach(({post,offset}, i) => {
      if (post.id === position.id && offset <= position.offset) found = i;
    });
    return found;
  }
  function position(i) {
    return { id:sheets[i].post.id, offset:sheets[i].offset };
  }
  function setRibbons() {
    const saved = locate(stamp);
    jump.hidden = saved < 0;
    jump.title = saved < 0 ? '' : sheets[saved].post.title;
    for (const page of spread.querySelectorAll('[data-number]')) {
      const i = Number(page.dataset.number);
      const pin = page.querySelector('.leaf-ribbon');
      pin.setAttribute('aria-pressed',String(i === saved));
      pin.title = i === saved ? 'しおりを外す' : 'ここにしおりを挟む';
      pin.setAttribute('aria-label',(i+1)+'ページにしおりを挟む');
    }
  }
  function renderPage(i) {
    const page = createSheet();
    const sheet = sheets[i];
    if (columns === 2 && i !== current) page.dataset.side = 'right';
    if (!sheet) {
      page.classList.add('leaf-end');
      page.setAttribute('aria-hidden','true');
      page.innerHTML = '<span>木村 紀喜</span>';
      return page;
    }
    const { post, offset, text } = sheet;
    page.dataset.number = i;
    const motif = page.querySelector('.leaf-coda');
    motif.classList.add('cutout');
    motif.dataset.paper = motifs[posts.indexOf(post) % motifs.length];
    fill(page,post,offset,text);
    page.querySelector('.leaf-number').textContent = String(i+1).padStart(2,'0');
    const corner = page.querySelector('.leaf-corner');
    const direction = columns === 2 && i === current ? -1 : 1;
    corner.dataset.step = direction;
    corner.setAttribute('aria-label', direction < 0 ? '左の角で前のページへ' : '右の角で次のページへ');
    corner.disabled = direction < 0 ? current === 0 : current+columns >= sheets.length;
    return page;
  }

  function stopTurn() {
    if (!turn) return;
    turn.animation.cancel();
    turn.layer.remove();
    turn = null;
  }
  // The moving leaf has two separate printed faces. While it rotates,
  // the opposite old leaf remains in place, so the spine never jumps.
  function flip(old, forward) {
    const layer = document.createElement('div');
    layer.className = 'leaf-motion' + (forward ? '' : ' leaf-backwards');
    layer.inert = true;
    layer.setAttribute('aria-hidden','true');
    const paper = document.createElement('div');
    paper.className = 'leaf-flip';
    const front = forward ? old.lastElementChild : old.firstElementChild;
    if (columns === 2) {
      layer.append(forward ? old.firstElementChild : old.lastElementChild);
      const reverse = (forward ? spread.firstElementChild : spread.lastElementChild).cloneNode(true);
      reverse.classList.add('leaf-reverse');
      paper.append(front,reverse);
    } else {
      paper.append(forward ? front : spread.firstElementChild.cloneNode(true));
      if (!forward) layer.append(front);
    }
    layer.append(paper);
    stage.append(layer);
    const sign = forward ? -1 : 1;
    const transform = degrees => 'rotateY('+degrees+'deg)';
    const bends = columns === 1
      ? [{transform:transform(0)},{transform:'rotateY(-55deg) skewY(-3deg)'},{transform:transform(-101)}]
      : [{transform:transform(0)},{transform:'rotateY('+sign*82+'deg) skewY('+sign*3.2+'deg)'},{transform:transform(sign*180)}];
    const animation = paper.animate(bends,{
      duration:columns === 1 ? 420 : 560, easing:'cubic-bezier(.35,.06,.21,1)',
      direction:columns === 1 && !forward ? 'reverse' : 'normal',fill:'both'
    });
    turn = {layer,animation};
    animation.onfinish = () => { if (turn?.layer === layer) stopTurn(); };
  }

  function show(target, animate = true, anchor = null) {
    if (!sheets.length || target < 0 || target >= sheets.length) return;
    // Retain the requested character, including the right page of a spread.
    reading = anchor || position(target);
    target -= target % columns;
    if (animate && target === current) return;
    stopTurn();
    const forward = target > current;
    const old = document.createDocumentFragment();
    if (spread.contains(document.activeElement)) stage.focus({preventScroll:true});
    old.append(...spread.children);
    current = target;
    for (let side = 0; side < columns; side++) spread.append(renderPage(current + side));
    const motifSpace = 5.6 * parseFloat(getComputedStyle(document.documentElement).fontSize);
    for (const page of spread.querySelectorAll('[data-number]')) {
      const content = page.querySelector('.leaf-copy');
      const room = content.getBoundingClientRect().bottom - page.querySelector('p').getBoundingClientRect().bottom;
      if (room > motifSpace) page.classList.add('leaf-short');
      if (content.scrollHeight > content.clientHeight + 2) {
        content.tabIndex = 0;
        content.classList.add('leaf-long');
      }
    }
    const end = Math.min(current + columns, sheets.length);
    count.textContent = (end > current + 1 ? (current+1) + '–' : '') + end + ' / ' + sheets.length;
    count.setAttribute('aria-label',count.textContent + ' ページ　' + sheets[current].post.title);
    back.setAttribute('aria-disabled',String(!current));
    next.setAttribute('aria-disabled',String(end === sheets.length));
    setRibbons();
    if (animate && !quiet() && stage.animate && old.children.length === columns) flip(old,forward);
  }

  function layout() {
    columns = Number(getComputedStyle(stage).getPropertyValue('--columns')) || 1;
    sheets = paginate();
    show(Math.max(0,locate(reading)),false,reading);
  }
  const step = direction => show(current + columns * direction);
  function goTo(pos) {
    show(locate(pos),true,pos);
    stage.focus({preventScroll:true});
    reader.scrollIntoView({block:'nearest',behavior:'instant'});
  }
  reader.addEventListener('click',event=>{
    const link = event.target.closest('h3 a');
    if (link && !event.ctrlKey && !event.metaKey && !event.shiftKey && !event.altKey && link.hash === location.hash) {
      const post = posts.find(entry=>'#'+entry.id === link.hash);
      if (post) {
        event.preventDefault();
        window.dispatchEvent(new HashChangeEvent('hashchange'));
      }
      return;
    }
    const button = event.target.closest('button');
    if (!button) return;
    if (button.dataset.step) step(Number(button.dataset.step));
    if (button === jump) goTo(stamp);
    if (button.hasAttribute('data-index')) {
      tools.querySelector('.filter-btn.active').focus({preventScroll:true});
      tools.scrollIntoView({block:'start',behavior:'instant'});
    }
    if (button.classList.contains('leaf-ribbon')) {
      const i = Number(button.closest('[data-number]').dataset.number);
      stamp = locate(stamp) === i ? null : position(i);
      if (stamp) reading = stamp;
      try {
        if (stamp) localStorage.setItem(key,JSON.stringify(stamp));
        else localStorage.removeItem(key);
      } catch {}
      setRibbons();
    }
  });
  index.addEventListener('change',()=>{
    if (index.value) goTo({id:index.value,offset:0});
    index.selectedIndex = 0;
  });
  reader.addEventListener('keydown',event=>{
    if (event.target === index || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
    if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return;
    event.preventDefault();
    step(event.key === 'ArrowRight' ? 1 : -1);
  });
  let start;
  stage.addEventListener('touchstart',event=>{
    start = event.touches.length === 1 ? event.touches[0] : null;
  },{passive:true});
  stage.addEventListener('touchcancel',()=>{ start = null; });
  stage.addEventListener('touchend',event=>{
    if (!start || event.touches.length || !getSelection()?.isCollapsed) return;
    const dx = event.changedTouches[0].clientX - start.clientX;
    const dy = event.changedTouches[0].clientY - start.clientY;
    start = null;
    if (Math.abs(dx) > 46 && Math.abs(dx) > 1.65 * Math.abs(dy)) step(dx < 0 ? 1 : -1);
  },{passive:true});
  const settings = new MutationObserver(()=>{ if (quiet()) stopTurn(); });
  settings.observe(document.documentElement,{attributes:true,attributeFilter:['data-motion']});
  motion.addEventListener('change',stopTurn);
  window.addEventListener('pagehide',stopTurn);
  tools.before(reader);
  if (!getComputedStyle(stage).getPropertyValue('--columns')) {
    reader.remove();
    settings.disconnect();
    return;
  }
  // Include a path back to the exact entry in the printed edition, even for
  // visitors arriving from a direct link or from the desk notebook.
  for (const post of posts) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'read-in-book';
    button.textContent = '本で読む';
    button.addEventListener('click',()=>goTo({id:post.id,offset:0}));
    post.item.querySelector('.blog-content').append(button);
  }
  layout();
  let size = stage.clientWidth + '/' + stage.clientHeight;
  let timer;
  new ResizeObserver(()=>{
    const updated = stage.clientWidth + '/' + stage.clientHeight;
    if (size === updated) return;
    size = updated;
    clearTimeout(timer);
    timer = setTimeout(layout,110);
  }).observe(stage);
  if (document.fonts?.status === 'loading') document.fonts.ready.then(layout);
})();
