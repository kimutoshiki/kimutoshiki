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
  try {
    await page.addInitScript(()=>sessionStorage.setItem('kimutoshiki.paper-flight','1'));
    await page.goto(base,{waitUntil:'networkidle'});
    await page.waitForSelector('.theatre.opened');
    await page.evaluate(()=>document.fonts.ready);
    assert(await page.evaluate(()=>['Hachi Maru Pop','Klee One'].every(f=>[...document.fonts].some(font=>font.family.includes(f)&&font.status==='loaded'))));
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth),0);
    await hitTargets('.craft-tool,.desk-object,.cat-touch,.cat-ball-touch,.desk-tools button,.flier');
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
    await tap('.drawer-pull');
    await page.waitForTimeout(680);
    assert.equal(await value('.drawer-pull','aria-expanded'),'true');
    await hitTargets('.color-pencil,.drawer-pull,.desk-tools button');
    await shot('case');
    await tap('.color-pencil:nth-child(3)');
    await page.waitForSelector('.desk-pad.is-writing');
    assert.equal(await value('.drawer-pull','aria-expanded'),'false');
    assert.equal(await page.locator('.pad-ink path').first().evaluate(n=>getComputedStyle(n).stroke),'rgb(35, 119, 101)');
    assert.match(await page.locator('.craft-result').textContent(),/^(こんにちは|おはよう|こんばんは)$/);
    if(reduce){
      assert.equal(await page.locator('.desk-pad').evaluate(n=>n.getAnimations({subtree:true}).length),0);
    } else {
      await page.waitForTimeout(930);
      const a=await page.locator('.pad-lead').evaluate(n=>getComputedStyle(n).transform);
      await page.waitForTimeout(240);
      assert.notEqual(a,await page.locator('.pad-lead').evaluate(n=>getComputedStyle(n).transform));
      await shot('writing');
      await page.waitForFunction(()=>document.querySelector('.pad-lead').getAnimations().length===0);
      await shot('greeting');
    }
    await page.waitForSelector('.desk-pad.is-writing',{state:'detached'});
    await tap('.desk-pencils');
    assert.equal(await page.locator('.craft-result').textContent(),'ありがとう');
    await page.keyboard.press('Escape');
    assert.equal(await page.locator('.desk-pad.is-writing').count(),0);
    await page.locator('.desk-pad').press('Enter');
    assert.equal(await page.locator('.craft-result').textContent(),'またね！');
    await page.keyboard.press('Escape');
    await page.locator('.drawer-pull').press('Enter');
    await page.keyboard.press('Tab');
    assert.equal(await page.locator('.color-pencil:focus').count(),1);
    await page.keyboard.press('Escape');
    assert.equal(await page.locator('.drawer-pull:focus').count(),1);
    assert.equal(await page.locator('#desk-colors').isVisible(),false);
    await tap('.desk-seed');
    assert.equal(await value('.desk-seed','aria-pressed'),'false');
    assert.equal(await page.locator('.pad-ink').evaluate(n=>n.getAnimations({subtree:true}).length),0);
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth),0);
    console.log('PASS',width,reduce?'reduced':'motion','desk, writing, cat, colors, touch targets and keyboard');
  }finally{ await page.close(); }
}
try {
  for(const width of [390,1440,320,820]) await check(width);
  assert.deepEqual(errors,[]);
} finally { await browser.close(); }
