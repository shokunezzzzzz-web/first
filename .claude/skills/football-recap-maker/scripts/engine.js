import * as THREE from 'three';
const W=1080,H=1920,S=window.RS||.75;
const cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),lerp=(a,b,t)=>a+(b-a)*t,ease=t=>t*t*(3-2*t),out=t=>1-(1-t)**3;
const rnd=s=>{const x=Math.sin(s*127.1+311.7)*43758.5453;return x-Math.floor(x)};
const seg=(k,t)=>{if(t<=k[0][0])return[k[0],k[0],0];for(let i=1;i<k.length;i++)if(t<=k[i][0])return[k[i-1],k[i],(t-k[i-1][0])/(k[i][0]-k[i-1][0]||1)];const l=k[k.length-1];return[l,l,0]};
const at=(k,t,e)=>{const[a,b,u]=seg(k,t),v=e?ease(u):u;return a.slice(1).map((x,i)=>typeof x=='number'?lerp(x,b[i+1]??x,v):x)};
const ballAt=(k,t)=>{const[a,b,u]=seg(k,t);const h=b[4]||0;return[lerp(a[1],b[1],u),lerp(a[2],b[2],u)+(a===b?0:h*4*u*(1-u)),lerp(a[3],b[3],u)]};
let clip,tm,shots,R,scene,cam,ctx,cv,ball,players={},cards={},sun,crowd=[];
const tex=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return t};
const std=(color,o={})=>new THREE.MeshStandardMaterial({color,roughness:.75,...o});

