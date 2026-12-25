// The address, mail link and stationery work without JavaScript.
(() => {
  const card = document.querySelector('#main .contact-card');
  if (!card) return;
  const address = card.querySelector('.email-address');
  const copy = card.querySelector('.copy-email');
  const status = card.querySelector('.copy-status');
  let timer;

  copy.addEventListener('click', async () => {
    if (copy.hasAttribute('aria-busy')) return;
    copy.setAttribute('aria-busy', 'true');
    clearTimeout(timer);
    status.textContent = '';
    copy.classList.remove('copied');
    try {
      await navigator.clipboard.writeText(address.textContent.trim());
      copy.classList.add('copied');
      status.textContent = 'コピーしました';
    } catch {
      // The Clipboard API can be absent or blocked by the browser. Leave the
      // same visible text selected for the native Copy command.
      const range = document.createRange();
      range.selectNodeContents(address);
      const selection = window.getSelection();
      selection?.removeAllRanges();
      selection?.addRange(range);
      status.textContent = '手動でコピーしてください';
    } finally {
      copy.removeAttribute('aria-busy');
    }
    timer = setTimeout(() => {
      status.textContent = '';
      copy.classList.remove('copied');
    }, 4400);
  });
  copy.hidden = false;
})();
