(() => {
  const canvas=document.getElementById("art"),ctx=canvas.getContext("2d",{alpha:true});
  const replay=document.getElementById("replay"),musicToggle=document.getElementById("musicToggle");
  const TAU=Math.PI*2, reduced=matchMedia("(prefers-reduced-motion: reduce)").matches;
  let w=0,h=0,dpr=1,raf=0,last=0,particles=[],audio=null,musicOn=false;
  const rand=(a,b)=>a+Math.random()*(b-a);
  const palette={petal:["#fff0a6","#ffd65e","#f7b832","#e99522","#ffe58a"],leaf:["#244b32","#376b3e","#58864b","#78934b"]};
  function pathPetal(r,width){
    ctx.beginPath();ctx.moveTo(0,0);
    ctx.bezierCurveTo(-width*.42,-r*.24,-width*.58,-r*.76,0,-r);
    ctx.bezierCurveTo(width*.58,-r*.76,width*.42,-r*.24,0,0);ctx.closePath();
  }
  function drawPetals(x,y,r,count,rotation,layer){
    ctx.save();ctx.translate(x,y);ctx.rotate(rotation);
    for(let i=0;i<count;i++){
      const a=TAU*i/count, variation=.91+.1*Math.sin(i*12.7+layer);
      ctx.save();ctx.rotate(a);ctx.scale(1,variation);
      const len=r*(layer===0?1:.83),width=r*(layer===0?.19:.17);
      const grad=ctx.createLinearGradient(0,0,0,-len);
      grad.addColorStop(0,layer===0?"#bd681b":"#d98b24");
      grad.addColorStop(.28,palette.petal[(i+layer)%5]);
      grad.addColorStop(.78,palette.petal[(i+2*layer+1)%5]);
      grad.addColorStop(1,layer===0?"#fff0a6":"#ffe8a0");
      pathPetal(len,width);ctx.fillStyle=grad;ctx.shadowColor="#ffc84b";ctx.shadowBlur=layer===0?5:2;ctx.fill();
      ctx.shadowBlur=0;ctx.strokeStyle="#fff0ad55";ctx.lineWidth=.65;ctx.stroke();
      ctx.restore();
    }
    ctx.restore();
  }
  function drawCenter(x,y,r,seed){
    const g=ctx.createRadialGradient(x-r*.2,y-r*.25,2,x,y,r);
    g.addColorStop(0,"#74411e");g.addColorStop(.55,"#4b2818");g.addColorStop(1,"#24150f");
    ctx.beginPath();ctx.arc(x,y,r,0,TAU);ctx.fillStyle=g;ctx.fill();
    ctx.save();ctx.beginPath();ctx.arc(x,y,r*.94,0,TAU);ctx.clip();
    // Fine seed spirals make the flower centres look richly textured.
    for(let i=0;i<520;i++){
      const a=i*2.399963+seed,d=Math.sqrt(i/520)*r*.91;
      const px=x+Math.cos(a)*d,py=y+Math.sin(a)*d;
      ctx.beginPath();ctx.ellipse(px,py,1.05,1.45,a,0,TAU);
      ctx.fillStyle=i%5===0?"#d49a43":i%3===0?"#a96b32":"#6e4224";ctx.fill();
    }
    const shine=ctx.createRadialGradient(x-r*.35,y-r*.4,0,x-r*.25,y-r*.3,r*.9);
    shine.addColorStop(0,"#fff0b51c");shine.addColorStop(1,"#fff0b500");ctx.fillStyle=shine;ctx.fillRect(x-r,y-r,r*2,r*2);
    ctx.restore();
    ctx.beginPath();ctx.arc(x,y,r,0,TAU);ctx.strokeStyle="#f2bf5a88";ctx.lineWidth=1.4;ctx.stroke();
  }
  function sunflower(x,y,r,rot,seed){
    ctx.save();ctx.translate(x,y);
    drawPetals(0,0,r,24,rot,0);drawPetals(0,0,r*.82,20,rot+.08,1);
    drawCenter(0,0,r*.47,seed);
    // Small golden pollen glints around the seed disk.
    for(let i=0;i<34;i++){const a=i*TAU/34,d=r*rand(.47,.58);ctx.fillStyle="#f5c65d";ctx.beginPath();ctx.arc(Math.cos(a)*d,Math.sin(a)*d,.8,0,TAU);ctx.fill();}
    ctx.restore();
  }
  function leaf(x,y,angle,len,width){
    ctx.save();ctx.translate(x,y);ctx.rotate(angle);ctx.beginPath();ctx.moveTo(0,0);
    ctx.quadraticCurveTo(width*.9,-len*.28,width*.48,-len);
    ctx.quadraticCurveTo(0,-len*.82,-width*.48,-len);
    ctx.quadraticCurveTo(-width*.9,-len*.28,0,0);
    const g=ctx.createLinearGradient(-width,0,width,-len);g.addColorStop(0,"#1b432d");g.addColorStop(.55,"#548047");g.addColorStop(1,"#a0a45a");
    ctx.fillStyle=g;ctx.shadowColor="#4e9b5e";ctx.shadowBlur=7;ctx.fill();ctx.shadowBlur=0;
    ctx.strokeStyle="#b2b97988";ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(0,-3);ctx.lineTo(0,-len*.9);ctx.stroke();ctx.restore();
  }
  function stem(x1,y1,x2,y2,width){
    ctx.beginPath();ctx.moveTo(x1,y1);ctx.quadraticCurveTo((x1+x2)/2+8,(y1+y2)/2,x2,y2);
    ctx.strokeStyle="#477447";ctx.lineWidth=width;ctx.lineCap="round";ctx.stroke();
    ctx.strokeStyle="#a4b66b66";ctx.lineWidth=1.2;ctx.stroke();
  }
  function bouquet(){
    const cx=300,base=565;
    // Stems first, so every bloom sits naturally in the arrangement.
    const flowers=[
      {x:174,y:230,r:66,rot:-.12},{x:300,y:165,r:78,rot:.04},
      {x:426,y:230,r:67,rot:.13},{x:231,y:330,r:56,rot:.05},
      {x:369,y:330,r:57,rot:-.08}
    ];
    flowers.forEach((f,i)=>stem(f.x,f.y+f.r*.35,cx+(i-2)*18,base,7));
    leaf(220,410,-1.08,112,31);leaf(256,470,-.68,94,28);leaf(375,418,1.05,118,32);
    leaf(344,478,.68,96,27);leaf(180,478,-1.3,77,23);leaf(420,485,1.25,78,24);
    flowers.forEach((f,i)=>sunflower(f.x,f.y,f.r,f.rot,i*1.71));
    // Soft translucent wrapping paper around the stems.
    ctx.save();ctx.beginPath();ctx.moveTo(172,440);ctx.quadraticCurveTo(300,475,428,440);ctx.lineTo(366,650);ctx.quadraticCurveTo(300,625,234,650);ctx.closePath();
    const wrap=ctx.createLinearGradient(175,450,425,630);wrap.addColorStop(0,"#e6c58a44");wrap.addColorStop(.48,"#f5dfb533");wrap.addColorStop(1,"#a77b4b44");
    ctx.fillStyle=wrap;ctx.fill();ctx.strokeStyle="#f2d8a455";ctx.lineWidth=1.5;ctx.stroke();
    ctx.beginPath();ctx.moveTo(300,477);ctx.lineTo(300,635);ctx.strokeStyle="#f7e3b344";ctx.stroke();
    // A satin bow at the bouquet neck.
    ctx.beginPath();ctx.moveTo(300,505);ctx.bezierCurveTo(245,463,222,510,291,526);ctx.bezierCurveTo(260,551,290,555,300,522);
    ctx.bezierCurveTo(355,463,379,510,309,526);ctx.bezierCurveTo(339,551,310,555,300,522);
    ctx.fillStyle="#d89b4e";ctx.shadowColor="#f8cb77";ctx.shadowBlur=12;ctx.fill();ctx.shadowBlur=0;
    ctx.beginPath();ctx.arc(300,520,7,0,TAU);ctx.fillStyle="#ffe0a0";ctx.fill();ctx.restore();
  }
  function buildDust(){
    particles=Array.from({length:85},()=>({x:rand(0,600),y:rand(70,680),r:rand(.5,2),a:rand(.2,.85),phase:rand(0,TAU),speed:rand(.15,.5)}));
  }
  function resize(){
    dpr=Math.min(devicePixelRatio||1,1.6);w=innerWidth;h=innerHeight;
    canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);
    canvas.style.width=w+"px";canvas.style.height=h+"px";
    ctx.setTransform(dpr,0,0,dpr,0,0);buildDust();
  }
  function draw(now){
    const dt=Math.min(40,now-last);last=now;ctx.clearRect(0,0,w,h);
    const scale=Math.min(w/600,h/700,1.12),ox=(w-600*scale)/2,oy=(h-700*scale)/2+35*scale;
    ctx.save();ctx.translate(ox,oy);ctx.scale(scale,scale);
    const sway=reduced?0:Math.sin(now*.00055)*.012;
    ctx.translate(300,390);ctx.rotate(sway);ctx.translate(-300,-390);bouquet();ctx.restore();
    // Floating firefly-like motes around the bouquet.
    for(const p of particles){
      const pulse=.45+.55*Math.sin(now*.0012+p.phase),x=(p.x+Math.sin(now*.00018*p.speed+p.phase)*13+600)%600,y=(p.y-now*.006*p.speed+700)%700;
      const px=ox+x*scale,py=oy+y*scale;
      ctx.globalAlpha=p.a*pulse;ctx.fillStyle="#ffdf91";ctx.shadowColor="#ffc45c";ctx.shadowBlur=7;
      ctx.beginPath();ctx.arc(px,py,p.r*scale,0,TAU);ctx.fill();
    }
    ctx.globalAlpha=1;ctx.shadowBlur=0;
    if(!reduced)raf=requestAnimationFrame(draw);
  }
  function startAnimation(){cancelAnimationFrame(raf);last=performance.now();draw(last);if(!reduced)raf=requestAnimationFrame(draw);}
  function toggleMusic(){
    if(!audio){
      const AC=window.AudioContext||window.webkitAudioContext;
      if(!AC){musicToggle.querySelector(".music-label").textContent="Music unavailable";return;}
      const ac=new AC(),master=ac.createGain(),filter=ac.createBiquadFilter();
      filter.type="lowpass";filter.frequency.value=850;master.gain.value=0;
      filter.connect(master);master.connect(ac.destination);
      const notes=[220,261.63,329.63,392,329.63,261.63],voices=[];
      notes.forEach((freq,i)=>{const osc=ac.createOscillator(),gain=ac.createGain();
        osc.type=i%2?"sine":"triangle";osc.frequency.value=freq;gain.gain.value=i===0?.026:.012;
        osc.connect(gain);gain.connect(filter);osc.start();voices.push({osc,gain});
      });
      const lfo=ac.createOscillator(),lfoGain=ac.createGain();lfo.frequency.value=.08;lfoGain.gain.value=110;lfo.connect(lfoGain);lfoGain.connect(filter.frequency);lfo.start();
      audio={ac,master,voices,lfo}; 
    }
    if(!musicOn){
      audio.ac.resume();audio.master.gain.cancelScheduledValues(audio.ac.currentTime);
      audio.master.gain.setTargetAtTime(.72,audio.ac.currentTime,.9);
      musicOn=true;musicToggle.setAttribute("aria-pressed","true");
      musicToggle.querySelector(".music-label").textContent="Pause soft music";
    }else{
      audio.master.gain.cancelScheduledValues(audio.ac.currentTime);
      audio.master.gain.setTargetAtTime(0,audio.ac.currentTime,.25);
      musicOn=false;musicToggle.setAttribute("aria-pressed","false");
      musicToggle.querySelector(".music-label").textContent="Play soft music";
    }
  }
  replay.addEventListener("click",startAnimation);
  musicToggle.addEventListener("click",toggleMusic);
  addEventListener("resize",resize,{passive:true});
  resize();startAnimation();
})();