function world(){
 scene=new THREE.Scene();scene.background=new THREE.Color('#0b1526');scene.fog=new THREE.Fog('#0b1526',70,170);
 scene.add(new THREE.HemisphereLight('#dfeaff','#3f6b45',1.7));
 sun=new THREE.DirectionalLight('#fff6e4',2.6);sun.position.set(-22,42,30);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);
 Object.assign(sun.shadow.camera,{left:-26,right:26,top:26,bottom:-26,near:5,far:110});sun.shadow.bias=-.0006;sun.shadow.normalBias=.03;sun.shadow.radius=3;scene.add(sun,sun.target);
 const pitch=tex(2048,2048,(c,w)=>{const m=w/90,X=x=>(x+45)*m,Z=z=>(z+10)*m;
  for(let i=0;i<18;i++){c.fillStyle=i%2?'#3a8a3e':'#2f7a36';c.fillRect(0,i*5*m,w,5*m+1)}
  for(let i=0;i<60000;i++){c.fillStyle=rnd(i)>.5?'rgba(255,255,200,.05)':'rgba(0,30,0,.08)';c.fillRect(rnd(i+.3)*w,rnd(i+.7)*w,2,5)}
  c.strokeStyle='#f3f7ef';c.lineWidth=.13*m;const r=(a,b,d,e)=>c.strokeRect(X(a),Z(b),(d-a)*m,(e-b)*m);
  r(-34,0,34,100);r(-20.16,0,20.16,16.5);r(-9.16,0,9.16,5.5);c.beginPath();c.arc(X(0),Z(11),9.15*m,.645,Math.PI-.645);c.stroke();c.fillStyle='#f3f7ef';c.beginPath();c.arc(X(0),Z(11),.18*m,0,7);c.fill();
  c.beginPath();c.moveTo(X(-34),Z(52.5));c.lineTo(X(34),Z(52.5));c.stroke();c.beginPath();c.arc(X(0),Z(52.5),9.15*m,0,7);c.stroke()});
 const g=new THREE.Mesh(new THREE.PlaneGeometry(90,90),new THREE.MeshStandardMaterial({map:pitch,roughness:1}));g.rotation.x=-Math.PI/2;g.position.set(0,0,35);g.receiveShadow=true;scene.add(g);
 const pm=std('#ffffff',{roughness:.35}),cyl=(l,x,y,z,rx,rz,r=.07)=>{const m=new THREE.Mesh(new THREE.CylinderGeometry(r,r,l,14),pm);m.position.set(x,y,z);m.rotation.set(rx,0,rz);m.castShadow=true;scene.add(m)};
 cyl(2.5,-3.72,1.25,0,0,0);cyl(2.5,3.72,1.25,0,0,0);cyl(7.58,0,2.5,0,0,Math.PI/2);cyl(1.9,-3.72,1.6,-2,0,0,.03);cyl(1.9,3.72,1.6,-2,0,0,.03);
 const pts=[],L=(...a)=>pts.push(...a),n=.24;for(let x=-3.7;x<=3.71;x+=n){L(x,0,-2.1,x,2.2,-1.9);L(x,2.2,-1.9,x,2.46,0)}for(let y=0;y<=2.2;y+=n){L(-3.7,y,-2.05,3.7,y,-2.05);L(-3.7,y,-2,-3.7,y+.1,0);L(3.7,y,-2,3.7,y+.1,0)}for(let z=-1.9;z<=0;z+=n){L(-3.7,2.44+z*.12,z,3.7,2.44+z*.12,z);L(-3.7,0,z,-3.7,2.4+z*.12,z);L(3.7,0,z,3.7,2.4+z*.12,z)}
 const ng=new THREE.BufferGeometry();ng.setAttribute('position',new THREE.Float32BufferAttribute(pts,3));scene.add(new THREE.LineSegments(ng,new THREE.LineBasicMaterial({color:'#e9f1f7',transparent:true,opacity:.42})));
 const T=clip.teams,adT=tex(2048,64,(c,w,h)=>{const A=[['MATCHDAY RECAP',T[clip.home].shirt,T[clip.home].ink],['สรุปบอลใน 40 วิ','#101a2c','#ffd60a'],['FULL TIME','#ffffff','#101a2c'],['ภาพจำลอง 3 มิติ','#101a2c','#ffffff']];A.forEach((a,i)=>{c.fillStyle=a[1];c.fillRect(i*w/4,0,w/4,h);c.fillStyle=a[2];c.font='800 40px Kanit';c.textAlign='center';c.textBaseline='middle';c.fillText(a[0],(i+.5)*w/4,h/2+2)})});
 const ad=(w,x,z,ry)=>{const t=adT.clone();t.needsUpdate=true;t.wrapS=THREE.RepeatWrapping;t.repeat.x=w/36;const m=new THREE.Mesh(new THREE.PlaneGeometry(w,1.05),new THREE.MeshBasicMaterial({map:t}));m.position.set(x,.55,z);m.rotation.y=ry;scene.add(m)};
 ad(76,0,-4.6,0);ad(76,0,81,Math.PI);ad(100,-38,45,Math.PI/2);ad(100,38,45,-Math.PI/2);
 // stands + instanced crowd
 const cg=new THREE.CapsuleGeometry(.24,.42,2,6),N=11000,im=new THREE.InstancedMesh(cg,new THREE.MeshLambertMaterial(),N),hd=new THREE.InstancedMesh(new THREE.SphereGeometry(.15,6,5),new THREE.MeshLambertMaterial(),N),pal=[T[clip.home].shirt,T[clip.home].shirt,'#dfe6ee','#25324a','#3a4660','#1a2234'],sk=['#e2b08f','#c58d68','#8b5a3c','#f0c6a6'];let i=0;const o=new THREE.Object3D(),col=new THREE.Color();
 const stand=(len,x,z,ry,rows)=>{const b=new THREE.Group();b.position.set(x,0,z);b.rotation.y=ry;scene.add(b);b.updateMatrixWorld(true);for(let r=0;r<rows;r++){const m=new THREE.Mesh(new THREE.BoxGeometry(len,1.4+r*.62,.95),new THREE.MeshLambertMaterial({color:r%2?'#1d2a44':'#22304d'}));m.position.set(0,(1.4+r*.62)/2,-r*.95);b.add(m);for(let k=0;k<len/.62;k++){if(i>=N||rnd(k*3.1+r*17+x)<.06)continue;o.position.set(-len/2+k*.62+rnd(i)*.2,1.4+r*.62+.45,-r*.95).applyMatrix4(b.matrixWorld);o.rotation.y=ry;o.updateMatrix();crowd.push([o.position.clone(),ry,rnd(i+.5)]);im.setMatrixAt(i,o.matrix);im.setColorAt(i,col.set(pal[Math.floor(rnd(i+9)*pal.length)]).multiplyScalar(.75+rnd(i+4)*.4));o.position.y+=.5;o.updateMatrix();hd.setMatrixAt(i,o.matrix);hd.setColorAt(i,col.set(sk[Math.floor(rnd(i+7)*4)]).multiplyScalar(.85));i++}}};
 stand(82,0,-7.5,0,22);stand(84,-42,38,Math.PI/2,15);stand(84,42,38,-Math.PI/2,15);stand(82,0,84,Math.PI,16);im.count=hd.count=i;scene.add(im,hd);im.userData.hd=hd;scene.userData.crowd=im;
 const roof=new THREE.Mesh(new THREE.BoxGeometry(120,.8,12),new THREE.MeshBasicMaterial({color:'#dfeaff'}));roof.position.set(0,24,-34);scene.add(roof);
 const bt=tex(512,256,(c,w,h)=>{c.fillStyle='#fbfbf7';c.fillRect(0,0,w,h);c.fillStyle='#14171c';for(let r=0;r<4;r++)for(let q=0;q<6;q++){c.beginPath();c.ellipse((q+(r%2)*.5+.25)*w/6,(r+.5)*h/4,15,14,0,0,7);c.fill()}});
 ball=new THREE.Mesh(new THREE.SphereGeometry(.145,24,18),new THREE.MeshStandardMaterial({map:bt,roughness:.4}));ball.castShadow=true;scene.add(ball);
}
const SK=['#e9b996','#d49a73','#8f5d3f','#f0c7a8'],HR=['#cf9f45','#2a1c14','#3b271a','#15110f'];
function person(a){
 const T=clip.teams[a.team],shirt=a.gk?T.gk:T.shirt,ink=a.gk?'#14171c':T.ink,g=new THREE.Group(),P={root:g};
 const M=(geo,mat,p,x,y,z)=>{const m=new THREE.Mesh(geo,mat);m.position.set(x,y,z);m.castShadow=true;p.add(m);return m},J=(p,x,y,z)=>{const j=new THREE.Group();j.position.set(x,y,z);p.add(j);return j},C=(r,l)=>new THREE.CapsuleGeometry(r,l,6,16);
 const skin=std(SK[a.skin??0]),sh=std(shirt),sl=std(a.gk?T.gk:T.sleeve||T.shirt),so=std(a.gk?T.gk:T.shorts),sk=std(a.gk?T.gk:T.socks),boot=std('#17191d',{roughness:.4});
 const body=P.body=J(g,0,.94,0);M(C(.165,.12),so,body,0,-.02,0).scale.set(1.12,.95,.82);
 const tor=P.tor=J(body,0,.08,0);
 const tt=tex(512,256,(c,w,h)=>{c.fillStyle=shirt;c.fillRect(0,0,w,h);if(T.stripe&&!a.gk){c.fillStyle=T.stripe;for(let i=0;i<8;i++)c.fillRect(i*w/8+20,0,24,h)}});
 M(C(.185,.3),new THREE.MeshStandardMaterial({map:tt,roughness:.75}),tor,0,.26,0).scale.set(1.12,1,.76);
 const nt=tex(512,512,c=>{if(T.stripe&&!a.gk){c.fillStyle=shirt;c.beginPath();c.roundRect(60,20,392,460,40);c.fill()}c.fillStyle=ink;c.textAlign='center';let f=90;do c.font=`800 ${f}px Kanit`;while(c.measureText(a.name||'').width>390&&f-->30);c.fillText(a.name||'',256,120);if(a.no){c.font='800 330px Kanit';c.fillText(a.no,256,430)}});
 if(a.name)M(new THREE.PlaneGeometry(.36,.36),new THREE.MeshStandardMaterial({map:nt,transparent:true,roughness:.8}),tor,0,.3,-.153).rotation.y=Math.PI;
 M(new THREE.CylinderGeometry(.055,.065,.12,12),skin,tor,0,.55,0);const hd=P.head=J(tor,0,.68,0);M(new THREE.SphereGeometry(.128,24,18),skin,hd,0,.02,0).scale.set(.92,1.12,1);
 const hm=std(HR[a.hair??1],{roughness:.9});M(new THREE.SphereGeometry(.14,28,16,0,7,0,1.62),hm,hd,0,.04,-.012).rotation.x=-.5;M(new THREE.SphereGeometry(.09,18,12),hm,hd,0,.125,.03).scale.set(1.2,.5,1.05);if(a.bun){M(new THREE.SphereGeometry(.06,12,10),hm,hd,0,.1,-.15)}if(a.beard)M(new THREE.SphereGeometry(.116,20,12,0,7,1.95,1.2),std(HR[a.hair??1]),hd,0,-.012,.016);M(new THREE.SphereGeometry(.02,10,8),skin,hd,0,.005,.13);const mo=M(new THREE.CapsuleGeometry(.008,.035,3,8),std('#8a3f38'),hd,0,-.048,.122);mo.rotation.z=Math.PI/2;
 for(const s of[-1,1]){M(new THREE.SphereGeometry(.014,8,8),std('#15181c'),hd,s*.045,.035,.117);const bw=M(new THREE.CapsuleGeometry(.007,.03,3,8),hm,hd,s*.046,.066,.118);bw.rotation.z=Math.PI/2+s*.12;M(new THREE.SphereGeometry(.028,10,8),skin,hd,s*.118,.01,0);M(new THREE.SphereGeometry(.082,16,12),sl,tor,s*.205,.43,0);
  const ar=P[s<0?'aL':'aR']=J(tor,s*.235,.44,0);M(C(.072,.15),sl,ar,0,-.09,0);const el=P[s<0?'eL':'eR']=J(ar,0,-.27,0);M(C(.048,.2),a.gk?sh:skin,el,0,-.11,0);if(!a.gk)M(C(.05,.12),skin,ar,0,-.2,0);M(new THREE.SphereGeometry(a.gk?.075:.05,10,8),a.gk?std('#f5f7fa'):skin,el,0,-.27,0);
  const lg=P[s<0?'lL':'lR']=J(body,s*.1,-.08,0);M(new THREE.CylinderGeometry(.1,.122,.3,18),so,lg,0,-.12,0);M(C(.07,.24),skin,lg,0,-.22,0);const kn=P[s<0?'kL':'kR']=J(lg,0,-.42,0);M(C(.059,.25),sk,kn,0,-.17,0);const ft=M(C(.048,.13),boot,kn,0,-.385,.065);ft.rotation.x=Math.PI/2}
 g.traverse(m=>m.isMesh&&(m.castShadow=true));P.a=a;return P}
