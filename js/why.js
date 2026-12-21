// The wire: your message crosses the network one letter at a time, encrypted with real AES-256-GCM.
{
const {C,mix,orb,text,line,hue,hex,enc}=Kit,msg=document.getElementById('why-msg'),sw=document.getElementById('why-on'),out=document.getElementById('why-out');
const key=Kit.rand(32),nonce=Kit.rand(12);let chars=[],ci='',k=1;
const o=Kit.mount(document.getElementById('wire'),(g,W,H,t)=>{
  k+=((sw.checked?1:0)-k)*(Kit.still?1:.1);
  const y=H*.36,a=Math.max(46,W*.1),b=W-a,m=W/2,l=a+Math.max(34,W*.07),r=b-Math.max(34,W*.07),col=sw.checked?C.cyan:C.pink;
  const gr=g.createLinearGradient(a,0,b,0);gr.addColorStop(0,C.cyan);gr.addColorStop(.5,C.violet);gr.addColorStop(1,C.pink);
  g.globalAlpha=.35;line(g,a,y,b,y,gr,2);g.globalAlpha=1;
  if(k>.02){g.globalAlpha=k;g.fillStyle='rgba(77,243,255,.09)';g.beginPath();g.roundRect(l,y-30,r-l,60,30);g.fill();g.strokeStyle='rgba(77,243,255,.6)';g.lineWidth=1.5;g.stroke();
    for(const x of[l,r]){orb(g,x,y,13,C.violet);g.strokeStyle='#fff';g.lineWidth=2.5;g.beginPath();g.arc(x,y-3,4.5,Math.PI,0);g.stroke();g.fillStyle='#fff';g.fillRect(x-6,y-3,12,9)}g.globalAlpha=1}
  const gap=W<560?19:27,span=Math.max(b-a+gap*2,chars.length*gap+90);
  chars.forEach((c,i)=>{const x=b+gap-((i*gap-t*62)%span+span)%span;if(x<a||x>b)return;const hid=sw.checked&&x>l&&x<r,yy=y+5*Math.sin(x*.03+t*2),mid=Math.exp(-(((x-m)/46)**2));
    g.save();g.shadowColor=hid?C.cyan:sw.checked?C.violet:C.pink;g.shadowBlur=10+mid*14;text(g,hid?ci[i%ci.length]:c,x,yy,hid?'#b8faff':sw.checked?'#fff':'#ffd0f2',(W<560?17:22)+mid*7,'center',700);g.restore()});
  // tap and eavesdropper
  const ey=H*.8;line(g,m,y+34,m,ey-26,col,2,[3,8],-t*26);
  g.save();g.shadowColor=col;g.shadowBlur=18;g.strokeStyle=col;g.lineWidth=3;g.beginPath();g.moveTo(m-30,ey);g.quadraticCurveTo(m,ey-30,m+30,ey);g.quadraticCurveTo(m,ey+30,m-30,ey);g.stroke();g.restore();orb(g,m+7*Math.sin(t*1.3),ey,7,col);
  text(g,'Eavesdropper',m+44,ey,C.soft,16,'left');
  for(const[x,s]of[[a,'You'],[b,'Friend']]){g.fillStyle='#0d0a2c';g.strokeStyle=gr;g.lineWidth=2.5;g.beginPath();g.roundRect(x-19,y-32,38,64,9);g.fill();g.stroke();g.fillStyle=hue(x/W,.35);g.fillRect(x-12,y-22,24,38);text(g,s,x,y+52,C.ink,17)}
});
const set=()=>{const v=msg.value||' ';chars=[...v];ci=hex(Noble.gcm(key,nonce).encrypt(enc(v)));out.textContent=sw.checked?ci:v;out.className=sw.checked?'':'bad';o.paint()};
msg.addEventListener('input',set);sw.addEventListener('input',set);set();
}
