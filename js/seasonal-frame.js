// A transparent corner illustration, only allocated when a season is requested.
// Draw once per selection; share the same plate with the full-size PNG print.
export function paintSeason(canvas,season){
  if(!season){canvas.width=canvas.height=0;return;}
  canvas.width=1536;canvas.height=1024;
  const ctx=canvas.getContext('2d');
  ctx.scale(1.28,1.28);
  ctx.lineCap=ctx.lineJoin='round';
  const turn=Math.PI*2;
  let seed=113;
  const random=()=>{seed=(seed*16807)%2147483647;return seed/2147483647;};
  function path(d,fill,line,w=1){
    const p=new Path2D(d);
    if(fill){ctx.fillStyle=fill;ctx.fill(p);}
    if(line){ctx.strokeStyle=line;ctx.lineWidth=w;ctx.stroke(p);}
  }
  function dot(x,y,r,c){ctx.fillStyle=c;ctx.beginPath();ctx.arc(x,y,r,0,turn);ctx.fill();}
  function local(x,y,a,s,fn){
    ctx.save();ctx.translate(x,y);ctx.rotate(a);ctx.scale(s,s);fn();ctx.restore();
  }
  function blossom(){
    const petal=ctx.createLinearGradient(0,0,0,-24);
    petal.addColorStop(0,'#dd8390');petal.addColorStop(.58,'#facdce');petal.addColorStop(1,'#fff6ef');
    for(let i=0;i<5;i++){
      path('M0 0 C-5-2-16-14-7-23 Q-4-26 0-21 Q4-26 7-23 C17-13 5-1 0 0',petal,'#cf8d89',.65);
      path('M0-2Q-7-11-6-18M2-4L5-15M0-5L-1-17',null,'#cf808366',.65);
      ctx.rotate(turn/5);
    }
    for(let i=0;i<10;i++){
      const d=5+random()*5;
      path('M0 0L1 -'+d,null,'#a34d4b',.9);
      dot(1,-d,1.6,'#ecb75e');ctx.rotate(turn/10);
    }
  }
  function leaf(){
    const autumn=season==='autumn';
    const hue=autumn?['#c84424','#b5341e','#ec8326','#e85a21']:['#4b8445','#638547','#9aaa4b','#347559'];
    const green=hue[Math.floor(random()*4)];
    const g=ctx.createLinearGradient(0,-37,0,5);
    g.addColorStop(0,autumn?'#ffb447':'#b7d470');g.addColorStop(.55,green);g.addColorStop(1,autumn?'#912617':'#224c37');
    path('M0 2L-21 8L-15 0L-32-12L-15-11L-18-27L-6-18L0-39L6-18L19-28L15-12L33-14L16 0L21 8Z',g,'#51361b70',.9);
    path('M0 10V-34M0 2L-16-24M0 2L17-25M0 2L28-12M0 2L-29-11M0 2L16 6M0 2L-16 6',null,'#ffe9a88a',.95);
  }
  function snow(){
    for(let i=0;i<6;i++){
      path('M0 0V-20M-4-14L0-10 4-14M-4-8L0-5 4-8',null,'#fffef6',1.8);
      ctx.rotate(turn/6);
    }
  }
  function sprig(){
    path('M-12 173Q5 103 34 77L104 37 166 18 266-3 162 12 101 25 35 59 9 85-4 15Z','#503525');
    path('M-7 148Q10 84 54 64T121 29L174 15M4 92L38 61 86 36',null,'#b7835b',2);
    path('M43 65L62 18 111-8M37 78L68 86 113 75 162 97M95 33L133 47 173 45 212 60M22 94L33 143 76 187M64 88L85 118M154 22L222 34 278 15',null,'#624430',3.4);
    if(season==='winter'){
      path('M-8 113Q11 63 32 60L93 29Q106 19 126 18L196 6M33 75L68 83 110 73 150 90M100 33L135 44 173 42 210 57',null,'#e8f3f7',7.2);
    }
    const anchors=[[7,129],[19,168],[47,151],[62,180],[48,82],[73,99],[85,121],[103,72],[140,86],[159,96],[37,40],[13,63],[65,21],[88,38],[142,27],[173,44],[198,59],[231,30],[261,18],[204,9],[102,0]];
    for(const [x,y] of anchors){
      if(season==='winter'){
        dot(x,y,3+random()*5,'#a53828');dot(x-2,y-2,1.5,'#ffceaf');continue;
      }
      const spring=season==='spring';
      for(let j=0;j<(spring?3:2);j++)local(x+random()*25-12,y+random()*29-16,random()*4+.35,random()*.52+.42,spring?blossom:leaf);
    }
    for(let k=0;k<10;k++){
      const x=random()*320,y=random()*(306-x*.6);
      if(season==='spring')local(x,y,random()*turn,.72,()=>path('M0 0Q-14-15-2-19L0-16 3-19Q12-16 0 0','#ffe5dc','#d58886',.5));
      else if(season==='winter')local(x,y,random(),.18+random()*.57,snow);
      else if(k<4)local(x,y,random()*turn,.3+random()*.21,leaf);
    }
  }
  sprig();
  local(1200,800,Math.PI,.70,sprig);
}
