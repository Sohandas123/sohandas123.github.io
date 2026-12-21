// Expertise map: the chosen area opens in the middle, the others circle it.
{
const {C,mix,orb,text,line,hue}=Kit,btn=[...document.querySelectorAll('#areas button')];
const A=[['Post-quantum',['liboqs','OpenSSL','OpenVPN','BoringSSL','Chromium','NGINX','Lattices']],['Protocols',['Schnorr proofs','ECDH','Shamir’s sharing','Key distribution','MPC','C','Rust']],['Mathematics',['Pure maths','Probability','Statistics','Cryptanalysis','Quantum cryptology','Homomorphic encryption','SageMath']],['Systems',['Raspberry Pi','React','Electron','Node.js','PostgreSQL','Redis','Linux','Python']],['Testing',['Wireshark','Burp Suite','ZAP','Aircrack-ng','SQL injection']]];
let cur=0,held=false,since=0;const s=A.map((_,i)=>({k:i?0:1,x:0,y:0}));
const o=Kit.mount(document.getElementById('map'),(g,W,H,t,dt)=>{
  if(!held&&!Kit.still&&(since+=dt)>5){pick((cur+1)%A.length)}
  const cx=W/2,cy=H/2,small=W<480;
  const bg=g.createRadialGradient(cx,cy,10,cx,cy,Math.min(W,H)*.52);bg.addColorStop(0,'rgba(155,123,255,.28)');bg.addColorStop(1,'rgba(155,123,255,0)');g.fillStyle=bg;g.fillRect(0,0,W,H);
  A.forEach(([n,it],i)=>{const q=s[i],a=i/A.length*Math.PI*2+t*.06-1.2;q.k+=((i===cur?1:0)-q.k)*(Kit.still?1:.07);
    q.x=mix(cx+Math.cos(a)*W*.42,cx,q.k);q.y=mix(cy+Math.sin(a)*H*.43,cy,q.k)});
  A.forEach(([,it],i)=>{const q=s[i],h=i/4;if(i!==cur)line(g,q.x,q.y,cx,cy,hue(h,.22),1);
    const n=it.length,pts=it.map((_,j)=>{const a=j/n*Math.PI*2-Math.PI/2+.12*Math.sin(t*.5+j),rr=.88+.12*Math.sin(t*.7+j*2.1);return[q.x+Math.cos(a)*mix(20,W*(small?.33:.34),q.k)*rr,q.y+Math.sin(a)*mix(20,H*.36,q.k)*rr]});
    pts.forEach((p,j)=>{line(g,q.x,q.y,...p,hue(h,.25+.35*q.k),1+q.k);if(q.k>.4){line(g,...p,...pts[(j+2)%n],hue(j/n,.22*q.k),1);const f=(t*.45+j/n)%1;g.globalAlpha=q.k;orb(g,mix(q.x,p[0],f),mix(q.y,p[1],f),2.6,'#fff');g.globalAlpha=1}});
    pts.forEach((p,j)=>orb(g,...p,mix(2.6,8,q.k),q.k>.4?hue(j/(n-1)):hue(h,.8)));
    orb(g,q.x,q.y,mix(8,small?30:40,q.k),q.k>.5?'#2b1f86':hue(h));
    if(q.k>.6){g.globalAlpha=(q.k-.6)/.4;g.strokeStyle=hue(h);g.lineWidth=2.5;g.beginPath();g.arc(q.x,q.y,small?30:40,0,7);g.stroke();g.globalAlpha=1}});
  const q=s[cur];if(q.k>.5){g.globalAlpha=(q.k-.5)*2;const it=A[cur][1],n=it.length,px=small?14:17;
    it.forEach((w,j)=>{const a=j/n*Math.PI*2-Math.PI/2+.12*Math.sin(t*.5+j),rr=.88+.12*Math.sin(t*.7+j*2.1);let x=q.x+Math.cos(a)*mix(20,W*(small?.33:.34),q.k)*rr,y=q.y+Math.sin(a)*mix(20,H*.36,q.k)*rr+23;
      g.font=`650 ${px}px Archivo,Arial`;const hw=g.measureText(w).width/2+4;x=Kit.clamp(x,hw,W-hw);g.shadowColor='#07051a';g.shadowBlur=8;text(g,w,x,y,C.ink,px,'center',650);g.shadowBlur=0});
    text(g,A[cur][0],q.x,q.y+(small?46:58),C.soft,small?13:15);g.globalAlpha=1}
},8);
function pick(i){cur=i;since=0;btn.forEach((b,j)=>{b.classList.toggle('on',j===i);b.setAttribute('aria-pressed',j===i)});o?.paint()}
btn.forEach((b,i)=>b.addEventListener('click',()=>{held=true;pick(i)}));setTimeout(()=>pick(0));
}
