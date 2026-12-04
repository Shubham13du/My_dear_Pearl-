(() => {
  const canvas = document.getElementById("art"), ctx = canvas.getContext("2d", {alpha:true});
  const replay = document.getElementById("replay"), musicToggle = document.getElementById("musicToggle"), TAU = Math.PI * 2;
  let w=0,h=0,dpr=1,particles=[],raf=0,start=0,last=0,audio=null,musicOn=false;
  const reduced=matchMedia("(prefers-reduced-motion: reduce)").matches;
  const rand=(a,b)=>a+Math.random()*(b-a), ease=t=>1-Math.pow(1-t,3);
  function add(x,y,color,size=1.5){particles.push({x:rand(-w*.12,w*1.12),y:rand(-h*.12,h*1.12),tx:x,ty:y,color,size,phase:Math.random()*TAU,delay:rand(0,.65)});}
  function line(x1,y1,x2,y2,n,color,size=1.5,spread=2){for(let i=0;i<n;i++){const t=Math.random();add(x1+(x2-x1)*t+rand(-spread,spread),y1+(y2-y1)*t+rand(-spread,spread),color,rand(size*.7,size*1.3));}}
  function petal(cx,cy,a,len,width,color,n=110){
    const ca=Math.cos(a),sa=Math.sin(a);
    for(let i=0;i<n;i++){const t=Math.pow(Math.random(),.78),side=Math.sin(Math.PI*t)*width*rand(-1,1);add(cx+ca*len*t-sa*side,cy+sa*len*t+ca*side,color,rand(1.05,2.15));}
    line(cx+ca*len*.12,cy+sa*len*.12,cx+ca*len*.91,cy+sa*len*.91,Math.max(7,Math.round(n*.075)),"#fff4e0",.55,Math.max(.5,width*.018));
    for(let i=0;i<Math.max(5,Math.round(n*.045));i++){const t=rand(.25,.92),side=(Math.random()<.5?-1:1)*Math.sin(Math.PI*t)*width*.88;add(cx+ca*len*t-sa*side,cy+sa*len*t+ca*side,"#fff0df",rand(.7,1.15));}
  }
  function dotCenter(cx,cy,r,colors,n=85){for(let i=0;i<n;i++){const a=Math.random()*TAU,d=Math.sqrt(Math.random())*r;add(cx+Math.cos(a)*d,cy+Math.sin(a)*d,colors[i%colors.length],rand(1.2,2));}}
  function rose(cx,cy,r,p){
    for(let layer=0;layer<3;layer++){const n=[5,7,9][layer],len=r*[.5,.76,1][layer],width=r*[.3,.25,.19][layer];
      for(let i=0;i<n;i++){const a=TAU*i/n+layer*.27;petal(cx,cy,a,len,width,p[(i+layer)%p.length],layer===2?105:85);}}
    for(let i=0;i<105;i++){const a=i*.22,rr=r*(.025+i/105*.2);add(cx+Math.cos(a)*rr,cy+Math.sin(a)*rr*.8,p[i%p.length],1.5);}
  }
  function orchid(cx,cy,r,p){
    const a=[-Math.PI/2,-.12,Math.PI*.2,Math.PI*.8,Math.PI*1.12],l=[1,.94,.82,.82,.94];
    a.forEach((v,i)=>petal(cx,cy,v,r*l[i],r*.34,p[i%p.length],135));
    petal(cx,cy,Math.PI/2,r*.62,r*.36,"#f6a4ca",130);
    petal(cx,cy,Math.PI/2,r*.42,r*.19,"#ffe5ae",75);
    dotCenter(cx,cy,r*.13,["#fff0bd","#b65a86","#f9c4d5"],65);
  }
  function lily(cx,cy,r,p){
    for(let i=0;i<6;i++){const a=-Math.PI/2+i*TAU/6;petal(cx,cy,a,r*1.12,r*.23,p[i%p.length],155);
      line(cx+Math.cos(a)*r*.2,cy+Math.sin(a)*r*.2,cx+Math.cos(a)*r*.88,cy+Math.sin(a)*r*.88,9,"#fff0c9",.8,1);}
    dotCenter(cx,cy,r*.18,["#f7d77e","#fff0b5","#d98b6a"],85);
  }
  function build(){
    particles=[];
    const s=Math.min(w/440,h/610,1.25),cx=w/2,base=h*.78;
    const width=Math.min(w*.9,590)*Math.min(1.12,s*1.12),r=Math.min(70*s,h*.105);
    const blooms=[
      {x:cx-width*.31,y:base-r*2.35,r:r*.91,t:"rose",p:["#f46f9c","#ff9fba","#d94d7e","#ffc0d0"]},
      {x:cx,y:base-r*3.03,r:r*1.08,t:"lily",p:["#fff0d1","#f8d5e5","#f4a8c4","#fff8e9"]},
      {x:cx+width*.31,y:base-r*2.35,r:r*.96,t:"orchid",p:["#c89be9","#e5b9f2","#a97bd1","#f5d0ef","#d7a7eb"]},
      {x:cx-width*.16,y:base-r*1.35,r:r*.76,t:"orchid",p:["#ffb1c8","#f58cae","#ffd1dc","#e779a0","#ffc2d2"]},
      {x:cx+width*.17,y:base-r*1.34,r:r*.79,t:"rose",p:["#e96891","#ff9eb7","#c94875","#ffc0d0"]}
    ];
    const greens=["#76b88b","#9acb9a","#4f956d","#b1ce91"];
    blooms.forEach((b,i)=>line(b.x,b.y+b.r*.48,cx+(i-2)*width*.075,base+r*1.55,85,greens[i%4],1.6,2));
    for(let i=0;i<11;i++){const side=i%2?1:-1,t=.2+Math.floor(i/2)*.075,x=cx+side*width*(.1+t*.36),y=base-r*1.25+t*r*2.25,a=side*.55,len=r*rand(.4,.68);
      for(let j=0;j<42;j++){const q=Math.random(),v=rand(-1,1)*Math.sin(Math.PI*q)*len*.2;add(x+Math.cos(a)*len*q-Math.sin(a)*v,y-Math.sin(a)*len*q+Math.cos(a)*v,greens[i%4],rand(1,1.8));}}
    blooms.forEach(b=>{if(b.t==="rose")rose(b.x,b.y,b.r,b.p);else if(b.t==="orchid")orchid(b.x,b.y,b.r,b.p);else lily(b.x,b.y,b.r,b.p);});
    const ky=base+r*.48;dotCenter(cx,ky,r*.22,["#f3a5c0","#e9a0bb","#ffd2df"],130);
    line(cx-r*.12,ky,cx-width*.25,base+r*1.4,115,"#d982a6",1.6,2);
    line(cx+r*.12,ky,cx+width*.26,base+r*1.35,115,"#e6a0bb",1.6,2);
    // Keep the particle count bounded for smooth mobile performance.
    if(particles.length>3600){const step=particles.length/3600;particles=Array.from({length:3600},(_,i)=>particles[Math.floor(i*step)]);}
    start=performance.now();last=start;
  }
  function draw(now){
    const dt=Math.min(40,now-last);last=now;ctx.clearRect(0,0,w,h);
    const elapsed=(now-start)/1000,duration=reduced?0:4.6,groups=new Map();
    for(const p of particles){
      const q=duration===0?1:Math.max(0,Math.min(1,(elapsed-p.delay)/duration)),t=ease(q);
      const swirl=(1-t)*1.25,a=p.phase+swirl*TAU,rad=(1-t)*Math.min(w,h)*.34;
      const tx=p.tx+Math.cos(a)*rad,ty=p.ty+Math.sin(a)*rad;
      const follow=1-Math.pow(.001,dt/1000);
      p.x+=(tx-p.x)*follow;p.y+=(ty-p.y)*follow;
      let g=groups.get(p.color);if(!g){g=[];groups.set(p.color,g);}g.push(p.x,p.y,p.size*(.8+.2*Math.sin(now*.002+p.phase)));
    }
    // Batch circles by colour: no per-particle shadow blur, which caused mobile lag.
    ctx.globalAlpha=1;
    for(const [color,points] of groups){ctx.fillStyle=color;ctx.beginPath();for(let i=0;i<points.length;i+=3){ctx.moveTo(points[i]+points[i+2],points[i+1]);ctx.arc(points[i],points[i+1],points[i+2],0,TAU);}ctx.fill();}
    ctx.globalAlpha=1;raf=requestAnimationFrame(draw);
  }
  function resize(){dpr=Math.min(devicePixelRatio||1,1.5);w=innerWidth;h=innerHeight;canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);canvas.style.width=w+"px";canvas.style.height=h+"px";ctx.setTransform(dpr,0,0,dpr,0,0);build();}
  function restart(){cancelAnimationFrame(raf);build();raf=requestAnimationFrame(draw);}
  function toggleMusic(){
    if(!audio){const AC=window.AudioContext||window.webkitAudioContext;if(!AC){musicToggle.querySelector(".music-label").textContent="Music unavailable";return;}
      const ac=new AC(),master=ac.createGain(),filter=ac.createBiquadFilter();filter.type="lowpass";filter.frequency.value=1100;master.gain.value=0;filter.connect(master);master.connect(ac.destination);
      const notes=[261.63,329.63,392,329.63,293.66,349.23,440,349.23],voices=[];
      notes.forEach((freq,i)=>{const osc=ac.createOscillator(),gain=ac.createGain();osc.type=i%2?"sine":"triangle";osc.frequency.value=freq;gain.gain.value=i%4===0?.018:.009;osc.connect(gain);gain.connect(filter);osc.start();voices.push({osc,gain});});
      const lfo=ac.createOscillator(),depth=ac.createGain();lfo.frequency.value=.09;depth.gain.value=90;lfo.connect(depth);depth.connect(filter.frequency);lfo.start();audio={ac,master,voices,lfo};}
    if(!musicOn){audio.ac.resume();audio.master.gain.cancelScheduledValues(audio.ac.currentTime);audio.master.gain.setTargetAtTime(.8,audio.ac.currentTime,.8);musicOn=true;musicToggle.setAttribute("aria-pressed","true");musicToggle.querySelector(".music-label").textContent="Pause soft music";}
    else{audio.master.gain.cancelScheduledValues(audio.ac.currentTime);audio.master.gain.setTargetAtTime(0,audio.ac.currentTime,.25);musicOn=false;musicToggle.setAttribute("aria-pressed","false");musicToggle.querySelector(".music-label").textContent="Play soft music";}
  }
  replay.addEventListener("click",restart);musicToggle.addEventListener("click",toggleMusic);addEventListener("resize",resize,{passive:true});resize();restart();
})();