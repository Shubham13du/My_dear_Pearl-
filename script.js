(() => {
  const canvas = document.getElementById("art");
  const ctx = canvas.getContext("2d");
  const replay = document.getElementById("replay");
  const TAU = Math.PI * 2;
  let w = 0, h = 0, dpr = 1, particles = [], targets = [], start = 0, raf = 0;
  let reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;

  const rand = (a,b) => a + Math.random() * (b-a);
  const ease = t => 1 - Math.pow(1-t, 3);
  function resize(){
    dpr = Math.min(devicePixelRatio || 1, 2);
    w = innerWidth; h = innerHeight;
    canvas.width = Math.round(w*dpr); canvas.height = Math.round(h*dpr);
    canvas.style.width = w+"px"; canvas.style.height = h+"px";
    ctx.setTransform(dpr,0,0,dpr,0,0);
    buildTargets();
  }

  // Each flower is sampled as a set of petal-shaped curves, then sprinkled with points.
  function flowerPoints(cx,cy,rx,ry,petals,phase){
    const pts=[];
    for(let i=0;i<petals;i++){
      const a=phase+i*TAU/petals;
      for(let j=0;j<210;j++){
        const t=Math.random()*TAU, r=Math.sqrt(Math.random());
        const px=Math.cos(t)*rx*r, py=Math.sin(t)*ry*r;
        const along=px*Math.cos(a)-py*Math.sin(a);
        const across=px*Math.sin(a)+py*Math.cos(a);
        const petal= Math.pow(Math.max(0,Math.cos(Math.atan2(across,along))),.35);
        const x=cx+Math.cos(a)*Math.max(0,along)*.55+Math.cos(a)*rx*.42*petal*r;
        const y=cy+Math.sin(a)*Math.max(0,along)*.55+Math.sin(a)*ry*.42*petal*r;
        pts.push({x:cx+px*Math.cos(a)-py*Math.sin(a),y:cy+px*Math.sin(a)+py*Math.cos(a)});
      }
    }
    return pts;
  }
  function linePoints(x1,y1,x2,y2,count,spread=2){
    const out=[];for(let i=0;i<count;i++){const t=Math.random();out.push({x:x1+(x2-x1)*t+rand(-spread,spread),y:y1+(y2-y1)*t+rand(-spread,spread)});}return out;
  }
  function buildTargets(){
    const scale=Math.min(w/900,h/700,1.15);
    const cx=w*.5, baseY=h*.78, bouquetW=Math.min(w*.7,430)*scale;
    targets=[];
    const stemColors=["#79b88a","#9cc58b","#5d9c78"];
    // Three graceful stems and small branches.
    for(let i=0;i<3;i++){
      const x=cx+(i-1)*bouquetW*.19;
      targets.push(...linePoints(x,baseY-155*scale,cx+(i-1)*bouquetW*.12,baseY+65*scale,190,1.8).map(p=>({...p,color:stemColors[i],size:rand(.8,1.8)})));
    }
    // Leaves: small tapered clusters on both sides.
    for(let i=0;i<9;i++){
      const side=i%2?1:-1, t=.24+Math.floor(i/2)*.075;
      const sx=cx+side*bouquetW*(.07+t*.45), sy=baseY-135*scale+t*170*scale;
      for(let j=0;j<38;j++){const q=Math.random(), a=side*(.35+q*1.05);targets.push({x:sx+Math.cos(a)*q*24*scale,y:sy-Math.sin(a)*q*13*scale,color:"#83b98b",size:rand(.8,1.6)});}
    }
    // Rose heads arranged in a soft triangular bouquet.
    const blooms=[
      {x:cx-bouquetW*.27,y:baseY-170*scale,r:42*scale,c:"#ff91b5",n:7},
      {x:cx,y:baseY-215*scale,r:49*scale,c:"#f7b0c7",n:8},
      {x:cx+bouquetW*.27,y:baseY-168*scale,r:43*scale,c:"#e77b9f",n:7},
      {x:cx-bouquetW*.13,y:baseY-112*scale,r:34*scale,c:"#f4a0b8",n:6},
      {x:cx+bouquetW*.15,y:baseY-105*scale,r:35*scale,c:"#ffb9c9",n:6}
    ];
    for(const b of blooms){
      for(let i=0;i<1100;i++){
        const a=Math.random()*TAU, petal=Math.pow(Math.abs(Math.sin(b.n*a/2)),.65);
        const r=b.r*(.18+.82*Math.random())*(.55+.45*petal);
        targets.push({x:b.x+Math.cos(a)*r,y:b.y+Math.sin(a)*r*.82,color:b.c,size:rand(.65,1.9)});
      }
      for(let i=0;i<100;i++){const a=Math.random()*TAU,r=Math.sqrt(Math.random())*b.r*.19;targets.push({x:b.x+Math.cos(a)*r,y:b.y+Math.sin(a)*r,color:"#ffd987",size:rand(.8,1.7)});}
    }
    // A tied ribbon and two trailing tails.
    const knotY=baseY-5*scale;
    for(let i=0;i<230;i++){
      const a=Math.random()*TAU, r=Math.sqrt(Math.random())*13*scale;
      targets.push({x:cx+Math.cos(a)*r,y:knotY+Math.sin(a)*r*.7,color:"#e9a5bd",size:rand(.8,1.8)});
    }
    targets.push(...linePoints(cx-7*scale,knotY,cx-bouquetW*.19,baseY+48*scale,180,2).map(p=>({...p,color:"#d98ca9",size:rand(.8,1.8)})));
    targets.push(...linePoints(cx+7*scale,knotY,cx+bouquetW*.2,baseY+42*scale,180,2).map(p=>({...p,color:"#d98ca9",size:rand(.8,1.8)})));
    particles=targets.map((t,i)=>({x:rand(-w*.2,w*1.2),y:rand(-h*.2,h*1.1),tx:t.x,ty:t.y,color:t.color,size:t.size,delay:rand(0,1),seed:Math.random()*TAU}));
    start=performance.now();
  }
  function draw(now){
    ctx.clearRect(0,0,w,h);
    const elapsed=(now-start)/1000;
    const duration=reduced?0:4.8;
    for(let i=0;i<particles.length;i++){
      const p=particles[i], local=Math.max(0,Math.min(1,(elapsed-p.delay*.9)/duration));
      const t=ease(local), swirl=(1-t)*1.8;
      const angle=p.seed+swirl*TAU;
      const radius=(1-t)*Math.min(w,h)*.38;
      const sx=p.tx+Math.cos(angle)*radius, sy=p.ty+Math.sin(angle)*radius;
      p.x+=(sx-p.x)*(.045+t*.12);p.y+=(sy-p.y)*(.045+t*.12);
      const twinkle=.55+.45*Math.sin(now*.002+p.seed*3);
      ctx.globalAlpha=(.25+.75*t)*twinkle;
      ctx.fillStyle=p.color;ctx.shadowColor=p.color;ctx.shadowBlur=local>.7?7:3;
      ctx.beginPath();ctx.arc(p.x,p.y,p.size*(.65+.35*twinkle),0,TAU);ctx.fill();
    }
    ctx.globalAlpha=1;ctx.shadowBlur=0;
    // A few drifting fireflies keep the scene alive after the bouquet forms.
    for(let i=0;i<24;i++){
      const x=(i*97+now*.009*(i%3+1))%(w+30)-15;
      const y=(i*173+Math.sin(now*.0007+i)*22)%h;
      ctx.globalAlpha=.2+.25*Math.sin(now*.001+i);
      ctx.fillStyle="#ffe3ac";ctx.beginPath();ctx.arc(x,y,1.2,0,TAU);ctx.fill();
    }
    ctx.globalAlpha=1;
    raf=requestAnimationFrame(draw);
  }
  function restart(){cancelAnimationFrame(raf);buildTargets();raf=requestAnimationFrame(draw);}
  replay.addEventListener("click",restart);
  addEventListener("resize",resize);
  resize();restart();
})();