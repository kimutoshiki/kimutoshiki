import assert from 'node:assert/strict';
import {readFile,access} from 'node:fs/promises';
const base=new URL('../',import.meta.url);
const text=file=>readFile(new URL(file,base),'utf8');
const html=await text('index.html');
const blog=await text('blog.html');
const links=['profile','research','blog','contact'].map(k=>k+'.html');
const nav=html.match(/<nav\b[^>]*id="home-menu"[^>]*>([\s\S]+?)<\/nav>/)[1];
assert.deepEqual([...nav.matchAll(/href="([^"]+)"/g)].map(m=>m[1]),links);
assert.doesNotMatch(html,/思い出の地図|早稲田と唐津の風景|#architecture|#memories/);
assert.match(html,/<h1 id="name">木村 紀喜<\/h1>/);
assert.match(html,/class="nameplate"[^>]*>木村 紀喜</);
const seen=new Set();
async function checkFile(path){
  if(seen.has(path))return;
  seen.add(path);
  assert.doesNotMatch(path,/world[-.]|study-tour|three\.|software-world|\.glb|\.gltf|\.wasm/i);
  const url=new URL(path,base);
  await access(url);
  if(!path.endsWith('.js'))return;
  const js=await text(path);
  for(const [,module] of js.matchAll(/(?:\bfrom\s*|\bimport\s*\(\s*)['"](\.{1,2}\/[^'"]+)/g)){
    const name=new URL(module.split('?')[0],url).href.slice(base.href.length);
    await checkFile(name);
  }
}
for(const file of ['index.html',...links]){
  const page=await text(file);
  assert.doesNotMatch(page,/href="(?:\.\/)?photos\.html|写真帖|写真一覧/);
  assert.match(page,/js\/paper-press\.js/);
  for(const [,set] of page.matchAll(/\bsrcset="([^"]+)"/g)){
    for(const candidate of set.split(','))await checkFile(candidate.trim().split(/[?\s]/)[0]);
  }
  assert.doesNotMatch(page,/world-canvas|data-walk=|3Dの書斎|席を立つ|席に戻る|world-stand|world-nav|study-mode-3d/i);
  for(const [,resource] of page.matchAll(/\b(?:href|src)="([^"?#]+)[^"]*"/g)){
    if(resource.startsWith('/')||resource.includes(':'))continue;
    await checkFile(resource);
  }
  for(const [,module] of page.matchAll(/from ['"](\.\/[^'"]+\.js)/g))await checkFile(module);
}
await checkFile('fonts/zen-maru-title.woff2');
await checkFile('fonts/OFL-ZenMaruGothic.txt');
const current=html.split('id="recent-entries"')[1].split('</ul>')[0];
const ready=blog.split('<article class="blog-item"').slice(1).filter(section=>{
  const content=section.split('class="blog-content-inner">')[1].split('</div>')[0].replace(/<[^>]*>/g,'').trim();
  return content&&!/^(本文は)?準備中[。.!！…\s]*$/.test(content);
});
for(const post of ready.slice(0,3)){
  const title=post.match(/class="blog-title">([^<]*)</)[1];
  const id=post.match(/id="([^"]+)"/)[1];
  assert(current.includes('blog.html#'+id)&&current.includes(title),'Refresh the static entry for '+id);
}
await assert.rejects(access(new URL('photos.html',base)),{code:'ENOENT'});
assert.doesNotMatch(await text('sitemap.xml'),/photos\.html/);
for(const file of ['binding','chapters','collections','correspondence','diorama','notebook','study-cat','star-library','star-study','grimoire','astral-notebook','astral-chapters','fold-reader','fold-desk','paper-tabs','blog-book','research-fold','profile-fold','contact-fold','classroom','hand-lettering','desk-craft']){
  const path='css/'+file+'.css';
  await checkFile(path);
  for(const [,asset] of (await text(path)).matchAll(/url\(["']?\.\.\/([^"')?#]+)/g))await checkFile(asset);
}
console.log('Native links, dependencies and static excerpts OK.',seen.size,'paths.',ready.length,'published entries.');
