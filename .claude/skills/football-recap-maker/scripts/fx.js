// Comedy layer: 2D effects, the "space" gag and real-footage inserts. All times: t = 0-1 of the shot, d = seconds.
const cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),lerp=(a,b,t)=>a+(b-a)*t,out=t=>1-(1-t)**3,rnd=s=>{const x=Math.sin(s*127.1+311.7)*43758.5453;return x-Math.floor(x)};
const W=1080,H=1920;
const back=t=>{const c=1.7;return 1+(c+1)*(t-1)**3+c*(t-1)**2};
const emo=(g,e,x,y,s,r=0,a=1)=>{g.save();g.globalAlpha=a;g.translate(x,y);g.rotate(r);g.font=`${s}px "Noto Color Emoji"`;g.textAlign='center';g.textBaseline='middle';g.fillStyle='#000';g.fillText(e,0,0);g.restore()};
const T=(g,s,x,y,f,c,al='center')=>{g.font=`800 ${f}px Kanit`;g.textAlign=al;g.textBaseline='middle';g.fillStyle=c;g.fillText(s,x,y)};
export const SFX={zoom:'vine',fry:'vine',bw:'sad',shades:'horn',dialog:'error',chat:'ping',circle:'pop',strip:'pop',emoji:'pop',rain:null};
// whole-picture effects, drawn before the graphics
export function post(cv,tmp,sh,u,HP){
 const g=cv.getContext('2d'),X=tmp.getContext('2d');
 for(const f of sh.fx||[]){const q=(u-f.t)*sh.dur,d=f.d??99;if(q<0||q>=d)continue;
  if(f.k=='zoom'||f.k=='fry'){X.drawImage(cv,0,0);const h=HP[f.id]||[f.x??W/2,f.y??H*.42],k=1+((f.s||1.7)-1)*out(cl(q/.12)),sk=Math.max(0,1-q*2.5)*26,cx=h[0]+(f.dx||0),cy=h[1]+(f.dy||0),p=cl(q/.12);
   g.save();if(f.k=='fry')g.filter='saturate(2.6) contrast(1.5) brightness(1.08)';g.translate(lerp(cx,W/2,p)+Math.sin(q*90)*sk,lerp(cy,H*.42,p)+Math.cos(q*77)*sk);g.scale(k,k);
   // keep the picture edges outside the frame
   const l=cl(cx,W/2/k,W-W/2/k),t=cl(cy,H*.42/k,H-H*.58/k);g.drawImage(tmp,-lerp(cx,l,p),-lerp(cy,t,p));g.restore();
   f._m=[k,l,t]}
  if(f.k=='bw'){X.drawImage(cv,0,0);g.save();g.filter=`grayscale(${.6*cl(q*4)}) brightness(1.35)`;g.drawImage(tmp,0,0);g.restore();g.strokeStyle='rgba(210,225,255,.33)';g.lineWidth=4;for(let i=0;i<90;i++){const x=rnd(i)*1300-100,y=((rnd(i+.5)*2200+q*2300)%2200)-150;g.beginPath();g.moveTo(x,y);g.lineTo(x-14,y+90);g.stroke()}}}}
