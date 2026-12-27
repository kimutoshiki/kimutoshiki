// The title is the disclosure control, leaving any source links independent.
(() => {
  document.querySelectorAll('.theme-card').forEach((card,i)=>{
    const title=card.querySelector('.theme-title');
    const detail=card.querySelector('.theme-desc');
    if (!title || !detail) return;
    const button=document.createElement('button');
    button.type='button';
    button.className='theme-toggle';
    button.append(...title.childNodes);
    title.append(button);
    detail.id ||= 'theme-details-'+i;
    detail.hidden=true;
    button.setAttribute('aria-controls',detail.id);
    button.setAttribute('aria-expanded','false');
    card.addEventListener('click', event => {
      if (!event.target.closest('button,a,.theme-desc') && !window.getSelection()?.toString()) button.click();
    });
    button.onclick=()=>{
      detail.hidden=!detail.hidden;
      button.setAttribute('aria-expanded',String(!detail.hidden));
    };
  });
})();

// The list on the page remains the single source of the larger reading sheets.
(() => {
  const cards = [...document.querySelectorAll('#activities .activity-card')];
  const reader = document.createElement('dialog');
  if (!cards.length || !reader.showModal) return;
  reader.className = 'practice-reader';
  reader.setAttribute('aria-labelledby', 'practice-name');
  reader.innerHTML = `
    <div class="practice-bar">
      <span>活動実績</span>
      <button type="button" class="practice-close" aria-label="閉じる" autofocus>×</button>
    </div>
    <div class="practice-book" role="region" aria-labelledby="practice-name" tabindex="0" aria-live="polite" aria-atomic="true"></div>
    <div class="practice-turn">
      <button type="button"><span aria-hidden="true">←</span> 前へ</button>
      <span class="practice-count"></span>
      <button type="button">次へ <span aria-hidden="true">→</span></button>
    </div>`;
  document.querySelector('#main').append(reader);
  const book = reader.querySelector('.practice-book');
  const count = reader.querySelector('.practice-count');
  const [close, back, next] = reader.querySelectorAll('button');
  let current = 0;

  function turn(index, backwards = false) {
    current = (index + cards.length) % cards.length;
    const card = cards[current];
    const sheet = document.createElement('div');
    const heading = document.createElement('h2');
    heading.id = 'practice-name';
    heading.textContent = card.querySelector('h3').textContent;
    sheet.className = 'practice-sheet';
    sheet.append(heading, card.querySelector('ul').cloneNode(true));
    reader.dataset.sheet = String(current);
    reader.dataset.direction = backwards ? 'back' : 'next';
    book.replaceChildren(sheet);
    count.textContent = (current + 1) + ' / ' + cards.length;
    book.scrollTop = 0;
  }

  cards.forEach((card, index) => {
    const open = document.createElement('button');
    open.type = 'button';
    open.className = 'practice-open';
    open.setAttribute('aria-haspopup', 'dialog');
    open.setAttribute('aria-label', card.querySelector('h3').textContent);
    open.innerHTML = '<span aria-hidden="true">↗</span>';
    open.addEventListener('click', () => {
      turn(index);
      reader.showModal();
    });
    card.append(open);
    card.classList.add('practice-ready');
  });
  close.addEventListener('click', () => reader.close());
  back.addEventListener('click', () => turn(current - 1, true));
  next.addEventListener('click', () => turn(current + 1));
  reader.addEventListener('keydown', event => {
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return;
    event.preventDefault();
    const backwards = event.key === 'ArrowLeft';
    turn(current + (backwards ? -1 : 1), backwards);
  });
  reader.addEventListener('click', event => {
    if (event.target !== reader) return;
    const r = reader.getBoundingClientRect();
    if (event.clientX < r.left || event.clientX > r.right ||
        event.clientY < r.top || event.clientY > r.bottom) reader.close();
  });
})();
