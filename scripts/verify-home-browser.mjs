// Use npm run dev first. Test from a fresh browser context for each screen.
import { chromium } from '@playwright/test';
import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import { join } from 'node:path';
import { PHOTO_CATALOG } from '../scene/photo-catalog.js';

const base = process.env.PREVIEW_URL || 'http://127.0.0.1:4173/';
const output = join(process.env.REVIEW_OUTPUT || 'work','portfolio');
const browser = await chromium.launch({ headless:true, executablePath:process.env.CHROMIUM_PATH });
const errors = [], models = [];
await mkdir(output,{recursive:true});
async function screen(width,height,js=true) {
  const mobile=width<=844;
  const page=await browser.newPage({viewport:{width,height},locale:'ja-JP',hasTouch:mobile,isMobile:mobile,
    javaScriptEnabled:js,reducedMotion:width===320?'reduce':'no-preference'});
  page.on('pageerror',e=>errors.push(e.message));
  page.on('response',r=>{if(r.status()>=400)errors.push(r.status()+' '+r.url());});
  page.on('request',r=>{
    if(/\.gl(b|tf)$|\.wasm$|\/(?:scene|js)\/world[-.]|three\.|software-world|study-tour|js\/vendor\//.test(new URL(r.url()).pathname))models.push(r.url());
  });
  if(js)await page.addInitScript(()=>{
    const get=HTMLCanvasElement.prototype.getContext;
    window.webglRequests=0;
    HTMLCanvasElement.prototype.getContext=function(type,...args){
      if(type.includes('webgl'))window.webglRequests++;
      return get.call(this,type,...args);
    };
  });
  const shot=name=>page.screenshot({path:join(output,name+'-'+width+'.png')});
  const tap=selector=>mobile?page.tap(selector):page.click(selector);
  const overflow=async()=>assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'Overflow at '+width);
  try {
    await page.goto(base,{waitUntil:'networkidle'});
    await page.evaluate(()=>document.fonts.ready);
    await overflow();
    assert.equal(await page.locator('#home-menu a').count(),5);
    assert.equal(await page.locator('#recent-entries li a').count(),3);
    assert(await page.locator('#study-image').evaluate(e=>e.naturalWidth>0));
    assert.equal(await page.locator('#world-canvas, #world-stand, [data-study-mode], [data-walk]').count(),0);
    if(width<=940){
      await tap('.nav-mobile summary');
      assert(await page.locator('.nav-mobile a[href="profile.html"]').isVisible());
      await tap('.nav-mobile summary');
    }
    if(!js){
      await page.click('.entry-links a[href="research.html"]');
      await page.waitForURL('**/research.html');
      console.log('No scripting: navigation OK');
      return;
    }
    const initial=await page.evaluate(()=>performance.getEntriesByType('resource').map(e=>({name:e.name,bytes:e.encodedBodySize})));
    assert(!initial.some(r=>r.name.includes('/outdoors/')||r.name.includes('/atlas/')||r.name.includes('notebook-render')));
    await shot('home');
    await tap('.cat-touch');
    assert(await page.locator('#study-cat').getAttribute('data-gift'));
    await tap('#season-open');
    for(const season of ['spring','summer','autumn','winter','auto']){
      await tap('button[value="'+season+'"]');
      if(season!=='auto')assert.equal(await page.getAttribute('html','data-season'),season);
    }
    for(const phase of ['day','dusk','night']){
      await tap('button[value="'+phase+'"]');
      assert.equal(await page.getAttribute('html','data-light'),phase);
    }
    await shot('night');
    const system=width===320;
    if(!system)await tap('#motion');
    assert.equal(await page.getAttribute('html','data-motion'),'off');
    if(!system)await tap('#motion');
    await page.keyboard.press('Escape');
    await tap('[data-object=lamp]');
    await tap(width===390?'[data-object=blog]':'#book-open');
    await page.waitForSelector('.notebook-entry-list a');
    assert.match(await page.innerText('.notebook-counter'),/1–2/);
    await page.keyboard.press('ArrowRight');
    assert.match(await page.innerText('.notebook-counter'),/3–4/);
    await page.keyboard.press('Escape');
    await page.waitForSelector('.notebook-inspect',{state:'detached'});
    await page.evaluate(()=>document.querySelector('#memories').scrollIntoView());
    await page.waitForSelector('.mm-labels button');
    let locations=0,posts=0;
    const all=width===390||width===1440;
    for(const sheet of await page.locator('.mm-sheets button').all()){
      await sheet.click();
      const labels=page.locator('.mm-labels button');
      for(let i=0;i<(all?await labels.count():1);i++){
        await labels.nth(i).click();
        await page.waitForFunction(()=>document.querySelector('.mm-photo img')?.naturalWidth>0);
        const href=await page.locator('.mm-photo').getAttribute('href');
        assert(PHOTO_CATALOG.some(p=>href==='photos.html#photo-'+p.id));
        if(await page.locator('.mm-post').isVisible())posts++;
        locations++;
      }
    }
    if(all){assert.equal(locations,17);assert.equal(posts,4);}
    await page.evaluate(()=>document.querySelector('#architecture').scrollIntoView());
    await page.waitForSelector('.arch-photo:enabled');
    await tap('#corners [value=spring]');
    await page.waitForTimeout(460);
    await shot('spring');
    await overflow();
    await tap('.arch-details button:first-child');
    assert.equal(await page.locator('.arch-zoomed').count(),1);
    await page.keyboard.press('Escape');
    await tap('.arch-card');
    await page.waitForSelector('.postcard-dialog[open]');
    await overflow();
    await page.keyboard.press('Escape');
    assert.equal(await page.evaluate(()=>window.webglRequests),0);
    console.log('PASS',width,height,locations+' locations',initial.length+' requests',initial.reduce((n,r)=>n+r.bytes,0)+' bytes');
  }finally{await page.close();}
}
try{
  for(const [width,height] of [[1440,960],[390,844],[820,1180],[320,690],[844,390]])await screen(width,height);
  await screen(390,844,false);
  assert.deepEqual(errors,[]);
  assert.deepEqual(models,[]);
  console.log('PASS no model or WebGL requests.');
}finally{await browser.close();}