function pose(P,sp,ph,act,u,T){
 const z={aL:[.15,-.12],aR:[.15,.12],eL:-.4,eR:-.4,lL:[0,-.05],lR:[0,.05],kL:.1,kR:.1,tor:[.06,0,0],head:0,y:.94,roll:0,pitch:0,yaw:0},r=cl(sp/6),s=Math.sin(ph),c=Math.cos(ph);
 z.y+=Math.sin(T*2.2)*.006;z.lL[0]=-s*.95*r;z.lR[0]=s*.95*r;z.kL=.12+r*(.55+.85*Math.max(0,-c));z.kR=.12+r*(.55+.85*Math.max(0,c));z.aL[0]=s*.9*r;z.aR[0]=-s*.9*r;z.eL=z.eR=-.4-r*1.1;z.tor=[.06+r*.16,s*.18*r,0];z.y-=r*.05-Math.abs(c)*.06*r;
 const w=u==null?0:cl(u*5)*cl((1-u)*4+.35),mix=(k,v,q=w)=>{if(Array.isArray(z[k]))v.forEach((x,i)=>z[k][i]=lerp(z[k][i],x,q));else z[k]=lerp(z[k],v,q)};
 if(act=='kick'||act=='pass'){const p=act=='kick'?1:.7,q=u<.45?-out(u/.45):lerp(-1,1.35,out((u-.45)/.3>1?1:(u-.45)/.3));mix('lR',[q<0?-q*.95*p:-q*1.05*p,.12]);mix('kR',q<0?-q*1.5*p:.15);mix('lL',[.12,-.08]);mix('kL',.35);mix('aL',[-.5*q,-1.05]);mix('aR',[.7*q,.7]);mix('tor',[q<0?-.12:.32,-q*.4,.12]);mix('y',.9)}
 if(act=='head'){const j=Math.sin(cl(u)*Math.PI);z.y+=j*.72;const k=u<.42?-out(u/.42):lerp(-1,1,out(cl((u-.42)/.16)));mix('tor',[k<0?k*.5:.62*k,0,0]);z.head=k*.35;mix('aL',[-.5,-1.1]);mix('aR',[-.5,1.1]);mix('eL',-1);mix('eR',-1);mix('lL',[.45,-.1]);mix('lR',[.65,.1]);mix('kL',1.2);mix('kR',1.5)}
 if(act=='slide'){const k=out(cl(u*3));z.y=lerp(z.y,.3,k);z.pitch=-1.02*k;mix('lR',[-.55,.1],k);mix('kR',.05,k);mix('lL',[-1.05,-.1],k);mix('kL',1.75,k);mix('tor',[.45,0,0],k);mix('aL',[.9,-.9],k);mix('aR',[-.2,1.3],k)}
 if(act=='diveL'||act=='diveR'){const d=act=='diveL'?1:-1,k=out(cl(u*2.6)),j=Math.sin(cl(u*1.5)*Math.PI);z.y=lerp(z.y,.32,k)+j*.75;z.roll=d*1.32*k;mix('aL',[-2.9,-.1],k);mix('aR',[-2.9,.1],k);mix('eL',-.1,k);mix('eR',-.1,k);mix('lL',[-.3,-.2],k);mix('lR',[.4,.1],k);mix('kL',.9,k);mix('kR',.4,k)}
 if(act=='divehead'||act=='fall'){const k=out(cl(u*2.4)),j=Math.sin(cl(u*1.4)*Math.PI);z.y=lerp(z.y,.24,k)+j*(act=='fall'?.12:.75);z.pitch=1.38*k;mix('tor',[-.18,0,0],k);z.head=-.55*k;mix('aL',[-1.6,-.5],k);mix('aR',[-1.6,.5],k);mix('eL',-.5,k);mix('eR',-.5,k);mix('lL',[.25,-.1],k);mix('lR',[.05,.1],k);mix('kL',.7,k);mix('kR',.35,k)}
 if(act=='joy'){const k=cl(u*6),b=Math.abs(Math.sin(T*7));z.y+=b*.12*k;mix('aL',[-2.5+b*.2,-.55],k);mix('aR',[-2.5-b*.2,.55],k);mix('eL',-.25,k);mix('eR',-.25,k);mix('tor',[-.14,0,0],k);z.head=-.25*k}
 if(act=='arms'){const k=cl(u*6);mix('aL',[.1,-1.45],k);mix('aR',[.1,1.45],k);mix('eL',-.15,k);mix('eR',-.15,k);mix('tor',[-.12,0,0],k);z.head=-.15*k}
 if(act=='despair'){const k=cl(u*5);mix('aL',[-2.55,-.42],k);mix('aR',[-2.55,.42],k);mix('eL',-2.15,k);mix('eR',-2.15,k);mix('tor',[.16+Math.sin(T*2)*.03,0,0],k);z.head=.3*k}
 if(act=='appeal'){const k=cl(u*6);mix('aR',[-2.9,.15],k);mix('eR',-.05,k)}
 P.body.position.y=z.y;P.body.rotation.set(z.pitch,z.yaw,z.roll);P.tor.rotation.set(...z.tor);P.head.rotation.x=z.head;for(const s of'LR'){P['a'+s].rotation.set(z['a'+s][0],0,z['a'+s][1]);P['e'+s].rotation.x=z['e'+s];P['l'+s].rotation.set(z['l'+s][0],0,z['l'+s][1]);P['k'+s].rotation.x=z['k'+s]}}
