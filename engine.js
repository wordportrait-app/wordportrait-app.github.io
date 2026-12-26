'use strict';
const W=720,H=1280,DUR=20;
const mk=(w,h)=>{const c=document.createElement('canvas');c.width=Math.max(1,w|0);c.height=Math.max(1,h|0);return c};
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
const ease=x=>{x=clamp(x);return x*x*(3-2*x)};
const prog=(t,a,b)=>ease((t-a)/(b-a));
const SERIF="'Cormorant Garamond',serif",SANS="'Poppins',system-ui,sans-serif",MONO="'JetBrains Mono',monospace";
const rng=s=>()=>(s=(s*16807)%2147483647)/2147483647;

const WORDS={
 sorry:"I'm sorry|দুঃখিত|মাফ করো|माफ़ करना|Lo siento|Je suis désolé|Es tut mir leid|Mi dispiace|Desculpa|Прости меня|ごめんね|미안해|对不起|آسف|معاف کرنا|Özür dilerim|Przepraszam|Förlåt|Συγγνώμη|ขอโทษ|Xin lỗi|Samahani|Patawad",
 love:"I love you|ভালোবাসি|प्यार|Te amo|Je t'aime|Ich liebe dich|Ti amo|Я тебя люблю|愛してる|사랑해|我爱你|أحبك|دوستت دارم|Seni seviyorum|Kocham cię|Σ' αγαπώ|ฉันรักคุณ|Anh yêu em|Nakupenda|Mahal kita",
 bday:"Happy Birthday|শুভ জন্মদিন|जन्मदिन मुबारक|Feliz cumpleaños|Joyeux anniversaire|Alles Gute|Buon compleanno|С днём рождения|誕生日おめでとう|생일 축하해|生日快乐|عيد ميلاد سعيد|İyi ki doğdun|Gefeliciteerd|Χρόνια πολλά",
 miss:"I miss you|তোমাকে মিস করি|याद आती है|Te extraño|Tu me manques|Ich vermisse dich|Mi manchi|Я скучаю|会いたい|보고 싶어|我想你|اشتقت لك|Seni özledim|Tęsknię|Nakumiss",
 thanks:"Thank you|ধন্যবাদ|धन्यवाद|Gracias|Merci|Danke|Grazie|Obrigado|Спасибо|ありがとう|감사합니다|谢谢|شكرا|Teşekkürler|Dziękuję|Asante|Salamat",
 mom:"Love you Mom|মা তোমাকে ভালোবাসি|माँ|Mamá|Maman|Mutter|Mamma|Мама|お母さん|엄마|妈妈|أمي|Anne|Mama",
 eid:"Eid Mubarak|ঈদ মোবারক|ईद मुबारक|عيد مبارك|عید مبارک|Selamat Hari Raya|İyi Bayramlar|Bonne fête de l'Aïd|Feliz Eid",
 year:"Happy New Year|শুভ নববর্ষ|नया साल मुबारक|Feliz Año Nuevo|Bonne année|Frohes neues Jahr|Buon anno|С Новым годом|明けましておめでとう|새해 복 많이 받으세요|新年快乐|Yeni yılın kutlu olsun"
};
const T=(id,emoji,title,style,main,final,sub,accent,words)=>({id,emoji,title,style,main,final,sub,accent,words});
const BUILTIN=[
 T('sorry','🥺','Sorry Letter','word',"I'm sorry",'please forgive me','SEND THIS TO SOMEONE SPECIAL','#ff4d74',WORDS.sorry),
 T('love','❤️','Love Portrait','word','I love you','will you stay?','FOR MY FAVOURITE PERSON','#ff2d61',WORDS.love),
 T('bday','🎂','Birthday Wish','word','Happy Birthday','happy birthday!','MADE WITH LOVE','#ffb02e',WORDS.bday),
 T('miss','🌙','Miss You','word','I miss you','come back soon','THINKING OF YOU','#7c9cff',WORDS.miss),
 T('thanks','🙏','Thank You','word','Thank you','thank you, always','FOR EVERYTHING','#2ed3a0',WORDS.thanks),
 T('mom','🌷','For Mom','word','Love you Mom','my whole world','FOR THE BEST MOM','#ff8ac2',WORDS.mom),
 T('eid','🌙','Eid Mubarak','word','Eid Mubarak','Eid Mubarak','BLESSINGS TO YOU AND YOUR FAMILY','#35d07f',WORDS.eid),
 T('year','🎆','New Year','word','Happy New Year','happy new year','HERE IS TO NEW BEGINNINGS','#ffd24a',WORDS.year),
 T('stardust','✨','Stardust','particles','You are magic','you are magic','A MILLION LIGHTS, ONE FACE','#8fd8ff',''),
 T('hearts','💞','Heart Mosaic','hearts','My heart','all of my heart','EVERY HEART IS FOR YOU','#ff3d6e',''),
 T('matrix','💻','Code Rain','rain','Loading you','access granted','DECODED PIXEL BY PIXEL','#38ff88',''),
 T('pop','🎨','Pop Dots','halftone','Icon mode','simply iconic','COMIC ART PORTRAIT','#ffcc00','')
];

