// Topics: one canvas, seven scenes. The article in view picks the scene.
{
const cv=document.getElementById('scene'),g=cv.getContext('2d'),steps=[...document.querySelectorAll('[data-scene]')];
const still=matchMedia('(prefers-reduced-motion:reduce)').matches,WH='#fff',YE='#4df3ff',RE='#ff6fd6',BL='#a99cff',TAU=Math.PI*2;
let W=1,H=1,U=1,cx=0,cy=0,cur='lattice',t0=0,on=false;
const cl=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),seg=(t,a,b)=>{const k=cl((t-a)/(b-a));return k*k*(3-2*k)},mix=(a,b,k)=>a+(b-a)*k;
const rnd=n=>{const s=Math.sin(n*127.1+311.7)*43758.5453;return s-Math.floor(s)};
const X=v=>cx+v*U,Y=v=>cy+v*U; // scene units: -1 to 1 across the shorter side
const dot=(x,y,r,c,a=1)=>{g.globalAlpha*=a;g.fillStyle=c;if(r>7){g.shadowColor=c;g.shadowBlur=r*1.4}g.beginPath();g.arc(X(x),Y(y),r,0,TAU);g.fill();g.shadowBlur=0;g.globalAlpha/=a||1};
const ring=(x,y,r,c,w=2)=>{g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.arc(X(x),Y(y),r,0,TAU);g.stroke()};
const line=(a,b,c,d,col,w=2,dash=[])=>{g.strokeStyle=col;g.lineWidth=w;g.lineCap='round';g.setLineDash(dash);if(w>2.4){g.shadowColor=col;g.shadowBlur=14}g.beginPath();g.moveTo(X(a),Y(b));g.lineTo(X(c),Y(d));g.stroke();g.shadowBlur=0;g.setLineDash([])};
const text=(s,x,y,c=WH,px=16,al='center',wt=600)=>{g.fillStyle=c;g.font=`${wt} ${px}px Archivo,Arial,sans-serif`;g.textAlign=al;g.textBaseline='middle';g.fillText(s,X(x),Y(y))};
const fade=(a,f)=>{if(a>0){g.save();g.globalAlpha*=a;f();g.restore()}};
const arrow=(x,y,c,w)=>{line(0,0,x,y,c,w);const a=Math.atan2(y,x),s=Math.min(16,U*.07);g.fillStyle=c;g.beginPath();g.moveTo(X(x)+Math.cos(a)*s*.6,Y(y)+Math.sin(a)*s*.6);for(const d of[2.5,-2.5])g.lineTo(X(x)+Math.cos(a+d)*s,Y(y)+Math.sin(a+d)*s);g.fill()};

