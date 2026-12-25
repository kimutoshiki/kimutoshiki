// The four marks are original, single-colour line drawings in a 100-unit square.
// Only the four visit flags persist. Pictures and captions never leave the browser.
const sites = [
  ['okuma-auditorium','大隈講堂','WASEDA','M22 64V29L25 24L28 29H36L39 24L42 29V64M22 33H42M22 48H42M42 43L59 37L76 43V64M42 46H76M48 64V55a3 3 0 0 1 6 0v9m3 0V55a3 3 0 0 1 6 0v9m3 0V55a3 3 0 0 1 6 0v9M32 37V41L35 42M37 41a5 5 0 1 1-10 0a5 5 0 1 1 10 0M30 54V60M35 54V60'],
  ['okuma-statue','大隈重信像','WASEDA','M40 21L50 18L61 21L51 24ZM59 22V28M45 24Q44 32 50 33Q56 32 55 24M46 32L40 35L34 46L40 48L43 40L40 54H60L58 40L62 47L65 45L60 35L54 32M50 34V53M46 36L45 52M54 36L55 51M38 48L36 57M46 54V58M54 54L56 58M39 63V58H61V63M34 64H66M23 55L25 42L30 36M25 43L19 39M75 55L73 40L68 36M74 45L81 39'],
  ['karatsu-castle','唐津城','KARATSU','M24 63L28 54H72L76 63M44 63V58H55V63M28 54V48M72 54V48M21 46Q29 49 38 44L50 36L62 44Q71 49 79 46L73 49H27ZM34 44V39M66 44V39M28 37Q39 38 44 33M56 33Q61 38 72 37L67 40H57M43 40H33L28 37M41 34V28H59V34ZM39 31H61M36 27Q43 27 50 20Q57 27 64 27L60 29H40ZM36 51H40M48 51H52M60 51H64M47 44L50 42L53 44'],
  ['karatsu-bank','旧唐津銀行','KARATSU','M20 64V40H80V64M19 40L24 32H42L50 26L58 32H76L81 40M23 32Q23 25 28 24Q33 25 33 32M28 24V20M67 32Q67 25 72 24Q77 25 77 32M72 24V20M20 51H80M24 64V57a3 3 0 0 1 6 0v7M35 64V57a3 3 0 0 1 6 0v7M45 64V56a5 5 0 0 1 10 0v8M59 64V57a3 3 0 0 1 6 0v7M70 64V57a3 3 0 0 1 6 0v7M26 48V44M37 48V44M50 47V43M63 48V44M74 48V44M45 36H55']
];
const storageKey='kimutoshiki.walk.stamps.1';
const marks=new Set();
let persistent=false;
try {
  const saved=JSON.parse(localStorage.getItem(storageKey)||'[]');
  if(Array.isArray(saved))for(const [key] of sites)if(saved.includes(key))marks.add(key);
  persistent=true;
} catch {}
function save(){
  try { localStorage.setItem(storageKey,JSON.stringify([...marks])); persistent=true; }
  catch { persistent=false; }
  window.dispatchEvent(new Event('travel-stamps'));
}
export function visit(key){
  if(!marks.has(key)&&sites.some(item=>item[0]===key)) { marks.add(key); save(); }
}
export const stampCount=()=>marks.size;
const serif='"Yu Mincho","Hiragino Mincho ProN","Study Mincho",serif';
function seal(ctx,site,x,y,size,ink,tilt=0){
  ctx.save();
  ctx.translate(x,y);ctx.rotate(tilt);ctx.scale(size/100,size/100);ctx.translate(-50,-50);
  ctx.strokeStyle=ctx.fillStyle=ink;ctx.lineJoin='round';ctx.lineCap='round';
  for(const [radius,width] of [[48,2.1],[44,.8]]){
    ctx.lineWidth=width;ctx.beginPath();ctx.arc(50,50,radius,0,2*Math.PI);ctx.stroke();
  }
  ctx.textAlign='center';
  ctx.font='bold 6px Georgia,serif';ctx.fillText(site[2].split('').join(' '),50,16,45);
  ctx.lineWidth=1.55;ctx.stroke(new Path2D(site[3]+' M22 65H78'));
  ctx.font='bold 11px '+serif;ctx.fillText(site[1],50,79,56);
  ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(40,84);ctx.lineTo(60,84);ctx.stroke();
  ctx.restore();
}
const ink=i=>i<2?'#8e3544':'#21615d';
export function stampStrip(current,choose){
  const row=document.createElement('div');row.className='stamp-strip';
  sites.forEach((site,i)=>{
    const button=document.createElement('button'), icon=document.createElement('canvas');
    icon.width=icon.height=200;icon.setAttribute('aria-hidden','true');
    const collected=marks.has(site[0]);
    seal(icon.getContext('2d'),site,100,100,194,collected?ink(i):'#8b8176',collected?(i%2?.08:-.08):0);
    button.type='button';button.append(icon);button.dataset.visited=String(collected);
    button.setAttribute('aria-pressed',String(current===site[0]));
    button.setAttribute('aria-label',site[1]+(collected?'（記念印あり）':'（未取得）'));
    button.title=site[1];button.addEventListener('click',()=>choose(i));row.append(button);
  });
  return row;
}

