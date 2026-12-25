// Each subpath is one pencil stroke in a 48-unit square. No font outline
// tracing: the pencil follows the centreline, and lifts between strokes.
const kana = {
 'こ':['M9 10 Q22 7 37 10 L29 15','M10 26 C2 41 24 42 40 38'],
 'ん':['M21 5 Q14 19 4 42 C12 26 24 17 24 32 S36 45 44 29'],
 'に':['M10 6 C9 16 4 28 9 41 L13 30','M21 12 Q31 10 40 11','M21 28 Q18 41 42 37'],
 'ち':['M6 15 Q20 15 38 10','M21 4 Q18 17 13 29 C40 13 53 42 17 43'],
 'は':['M10 6 Q4 32 9 41 L13 31','M19 16 Q33 16 43 13','M33 5 C31 21 39 41 27 42 C12 42 20 23 44 38'],
 'お':['M5 16 Q15 16 26 12','M17 4 C16 24 21 48 10 41 C-6 33 34 14 40 28 Q45 42 26 41','M32 9 Q39 11 43 16'],
 'よ':['M24 16 Q34 16 41 13','M23 5 C21 18 29 40 19 42 C-3 45 5 19 42 39'],
 'う':['M16 4 Q22 7 31 7','M7 20 C40 3 44 30 19 44'],
 'ば':['M9 8 Q4 28 8 41 L12 32','M18 17 Q30 17 40 15','M30 7 C29 24 36 41 24 42 C10 42 17 23 42 39','M36 6 L39 11','M41 3 L45 8'],
 'あ':['M7 14 Q20 14 36 10','M20 4 Q13 24 21 40','M32 17 C24 39 5 48 6 34 C7 21 40 14 42 29 Q44 39 30 44'],
 'り':['M13 6 Q9 19 13 28 L18 19','M33 5 Q39 34 19 44'],
 'が':['M4 19 C31 11 27 17 23 34 Q21 46 14 39','M19 5 Q14 27 4 41','M32 15 L42 28','M33 7 L37 12','M39 4 L43 9'],
 'と':['M14 5 Q17 17 21 24','M37 13 C1 26 0 46 40 39'],
 'た':['M5 15 Q17 16 26 12','M20 4 Q17 21 7 42','M25 21 Q32 19 42 20 L38 24','M24 32 Q22 42 43 40'],
 'ま':['M6 13 Q21 13 40 10','M11 23 Q26 23 37 20','M25 4 C24 21 33 43 19 43 C1 43 8 21 42 40'],
 'ね':['M5 17 L19 13 L4 35 C21 14 41 2 38 32 C35 52 17 37 27 33 Q34 30 44 39','M16 5 Q14 26 16 43'],
 '！':['M25 4 L23 30','M22 39 l.5 1']
};
const strokeTime = 2.65;
const nib = (x, y, angle) => 'translate('+x+'px,'+y+'px) rotate('+angle+'deg)';

function write(note, word, quiet) {
  const ink = note.querySelector('.pad-ink');
  const pencil = note.querySelector('.pad-lead');
  const strokes = [];
  ink.replaceChildren();
  // Tiny baseline variations avoid the rigidity of a typeset line.
  [...word].forEach((letter, i) => {
    const x = 189 - word.length * 27 + i * 54, y = 80 + [1,-2,2,0,-1][i];
    for (const d of kana[letter]) {
      const path = document.createElementNS('http://www.w3.org/2000/svg','path');
      path.setAttribute('d',d);
      path.setAttribute('transform','translate('+x+' '+y+')');
      ink.append(path);
      strokes.push({path,x,y});
    }
  });
  const startPose = note.classList.contains('inked') ? nib(156,180,-7) : nib(253,183,-48);
  note.classList.add('inked');
  if (quiet) return 1800;
  const frames = [{transform:startPose,at:0}];
  const start = 440;
  let at = start;
  for (const {path,x,y} of strokes) {
    const length = path.getTotalLength();
    const steps = Math.ceil(length / 5);
    const duration = 38 + length * strokeTime;
    const from = path.getPointAtLength(0);
    frames.push({transform:nib(x+from.x-2,y+from.y-9,-54),at:at-32});
    for (let i=0; i<=steps; i++) {
      const pos = path.getPointAtLength(length*i/steps);
      frames.push({transform:nib(x+pos.x,y+pos.y,-49+pos.y*.14),at:at+duration*i/steps});
    }
    path.style.strokeDasharray = length + 1;
    path.animate([{strokeDashoffset:length+1},{strokeDashoffset:0}],{duration,delay:at,fill:'backwards'});
    at += duration + 65;
  }
  frames.push({transform:nib(310,129,-46),at:at+65},{transform:nib(156,180,-7),at:at+385});
  const duration = at+385;
  pencil.animate(frames.map(f=>({transform:f.transform, offset:f.at/duration})),{duration});
  return duration + 950;
}

