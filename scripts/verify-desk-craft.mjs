// Exercise the illustrated desk with real pointer, touch and keyboard input.
// Start the preview server first. Optionally set REVIEW_OUTPUT for captures.
import assert from 'node:assert/strict';
import {chromium} from '@playwright/test';
import {join} from 'node:path';
import {mkdir} from 'node:fs/promises';

const base = process.env.PREVIEW_URL || 'http://127.0.0.1:4173';
const output = process.env.REVIEW_OUTPUT;
if (output) await mkdir(output,{recursive:true});
const browser = await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH});
const errors = [];
async function check(width) {
  const touch = width < 840;
  const reduce = width===320;
  const page = await browser.newPage({
    viewport:{width,height:touch?844:960},isMobile:touch,hasTouch:touch,locale:'ja-JP',
    reducedMotion:reduce?'reduce':'no-preference'
  });
  page.setDefaultTimeout(6500);
  page.on('pageerror',e=>errors.push([width,e.message]));
  page.on('response',r=>{if(r.status()>=400)errors.push([width,r.status(),r.url()]);});
  const shot=async tag=>{
    if(output) await page.locator('.still').screenshot({path:join(output,'desk-'+tag+'-'+width+'.png')});
  };
  const tap=sel=>touch?page.tap(sel):page.click(sel);
  const value=(s,attr)=>page.locator(s).getAttribute(attr);
  async function hitTargets(selector) {
    const misses=await page.locator(selector).evaluateAll(nodes=>nodes.flatMap(n=>{
      const b=n.getBoundingClientRect(), hit=document.elementFromPoint(b.x+b.width/2,b.y+b.height/2);
      return n.contains(hit)?[]:[[n.className,n.dataset.object,hit?.className,hit?.dataset.object]];
    }));
    assert.deepEqual(misses,[],'Covered controls at '+width+' '+JSON.stringify(misses));
  }
  const cup='.desk-pencils', drawer='.drawer-pull';
  const palette=()=>value('html','data-palette');
  async function checkCase(open){
    assert.equal(await page.locator('#desk-colors').isVisible(),open);
    for(const control of [cup,drawer])assert.equal(await value(control,'aria-expanded'),String(open));
  }
  async function openCase(control,keyboard=false){
    if(keyboard)await page.locator(control).press('Enter');
    else await tap(control);
    await checkCase(true);
    const selected='#desk-colors .color-pencil[aria-pressed=true]';
    assert.equal(await page.locator(selected).count(),1);
    assert.equal(await value(selected,'data-pencil'),await palette()||'default');
    if(keyboard)assert.equal(await page.locator(selected+':focus').count(),1);
  }
  async function selectColor(control,color,keyboard=false){
    const pencil='.color-pencil[data-pencil="'+color+'"]';
    if(keyboard)await page.locator(pencil).press('Enter');
    else await tap(pencil);
    await checkCase(false);
    assert.equal(await page.locator(control+':focus').count(),1);
    assert.equal(await palette(),color==='default'?null:color);
    if(reduce)assert.equal(await page.locator('#study-artwork.fresh-color').count(),0);
  }
  async function noTooltips(){
    // Destination labels on links are intentional. Toys have no visible text.
    const visible=await page.locator('#study-artwork [title], #study-artwork [role=tooltip], button.desk-object span').evaluateAll(nodes=>
      nodes.filter(n=>n.title||n.textContent.trim()&&n.checkVisibility({opacityProperty:true,visibilityProperty:true}))
        .map(n=>n.title||n.textContent.trim()));
    assert.deepEqual(visible,[],'Unexpected desk hint at '+width);
    assert.equal(await page.locator('.desk-pad,[data-object=pen],.notebook-inspect').count(),0);
    assert.equal(await page.locator('.craft-tool').evaluateAll(nodes=>nodes.some(n=>getComputedStyle(n,'::before').content.includes('配色'))),false);
  }
  try {
    await page.addInitScript(()=>sessionStorage.setItem('kimutoshiki.paper-flight','1'));
    await page.goto(base,{waitUntil:'networkidle'});
    await page.waitForSelector('.theatre.opened');
    await page.evaluate(()=>document.fonts.ready);
    assert(await page.evaluate(()=>['Hachi Maru Pop','Klee One'].every(f=>[...document.fonts].some(font=>font.family.includes(f)&&font.status==='loaded'))));
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth),0);
    await hitTargets('.craft-tool,.desk-object,.cat-touch,.cat-ball-touch,.desk-tools button,#book-open,.flier');
    if(!touch){
      await page.locator('[data-object=contact]').hover();
      await page.waitForSelector('.df-contact.df-up',{state:'attached'});
      await noTooltips();
      await page.keyboard.press('Tab');
      await page.locator('[data-object=blog]').focus();
      await page.waitForSelector('[data-object=blog]:focus-visible');
      await page.waitForSelector('.df-blog.df-up',{state:'attached'});
      await noTooltips();
    }
    await tap('.cat-ball-touch');
    await page.waitForSelector('#study-cat[data-roll]',{state:'attached'});
    if(!reduce){
      await page.waitForFunction(()=>document.querySelector('.cat-arm').getAnimations().some(a=>a.animationName==='cat-return'));
      await page.waitForTimeout(625);
      await shot('ball');
    } else assert.equal(await value('#study-cat','data-play'),null);
    await tap('.desk-seed');
    assert.equal(await value('.desk-seed','aria-pressed'),'true');
    await tap('.desk-memo');
    if (!reduce){
      await page.waitForSelector('.desk-memo.launched');
      assert.equal(await value('#study-cat','data-play'),'plane');
      await page.waitForFunction(()=>{
        const a=document.querySelector('.memo-fold').getAnimations()[0];
        return a?.currentTime>=2440;
      });
      await shot('plane');
      await page.waitForSelector('.desk-memo.launched',{state:'detached'});
    } else {
      assert.equal(await page.locator('.desk-memo.folded').count(),1);
    }
    assert.equal(await palette(),null);
    assert.deepEqual(await page.locator('#desk-colors .color-pencil').evaluateAll(nodes=>
      nodes.map(n=>n.dataset.pencil).sort()),['blue','default','green','red','violet']);
    await openCase(drawer);
    await page.waitForTimeout(680);
    await hitTargets('.color-pencil,.drawer-pull,.desk-tools button,#book-open');
    await noTooltips();
    await shot('case');
    await selectColor(drawer,'blue');
    await openCase(cup);
    await selectColor(cup,'red');
    for(const control of [cup,drawer]){
      await openCase(control,true);
      await page.keyboard.press('Escape');
      await checkCase(false);
      assert.equal(await page.locator(control+':focus').count(),1);
      assert.equal(await palette(),'red');
    }
    await openCase(cup,true);
    await selectColor(cup,'green',true);
    await openCase(drawer);
    await selectColor(drawer,'violet');
    await tap('.desk-seed');
    assert.equal(await value('.desk-seed','aria-pressed'),'false');
    if(width===1440){
      // Use the same browser storage while going directly to every page.
      for(const file of ['profile.html','research.html','blog.html','contact.html','index.html']){
        await page.goto(new URL(file,base).href);
        assert.equal(await palette(),'violet',file);
      }
      await page.reload();
      assert.equal(await palette(),'violet');
      await page.waitForSelector('.theatre.opened');
    }
    await openCase(drawer,true);
    await selectColor(drawer,'default',true);
    if(width===1440){
      await page.reload();
      assert.equal(await palette(),null,'Original colors after reload');
    }
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth),0);
    console.log('PASS',width,reduce?'reduced':'motion','desk, cat, colors, touch targets and keyboard');
  }finally{ await page.close(); }
}
try {
  for(const width of [390,1440,320,820]) await check(width);
  assert.deepEqual(errors,[]);
} finally { await browser.close(); }
