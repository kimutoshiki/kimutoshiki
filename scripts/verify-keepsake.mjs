// Run against the local preview with CHROMIUM_PATH set if needed.
import { chromium } from '@playwright/test';
import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import { join } from 'node:path';
import { loadImage, createCanvas } from '@napi-rs/canvas';

const base=process.env.PREVIEW_URL || 'http://127.0.0.1:4173';
const output=join(process.env.REVIEW_OUTPUT || 'work','postcards');
await mkdir(output,{recursive:true});
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH,
  args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const errors=[];
async function setup(width,height){
  const p=await browser.newPage({viewport:{width,height},hasTouch:true,locale:'ja-JP',reducedMotion:'reduce'});
  p.setDefaultTimeout(120000);
  p.on('pageerror',err=>errors.push(err.message));
  p.on('response',r=>{ if(r.status()>=400)errors.push(r.status()+' '+r.url()); });
  return p;
}
async function shot(p,name){await p.screenshot({path:join(output,name+'.png')});}
async function exportCard(p,key){
  const [download]=await Promise.all([p.waitForEvent('download'),p.click('.postcard-save')]);
  const path=join(output,key+'.png');
  await download.saveAs(path);
  const image=await loadImage(path);
  const ctx=createCanvas(100,100).getContext('2d');
  ctx.drawImage(image,0,0,100,100);
  const pixels=ctx.getImageData(10,10,80,50).data;
  const colors=new Set();
  for(let i=0;i<pixels.length;i+=4)colors.add((pixels[i]<<16)+(pixels[i+1]<<8)+pixels[i+2]);
  assert(colors.size>250,'The captured scene is not blank: '+colors.size);
  console.log(key,download.suggestedFilename(),image.width,image.height,colors.size);
}
try{
  const p=await setup(390,844);
  await p.goto(base,{waitUntil:'networkidle'});
  for(const width of [320,344,360,375,390,430,640,820,1440]){
    await p.setViewportSize({width,height:width===320?740:width===820?1180:900});
    await p.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
    const overlap=await p.evaluate(()=>{
      const controls=['.studio-heading','#study-light','.world-header'].map(s=>document.querySelector(s).getBoundingClientRect());
      return [...document.querySelectorAll('[data-illustration-link] .pin-dot')].filter(pin=>{
        const b=pin.getBoundingClientRect();
        return controls.some(a=>b.left<a.right&&b.right>a.left&&b.top<a.bottom&&b.bottom>a.top);
      }).map(e=>e.textContent);
    });
    if(width===320||width===390||overlap.length)await shot(p,'desk-'+width);
    console.log('pin overlap',width,overlap);
    assert.deepEqual(overlap,[]);
  }
  for(const phase of ['dusk','night','day']){
    await p.click('#study-light');
    assert.equal(await p.getAttribute('#main','data-light'),phase);
    if(phase==='night')await shot(p,'desk-night');
  }
  await p.setViewportSize({width:390,height:844});
  await p.tap('#world-stand');
  await p.waitForSelector('.tour-view img:visible');
  for(const [width,height] of [[320,650],[360,740],[480,320],[568,320],[640,900],[720,910],[760,940],[820,1180],[844,390],[1088,720],[1440,900],[390,844]]){
    await p.setViewportSize({width,height});
    await p.evaluate(()=>document.fonts.ready);
    const layout=await p.evaluate(()=>{
      const d=document.querySelector('.study-tour');
      const clipped=[...d.querySelectorAll('button,a')].filter(e=>{
        const r=e.getBoundingClientRect();
        return r.width && (r.left<0||r.right>innerWidth+1);
      }).map(e=>e.className);
      return {clipped,overflow:d.scrollWidth-d.clientWidth};
    });
    console.log('tour',width,layout);
    if([320,480,1440].includes(width))await shot(p,'tour-'+width);
    if(layout.clipped.length||layout.overflow>1)await shot(p,'tour-'+width);
    assert.deepEqual(layout.clipped,[]);
    assert(layout.overflow<=1);
  }
  for(let i=0;i<4;i++){
    await p.tap('.tour-card');
    await p.waitForSelector('.postcard-dialog[open]');
    if(i===3){
      await p.check('.postcard-all input');
      await p.fill('.postcard-message input','早稲田と唐津を巡って');
      await shot(p,'all-stamps');
      await exportCard(p,'all-four');
    }
    await p.tap('.postcard-close');
    await p.waitForSelector('.postcard-dialog',{state:'detached'});
    if(i<3)await p.locator('.stamp-strip button').nth(i+1).tap();
  }
  await p.reload({waitUntil:'networkidle'});await p.tap('#world-stand');
  await p.waitForSelector('.stamp-strip button');
  assert.equal(await p.locator('.stamp-strip [data-visited=true]').count(),4);
  await p.waitForSelector('.tour-view img:visible');
  await shot(p,'tour-mobile');
  assert(!await p.evaluate(()=>performance.getEntriesByType('resource').some(e=>e.name.includes('.glb'))));
  await p.close();
  for(const cpu of [true,false]){
    const q=await setup(cpu?390:840,cpu?844:585);
    if(cpu)await q.addInitScript(()=>{
      const get=HTMLCanvasElement.prototype.getContext;
      HTMLCanvasElement.prototype.getContext=function(k,...args){return k==='webgl2'?null:get.call(this,k,...args);};
    });
    await q.goto(base,{waitUntil:'networkidle'});
    await q.click('#world-stand');await q.locator('.stamp-strip button').nth(cpu?1:2).click();await q.click('.tour-explore');
    await q.waitForSelector('#walk-camera:visible');await q.waitForSelector('.tour-arrival',{state:'detached'});
    await q.waitForFunction(()=>document.querySelector('.camera-count').textContent==='1/4');
    await shot(q,cpu?'walking-phone':'walking-wide');
    await q.click('#walk-camera');await q.waitForSelector('.postcard-dialog[open]');
    await shot(q,cpu?'cpu-preview':'webgl-preview');await exportCard(q,cpu?'cpu-3d':'webgl-3d');
    await q.keyboard.press('Escape');
    await q.waitForSelector('.postcard-dialog',{state:'detached'});
    await q.close();
  }
  assert.deepEqual(errors,[]);
  console.log('PASS');
}finally{await browser.close();}
