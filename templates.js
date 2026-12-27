'use strict';
/* Template format: registerTemplate({id,title,emoji,main,final,sub,accent,duration,photo,setup}).
   setup({g,img,name,tp}) returns draw(t). Canvas is 720 x 1280, t is in seconds. */
const TAU=Math.PI*2;
const lerp=(a,b,f)=>a+(b-a)*f;
function fillBg(g,a,b){const r=g.createLinearGradient(0,0,0,H);r.addColorStop(0,a);r.addColorStop(1,b);g.fillStyle=r;g.fillRect(0,0,W,H)}
function glow(g,x,y,r,col){const q=g.createRadialGradient(x,y,0,x,y,r);q.addColorStop(0,col);q.addColorStop(1,'#0000');g.fillStyle=q;g.fillRect(x-r,y-r,r*2,r*2)}
function codeBox(g,t,y,file,lines,accent){
 g.fillStyle='#0b0b12';g.beginPath();g.roundRect(16,y,W-32,H-y-24,16);g.fill();
 ['#ff5f57','#febc2e','#28c840'].forEach((c,i)=>{g.fillStyle=c;g.beginPath();g.arc(40+i*18,y+22,5,0,TAU);g.fill()});
 label(g,file,W-36,y+22,13,'#667',MONO,'400',300,'right');
 const shown=lines.filter(l=>t>=l[0]),max=Math.floor((H-y-80)/30);
 shown.slice(-max).forEach(([at,s],i)=>label(g,typed(s,(t-at)*34),40,y+58+i*30,16,'#c3d0ff',MONO,'400',W-80,'left'));
}
const sprites=new Map();
function sprite(text,col,size,fam='sans-serif'){
 const k=text+col+size+fam;let c=sprites.get(k);
 if(!c){const m=mk(1,1).getContext('2d');m.font=`700 ${size}px ${fam}`;c=mk(m.measureText(text).width+4,size*1.6);const x=c.getContext('2d');x.font=`700 ${size}px ${fam}`;x.fillStyle=col;x.textBaseline='middle';x.fillText(text,2,size*.8);sprites.set(k,c)}
 return c;
}
const put=(g,c,x,y,s=1)=>g.drawImage(c,x-c.width*s/2,y-c.height*s/2,c.width*s,c.height*s);
/* rose head as rings of points */
function rosePoints(cx,cy,R,step=9){
 const out=[];for(let k=1;k<=6;k++){const rr=R*k/6,n=Math.ceil(TAU*rr/step);
  for(let i=0;i<n;i++){const a=i/n*TAU,w=1+.11*Math.cos(5*a+k*1.3);out.push({x:cx+Math.cos(a)*rr*w,y:cy+Math.sin(a)*rr*w*.82,k,a,l:.45+.55*Math.abs(Math.sin(a*2.5+k))})}}
 return out;
}
function textPoints(text,size,w,h,step){
 const c=mk(w,h),x=c.getContext('2d');x.font=`italic 700 ${size}px ${SERIF}`;x.textAlign='center';x.textBaseline='middle';x.fillStyle='#fff';x.fillText(text,w/2,h/2,w-10);
 const d=x.getImageData(0,0,w,h).data,out=[];for(let j=0;j<h;j+=step)for(let i=0;i<w;i+=step)if(d[(j*w+i)*4+3]>128)out.push([i,j]);
 return out;
}
function photoBox(img,w,h){return compose(img,w,h)}

/* 1. Drone light show */
registerTemplate({id:'drones',title:'Drone Light Show',emoji:'🛸',main:'MY STAR',final:'you light up my sky',sub:'A SKY FULL OF YOU',accent:'#ffb08a',duration:20,photo:true,
setup({g,img,name,tp}){
 const P=samples(photoBox(img,600,720),8).filter(p=>p.l>.1),N=P.length,nm=textPoints(tp.main,90,600,110,6),r=rng(5);
 const sph=P.map((p,i)=>{const y=1-2*(i+.5)/N,q=Math.sqrt(1-y*y),a=i*2.39996;return[Math.cos(a)*q,y,Math.sin(a)*q]});
 const code=Array.from({length:60},(_,i)=>['swarm.launch(drones)','for d in drones:','    d.fly_to(target)','    d.glow(warm)','sky.sync(music)','face.compose(photo)'][i%6]);
 return t=>{
  fillBg(g,'#030208','#170b22');
  if(t<3){g.globalAlpha=1-prog(t,2.4,3);code.forEach((s,i)=>{const y=120+i*40-t*330;if(y>60&&y<H)label(g,s,60,y,22,i%3?'#e8d77a':'#9ad',MONO,'400',600,'left')});g.globalAlpha=1;return}
  for(let f=0;f<3;f++){const age=((t+f*1.7)%3.2)/1.6;if(t>11&&age<1){const fx=110+f*250,fy=150+f*60;g.fillStyle=['#7cc8ff','#ff8ae0','#ffd36b'][f];g.globalAlpha=1-age;for(let i=0;i<50;i++){const a=i*TAU/50;g.fillRect(fx+Math.cos(a)*age*110,fy+Math.sin(a)*age*110+age*age*40,3,3)}g.globalAlpha=1}}
  const a=prog(t,6,7.5),b=prog(t,10,13),rot=t*.9;
  P.forEach((p,i)=>{
   const wx=((p.a*900+t*230)%1000)-140,wy=1000-wx*.45+Math.sin(wx/90+p.b*3)*90+p.b*120;
   const s=sph[i],X=s[0]*Math.cos(rot)+s[2]*Math.sin(rot),Z=-s[0]*Math.sin(rot)+s[2]*Math.cos(rot);
   let x=lerp(wx,360+X*240,a),y=lerp(wy,560+s[1]*240,a);
   const f=ease(b*1.6-p.a*.6);x=lerp(x,p.x+60,f);y=lerp(y,p.y+150,f);
   const sz=lerp(2.2+Z*a,1+p.l*4.6,f);
   g.fillStyle=f>.5?`rgb(${Math.min(255,p.R*.6+110)},${Math.min(255,p.G*.6+60)},${Math.min(255,p.B*.6+55)})`:tp.accent;
   g.globalAlpha=lerp(.85,.25+p.l*.75,f);g.beginPath();g.arc(x+Math.sin(t*3+p.a*9),y,sz/1.3,0,TAU);g.fill();
  });
  g.globalAlpha=prog(t,12.5,14);g.fillStyle=tp.accent;nm.forEach(([x,y],i)=>{g.beginPath();g.arc(x+60,y+890,2.4+Math.sin(t*4+i),0,TAU);g.fill()});g.globalAlpha=1;
  finale(g,tp,t,1110);
 };
}});

