// The address, mail link and stationery work without JavaScript.
(() => {
  const card = document.querySelector('#main .contact-card');
  if (!card) return;
  const toggle = card.querySelector('.letter-toggle');
  const action = toggle.querySelector('span');
  const address = card.querySelector('.email-address');
  const copy = card.querySelector('.copy-email');
  const status = card.querySelector('.copy-status');
  let timer;

  toggle.addEventListener('click', () => {
    const raised = card.classList.toggle('letter-raised');
    action.textContent = raised ? '便箋を戻す' : '便箋を出す';
  });

  copy.addEventListener('click', async () => {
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
    }
    timer = setTimeout(() => {
      status.textContent = '';
      copy.classList.remove('copied');
    }, 4400);
  });
  toggle.hidden = copy.hidden = false;
})();
