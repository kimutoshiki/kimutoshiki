import assert from 'node:assert/strict';
import {readFile,access} from 'node:fs/promises';
import {latestArticles} from '../js/notebook-articles.js';
import {articleIds} from '../js/blog-ids.js';
import {blogLayout} from '../js/blog-layout.js';
const base=new URL('../',import.meta.url);
const text=file=>readFile(new URL(file,base),'utf8');
const html=await text('index.html');
const blog=await text('blog.html');
const exported=blog.includes('src="js/main.js"');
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
  const page=file==='blog.html' && exported ? blogLayout : await text(file);
  assert.doesNotMatch(page,/href="(?:\.\/)?photos\.html|写真帖|写真一覧/);
  assert.match(page,/js\/palette\.js/);
  assert.doesNotMatch(page,/js\/blog-book|css\/blog-book|詳しく読む|ハートを描く/);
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
// Compare the complete no-script list, in order, with the public blog.
const posts=Array.from(blog.matchAll(/<article\b[^>]*class="blog-item"[^>]*>[\s\S]*?<\/article>/g),([article])=>({
  id:article.match(/^<article\b[^>]*\bid="([^"]+)"/)?.[1],
  date:article.match(/class="blog-date">([^<]*)</)[1].trim(),
  category:article.match(/class="cat-badge[^"]*">([^<]*)</)[1].trim(),
  title:article.match(/class="blog-title">([^<]*)</)[1].trim(),
  body:article.match(/class="blog-content-inner">([\s\S]*?)<\/div>/)[1].replace(/<[^>]*>/g,'').trim()
}));
const fallback=Array.from(current.matchAll(/<li\b[^>]*>([\s\S]*?)<\/li>/g),([,row])=>({
  href:row.match(/href="([^"]+)"/)[1],
  dateTime:row.match(/datetime="([^"]+)"/)[1],
  date:row.match(/<time[^>]*>([^<]*)</)[1].trim(),
  category:row.match(/<\/time>\s*<span[^>]*>([^<]*)</)[1].trim(),
  title:row.match(/<strong[^>]*>([^<]*)</)[1].trim(),
  state:row.match(/class="entry-state">([^<]*)</)?.[1].trim()||''
}));
if (exported) {
  // The remote editor cannot write new fallback cards into index.html.
  const ids=articleIds(posts);
  assert.equal(new Set(ids).size,posts.length);
  assert.match(blog,/href="css\/blog\.css"/);
  for(const file of ['js/main.js','css/common.css','css/blog.css']) await checkFile(file);
} else {
  assert.equal(fallback.length,Math.min(3,posts.length));
  assert.deepEqual(fallback,latestArticles(posts),'Refresh #recent-entries from blog.html');
  assert.equal(blog.replace(/<article class="blog-item"[\s\S]*<\/article>/,'<!-- editor-articles -->').trim(),blogLayout.trim());
}

// Titles and bodies do not determine recency. Invalid dates cannot displace
// real entries, and equal days preserve the order chosen by the author.
const sample=latestArticles([
  {id:'first',date:'2024.02.29',title:'A',body:''},
  {id:'older',date:'2024.02.28',title:'B',body:'B'},
  {id:'invalid',date:'2025.02.29',title:'C',body:'C'},
  {id:'',date:'2026.01.01',title:'D',body:'D'},
  {id:'newest',date:'2024.10.1',title:'',body:''},
  {id:'second',date:'2024.02.29',title:'E',body:'準備中'}
]);
assert.deepEqual(sample.map(({href,dateTime,title,state})=>[href,dateTime,title,state]),[
  ['blog.html#newest','2024-10-01','',''],
  ['blog.html#first','2024-02-29','A','見出しのみ'],
  ['blog.html#second','2024-02-29','E','準備中']
]);
await assert.rejects(access(new URL('photos.html',base)),{code:'ENOENT'});
assert.doesNotMatch(await text('sitemap.xml'),/photos\.html/);
for(const file of ['binding','chapters','collections','correspondence','diorama','notebook','study-cat','star-library','star-study','grimoire','astral-notebook','astral-chapters','fold-reader','fold-desk','paper-tabs','blog-book','research-fold','profile-fold','contact-fold','classroom','hand-lettering','desk-craft','paper-details']){
  const path='css/'+file+'.css';
  await checkFile(path);
  for(const [,asset] of (await text(path)).matchAll(/url\(["']?\.\.\/([^"')?#]+)/g))await checkFile(asset);
}
console.log('Native links, dependencies and dated entries OK.',seen.size,'paths.',posts.length,'blog entries.');