/* 2. Love letter opens into a rose */
registerTemplate({id:'letter',title:'Letter to Rose',emoji:'💌',main:'My dear,',final:'a rose blooms for you',sub:'SOME WORDS NEVER FADE',accent:'#ff4d5e',duration:20,photo:false,
setup({g,name,tp}){
 const env=[],r=rng(9),abc='loveyoumydear';
 for(let y=360;y<720;y+=11)for(let x=90;x<640;x+=10){const u=(x-365)/275,v=(y-540)/180,edge=Math.abs(u)>.96||Math.abs(v)>.94||Math.abs(Math.abs(u)-Math.abs(v))<.035;env.push({x,y,edge,a:r(),b:r()})}
 const rose=rosePoints(360,450,215,11);
 const code=[[0,'def envelope(t):'],[1,'    seal = wax_heart()'],[4,'    flap.open(t)'],[6,'    paper.rise()'],[9,'def rose(bloom):'],[11,'    for petal in range(36):'],[13,'        petal.open(bloom)']];
 return t=>{
  fillBg(g,'#050307','#0d060a');
  const gone=prog(t,8,9.5),open=prog(t,4,5),rise=prog(t,5,7);
  if(gone<1){
   g.globalAlpha=1-gone;
   if(open){g.strokeStyle='#d8b45a';g.lineWidth=3;g.beginPath();g.moveTo(90,360);g.lineTo(365,360-190*open);g.lineTo(640,360);g.stroke()}
   env.forEach((p,i)=>{const f=ease((t-p.a*1.8)/1.4),x=lerp(p.b*W,p.x,f),y=lerp(p.a*900,p.y,f)-gone*p.b*250;put(g,sprite(abc[i%abc.length],p.edge?'#e6c46a':'#6b5a3a',11,'monospace'),x,y)});
   if(rise){const top=560-rise*330;g.fillStyle='#efe3cf';g.fillRect(150,top,430,330);
    label(g,tp.main,190,top+55,44,'#3a1620',SERIF,'italic 700',360,'left');label(g,'some words fade,',365,top+130,30,'#3a1620',SERIF,'italic 700',390);label(g,tp.final,365,top+195,34,'#9c1c33',SERIF,'italic 700',400);label(g,'— '+name,540,top+270,24,'#3a1620',SERIF,'italic 700',300,'right')}
   else put(g,sprite('♥','#c2283d',90,'serif'),365,545);
   g.globalAlpha=1;
  }
  if(t>8.5){
   const b=prog(t,9,13);glow(g,360,450,320,`rgba(190,30,50,${.35*b})`);
   for(let y=640;y<900;y+=9)if((900-y)/260<b*1.6)put(g,sprite('|','#2f6b45',14,'monospace'),360+Math.sin(y/70)*8,y);
   for(const [sx,dir] of[[-1,1],[1,-1]])for(let i=0;i<90;i++){const u=(i%18)/18,v=(i/18|0)-2;put(g,sprite('♣','#2f7d4f',11),360+sx*(12+u*120),760+dir*20-u*60*dir+v*9*Math.sin(u*3.1),b)}
   rose.forEach((p,i)=>{const f=ease(b*2-p.k/6);if(!f)return;put(g,sprite(abc[i%abc.length],['#ff8b95','#e63950','#a81d34'][p.k%3],14,'monospace'),lerp(360,p.x,f),lerp(470,p.y,f))});
   for(let i=0;i<16;i++){const q=(t*.12+i*.19)%1;g.globalAlpha=prog(t,11,12)*(1-q);put(g,sprite('●','#e63950',14),200+(i*97)%330+Math.sin(t+i)*30,560+q*380)}g.globalAlpha=1;
  }
  finale(g,tp,t,975);codeBox(g,t,1080,'letter.py',code,tp.accent);
 };
}});

/* 3. Garden that turns into night */
registerTemplate({id:'garden',title:'Night Garden',emoji:'🌷',main:'for you',final:'it never wilts',sub:'A GARDEN MADE JUST FOR YOU',accent:'#ff8ac2',duration:22,photo:false,
setup({g,name,tp}){
 const cols=['#ff5d8f','#ff9f1c','#e63958','#fff1f4','#ffc2d9','#b388ff','#ffd166'];
 const flower=(col,petals,night)=>{const c=mk(160,160),x=c.getContext('2d');if(night){x.shadowColor=col;x.shadowBlur=18}
  for(let ring=0;ring<3;ring++)for(let i=0;i<petals;i++){x.save();x.translate(80,80);x.rotate(i*TAU/petals+ring*.4);const q=x.createLinearGradient(0,0,62-ring*16,0);q.addColorStop(0,'#3a1020');q.addColorStop(.4,col);q.addColorStop(1,ring===2?'#fff':col);x.fillStyle=q;x.beginPath();x.ellipse(32-ring*7,0,32-ring*8,15-ring*3,0,0,TAU);x.fill();x.restore()}
  x.fillStyle='#ffd34d';x.beginPath();x.arc(80,80,9,0,TAU);x.fill();return c};
 const day=cols.map((c,i)=>flower(c,7+i%4*2,false)),nite=cols.map((c,i)=>flower(c,7+i%4*2,true));
 const r=rng(21),F=Array.from({length:620},()=>({x:(r()-.5)*2400,d:r(),k:r()*cols.length|0,p:r()*6,rot:r()*TAU})).sort((a,b)=>b.d-a.d);
 const txt=textPoints(tp.main,190,640,260,7);
 return t=>{
  const n=prog(t,8,12),walk=t*.022;
  fillBg(g,'#e8965a','#ffd9a0');g.globalAlpha=prog(t,4,8);fillBg(g,'#b33a62','#ff8a5c');g.globalAlpha=n;fillBg(g,'#070b1f','#2a2350');g.globalAlpha=1;
  g.fillStyle='#fff';for(let i=0;i<130;i++){g.globalAlpha=n*(.4+.6*Math.abs(Math.sin(t*2+i)));g.fillRect((i*271)%W,(i*163)%520,2,2)}
  g.globalAlpha=n;glow(g,590,150,110,'#fff6c066');g.fillStyle='#fffbe8';g.beginPath();g.arc(590,150,34,0,TAU);g.fill();g.globalAlpha=1;
  const horizon=lerp(250,520,prog(t,0,5));
  const q=g.createLinearGradient(0,horizon,0,H);q.addColorStop(0,n>.5?'#14222a':'#6f8f4a');q.addColorStop(1,n>.5?'#050a0c':'#1f3a1c');g.fillStyle=q;g.fillRect(0,horizon,W,H-horizon);
  for(const f of F){
   const d=((f.d-walk)%1+1)%1,z=.18+d*2.4,sc=.62/z;const x=360+f.x*sc*.6+Math.sin(t*1.3+f.p)*4*sc,y=horizon+(H-horizon+100)*Math.min(1.1,sc*.36);
   if(x<-100||x>W+100)continue;const s=Math.min(2.2,sc*.75);
   g.strokeStyle=n>.5?'#1d4434':'#3f6b2c';g.lineWidth=Math.max(1,3*s);g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+8*s,y+40*s,x,y+90*s);g.stroke();
   put(g,(n>(f.p/6)?nite:day)[f.k],x,y,s);
  }
  const form=prog(t,13,16.5);
  txt.forEach(([px,py],i)=>{if(t<11)return;const wx=(i*97)%W+Math.sin(t+i)*40,wy=200+(i*53)%600+Math.cos(t*1.3+i)*40,f=ease(form*1.5-(px/640)*.5),x=lerp(wx,px+40,f),y=lerp(wy,py+200,f);g.fillStyle='#ffe9a8';g.globalAlpha=prog(t,11,12)*(.55+.45*Math.sin(t*5+i));g.beginPath();g.arc(x,y,2.6,0,TAU);g.fill()});
  g.globalAlpha=1;
  if(t>16)for(let h=0;h<6;h++){const hx=90+h*108,hy=150+(h%2)*330,s=prog(t,16+h*.3,17+h*.3)*1.7;g.fillStyle=tp.accent;for(let i=0;i<26;i++){const a=i*TAU/26;g.fillRect(hx+16*Math.sin(a)**3*s,hy-(13*Math.cos(a)-5*Math.cos(2*a)-2*Math.cos(3*a)-Math.cos(4*a))*s,3,3)}}
  g.shadowColor='#000';g.shadowBlur=10;g.globalAlpha=1-prog(t,4,5);label(g,'she loves flowers…',W/2,150,56,'#fff',SERIF,'italic 700');label(g,'so here is a garden that stays',W/2,210,32,'#fff',SERIF,'italic 700');g.globalAlpha=1;g.shadowBlur=0;
  finale(g,tp,t,1140);label(g,'from '+name,W/2,1240,18,'#fff',MONO,'400');
 };
}});