const S={};
S.lattice=t=>{
  const p=t%9,k=seg(p,2.6,4.2)-seg(p,7.6,9),a=[.25,-.055],b=[.07,-.235],m=(i,j)=>[i*a[0]+j*b[0],i*a[1]+j*b[1]];
  const u=[0,1].map(i=>mix(m(3,2)[i],a[i],k)),v=[0,1].map(i=>mix(m(1,1)[i],b[i],k)),R=Math.max(W,H)/U/2+.2;
  fade(Math.abs(k-.5)*2*.45,()=>{for(let n=-14;n<=14;n++){line(n*v[0]-u[0]*12,n*v[1]-u[1]*12,n*v[0]+u[0]*12,n*v[1]+u[1]*12,BL,1);line(n*u[0]-v[0]*30,n*u[1]-v[1]*30,n*u[0]+v[0]*30,n*u[1]+v[1]*30,BL,1)}});
  for(let i=-12;i<=12;i++)for(let j=-12;j<=12;j++){const[x,y]=m(i,j),d=Math.hypot(x,y);if(d<R)dot(x,y,U*.013*(1.25+.45*Math.sin(d*5-t*2)),WH,.92)}
  g.fillStyle='rgba(77,243,255,.24)';g.beginPath();[[0,0],u,[u[0]+v[0],u[1]+v[1]],v].forEach(q=>g.lineTo(X(q[0]),Y(q[1])));g.fill();
  arrow(...u,YE,4);arrow(...v,RE,4);dot(0,0,7,WH);
  const s=k>.5?'Short basis: easy':'Long basis: hard';g.font='700 18px Archivo,Arial';const w=g.measureText(s).width+28;
  fade(Math.abs(k-.5)*2,()=>{g.fillStyle='#0a0626';g.fillRect(cx-w/2,Y(.78)-19,w,38);text(s,0,.78,k>.5?YE:WH,18,'center',700)});
};
S.zk=t=>{
  const p=t%10,n=.72;
  line(-n,-.3,n,-.3,'#ffffff30',1);line(-n,0,n,0,'#ffffff30',1);line(-n,.3,n,.3,'#ffffff30',1);
  const ok=seg(p,7,7.6);
  for(const[x,s]of[[-n,'Prover'],[n,'Verifier']]){dot(x,0,U*.2,x>0&&ok?YE:'#2b1f86');ring(x,0,U*.2,x>0&&ok>.5?YE:BL,2);text(s,x,-.62,WH,17,'center',700)}
  const pulse=1+.12*Math.sin(t*4);ring(-n,0,U*.115*pulse,RE,2);dot(-n,0,U*.075,RE);text('x',-n,-.005,WH,17,'center',700);text('stays here',-n,.62,'#ffc0ee',15);
  [['R = gʳ',-.3,.5,2,1],['c',0,2.7,4.2,-1],['s = r + c·x',.3,4.9,6.4,1]].forEach(([s,y,a,b,d])=>{
    const k=seg(p,a,b);if(!k)return;const x=mix(-d*.5,d*.5,k);line(-d*.5,y,x,y,YE,3);
    for(let i=1;i<6;i++)fade(k<1?.16*(6-i):0,()=>dot(x-d*i*.035,y,6-i*.7,YE));dot(x,y,8,YE);fade(cl(k*2),()=>text(s,0,y-.1,WH,18,'center',700))});
  fade(ok,()=>{g.strokeStyle='#0a0626';g.lineWidth=5;g.lineJoin='round';g.beginPath();g.moveTo(X(n-.08),Y(0));g.lineTo(X(n-.02),Y(.065));g.lineTo(X(n+.09),Y(-.07));g.stroke();text('gˢ = R·yᶜ',n,.62,YE,17,'center',700)});
};
S.share=t=>{
  const p=t%11,f=x=>.5+1.9*(x-.55)**2-.35*x,xs=[.28,.58,.92],px=x=>-.8+x*1.6,py=y=>.62-y*1.3;
  line(px(0),-.86,px(0),.66,'#ffffff80',2);line(px(0),.66,.9,.66,'#ffffff80',2);
  const got=[seg(p,.6,1.6),seg(p,3.2,4.2),seg(p,6,7)],n=got.filter(v=>v===1).length;
  const curve=(fn,c,w)=>{g.strokeStyle=c;g.lineWidth=w;g.lineJoin='round';g.beginPath();for(let x=0;x<=1.04;x+=.02)g.lineTo(X(px(x)),Y(py(fn(x))));g.stroke()};
  g.save();g.beginPath();g.rect(X(px(0))-2,Y(-.86),W,U*1.52);g.clip();
  if(n<3)for(let i=0;i<16;i++){const a=(i-7.5)/4+.35*Math.sin(t*.8+i),b=Math.sin(t*.6+i*1.7);
    curve(n===0?x=>.45+a*.35+b*(x-.5)+a*x*x*.5:n===1?x=>f(x)+(x-xs[0])*(a*1.1+b*1.5*x):x=>f(x)+(x-xs[0])*(x-xs[1])*a*2.3,n===2?'rgba(169,156,255,.6)':'rgba(169,156,255,.38)',1.5)}
  else fade(seg(p,7,7.5),()=>curve(f,YE,5));
  g.restore();
  xs.forEach((x,i)=>{const k=got[i];if(!k)return;const ax=mix(1.15,px(x),k),ay=mix(-.7+i*.5,py(f(x)),k);dot(ax,ay,15,WH);dot(ax,ay,9,'#2b1f86')});
  const s=seg(p,7.4,8);
  if(s){dot(px(0),py(f(0)),12+10*s,RE,.35);dot(px(0),py(f(0)),12*s,RE);fade(s,()=>text('Secret',px(0)+.12,py(f(0))-.03,WH,20,'left',700))}
  else if(n){const j=.5+.3*Math.sin(t*2.3);text('?',px(0)+.08,py(j),RE,26,'center',800)}
  text(['No shares yet','1 share: any secret fits','2 shares: any secret still fits','3 shares: one curve'][n],0,.84,n===3?YE:WH,17,'center',700);
};
const DIG={3:['11110','00001','00001','01110','00001','00001','11110'],4:['00010','00110','01010','10010','11111','00010','00010'],7:['11111','00001','00010','00100','01000','01000','01000']};
S.fhe=t=>{
  const p=t%11,enc=seg(p,1.6,2.8)-seg(p,7,8.2),mv=seg(p,3.8,5.4),N=11,c=.085,tick=Math.floor(t*9);
  const tile=(d,ox,seed)=>{for(let r=0;r<N;r++)for(let q=0;q<N;q++){const bit=+(DIG[d][r-2]?.[q-3]||0),s=q+r*N+seed*200,go=cl(enc*2-rnd(s));
    const a=mix(rnd(s+tick*(rnd(s)>.6?1:0))*.95,0,0)*go+(bit?1:.07)*(1-go);g.globalAlpha=a;g.fillStyle=go>.5?(rnd(s+3)>.5?BL:WH):bit?YE:BL;
    g.fillRect(X(ox+(q-N/2)*c),Y(-.08+(r-N/2)*c),c*U*.86,c*U*.86)}g.globalAlpha=1};
  const o=mix(.5,0,mv);
  if(mv<1){tile(3,-o,1);tile(4,o,2);fade(1-mv,()=>text('+',0,-.1,WH,34,'center',700))}else tile(7,0,3);
  const s=p<1.6?'Two numbers':p<3.6?'Encrypt':p<6.8?'Add them while encrypted':'Decrypt: 3 + 4 = 7';text(s,0,.66,p>=6.8?YE:WH,19,'center',700);
};
S.ec=t=>{
  const p=t%8,sc=.33,ox=-.12,fx=x=>x**3-2*x+2,px=x=>ox+x*sc,py=y=>-y*sc,x1=-1.15+.25*Math.sin(t*.4),x2=.05+.15*Math.sin(t*.55+1),y1=Math.sqrt(fx(x1)),y2=Math.sqrt(fx(x2)),m=(y2-y1)/(x2-x1),x3=m*m-x1-x2,y3=y1+m*(x3-x1);
  line(-1.1,0,1.1,0,'#ffffff35',1);line(px(0),-1,px(0),1,'#ffffff35',1);
  const root=-1.7692923542;g.lineWidth=5;g.strokeStyle=BL;g.lineJoin='round';g.beginPath();const pt=[];for(let i=0;i<=90;i++)pt.push(root+(2.35-root)*(i/90)**2);
  for(const x of[...pt].reverse())g.lineTo(X(px(x)),Y(py(Math.sqrt(Math.max(0,fx(x))))));for(const x of pt)g.lineTo(X(px(x)),Y(py(-Math.sqrt(Math.max(0,fx(x))))));g.stroke();
  const a=seg(p,.8,2.4),b=seg(p,2.8,4),xs=x1-.55,xe=mix(xs,x3+.5,a),L=x=>y1+m*(x-x1);
  if(a)line(px(xs),py(L(xs)),px(xe),py(L(xe)),WH,2.5);
  if(a>.9)dot(px(x3),py(y3),8,WH);if(b)line(px(x3),py(y3),px(x3),py(mix(y3,-y3,b)),RE,2.5,[2,8]);
  dot(px(x1),py(y1),11,YE);dot(px(x2),py(y2),11,YE);text('P',px(x1),py(y1)-.12,WH,20,'center',700);text('Q',px(x2),py(y2)-.12,WH,20,'center',700);
  fade(seg(p,3.8,4.4),()=>{dot(px(x3),py(-y3),20,RE,.35);dot(px(x3),py(-y3),12,RE);text('P + Q',px(x3)+.09,py(-y3)-.09,WH,20,'left',700)});
};
S.merkle=t=>{
  const T=5,leaf=[2,5,0,7,3,6][Math.floor(t/T)%6],p=t%T,pos=(l,i)=>[((i+.5)/2**(3-l)*2-1)*.92,.55-l*.42];
  for(let l=0;l<3;l++)for(let i=0;i<2**(3-l);i++)line(...pos(l,i),...pos(l+1,i>>1),'#ffffff45',1.5);
  for(let l=0;l<3;l++){const k=seg(p,.6+l,1.5+l),i=leaf>>l,a=pos(l,i),s=pos(l,i^1),b=pos(l+1,i>>1);if(k){line(...a,mix(a[0],b[0],k),mix(a[1],b[1],k),YE,4);line(...s,mix(s[0],b[0],k),mix(s[1],b[1],k),RE,3,[2,7])}}
  for(let l=0;l<4;l++)for(let i=0;i<2**(3-l);i++){const[x,y]=pos(l,i),path=(leaf>>l)===i&&p>(l?.5+l:0),sib=l<3&&((leaf>>l)^1)===i&&p>.5+l,r=U*(l===3?.085:.058),pop=path?1+.15*Math.sin(t*4-l):1;dot(x,y,r*pop,path?YE:sib?RE:'#2b1f86');ring(x,y,r*pop,path?YE:sib?RE:BL,2)}
  text('Root',.12,-.71,WH,17,'left',700);text('Leaf',pos(0,leaf)[0],.7,YE,17,'center',700);text('Neighbours shown in the proof',0,.88,'#ffc0ee',16);
};
// Ascon permutation, run on two states that differ in one bit
const AS=(()=>{const M=(1n<<64n)-1n,ro=(x,n)=>((x>>n)|(x<<(64n-n)))&M,R=[[19n,28n],[61n,39n],[1n,6n],[10n,17n],[7n,41n]];
  const run=x=>{const out=[x.slice()];for(let r=0;r<12;r++){x[2]^=BigInt(0xf0-r*0x0f);x[0]^=x[4];x[4]^=x[3];x[2]^=x[1];const u=x.map((v,i)=>(~v&M)&x[(i+1)%5]);x=x.map((v,i)=>v^u[(i+1)%5]);x[1]^=x[0];x[0]^=x[4];x[3]^=x[2];x[2]=~x[2]&M;x=x.map((v,i)=>v^ro(v,R[i][0])^ro(v,R[i][1]));out.push(x.slice())}return out};
  const s=[0x80400c0600000000n,0x0123456789abcdefn,0xfedcba9876543210n,0x0f1e2d3c4b5a6978n,0x8796a5b4c3d2e1f0n],z=s.slice();z[2]^=1n<<37n;const a=run(s),b=run(z);
  return a.map((x,r)=>x.flatMap((v,w)=>Array.from({length:64},(_,i)=>Number(((v^b[r][w])>>BigInt(63-i))&1n))))})();
