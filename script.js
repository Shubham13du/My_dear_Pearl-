(() => {
  const canvas = document.getElementById("art");
  const ctx = canvas.getContext("2d");
  const replay = document.getElementById("replay");
  const TAU = Math.PI * 2;
  let w = 0, h = 0, dpr = 1, particles = [], start = 0, raf = 0;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const rand = (a,b) => a + Math.random() * (b-a);
  const ease = t => 1 - Math.pow(1-t, 3);

  function addPoint(x,y,color,size=1.5){ particles.push({tx:x,ty:y,color,size,seed:Math.random()*TAU,delay:rand(0,1)}); }
  function line(x1,y1,x2,y2,count,color,size=1.4,spread=2){
    for(let i=0;i<count;i++){const t=Math.random();addPoint(x1+(x2-x1)*t+rand(-spread,spread),y1+(y2-y1)*t+rand(-spread,spread),color,rand(size*.65,size*1.35));}
  }
  // A petal is filled with particles from its base to its softly rounded tip.
  function petal(cx,cy,angle,length,width,color,count=260,offset=0){
    const ox=cx+Math.cos(angle)*offset, oy=cy+Math.sin(angle)*offset;
    for(let i=0;i<count;i++){
      const t=Math.pow(Math.random(),.72);
      const spread=Math.sin(Math.PI*t)*width*rand(-1,1);
      const x=ox+Math.cos(angle)*length*t-Math.sin(angle)*spread;
      const y=oy+Math.sin(angle)*length*t+Math.cos(angle)*spread;
      addPoint(x,y,color,rand(1.0,2.35));
    }
  }
  function center(cx,cy,r,colors,count=180){
    for(let i=0;i<count;i++){const a=Math.random()*TAU,d=Math.sqrt(Math.random())*r;addPoint(cx+Math.cos(a)*d,cy+Math.sin(a)*d,colors[i%colors.length],rand(1.2,2.5));}
  }
  function rose(cx,cy,r,palette){
    // Three overlapping layers create the cupped, many-petalled rose shape.
    for(let layer=0;layer<3;layer++){
      const n=layer===0?5:layer===1?7:9, len=r*(layer===0?.48:layer===1?.72:1), wid=r*(layer===0?.25:layer===1?.23:.19);
      for(let i=0;i<n;i++){
        const a=TAU*i/n+layer*.29;
        petal(cx+Math.cos(a)*r*(layer===0?-.02:layer===1?.08:.13),cy+Math.sin(a)*r*(layer===0?-.02:layer===1?.08:.13),a,len,wid,palette[(i+layer)%palette.length],layer===2?190:145);
      }
    }
    // Tight curled center.
    for(let i=0;i<260;i++){const a=i*.19,rr=r*(.025+i/260*.18);addPoint(cx+Math.cos(a)*rr,cy+Math.sin(a)*rr*.82,palette[i%palette.length],rand(1.1,2.2));}
  }
  function orchid(cx,cy,r,palette){
    // Five broad, rounded orchid petals and a distinctive lower lip.
    const angles=[-Math.PI/2,-.12,Math.PI*.20,Math.PI*.82,Math.PI*1.12];
    const lengths=[.98,.91,.82,.82,.91], widths=[.36,.34,.34,.34,.34];
    angles.forEach((a,i)=>petal(cx,cy,a,r*lengths[i],r*widths[i],palette[i%palette.length],260));
    petal(cx,cy,Math.PI/2,r*.62,r*.34,"#f5a2c7",230);
    petal(cx,cy,Math.PI/2,r*.43,r*.19,"#ffe0a8",130);
    center(cx,cy,r*.13,["#fff0bd","#b65a86","#f9c4d5"],100);
  }
  function lily(cx,cy,r,palette){
    // Six long pointed petals with bright inner veins.
    for(let i=0;i<6;i++){
      const a=-Math.PI/2+i*TAU/6;
      petal(cx,cy,a,r*1.12,r*.235,palette[i%palette.length],300);
      for(let k=0;k<3;k++){
        const side=(k-1)*.12;
        line(cx+Math.cos(a)*r*.22-Math.sin(a)*side*r,cy+Math.sin(a)*r*.22+Math.cos(a)*side*r,
          cx+Math.cos(a)*r*.88-Math.sin(a)*side*r*.25,cy+Math.sin(a)*r*.88+Math.cos(a)*side*r*.25,18,"#ffe9c2",.8,1);
      }
    }
    center(cx,cy,r*.18,["#f7d77e","#fff0b5","#d98b6a"],150);
    for(let i=0;i<5;i++){const a=-1.2+i*.6;line(cx,cy,cx+Math.cos(a)*r*.38,cy+Math.sin(a)*r*.38,12,"#fff0bd",1,1);}
  }
  function buildTargets(){
    particles=[];
    const unit=Math.min(w/440,h/610,1.28);
    const cx=w*.5, baseY=h*.79;
    const bouquetW=Math.min(w*.88,570)*Math.min(1.15,unit*1.18);
    const flowerR=Math.min(72*unit, h*.105);
    // A generous, fan-shaped bouquet with five distinct flower heads.
    const blooms=[
      {x:cx-bouquetW*.31,y:baseY-flowerR*2.45,r:flowerR*.88,type:"rose",p:["#f46f9c","#ff9fba","#d94d7e","#ffc0d0"]},
      {x:cx,y:baseY-flowerR*3.12,r:flowerR*1.08,type:"lily",p:["#fff0d1","#f8d5e5","#f4a8c4","#fff8e9"]},
      {x:cx+bouquetW*.31,y:baseY-flowerR*2.4,r:flowerR*.94,type:"orchid",p:["#c89be9","#e5b9f2","#a97bd1","#f5d0ef","#d7a7eb"]},
      {x:cx-bouquetW*.16,y:baseY-flowerR*1.42,r:flowerR*.76,type:"orchid",p:["#ffb1c8","#f58cae","#ffd1dc","#e779a0","#ffc2d2"]},
      {x:cx+bouquetW*.17,y:baseY-flowerR*1.38,r:flowerR*.79,type:"rose",p:["#e96891","#ff9eb7","#c94875","#ffc0d0"]}
    ];
    // Stems and branching greenery behind the flowers.
    const greens=["#76b88b","#9acb9a","#4f956d","#b1ce91"];
    blooms.forEach((b,i)=>{
      const sx=cx+(i-2)*bouquetW*.075;
      line(b.x,b.y+b.r*.48,sx,baseY+flowerR*1.65,150,greens[i%greens.length],1.7,2.4);
    });
    for(let i=0;i<13;i++){
      const side=i%2?1:-1, t=.18+Math.floor(i/2)*.065;
      const x=cx+side*bouquetW*(.08+t*.38), y=baseY-flowerR*1.35+t*flowerR*2.5;
      const a=side*(i%3===0?.25:.62), len=flowerR*rand(.42,.7);
      for(let j=0;j<100;j++){
        const q=Math.random(), across=rand(-1,1)*Math.sin(Math.PI*q)*len*.22;
        addPoint(x+Math.cos(a)*len*q-Math.sin(a)*across,y-Math.sin(a)*len*q+Math.cos(a)*across,greens[i%greens.length],rand(1,2));
      }
    }
    blooms.forEach(b=>{
      if(b.type==="rose")rose(b.x,b.y,b.r,b.p);
      if(b.type==="orchid")orchid(b.x,b.y,b.r,b.p);
      if(b.type==="lily")lily(b.x,b.y,b.r,b.p);
    });
    // A soft satin-pink ribbon around the gathered stems.
    const knotY=baseY+flowerR*.48;
    for(let i=0;i<300;i++){const a=Math.random()*TAU,r=Math.sqrt(Math.random())*flowerR*.23;addPoint(cx+Math.cos(a)*r,knotY+Math.sin(a)*r*.62,"#f3a5c0",rand(1,2.1));}
    line(cx-flowerR*.12,knotY,cx-bouquetW*.25,baseY+flowerR*1.45,210,"#d982a6",1.8,2.5);
    line(cx+flowerR*.12,knotY,cx+bouquetW*.26,baseY+flowerR*1.38,210,"#e6a0bb",1.8,2.5);
    particles=particles.map(p=>({...p,x:rand(-w*.2,w*1.2),y:rand(-h*.2,h*1.1)}));
    start=performance.now();
  }
  function draw(now){
    ctx.clearRect(0,0,w,h);
    const elapsed=(now-start)/1000, duration=reduced?0:5.2;
    for(const p of particles){
      const local=duration===0?1:Math.max(0,Math.min(1,(elapsed-p.delay*.9)/duration));
      const t=ease(local), swirl=(1-t)*1.65, angle=p.seed+swirl*TAU;
      const radius=(1-t)*Math.min(w,h)*.42;
      const sx=p.tx+Math.cos(angle)*radius, sy=p.ty+Math.sin(angle)*radius;
      p.x+=(sx-p.x)*(.045+t*.13);p.y+=(sy-p.y)*(.045+t*.13);
      const twinkle=.65+.35*Math.sin(now*.002+p.seed*3);
      ctx.globalAlpha=(.3+.7*t)*twinkle;ctx.fillStyle=p.color;ctx.shadowColor=p.color;ctx.shadowBlur=local>.7?9:4;
      ctx.beginPath();ctx.arc(p.x,p.y,p.size*(.8+.3*twinkle),0,TAU);ctx.fill();
    }
    ctx.globalAlpha=1;ctx.shadowBlur=0;
    for(let i=0;i<28;i++){
      const x=(i*97+now*.009*(i%3+1))%(w+30)-15, y=(i*173+Math.sin(now*.0007+i)*22)%h;
      ctx.globalAlpha=.2+.25*Math.sin(now*.001+i);ctx.fillStyle="#ffe3ac";
      ctx.beginPath();ctx.arc(x,y,1.3,0,TAU);ctx.fill();
    }
    ctx.globalAlpha=1;raf=requestAnimationFrame(draw);
  }
  function resize(){
    dpr=Math.min(devicePixelRatio||1,2);w=innerWidth;h=innerHeight;
    canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);
    canvas.style.width=w+"px";canvas.style.height=h+"px";ctx.setTransform(dpr,0,0,dpr,0,0);
    buildTargets();
  }
  function restart(){cancelAnimationFrame(raf);buildTargets();raf=requestAnimationFrame(draw);}
  replay.addEventListener("click",restart);addEventListener("resize",resize);
  resize();restart();
})();