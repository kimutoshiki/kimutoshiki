// blog-editor.html writes a full legacy document on every save. This deferred
// entry and css/{common,blog}.css are the stable paths present in that export.
// Never change the editor's data or send a second write to GitHub.
(async () => {
  const archive = document.querySelector('.blog-posts');
  if (!archive || document.getElementById('blog-tools')) return;
  const icon = document.querySelector('link[rel=icon]');
  if (icon) icon.href = 'favicon.png';
  const [{blogLayout},{identifyArticles}] = await Promise.all([
    import('./blog-layout.js?v=editor1'),
    import('./blog-ids.js?v=editor1')
  ]);
  const layout = new DOMParser().parseFromString(blogLayout, 'text/html');
  const mount = layout.getElementById('blog-posts');
  if (!mount) return;

  // Only run the fixed site's own modules. The editor-supplied article nodes
  // stay intact, including hand-authored links, line breaks and empty bodies.
  const scripts = [...layout.querySelectorAll('script[src]')].map(el => el.getAttribute('src'));
  layout.querySelectorAll('script').forEach(el => el.remove());
  identifyArticles(document);
  archive.id = mount.id;
  mount.replaceWith(archive);
  document.title = layout.title;
  for (const tag of layout.head.querySelectorAll('link[rel=canonical], meta[name], meta[property]')) {
    const attr = tag.hasAttribute('property') ? 'property' : 'name';
    if (tag.localName === 'meta' && document.head.querySelector('meta[' + attr + '="' + tag.getAttribute(attr) + '"]')) continue;
    document.head.append(tag);
  }
  document.body.className = layout.body.className;
  document.body.dataset.page = layout.body.dataset.page;
  document.body.replaceChildren(...layout.body.childNodes);
  for (const src of scripts) {
    const script = document.createElement('script');
    script.async = false;
    script.src = src;
    document.head.append(script);
  }
})().catch(error => console.error('Blog layout unavailable', error));