S.ascon=t=>{
  const p=t%12,r=Math.min(8,Math.floor(p/1.15)),k=cl((p-r*1.15)/.5),now=AS[r],was=AS[Math.max(0,r-1)],c=.083,h=.068;let n=0;
  for(let i=0;i<320;i++){const w=i>>6,q=i&15,l=(i&63)>>4,v=mix(was[i],now[i],cl(k*1.8-q/20)),x=(q-8)*c,y=-.9+(l+w*4)*h+w*.035;n+=now[i];
    g.fillStyle='#2b1f86';g.fillRect(X(x),Y(y),c*U*.84,h*U*.82);if(v>.01){g.globalAlpha=v;g.fillStyle=r?YE:RE;const z=1+.25*Math.sin(v*Math.PI);g.fillRect(X(x)-c*U*.42*(z-1),Y(y)-h*U*.41*(z-1),c*U*.84*z,h*U*.82*z);g.globalAlpha=1}}
  text(r?`Round ${r}: ${n} of 320 bits changed`:'One bit flipped',0,.8,r?YE:'#ffc0ee',18,'center',700);
};

const size=()=>{const d=Math.min(devicePixelRatio||1,2);W=cv.clientWidth;H=cv.clientHeight;cv.width=W*d;cv.height=H*d;g.setTransform(d,0,0,d,0,0);U=Math.min(W,H)/2*.92;U=Math.min(U,W/2*.92);cx=W/2;cy=H/2};
const STILL={lattice:6,zk:8.5,share:9,fhe:9,ec:6,merkle:4.5,ascon:7};
const draw=t=>{g.globalAlpha=1;g.clearRect(0,0,W,H);g.save();g.globalAlpha=still?1:seg(t,0,.5);S[cur](t);g.restore()};
const loop=now=>{if(!on)return;draw(Math.max(0,(now-t0)/1000));requestAnimationFrame(loop)};
const pick=el=>{steps.forEach(s=>s.classList.toggle('on',s===el));if(el.dataset.scene!==cur){cur=el.dataset.scene;t0=performance.now();cv.setAttribute('aria-label','Animated drawing: '+el.querySelector('h3').textContent)}if(still)draw(STILL[cur])};
document.querySelector('.steps').classList.add('live');pick(steps[0]);
const small=matchMedia('(max-width:760px)').matches;
const see=new IntersectionObserver(es=>es.forEach(e=>e.isIntersecting&&pick(e.target)),{rootMargin:small?'-70% 0px -29% 0px':'-50% 0px -49% 0px'});steps.forEach(s=>see.observe(s));
const ro2=new ResizeObserver(()=>{size();draw(still?STILL[cur]:Math.max(0,(performance.now()-t0)/1000))});ro2.observe(cv);
if(!still){const io2=new IntersectionObserver(([e])=>{const was=on;on=e.isIntersecting;if(on&&!was){t0=performance.now();requestAnimationFrame(loop)}});io2.observe(cv)}
}