/* 4. Forever bouquet of light dots */
registerTemplate({id:'bouquet',title:'Forever Bouquet',emoji:'💐',main:'Real flowers fade. These will not.',final:'Yours, forever.',sub:'FOR YOU',accent:'#ff4f9a',duration:18,photo:false,
setup({g,name,tp}){
 const heads=[[360,400,130],[225,470,80],[495,470,80],[270,330,72],[455,325,72],[320,540,74],[430,545,68]].map(h=>rosePoints(...h,8.5));
 const r=rng(3),leaves=Array.from({length:650},()=>{const a=r()*TAU,q=Math.sqrt(r());return[360+Math.cos(a)*q*235,450+Math.sin(a)*q*200,r()]});
 const dot=(x,y,s,c)=>{g.fillStyle=c;g.beginPath();g.arc(x,y,s,0,TAU);g.fill()};
 return t=>{
  fillBg(g,'#090207','#12040c');glow(g,360,440,400,'rgba(160,20,90,.28)');
  const z=lerp(1.9,1,prog(t,0,3.5));g.save();g.translate(360,420);g.scale(z,z);g.translate(-360,-420);
  g.globalAlpha=prog(t,1,3);for(const [x,y,v] of leaves)dot(x,y,3.2,v<.5?'#1d5a3e':'#2f7a55');
  for(let s=-6;s<=6;s++)for(let i=0;i<60;i++){const u=i/60,x=lerp(360+s*30,360-s*9,u),y=lerp(520,1010,u);dot(x+Math.sin(u*3)*s,y,1.8,'#8d9a94')}
  g.globalAlpha=1;
  heads.forEach((pts,h)=>{const f=ease((t-(h?3+h*.8:0))/1.5);if(!f)return;const [cx,cy]=[pts.reduce((a,p)=>a+p.x,0)/pts.length,pts.reduce((a,p)=>a+p.y,0)/pts.length];
   for(const p of pts){const x=lerp(cx,p.x,f),y=lerp(cy,p.y,f);dot(x,y,3.6,['#ffb3d4','#ff5fa2','#d81b68'][p.k%3]);dot(x,y-5,1.4,'#ffe3ef')}});
  g.globalAlpha=prog(t,2,3.5);for(const s of[-1,1]){for(let i=0;i<70;i++){const a=i/70*TAU;dot(360+s*(58+56*Math.cos(a)),800+28*Math.sin(a)-s*Math.sin(a)*8,2.6,'#e9e4ea')}for(let i=0;i<40;i++)dot(360+s*(10+i*2.2),815+i*4.6,2.6,'#e9e4ea')}dot(360,800,13,'#fff');
  g.save();g.translate(505,850);g.rotate(.3);g.strokeStyle='#e9d7e2';g.lineWidth=2;g.strokeRect(-55,-24,120,48);label(g,'for you',5,0,22,'#f5e6ee',MONO,'400',110);g.restore();g.globalAlpha=1;g.restore();
  for(let i=0;i<34;i++){const q=(t*(.05+i%4*.02)+i*.137)%1;g.save();g.translate((i*211)%W+Math.sin(t+i)*40,q*1100);g.rotate(t+i);g.globalAlpha=.8;g.fillStyle='#e0457f';g.beginPath();g.ellipse(0,0,11,6,0,0,TAU);g.fill();g.restore()}g.globalAlpha=1;
  g.globalAlpha=prog(t,2.5,3.5);label(g,tp.main,W/2,90,27,'#e8cfdb',MONO,'400');g.globalAlpha=1;
  label(g,typed(tp.final,(t-13)*10),W/2,1120,46,'#fff',SERIF,'italic 700');label(g,'— '+name,W/2,1190,20,'#c9a',MONO,'400');
 };
}});

