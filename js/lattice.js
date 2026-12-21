// Hero: a lattice in perspective. The red target follows the pointer (or wanders),
// and the nearest lattice point is found by rounding, then checking its neighbours.
{
const cv=document.getElementById('lattice'),g=cv.getContext('2d'),hero=cv.parentElement;
const still=matchMedia('(prefers-reduced-motion:reduce)').matches;
const A=[.62,.15],B=[.22,.6],det=A[0]*B[1]-A[1]*B[0],CAM=1.7,FAR=15,NEAR=1.5;
let W=0,H=0,hor=0,F=0,t=0,last=0,on=false,mouse=null,tx=0,tz=5,rip=[];
const inv=(x,z)=>[(x*B[1]-z*B[0])/det,(z*A[0]-x*A[1])/det];
const size=()=>{const d=Math.min(devicePixelRatio||1,2);W=hero.clientWidth;H=hero.clientHeight;cv.width=W*d;cv.height=H*d;g.setTransform(d,0,0,d,0,0);
  hor=H-Math.min(H*.43,400);F=Math.max(W*.62,420)};
const lift=(x,z)=>{ // height of the surface at a point
  let y=.13*Math.sin(x*.7+t*.9)+.1*Math.sin(z*.9-t*.7+x*.3);
  const d=(x-tx)**2+(z-tz)**2;y+=.42*Math.exp(-d/1.6);
  for(const r of rip){const q=Math.hypot(x-r.x,z-r.z)-r.a*4;y+=.5*Math.exp(-q*q*2-r.a*1.4)}
  return y};
const proj=(x,y,z)=>[W/2+F*x/z,hor+F*(CAM-y)*.5/z];
const ground=(px,py)=>{const z=Math.min(FAR*.6,Math.max(1.9,F*CAM*.5/Math.max(py-hor,1)));return[(px-W/2)*z/F,z]};
function frame(){
  g.clearRect(0,0,W,H);
  // aurora: thin overlapping curtains above the horizon
  g.globalCompositeOperation='lighter';
  for(let l=0;l<9;l++){const b=hor*(.95-.045*l),a=hor*(.34+.03*l),c=g.createLinearGradient(0,hor,0,hor-b);c.addColorStop(0,'rgba(0,0,0,0)');c.addColorStop(.16,Kit.hue(l/8,.05));c.addColorStop(.55,Kit.hue(1-l/8,.035));c.addColorStop(1,'rgba(0,0,0,0)');
    g.fillStyle=c;g.beginPath();g.moveTo(0,hor);for(let x=0;x<=W+24;x+=24)g.lineTo(x,hor-b+a*(.5+.5*Math.sin(x*.0031*(1+l*.09)+t*.16+l*.7)*Math.sin(x*.0017-t*.11+l*.4)));g.lineTo(W,hor);g.fill()}
  g.globalCompositeOperation='source-over';
  const off=t*.22; // the lattice drifts toward the viewer
  let gx,gz;
  if(mouse)[gx,gz]=ground(...mouse);else[gx,gz]=ground(W*(.42+.17*Math.sin(t*.37)),hor+(H-hor)*(W<760?.52+.08*Math.sin(t*.53):.36+.16*Math.sin(t*.53))); // wander, clear of the photo
  const k=still?1:.09;tx+=(gx-tx)*k;tz+=(gz-tz)*k;
  const half=FAR*W/2/F+2,c=[[-half,NEAR],[half,NEAR],[-half,FAR],[half,FAR]].map(p=>inv(p[0],p[1]+off));
  const i0=Math.floor(Math.min(...c.map(p=>p[0]))),i1=Math.ceil(Math.max(...c.map(p=>p[0]))),j0=Math.floor(Math.min(...c.map(p=>p[1]))),j1=Math.ceil(Math.max(...c.map(p=>p[1])));
  const at=(i,j)=>{const x=i*A[0]+j*B[0],z=i*A[1]+j*B[1]-off;return[x,z]};
  const vis=(x,z)=>z>NEAR&&z<FAR&&Math.abs(x)<z*W/2/F+1.4;
  const pts=new Map(),mesh=Array.from({length:32},()=>new Path2D());
  for(let i=i0;i<=i1;i++)for(let j=j0;j<=j1;j++){const[x,z]=at(i,j);if(vis(x,z))pts.set(i*4096+j,[...proj(x,lift(x,z),z),x,z])}
  for(const[key,p]of pts)for(const n of[key+4096,key+1]){const q=pts.get(n);if(q){const b=mesh[Math.min(7,p[3]/FAR*8|0)*4+Math.min(3,Math.max(0,p[0]/W*4|0))];b.moveTo(p[0],p[1]);b.lineTo(q[0],q[1])}}
  g.lineWidth=1;mesh.forEach((m,i)=>{g.strokeStyle=Kit.hue((i%4+.5)/4,.6*(1-(i>>2)/8)**1.4);g.stroke(m)});
  for(const p of pts.values()){
    const fade=(1-p[3]/FAR)**1.1,near=Math.exp(-((p[2]-tx)**2+(p[3]-tz)**2)/1.8),r=Math.min(6,F*.0135/p[3])*(1+near*.9);
    if(near>.08){g.fillStyle=`rgba(255,111,214,${near*.3})`;g.beginPath();g.arc(p[0],p[1],r*3.4,0,7);g.fill()}
    g.fillStyle=near>.3?`rgba(255,${225-70*near|0},245,1)`:Kit.hue(p[0]/W,Math.min(1,fade+.15));g.beginPath();g.arc(p[0],p[1],r,0,7);g.fill();
  }
  // nearest point to the target
  const[u,v]=inv(tx,tz+off);let best=1e9,bi=0,bj=0;
  for(let a=-1;a<2;a++)for(let b=-1;b<2;b++){const i=Math.round(u)+a,j=Math.round(v)+b,[x,z]=at(i,j),d=(x-tx)**2+(z-tz)**2;if(d<best){best=d;bi=i;bj=j}}
  const P=(i,j)=>{const[x,z]=at(i,j);return z>.6?proj(x,lift(x,z),z):null},n=P(bi,bj),T=proj(tx,lift(tx,tz)+.55,tz);
  g.lineCap='round';
  for(const q of[P(bi+1,bj),P(bi,bj+1)])if(q&&n){g.strokeStyle='#4df3ff';g.lineWidth=3;g.beginPath();g.moveTo(...n);g.lineTo(...q);g.stroke()}
  if(n){g.strokeStyle='#ff6fd6';g.lineWidth=2.5;g.setLineDash([2,7]);g.beginPath();g.moveTo(...T);g.lineTo(...n);g.stroke();g.setLineDash([]);
    g.strokeStyle='#fff';g.lineWidth=2;g.beginPath();g.ellipse(n[0],n[1],17+2*Math.sin(t*3),10+Math.sin(t*3),0,0,7);g.stroke()}
  g.fillStyle='rgba(255,111,214,.3)';g.beginPath();g.arc(T[0],T[1],17,0,7);g.fill();
  g.fillStyle='#ff6fd6';g.beginPath();g.arc(T[0],T[1],8,0,7);g.fill();
}
function loop(now){if(!on)return;const d=Math.min(.05,(now-last)/1000);last=now;t+=d;rip=rip.filter(r=>(r.a+=d)<3);frame();requestAnimationFrame(loop)}
const pos=e=>{const b=cv.getBoundingClientRect();return[e.clientX-b.left,e.clientY-b.top]};
hero.addEventListener('pointermove',e=>{const p=pos(e);mouse=p[1]>hor-20?p:null;if(still)frame()});
hero.addEventListener('pointerleave',()=>{mouse=null});
hero.addEventListener('pointerdown',e=>{const p=pos(e);if(p[1]>hor&&!still){const[x,z]=ground(...p);rip.push({x,z,a:0})}});
const ro=new ResizeObserver(()=>{size();frame()});ro.observe(hero);
if(!still){const io=new IntersectionObserver(([e])=>{const was=on;on=e.isIntersecting;if(on&&!was){last=performance.now();requestAnimationFrame(loop)}});io.observe(hero)}
}