const key=(i,a)=>i+':'+a.id;
function place(sh,u,T){
 for(const k in players)players[k].root.visible=false;const pos={};
 for(const a of sh.actors){const P=players[key(sh.i,a)],p=at(a.keys,u),q=at(a.keys,u+.004),o=at(a.keys,u-.004),dx=(q[0]-o[0]),dz=(q[1]-o[1]),sp=Math.hypot(dx,dz)/(.008*sh.dur);
  let act=null,au=null;for(const c of a.acts||[]){const v=(u-c[1])*sh.dur/(c[2]||.7);if(v>=0&&(v<1||c[3])){act=c[0];au=c[3]?Math.min(v,.72):v}}
  let f=a.face!=null?a.face*Math.PI/180:null;if(f==null){if(sp>.6)f=Math.atan2(dx,dz);else{const b=ballAt(sh.ball||[[0,0,0,11]],u);f=Math.atan2(b[0]-p[0],b[2]-p[1])}}
  // distance travelled drives the stride, so feet do not skate
  let d=0,lp=a.keys[0];for(const k of a.keys){if(k[0]>=u)break;d+=Math.hypot(k[1]-lp[1],k[2]-lp[2]);lp=k}d+=Math.hypot(p[0]-lp[1],p[1]-lp[2]);
  P.root.visible=true;P.root.position.set(p[0],0,p[1]);P.root.rotation.y=f;pose(P,sp,d*1.75+rnd(a.id.length)*6,act,au,T+a.id.length);P.root.updateMatrixWorld(true);pos[a.id]=P}
 return pos}