function stampDate(date){
  return new Intl.DateTimeFormat('en-GB',{year:'numeric',month:'2-digit',day:'2-digit',timeZone:'Asia/Tokyo'})
    .format(date).split('/').reverse().join('.');
}
export function openPostcard(source,key,region){
  const site=sites.find(s=>s[0]===key);
  const place=site?.[1]||(region==='karatsu'?'唐津':'早稲田');
  const area=site?.[2]||(region==='karatsu'?'KARATSU':'WASEDA');
  const date=stampDate(new Date());
  const shot=document.createElement('canvas');
  const w=source.naturalWidth||source.width,h=source.naturalHeight||source.height;
  if(!w||!h)throw Error('Empty scene');
  const scale=Math.min(2048/Math.max(w,h),Math.max(1,1280/Math.max(w,h)));
  shot.width=Math.round(w*scale);shot.height=Math.round(h*scale);
  const photo=shot.getContext('2d',{alpha:false});
  photo.imageSmoothingQuality='high';photo.drawImage(source,0,0,shot.width,shot.height);
  visit(key);
  const dialog=document.createElement('dialog');
  dialog.className='postcard-dialog';dialog.setAttribute('aria-labelledby','postcard-title');
  dialog.innerHTML=`<div class="postcard-head"><h2 id="postcard-title">散策の絵葉書</h2><button type="button" class="postcard-close" autofocus aria-label="絵葉書を閉じる">×</button></div>
    <div class="postcard-body"><div class="postcard-mat"><canvas class="postcard-print" role="img"></canvas></div>
    <div class="postcard-options"><div class="postcard-place"></div><p class="stamp-note" role="status"></p><div class="postcard-stamps"></div>
    <label class="postcard-message">ひとこと<input type="text" maxlength="26" autocomplete="off" placeholder="自由に書き込めます"></label>
    <label class="postcard-all" hidden><input type="checkbox"> 4つの記念印を並べる</label>
    <button type="button" class="postcard-save">絵葉書を保存 <span>PNG ↓</span></button>
    <p class="postcard-note"></p></div></div>`;
  const find=selector=>dialog.querySelector(selector);
  const paper=find('.postcard-print'),ctx=paper.getContext('2d',{alpha:false});
  const message=find('.postcard-message input'),all=find('.postcard-all input');
  find('.postcard-place').textContent=place+'　'+date;
  find('.stamp-note').textContent=marks.size===4?'全4か所の記念印が揃いました。':'記念印　'+marks.size+' / 4';
  find('.postcard-note').textContent=(persistent?'記念印はこのブラウザに保存されます。':'記念印はこのページを開いている間だけ有効です。')+'画像とメッセージは外部に送信しません。';
  sites.forEach((s,i)=>{
    const mark=document.createElement('canvas');mark.width=mark.height=180;
    mark.setAttribute('aria-label',s[1]+(marks.has(s[0])?' 取得済み':' 未取得'));mark.setAttribute('role','img');
    seal(mark.getContext('2d'),s,90,90,176,marks.has(s[0])?ink(i):'#bfb5a6',i%2?.06:-.06);
    find('.postcard-stamps').append(mark);
  });
  find('.postcard-all').hidden=marks.size!==4;
  paper.setAttribute('aria-label',place+'の風景と記念印');
  const unit=Math.max(shot.width*.001,shot.height*.00068),edge=Math.round(28*unit);
  const strip=Math.round(145*unit);
  paper.width=shot.width+2*edge;
  function draw(){
    paper.height=shot.height+edge+strip+(all.checked?strip:0);
    ctx.fillStyle='#fff9eb';ctx.fillRect(0,0,paper.width,paper.height);
    ctx.drawImage(shot,edge,edge);
    const y=edge+shot.height;
    ctx.save();ctx.translate(edge,y);ctx.scale(unit,unit);
    const width=shot.width/unit;
    ctx.fillStyle='#785034';ctx.font='600 17px Georgia,serif';
    ctx.fillText(area.split('').join(' ')+'   /   '+date,0,36,width-146);
    ctx.fillStyle='#34241d';ctx.font='bold 40px '+serif;
    ctx.fillText(place,0,86,width-145);
    ctx.fillStyle='#6e5043';ctx.font=message.value?'23px '+serif:'italic 22px Georgia,serif';
    ctx.fillText(message.value.trim()||'Waseda  &  Karatsu     ·     kimutoshiki.com',0,123,width-145);
    if(site)seal(ctx,site,width-65,73,122,ink(sites.indexOf(site)),-.13);
    if(all.checked){
      ctx.strokeStyle='#beaa8c';ctx.setLineDash([4,5]);ctx.beginPath();ctx.moveTo(0,144);ctx.lineTo(width,144);ctx.stroke();ctx.setLineDash([]);
      sites.forEach((s,i)=>seal(ctx,s,width*(i+.5)/4,215,Math.min(117,width/4-6),ink(i),i%2?.07:-.07));
    }
    ctx.restore();
  }
  message.addEventListener('input',draw);all.addEventListener('change',draw);
  find('.postcard-close').onclick=()=>dialog.close();
  find('.postcard-save').onclick=()=>{
    const button=find('.postcard-save');button.disabled=true;
    paper.toBlob(blob=>{
      button.disabled=false;
      if(!blob){find('.stamp-note').textContent='保存できませんでした。もう一度お試しください。';return;}
      const a=document.createElement('a');
      a.download=(site?.[0]||area.toLowerCase())+'-'+date+'.png';a.href=URL.createObjectURL(blob);
      a.click();setTimeout(()=>URL.revokeObjectURL(a.href),60000);
    },'image/png');
  };
  dialog.addEventListener('close',()=>{
    dialog.remove();shot.width=paper.width=0;
  },{once:true});
  dialog.addEventListener('click',e=>{if(e.target===dialog){
    const r=dialog.getBoundingClientRect();
    if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close();
  }});
  draw();document.body.append(dialog);dialog.showModal();
}