// Hand-cut cover, turned corner, six metal loops and a three-sided pencil.
// Keep this in the same coordinate system as the animated pen tip.
function notebook() {
  const rings = Array.from({length:6}, (_,i) => `
    <g transform="translate(0 ${32+32*i})">
      <circle cx="33" cy="2" r="6" fill="#839fa8"/>
      <path d="M32 3H12q-9-5 0-10h5" fill="none" stroke="#798fab" stroke-width="6"/>
      <path d="M33 1H12q-5-2-3-4" fill="none" stroke="#e3f4fa" stroke-width="3"/>
    </g>`).join('');
  return `<svg class="pad-art" aria-hidden="true" viewBox="0 0 360 232" fill="none">
    <defs>
      <pattern id="pad-lines" width="340" height="28" patternUnits="userSpaceOnUse">
        <path stroke="#bad9ea" stroke-width="1.3" d="M0 18H340"/>
      </pattern>
      <pattern id="pad-tape" width="11" height="11" patternUnits="userSpaceOnUse">
        <path fill="#fac1c2" d="M0 0h11v11H0z"/><path fill="#ffe8d3" d="M0 0h5v11H0z"/>
      </pattern>
      <path id="pad-paw" d="M1 2c0-7-6-9-11-2C-20 14-7 9 0 9S18 14 10 2Q7-5 1 2M-12-9a3 4 0 1 0 .1 0M-5-15a3 4 0 1 0 .1 0M4-15a3 4 0 1 0 .1 0M12-9a3 4 0 1 0 .1 0"/>
    </defs>
    <rect x="13" y="8" width="333" height="224" rx="12" fill="#417a9f"/>
    <rect x="12" y="3" width="333" height="224" rx="12" fill="#91d7e4"/>
    <path d="M20 15H337V209Q337 220 327 220H19Z" fill="#cec2a6"/>
    <path d="M19 11H337V206Q337 216 327 216H19Z" fill="#f2e6cb"/>
    <path fill="#ffd76d" d="M329 34h24v37h-24z"/><path fill="#f6949e" d="M329 79h21v37h-21z"/>
    <path d="M18 7H337V181L305 211H18Z" fill="#fffcf0"/>
    <path d="M19 27H336V180L301 205H19Z" fill="url(#pad-lines)"/>
    <path d="M48 8V210" stroke="#f2bdb5" stroke-width="1.8"/>
    <path d="M305 211L300 177L337 181Z" fill="#dec6a8"/><path d="M305 211V180H337Z" fill="#f7e6bd"/>
    <g stroke-linecap="round">${rings}</g>
    <g transform="translate(202 9) rotate(4)"><path d="M-52-11h104l-2 6 3 6-4 5 3 5h-104l3-7-4-4 4-5z" fill="url(#pad-tape)"/></g>
    <g fill="#e9ac94"><use href="#pad-paw" transform="translate(87 179) rotate(18) scale(.78)"/>
      <use href="#pad-paw" transform="translate(117 158) rotate(46) scale(.75)"/></g>
    <g class="pad-ink" stroke="var(--lead)" stroke-width="4.4" stroke-linecap="round" stroke-linejoin="round"></g>
    <g class="pad-lead">
      <path d="M0 0L28-11H137Q145-11 145-1T137 10H28Z" fill="#ffda97"/>
      <path d="M0 0L29 3V10Z" fill="#c28658"/>
      <path d="M0 0L10-4V4Z" fill="var(--lead)"/>
      <path d="M26-10L30-4L25 0L30 5L26 10H124V-11Z" fill="var(--paint)"/>
      <path d="M26-10L30-4H121V-11Z" fill="#fff" opacity=".55"/>
      <path d="M30 5L26 10H124V5Z" fill="var(--lead)"/>
      <path d="M122-11H138Q145-11 145-1V3Q145 10 138 10H122Z" fill="#f39092"/>
      <rect x="113" y="-11" width="15" height="21" rx="2" fill="#b8cad7"/>
      <path stroke="#f6ffff" stroke-width="3" d="M114-6H127"/>
      <path stroke="#8399ad" stroke-width="2" d="M115 7H127"/>
    </g>
  </svg>`;
}

const leads = [
  ['青','#246192','#5eacdf'],
  ['赤','#b33e54','#ef7f86'],
  ['緑','#237765','#5fbea0'],
  ['紫','#7450a2','#b38adc']
];
const palette = i => '--lead:'+leads[i][1]+';--paint:'+leads[i][2];
const cut = name => '<span aria-hidden="true" class="cutout" data-paper="'+name+'"></span>';

function greeting() {
  const hour = Number(document.getElementById('clock').textContent.split(':')[0]);
  return hour >= 5 && hour < 11 ? 'おはよう' : hour >= 11 && hour < 18 ? 'こんにちは' : 'こんばんは';
}