const pr=v=>{const p=v.clone().project(cam);return[(p.x+1)/2*W,(1-p.y)/2*H,p.z]};
const txt=(s,x,y,f,fill,o={})=>{ctx.font=`800 ${f}px Kanit`;ctx.textAlign=o.al||'center';ctx.textBaseline='middle';ctx.lineJoin='round';if(o.st){ctx.lineWidth=o.sw||f*.2;ctx.strokeStyle=o.st;ctx.strokeText(s,x,y)}ctx.fillStyle=fill;ctx.fillText(s,x,y)};
function tag(P,sh){const a=P.a,T=clip.teams[a.team],v=new THREE.Vector3();P.head.getWorldPosition(v);v.y+=.36;const[x,y,z]=pr(v);if(z>1||y<330)return;ctx.font='800 34px Kanit';const n=a.name,w=ctx.measureText(n).width+32,nw=a.no?56:14,X=cl(x-(w+nw)/2,20,(y<520?W-275:W-20)-w-nw);ctx.fillStyle='#0c0f14';ctx.fillRect(X,y-62,w,50);ctx.fillStyle=a.gk?T.gk:T.shirt;ctx.fillRect(X+w,y-62,nw,50);txt(n,X+w/2,y-36,34,'#fff');if(a.no)txt(a.no,X+w+nw/2,y-36,34,a.gk?'#14171c':T.ink);ctx.fillStyle='#0c0f14';ctx.beginPath();ctx.moveTo(x-13,y-12);ctx.lineTo(x+13,y-12);ctx.lineTo(x,y+8);ctx.fill()}
function fire(sh,u,c1){const f=sh.fire;if(!f||u<f.from||u>f.to)return;const n=26,g=ctx;g.save();g.globalCompositeOperation='lighter';for(let i=n;i>=0;i--){const v=u-i*.0032*Math.min(1,2.5/sh.dur)*2;if(v<f.from)continue;const b=ballAt(sh.ball,v),[x,y,z]=pr(new THREE.Vector3(...b));if(z>1)continue;const e=pr(new THREE.Vector3(b[0],b[1]+.17,b[2])),r=Math.max(8,Math.abs(e[1]-y))*(2.9-i*.07)*(1+.3*rnd(i+Math.floor(u*200))),q=g.createRadialGradient(x,y,0,x,y,r);q.addColorStop(0,i<5?'rgba(255,255,230,.75)':'rgba(255,200,90,.34)');q.addColorStop(.45,c1+'66');q.addColorStop(1,c1+'00');g.fillStyle=q;g.beginPath();g.arc(x+(rnd(i+u*90)-.5)*r*.4,y+(rnd(i*2+u*70)-.5)*r*.4,r,0,7);g.fill()}g.restore()}
function render3d(sh,u,T){
 const pos=place(sh,u,T),c=at(sh.cam,u,1);const sk=sh.shake?Math.max(0,1-Math.abs(u-sh.shake)*sh.dur*3)*.12:0;cam.fov=c[6]||38;cam.updateProjectionMatrix();cam.position.set(c[0]+Math.sin(T*1.3)*.05+sk*Math.sin(T*70),c[1]+Math.cos(T*1.1)*.04+sk*Math.cos(T*83),c[2]);cam.lookAt(c[3],c[4],c[5]);cam.updateMatrixWorld();
 const b=sh.ball?ballAt(sh.ball,u):null;ball.visible=!!b;if(b){ball.position.set(b[0],Math.max(.145,b[1]),b[2]);const b0=ballAt(sh.ball,Math.max(0,u-.01));ball.rotation.x=T*(Math.hypot(b[0]-b0[0],b[2]-b0[2])>.02?16:0);ball.rotation.z=T*3*(ball.rotation.x?1:0)}
 const f=b||[c[3],0,c[5]];sun.target.position.set(f[0],0,f[2]);sun.position.set(f[0]-22,42,f[2]+26);
 R.setClearAlpha(1);scene.background=scene.userData.bg;R.shadowMap.enabled=true;R.render(scene,cam);ctx.drawImage(R.domElement,0,0,W,H);
 if(sh.line){const y=.02,q=[[-3.66,0],[3.66,0]].map(p=>pr(new THREE.Vector3(p[0],y,p[1]))),h=[[3.66,2.44],[-3.66,2.44]].map(p=>pr(new THREE.Vector3(p[0],p[1],0)));ctx.save();const a=cl((u-sh.line)*6);ctx.globalAlpha=.3*a;ctx.fillStyle='#ffe23d';ctx.beginPath();[...q,...h].forEach((p,i)=>i?ctx.lineTo(p[0],p[1]):ctx.moveTo(p[0],p[1]));ctx.fill();ctx.globalAlpha=a;ctx.strokeStyle='#ffe23d';ctx.lineWidth=7;ctx.beginPath();ctx.moveTo(q[0][0],q[0][1]);ctx.lineTo(q[1][0],q[1][1]);ctx.stroke();ctx.restore()}
 const g=sh.glow,ga=g?cl((u-g.from)*sh.dur*7)*cl((g.to-u)*sh.dur*7):0;
 if(ga>0){const P=pos[g.id],col=clip.teams[P.a.team].glow;ctx.fillStyle=`rgba(4,9,20,${.66*ga})`;ctx.fillRect(0,0,W,H);
  const vis=scene.children.map(o=>o.visible);scene.children.forEach(o=>{if(!o.isLight&&o!==sun.target&&o!==P.root)o.visible=false});scene.background=null;R.setClearAlpha(0);R.shadowMap.enabled=false;R.render(scene,cam);
  ctx.save();ctx.globalAlpha=ga;for(const[bl,n]of[[60,2],[26,2],[9,3]]){ctx.shadowColor=col;ctx.shadowBlur=bl;for(let i=0;i<n;i++)ctx.drawImage(R.domElement,0,0,W,H)}ctx.shadowColor='#fff';ctx.shadowBlur=4;ctx.drawImage(R.domElement,0,0,W,H);ctx.restore();scene.children.forEach((o,i)=>o.visible=vis[i])}
 fire(sh,u,sh.fire?.color||'#ff5a14');for(const id of sh.tags||[])tag(pos[id],sh)}
