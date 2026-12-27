// Test an editor save without credentials, writes, or publishing a test article.
// Optional EDITOR_EXPORT is a local editor export containing one new first row.
import assert from 'node:assert/strict';
import { readFile, mkdir } from 'node:fs/promises';
import { join } from 'node:path';
import { chromium } from '@playwright/test';
import { articleIds } from '../js/blog-ids.js';
import { blogLayout } from '../js/blog-layout.js';

const root = process.env.PREVIEW_URL || 'http://127.0.0.1:4173';
const read = file => readFile(new URL('../'+file,import.meta.url),'utf8');
const output = process.env.REVIEW_OUTPUT;
if (output) await mkdir(output,{recursive:true});
const sheets = (await read('css/common.css')) + (await read('css/blog.css'));
assert.deepEqual([...sheets.matchAll(/@import url\("\.\/(.*?)"\)/g)].map(m=>m[1]),
  [...blogLayout.matchAll(/<link\b[^>]*rel="stylesheet"[^>]*>/g)].map(m=>m[0].match(/href="css\/([^"]+)"/)[1]));

const browser = await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH});
const errors = [];
try {
  const source = await browser.newPage({javaScriptEnabled:false});
  await source.goto(root+'/blog.html');
  const rows = await source.locator('.blog-posts > article').evaluateAll(list=>list.map(item=>({
    id:item.id, date:item.querySelector('.blog-date').textContent.trim(),
    title:item.querySelector('.blog-title').textContent.trim(),
    body:item.querySelector('.blog-content-inner').innerHTML.trim(),
    category:item.dataset.category
  })));
  assert(rows.length >= 68);
  const ids = articleIds(rows.map(p=>({...p,id:''})));
  assert.equal(new Set(ids).size,ids.length);
  assert.deepEqual(articleIds(rows.map(p=>({...p,id:''})).reverse()).reverse(),ids);
  if (rows.every(p=>p.id)) assert.deepEqual(rows.map(p=>p.id),ids);
  const plain = await source.locator('.blog-posts > article').evaluateAll(list => list.map(item=>{
    item.removeAttribute('id');
    return item.outerHTML;
  }));
  const extra = plain[0].replace(/class="blog-date">[^<]*/, 'class="blog-date">2099.02.01')
    .replace(/class="blog-title">[^<]*/, 'class="blog-title">A &amp; B')
    .replace(/class="blog-content-inner">[\s\S]*?<\/div>/, 'class="blog-content-inner">Test only</div>');
  const html = process.env.EDITOR_EXPORT ? await readFile(process.env.EDITOR_EXPORT,'utf8') :
    '<!doctype html><html lang="ja"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">' +
    '<link rel="stylesheet" href="css/common.css"><link rel="stylesheet" href="css/blog.css"></head><body>' +
    '<main><div class="blog-container scroll-animate"><div class="blog-posts">' + extra + plain.join('') +
    '</div></div></main><script src="js/main.js" defer></script></body></html>';
  await source.close();
  const exportOnly = async page=>{
    // Leave the two legacy external font preconnects and stylesheet offline.
    await page.route('https://fonts.*/*',route=>route.fulfill({contentType:'text/css',body:''}));
    await page.route('**/blog.html',route=>route.fulfill({contentType:'text/html; charset=utf-8',body:html}));
  };
  for (const width of [390,1366,320,820]) {
    const mobile = width<900;
    const page = await browser.newPage({viewport:{width,height:mobile?844:930},locale:'ja-JP',isMobile:mobile,hasTouch:mobile});
    page.setDefaultTimeout(10000);
    page.on('pageerror',e=>errors.push([page.url(),e.message]));
    page.on('response',r=>{if(r.status()>=400)errors.push([r.status(),r.url()]);});
    await exportOnly(page);
    await page.addInitScript(()=>localStorage.setItem('kimutoshiki.palette','green'));
    await page.goto(root+'/blog.html');
    await page.waitForSelector('body[data-page="blog"] #blog-tools');
    await page.evaluate(()=>document.fonts.ready);
    const count = rows.length + 1;
    assert.equal(await page.locator('#blog-count').textContent(),'全'+count+'件');
    assert.equal(await page.locator('html').getAttribute('data-palette'),'green');
    assert.equal(await page.locator('.journal,.blog-hero').count(),0);
    const written = rows.filter(p=>p.body && !/^(本文は)?準備中[。.!！…\s]*$/.test(p.body));
    assert.equal(await page.locator('.blog-header[role=button]').count(),written.length+1);
    const saved = await page.locator('.blog-item').evaluateAll(list=>list.slice(1).map(item=>({
      id:item.id, date:item.querySelector('.blog-date').textContent.trim(),
      title:item.querySelector('.blog-title').textContent.trim(),
      body:item.querySelector('.blog-content-inner').innerHTML.trim(),category:item.dataset.category
    })));
    assert.deepEqual(saved,rows.map((p,i)=>({...p,id:ids[i]})));
    assert(await page.evaluate(()=>document.documentElement.scrollWidth===innerWidth));
    assert(await page.locator('.blog-date').first().evaluate(el=>getComputedStyle(el).fontFamily.includes('Patrick Hand')));
    if (output) await page.screenshot({path:join(output,'after-save-'+width+'.png')});
    if (width<1181) {
      await page.locator('#menuToggle').click();
      assert.equal(await page.locator('#menuToggle').getAttribute('aria-expanded'),'true');
      await page.keyboard.press('Escape');
    }
    await page.locator('.motion-switch').click();
    assert.equal(await page.locator('html').getAttribute('data-motion'),'off');
    const first = page.locator('.blog-item').first();
    const firstId = await first.getAttribute('id');
    const firstTitle = (await first.locator('.blog-title').textContent()).trim();
    await page.locator('#blog-search').fill(firstTitle);
    assert.equal(await page.locator('.blog-item:visible').count(),1);
    await first.locator('.blog-header').click();
    assert(await first.locator('.blog-content').isVisible());
    await page.goto(root+'/blog.html#post-20260615-8');
    await page.waitForSelector('#post-20260615-8 .blog-content .source-link');
    await page.goto(root+'/');
    await page.locator('#recent-entries').scrollIntoViewIfNeeded();
    const link = page.locator('#recent-entries li:first-child [href="blog.html#'+firstId+'"]');
    await link.waitFor();
    assert.equal(await link.locator('strong').textContent(),firstTitle);
    await link.click();
    await page.waitForSelector('#'+firstId+' .blog-content:visible');
    await page.waitForSelector('#'+firstId+' .blog-header:focus');
    // Keep the tab open until the paper animation has finished.
    await page.evaluate(async()=>{
      await document.fonts.ready;
      await document.activeViewTransition?.finished;
      await Promise.allSettled(document.getAnimations().filter(a=>a.effect?.getComputedTiming().endTime<1000).map(a=>a.finished));
    });
    console.log('PASS',width,'after editor save:',count,'rows, preserved IDs/HTML, paper theme, menus, search, latest & deep links');
    await page.close();
  }
  const off = await browser.newPage({javaScriptEnabled:false, viewport:{width:390,height:844},isMobile:true});
  await exportOnly(off);
  await off.goto(root+'/blog.html');
  assert(await off.locator('.blog-content-inner').first().isVisible());
  assert(await off.locator('.blog-container').evaluate(el=>getComputedStyle(el).opacity==='1'));
  assert(await off.evaluate(()=>document.documentElement.scrollWidth===innerWidth));
  if (output) await off.screenshot({path:join(output,'no-js.png')});
  await off.close();
  assert.deepEqual(errors,[]);
  console.log('PASS readable editor export without JS and no browser errors');
} finally { await browser.close(); }