const headAt=(sh,HP,id)=>{const h=HP[id];if(!h)return null;const z=(sh.fx||[]).find(f=>f._m&&f._on);if(!z)return h;const[k,l,t]=z._m;return[(h[0]-l)*k+W/2,(h[1]-t)*k+H*.42,h[2]*k]};
export function overlay(g,sh,u,Tm,HP){
 for(const f of sh.fx||[]){const q=(u-f.t)*sh.dur;f._on=(f.k=='zoom'||f.k=='fry')&&q>=0&&q<(f.d??99)}
 for(const f of sh.fx||[]){const q=(u-f.t)*sh.dur,d=f.d??99;if(q<0||q>=d)continue;const p=cl(q/.22),b=back(p),h=f.id&&headAt(sh,HP,f.id);
  if(f.k=='emoji'){const x=(h?h[0]:0)+(f.x||0),y=(h?h[1]:0)+(f.y||0);emo(g,f.e,x+(f.vx||0)*q,y+(f.vy||0)*q,(f.size||200)*b,(f.r||0)+Math.sin(Tm*9)*.09+(f.spin||0)*q)}
  if(f.k=='rain')for(let i=0;i<(f.n||26);i++){const y=-200-rnd(i+.4)*1300+q*(900+rnd(i)*700);emo(g,f.e,rnd(i+.8)*W,y,80+rnd(i+.2)*90,Math.sin(q*4+i)*.5)}
  if(f.k=='strip'){g.save();g.translate(W/2,f.y||470);g.scale(b,b);let z=f.size||66;g.font=`800 ${z}px Kanit`;const w0=g.measureText(f.text).width;if(w0>900)z*=900/w0;g.font=`800 ${z}px Kanit`;const w=g.measureText(f.text).width+56;g.fillStyle='#fff';g.beginPath();g.roundRect(-w/2,-z*.82,w,z*1.64,18);g.fill();T(g,f.text,0,3,z,'#0c0f14');g.restore()}
  if(f.k=='circle'&&h){const r=(f.r||150),n=cl(q/.3),x=h[0]+(f.x||0),y=h[1]+(f.y||0);g.save();g.strokeStyle='#ff1d1d';g.lineCap='round';g.lineWidth=17;g.beginPath();for(let i=0;i<=60*n;i++){const a=i/60*6.7-1,rr=r*(1+.035*Math.sin(i*.4));g.lineTo(x+Math.cos(a)*rr,y+Math.sin(a)*rr*1.05)}g.stroke();if(q>.3){const s=f.side||-1,j=Math.sin(Tm*14)*14;const ax=x+s*(r+40+j),ay=y-r*.55;g.lineWidth=26;g.beginPath();g.moveTo(ax+s*190,ay-150);g.lineTo(ax,ay);g.moveTo(ax+s*88,ay+4);g.lineTo(ax,ay);g.lineTo(ax+s*18,ay-92);g.stroke()}g.restore()}
  if(f.k=='shades'&&h){const s=h[2]*2.3,y=lerp(-200,h[1]-h[2]*.22,out(cl(q/.55))),x=h[0],c=s/16,M=['1111111111111111','.111111..111111.','.11w111..11w111.','..1111....1111..'];g.save();g.translate(x,y);M.forEach((r,j)=>[...r].forEach((v,i)=>{if(v=='.')return;g.fillStyle=v=='w'?'#fff':'#0a0a0a';g.fillRect((i-8)*c,(j-1.5)*c,c+1,c+1)}));g.restore()}
  if(f.k=='dialog'){g.save();g.translate(W/2,f.y||640);g.scale(b,b);const w=860,hh=330;g.shadowColor='rgba(0,0,0,.55)';g.shadowBlur=40;g.fillStyle='#ece9d8';g.fillRect(-w/2,-hh/2,w,hh);g.shadowBlur=0;const gr=g.createLinearGradient(-w/2,0,w/2,0);gr.addColorStop(0,'#0a3fc4');gr.addColorStop(1,'#3f8cf3');g.fillStyle=gr;g.fillRect(-w/2,-hh/2,w,74);T(g,f.title,-w/2+24,-hh/2+40,42,'#fff','left');g.fillStyle='#e0412f';g.fillRect(w/2-68,-hh/2+10,56,54);T(g,'X',w/2-40,-hh/2+39,40,'#fff');emo(g,f.e||'❌',-w/2+100,-4,110);let z=50;g.font=`800 ${z}px Kanit`;while(Math.max(...f.text.map(s=>g.measureText(s).width))>w-230)g.font=`800 ${--z}px Kanit`;f.text.forEach((s,i)=>T(g,s,-w/2+185,-22+(i-(f.text.length-1)/2)*62,z,'#14171c','left'));g.fillStyle='#fff';g.strokeStyle='#5b6b8c';g.lineWidth=4;g.beginPath();g.rect(-120,hh/2-78,240,58);g.fill();g.stroke();T(g,f.btn||'OK',0,hh/2-47,38,'#14171c');g.restore()}
  if(f.k=='chat'){g.save();f.msgs.forEach((m,i)=>{const mq=q-(m[2]||i*.45);if(mq<0)return;const k=back(cl(mq/.2)),me=m[0]=='me';g.save();g.font='800 56px Kanit';const w=g.measureText(m[1]).width+70,x=me?W-70-w:70,y=(f.y||400)+i*128;g.translate(me?x+w:x,y);g.scale(k,k);g.fillStyle=me?'#25d366':'#fff';g.beginPath();g.roundRect(me?-w:0,0,w,106,30);g.fill();T(g,m[1],me?-w/2:w/2,56,56,'#0c0f14');g.restore()});g.restore()}}}
export function space(g,sh,u,Tm){
 const q=u*sh.dur,gr=g.createLinearGradient(0,0,0,H);gr.addColorStop(0,'#04040f');gr.addColorStop(1,'#141a4a');g.fillStyle=gr;g.fillRect(0,0,W,H);
 for(let i=0;i<170;i++){g.fillStyle=`rgba(255,255,255,${.35+.65*Math.abs(Math.sin(Tm*3+i))})`;const s=2+rnd(i+.1)*5;g.fillRect(rnd(i)*W,(rnd(i+.5)*2100+q*160*(1+rnd(i+.7)))%2000-40,s,s)}
 emo(g,'🌍',W*.5,H+240+q*120,1150-q*120,q*.12);emo(g,'🌕',880,430,230);
 const y=lerp(1500,690,out(cl(u*1.6))),x=lerp(420,560,u);
 g.save();g.globalCompositeOperation='lighter';for(let i=0;i<26;i++){const yy=y+i*26,r=95-i*2.9,c=g.createRadialGradient(x-i*3,yy,0,x-i*3,yy,r);c.addColorStop(0,'rgba(255,190,70,.4)');c.addColorStop(1,'rgba(255,60,10,0)');g.fillStyle=c;g.fillRect(x-i*3-r,yy-r,2*r,2*r)}g.restore();
 emo(g,'⚽',x,y,250,q*5);emo(g,'🛰️',lerp(-150,330,out(u)),470,220,q*.4);if(q>.7)emo(g,'🧑‍🚀',lerp(1250,850,out(cl((q-.7)/.5))),1120,300,Math.sin(Tm*4)*.2);if(q>1.3)emo(g,'👋',690,1060,130*back(cl((q-1.3)/.2)),Math.sin(Tm*16)*.4)}
const imgs={};
export async function load(sh,u){const f=sh.footage;if(!f)return;const n=1+Math.floor(((f.from||0)+u*sh.dur*(f.speed||1))*30),src=`/f/${f.src}/${String(n).padStart(4,'0')}.jpg`;const im=new Image();im.src=src;try{await im.decode()}catch{throw Error('footage frame missing: '+src)}imgs[sh.i]=im}
export function footage(g,sh,u){const im=imgs[sh.i],f=sh.footage,z=(f.zoom||1)*(1+.06*u),k=Math.max(W/im.width,H/im.height)*z,w=im.width*k,h=im.height*k;g.fillStyle='#000';g.fillRect(0,0,W,H);g.drawImage(im,(W-w)*(f.x??.5),(H-h)*(f.y??.5),w,h)}
