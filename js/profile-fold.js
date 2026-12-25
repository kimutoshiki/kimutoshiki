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
