// Restore the last pencil before the first paint, even on a direct article link.
(() => {
  const key = 'kimutoshiki.palette';
  const root = document.documentElement;
  function paint(value) {
    if (['blue','red','green','violet'].includes(value)) root.dataset.palette = value;
    else delete root.dataset.palette;
    for (const pencil of document.querySelectorAll('[data-pencil]')) {
      pencil.setAttribute('aria-pressed', String(pencil.dataset.pencil === (root.dataset.palette || 'default')));
    }
  }
  function restore() {
    try { paint(localStorage.getItem(key)); } catch {}
  }
  restore();
  window.addEventListener('pageshow', restore);
  window.addEventListener('storage', e=>{ if (e.key === key || e.key === null) restore(); });
  document.addEventListener('click', e=>{
    const pencil = e.target.closest('[data-pencil]');
    if (!pencil) return;
    paint(pencil.dataset.pencil);
    try {
      if (root.dataset.palette) localStorage.setItem(key,root.dataset.palette);
      else localStorage.removeItem(key);
    } catch {}
  });
})();
