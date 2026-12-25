// Use npm run dev first. Test from a fresh browser context for each screen.
import { chromium } from '@playwright/test';
import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import { join } from 'node:path';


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
    if(/\/(architecture|memory-map|keepsake|seasonal-frame)\.(css|js)/.test(r.url()))errors.push(r.url());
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
    assert.equal(await page.locator('#home-menu a').count(),4);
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
      await page.waitForSelector('h1');
      assert.equal(await page.innerText('h1'),'研究・活動');
      await page.waitForTimeout(650); // Don't close the tab mid-transition.
      console.log('No scripting: navigation OK');
      return;
    }
    const initial=await page.evaluate(()=>performance.getEntriesByType('resource').map(e=>({name:e.name,bytes:e.encodedBodySize})));
    assert(!initial.some(r=>r.name.includes('/outdoors/')||r.name.includes('/atlas/')||r.name.includes('notebook-render')));
    if(width===390){
      await page.waitForSelector('.flier.flying');
      await page.waitForFunction(()=>document.querySelector('.flier').getBoundingClientRect().x < innerWidth*.45);
      const bulb=await page.locator('.lantern-body').boundingBox();
      await page.touchscreen.tap(bulb.x+bulb.width/2,bulb.y+bulb.height/2);
      assert.equal(await page.getAttribute('html','data-light'),'dusk');
    }
    await page.waitForSelector('.flier:not(.flying)');
    await page.waitForSelector('.theatre.opened');
    await shot('home');
    if(width===1440){
      // Re-enter the moving scene from opposite sides while the tassel swings.
      for(const [x,light] of [[660,'dusk'],[1080,'night']]){
        await page.mouse.move(x,260);
        await page.waitForTimeout(180);
        const bulb=await page.locator('.lantern-body').boundingBox();
        await page.mouse.click(bulb.x+bulb.width/2,bulb.y+bulb.height/2,{delay:65});
        assert.equal(await page.getAttribute('html','data-light'),light);
      }
    }
    await tap('.cat-touch');
    assert(await page.locator('#study-cat').getAttribute('data-gift'));
    assert.equal(await page.locator('#study-cat').getAttribute('data-play'),width===320?null:'bat');
    if(width!==320){
      await page.waitForSelector('#study-cat[data-ready] .cat-arm',{state:'visible'});
      const playing=await page.locator('#study-cat').evaluate(e=>e.getAnimations({subtree:true}).map(a=>a.animationName));
      for(const action of ['cat-chase','cat-swipe','cat-listen','cat-curve'])assert(playing.includes(action),action);
      // A hidden SVG animation can finish before the first touch. Check actual motion too.
      assert(await page.locator('.cat-arm').evaluate(el=>el.getAnimations()[0]?.playState==='running'));
    }
    if(width===320)assert.equal(await page.locator('.paper-pop').count(),0);
    else await page.waitForSelector('.paper-pop i:nth-child(7)',{state:'attached',timeout:1100});
    await page.waitForSelector('.paper-pop',{state:'detached'});
    if(width!==320)await page.waitForFunction(()=>Math.abs(new DOMMatrix(getComputedStyle(document.querySelector('.cat-arm')).transform).b)>.5,null,{timeout:1250});
    assert(await page.evaluate(()=>document.fonts.check('700 36px "Paper Titles"','木村紀喜')));
    if(width===1440||width===390){
      await tap('.scrap-left');
      assert.equal(await page.getAttribute('.scrap-left','aria-pressed'),'true');
      await tap('.scrap-left');
      assert.equal(await page.getAttribute('.scrap-left','aria-pressed'),'false');
      await tap('[data-object=pen]');
      await page.waitForSelector('.df-contact.df-writing .df-ink',{state:'attached'});
    }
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
    await page.waitForSelector('.paper-pop',{state:'detached'});
    if(!system)await tap('#motion');
    await page.keyboard.press('Escape');
    await tap('[data-object=lamp]');
    await tap(width===390?'[data-object=blog]':'#book-open');
    await page.waitForSelector('.notebook-entry-list a');
    await page.waitForSelector('.notebook-inspect .folio-cuts');
    assert.match(await page.innerText('.notebook-counter'),/1–2/);
    await page.keyboard.press('ArrowRight');
    assert.match(await page.innerText('.notebook-counter'),/3–4/);
    await page.getByRole('button',{name:'前のページ',exact:true}).click();
    assert.match(await page.innerText('.notebook-counter'),/1–2/);
    await page.keyboard.press('ArrowRight');
    assert.match(await page.innerText('.notebook-counter'),/3–4/);
    await page.keyboard.press('Escape');
    await page.waitForSelector('.notebook-inspect',{state:'detached'});
    assert.equal(await page.locator('#memories,#architecture,.arch-card,.mm-sheet').count(),0);
    const expected={profile:'profile',research:'research',bank:'blog',contact:'contact'};
    assert.equal(await page.locator('[data-object=castle]').getAttribute('href'),'research.html#activities');
    assert.equal(await page.locator('#pictures-title,.print-strip,a[href*="photos.html"]').count(),0);
    for(const [key,dest] of Object.entries(expected)){
      assert.equal(await page.locator('[data-object='+key+']').getAttribute('href'),dest+'.html');
    }
    await page.waitForSelector('.flier:not(.flying)');
    await tap('.flier');
    if(system)assert(await page.locator('.flier.turned').count());
    else await page.waitForSelector('.flier.flying');
    await overflow();
    assert.equal(await page.evaluate(()=>window.webglRequests),0);
    console.log('PASS',width,height,initial.length+' requests',initial.reduce((n,r)=>n+r.bytes,0)+' bytes');
  }finally{await page.close();}
}
try{
  for(const [width,height] of [[1440,960],[390,844],[820,1180],[320,690],[844,390]])await screen(width,height);
  await screen(390,844,false);
  assert.deepEqual(errors,[]);
  assert.deepEqual(models,[]);
  console.log('PASS no model or WebGL requests.');
}finally{await browser.close();}
