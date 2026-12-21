// Quantum lab: honest little simulations of a qubit, BB84 and an entangled pair.
{
const {C,mix,seg,clamp,orb,text,line,hue}=Kit,$=i=>document.getElementById(i),R=Math.random,bit=()=>R()<.5?0:1,rad=d=>d*Math.PI/180;

// Qubit on the Bloch sphere
{const T=$('q-tilt'),F=$('q-phase'),cv=$('qubit'),p0=()=>Math.cos(rad(+T.value)/2)**2;let th=70,ph=40,flash=0,tag='',touched=false,trail=[];
const o=Kit.mount(cv,(g,W,H,t,dt)=>{
  if(!touched&&!Kit.still){F.value=(40+t*22)%360}
  const k=Kit.still?1:.14;th+=(+T.value-th)*k;ph+=((+F.value-ph+540)%360-180)*k;flash=Math.max(0,flash-dt*.9);
  const r=Math.min(W*.4,H*.4),cx=W/2,cy=H/2,ya=.55,pi=.36,P=(x,y,z)=>{const a=x*Math.cos(ya)-y*Math.sin(ya),b=x*Math.sin(ya)+y*Math.cos(ya);return[cx+a*r,cy-(z*Math.cos(pi)-b*Math.sin(pi))*r,-(z*Math.sin(pi)+b*Math.cos(pi))]};
  const bg=g.createRadialGradient(cx-r*.35,cy-r*.45,r*.1,cx,cy,r);bg.addColorStop(0,'rgba(77,243,255,.30)');bg.addColorStop(.55,'rgba(155,123,255,.22)');bg.addColorStop(1,'rgba(255,111,214,.20)');g.fillStyle=bg;g.beginPath();g.arc(cx,cy,r,0,7);g.fill();g.strokeStyle='#a99cff';g.lineWidth=1.5;g.stroke();
  const ringAt=f=>{for(let i=0;i<72;i++){const a=f(i/72*6.2832),b=f((i+1)/72*6.2832),A=P(...a),B=P(...b);line(g,A[0],A[1],B[0],B[1],A[2]<0?'rgba(169,156,255,.6)':'rgba(169,156,255,.2)',1.2)}};
  ringAt(a=>[Math.cos(a),Math.sin(a),0]);ringAt(a=>[Math.cos(a),0,Math.sin(a)]);ringAt(a=>[0,Math.cos(a),Math.sin(a)]);
  const top=P(0,0,1),bot=P(0,0,-1);line(g,top[0],top[1],bot[0],bot[1],'rgba(255,255,255,.35)',1,[3,6]);
  orb(g,top[0],top[1],6,C.cyan);orb(g,bot[0],bot[1],6,C.pink);text(g,'0',top[0],top[1]-22,C.cyan,22,'center',700);text(g,'1',bot[0],bot[1]+24,C.pink,22,'center',700);
  const v=[Math.sin(rad(th))*Math.cos(rad(ph)),Math.sin(rad(th))*Math.sin(rad(ph)),Math.cos(rad(th))],e=P(...v),f=P(v[0],v[1],0),mixc=hue(1-Math.cos(rad(th)/2)**2);
  trail.push(e);if(trail.length>40)trail.shift();for(let i=1;i<trail.length;i++)line(g,trail[i-1][0],trail[i-1][1],trail[i][0],trail[i][1],hue(i/40,i/60),3);
  line(g,cx,cy,f[0],f[1],'rgba(255,255,255,.35)',1.5,[2,6]);line(g,f[0],f[1],e[0],e[1],'rgba(255,255,255,.35)',1.5,[2,6]);
  g.save();g.shadowColor=mixc;g.shadowBlur=22;line(g,cx,cy,e[0],e[1],'#fff',5);g.restore();orb(g,e[0],e[1],11,mixc);
  if(flash>0){g.globalAlpha=flash;g.strokeStyle=mixc;g.lineWidth=4;g.beginPath();g.arc(e[0],e[1],20+(1-flash)*r*1.1,0,7);g.stroke();g.globalAlpha=1}
});
const odds=()=>{const p=Math.round(p0()*100);$('q-p0').textContent=`0: ${p}%`;$('q-p1').textContent=`1: ${100-p}%`;$('q-bar').style.setProperty('--p',p+'%');o.paint()};
[T,F].forEach(i=>i.addEventListener('input',()=>{touched=true;odds()}));
$('q-one').onclick=()=>{touched=true;const p=p0(),b=R()<p?0:1;T.value=b*180;flash=1;odds();$('q-out').textContent=p>.999||p<.001?`${b} again. Once measured, it stays put. Move the arrow to blend it.`:`It chose ${b}. The odds were ${Math.round((b?1-p:p)*100)}%, and the blend is now gone.`};
$('q-many').onclick=()=>{const p=p0();let n=0;for(let i=0;i<100;i++)n+=R()<p;$('q-out').textContent=`${n} came out 0 and ${100-n} came out 1. Each answer is random, but the pattern follows the odds.`};
const mv=e=>{const b=cv.getBoundingClientRect(),r=Math.min(b.width,b.height)*.4;touched=true;T.value=Math.acos(clamp(-(e.clientY-b.top-b.height/2)/r,-1,1))*180/Math.PI;F.value=((e.clientX-b.left)/b.width*360+180)%360;odds()};
cv.addEventListener('pointerdown',e=>{cv.setPointerCapture(e.pointerId);mv(e)});cv.addEventListener('pointermove',e=>{if(cv.hasPointerCapture(e.pointerId))mv(e)});odds()}

// BB84, with an optional intercept-and-resend eavesdropper
{const E=$('bb-eve');let list=[],next=0,sent=0,kept=[],err=0;
const make=()=>{const a=bit(),ba=bit(),bb=bit();let b=a,bs=ba,hit=false;if(E.checked){const be=bit();if(be!==ba){b=bit();bs=be;hit=true}}const r=bb===bs?b:bit();return{a,ba,bb,b,bs,r,hit,eve:E.checked,keep:ba===bb}};
const count=p=>{sent++;if(p.keep){kept.push(p);if(p.a!==p.r)err++}};
const tell=()=>{const n=kept.length,q=n?err/n*100:0,v=$('bb-verdict'),bad=q>11;v.textContent=n<20?'Collecting bits…':bad?'Someone is listening. Throw this key away.':'Nobody is listening. This key is safe to use.';v.className=n<20?'':bad?'bad':'good';$('bb-out').textContent=`${sent.toLocaleString('en')} photons sent, ${n.toLocaleString('en')} bits kept, ${q.toFixed(q&&q<10?1:0)}% of them wrong. Above about 11%, the key can’t be trusted.`};
const bulk=n=>{for(let i=0;i<n;i++)count(make());tell()};
const reset=()=>{list=[];sent=err=0;kept=[];bulk(200);o?.paint()};
const pol=(g,x,y,b,v,l,c,w)=>{const a=rad((b?45:0)+(v?90:0));line(g,x-Math.cos(a)*l,y+Math.sin(a)*l,x+Math.cos(a)*l,y-Math.sin(a)*l,c,w)};
const o=Kit.mount($('bb84'),(g,W,H,t)=>{
  const a=W<480?44:64,b=W-a,y=H*.3,R0=W<480?32:40,mid=W/2;
  if(t>next){next=t+.62;const p=make();p.t=t;list.push(p)}
  const bm=g.createLinearGradient(a,0,b,0);bm.addColorStop(0,'rgba(77,243,255,.5)');bm.addColorStop(1,E.checked?'rgba(255,111,214,.5)':'rgba(155,123,255,.5)');line(g,a,y,b,y,bm,2);
  let la=list[0],lb=null;
  list=list.filter(p=>{const k=(t-p.t)/2.6;if(k<.25)la=p;if(k>.92)lb=p;if(k>=1&&!p.done){p.done=true;count(p);tell()}if(k>1.15)return false;if(k>=1)return true;
    const x=mix(a+R0,b-R0,k),past=p.eve&&x>mid,yy=y+7*Math.sin(k*34),c=past&&p.hit?C.pink:C.cyan;g.save();g.shadowColor=c;g.shadowBlur=24;pol(g,x,yy,past?p.bs:p.ba,past?p.b:p.a,13,c,5);g.restore();g.globalAlpha=.22;orb(g,x,yy,17,c);g.globalAlpha=1;return true});
  const who=(x,n,bs,c)=>{g.save();g.shadowColor=c;g.shadowBlur=24;g.fillStyle='#17104f';g.strokeStyle=c;g.lineWidth=2.5;g.beginPath();g.arc(x,y,R0,0,7);g.fill();g.stroke();g.restore();pol(g,x,y,bs,0,R0*.55,'#fff',3);pol(g,x,y,bs,1,R0*.55,'#fff',3);text(g,n,x,y-R0-20,C.ink,18)};
  who(a,'Alice',la?la.ba:0,C.cyan);who(b,'Bob',(lb||list[0]||{bb:0}).bb,C.violet);if(E.checked)who(mid,'Eve',Math.floor(t/.62)%2,C.pink);
  const n=Math.max(6,Math.min(14,Math.floor((W-90)/40))),ks=kept.slice(-n),s=Math.min(34,(W-78)/n-5),x0=74;
  [['Alice',p=>p.a],['Bob',p=>p.r]].forEach(([l,f],r)=>{const yy=H*.66+r*(s+12);text(g,l,0,yy+s/2,C.soft,16,'left');ks.forEach((p,i)=>{const w=p.a!==p.r;g.save();g.fillStyle=w?C.pink:hue(i/n*.5);if(w){g.shadowColor=C.pink;g.shadowBlur=16}g.beginPath();g.roundRect(x0+i*(s+5),yy,s,s,7);g.fill();g.restore();text(g,f(p),x0+i*(s+5)+s/2,yy+s/2+1,'#0a0626',17,'center',750)})});
  text(g,'Latest bits they kept',0,H*.66-20,C.soft,15,'left');
});
E.addEventListener('input',reset);$('bb-more').onclick=()=>{bulk(200);o.paint()};reset()}

// Entangled photons: chance of agreeing is cos² of the angle between detectors
{const S=$('bell-angle');let n=0,same=0,pairs=[],next=0,seen=[];
const one=()=>{const l=bit(),r=R()<Math.cos(rad(+S.value))**2?l:1-l;return{l,r}},add=p=>{n++;same+=p.l===p.r};
const tell=()=>{const e=Math.round(Math.cos(rad(+S.value))**2*100);$('bell-deg').textContent=S.value+'°';$('bell-verdict').textContent=`${Math.round(same/n*100)}% of pairs agree`;$('bell-verdict').className=same===n?'good':'';$('bell-out').textContent=`Measured over ${n.toLocaleString('en')} pairs. Quantum theory predicts ${e}%.`};
const reset=()=>{n=same=0;pairs=[];seen=[];for(let i=0;i<400;i++){const p=one();add(p);if(i>391)seen.push(p)}tell();o?.paint()};
const o=Kit.mount($('bell'),(g,W,H,t)=>{
  const cx=W/2,y=H*.4,d=W*.37,r=Math.min(44,W*.09),col=b=>b?C.pink:C.cyan;
  if(t>next){next=t+1.5;pairs.push({...one(),t})}
  const tw=[];for(const s of[-1,1]){g.beginPath();for(let x=0;x<=d-r;x+=4){const yy=y+Math.sin(x*.06-t*5)*7*s*(1-x/d*.4);x?g.lineTo(cx+s*x,yy):g.moveTo(cx,yy)}g.strokeStyle=hue(s<0?.1:.9,.5);g.lineWidth=2;g.stroke()}
  let hl=null;pairs=pairs.filter(p=>{const k=(t-p.t)/1.5;if(k>=1&&!p.done){p.done=true;add(p);seen.push(p);seen=seen.slice(-8);tell()}if(k>=1&&k<1.8)hl=p;if(k>1.8)return false;
    if(k<1){for(const s of[-1,1]){const x=cx+s*(d-r)*k;for(let i=5;i;i--){g.globalAlpha=.12*(6-i);orb(g,x-s*i*5,y,8-i,C.violet)}g.globalAlpha=1;orb(g,x,y,9,'#fff')}}return true});
  orb(g,cx,y,13+2*Math.sin(t*5),C.violet);
  [[-1,0,'l'],[1,+S.value,'r']].forEach(([s,a,q])=>{const x=cx+s*d,c=hl?col(hl[q]):'#a99cff';g.save();g.shadowColor=c;g.shadowBlur=hl?34:12;g.fillStyle='#17104f';g.strokeStyle=c;g.lineWidth=3;g.beginPath();g.arc(x,y,r,0,7);g.fill();g.stroke();g.restore();const e=rad(90-a);for(let i=-2;i<3;i++){const ox=Math.sin(e)*i*r*.28,oy=Math.cos(e)*i*r*.28,l=Math.sqrt(1-(i*.28)**2)*r*.82;line(g,x+ox-Math.cos(e)*l,y+oy+Math.sin(e)*l,x+ox+Math.cos(e)*l,y+oy-Math.sin(e)*l,c,2)}text(g,a+'°',x,y-r-20,C.ink,17)});
  const m=8,sz=Math.min(30,W/11),x0=cx-m*(sz+8)/2;seen.forEach((p,i)=>{const x=x0+i*(sz+8)+sz/2,y1=H*.76,ok=p.l===p.r;line(g,x,y1,x,y1+sz+8,ok?C.mint:'rgba(255,255,255,.25)',2);orb(g,x,y1,sz*.36,col(p.l));orb(g,x,y1+sz+8,sz*.36,col(p.r))});
});
S.addEventListener('input',reset);reset()}
}
