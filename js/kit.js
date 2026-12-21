// Shared helpers: canvas set-up that pauses off screen, colours, and small drawing tools.
const Kit=(()=>{
  const still=matchMedia('(prefers-reduced-motion:reduce)').matches;
  const C={cyan:'#4df3ff',violet:'#9b7bff',pink:'#ff6fd6',mint:'#6dffbd',ink:'#f4f2ff',soft:'#b9b3dd',deep:'#0d0a2c'};
  const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),mix=(a,b,k)=>a+(b-a)*k,seg=(t,a,b)=>{const k=clamp((t-a)/(b-a));return k*k*(3-2*k)};
  const stops=[[77,243,255],[155,123,255],[255,111,214]];
  const hue=(k,a=1)=>{k=clamp(k)*2;const i=Math.min(1,k|0),f=k-i,c=stops[i].map((v,n)=>Math.round(mix(v,stops[i+1][n],f)));return`rgba(${c},${a})`};
  // draw(g,w,h,t,dt) runs each frame while the canvas is on screen
  const mount=(cv,draw,rest=6)=>{
    const g=cv.getContext('2d'),o={w:0,h:0,t:still?rest:0};let on=false,last=0;
    const paint=dt=>{if(!o.w)return;g.clearRect(0,0,o.w,o.h);g.save();draw(g,o.w,o.h,o.t,dt);g.restore()};
    const loop=n=>{if(!on)return;const dt=Math.min(.05,(n-last)/1000);last=n;o.t+=dt;paint(dt);requestAnimationFrame(loop)};
    const ro=new ResizeObserver(()=>{const d=Math.min(devicePixelRatio||1,2);o.w=cv.clientWidth;o.h=cv.clientHeight;cv.width=o.w*d;cv.height=o.h*d;g.setTransform(d,0,0,d,0,0);paint(0)});ro.observe(cv);
    if(!still){const io=new IntersectionObserver(([e])=>{const was=on;on=e.isIntersecting;if(on&&!was){last=performance.now();requestAnimationFrame(loop)}});io.observe(cv)}
    o.paint=()=>still&&paint(0);return o};
  const orb=(g,x,y,r,c)=>{g.save();g.shadowColor=c;g.shadowBlur=r*2.2;g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,7);g.fill();g.restore()};
  const text=(g,s,x,y,c=C.ink,px=16,al='center',wt=600)=>{g.fillStyle=c;g.font=`${wt} ${px}px Archivo,Arial,sans-serif`;g.textAlign=al;g.textBaseline='middle';g.fillText(s,x,y)};
  const line=(g,a,b,c,d,col,w=2,dash=[],off=0)=>{g.strokeStyle=col;g.lineWidth=w;g.lineCap='round';g.setLineDash(dash);g.lineDashOffset=off;g.beginPath();g.moveTo(a,b);g.lineTo(c,d);g.stroke();g.setLineDash([])};
  // bytes as a grid of coloured cells
  const cells=(g,b,x,y,w,cols,lit=1)=>{const s=w/cols,n=Math.floor(b.length*lit);for(let i=0;i<n;i++){g.fillStyle=hue(b[i]/255,.35+.65*((b[i]*7)%256)/255);g.fillRect(x+(i%cols)*s,y+(i/cols|0)*s,s*.86,s*.86)}};
  const strip=(cv,b)=>{const paint=()=>{const d=Math.min(devicePixelRatio||1,2),w=cv.clientWidth,h=cv.clientHeight;if(!w)return;cv.width=w*d;cv.height=h*d;const g=cv.getContext('2d');g.scale(d,d);
    let cols=Math.max(1,Math.ceil(Math.sqrt(b.length*w/h)));while(Math.ceil(b.length/cols)*w/cols>h+.5)cols++;cells(g,b,0,0,Math.min(w,cols*h),cols)};cv._paint=paint;paint()};
  const hex=b=>[...b].map(v=>v.toString(16).padStart(2,'0')).join('');
  return{still,C,clamp,mix,seg,hue,mount,orb,text,line,cells,strip,hex,enc:s=>new TextEncoder().encode(s),rand:n=>crypto.getRandomValues(new Uint8Array(n))};
})();
