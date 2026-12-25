// The coordinates follow the original 1536 × 1024 illustration. Only the
// eyelids, fine hairs and the little keepsake are drawn over the photograph.
const detail = `
  <button type="button" class="cat-touch" aria-label="書斎の猫をなでる"></button>
  <span role="status" class="cat-news" aria-atomic="true"></span>
  <svg class="cat-detail" viewBox="180 630 530 394" aria-hidden="true" focusable="false">
    <defs>
      <clipPath id="study-cat-eyes">
        <ellipse cx="260" cy="907" rx="14.8" ry="13.5"/>
        <ellipse cx="317" cy="905" rx="14.6" ry="13.4"/>
      </clipPath>
      <linearGradient id="study-cat-coat" x2="0" y2="1"><stop stop-color="#ac866c"/><stop offset="1" stop-color="#f1dfc6"/></linearGradient>
      <linearGradient id="study-cat-cloth">
        <stop stop-color="#2c170f"/><stop offset=".1" stop-color="var(--ribbon-light)"/>
        <stop offset=".4" stop-color="var(--ribbon)"/><stop offset=".85" stop-color="var(--ribbon-dark)"/>
        <stop offset=".97" stop-color="var(--ribbon)"/><stop offset="1" stop-color="#260f0f"/>
      </linearGradient>
      <linearGradient id="study-cat-gold" x1="0" x2=".5" y1="0" y2="1">
        <stop stop-color="#fff9ed"/><stop offset=".55" stop-color="#ffefc2"/><stop offset="1" stop-color="#d49465"/>
      </linearGradient>
      <g id="study-cat-print">
        <path d="M-11 8C-11 5-8 4-6 1C-4-2-3-4 0-4S4-2 6 1C8 4 11 5 11 8C11 14 4 11 0 11S-11 14-11 8Z"/>
        <ellipse cx="-12" cy="-3" rx="3.3" ry="4.9" transform="rotate(-29 -12 -3)"/>
        <ellipse cx="-4.6" cy="-10" rx="3.6" ry="5.3" transform="rotate(-10 -4.6 -10)"/>
        <ellipse cx="4.6" cy="-10" rx="3.6" ry="5.3" transform="rotate(10 4.6 -10)"/>
        <ellipse cx="12" cy="-3" rx="3.3" ry="4.9" transform="rotate(29 12 -3)"/>
      </g>
    </defs>
    <g clip-path="url(#study-cat-eyes)">
      <g class="cat-lids">
        <path fill="url(#study-cat-coat)" d="M240 885H335V925H240Z"/>
        <path d="M246 906Q259 915 274 905M303 904Q317 913 330 903" fill="none" stroke="#533e36" stroke-width="2.2" stroke-linecap="round"/>
      </g>
    </g>
    <g class="cat-hairs" fill="none" stroke="#fffef5" stroke-width="2">
      <path class="cat-whiskers" d="M259 922Q233 912 194 912 M258 926Q223 923 197 935 M258 929Q222 936 205 954"/>
      <path class="cat-whiskers-right" d="M320 920Q353 907 377 904 M321 924Q349 919 376 922 M318 928Q348 927 373 941"/>
    </g>
    <g class="cat-gift">
      <g fill="url(#study-cat-gold)">
        <use href="#study-cat-print" x="426" y="937" transform="rotate(48 426 937)"/>
        <use href="#study-cat-print" x="493" y="936" transform="rotate(66 493 936)"/>
        <use href="#study-cat-print" x="527" y="878" transform="rotate(16 527 878)"/>
        <use href="#study-cat-print" x="541" y="827" transform="rotate(-13 541 827)"/>
        <use href="#study-cat-print" x="481" y="793" transform="rotate(-61 481 793)"/>
      </g>
      <g class="cat-bookmark">
        <path fill="#150806" opacity=".46" d="M396 681H452L458 814L429 795L400 815Z"/>
        <path fill="url(#study-cat-cloth)" d="M388 681Q388 675 393 675H440Q445 675 445 681L448 807L418 789L389 807Z"/>
        <path d="M389 680Q390 676 393 676H440Q444 676 444 680" fill="none" stroke="#f6c57e" opacity=".63"/>
        <path d="M393 680L394 798L418 783L443 798L440 680" stroke="#fecf82" opacity=".77" stroke-width="1.2" stroke-dasharray="3 2" fill="none"/>
        <path d="M389 685L445 685" stroke="#330d0b" stroke-width="4" opacity=".27"/>
        <g fill="url(#study-cat-gold)">
          <use href="#study-cat-print" transform="translate(417 742) scale(1.16)"/>
          <path d="M417 701l3 6-3 6-3-6ZM418 766l3 5-3 5-3-5Z"/>
        </g>
      </g>
    </g>
  </svg>`;

export function mountCat(container) {
  container.innerHTML = detail;
  const cat = container.querySelector('.cat-touch');
  const news = container.querySelector('.cat-news');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const root = document.documentElement;
  const listeners = new AbortController();
  const { signal } = listeners;
  let visible = false, idle, gesture, gift, encounters = 0, blinks = 0;
  const still = () => motion.matches || root.dataset.motion === 'off';
  const active = () => visible && !document.hidden;
  function settle() {
    clearTimeout(idle);
    clearTimeout(gesture);
    clearTimeout(gift);
    delete container.dataset.blink;
    delete container.dataset.gift;
    news.textContent = '';
  }
  function blink(kind) {
    if (!active() || still() || container.dataset.blink) return;
    container.dataset.blink = kind;
    gesture = setTimeout(() => { delete container.dataset.blink; }, 1050);
  }
  // Only three quiet blinks per visit. A hidden tab or an offscreen cat
  // has no running animations, timers or repaint loop.
  function schedule() {
    if (!active() || still() || blinks >= 3) return;
    idle = setTimeout(() => {
      blink('quiet');
      blinks++;
      schedule();
    }, blinks ? 11000 + Math.random() * 9000 : 3800 + Math.random() * 1800);
  }
  function refresh() {
    settle();
    blinks = 0;
    schedule();
  }
  cat.addEventListener('click', event => {
    event.stopPropagation();
    const repeating = !!container.dataset.gift;
    settle();
    blink('slow');
    const red = ++encounters % 2 === 1;
    container.dataset.gift = red ? 'red' : 'green';
    if (repeating && !still()) {
      // A second pat can arrive after the first ribbon has started fading.
      for (const animation of container.getAnimations({ subtree: true })) animation.currentTime = 0;
    }
    news.textContent = '猫をなでました。小さな足あとをたどると、引き出しに' + (red ? 'さくら色' : 'ミント色') + 'の肉球のしおりが掛かっています。';
    gift = setTimeout(() => {
      delete container.dataset.gift;
      news.textContent = '';
      schedule();
    }, 4800);
  }, { signal });
  cat.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') blink('quiet'); }, { signal });
  const view = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    refresh();
  });
  view.observe(cat);
  const changes = new MutationObserver(refresh);
  changes.observe(root, { attributes: true, attributeFilter: ['data-motion'] });
  document.addEventListener('visibilitychange', refresh, { signal });
  motion.addEventListener('change', refresh, { signal });
  return () => {
    listeners.abort();
    view.disconnect();
    changes.disconnect();
    settle();
    container.replaceChildren();
  };
}
