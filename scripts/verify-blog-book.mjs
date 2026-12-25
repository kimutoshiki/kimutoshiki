// Verify the reading copy independently of the existing searchable archive.
import assert from 'node:assert/strict';
import { chromium } from '@playwright/test';
import { mkdir } from 'node:fs/promises';
import { join } from 'node:path';
const base = process.env.PREVIEW_URL || 'http://127.0.0.1:4173';
const folder = process.env.REVIEW_OUTPUT;
if (folder) await mkdir(folder,{recursive:true});
const browser = await chromium.launch({headless:true, executablePath:process.env.CHROMIUM_PATH});
const errors = [];
try {
  for (const width of [1366,390,320,820,844,1024]) {
    const phone = width < 900;
    const height = width===844 ? 390 : phone ? 844 : 920;
    const page = await browser.newPage({viewport:{width,height},locale:'ja-JP',isMobile:phone,hasTouch:phone});
    page.setDefaultTimeout(6800);
    page.on('pageerror',e=>errors.push(e.message));
    page.on('response',r=>{if (r.status()>=400) errors.push([r.url(),r.status()]);});
    const shot = async name => {
      if (folder) await page.screenshot({path:join(folder,name+'-'+width+'.png')});
    };
    await page.goto(base+'/blog.html',{waitUntil:'load'});
    await page.waitForSelector('.journal-spread .leaf-copy');
    await page.evaluate(()=>document.fonts.ready);
    await page.waitForTimeout(550);
    await shot('start');
    const next = page.locator('.journal-controls [data-step="1"]');
    const prev = page.locator('.journal-controls [data-step="-1"]');
    const first = page.locator('.journal-spread .journal-page').first();
    const stage = page.locator('.journal-stage');
    const pin = first.locator('.leaf-ribbon');
    const items = await page.locator('.blog-item:has(.blog-header[aria-expanded])').evaluateAll(list=>list.map(el=>[el.id,el.querySelector('.blog-content-inner').textContent.trim()]));
    assert.equal(await page.locator('.journal-index option').count(),items.length+1);
    assert.equal(await page.locator('.journal-spread [data-number]').count(),width > 800 ? 2 : 1);
    await page.locator('.journal').evaluate(el=>el.scrollIntoView({block:'center',behavior:'instant'}));
    await shot('book');
    if (width===390) {
      const client = await page.context().newCDPSession(page);
      const box = await stage.boundingBox();
      const pt = i=>({x:box.x+box.width*i,y:box.y+box.height*.58});
      for (const [type,x] of [['touchStart',.84],['touchMove',.6],['touchMove',.33],['touchEnd',0]])
        await client.send('Input.dispatchTouchEvent',{type,touchPoints:x?[pt(x)]:[]});
    } else await next.click();
    await page.waitForSelector('.leaf-motion',{state:'attached'});
    await page.waitForTimeout(110);
    if (width===1366||width===390) await shot('turn');
    await page.waitForSelector('.leaf-motion',{state:'detached'});
    const n = Number(await first.getAttribute('data-number'));
    assert.equal(n,width>800?2:1);
    await stage.press('ArrowLeft');
    assert.equal(await first.getAttribute('data-number'),'0');
    await stage.press('ArrowRight');
    await page.waitForSelector('.leaf-motion',{state:'detached'});
    await pin.click();
    assert.equal(await pin.getAttribute('aria-pressed'),'true');
    const saved = await first.locator('p').textContent();
    const labels = await page.evaluate(()=>[...document.querySelectorAll('.journal-index,[data-jump],[data-index],.journal-controls')].map(el=>el.getBoundingClientRect().toJSON()));
    for (let i=0;i<labels.length;i++) for (let j=0;j<i;j++) {
      const a=labels[i],b=labels[j];
      if(Math.min(a.right,b.right)-Math.max(a.left,b.left)>1 && Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top)>1) errors.push([width,'controls overlap',i,j]);
    }
    await page.reload({waitUntil:'load'});
    await page.waitForSelector('[data-jump]');
    await page.evaluate(()=>document.fonts.ready);
    await page.locator('[data-jump]').click();
    assert.equal(await first.locator('p').textContent(),saved);
    if(width===390){
      await page.setViewportSize({width:900,height:740});
      await page.waitForTimeout(350);
      assert((await page.locator('.journal-spread').innerText()).includes(saved.slice(0,10)));
      await page.setViewportSize({width,height});
      await page.waitForTimeout(350);
      assert.equal(await first.locator('p').textContent(),saved);
      await page.locator('[data-jump]').click();
      assert.equal(await first.locator('p').textContent(),saved);
    }
    await page.locator('.motion-switch').click();
    await page.locator('.journal-index select').selectOption(items.at(-1)[0]);
    assert.equal(await page.locator('.leaf-motion').count(),0);
    await page.locator('.journal-index select').selectOption(items[0][0]);
    assert.equal(await prev.getAttribute('aria-disabled'),'true');
    const check = await page.evaluate(()=>{
      const pages = [], overflow = [], texts = [];
      const forward = document.querySelector('.journal-controls [data-step="1"]');
      for (let i=0;i<500;i++) {
        for(const leaf of document.querySelectorAll('.journal-spread [data-number]')){
          const num=Number(leaf.dataset.number);
          pages.push(num);
          const copy = leaf.querySelector('.leaf-copy');
          if (copy.scrollHeight>copy.clientHeight+2 || copy.scrollWidth>copy.clientWidth+1)
            overflow.push([num,copy.scrollHeight-copy.clientHeight,copy.scrollWidth-copy.clientWidth]);
          const motif = leaf.querySelector('.leaf-coda');
          if (leaf.classList.contains('leaf-short')) {
            const gap = motif.getBoundingClientRect().top - leaf.querySelector('p').getBoundingClientRect().bottom;
            if (gap < 0 || !motif.dataset.paper) overflow.push([num,'sticker',gap]);
          }
          const link = leaf.querySelector('h3 a');
          if (!link.parentElement.hidden) texts.push([link.hash.slice(1),'']);
          texts.at(-1)[1]+=leaf.querySelector('p').textContent;
        }
        if (forward.getAttribute('aria-disabled')==='true') break;
        forward.click();
      }
      return {pages,overflow,texts,extra:document.documentElement.scrollWidth-innerWidth};
    });
    console.log(width,check.pages.length,'pages',check.texts.length,'entries',check.overflow.length,'overflow',JSON.stringify(check.overflow.slice(0,5)));
    assert.deepEqual(check.texts,items);
    assert(check.pages.every((n,i)=>n===i));
    if(check.overflow.length||check.extra>1) errors.push([width,check.overflow.length,check.extra]);
    await page.locator('[data-index]').click();
    await page.check('#blog-written');
    assert.equal(await page.locator('.blog-item:visible').count(),items.length);
    await page.fill('#blog-search','2026');
    await page.locator('.blog-header[role=button]:visible').first().click();
    await page.locator('.read-in-book:visible').first().click();
    assert.equal(await first.getAttribute('data-number'),'0');
    await first.locator('h3 a').click();
    await page.waitForURL('**/blog.html#'+items[0][0]);
    await page.waitForSelector('#'+items[0][0]+' .blog-content:visible');
    await page.close();
  }
  const raw = await browser.newPage({javaScriptEnabled:false,viewport:{width:320,height:750}});
  await raw.goto(base+'/blog.html');
  assert(await raw.locator('.blog-content-inner:visible').count()>0);
  assert.equal(await raw.locator('.journal').count(),0);
  assert.deepEqual(errors,[]);
  console.log('PASS article text, paging, bookmarks, touch, keyboard, deep links, no-script');
} finally { await browser.close(); }
