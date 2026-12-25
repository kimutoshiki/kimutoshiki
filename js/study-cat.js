// All measurements are in the drawing's 1536 × 1024 coordinate system.
// Each hinge reuses the responsive image, including the exact stripe pattern.
// The wall, rug and back are only exposed while the paper pieces are lifted.
const puppet = `
  <svg class="cat-play" viewBox="0 0 1536 1024" preserveAspectRatio="none" aria-hidden="true" focusable="false">
    <defs>
      <image id="cat-stock" width="1536" height="1024" preserveAspectRatio="none"/>
      <clipPath id="cat-above"><path d="M205 729H465V826H397Q361 770 316 783L280 805H205Z"/></clipPath>
      <clipPath id="cat-wall"><path d="M353 729H391Q400 747 374 775L372 800Q351 777 315 782Q327 744 345 729Z"/></clipPath>
      <clipPath id="cat-tail-cut"><path d="M316 801Q326 747 351 729H386Q393 741 382 755Q367 776 368 805Z"/></clipPath>
      <clipPath id="cat-ear-a"><path d="M223 881Q214 862 222 827Q223 822 229 825Q247 829 270 848L257 869Z"/></clipPath>
      <clipPath id="cat-ear-b"><path d="M307 854Q316 835 345 820Q349 818 351 823Q363 850 353 876Z"/></clipPath>
      <clipPath id="cat-left-back"><path d="M220 882Q211 862 220 826Q222 819 232 824Q246 827 272 848L257 869Z"/></clipPath>
      <clipPath id="cat-right-back"><path d="M305 854Q310 836 344 819Q350 815 353 823Q365 850 354 876Z"/></clipPath>
      <clipPath id="cat-forehead"><path d="M180 780H400V900H365Q350 855 313 857L307 852L312 844Q292 841 270 848L264 855Q234 858 220 884H180Z"/></clipPath>
      <clipPath id="cat-paw"><path d="M306 955Q323 945 352 940Q359 940 355 953L336 1013Q330 1027 302 1020Q289 1017 297 998Z"/></clipPath>
      <clipPath id="cat-rug"><path d="M304 952L348 940L348 982L390 996V1024H290L293 1003Z"/></clipPath>
      <linearGradient id="cat-soft"><stop offset=".46" stop-color="white"/><stop offset="1" stop-color="black"/></linearGradient>
      <mask id="cat-floor"><path fill="url(#cat-soft)" d="M288 939H391V1025H288Z"/></mask>
      <clipPath id="cat-chin"><path d="M246 947Q287 968 342 936L366 936L373 941L383 926H515V1024H246Z"/></clipPath>
      <clipPath id="cat-tip"><path d="M349 732Q354 719 369 719Q383 719 387 734Z"/></clipPath>
      <clipPath id="cat-belly"><path d="M300 938H359L354 964Q332 986 293 969Z"/></clipPath>
      <clipPath id="cat-elbow"><ellipse cx="329" cy="953" rx="21" ry="17"/></clipPath>
      <radialGradient id="cat-shade"><stop stop-color="#462d26" stop-opacity=".54"/><stop offset="1" stop-color="#65423e" stop-opacity="0"/></radialGradient>
    </defs>
    <g class="cat-parts">
      <g clip-path="url(#cat-above)">
        <g clip-path="url(#cat-wall)"><use href="#cat-stock" x="-73"/></g>
        <g class="cat-tail">
          <g clip-path="url(#cat-tip)"><use href="#cat-stock" x="16" y="-30"/></g>
          <use href="#cat-stock" clip-path="url(#cat-tail-cut)"/>
        </g>
      </g>
      <g clip-path="url(#cat-forehead)">
        <g clip-path="url(#cat-left-back)">
          <use href="#cat-stock" x="47"/>
          <path fill="#615044" d="M254 850L274 820L279 862L250 871Z"/>
        </g>
        <g clip-path="url(#cat-right-back)"><use href="#cat-stock" transform="translate(629 13) scale(-1 1)"/></g>
        <g class="cat-ear-a"><use href="#cat-stock" clip-path="url(#cat-ear-a)"/></g>
        <g class="cat-ear-b"><use href="#cat-stock" clip-path="url(#cat-ear-b)"/></g>
      </g>
      <g class="cat-bat" clip-path="url(#cat-chin)">
        <g clip-path="url(#cat-rug)" mask="url(#cat-floor)">
          <use href="#cat-stock" x="-72"/>
          <ellipse fill="url(#cat-shade)" opacity=".47" cx="336" cy="982" rx="62" ry="58"/>
          <g clip-path="url(#cat-belly)"><use href="#cat-stock" x="10" y="142"/></g>

          <path fill="#cfae94" d="M292 980H299Q306 999 290 1003ZM343 961H352V981Q334 984 343 961Z"/>
          <ellipse fill="url(#cat-shade)" cx="321" cy="969" rx="67" ry="36"/>
          <ellipse fill="url(#cat-shade)" cx="333" cy="965" rx="43" ry="20"/>
        </g>
        <ellipse class="cat-cast" fill="url(#cat-shade)" cx="320" cy="1003" rx="53" ry="20"/>
        <g class="cat-arm"><g clip-path="url(#cat-elbow)"><use href="#cat-stock" x="8" y="139"/></g><use href="#cat-stock" clip-path="url(#cat-paw)"/></g>
      </g>
    </g>
    <g class="cat-toy">
      <g class="cat-far-wing">
        <path d="M0 0L-32 -35L-7 -30Z" fill="#ffe7a3"/>
        <path d="M0 0L-7 -30L5 -17Z" fill="#ec9686"/>
        <path d="M0 0L-17 -5L-12 12Z" fill="#ffb69b"/>
      </g>
      <path d="M-8 -4L6 5M-7 -3L-11 -14M-6 -3L-17 -7" fill="none" stroke="#4b5463" stroke-width="2.5" stroke-linecap="round"/>
      <g class="cat-wing">
        <path d="M-3 0L6 -28L36 -35Z" fill="var(--wing, #fb9aae)"/>
        <path d="M-3 0L36 -35L27 -8Z" fill="#fff2cc"/>
        <path d="M-3 0L27 -8L20 10Z" fill="var(--fold, #ed7b89)"/>
        <path d="M-3 0L20 10L7 19Z" fill="var(--wing, #fb9aae)"/>
      </g>
    </g>
  </svg>`;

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
  container.innerHTML = puppet + detail;
  const cat = container.querySelector('.cat-touch');
  const news = container.querySelector('.cat-news');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const root = document.documentElement;
  const listeners = new AbortController();
  const { signal } = listeners;
  const source = document.getElementById('study-image');
  const stock = container.querySelector('#cat-stock');
  const syncImage = () => {
    if (!source.currentSrc || !source.naturalWidth) return;
    delete container.dataset.ready;
    stock.setAttribute('href', source.currentSrc);
  };
  stock.addEventListener('load', () => { container.dataset.ready = ''; }, { signal });
  source.addEventListener('load', syncImage, { signal });
  syncImage();
  let visible = false, idle, gesture, gift, play, encounters = 0;
  const still = () => motion.matches || root.dataset.motion === 'off';
  const active = () => visible && !document.hidden;
  function settle() {
    clearTimeout(idle);
    clearTimeout(gesture);
    clearTimeout(gift);
    clearTimeout(play);
    delete container.dataset.play;
    delete container.dataset.near;
    delete container.dataset.blink;
    delete container.dataset.gift;
    news.textContent = '';
  }
  function blink(kind) {
    if (!active() || still() || container.dataset.blink) return;
    container.dataset.blink = kind;
    gesture = setTimeout(() => { delete container.dataset.blink; }, 1050);
  }
  // The tail leads, one ear answers and the other follows. No animation
  // loop or pointer tracking. The original drawing is visible between poses.
  function move(kind) {
    if (still() || !active()) return;
    container.dataset.play = kind;
    clearTimeout(play);
    play = setTimeout(() => { delete container.dataset.play; }, kind === 'bat' ? 2850 : 2100);
  }
  function schedule(first = false) {
    if (!active() || still()) return;
    idle = setTimeout(() => {
      if (!container.dataset.play) {
        blink('quiet');
        move(Math.random() > .5 ? 'listen' : 'stretch');
      }
      schedule();
    }, first ? 3450 : 8500 + Math.random() * 7200);
  }
  function refresh() {
    settle();
    schedule(true);
  }
  cat.addEventListener('click', event => {
    event.stopPropagation();
    const repeating = !!(container.dataset.gift || container.dataset.play);
    settle();
    const rect = cat.getBoundingClientRect();
    if ((event.detail && event.clientX < rect.left + rect.width / 2) || (!event.detail && encounters % 2 === 0)) {
      container.dataset.near = '';
    }
    blink('quiet');
    move('bat');
    const red = ++encounters % 2 === 1;
    container.dataset.gift = red ? 'red' : 'green';
    if (repeating && !still()) {
      // Reset the shared hinges even if an ear twitch was nearly over.
      for (const animation of container.getAnimations({ subtree: true })) animation.currentTime = 0;
    }
    news.textContent = (still() ? '猫をなでました。' : '猫が紙の蝶にじゃれています。') + '引き出しに' + (red ? 'さくら色' : 'ミント色') + 'の肉球のしおりが掛かっています。';
    gift = setTimeout(() => {
      delete container.dataset.gift;
      news.textContent = '';
      schedule();
    }, 4800);
  }, { signal });
  cat.addEventListener('pointerenter', e => {
    if (e.pointerType !== 'mouse' || container.dataset.gift) return;
    blink('quiet');
    if (!container.dataset.play) move('listen');
  }, { signal });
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
