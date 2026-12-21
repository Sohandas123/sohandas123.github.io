// Plug-in tools. AES, SHA-256, ML-KEM and ML-DSA come from the noble libraries.
{
const {C,hex,enc,rand,strip,seg,mix,text,line,orb,cells}=Kit,$=i=>document.getElementById(i),el=(t,p={},...k)=>{const e=Object.assign(document.createElement(t),p);e.append(...k);return e};
const strips=new Set();addEventListener('resize',()=>strips.forEach(c=>c.isConnected?c._paint?.():strips.delete(c)));

// 1. Encryption chain
const caesar=(b,n)=>b.map(v=>{const a=v>64&&v<91?65:v>96&&v<123?97:0;return a?(v-a+n+26)%26+a:v}),pad=rand(8192),xor=b=>b.map((v,i)=>v^pad[i%pad.length]),key=rand(32),non=rand(12);
const b64=b=>enc(btoa(String.fromCharCode(...b))),ub64=b=>Uint8Array.from(atob(String.fromCharCode(...b)),c=>c.charCodeAt(0)),unhex=b=>Uint8Array.from(String.fromCharCode(...b).match(/../g)||[],h=>parseInt(h,16));
const M={
  caesar:{n:'Caesar shift',c:'#ffa3e4',d:'Moves each letter 3 places. Broken by hand.',f:b=>caesar(b,3),u:b=>caesar(b,-3)},
  otp:{n:'One-time pad',c:'#ff6fd6',d:'Mixes in a random key as long as the message. Unbreakable if the key is never reused.',f:xor,u:xor},
  aes:{n:'AES-256-GCM',c:'#b79dff',d:'Today’s workhorse. Hides the message and detects changes.',f:b=>Noble.gcm(key,non).encrypt(b),u:b=>Noble.gcm(key,non).decrypt(b)},
  sha:{n:'SHA-256',c:'#6dffbd',d:'A 32-byte fingerprint of anything. One way only.',f:b=>Noble.sha256(b)},
  b64:{n:'Base64',c:'#7fd8ff',d:'Rewrites bytes as safe letters. This hides nothing.',f:b64,u:ub64},
  hex:{n:'Hex',c:'#4df3ff',d:'Two characters per byte. Also hides nothing.',f:b=>enc(hex(b)),u:unhex}};
const sets={'Ancient Rome':['caesar'],'Perfect secrecy':['otp','hex'],'A modern message':['aes','b64'],'A fingerprint':['sha','hex']};
let chain=['caesar','aes','b64'],drag=null;const box=$('chain'),msg=$('pipe-msg');
const show=b=>{try{const s=new TextDecoder('utf-8',{fatal:true}).decode(b);if(!/[\x00-\x1f\x7f-\x9f]/.test(s))return s}catch{}const h=hex(b.slice(0,96));return b.length>96?h+'…':h};
const run=()=>{let b=enc(msg.value);const outs=chain.map(id=>b=M[id].f(b));
  [...box.children].forEach((li,i)=>{if(!outs[i])return;li.querySelector('.txt').textContent=show(outs[i]);li.querySelector('.size').textContent=`${outs[i].length} bytes`;const c=li.querySelector('canvas');strip(c,outs[i].slice(0,120));strips.add(c)});
  const r=$('back');r.replaceChildren();
  if(!chain.length)r.append('Nothing is protecting this message yet.');
  else if(chain.includes('sha'))r.append(el('b',{className:'bad',textContent:'No way back'}),'SHA-256 keeps only a fingerprint, so nobody can recover the message from it, not even you.');
  else{let x=outs.at(-1);[...chain].reverse().forEach(id=>x=M[id].u(x));r.append(el('b',{className:'good',textContent:'Run in reverse, with the keys'}),new TextDecoder().decode(x))}};
const draw=()=>{box.replaceChildren(...(chain.length?chain.map((id,i)=>{const m=M[id],b=(t,l,f,off)=>{const e=el('button',{type:'button',textContent:t,disabled:!!off});e.setAttribute('aria-label',`${l} ${m.n}`);e.onclick=f;return e};
  const li=el('li',{draggable:true},el('div',{},el('b',{textContent:m.n}),el('small',{textContent:m.d})),el('div',{className:'out'},el('canvas'),el('span',{className:'txt'}),el('small',{className:'size'})),
    el('div',{className:'act'},b('↑','Move up',()=>{[chain[i-1],chain[i]]=[chain[i],chain[i-1]];draw()},!i),b('×','Remove',()=>{chain.splice(i,1);draw()})));
  li.style.setProperty('--c',m.c);li.ondragstart=e=>{drag={i};e.dataTransfer.setData('text/plain',m.n)};return li}):[el('li',{className:'none',textContent:'The chain is empty. Click a module to plug it in.'})]));run()};
const add=(id,at=chain.length)=>{if(chain.length>=6)chain.shift(),at=Math.max(0,at-1);chain.splice(at,0,id);draw()};
for(const[id,m]of Object.entries(M)){const b=el('button',{type:'button',textContent:m.n,draggable:true});b.style.setProperty('--c',m.c);b.onclick=()=>add(id);b.ondragstart=e=>{drag={id};e.dataTransfer.setData('text/plain',m.n)};$('shelf').append(b)}
for(const[n,v]of Object.entries(sets)){const b=el('button',{type:'button',textContent:n});b.onclick=()=>{chain=[...v];draw()};$('presets').append(b)}
box.ondragover=e=>{if(drag){e.preventDefault();box.classList.add('over')}};box.ondragleave=()=>box.classList.remove('over');addEventListener('dragend',()=>{drag=null;box.classList.remove('over')});
box.ondrop=e=>{e.preventDefault();if(!drag)return;let at=[...box.children].findIndex(l=>{const r=l.getBoundingClientRect();return e.clientY<r.top+r.height/2});if(at<0)at=chain.length;
  if(drag.id)add(drag.id,at);else{const[x]=chain.splice(drag.i,1);chain.splice(at>drag.i?at-1:at,0,x);draw()}drag=null;box.classList.remove('over')};
msg.addEventListener('input',run);draw();

// 2. ML-KEM-768 exchange
let K=null,t0=null,ready=false;const tam=$('kem-tamper');
const kem=Kit.mount($('kem'),(g,W,H,t)=>{
  if(!K)return;t0??=t;const p=Kit.still?9:t-t0,small=W<560,gw=small?W*.24:Math.min(190,W*.2),lx=small?W*.17:W*.16,rx=W-lx,y=H*.4;
  const bg=g.createLinearGradient(lx,0,rx,0);bg.addColorStop(0,C.cyan);bg.addColorStop(1,C.pink);g.globalAlpha=.4;line(g,lx,y,rx,y,bg,2,[2,9],-t*18);g.globalAlpha=1;
  text(g,'Your device',lx,18,C.ink,17);text(g,'Server',rx,18,C.ink,17);
  const block=(b,cols,x,lit,lab,c)=>{const h=Math.ceil(b.length/cols)*gw/cols;g.save();g.shadowColor=c;g.shadowBlur=26;g.fillStyle='#07051a';g.fillRect(x-gw/2-5,y-h/2-5,gw+10,h+10);g.restore();cells(g,b,x-gw/2,y-h/2,gw,cols,lit);text(g,lab,x,y+h/2+20,c,small?13:15)};
  if(p<3.1)block(K.pk,37,mix(lx,rx,seg(p,1.1,2.7)),seg(p,0,1),'Public key',C.cyan);
  if(p>=3.1&&p<6)block(K.ct,34,mix(rx,lx,seg(p,4,5.6)),seg(p,3.1,3.9),tam.checked&&p>4.8?'Damaged ciphertext':'Ciphertext',C.violet);
  const s=(b,x,a)=>{if(a<=0)return;const c=K.ok?C.mint:C.pink,w=gw*.9,h=w/2;g.globalAlpha=a;g.save();g.shadowColor=c;g.shadowBlur=30*a;g.strokeStyle=c;g.lineWidth=2.5;g.fillStyle='#07051a';g.beginPath();g.roundRect(x-w/2-9,y-h/2-9,w+18,h+18,10);g.fill();g.stroke();g.restore();cells(g,b,x-w/2,y-h/2,w,8);text(g,'Shared secret',x,y+h/2+28,c,small?13:15);g.globalAlpha=1};
  s(K.s1,lx,seg(p,6,6.9));s(K.s2,rx,seg(p,6,6.9));
  const step=p<1?'1. Your device makes a key pair':p<3.1?'2. The public key travels in the open':p<4?'3. The server hides a secret inside a ciphertext':p<6?'4. Only your private key can open it':K.ok?'Both sides now hold the same 32 bytes':'The two secrets no longer match';
  text(g,step,W/2,H-22,p<6?C.ink:K.ok?C.mint:C.pink,small?15:19,'center',650);
  if(p>6){const e=(p-6)%2.4/2.4;for(const x of[lx,rx]){g.strokeStyle=K.ok?C.mint:C.pink;g.globalAlpha=.5*(1-e);g.lineWidth=2;g.beginPath();g.arc(x,y,gw*(.56+e*.14),0,7);g.stroke()}g.globalAlpha=1}
  if(!ready&&p>6){ready=true;tell()}
});
const tell=()=>{$('kem-verdict').textContent=K.ok?'The secrets match':'The secrets don’t match, so the connection fails safely';$('kem-verdict').className=K.ok?'good':'bad';$('kem-out').textContent=`Public key ${K.pk.length.toLocaleString('en')} bytes, ciphertext ${K.ct.length.toLocaleString('en')} bytes, secret 32 bytes. The maths took ${K.ms<1?'under 1':Math.round(K.ms)} ms on your device.`};
const go=()=>{const N=Noble.ml_kem768,a=performance.now(),k=N.keygen(),e=N.encapsulate(k.publicKey),ct=e.cipherText.slice();if(tam.checked)ct[500]^=1;const s1=N.decapsulate(ct,k.secretKey);
  K={pk:k.publicKey,ct,s1,s2:e.sharedSecret,ms:performance.now()-a,ok:hex(s1)===hex(e.sharedSecret)};t0=null;ready=Kit.still;$('kem-verdict').textContent='Exchanging…';$('kem-verdict').className='';$('kem-out').textContent='';if(Kit.still)tell();kem.paint()};
$('kem-run').onclick=go;tam.addEventListener('input',go);
new IntersectionObserver(([e],o)=>{if(e.isIntersecting){o.disconnect();go()}},{threshold:.4}).observe($('kem'));

// 3. ML-DSA-65 signature
{const D=Noble.ml_dsa65;let k=null,sig=null;const inp=$('sig-msg'),v=$('sig-verdict'),o=$('sig-out');
const check=()=>{if(!sig)return;const ok=D.verify(sig,enc(inp.value),k.publicKey);v.textContent=ok?'Valid signature':'Invalid: the message was changed';v.className=ok?'good':'bad';o.textContent=ok?`Signed with ${sig.length.toLocaleString('en')} bytes, drawn above. Now edit the message.`:'Anyone with the public key can see this isn’t what was signed. Undo your change or sign again.'};
const sign=()=>{k??=D.keygen();sig=D.sign(enc(inp.value),k.secretKey);strip($('sig-bytes'),sig);strips.add($('sig-bytes'));check()};
$('sig-run').onclick=sign;inp.addEventListener('input',check);
new IntersectionObserver(([e],ob)=>{if(e.isIntersecting){ob.disconnect();sign()}}).observe(inp)}

// 4. Shamir's Secret Sharing over GF(256), any 3 of 5
{const mul=(a,b)=>{let r=0;while(b){if(b&1)r^=a;a=a<<1^(a&128?0x11b:0);b>>=1}return r},inv=a=>{let r=1;for(let i=0;i<254;i++)r=mul(r,a);return r};
const inp=$('sss-msg'),on=new Set([1,3]);let sh=[];
const split=()=>{const b=enc(inp.value||' '),p=rand(b.length),q=rand(b.length);sh=[1,2,3,4,5].map(x=>b.map((v,i)=>v^mul(p[i],x)^mul(q[i],mul(x,x))));paint()};
const btns=[1,2,3,4,5].map(x=>{const b=el('button',{type:'button'},el('canvas'),`Share ${x}`);b.onclick=()=>{on.has(x)?on.delete(x):on.add(x);paint()};$('shares').append(b);return b});
const paint=()=>{btns.forEach((b,i)=>{b.setAttribute('aria-pressed',on.has(i+1));const c=b.querySelector('canvas');strip(c,sh[i]);strips.add(c)});
  const xs=[...on],v=$('sss-verdict'),o=$('sss-out');
  if(!xs.length){v.textContent='Choose some shares';v.className='';o.textContent='';return}
  const r=sh[0].map((_,i)=>xs.reduce((s,x)=>s^mul(sh[x-1][i],xs.reduce((l,z)=>z===x?l:mul(l,mul(z,inv(z^x))),1)),0)),ok=xs.length>2;
  v.textContent=ok?`${xs.length} shares: recovered`:`${xs.length} share${xs.length>1?'s':''}: only noise`;v.className=ok?'good':'bad';o.textContent=ok?new TextDecoder().decode(r):hex(r)};
inp.addEventListener('input',split);split()}
}
