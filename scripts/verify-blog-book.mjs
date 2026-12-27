// Check both the static archive and its progressive enhancements.
import assert from 'node:assert/strict';
import { chromium } from '@playwright/test';
const base = process.env.PREVIEW_URL || 'http://127.0.0.1:4173';
const browser = await chromium.launch({headless:true, executablePath:process.env.CHROMIUM_PATH});
const errors = [];
try {
  for (const width of [1366,390,320,820,844]) {
    const phone = width < 900;
    const height = width===844 ? 390 : phone ? 844 : 920;
    const page = await browser.newPage({viewport:{width,height},locale:'ja-JP',isMobile:phone,hasTouch:phone});
    page.setDefaultTimeout(8000);
    page.on('pageerror',e=>errors.push(e.message));
    page.on('response',r=>{if (r.status()>=400) errors.push([r.url(),r.status()]);});
    await page.addInitScript(()=>{
      Object.defineProperty(navigator,'clipboard',{value:{writeText:async text=>{window.copiedLink=text;}}});
    });
    await page.goto(base+'/blog.html');
    await page.waitForSelector('#blog-tools');
    await page.evaluate(()=>document.fonts.ready);
    assert.equal(await page.locator('.journal,.journal-stage,.journal-controls').count(),0);
    const items = page.locator('.blog-item[id]');
    const total = await items.count();
    const ready = await items.locator('.blog-header[role=button]').count();
    const pending = await items.locator('.blog-state').count();
    assert(total >= 44 && ready >= 14);
    assert.equal(ready + pending,total);
    const visible = page.locator('.blog-item:visible');
    await page.locator('#blog-written').check();
    assert.equal(await visible.count(),ready);
    await page.locator('[data-filter=activity]').click();
    assert.equal(await page.locator('.blog-item:visible:not([data-category=activity])').count(),0);
    await page.locator('#blog-search').fill('２０２６/０６/１５ リテラシー');
    assert.equal(await visible.count(),1);
    const post = page.locator('#post-20260615-8');
    const header = post.locator('.blog-header');
    const detail = post.locator('.blog-content');
    assert(await header.locator('.toggle-icon').isVisible());
    await header.click();
    assert(await detail.isVisible());
    assert(await detail.locator('.source-link').isVisible());
    await header.press('Space');
    assert(await detail.isHidden());
    await post.locator('.blog-copy').click();
    assert.equal(await page.evaluate(()=>window.copiedLink),base+'/blog.html#post-20260615-8');
    await page.locator('#blog-search').fill('xxxxxx_nomatch');
    assert(await page.locator('#blog-empty').isVisible());
    await page.locator('#blog-reset').click();
    assert.equal(await visible.count(),total);
    await page.goto(base+'/blog.html#post-20260615-8');
    await detail.waitFor({state:'visible'});
    assert(await page.evaluate(()=>document.documentElement.scrollWidth===innerWidth));
    const latest = await items.evaluateAll(list=>list.map(item=>({
      id:item.id,date:item.querySelector('.blog-date').textContent.trim()
    })).sort((a,b)=>b.date.localeCompare(a.date)).slice(0,3).map(p=>'blog.html#'+p.id));
    await page.goto(base+'/');
    const links = page.locator('#recent-entries a');
    await page.locator('#recent-entries').scrollIntoViewIfNeeded();
    await page.waitForFunction(expected=>[...document.querySelectorAll('#recent-entries a')]
      .every((link,i)=>link.getAttribute('href')===expected[i]),latest);
    assert.deepEqual(await links.evaluateAll(list=>list.map(a=>a.getAttribute('href'))),latest);
    await links.first().click();
    await page.waitForURL(base+'/'+latest[0]);
    await page.waitForSelector(latest[0].slice('blog.html'.length)+' .blog-header:focus');
    console.log('PASS',width,ready,'published,',pending,'titles, search, disclosure, copy, latest links');
    await page.close();
  }

  // Move an old entry forward only inside this browser. Static fallback links cannot pass this check.
  const page = await browser.newPage();
  await page.route('**/blog.html',async route=>{
    const response = await route.fetch();
    await route.fulfill({response,body:(await response.text()).replace('2025.06.03','2099.01.01')});
  });
  await page.goto(base+'/');
  await page.locator('#recent-entries').scrollIntoViewIfNeeded();
  await page.waitForSelector('#recent-entries li:first-child [href="blog.html#post-20250603-44"]',{timeout:8000});
  await page.close();
  const plain = await browser.newPage({javaScriptEnabled:false});
  await plain.goto(base+'/blog.html#post-20260615-8');
  assert(await plain.locator('.blog-item').filter({hasText:'生成AIリテラシー認定機構'}).first().locator('.blog-content').isVisible());
  await plain.close();
  assert.deepEqual(errors,[]);
  console.log('PASS automatic date ordering, static reading and no browser errors');
} finally { await browser.close(); }
