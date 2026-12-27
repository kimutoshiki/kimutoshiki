// Read the public index once. A date and a direct link are independent of
// whether a post has enough text to print in the notebook.
const articleCache=Symbol.for("kimutoshiki.blog.index");
const pending=/^(本文は)?準備中[。.!！…\s]*$/;
function readBlog(){
  if(!document[articleCache])document[articleCache]=fetch('blog.html',{credentials:'same-origin',cache:'no-cache'}).then(async response=>{
    if(!response.ok)throw new Error('Blog request failed');
    const doc=new DOMParser().parseFromString(await response.text(),'text/html');
    let items=doc.querySelectorAll('.blog-posts > .blog-item');
    if(doc.querySelector('.blog-posts > .blog-item:not([id])')){
      const {identifyArticles}=await import('./blog-ids.js?v=editor1');
      items=identifyArticles(doc);
    }
    return Array.from(items,item=>{
      const text=selector=>item.querySelector(selector)?.textContent.trim()||'';
      return {id:item.id,title:text('.blog-title'),date:text('.blog-date'),
        category:text('.cat-badge'),body:text('.blog-content-inner')};
    });
  }).catch(error=>{delete document[articleCache];throw error;});
  return document[articleCache];
}

export function latestArticles(posts){
  const entries=[];
  for(const {id,title,date,category,body} of posts){
    const parts=/^(\d{4})[.\/-](\d{1,2})[.\/-](\d{1,2})$/.exec(date);
    if(!id?.trim()||!parts||parts[1]==='0000')continue;
    const dateTime=[parts[1],parts[2].padStart(2,'0'),parts[3].padStart(2,'0')].join('-');
    const day=new Date(dateTime+'T00:00:00Z');
    if(!Number.isFinite(day.getTime())||day.toISOString().slice(0,10)!==dateTime)continue;
    const state=pending.test(body)?'準備中':!body&&title?'見出しのみ':'';
    entries.push({title,date,dateTime,category,state,href:'blog.html#'+encodeURIComponent(id)});
  }
  // Equal dates keep their source order. An article ID is not a date.
  return entries.sort((a,b)=>b.dateTime.localeCompare(a.dateTime)).slice(0,3);
}

export async function readLatestArticles(){
  return latestArticles(await readBlog());
}

export async function readNotebookArticles(){
  const articles=[];
  for(const {id,title,date,category,body} of await readBlog()){
    if(!title||!body||pending.test(body))continue;
    const chars=Array.from(body.replace(/\s+/g,' '));
    articles.push({title,date,category,excerpt:chars.slice(0,118).join('')+(chars.length>118?'…':''),
      href:'blog.html#'+encodeURIComponent(id)});
  }
  if(!articles.length)throw new Error('No published articles');
  return articles;
}

export function printNotebookEntries(atlas,posts,index,font){
  const ctx=atlas.getContext('2d');
  function lines(value,x,y,width,size,leading,limit,weight=500){
    ctx.font=weight+' '+size+'px '+font;
    let line='',row=0;const chars=Array.from(value);
    for(let i=0;i<chars.length;i++){
      if(line&&ctx.measureText(line+chars[i]).width>width){
        ctx.fillText(line+(row===limit-1?'…':''),x,y+row*leading);row++;line='';
        if(row===limit)return;
      }
      line+=chars[i];
    }
    if(line)ctx.fillText(line,x,y+row*leading);
  }
  for(const [panel,n] of [[1,index],[2,index],[3,index+1]]){
    const post=posts[n];ctx.save();ctx.translate((panel%2)*512,Math.floor(panel/2)*512);
    ctx.fillStyle='#f1e6c9';ctx.fillRect(0,0,512,512);ctx.textAlign='left';
    ctx.fillStyle='#843f43';ctx.font='600 23px Georgia,serif';ctx.fillText('T. KIMURA  /  JOURNAL',40,49);
    ctx.strokeStyle='#b89770';ctx.beginPath();ctx.moveTo(40,67);ctx.lineTo(472,67);ctx.stroke();
    if(post){
      ctx.fillStyle='#584b3e';lines(post.date+'　'+post.category,40,109,430,23,27,1);
      ctx.fillStyle='#2e342c';lines(post.title,40,169,432,35,47,3,650);
      ctx.fillStyle='#534a3e';lines(post.excerpt,40,321,430,24,34,4);
      ctx.font='18px Georgia,serif';ctx.fillText(String(n+1),456,485);
    }
    ctx.restore();
  }
}
