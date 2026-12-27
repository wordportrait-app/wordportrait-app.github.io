/* Load after engine.js and templates.js. Deterministic: every frame depends only on t. */
(()=>{
const clip=v=>Math.max(0,Math.min(1,v)),sm=v=>(v=clip(v))*v*(3-2*v),r=n=>{const x=Math.sin(n*91.7)*43758.5453;return x-Math.floor(x)};
function code(g,t,y){
 g.fillStyle='#0d1017';g.fillRect(0,y,720,1280-y);
 const L=['const letter = new Envelope();','await letter.open();','const words = particles(1400);','words.gather("rose");','bloom(petals, { glow: true });','camera.zoomIn(1.08);','render(forYou);'];
 let n=Math.floor(t*22);g.font='22px monospace';g.textAlign='left';g.textBaseline='top';
 L.forEach((s,i)=>{if(n<=0)return;g.fillStyle=i%2?'#c792ea':'#82aaff';g.fillText(s.slice(0,n),32,y+28+i*38);n-=s.length});
}
registerTemplate({id:'ref-envelope-rose',title:'Letter to Rose',emoji:'💌',duration:18,photo:false,main:'My dear,',sub:'some words fade,',final:'but a rose blooms for you.',
setup:({g,tp})=>{
 const N=1400,P=Array.from({length:N},(_,i)=>{
  const e=i%5,u=r(i),ex=e<4?[150+420*u,150+420*u,150,570][e]:150+420*u,ey=e<4?[330,610,330+280*u,330+280*u][e]:330+170*(1-Math.abs(2*u-1));
  let x,y,c;
  if(i<1050){const q=Math.sqrt(i/1050),a=i*2.39996,R=165*q*(1+.13*Math.sin(a*5+q*14));x=360+R*Math.cos(a);y=390+R*.82*Math.sin(a);c=`hsl(350,75%,${30+28*Math.abs(Math.sin(q*16+a))}%)`}
  else{const v=r(i+7);x=360+Math.sin(v*3)*22;y=520+v*270;if(i%3===0){const s=i%2?1:-1;x+=s*v*90*r(i+3);y=640-s*25+(r(i+5)-.5)*40}c='#4f8f55'}
  return{ex,ey,x,y,c,d:r(i+11)}});
 return t=>{
  g.fillStyle='#050305';g.fillRect(0,0,720,1280);
  const card=sm((t-3)/2)*(1-sm((t-7.5)/1.5));
  if(card){const y=360-card*130;g.globalAlpha=card;g.fillStyle='#f3e7d3';g.fillRect(190,y,340,230);[tp.main,tp.sub,tp.final].forEach((s,i)=>label(g,s,360,y+60+i*55,30,'#3a2320','serif','600',300));g.globalAlpha=1}
  for(const p of P){const m=sm((t-8-p.d*2)/4),w=Math.sin(t*2+p.d*30)*(1.5+30*m*(1-m));g.fillStyle=m>.4?p.c:'#c9a86a';g.fillRect(p.ex+(p.x-p.ex)*m+w,p.ey+(p.y-p.ey)*m+w*.6,4,4)}
  code(g,t,870);
 };
}});
registerTemplate({id:'ref-eye-code',title:'Eyes and Code',emoji:'👁️',duration:25,photo:true,main:'',
setup:({g,img})=>t=>{
 g.fillStyle='#050305';g.fillRect(0,0,720,1280);
 const z=1.05+.25*sm(t/25),k=Math.max(720/img.width,520/img.height)*z,w=img.width*k,h=img.height*k;
 g.save();g.beginPath();g.rect(0,0,720,520);g.clip();g.globalAlpha=sm(t/1.5)*(1-.7*sm(1-Math.abs(t-12.5)));g.drawImage(img,(720-w)/2,260-h*.4,w,h);g.restore();
 code(g,t*.5,520);
}});
})();
(()=>{
const clip=v=>Math.max(0,Math.min(1,v)),sm=v=>(v=clip(v))*v*(3-2*v),mix=(a,b,m)=>a+(b-a)*m,r=n=>{const x=Math.sin(n*91.7)*43758.5453;return x-Math.floor(x)};
const WORDS=[['English','I love you'],['Spanish','Te amo'],['French','Je t’aime'],['German','Ich liebe dich'],['Italian','Ti amo'],['Bangla','আমি তোমাকে ভালোবাসি'],['Hindi','मैं तुमसे प्यार करता हूँ'],['Chinese','我爱你'],['Japanese','愛してる'],['Korean','사랑해'],['Russian','Я тебя люблю'],['Swahili','Nakupenda'],['Turkish','Seni seviyorum'],['Hawaiian','Aloha au iā ʻoe']];
registerTemplate({id:'ref-word-blossom',title:'Word Blossom',emoji:'🌸',duration:25,photo:false,main:'I love you',sub:'in many languages',
setup:({g,tp})=>{
 const sprite=(s,c)=>{const e=mk(260,40),x=e.getContext('2d');x.font='30px sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillStyle=c;x.fillText(s,130,20,256);return e};
 const pink=WORDS.map((w,i)=>sprite(w[1],i%3?'#f27aa6':'#ffc2d6')),green=WORDS.map(w=>sprite(w[1],'#63d6a4'));
 const P=Array.from({length:1100},(_,i)=>{
  const a=i*2.39996,layer=i%5,q=.35+.65*Math.sqrt(r(i+1)),R=(70+layer*38)*q*(1+.16*Math.sin(a*6));
  return{i,a,stem:i>=950,
   bud:[95*Math.sin(Math.PI*(.15+.8*r(i+2))),-190*r(i+2)+60],
   open:[R,-(4-layer)*24*q-45*q*q+40],
   from:[(r(i+3)-.5)*900,(r(i+4)-.5)*800]}});
 return t=>{
  g.fillStyle='#08040a';g.fillRect(0,0,720,1280);
  const form=sm(t/5),open=sm((t-7)/3),near=sm((t-10)/2)*(1-sm((t-14.5)/2)),Z=1+2.6*near,spin=t*.22;
  g.save();g.beginPath();g.rect(0,0,720,740);g.clip();g.translate(360,400);g.scale(Z,Z);g.rotate(.18*near);g.translate(-80*near,0);
  for(const p of P){
   let x,y,z=0;
   if(p.stem){const v=(p.i-950)/150;x=Math.sin(v*4)*14+(r(p.i)-.5)*14;y=50+v*280}
   else{const R=mix(p.bud[0],p.open[0],open),a=p.a+spin;x=R*Math.cos(a);z=Math.sin(a);y=mix(p.bud[1],p.open[1],open)+R*z*.42}
   x=mix(p.from[0],x,form);y=mix(p.from[1],y,form);
   const s=(p.stem?.2:.27)+.05*z;g.globalAlpha=.55+.4*(z+1)/2;
   g.drawImage((p.stem?green:pink)[p.i%WORDS.length],x-130*s,y-20*s,260*s,40*s);
  }
  g.restore();g.globalAlpha=1;
  const count=Math.round(22000*sm(t/9)).toLocaleString('en-US');
  label(g,count,32,48,38,'#fff','monospace','700',300,'left');label(g,'sentences',32,84,18,'#c88','monospace','400',300,'left');
  label(g,`“${tp.main}”`,360,772,34,'#fff');label(g,tp.sub,360,816,28,'#fff');
  g.fillStyle='#14101a';g.fillRect(16,850,688,410);
  label(g,'languageData.json',36,880,20,'#f27aa6','monospace','400',400,'left');
  const n=Math.floor(t*1.6);
  for(let j=0;j<9;j++){const k=n-8+j;if(k<0)continue;const w=WORDS[k%WORDS.length];label(g,`{ "lang": "${w[0]}", "text": "${w[1]}" },`,36,925+j*36,20,'#d9c7ff','monospace','400',650,'left')}
 };
}});
})();
(()=>{
const clip=v=>Math.max(0,Math.min(1,v)),sm=v=>(v=clip(v))*v*(3-2*v),r=n=>{const x=Math.sin(n*91.7)*43758.5453;return x-Math.floor(x)};
const bg=(g,c)=>{g.fillStyle=c;g.fillRect(0,0,720,1280)};
const cover=(g,i,x,y,w,h,z=1)=>{const k=Math.max(w/i.width,h/i.height)*z;g.save();g.beginPath();g.rect(x,y,w,h);g.clip();g.drawImage(i,x+(w-i.width*k)/2,y+(h-i.height*k)/2,i.width*k,i.height*k);g.restore()};
const LINES=['const love = new Story();','await love.load(memories);','for (const word of words) {','  canvas.draw(word, glow);','}','camera.zoomIn(1.2);','render(forYou);'];
const code=(g,t,y,h=1280-y,x=0,w=720)=>{g.fillStyle='#0d1017';g.fillRect(x,y,w,h);const n=Math.floor(t*2),m=Math.floor((h-30)/32);for(let j=0;j<m;j++){const k=n-m+1+j;if(k>=0)label(g,LINES[k%LINES.length],x+24,y+28+j*32,20,k%2?'#c792ea':'#82aaff','monospace','400',w-48,'left')}};
const wall=(words,cols)=>{const c=mk(1440,1600),x=c.getContext('2d');x.textBaseline='top';let n=0;for(let y=0;y<1600;){const s=22+r(n)*48;x.font=`700 ${s}px sans-serif`;for(let px=-r(n+1)*90;px<1440;){const w=words[n%words.length];x.fillStyle=cols[n%cols.length];x.fillText(w,px,y);px+=x.measureText(w).width+14;n++}y+=s*1.1}return c};
const flower=(g,x,y,s,c,a)=>{g.fillStyle=c;for(let i=0;i<6;i++){const q=a+i*1.047;g.beginPath();g.ellipse(x+Math.cos(q)*s,y+Math.sin(q)*s,s,s*.6,q,0,7);g.fill()}g.fillStyle='#ffe08a';g.beginPath();g.arc(x,y,s*.55,0,7);g.fill()};
const reg=(id,title,emoji,duration,photo,main,setup)=>registerTemplate({id,title,emoji,duration,photo,main,setup});
const LOVE=['I love you','Te amo','Je t’aime','আমি তোমাকে ভালোবাসি','Ti amo','我爱你','사랑해','愛してる'];
const SORRY=['I’m sorry','Lo siento','Pardon','আমি দুঃখিত','माफ़ करना','对不起','미안해','Scusa','Прости'];

reg('ref-love-portrait','Love in Every Language','💗',15,true,'I love you',({g,img,tp})=>{
 const W=wall(LOVE,['#e8b48a','#ffd9bd','#b9775a']),m=mk(720,760),x=m.getContext('2d');
 return t=>{bg(g,'#060304');x.globalCompositeOperation='source-over';x.clearRect(0,0,720,760);x.drawImage(W,-360-t*10,-200-t*8);
  x.globalCompositeOperation='source-in';cover(x,img,0,0,720,760,1.6-.5*sm(t/9));
  g.drawImage(m,0,0);g.globalAlpha=1-sm((t-2)/4);g.drawImage(W,-360-t*10,-200-t*8,1440,1600);g.globalAlpha=1;code(g,t,860);label(g,tp.main,360,810,40,'#fff')}});

reg('ref-rose-bouquet','Glowing Rose Bouquet','🌹',20,false,'For you',({g,tp})=>t=>{
 bg(g,'#030203');const f=sm(t/7);
 [[360,250],[240,340],[480,340],[300,420],[430,430]].forEach(([cx,cy],j)=>{
  g.strokeStyle='#4f7a58';g.lineWidth=3;g.beginPath();g.moveTo(cx,cy);g.lineTo(360+(cx-360)*.1,700);g.stroke();
  for(let i=0;i<260;i++){const q=Math.sqrt(i/260),a=i*2.39996+t*.3,R=85*q*(1+.15*Math.sin(a*5+q*12))*sm(f*2-j*.2);g.fillStyle=`hsl(335,90%,${45+28*Math.abs(Math.sin(q*14+a))}%)`;g.fillRect(cx+R*Math.cos(a),cy+R*.7*Math.sin(a),4,4)}});
 g.fillStyle='#eee';g.fillRect(320,610,80,14);label(g,tp.main,360,760,40,'#ffb3cf');code(g,t,850)});

reg('ref-flower-meadow','Flower Meadow','🌷',18,false,'for you',({g,tp})=>t=>{
 const night=sm((t-10)/4),s=g.createLinearGradient(0,0,0,520);s.addColorStop(0,night>.5?'#0d1030':'#e98a6a');s.addColorStop(1,night>.5?'#3a3560':'#f6c9a0');g.fillStyle=s;g.fillRect(0,0,720,860);
 g.globalAlpha=night;g.fillStyle='#fff';g.beginPath();g.arc(560,130,38,0,7);g.fill();for(let i=0;i<80;i++)g.fillRect(r(i)*720,r(i+9)*400,2,2);g.globalAlpha=1;
 for(let i=0;i<260;i++){const d=i/260,y=420+d*d*420,x=((r(i+2)*900-t*30*d)%900+900)%900-90;flower(g,x,y+Math.sin(t*2+i)*4*d,3+d*22,['#e4485f','#f39ab5','#fff1ea','#ff8a4c'][i%4],r(i+5)*6)}
 label(g,t<9?'she loves flowers…':tp.main,360,200,t<9?36:70,'#fff','serif');code(g,t,860)});

reg('ref-garden-portrait','Garden Portrait','🌼',24,true,'every flower led me to you',({g,img,tp})=>{
 const s=mk(72,80),x=s.getContext('2d');cover(x,img,0,0,72,80);const d=x.getImageData(0,0,72,80).data,P=[];
 for(let i=0;i<5760;i++)P.push([i%72*10+5,Math.floor(i/72)*10+5,`rgb(${d[i*4]},${d[i*4+1]},${d[i*4+2]})`,r(i)*900-90,r(i+3)*900-50]);
 return t=>{bg(g,'#141030');P.forEach((p,i)=>{const m=sm((t-7-r(i+5)*3)/6),X=p[3]+(p[0]-p[3])*m,Y=p[4]+(p[1]-p[4])*m+Math.sin(t+i)*6*(1-m);g.fillStyle=m<.3?['#e4485f','#f39ab5','#fff1ea','#ff8a4c'][i%4]:p[2];g.beginPath();g.arc(X,Y,(i%9?5:13)*(1-m)+6*m,0,7);g.fill()});code(g,t,860);if(t>17)label(g,tp.main,360,825,36,'#fff','serif')}});

reg('ref-tilted-editor','Late Night Editor','💻',24,true,'And somehow',({g,img,tp})=>t=>{
 bg(g,'#05060a');g.save();g.translate(360,700);g.rotate(-.3+.05*Math.sin(t*.3));g.transform(1,0,-.18,.9,0,0);const z=.9+.2*sm(t/20);g.scale(z,z);
 code(g,t*2,-460,920,-300,600);g.globalAlpha=sm((t-6)/4);cover(g,img,-200,-320,400,520);g.restore();g.globalAlpha=1;
 label(g,t<6?'My brain at 2am':tp.main,360,90,48,'#fff');label(g,t<6?'let’s do something unnecessary.':'it turned interesting…',360,142,24,'#b6e34a')});

reg('ref-apology-wall','Apology Wall','🥺',25,true,'I’m sorry',({g,img,tp})=>{
 const W=wall(SORRY,['#fff','#ff6f9f','#c9c9c9']);
 return t=>{bg(g,'#050305');const p=sm((t-7)/3);g.drawImage(W,-((t*60)%500),-((t*25)%400));
  g.globalAlpha=p;g.filter='grayscale(1)';cover(g,img,60,120,600,700,1+t*.006);g.filter='none';g.globalAlpha=.2*p;g.drawImage(W,-200,-t*15);g.globalAlpha=1;
  label(g,tp.main,360,810,64,'#ff6f9f');code(g,t,860)}});

reg('ref-full-ide','Full Screen IDE','🖥️',49,false,'Made for you',({g,tp})=>t=>{
 code(g,t*3,0,1280);g.fillStyle='#171b24';g.fillRect(0,0,720,50);label(g,'forYou.js',24,26,22,'#fff','monospace','400',300,'left');
 const p=sm((t-18)/4);if(p){g.globalAlpha=p;g.fillStyle='#160f2b';g.fillRect(60,500,600,600);for(let i=0;i<120;i++){const a=i*.0524+t*.2,R=190,L=25+45*Math.abs(Math.sin(i*.2+t));g.strokeStyle=`hsl(${260+i},80%,70%)`;g.beginPath();g.moveTo(360+R*Math.cos(a),800+R*Math.sin(a));g.lineTo(360+(R+L)*Math.cos(a),800+(R+L)*Math.sin(a));g.stroke()}label(g,tp.main,360,800,34,'#fff','serif','600',320);g.globalAlpha=1}});
})();