/* 5. Face made of petals with butterflies */
registerTemplate({id:'petals',title:'Petal Portrait',emoji:'🦋',main:'you said you wanted flowers',final:'every flower led me to you',sub:'MADE OF PETALS',accent:'#ff9ecb',duration:22,photo:true,
setup({g,img,name,tp}){
 const boost=v=>Math.max(0,Math.min(255,(v-128)*1.15+138));
 const P=samples(photoBox(img,640,800),8),r=rng(17);
 const petal=new Map();
 const sp=(R,G,B)=>{const k=(R>>4)+'.'+(G>>4)+'.'+(B>>4);let c=petal.get(k);if(!c){c=mk(24,24);const x=c.getContext('2d');x.translate(12,12);x.fillStyle=`rgb(${R},${G},${B})`;for(let i=0;i<5;i++){x.rotate(TAU/5);x.beginPath();x.ellipse(5.5,0,6,4,0,0,TAU);x.fill()}x.fillStyle='#ffffff55';x.beginPath();x.arc(0,0,2,0,TAU);x.fill();petal.set(k,c)}return c};
 for(const p of P)p.sp=sp(boost(p.R),boost(p.G),boost(p.B));
 const big=['#ff7eb3','#ffd166','#fff','#c59bff','#ff9f5a','#ff5d73'].map(c=>sprite('✿',c,60));
 const F=Array.from({length:700},()=>({a:r()*TAU,d:Math.sqrt(r()),k:r()*6|0,s:.5+r()}));
 const fly=(x,y,s,col,ph)=>{g.save();g.translate(x,y);g.scale(s,s);const w=.35+.65*Math.abs(Math.sin(ph));g.fillStyle=col;for(const d of[-1,1]){g.beginPath();g.ellipse(d*11*w,-6,12*w,10,d*.5,0,TAU);g.ellipse(d*8*w,8,8*w,7,-d*.5,0,TAU);g.fill()}g.fillStyle='#fff';g.fillRect(-1,-10,2,20);g.restore()};
 return t=>{
  fillBg(g,'#090a26','#1b0b2a');
  g.fillStyle='#fff';for(let i=0;i<160;i++){g.globalAlpha=.2+.5*Math.abs(Math.sin(t+i));g.fillRect((i*271)%W,(i*163)%960,2,2)}g.globalAlpha=1;
  if(t<9){const zoom=lerp(2.6,.9,prog(t,0,7)),spin=t*.12;g.globalAlpha=1-prog(t,7.5,9);for(const f of F){const rr=f.d*520*zoom;put(g,big[f.k],360+Math.cos(f.a+spin)*rr,480+Math.sin(f.a+spin)*rr*.8,f.s*zoom*.55*(1+.1*Math.sin(t*4+f.a)))}g.globalAlpha=1}
  if(t>7.5){const k=prog(t,7.5,9);
   for(const p of P){if(p.l<.07)continue;const f=ease((t-8-p.a*2.5)/2.5),a=p.b*TAU+t,rr=80+p.a*420,x=lerp(360+Math.cos(a)*rr,p.x+40,f),y=lerp(480+Math.sin(a)*rr,p.y+90,f)+Math.sin(t*2+p.x/60)*3*f,s=lerp(16,12,f);g.globalAlpha=k;g.drawImage(p.sp,x-s/2,y-s/2,s,s)}
   g.globalAlpha=1}
  for(let i=0;i<22;i++){const x=(i*173+t*(30+i%5*8))%(W+80)-40,y=120+(i*97)%760+Math.sin(t*1.7+i)*45;fly(x,y,.7+i%3*.25,['#ff5fb0','#7fd6ff','#ffd166','#c59bff'][i%4],t*9+i)}
  g.globalAlpha=1-prog(t,15,16);label(g,'POV: '+tp.main+' 🦋',W/2,945,30,'#fff');g.globalAlpha=1;
  g.globalAlpha=prog(t,16,17);label(g,tp.final,W/2,945,40,'#ffe6f2',SERIF,'italic 700');g.globalAlpha=1;
  codeBox(g,t,995,'her-garden.js',[[0,'const garden = new Garden({ flowers: 4200 })'],[2,'camera.spiral({ from: 26, to: 1 })'],[5,'sky.set({ night: true, stars: 4000 })'],[8,'const her = petalSheet(photo)'],[10,'her.float({ waves: 2 })'],[13,'scene.add(butterflies)'],[16,'// made by '+name]],tp.accent);
 };
}});

/* 6. A flower written with "I love you" */
registerTemplate({id:'wordflower',title:'Word Flower',emoji:'🌸',main:'I love you',final:'every language knows how to say it',sub:'ONE FLOWER, MANY LANGUAGES',accent:'#ff6fa5',duration:22,photo:false,
setup({g,name,tp}){
 const words=WORDS.love.split('|'),r=rng(29),pts=[];
 for(let i=0;i<1500;i++){const u=r(),v=r()*TAU,layer=i%5;const rad=(40+layer*46)*Math.sqrt(.35+.65*u),w=1+.14*Math.cos(6*v+layer);
  pts.push({x:360+Math.cos(v)*rad*w,y:380+Math.sin(v)*rad*w*.6-(1-u)*90+layer*16,col:['#ffd1e3','#ff9cc4','#ff6fa5','#e84f8a','#c93a75'][layer],s:r(),a:r()})}
 for(let i=0;i<260;i++){const u=i/260;pts.push({x:360+Math.sin(u*3)*18+(r()-.5)*14,y:500+u*380,col:'#4fd09a',s:r(),a:r()})}
 for(let i=0;i<260;i++){const d=i%2?1:-1,u=r(),w=(r()-.5)*2*Math.sin(u*3.14)*42;pts.push({x:360+d*u*170,y:740-u*90+w+(d>0?60:0),col:'#38b884',s:r(),a:r()})}
 return t=>{
  g.fillStyle='#050306';g.fillRect(0,0,W,H);
  const close=prog(t,9,11.5)*(1-prog(t,14,16.5)),z=1+close*5;
  g.save();g.beginPath();g.rect(0,0,W,930);g.clip();g.translate(360,420);g.scale(z,z);g.translate(-360,-420-close*30);
  pts.forEach((p,i)=>{const f=ease((t-p.a*4)/2.8),x=lerp((p.s*3000)%1600-440,p.x,f),y=lerp((p.a*2500)%900,p.y,f)+Math.sin(t*1.5+p.a*9)*2*f;
   if(x<360-420/z-60||x>360+420/z+60||y<420-520/z||y>420+520/z)return;
   g.globalAlpha=.35+.65*p.s;put(g,z>2?(p.big||(p.big=sprite(words[i%words.length],p.col,36,"'Noto Serif',serif"))):(p.small||(p.small=sprite(words[i%words.length],p.col,12,"'Noto Serif',serif"))),x,y,z>2?1/3:1)});
  g.restore();g.globalAlpha=1;
  label(g,'sentences',34,50,14,'#999',MONO,'400',200,'left');label(g,Math.min(22186,Math.round(prog(t,0,7)*22186)).toLocaleString(),34,84,34,'#fff',SANS,'800',300,'left');
  label(g,'pov: i wrote “'+tp.main+'” 22,000 times…',W/2,962,26,'#fff');
  g.globalAlpha=prog(t,17.5,18.5);label(g,tp.final,W/2,895,32,'#eee',SERIF,'italic 700');g.globalAlpha=1;
  codeBox(g,t,1000,'languageData.json',words.slice(0,18).map((w,i)=>[i*.9,`{ "lang": ${i+1}, "text": "${w}" },`]),tp.accent);
 };
}});

