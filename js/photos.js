// Photos arrive scrambled, like ciphertext, and their tiles slide home once in view.
if(!matchMedia('(prefers-reduced-motion:reduce)').matches){
  const COLS=8,TIME=1500;
  const open=async fig=>{
    const img=fig.querySelector('img');img.loading='eager';
    try{await img.decode()}catch{return}
    const w=img.clientWidth,h=img.clientHeight,d=Math.min(devicePixelRatio||1,2);if(!w)return;
    const cv=document.createElement('canvas'),g=cv.getContext('2d');cv.setAttribute('aria-hidden','true');cv.width=w*d;cv.height=h*d;
    const rows=Math.max(1,Math.round(h/(w/COLS))),n=COLS*rows,tw=cv.width/COLS,th=cv.height/rows,sw=img.naturalWidth/COLS,sh=img.naturalHeight/rows;
    const to=[...Array(n).keys()];for(let i=n-1;i;i--){const j=Math.random()*(i+1)|0;[to[i],to[j]]=[to[j],to[i]]}
    const draw=p=>{g.fillStyle='#0a0626';g.fillRect(0,0,cv.width,cv.height);
      for(let i=0;i<n;i++){const c=i%COLS,r=i/COLS|0,c2=to[i]%COLS,r2=to[i]/COLS|0,wait=(c+r)/(COLS+rows)*.45;let k=Math.min(1,Math.max(0,(p-wait)/.55));k=1-(1-k)**4;
        g.drawImage(img,c*sw,r*sh,sw,sh,Math.round((c2+(c-c2)*k)*tw),Math.round((r2+(r-r2)*k)*th),Math.ceil(tw),Math.ceil(th))}};
    draw(0);fig.append(cv);
    const io=new IntersectionObserver(([e])=>{if(!e.isIntersecting)return;io.disconnect();let s;
      const step=now=>{s??=now;const p=(now-s-250)/TIME;if(p>=1)return cv.remove();draw(Math.max(0,p));requestAnimationFrame(step)};requestAnimationFrame(step)},{threshold:.3});
    io.observe(fig);
  };
  document.querySelectorAll('.photo').forEach(open);
}