function fit(x,img,bx,by,bw,bh){const k=Math.min(bw/img.width,bh/img.height),w=img.width*k,h=img.height*k;x.drawImage(img,bx+(bw-w)/2,by+(bh-h)/2,w,h)}
/* whole cropped photo stays visible; a soft blurred copy fills the space around it */
function compose(img,w,h){
 const c=mk(w,h),x=c.getContext('2d'),s=mk(w/24,h/24),k=Math.max(s.width/img.width,s.height/img.height);
 s.getContext('2d').drawImage(img,(s.width-img.width*k)/2,(s.height-img.height*k)/2,img.width*k,img.height*k);
 x.imageSmoothingQuality='high';x.drawImage(s,0,0,w,h);x.fillStyle='#000a';x.fillRect(0,0,w,h);fit(x,img,0,0,w,h);return c;
}
function label(g,s,x,y,size,col,fam=SANS,weight='600',max=W-48,align='center'){
 g.font=`${weight} ${size}px ${fam}`;g.fillStyle=col;g.textAlign=align;g.textBaseline='middle';g.fillText(s,x,y,max);
}
function finale(g,tp,t,y){
 const a=prog(t,DUR-6,DUR-5);if(!a)return;
 g.save();g.globalAlpha=a;g.shadowColor=tp.accent;g.shadowBlur=30;
 const b=1+.04*Math.pow(Math.max(0,Math.sin(t*6)),6);
 label(g,tp.final,W/2,y,76*b,tp.accent,SERIF,'italic 700');
 g.shadowBlur=8;label(g,tp.sub,W/2,y+62,19,'#fff',MONO,'400');
 for(let i=0;i<24;i++){const q=((t-DUR+6)*(.14+i%5*.03)+i*.137)%1;g.globalAlpha=a*(1-q)*.8;label(g,i%3?'✦':'♥',(i*173)%W,H-q*H*.8,12+i%4*6,tp.accent)}
 g.restore();
}
function samples(src,step){
 const d=src.getContext('2d').getImageData(0,0,src.width,src.height).data,out=[],r=rng(11);
 for(let y=step/2;y<src.height;y+=step)for(let x=step/2;x<src.width;x+=step){
  const i=((y|0)*src.width+(x|0))*4,R=d[i],G=d[i+1],B=d[i+2];
  out.push({x,y,R,G,B,l:(R*.3+G*.59+B*.11)/255,a:r(),b:r()});
 }
 return out;
}
function header(g,tp,name,t){
 g.globalAlpha=prog(t,.3,1.2);label(g,tp.main,W/2,84,56,'#fff',SERIF,'italic 700');
 label(g,'for you, by '+name,W/2,136,18,'#bbb',MONO,'400');g.globalAlpha=1;
}