function board(sh,u,T){
 const v=sh.view||[0,13,40],m=W/v[2],X=x=>W/2+(x-v[0])*m,Y=z=>860+(z-v[1])*m;for(let i=-14;i<26;i++){ctx.fillStyle=i&1?'#1f6b39':'#1a5f32';ctx.fillRect(0,Y(i*3),W,3*m+1)}ctx.strokeStyle='#eef5ea';ctx.lineWidth=6;const r=(a,b,c,d)=>ctx.strokeRect(X(a),Y(b),(c-a)*m,(d-b)*m);r(-34,0,34,100);r(-20.16,0,20.16,16.5);r(-9.16,0,9.16,5.5);r(-3.66,-2.2,3.66,0);ctx.lineWidth=2;for(let x=-3.3;x<3.6;x+=.6){ctx.beginPath();ctx.moveTo(X(x),Y(-2.2));ctx.lineTo(X(x),Y(0));ctx.stroke()}ctx.lineWidth=6;ctx.beginPath();ctx.arc(X(0),Y(11),9.15*m,.645,Math.PI-.645);ctx.stroke();
 const pth=(k,f,to,col,dash)=>{ctx.save();ctx.strokeStyle=col;ctx.lineWidth=11;ctx.lineCap='round';if(dash)ctx.setLineDash([2,26]);ctx.beginPath();for(let i=0;i<=40;i++){const p=f(k,lerp(0,to,i/40));i?ctx.lineTo(X(p[0]),Y(p[1])):ctx.moveTo(X(p[0]),Y(p[1]))}ctx.stroke();ctx.restore()};
 for(const a of sh.actors)if(a.path)pth(a.keys,at,u,clip.teams[a.team].glow,1);const bf=(k,t)=>{const b=ballAt(k,t);return[b[0],b[2]]};pth(sh.ball,bf,u,'#ffe23d');
 for(const a of [...sh.actors].sort((p,q)=>(p.star||0)-(q.star||0))){const T1=clip.teams[a.team],p=at(a.keys,u),x=X(p[0]),y=Y(p[1]),r=a.star?62:33;if(a.star){const q=ctx.createRadialGradient(x,y,r*.6,x,y,r*2.1);q.addColorStop(0,T1.glow+'cc');q.addColorStop(1,T1.glow+'00');ctx.fillStyle=q;ctx.beginPath();ctx.arc(x,y,r*(2+.12*Math.sin(T*8)),0,7);ctx.fill()}ctx.fillStyle=a.gk?T1.gk:T1.shirt;ctx.strokeStyle='#fff';ctx.lineWidth=a.star?8:5;ctx.beginPath();ctx.arc(x,y,r,0,7);ctx.fill();ctx.stroke();if(a.star&&cards[a.name]){ctx.save();ctx.beginPath();ctx.arc(x,y,r-4,0,7);ctx.clip();ctx.drawImage(cards[a.name],60,20,280,280,x-r,y-r,r*2,r*2);ctx.restore()}
  if(a.name&&a.star){ctx.font='800 34px Kanit';const w=ctx.measureText(a.name).width+26;ctx.fillStyle='#0c0f14';ctx.fillRect(x-w/2,y+r+8,w,46);txt(a.name,x,y+r+32,34,'#fff')}}
 const b=ballAt(sh.ball,u);ctx.fillStyle='#fff';ctx.strokeStyle='#111';ctx.lineWidth=5;ctx.beginPath();ctx.arc(X(b[0]),Y(b[2]),17,0,7);ctx.fill();ctx.stroke();
 for(const l of sh.labels||[]){const q=cl((u-l.t)*sh.dur*6);if(!q)continue;const x=X(l.x),y=Y(l.z);ctx.save();ctx.translate(x,y);ctx.scale(out(q),out(q));ctx.font='800 52px Kanit';const w=ctx.measureText(l.text).width+44;ctx.fillStyle=l.bg||'#ffd60a';ctx.beginPath();ctx.roundRect(-w/2,-40,w,80,14);ctx.fill();txt(l.text,0,3,52,l.fg||'#14171c');ctx.restore()}}
