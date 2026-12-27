// The static articles remain readable if scripting is unavailable.
(() => {
  'use strict';
  const tools = document.getElementById('blog-tools');
  const filters = tools.querySelectorAll('.filter-btn');
  const query = document.getElementById('blog-search');
  const written = document.getElementById('blog-written');
  const reset = document.getElementById('blog-reset');
  const count = document.getElementById('blog-count');
  const empty = document.getElementById('blog-empty');
  const copyTemplate = document.getElementById('blog-copy');
  let category = 'all';
  const normalize = text => text.normalize('NFKC').toLowerCase().trim()
    .replace(/(\d{4})[/-](\d{2})[/-](\d{2})/g, '$1.$2.$3').replace(/\s+/g, ' ');

  function addCopyButton(item, title) {
    const button = copyTemplate.content.firstElementChild.cloneNode(true);
    button.setAttribute('aria-label', '「' + title + '」のリンクをコピー');
    const feedback = document.createElement('span');
    feedback.className = 'blog-feedback';
    feedback.setAttribute('role', 'status');
    item.append(button, feedback);
    let timer;
    button.addEventListener('click', async () => {
      // Keep links usable on both the local preview and the public domain.
      const href = new URL('blog.html#' + encodeURIComponent(item.id), location.href).href;
      clearTimeout(timer);
      try {
        await navigator.clipboard.writeText(href);
        feedback.textContent = 'リンクをコピーしました';
        timer = setTimeout(() => { feedback.textContent = ''; }, 2200);
      } catch {
        // Some in-app browsers deny clipboard access.
        window.prompt('記事のリンクを選択してコピーしてください', href);
      }
    });
  }

  function setOpen(post, open) {
    post.header.setAttribute('aria-expanded', String(open));
    post.content.hidden = !open;
    post.item.classList.toggle('unfolded', open);
  }

  const posts = Array.from(document.querySelectorAll('.blog-item[id]'), item => {
    const header = item.querySelector('.blog-header');
    const content = item.querySelector('.blog-content');
    const title = item.querySelector('.blog-title').textContent.trim();
    const date = item.querySelector('.blog-date').textContent;
    const text = item.querySelector('.blog-content-inner').textContent.trim();
    // Titles with no published text are searchable but cannot expand.
    const pending = /^(本文は)?準備中[。.!！…\s]*$/.test(text);
    const ready = Boolean(title && text && !pending);
    const post = { item, header, content, ready, keywords: normalize([title, date, text].join(' ')) };
    addCopyButton(item, title);
    header.id = item.id + '-header';
    content.id = item.id + '-content';
    header.querySelector('.toggle-icon').setAttribute('aria-hidden', 'true');
    if (!ready) {
      const state = document.createElement('span');
      state.className = 'blog-state';
      state.textContent = pending ? '準備中' : '見出しのみ';
      header.querySelector('.blog-meta').append(state);
      header.tabIndex = -1;
      content.hidden = true;
      return post;
    }
    header.setAttribute('role', 'button');
    header.tabIndex = 0;
    header.setAttribute('aria-controls', content.id);
    content.setAttribute('role', 'region');
    content.setAttribute('aria-labelledby', header.id);
    setOpen(post, false);
    const toggle = () => setOpen(post, content.hidden);
    header.addEventListener('click', toggle);
    header.addEventListener('keydown', event => {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        if (!event.repeat) toggle();
      }
    });
    return post;
  });

  function update() {
    const terms = normalize(query.value).split(' ').filter(Boolean);
    let total = 0;
    for (const post of posts) {
      const visible = (category === 'all' || category === post.item.dataset.category)
        && (!written.checked || post.ready) && terms.every(term => post.keywords.includes(term));
      post.item.hidden = !visible;
      if (visible) total++;
    }
    filters.forEach(button => {
      const active = button.dataset.filter === category;
      button.classList.toggle('active', active);
      button.setAttribute('aria-pressed', String(active));
    });
    reset.hidden = !terms.length && category === 'all' && !written.checked;
    empty.hidden = total > 0;
    count.textContent = reset.hidden ? '全' + total + '件' : total + '件 / ' + posts.length + '件';
  }

  function clearFilters() {
    query.value = '';
    written.checked = false;
    category = 'all';
    update();
  }

  function openLinkedPost() {
    const post = posts.find(entry => '#' + encodeURIComponent(entry.item.id) === location.hash);
    if (!post) return;
    if (post.item.hidden) clearFilters();
    if (post.ready) setOpen(post, true);
    requestAnimationFrame(() => {
      if ('#' + encodeURIComponent(post.item.id) !== location.hash) return;
      post.header.focus({ preventScroll: true });
      post.item.scrollIntoView({ block: 'start', behavior: 'instant' });
    });
  }

  filters.forEach(button => button.addEventListener('click', () => {
    category = button.dataset.filter;
    update();
  }));
  query.addEventListener('input', event => { if (!event.isComposing) update(); });
  query.addEventListener('compositionend', update);
  written.addEventListener('change', update);
  reset.addEventListener('click', () => { clearFilters(); filters[0].focus({ preventScroll: true }); });
  window.addEventListener('hashchange', openLinkedPost);
  tools.hidden = false;
  update();
  // Browsers can reset focus when they resolve the fragment after deferred scripts.
  if (document.readyState === 'complete') openLinkedPost();
  else window.addEventListener('pageshow', openLinkedPost, { once: true });
})();