function mosaicScene(tp,img,name,g){
 const src=compose(img,W,900),top=180,bg=mk(W,H),b=bg.getContext('2d');
 const gr=b.createLinearGradient(0,0,0,H);gr.addColorStop(0,'#120814');gr.addColorStop(1,'#030205');b.fillStyle=gr;b.fillRect(0,0,W,H);
 let draw;
 if(tp.style==='particles'){
  const P=samples(src,6);
  draw=t=>{
   for(const p of P){
    const f=ease((t-1-p.a*3)/4.5),an=p.a*6.283+t*(.5+p.b),rad=200+p.b*520;
    const sx=W/2+Math.cos(an)*rad,sy=640+Math.sin(an)*rad*1.3;
    const x=sx+(p.x-sx)*f+Math.sin(t*2+p.a*9)*1.2,y=sy+(p.y+top-sy)*f;
    g.fillStyle=f<.6?tp.accent:`rgb(${p.R},${p.G},${p.B})`;
    const s=2+4.2*f;g.fillRect(x-s/2,y-s/2,s,s);
   }
   g.globalAlpha=prog(t,9,11);g.drawImage(src,0,top);g.globalAlpha=1;
  };
 }else if(tp.style==='hearts'){
  const P=samples(src,11),sprite=new Map();
  const heart=(r,gn,bl)=>{const key=(r>>5)+','+(gn>>5)+','+(bl>>5);let c=sprite.get(key);if(!c){c=mk(30,30);const x=c.getContext('2d');x.font='34px serif';x.textAlign='center';x.textBaseline='middle';x.fillStyle=`rgb(${r},${gn},${bl})`;x.fillText('♥',15,16);sprite.set(key,c)}return c};
  draw=t=>{
   g.globalAlpha=.3*prog(t,6,9);g.drawImage(src,0,top);g.globalAlpha=1;
   for(const p of P){
    const f=ease((t-.5-(p.y/900)*4-p.a)/2.2);if(!f)continue;
    const s=15*f*(1+.08*Math.sin(t*4+p.a*20)),y=p.y+top-(1-f)*(300+p.b*300);
    g.drawImage(heart(p.R,p.G,p.B),p.x-s/2,y-s/2,s,s);
   }
   g.globalAlpha=.7*prog(t,11,13);g.drawImage(src,0,top);g.globalAlpha=1;
  };
 }else if(tp.style==='rain'){
  const cell=10,P=samples(src,cell),chars='01アイウエオカキクケコABCDEF$#%&';
  draw=t=>{
   const col=prog(t,11,14);
   g.font=`700 12px ${MONO}`;g.textAlign='center';g.textBaseline='middle';
   for(const p of P){
    const c=p.x/cell|0,delay=((c*37)%23)/8,head=(t-.3-delay)*190;
    if(p.y>head)continue;
    const near=clamp(1-(head-p.y)/90),v=Math.pow(p.l,1.1);
    g.fillStyle=near>.6?'#eafff0':`rgba(56,255,136,${clamp(v*1.25+near*.4,0,1)})`;
    g.fillText(chars[(c*7+(p.y/cell|0)*13+((t*6+p.a*9)|0)*(p.b<.15?1:0))%chars.length],p.x,p.y+top);
   }
   g.globalAlpha=col*.85;g.drawImage(src,0,top);g.globalAlpha=1;
  };
 }else{
  const P=samples(src,12);
  draw=t=>{
   g.fillStyle=tp.accent;g.globalAlpha=prog(t,0,1);g.fillRect(0,top,W,900);g.globalAlpha=1;
   for(const p of P){
    const f=ease((t-.8-Math.hypot(p.x-360,p.y-450)/110)/1.5);if(!f)continue;
    g.fillStyle='#160b1d';g.beginPath();g.arc(p.x,p.y+top,Math.sqrt(1-p.l)*8.2*f,0,7);g.fill();
   }
   const wipe=prog(t,10,12.5)*900;
   if(wipe>0){g.drawImage(src,0,0,W,wipe,0,top,W,wipe);g.fillStyle='#fff';if(wipe<900)g.fillRect(0,top+wipe-3,W,6)}
  };
 }
 return t=>{g.drawImage(bg,0,0);draw(t);header(g,tp,name,t);finale(g,tp,t,1135)};
}