export function mountCraft() {
  const art = document.getElementById('study-artwork');
  if (!art || art.querySelector('.desk-pad')) return;
  const quiet = () => document.documentElement.dataset.motion === 'off' || !Element.prototype.animate;
  art.insertAdjacentHTML('beforeend', `
    <button class="craft-tool desk-pencils" type="button" aria-label="色鉛筆でノートに書く">${cut('pencils')}</button>
    <button class="craft-tool desk-memo" type="button" aria-label="付箋で紙飛行機を飛ばす">
      ${cut('notes')}<span class="memo-fold" aria-hidden="true"><i></i></span>
    </button>
    <button class="craft-tool desk-seed" type="button" aria-label="折り紙の花を咲かせる" aria-pressed="false">
      ${cut('plant')}${cut('tulip')}
      <span class="cut-petals" aria-hidden="true"><i></i><i></i><i></i><i></i></span>
    </button>
    <button type="button" class="craft-tool desk-pad" style="${palette(0)}" aria-label="ノートにあいさつを書く">
      ${notebook()}
    </button>
    <div class="pencil-case">
      <button class="craft-tool drawer-pull" type="button" aria-label="色鉛筆を選ぶ" aria-controls="desk-colors" aria-expanded="false">
        ${cut('palette')}<i aria-hidden="true"></i>
      </button>
      <div id="desk-colors" role="group" aria-label="鉛筆の色を選んで書く" hidden>
        ${leads.map(([name],i)=>'<button type="button" class="color-pencil" aria-label="'+name+'の色鉛筆で書く" style="'+palette(i)+'"><i></i></button>').join('')}
      </div>
    </div>
    <span class="craft-result" role="status" aria-atomic="true"></span>
  `);

  const pad = art.querySelector('.desk-pad');
  const cup = art.querySelector('.desk-pencils');
  const memo = art.querySelector('.desk-memo');
  const plant = art.querySelector('.desk-seed');
  const drawer = art.querySelector('.pencil-case');
  const handle = drawer.querySelector('.drawer-pull');
  const colors = drawer.querySelector('#desk-colors');
  const result = art.querySelector('.craft-result');
  let timeout, turn = 0;

  function openCase(value) {
    colors.hidden = !value;
    handle.setAttribute('aria-expanded', String(value));
    handle.setAttribute('aria-label', value ? '引き出しを閉じる' : '色鉛筆を選ぶ');
  }
  function close() {
    clearTimeout(timeout);
    for (const el of pad.querySelectorAll('.pad-lead,.pad-ink path')) {
      el.getAnimations?.().forEach(a=>a.cancel());
    }
    pad.classList.remove('is-writing');
    cup.classList.remove('tipped');
    pad.setAttribute('aria-label','ノートにあいさつを書く');
  }
  function draw() {
    close();
    openCase(false);
    const word = [greeting(),'ありがとう','またね！'][turn++ % 3];
    result.textContent = word;
    cup.classList.add('tipped');
    pad.classList.add('is-writing');
    pad.setAttribute('aria-label',word+'。ノートを閉じる');
    timeout = setTimeout(close,write(pad,word,quiet()));
  }
  pad.onclick = () => pad.classList.contains('is-writing') ? close() : draw();
  cup.onclick = draw;
  handle.onclick = () => {
    close();
    openCase(colors.hidden);
  };
  [...colors.children].forEach((button,i) => {
    button.onclick = () => {
      pad.style.cssText = palette(i);
      handle.focus({preventScroll:true});
      draw();
    };
  });

  plant.onclick = () => {
    const open = plant.getAttribute('aria-pressed') !== 'true';
    plant.setAttribute('aria-pressed',String(open));
    plant.setAttribute('aria-label',open?'折り紙の芽に戻す':'折り紙の花を咲かせる');
  };
  memo.onclick = () => {
    if (quiet()) memo.classList.toggle('folded');
    else if (!memo.classList.contains('launched')) {
      memo.classList.add('launched');
      art.querySelector('#study-cat').dispatchEvent(new Event('cat-plane'));
    }
  };
  memo.addEventListener('animationend',e=>{
    if (e.animationName === 'memo-flight') memo.classList.remove('launched');
  });
  function elsewhere(e) {
    if (!colors.hidden && !drawer.contains(e.target)) openCase(false);
    if (pad.classList.contains('is-writing') && !pad.contains(e.target) && !cup.contains(e.target)) close();
  }
  document.addEventListener('pointerdown',elsewhere,{passive:true});
  document.addEventListener('focusin',elsewhere);
  function reset() {
    close();
    if (colors.contains(document.activeElement)) handle.focus({preventScroll:true});
    openCase(false);
    memo.classList.remove('folded','launched');
    memo.setAttribute('aria-label',quiet()?'付箋を紙飛行機に折る':'付箋で紙飛行機を飛ばす');
  }
  document.addEventListener('keydown',e=>{ if (e.key === 'Escape') reset(); });
  window.addEventListener('pagehide',reset);
  document.addEventListener('visibilitychange',()=>{ if (document.hidden) reset(); });
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry])=>{ if (!entry.isIntersecting) reset(); }).observe(art);
  }
  new MutationObserver(reset).observe(document.documentElement,{attributes:true,attributeFilter:['data-motion']});
  reset();

  // Avoid phantom hit targets when images are blocked. The SVG pad is independent.
  Promise.all(['learning','classroom'].map(name=>{
    const sheet = new Image();
    sheet.src = 'images/stickers/'+name+'.webp';
    return sheet.decode();
  })).catch(()=>{for (const tool of [cup,memo,plant,drawer]) tool.remove();});
}