function hud(sh,u,T){
 const s=sh.score,A=clip.teams[clip.home],B=clip.teams[clip.away],y=196,ch=sh.scoreAt!=null&&u>=sh.scoreAt,sc=ch?sh.scoreTo:s,pop=ch?1+.35*Math.max(0,1-(u-sh.scoreAt)*sh.dur*3):1;
 ctx.save();ctx.shadowColor='rgba(0,0,0,.45)';ctx.shadowBlur=18;ctx.fillStyle='#fff';ctx.beginPath();ctx.roundRect(60,y,460,86,12);ctx.fill();ctx.restore();ctx.fillStyle=A.shirt;ctx.beginPath();ctx.roundRect(60,y,140,86,[12,0,0,12]);ctx.fill();ctx.fillStyle=B.shirt;ctx.beginPath();ctx.roundRect(380,y,140,86,[0,12,12,0]);ctx.fill();txt(clip.home,130,y+46,50,A.ink);txt(clip.away,450,y+46,50,B.ink);txt(`${sc[0]}-${sc[1]}`,290,y+46,62*pop,'#0c0f14');
 ctx.fillStyle='#0c0f14';ctx.beginPath();ctx.roundRect(190,y+92,200,44,10);ctx.fill();txt(sh.min,290,y+115,30,'#fff');
 if(sh.card&&cards[sh.card]){const q=out(cl(u*sh.dur*5)),x=W-60-190*q;ctx.save();ctx.globalAlpha=q;ctx.drawImage(cards[sh.card],x,y,190,247);ctx.restore()}
 ctx.save();ctx.globalAlpha=.75;txt('ภาพจำลอง 3 มิติ',W/2,1790,30,'#fff',{st:'rgba(0,0,0,.55)',sw:6});ctx.restore();
 for(const b of sh.big?[sh.big]:[]){const q=(u-b.t)*sh.dur;if(q<0)continue;const k=q<.16?lerp(1.35,1,out(q/.16)):1+Math.sin(T*9)*.012,col=b.color||clip.teams[b.team].glow;ctx.save();ctx.translate(W/2,b.y||560);ctx.scale(k,k);ctx.rotate(-.03);ctx.shadowColor=col;ctx.shadowBlur=60;let f=b.size||230;txt(b.text,0,0,f,'#fff',{st:col,sw:f*.17});ctx.shadowBlur=0;txt(b.text,0,0,f,'#fff',{st:col,sw:f*.12});ctx.restore();if(q<.13){ctx.fillStyle=`rgba(255,255,255,${.75*(1-q/.13)})`;ctx.fillRect(0,0,W,H)}}
 for(const l of tm.lines)for(const w of l.words)if(T>=w[0]&&T<w[1]+(w===l.words.at(-1)?.09:0)){const hot=w[2].endsWith('!'),k=lerp(1.22,1,out(cl((T-w[0])/.1)));ctx.save();ctx.translate(W/2,1330);ctx.scale(k,k);let f=hot?150:122;ctx.font=`800 ${f}px Kanit`;const mw=ctx.measureText(w[2]).width;if(mw>880)f*=880/mw;ctx.shadowColor='rgba(0,0,0,.6)';ctx.shadowBlur=22;txt(w[2],0,0,f,hot?'#ffd60a':'#fff',{st:'#0a0c10',sw:f*.2});ctx.restore()}}
function draw(T){
 let sh=shots[0];for(const s of shots)if(T>=s.start)sh=s;const u=cl((T-sh.start)/sh.dur);ctx.setTransform(1,0,0,1,0,0);ctx.globalAlpha=1;ctx.filter='none';
 const slow=sh.type=='board'?board:render3d;slow(sh,u,T);
 const a=T-sh.start,e=sh.end-T,q=sh.i&&a<.12?1-a/.12:(sh.i<shots.length-1&&e<.09?1-e/.09:0);
 if(q>0){tmp.getContext('2d').drawImage(cv,0,0);const d=(sh.i&1?1:-1)*(a<.12?1:-1);ctx.save();for(let i=0;i<12;i++){ctx.globalAlpha=1/(i+1);const o=d*q*(i-6)*52+d*q*260;ctx.drawImage(tmp,o,0);ctx.drawImage(tmp,o+(o>0?-W:W),0)}ctx.restore()}
 const v=ctx.createRadialGradient(W/2,H/2,H*.35,W/2,H/2,H*.68);v.addColorStop(0,'rgba(0,0,0,0)');v.addColorStop(1,'rgba(0,0,0,.42)');ctx.fillStyle=v;ctx.fillRect(0,0,W,H);hud(sh,u,T)}