function wordScene(tp,img,name,g,out){
 const SH=730,K=1.5,list=String(tp.words||tp.main).split('|').map(s=>s.trim()).filter(Boolean),RH=5.3,FS=5.5;
 const font=s=>`700 ${s}px 'Noto Serif',serif`;
 const color=compose(img,W*2,SH*2),gray=mk(W*2,SH*2),mask=mk(W*3,SH*3),pink=mk(W*3,SH*3),tmp=mk(W*K,SH*K),tx=tmp.getContext('2d');
 {const x=gray.getContext('2d');x.drawImage(color,0,0);const d=x.getImageData(0,0,W*2,SH*2),p=d.data;
  for(let i=0;i<p.length;i+=4){const v=clamp((p[i]*.3+p[i+1]*.59+p[i+2]*.11)/255*1.12-.03),o=(v*.5+v*v*(3-2*v)*.5)*255;p[i]=p[i+1]=p[i+2]=o}
  x.putImageData(d,0,0)}
 const words=[],rnd=rng(7),m=mask.getContext('2d');m.font=font(FS);
 const mw=m.measureText(tp.main).width,mid=Math.round(SH/2/RH);
 for(let r=0;r*RH<SH+RH;r++){
  const y=r*RH+SH/2-mid*RH;let x=-rnd()*30;
  const fill=end=>{while(x<end){const s=list[rnd()*list.length|0],w=m.measureText(s).width;if(end<W&&x+w>end)break;words.push({s,x,y,w,c:rnd()<.45?tp.accent:'#fff6f8'});x+=w+1.2}};
  if(r===mid){fill(W/2-mw/2-1.2);words.push({s:tp.main,x:W/2-mw/2,y,w:mw,c:tp.accent});x=W/2+mw/2+1.2}
  fill(W+10);
 }
 for(const [cv,col] of[[mask,0],[pink,1]]){const c=cv.getContext('2d');c.scale(3,3);c.font=font(FS);c.textBaseline='middle';c.fillStyle='#fff';for(const w of words){if(col)c.fillStyle=w.c;c.fillText(w.s,w.x,w.y)}}
 function layer(v,src){
  tx.setTransform(1,0,0,1,0,0);tx.globalCompositeOperation='source-over';tx.clearRect(0,0,tmp.width,tmp.height);
  tx.setTransform(v.z*K,0,0,v.z*K,(W/2-v.cx*v.z)*K,(SH/2-v.cy*v.z)*K);
  if(v.z*K<=3)tx.drawImage(src?mask:pink,0,0,W,SH);
  else{const x0=v.cx-W/2/v.z,x1=v.cx+W/2/v.z,y0=v.cy-SH/2/v.z-RH,y1=v.cy+SH/2/v.z+RH;tx.font=font(FS);tx.textBaseline='middle';tx.fillStyle='#fff';
   for(const w of words){if(w.y<y0||w.y>y1||w.x>x1||w.x+w.w<x0)continue;if(!src)tx.fillStyle=w.c;tx.fillText(w.s,w.x,w.y)}}
  if(src){tx.globalCompositeOperation='source-in';tx.drawImage(src,0,0,W,SH)}
 }
 const pts=[[.34,.5],[.43,.36],[.5,.58],[.62,.5]],Z=14,C={cx:W/2,cy:SH/2};
 function camera(t){
  if(t<1.5)return{...C,z:Z-t*.3};
  if(t<7)return{...C,z:Math.exp(Math.log(Z-.45)*(1-prog(t,1.5,7)))};
  if(t<9)return{...C,z:1+.03*prog(t,7,9)};
  const k=[{...C,z:1.03},...pts.map(p=>({cx:p[0]*W,cy:p[1]*SH,z:3})),{...C,z:1}];
  if(t<15){const i=Math.min(4,(t-9)/1.2|0),f=ease(((t-9)/1.2-i)/.7),a=k[i],b=k[i+1];return{z:a.z*Math.pow(b.z/a.z,f),cx:a.cx+(b.cx-a.cx)*f,cy:a.cy+(b.cy-a.cy)*f}}
  return{...C,z:1+.04*prog(t,15,DUR)};
 }
 const code=[[0,`// say it 9,000 times`],[.8,`const words = sayIn(allLanguages)`],[1.8,`camera.zoomOut("${tp.main}")`],[4.5,`words.become(myPhoto)`],[9,`cursor.visit(face).shine()`],[14,`say("${tp.final}").beat()`]];
 return t=>{
  const v=camera(t),ph=prog(t,3,6);
  g.fillStyle='#050207';g.fillRect(0,0,W,H);
  g.save();g.beginPath();g.rect(0,0,W,SH);g.clip();
  if(ph>0){g.save();g.globalAlpha=.48*ph;g.translate(W/2-v.cx*v.z,SH/2-v.cy*v.z);g.scale(v.z,v.z);g.drawImage(gray,0,0,W,SH);g.restore();
   layer(v,gray);g.globalAlpha=ph;g.drawImage(tmp,0,0,W,SH);g.globalCompositeOperation='lighter';g.globalAlpha=.4*ph;g.drawImage(tmp,0,0,W,SH);g.globalCompositeOperation='source-over'}
  if(ph<1){layer(v,null);g.globalAlpha=1-ph;g.drawImage(tmp,0,0,W,SH)}
  g.globalAlpha=1;
  if(t>9&&t<14){
   const i=Math.min(3,(t-9)/1.2|0),f=ease(((t-9)/1.2-i)/.7),a=i?pts[i-1]:[.5,.5],b=pts[i];
   const sx=((a[0]+(b[0]-a[0])*f)*W-v.cx)*v.z+W/2,sy=((a[1]+(b[1]-a[1])*f)*SH-v.cy)*v.z+SH/2;
   layer(v,color);tx.setTransform(1,0,0,1,0,0);tx.globalCompositeOperation='destination-in';
   const r=tx.createRadialGradient(sx*K,sy*K,40,sx*K,sy*K,390);r.addColorStop(0,'#000');r.addColorStop(1,'#0000');tx.fillStyle=r;tx.fillRect(0,0,tmp.width,tmp.height);
   g.drawImage(tmp,0,0,W,SH);g.globalCompositeOperation='lighter';g.drawImage(tmp,0,0,W,SH);g.globalCompositeOperation='source-over';
   for(let k=0;k<18;k++){const an=k*2.4+t*.5,d=30+k*37%130;g.globalAlpha=.35+.5*Math.abs(Math.sin(t*2+k));label(g,list[(k*7+i*3)%list.length],sx+Math.cos(an)*d,sy+Math.sin(an)*d*.6,14+k%4*4,k%3?'#fff':tp.accent,"'Noto Serif',serif",'700',260)}
   g.globalAlpha=1;g.beginPath();g.moveTo(sx,sy);g.lineTo(sx,sy+27);g.lineTo(sx+7,sy+20);g.lineTo(sx+19,sy+20);g.closePath();g.fillStyle='#fff';g.strokeStyle='#000';g.lineWidth=2;g.fill();g.stroke();
  }
  finale(g,tp,t,612);
  g.restore();
  label(g,tp.main+' — written 9,000 times',W/2,775,24,'#fff');
  g.fillStyle='#0b0b12';g.beginPath();g.roundRect(14,815,W-28,330,16);g.fill();
  ['#ff5f57','#febc2e','#28c840'].forEach((c,i)=>{g.fillStyle=c;g.beginPath();g.arc(38+i*18,837,5,0,7);g.fill()});
  code.forEach(([at,s],i)=>{if(t<at)return;const y=880+i*40,cur=!code[i+1]||t<code[i+1][0];if(cur){g.fillStyle=tp.accent+'2e';g.fillRect(16,y-18,W-32,36)}
   label(g,String(i+1),40,y,15,'#556',MONO,'400');label(g,s.slice(0,(t-at)*34|0),66,y,17,i?'#c3d0ff':'#889',MONO,'400',W-96,'left')});
  label(g,'made for '+name,W/2,1190,19,'#99a',MONO,'400');
 };
}

