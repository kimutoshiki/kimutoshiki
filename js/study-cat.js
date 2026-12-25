// The coordinates follow the original 1536 × 1024 illustration. Only the
// eyelids, fine hairs and the little keepsake are drawn over the photograph.
const detail = `
  <button type="button" class="cat-touch" aria-label="書斎の猫をなでる"></button>
  <span role="status" class="cat-news" aria-atomic="true"></span>
  <svg class="cat-detail" viewBox="180 630 530 394" aria-hidden="true" focusable="false">
    <defs>
      <clipPath id="study-cat-eyes">
        <path d="M254.7 898.8Q273 894.4 276 912.8Q255.8 915.3 254.7 898.8ZM300 911Q301 893.3 321 894.6Q321 910.1 300 911Z"/>
      </clipPath>
      <linearGradient id="study-cat-coat" gradientUnits="userSpaceOnUse" x1="254" y1="896" x2="320" y2="900">
        <stop stop-color="#d6aa7b"/><stop offset=".28" stop-color="#976b45"/>
        <stop offset=".7" stop-color="#976a41"/><stop offset="1" stop-color="#654328"/>
      </linearGradient>
      <linearGradient id="study-cat-cloth">
        <stop stop-color="#2c170f"/><stop offset=".1" stop-color="var(--ribbon-light)"/>
        <stop offset=".4" stop-color="var(--ribbon)"/><stop offset=".85" stop-color="var(--ribbon-dark)"/>
        <stop offset=".97" stop-color="var(--ribbon)"/><stop offset="1" stop-color="#260f0f"/>
      </linearGradient>
      <linearGradient id="study-cat-gold" x1="0" x2=".5" y1="0" y2="1">
        <stop stop-color="#fff0ba"/><stop offset=".55" stop-color="#efc57d"/><stop offset="1" stop-color="#b47e3e"/>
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
        <path fill="url(#study-cat-coat)" d="M252 891H325V915H252Z"/>
        <path fill="none" stroke="#ffebc3" opacity=".23" stroke-width=".8"
          d="M254 898l9 7m-5-8 8 7m-5-8 9 10m-4-9 7 8m-5-10 6 8m27 0 7-8m-4 9 8-10m-5 10 10-11m-5 10 8-9m-5 9 8-7"/>
        <path fill="none" stroke="#2c1a11" stroke-width="2.1" stroke-linecap="round"
          d="M253 901Q262 911.8 276 908.3M300 906.8Q311 909 322 897"/>
        <path fill="none" stroke="#fbe1ba" stroke-width=".9" opacity=".55"
          d="M256 906Q268 913 275 910M302 909Q313 910 319 903"/>
      </g>
    </g>
    <g class="cat-hairs" fill="none" stroke="#fff1ca" stroke-width=".72" stroke-linecap="round">
      <path class="cat-ear" d="M259 857Q248 844 231 844M257 855Q249 845 240 844M256 857Q239 854 231 860M248 846L241 841"/>
      <path class="cat-ear-right" d="M306 859Q320 847 334 850M309 857Q324 847 331 844M315 856Q325 851 337 856M313 850L325 843"/>
      <path class="cat-whiskers" d="M270 936Q242 930 209 940M269 939Q241 941 215 960M271 941Q250 943 232 971"/>
      <path class="cat-whiskers-right" d="M304 934Q327 924 361 931M305 937Q332 933 370 949M304 939Q328 943 348 963"/>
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
    news.textContent = '猫をなでました。小さな足あとをたどると、引き出しに' + (red ? 'えんじ色' : '深緑') + 'の肉球のしおりが掛かっています。';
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