/* 7. Wheel of apologies */
registerTemplate({id:'wheel',title:'100 Ways Wheel',emoji:'🎡',main:'100 WAYS TO SAY SORRY',final:"I'm sorry. Always.",sub:'',accent:'#f4c46a',duration:22,photo:false,
setup({g,name,tp}){
 const base="I'm sorry|I was wrong|Please forgive me|I take the blame|That was my mistake|I should have listened|I owe you an apology|I didn't mean to hurt you|I miss your smile|I regret my words|I should have called|I'm sorry for the silence|I was careless|I'll do better|You deserved better|I broke your trust|I want to fix this|Let me make it up to you|I was too proud|I hear you now|I should have been there|No excuses|I'm sorry it took so long|Can we start again?|I value you|I was unfair|I spoke too soon|I forgot what matters|I'm here now|Your feelings matter".split('|');
 const list=Array.from({length:100},(_,i)=>i===99?tp.final:base[i%base.length]);
 return t=>{
  fillBg(g,'#0b0820','#2a0f30');
  g.fillStyle='#fff';for(let i=0;i<120;i++){g.globalAlpha=.15+.4*Math.abs(Math.sin(t+i));g.fillRect((i*271)%W,(i*163)%H,2,2)}g.globalAlpha=1;
  const n=Math.min(100,Math.floor(Math.max(0,t-.5)*6.2)),cy=620;
  g.save();g.translate(360,cy);g.rotate(t*.05);
  for(let i=0;i<n;i++){g.save();g.rotate(-Math.PI/2+i/100*TAU);g.globalAlpha=i===n-1?1:.8;g.font=`700 12px ${SANS}`;g.textBaseline='middle';g.textAlign='left';g.fillStyle=i===n-1?'#fff':`hsl(${235+i*1.5},75%,74%)`;g.fillText(list[i],165,0,165);g.restore()}
  g.restore();g.globalAlpha=1;
  g.strokeStyle=tp.accent;g.lineWidth=3;g.beginPath();g.arc(360,cy,348,-Math.PI/2,-Math.PI/2+TAU*n/100);g.stroke();
  g.strokeStyle='#ffffff22';g.lineWidth=1;g.beginPath();g.arc(360,cy,150,0,TAU);g.stroke();
  label(g,tp.main,360,cy-72,15,tp.accent,MONO,'700',270);
  const cur=list[Math.max(0,n-1)];const words=cur.split(' '),mid=Math.ceil(words.length/2);
  [words.slice(0,mid).join(' '),words.slice(mid).join(' ')].forEach((s,i)=>label(g,s,360,cy-18+i*42,38,'#fff',SERIF,'italic 700',260));
  label(g,'№ '+n,360,cy+80,15,tp.accent,MONO,'400');
  label(g,'from '+name,W/2,1100,24,'#d9c7e8',MONO,'400');
 };
}});

/* 8. Dot matrix zoom */
registerTemplate({id:'dotmatrix',title:'Dot Matrix Eyes',emoji:'👁️',main:'PEAK ENGINEERING',final:'worth every line of code',sub:'RENDERED DOT BY DOT',accent:'#e9ddc4',duration:18,photo:true,
setup({g,img,name,tp}){
 const P=samples(photoBox(img,720,900),7);
 const code=['import cv2, numpy as np','gray = cv2.cvtColor(photo, GRAY)','cells = resize(gray, (cols, rows))','for y, row in enumerate(cells):','    for x, v in enumerate(row):','        draw.dot(x, y, radius=v)'];
 return t=>{
  g.fillStyle='#0c0c10';g.fillRect(0,0,W,H);
  if(t<3.5){for(let i=0;i<26;i++){const s=code[i%6];label(g,s.slice(0,Math.max(0,(t*16-i)*5)|0),50,140+i*40,22,i%2?'#8fd0ff':'#e8c97a',MONO,'400',640,'left')}}
  else{
   const z=Math.pow(4.6,1-prog(t,8,14)),fx=lerp(285,360,prog(t,8,14)),fy=lerp(340,450,prog(t,8,14)),rev=prog(t,3.5,6.5);
   g.save();g.beginPath();g.rect(0,170,W,900);g.clip();g.translate(360,620);g.scale(z,z);g.translate(-fx,-fy);g.fillStyle=tp.accent;
   for(const p of P){if(p.y>rev*900||Math.abs(p.x-fx)>380/z||Math.abs(p.y-fy)>480/z)continue;const r=Math.max(.35,Math.pow(p.l,1.25)*4.3);g.beginPath();g.arc(p.x,p.y,r,0,TAU);g.fill()}
   g.restore();
  }
  g.fillStyle='#000';g.beginPath();g.roundRect(150,70,420,64,14);g.fill();label(g,tp.main,W/2,103,30,'#fff',SANS,'800',390);
  finale(g,tp,t,1140);label(g,'by '+name,W/2,1250,18,'#99a',MONO,'400');
 };
}});

/* 9. ASCII colour portrait */
registerTemplate({id:'ascii',title:'ASCII Eyes',emoji:'⌨️',main:'ascii_eyes.py',final:'eyes that say everything',sub:'DRAWN WITH CHARACTERS',accent:'#f0dccd',duration:20,photo:true,
setup({g,img,name,tp}){
 const P=samples(photoBox(img,720,900),6),ramp=" .:-=+*#%@";
 const layer=mk(720,900),x=layer.getContext('2d');x.font=`700 8px ${MONO}`;x.textAlign='center';x.textBaseline='middle';
 const full=()=>{x.clearRect(0,0,720,900);for(const p of P){x.fillStyle=`rgb(${p.R*.35|0},${p.G*.35|0},${p.B*.35|0})`;x.fillRect(p.x-3,p.y-3,6,6);x.fillStyle=`rgb(${Math.min(255,p.R*1.15+25)|0},${Math.min(255,p.G*1.15+18)|0},${Math.min(255,p.B*1.15+12)|0})`;x.fillText(ramp[1+Math.min(8,p.l*9|0)],p.x,p.y)}};
 full();
 const code=['import numpy as np','COLS = 110','RAMP = " .:-=+*#%@"','def load(photo):','    gray = to_gray(photo)','    return resize(gray, (COLS, ROWS))','appear = rng.random((ROWS, COLS))','for r in range(ROWS):','    for c in range(COLS):','        screen.blit(glyph[r][c])'];
 return t=>{
  g.fillStyle='#05050f';g.fillRect(0,0,W,H);
  const out=prog(t,11,14),vh=lerp(330,780,out),sy=lerp(190,0,out),sw=lerp(600,720,out),sh=sw*vh/720,sx=(720-sw)/2+Math.sin(t*.8)*8*(1-out),top=lerp(150,60,out);
  g.drawImage(layer,sx,sy,sw,Math.min(sh,900-sy),0,top,720,Math.min(sh,900-sy)*720/sw);
  const rev=prog(t,0,5);if(rev<1){g.fillStyle='#05050f';for(let yy=top;yy<top+vh;yy+=12)for(let xx=0;xx<720;xx+=12)if(((xx*13+yy*7)%101)/101>rev)g.fillRect(xx,yy,13,13)}
  finale(g,tp,t,lerp(620,880,out));
  codeBox(g,t,1000,tp.main,code.map((s,i)=>[i*1.3,s]),tp.accent);
 };
}});