let tmp;
function mkcard(a){const c=document.createElement('canvas');c.width=400;c.height=520;const g=c.getContext('2d'),T=clip.teams[a.team],P=person(a);scene.add(P.root);P.root.position.set(0,0,20);P.root.rotation.y=Math.PI-.35;pose(P,0,0,null,null,0);const vis=scene.children.map(o=>o.visible);scene.children.forEach(o=>{if(!o.isLight&&o!==P.root)o.visible=false});scene.background=null;R.setClearAlpha(0);sun.position.set(-8,20,36);sun.target.position.set(0,0,20);cam.fov=22;cam.updateProjectionMatrix();cam.position.set(0,1.55,24.3);cam.lookAt(0,1.4,20);R.render(scene,cam);
 g.beginPath();g.moveTo(50,0);g.lineTo(400,0);g.lineTo(400,470);g.lineTo(350,520);g.lineTo(0,520);g.lineTo(0,50);g.closePath();g.fillStyle='#fff';g.fill();g.save();g.beginPath();g.moveTo(56,12);g.lineTo(388,12);g.lineTo(388,464);g.lineTo(344,508);g.lineTo(12,508);g.lineTo(12,56);g.closePath();g.clip();const G=g.createLinearGradient(0,0,0,520);G.addColorStop(0,T.glow);G.addColorStop(1,T.dark||T.ink);g.fillStyle=G;g.fillRect(0,0,400,520);const sw=R.domElement.width,shh=R.domElement.height,ww=sw*.92;g.drawImage(R.domElement,(sw-ww)/2,shh/2-ww*.62,ww,ww*1.15,0,0,400,460);g.fillStyle='#0c0f14';g.fillRect(0,420,400,100);g.fillStyle='#fff';g.font='800 56px Kanit';g.textAlign='center';let f=56;while(g.measureText(a.name).width>350)g.font=`800 ${--f}px Kanit`;g.fillText(a.name,200,485);g.restore();
 scene.remove(P.root);scene.children.forEach((o,i)=>{if(vis[i]!==undefined)o.visible=vis[i]});cards[a.name]=c}
window.init=async(c,t)=>{clip=c;tm=t;await Promise.all(['ก','A'].map(s=>document.fonts.load('800 40px Kanit',s)));
 cv=document.getElementById('c');cv.width=W;cv.height=H;ctx=cv.getContext('2d');tmp=document.createElement('canvas');tmp.width=W;tmp.height=H;
 R=new THREE.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true});R.setSize(W*S,H*S,false);R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFSoftShadowMap;R.toneMapping=THREE.ACESFilmicToneMapping;R.toneMappingExposure=1.12;cam=new THREE.PerspectiveCamera(38,W/H,.1,260);world();scene.userData.bg=scene.background;
 const time=p=>{const l=tm.lines[p[0]];return p[0]==0&&p[1]==0?0:lerp(l.start,l.end,p[1])};
 shots=clip.shots.map((s,i)=>({...s,i,start:time(s.at)}));shots.forEach((s,i)=>{s.end=shots[i+1]?.start??tm.duration;s.dur=s.end-s.start;if(s.use){const b=clip.sets[s.use];s.actors=s.actors||b.actors;s.ball=s.ball||b.ball}s.actors=(s.actors||[]).map(a=>({...clip.cast[a.who||a.id],id:a.id||a.who,...a}))});
 for(const k in clip.cast){const a=clip.cast[k];if(a.name)mkcard({id:k,...a})}
 for(const s of shots)if(s.type!='board')for(const a of s.actors){const P=person(a);P.root.visible=false;scene.add(P.root);players[key(s.i,a)]=P}
 const ev=[];for(const s of shots){if(s.i)ev.push([s.start,'whoosh']);for(const a of s.actors)for(const c of a.acts||[])if(s.type!='board'&&['kick','pass','head','slide'].includes(c[0]))ev.push([s.start+c[1]*s.dur+(c[2]||.7)*.5,'hit']);if(s.big)ev.push([s.start+s.big.t*s.dur,s.big.sfx||'goal']);for(const l of s.labels||[])ev.push([s.start+l.t*s.dur,'pop'])}
 return{duration:tm.duration,events:ev,shots:shots.map(s=>[s.start,s.end])}};
window.frame=(T,q=.93)=>{draw(T);return cv.toDataURL('image/jpeg',q)};window.cover=(T,lines)=>{let sh=shots[0];for(const s of shots)if(T>=s.start)sh=s;ctx.setTransform(1,0,0,1,0,0);render3d({...sh,tags:[],glow:sh.cover?{id:sh.cover,from:-1,to:2}:sh.glow},cl((T-sh.start)/sh.dur),T);
 const g=ctx.createLinearGradient(0,H*.5,0,H);g.addColorStop(0,'rgba(4,9,20,0)');g.addColorStop(.55,'rgba(4,9,20,.85)');g.addColorStop(1,'rgba(4,9,20,.95)');ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
 lines.forEach((l,i)=>{let f=i?170:120;ctx.font=`800 ${f}px Kanit`;const m=ctx.measureText(l).width;if(m>920)f*=920/m;txt(l,W/2,1265+i*175,f,i?'#ffd60a':'#fff',{st:'#0a0c10',sw:f*.18})});
 const A=clip.teams[clip.home],B=clip.teams[clip.away],e=shots.at(-1).score,y=300;ctx.fillStyle='#fff';ctx.fillRect(250,y,580,120);ctx.fillStyle=A.shirt;ctx.fillRect(250,y,180,120);ctx.fillStyle=B.shirt;ctx.fillRect(650,y,180,120);txt(clip.home,340,y+64,68,A.ink);txt(clip.away,740,y+64,68,B.ink);txt(e.join('-'),540,y+64,86,'#0c0f14');return cv.toDataURL('image/jpeg',.92)};window.ready=1;