/* returns draw(t) that renders onto a 1080x1920 (or 720x1280) canvas */
function makeScene(tp,img,name,out){
 const g=out.getContext('2d'),k=out.width/W;
 const inner=(tp.style==='word'?wordScene:mosaicScene)(tp,img,name,g,out);
 return t=>{g.setTransform(k,0,0,k,0,0);g.globalAlpha=1;inner(t);g.globalAlpha=prog(t,0,.01);g.globalAlpha=1};
}

function thumb(tp,c){
 const x=c.getContext('2d'),w=c.width,h=c.height,r=rng(tp.title.length*97+3);
 const gr=x.createLinearGradient(0,0,w,h);gr.addColorStop(0,tp.accent);gr.addColorStop(1,'#0a0610');x.fillStyle=gr;x.fillRect(0,0,w,h);
 const face=x2=>{x2.beginPath();x2.arc(w/2,h*.4,w*.2,0,7);x2.ellipse(w/2,h*.82,w*.36,h*.24,0,0,7);x2.fill()};
 x.fillStyle='#0009';face(x);
 const glyph={word:null,particles:'•',hearts:'♥',rain:'1',halftone:'●'}[tp.style],words=String(tp.words||tp.main).split('|');
 x.textAlign='center';x.textBaseline='middle';x.fillStyle='#fff';
 const inFace=(px,py)=>Math.hypot(px-w/2,py-h*.4)<w*.2||Math.hypot((px-w/2)/1.5,py-h*.82)<w*.24;
 if(glyph){for(let py=6;py<h;py+=11)for(let px=6;px<w;px+=11){x.globalAlpha=inFace(px,py)?.95:.12;x.font=`700 ${8+r()*6}px sans-serif`;x.fillText(glyph,px,py)}}
 else{x.textAlign='left';x.font='700 8px sans-serif';let n=0;
  for(const [alpha,clip] of[[.16,false],[1,true]]){x.save();if(clip){x.beginPath();x.arc(w/2,h*.4,w*.2,0,7);x.ellipse(w/2,h*.82,w*.36,h*.24,0,0,7);x.clip()}
   x.globalAlpha=alpha;for(let py=5;py<h;py+=9){let px=-r()*30;while(px<w){const s=words[n++%words.length];x.fillText(s,px,py);px+=x.measureText(s).width+4}}x.restore()}
  x.textAlign='center'}
 x.globalAlpha=1;x.font=`${w*.22}px serif`;x.fillText(tp.emoji||'🖼️',w*.82,h*.14);
}