/* 10. Golden word portrait: one big phrase, slow pull-out to the photo, then warm close-ups */
registerTemplate({id:'gold',title:'Golden Love Words',emoji:'✨',main:'I love you',final:'until it became you',sub:'before 2026 ends, he sent me this',accent:'#f2b36b',duration:16,photo:true,
setup({g,img,name,tp}){
 const SW=720,SH=750,SS=3,font=s=>`700 ${s}px 'Playfair Display','Noto Serif','Noto Serif Bengali',serif`;
 const langs='I love you|ভালোবাসি|Te amo|Je t’aime|Ich liebe dich|Ti amo|Eu te amo|Я тебя люблю|愛してる|사랑해|我爱你|أحبك|دوستت دارم|Seni seviyorum|Kocham cię|Σ’ αγαπώ|Aku cinta kamu|Anh yêu em|Nakupenda|Mahal kita|Szeretlek|Volim te|Miluji tě|Aš tave myliu|Ik hou van jou|Jag älskar dig|माझं प्रेम आहे|मैं तुमसे प्यार करता हूँ'.split('|');
 const names=['Spanish','French','German','Italian','Persian','Korean','Bengali','Hindi','Arabic','Greek','Polish','Swahili'];
 const tones=['#fff4dc','#ffd79a','#f3a873','#e7b77d','#fbe6c2'];
 /* photo fills the whole stage, as in a close portrait */
 const base=mk(SW*2,SH*2),bx=base.getContext('2d'),k=Math.max(base.width/img.width,base.height/img.height);
 bx.drawImage(img,(base.width-img.width*k)/2,(base.height-img.height*k)*.3,img.width*k,img.height*k);
 const sepia=mk(SW*2,SH*2),warm=mk(SW*2,SH*2);
 {const d=bx.getImageData(0,0,base.width,base.height),px=d.data,s=sepia.getContext('2d'),w=warm.getContext('2d'),o=s.createImageData(base.width,base.height),q=w.createImageData(base.width,base.height);
  const hist=new Array(256).fill(0);for(let i=0;i<px.length;i+=4)hist[(px[i]*.3+px[i+1]*.59+px[i+2]*.11)|0]++;
  let lo=0,hi=255,n=0;const cut=px.length/4*.01;while(lo<255&&(n+=hist[lo])<cut)lo++;n=0;while(hi>0&&(n+=hist[hi])<cut)hi--;
  const stops=[[12,6,3],[92,56,36],[196,146,104],[255,238,212]];
  for(let i=0;i<px.length;i+=4){const l=clamp((px[i]*.3+px[i+1]*.59+px[i+2]*.11-lo)/Math.max(1,hi-lo)),v=(l*.4+l*l*(3-2*l)*.6)*2.999,j=v|0,f=v-j,a=stops[j],b=stops[j+1];
   o.data[i]=a[0]+(b[0]-a[0])*f;o.data[i+1]=a[1]+(b[1]-a[1])*f;o.data[i+2]=a[2]+(b[2]-a[2])*f;o.data[i+3]=255;
   q.data[i]=Math.min(255,px[i]*1.18+8);q.data[i+1]=px[i+1]*1.02;q.data[i+2]=px[i+2]*.86;q.data[i+3]=255}
  s.putImageData(o,0,0);w.putImageData(q,0,0)}
 /* rows of words with the main phrase exactly in the middle */
 const RH=6,FS=6.3,words=[],r=rng(31),m=mk(1,1).getContext('2d');m.font=font(FS);
 const mw=textWidth(m,tp.main),mid=Math.round(SH/2/RH);
 for(let row=0;row*RH<SH+RH;row++){const y=row*RH+SH/2-mid*RH;let x=-r()*30;
  const fill=end=>{while(x<end){const s=r()<.12?tp.main:langs[r()*langs.length|0],w=textWidth(m,s);if(end<SW&&x+w>end)break;words.push({s,x,y,w,c:tones[r()*tones.length|0]});x+=w+1.4}};
  if(row===mid){fill(SW/2-mw/2-1.4);words.push({s:tp.main,x:SW/2-mw/2,y,w:mw,c:'#fff8ea'});x=SW/2+mw/2+1.4}
  fill(SW+10)}
 const paint=(c,col)=>{c.font=font(FS);c.textBaseline='middle';for(const w of words){c.fillStyle=col?w.c:'#fff';c.fillText(w.s,w.x,w.y)}};
 const mask=mk(SW*SS,SH*SS),tinted=mk(SW*SS,SH*SS);for(const[c,col]of[[mask,0],[tinted,1]]){const x=c.getContext('2d');x.scale(SS,SS);paint(x,col)}
 const tmp=mk(SW*1.5,SH*1.5),tx=tmp.getContext('2d'),small=mk(180,188),sx=small.getContext('2d');
 const view=(c,v,q)=>c.setTransform(v.z*q,0,0,v.z*q,(SW/2-v.cx*v.z)*q,(SH/2-v.cy*v.z)*q);
 function layer(v,src){
  tx.setTransform(1,0,0,1,0,0);tx.globalCompositeOperation='source-over';tx.clearRect(0,0,tmp.width,tmp.height);view(tx,v,1.5);
  if(v.z<=2)tx.drawImage(src?mask:tinted,0,0,SW,SH);
  else{const x0=v.cx-SW/2/v.z,x1=v.cx+SW/2/v.z,y0=v.cy-SH/2/v.z-RH,y1=v.cy+SH/2/v.z+RH;tx.font=font(FS);tx.textBaseline='middle';tx.fillStyle='#fff';
   for(const w of words){if(w.y<y0||w.y>y1||w.x>x1||w.x+w.w<x0)continue;if(!src)tx.fillStyle=w.c;tx.fillText(w.s,w.x,w.y)}}
  if(src){tx.globalCompositeOperation='source-in';tx.drawImage(src,0,0,SW,SH)}
 }
 /* close-up stops: eye, other eye, lips, ear */
 const stops=[[.43,.36,3.1],[.59,.35,3.1],[.50,.54,2.7],[.31,.47,3.4]].map(p=>({cx:p[0]*SW,cy:p[1]*SH,z:p[2]}));
 /* if a face was found, aim at the real eyes, lips and earring */
 if(img.face){const fk=Math.max(SW/img.width,SH/img.height);['eyeL','eyeR','lips','pearl'].forEach((n,i)=>{const [u,v]=img.face[n];stops[i].cx=(SW-img.width*fk)/2+u*img.width*fk;stops[i].cy=(SH-img.height*fk)*.3+v*img.height*fk})}
 const center={cx:SW/2,cy:SH/2},T0=7.2,STEP=1.95;
 const mix=(a,b,f)=>({z:a.z*Math.pow(b.z/a.z,f),cx:lerp(a.cx,b.cx,f),cy:lerp(a.cy,b.cy,f)});
 function camera(t){
  if(t<.8)return{...center,z:10-t*.4};
  if(t<5.2)return{...center,z:Math.exp(Math.log(9.68)*(1-ease((t-.8)/4.4)))};
  if(t<T0)return{...center,z:1+.3*ease((t-5.2)/(T0-5.2))};
  const i=Math.min(3,(t-T0)/STEP|0),f=ease((t-T0-i*STEP)/.6),from=i?stops[i-1]:{...center,z:1.3},v=mix(from,stops[i],f);
  v.z*=1+.06*clamp((t-T0-i*STEP)/STEP);return v;
 }
 const code=[[0,`type('${tp.main}')`],[1.2,'const words = inEveryLanguage(60)'],[2,'camera.pullOut({ slowly: true })'],[3.8,'words.turnInto(herPhoto)'],[T0,'touch(eyes, smile, pearl).glow()'],[14.4,'send(herLink)']];
 function draw(v,toPhoto,colour,show){
  g.save();view(g,v,g.canvas.width/W);
  if(toPhoto>0){g.globalAlpha=(.42-.04*colour)*toPhoto;g.drawImage(sepia,0,0,SW,SH);if(colour){g.globalAlpha=.3*colour;g.drawImage(warm,0,0,SW,SH)}}
  g.restore();
  if(toPhoto<1){layer(v,null);g.globalAlpha=(1-toPhoto)*show;g.drawImage(tmp,0,0,SW,SH)}
  if(toPhoto>0){layer(v,colour>.5?warm:sepia);g.globalAlpha=toPhoto;g.drawImage(tmp,0,0,SW,SH);g.globalCompositeOperation='lighter';g.globalAlpha=(.55-.05*colour)*toPhoto;g.drawImage(tmp,0,0,SW,SH);g.globalCompositeOperation='source-over'}
  g.globalAlpha=1;
 }
 return t=>{
  const v=camera(t),toPhoto=prog(t,2.6,4.8),close=prog(t,T0,T0+.5);
  g.fillStyle='#0d0703';g.fillRect(0,0,W,H);
  g.save();g.beginPath();g.rect(0,0,SW,SH);g.clip();
  draw(v,toPhoto,close,.07+.93*prog(t,.7,2.6));
  /* motion blur while the camera travels */
  const before=camera(Math.max(0,t-.07));
  if(t>T0&&Math.hypot(before.cx-v.cx,before.cy-v.cy)*v.z>18){g.globalAlpha=1;for(let i=1;i<=3;i++){const q=camera(t-.03*i);g.save();g.globalAlpha=.22;view(g,q,g.canvas.width/W);g.drawImage(warm,0,0,SW,SH);g.restore()}}
  if(t>T0){const u=(t-T0)%STEP,i=(t-T0)/STEP|0;if(i<4&&u<.6){const k=Math.sin(Math.PI*u/.6);
    sx.setTransform(1,0,0,1,0,0);sx.clearRect(0,0,180,188);sx.drawImage(g.canvas,0,0,g.canvas.width,SH*g.canvas.width/W,0,0,180,188);
    for(let n=-4;n<=4;n++){g.globalAlpha=.17*k;g.drawImage(small,n*22*k,0,SW,SH)}g.globalAlpha=1}}
  /* soft glow */
  sx.setTransform(1,0,0,1,0,0);sx.clearRect(0,0,180,188);sx.drawImage(g.canvas,0,0,g.canvas.width,SH*g.canvas.width/W,0,0,180,188);
  g.globalCompositeOperation='lighter';g.globalAlpha=.28-.18*close;g.drawImage(small,0,0,SW,SH);g.globalCompositeOperation='source-over';g.globalAlpha=1;
  if(t<2){const a=1-prog(t,.8,2),z=v.z/10;g.save();g.globalAlpha=a;g.translate(SW/2,SH/2);g.scale(z,z);g.shadowColor='#ffb066';g.shadowBlur=40;label(g,tp.main,0,0,92,'#fff6e4',"'Playfair Display','Noto Serif Bengali',serif",'700',640);g.restore()}
  if(t>T0){
   const i=Math.min(3,(t-T0)/STEP|0),u=t-T0-i*STEP,x=SW/2+Math.sin(t*2.3)*22,y=SH/2+Math.cos(t*1.7)*16;
   {const born=prog(u,.45,1),rr=rng(100+i);g.save();g.globalCompositeOperation='lighter';
    const halo=g.createRadialGradient(x,y,0,x,y,170);halo.addColorStop(0,'#ff9a5a55');halo.addColorStop(1,'#ff9a5a00');g.globalAlpha=born;g.fillStyle=halo;g.fillRect(x-170,y-170,340,340);
    g.textAlign='center';g.textBaseline='middle';g.shadowColor='#ffb066';g.shadowBlur=10;
    for(let n=0;n<16;n++){const an=rr()*TAU,d=30+rr()*125,size=13+(1-d/155)*20;g.globalAlpha=born*(1-d/190)*(1-prog(u,STEP-.3,STEP));g.fillStyle=n%3?'#fff3e0':'#ffc27a';g.font=font(size);
     g.fillText(langs[(n*5+i*7)%langs.length],x+Math.cos(an)*d*1.3,y+Math.sin(an)*d-(u-1)*14)}
    g.restore()}
   g.strokeStyle='#fff';g.lineWidth=2;g.beginPath();g.arc(x,y,17,0,TAU);g.stroke();g.fillStyle='#fff';g.beginPath();g.arc(x-4,y-4,2.5,0,TAU);g.fill();
   const a=prog(u,.6,.9)*(1-prog(u,STEP-.25,STEP));if(a){g.globalAlpha=a;g.fillStyle='#1a0e07d9';g.strokeStyle='#f2b36b66';g.beginPath();g.roundRect(x-70,y-78,140,38,19);g.fill();g.stroke();label(g,names[(i*3+1)%names.length],x,y-59,22,'#fff1da',SERIF,'italic 700',124);g.globalAlpha=1}
  }
  const vg=g.createRadialGradient(SW/2,SH*.45,240,SW/2,SH*.45,560);vg.addColorStop(0,'#0d070300');vg.addColorStop(1,'#0d0703dd');g.fillStyle=vg;g.fillRect(0,0,SW,SH);
  const fade=g.createLinearGradient(0,SH-110,0,SH);fade.addColorStop(0,'#0d070300');fade.addColorStop(1,'#0d0703');g.fillStyle=fade;g.fillRect(0,SH-110,SW,110);
  const top=g.createLinearGradient(0,0,0,150);top.addColorStop(0,'#0d0703cc');top.addColorStop(1,'#0d070300');g.fillStyle=top;g.fillRect(0,0,SW,150);
  g.shadowColor='#000';g.shadowBlur=16;
  g.globalAlpha=1-prog(t,1.3,1.8);{const [h,...r]=tp.sub.split(', ');label(g,h+(r.length?',':''),SW/2,70,50,'#fff3e2',SERIF,'italic 700',640);if(r.length)label(g,r.join(', '),SW/2,125,50,'#fff3e2',SERIF,'italic 700',640)}
  g.globalAlpha=prog(t,1.7,2.2)*(1-prog(t,4.2,4.7));label(g,'one love, every language…',SW/2,52,40,'#fff3e2',SERIF,'italic 700',660);
  g.globalAlpha=prog(t,4.9,5.4)*(1-prog(t,T0-.4,T0));label(g,tp.final,SW/2,52,42,'#fff3e2',SERIF,'italic 700',660);
  g.globalAlpha=1;g.shadowBlur=0;g.restore();
  label(g,`he wrote “${tp.main}” in 60 languages`,W/2,782,27,'#fff',SANS,'600',660);label(g,'and it turned into me',W/2,817,27,'#fff',SANS,'600',660);
  g.fillStyle='#19100a';g.strokeStyle='#3a281b';g.lineWidth=1.5;g.beginPath();g.roundRect(20,850,680,270,14);g.fill();g.stroke();
  g.beginPath();g.moveTo(20,890);g.lineTo(700,890);g.stroke();
  label(g,'for-her.ts',40,871,15,'#8d7461',MONO,'400',200,'left');label(g,Math.round(lerp(1,14442,prog(t,0,5.6))).toLocaleString()+` “${tp.main}”s`,680,871,15,'#8d7461',MONO,'400',360,'right');
  code.forEach(([at,line],i)=>{if(t<at)return;const y=915+i*32,cur=!code[i+1]||t<code[i+1][0];if(cur){g.fillStyle='#f2b36b22';g.fillRect(22,y-15,676,30)}
   label(g,String(i+1),46,y,16,'#6d5646',MONO,'400');label(g,typed(line,(t-at)*30)+(cur&&(t*2|0)%2?'|':''),72,y,18,i===0?'#ffcf94':'#f0dcc6',MONO,'400',610,'left')});
  label(g,name,W/2,1160,22,'#fff',SANS,'600');
 };
}});
registerTemplate({id:'ascii-eyes-code',title:'ASCII Eyes Code',emoji:'👀',main:'I love you',final:'until the words became you',sub:'something I had to tell you',accent:'#f2b36b',duration:27,photo:true,
setup({g,img}){
 const TOP=150,BH=430,CW=5,CH=7,COLS=144,ROWS=Math.ceil(BH/CH),S=2,RAMP=" .:-=+*cs#%@W";
 /* eye band from the cropped photo */
 const small=mk(COLS,ROWS),sx=small.getContext('2d'),bh=img.width*BH/720,by=clamp(img.height*.4-bh/2,0,Math.max(0,img.height-bh));
 sx.drawImage(img,0,by,img.width,Math.min(bh,img.height),0,0,COLS,ROWS);
 const px=sx.getImageData(0,0,COLS,ROWS).data;
 /* draw every character once, then only move this picture: fast on phones */
 const art=mk(720*S,BH*S),a=art.getContext('2d');a.scale(S,S);a.font="800 8.6px "+MONO;a.textAlign='center';a.textBaseline='middle';
 for(let y=0;y<ROWS;y++)for(let x=0;x<COLS;x++){
  const i=(y*COLS+x)*4,r=px[i],gr=px[i+1],b=px[i+2],l=(r*.3+gr*.59+b*.11)/255;
  const col=(k,add)=>`rgb(${Math.min(255,r*k*1.05+add)|0},${Math.min(255,gr*k+add)|0},${Math.min(255,b*k*.92+add)|0})`;
  a.fillStyle=col(.82,0);a.fillRect(x*CW,y*CH,CW+.3,CH+.3);
  a.fillStyle=col(1.45,34);a.fillText(RAMP[Math.min(RAMP.length-1,1+l*(RAMP.length-1)|0)],x*CW+CW/2,y*CH+CH/2);
 }
 const code=`import pygame
import cv2
import numpy as np

# ---------------- SETTINGS ----------------
PHOTO = "her_eyes.jpg"   # your photo
COLS = 144               # characters per row
FONT_SIZE = 8
BG = (5, 5, 26)          # dark navy background
RAMP = " .:-=+*cs#%@W"   # dark -> bright

def load_cells(path):
    img = cv2.imread(path)
    h, w = img.shape[:2]
    rows = int(COLS * h / w * 0.7)
    small = cv2.resize(img, (COLS, rows))
    gray = cv2.cvtColor(small, cv2.COLOR_BGR2GRAY)
    return small, gray / 255.0

def draw(screen, font, small, gray):
    screen.fill(BG)
    for r, line in enumerate(gray):
        for c, v in enumerate(line):
            ch = RAMP[int(v * (len(RAMP) - 1))]
            b, g, red = small[r, c]
            glyph = font.render(ch, True, (red, g, b))
            screen.blit(glyph, (c * 5, r * 7))

def main():
    pygame.init()
    screen = pygame.display.set_mode((720, 430))
    font = pygame.font.SysFont("consolas", FONT_SIZE)
    small, gray = load_cells(PHOTO)
    clock = pygame.time.Clock()
    while True:
        draw(screen, font, small, gray)
        pygame.display.flip()
        clock.tick(30)

if __name__ == "__main__":
    main()`.split('\n');
 const total=code.reduce((n,s)=>n+s.length+1,0),rect=(c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
 const write=(s,x,y,c,size=14)=>{g.fillStyle=c;g.font=size+'px '+MONO;g.textAlign='left';g.textBaseline='middle';g.fillText(s,x,y)};
 const dots=y=>['#ff5f57','#febc2e','#28c840'].forEach((c,i)=>{g.fillStyle=c;g.beginPath();g.arc(20+i*20,y,6,0,7);g.fill()});
 return t=>{
  rect('#05051a',0,0,720,1280);rect('#2b2b2b',0,0,720,34);dots(17);
  /* slow push in with a little drift */
  const z=1.02+.16*ease(t/27),dx=Math.sin(t*.45)*5,dy=Math.cos(t*.33)*3;
  g.save();g.beginPath();g.rect(0,TOP,720,BH);g.clip();
  g.drawImage(art,360-360*z+dx,TOP+BH/2-BH/2*z+dy,720*z,BH*z);g.restore();
  rect('#c9a35a',0,TOP+BH,720,2);
  /* editor */
  rect('#323233',0,700,720,30);dots(715);write('File  Edit  Selection  View  Go',84,715,'#ccc',12);write('ascii_eyes.py - Visual Studio Code',420,715,'#aaa',12);
  rect('#252526',0,730,720,32);rect('#1e1e1e',44,730,150,32);rect('#007acc',44,730,150,2);write('ascii_eyes.py  ●',56,747,'#fff',13);
  rect('#1e1e1e',0,762,720,490);rect('#333333',0,730,44,522);for(let i=0;i<4;i++){g.strokeStyle='#858585';g.lineWidth=2;g.strokeRect(13,748+i*46,18,20)}
  let left=total*clamp(t/25)|0;const shown=[];
  for(const s of code){shown.push(typed(s,left));left-=s.length+1;if(left<0)break}
  const first=Math.max(0,shown.length-22);
  shown.slice(first).forEach((s,i)=>{const y=780+i*21.5,c=/^\s*#/.test(s)?'#6a9955':/^\s*(import|def|for|while|if|return|from)\b/.test(s)?'#c586c0':/"/.test(s)?'#ce9178':'#9cdcfe';
   write(String(first+i+1).padStart(3),56,y,'#6e7681',13);write(s,100,y,c,13.5)});
  const last=shown[shown.length-1];g.font='13.5px '+MONO;
  if(t*2%2<1)rect('#fff',101+g.measureText(last).width,772+(shown.length-1-first)*21.5,2,16);
  rect('#007acc',0,1252,720,28);write('⎇ main    ⊗ 0  ⚠ 0',14,1266,'#fff',12);
 };
}});
