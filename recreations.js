/* Reference recreations. Load after engine.js, templates.js and reference-templates.js.
   Every frame is a pure function of t, so preview and export are identical. */
'use strict';
(()=>{
const P=(t,a,b)=>clamp((t-a)/(b-a));
const R=i=>{const x=Math.sin(i*127.1+311.7)*43758.5453;return x-Math.floor(x)};
const rect=(g,x,y,w,h,c,r=0)=>{g.fillStyle=c;g.beginPath();g.roundRect(x,y,w,h,r);g.fill()};
const dot=(g,x,y,r,c)=>{g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,TAU);g.fill()};
const black=(g,c='#000')=>rect(g,0,0,W,H,c);
const fade=(g,a,f)=>{if(a<=0)return;g.save();g.globalAlpha*=clamp(a);f();g.restore()};
const words=k=>WORDS[k].split('|');
function cover(img,w,h,fy=.42){const c=mk(w,h),k=Math.max(w/img.width,h/img.height);c.getContext('2d').drawImage(img,(w-img.width*k)/2,(h-img.height*k)*fy,img.width*k,img.height*k);return c}
/* view a part of src: centre (u,v) in 0..1, zoom z, into a box */
function view(g,src,u,v,z,x,y,w,h){const sw=src.width/z,sh=src.height/z;g.drawImage(src,clamp(u*src.width-sw/2,0,src.width-sw),clamp(v*src.height-sh/2,0,src.height-sh),sw,sh,x,y,w,h)}
function path(keys,t){let i=0;while(i<keys.length-1&&t>=keys[i+1][0])i++;const a=keys[i],b=keys[Math.min(i+1,keys.length-1)],f=b===a?0:prog(t,b[0]-Math.min(.7,b[0]-a[0]),b[0]);return a.slice(1).map((v,k)=>lerp(v,b[k+1],f))}

/* typed, syntax coloured, auto scrolling editor */
const KEY=/(\/\/.*$|^\s*#.*$)|("[^"]*"|'[^']*')|\b(\d+(?:\.\d+)?)\b|\b(const|let|def|for|in|if|return|import|new|await|function|class|from|while|else)\b|([A-Za-z_]\w*(?=\())/g;
function editor(g,t,x,y,w,h,file,code,o={}){
 const lines=code.split('\n'),fs=o.fs||15,lh=fs*1.55,total=code.length,n=Math.floor(total*P(t,o.from||0,o.to||DUR*.92));
 g.save();g.beginPath();g.roundRect(x,y,w,h,o.r??12);g.clip();rect(g,x,y,w,h,o.bg||'#0b0c12');
 rect(g,x,y,w,34,o.bar||'#12131b');['#ff5f57','#febc2e','#28c840'].forEach((c,i)=>dot(g,x+18+i*17,y+17,5,c));
 label(g,file,x+80,y+18,13,'#8a90a6',MONO,'400',w-100,'left');
 let cur=0,left=n;while(cur<lines.length-1&&left>lines[cur].length){left-=lines[cur].length+1;cur++}
 const fit_=Math.floor((h-70)/lh),first=Math.max(0,cur-fit_+1);
 g.font=`400 ${fs}px ${MONO}`;g.textAlign='left';g.textBaseline='middle';const cw=g.measureText('M').width;
 for(let i=first;i<=cur;i++){
  const yy=y+50+(i-first)*lh,s=i===cur?lines[i].slice(0,left):lines[i];
  if(i===cur)rect(g,x,yy-lh/2,w,lh,'#ffffff0c');
  g.fillStyle='#4b5066';g.fillText(String(i+1).padStart(3),x+6,yy);
  const tx=x+22+cw*3;g.fillStyle='#cfd6f4';g.fillText(s,tx,yy);
  for(const m of s.matchAll(KEY)){const col=m[1]?'#6b7394':m[2]?'#a8e08a':m[3]?'#f5a96b':m[4]?'#ff7ab8':'#7fc7ff';const at=tx+m.index*cw;rect(g,at,yy-lh/2+2,m[0].length*cw,lh-4,i===cur?'#191a22':o.bg||'#0b0c12');g.fillStyle=col;g.fillText(m[0],at,yy)}
  if(i===cur&&(t*2|0)%2===0)rect(g,tx+s.length*cw+1,yy-fs/2,7,fs,'#ff5c8a');
 }
 rect(g,x,y+h-24,w,24,o.foot||'#12131b');label(g,'● running · 30 fps',x+12,y+h-12,11,'#6fdc8c',MONO,'400',260,'left');g.restore();
}
const add=(id,title,emoji,duration,photo,main,final,sub,accent,song,setup)=>registerTemplate({id:'ref-'+id,title,emoji,duration,photo,main,final,sub,accent,song,collection:'ref',setup});

/* ---------- 1. Apology wheel (48.9 s) ---------- */
add('wheel','Apology Wheel','🎡',48.9,false,'100 WAYS TO SAY SORRY',"I'm sorry. Always.",'I made it about me','#d9b36a','Die With A Smile — Lady Gaga & Bruno Mars',({g,tp,name})=>{
 const S="I'm so sorry|I was wrong|Please forgive me|I miss you|I hurt you|I should have listened|I never meant it|Can we talk?|I take it back|You deserved better|I'll do better|I was careless|My fault, not yours|I should've stayed|I'm still here|You matter to me|I let you down|I owe you one|Don't stay mad|I was stubborn|One more chance?|I love you still|I spoke too fast|I'll wait for you|I regret it|You were right|I'm trying|I miss your laugh|I was unfair|Come back to me".split('|');
 const phrases=Array.from({length:100},(_,i)=>S[i%S.length]);
 const code=['# apology_wheel.py — made for '+name,'import tkinter as tk','import math, random','','BG_TOP, BG_BOTTOM = "#0a0a1c", "#2a0f33"','GOLD = "#d9b36a"','PHRASES = [',...Array.from({length:34},(_,i)=>`    "${S[i%30]}", "${S[(i+7)%30]}", "${S[(i+13)%30]}",`),']','','def add_spoke(i, text):','    angle = i / len(PHRASES) * math.tau','    x = cx + math.cos(angle) * radius','    y = cy + math.sin(angle) * radius','    canvas.create_text(x, y, text=text, angle=-math.degrees(angle))','','def sweep(tick):','    for i, spoke in enumerate(spokes):','        glow = max(0, 1 - abs(i - tick % 100) / 6)','        canvas.itemconfig(spoke, fill=mix(spoke.color, "#ffffff", glow))','','def animate():','    sweep(clock())','    root.after(33, animate)','','animate()','root.mainloop()'].join('\n');
 const cx=360,cy=690;
 return t=>{
  black(g,'#15161c');
  editor(g,t,0,0,W,H,'apology_wheel.py',code,{to:15,fs:14,bg:'#17181e',r:0});
  const open=prog(t,15,15.7);
  if(open>0){g.save();g.translate(360,676);g.scale(.85+.15*open,.85+.15*open);g.translate(-360,-676);g.globalAlpha=open;
   rect(g,36,330,648,30,'#f3f3f5');label(g,tp.main,60,346,13,'#222',SANS,'400',400,'left');label(g,'—  ▢  ✕',668,346,13,'#222',SANS,'400',200,'right');
   g.beginPath();g.rect(36,360,648,665);g.clip();const bg=g.createLinearGradient(0,360,0,1025);bg.addColorStop(0,'#0a0a1c');bg.addColorStop(1,'#2a0f33');g.fillStyle=bg;g.fillRect(36,360,648,665);
   for(let i=0;i<70;i++){g.globalAlpha=open*(.15+.35*Math.abs(Math.sin(t*.8+i)));dot(g,40+R(i)*640,365+R(i+99)*655,1.2,'#cfd2ff')}g.globalAlpha=open;
   g.strokeStyle=tp.accent;g.lineWidth=1.6;g.beginPath();g.arc(cx,cy,308,-1.35,-1.35+TAU*P(t,16,40));g.stroke();g.globalAlpha=open*.5;g.beginPath();g.arc(cx,cy,143,0,TAU);g.stroke();g.globalAlpha=open;
   const shown=P(t,16,40)*100;
   for(let i=0;i<Math.min(100,shown);i++){
    const a=-1.2+i/100*TAU,born=clamp(shown-i),hot=Math.max(0,1-Math.abs(((t*16)%100)-i)/5),f=i/99;
    const col=hot>.4?'#fff':f<.34?'#8f8cf0':f<.68?'#cf7fc0':'#e8a890';
    g.save();g.translate(cx,cy);g.rotate(a);g.globalAlpha=open*born;g.font=`${10.5+hot*1.5}px ${SERIF.replace("'Cormorant Garamond',","'Noto Serif',")}`;g.fillStyle=col;g.textBaseline='middle';g.textAlign='left';g.fillText(phrases[i],158+(1-born)*40,0,130);g.restore()}
   label(g,tp.main,cx,cy-52,14,tp.accent,SANS,'600',230);
   const k=Math.floor((t-16)/1.5),end=t>=40;
   const txt=end?(t<45.5?tp.final:tp.sub):phrases[((k*7)%100+100)%100],a=end?prog(t,t<45.5?40:45.5,t<45.5?40.6:46.1):Math.sin(Math.PI*clamp(((t-16)/1.5)%1)*.94);
   fade(g,a,()=>label(g,txt,cx,cy,30,'#f6e8f2',SERIF,'italic 700',260));
   label(g,'Nº '+Math.max(1,Math.min(100,Math.ceil(shown))),cx,cy+58,13,tp.accent,MONO,'400');g.restore();
   fade(g,1-P(t,15,15.5),()=>rect(g,0,0,W,H,'#ffffffcc'));
  }
  fade(g,P(t,48.3,48.9)*.5,()=>black(g));
 };
});

/* ---------- 2. Sorry letter: portrait written in words (24.2 s) ---------- */
function wordLayer(list,w,h,size,seed){const c=mk(w,h),x=c.getContext('2d'),r=rng(seed);x.textBaseline='middle';x.fillStyle='#fff';
 for(let y=size*.6;y<h;y+=size*.92){let px=-r()*60;while(px<w){const s=list[r()*list.length|0];x.font=`700 ${size*(.82+r()*.3)}px ${SERIF.replace("'Cormorant Garamond',","'Noto Serif',")}`;x.fillText(s,px,y);px+=x.measureText(s).width+size*.3}}return c}
function inked(photo,text,filter,under){const c=mk(photo.width,photo.height),x=c.getContext('2d');x.filter=filter;x.drawImage(photo,0,0);x.filter='none';x.globalCompositeOperation='destination-in';x.drawImage(text,0,0);x.globalCompositeOperation='destination-over';x.globalAlpha=under;x.filter=filter;x.drawImage(photo,0,0);x.filter='none';x.globalAlpha=1;x.fillStyle='#050208';x.fillRect(0,0,c.width,c.height);return c}
add('sorry','Sorry In Every Language','🥺',24.2,true,"I'm sorry",'please forgive me',"POV: I couldn't say it out loud, so I wrote it 9,000 times",'#ff5d92','Soft vocal with orchestral swell (your own audio)',({g,img,tp,name})=>{
 const list=words('sorry'),photo=cover(img,1080,1170),text=wordLayer([tp.main,...list],1080,1170,11,4),bw=inked(photo,text,'grayscale(1) contrast(1.3)',.28),warm=inked(photo,text,'sepia(.5) saturate(1.8) contrast(1.2)',.5);
 const grid=mk(720,780),gx=grid.getContext('2d'),r=rng(9),rows=[];
 for(let i=0;i<150;i++){const big=i<7,y=big?110+i*92:r()*780,x=big?360+(r()-.5)*90:r()*720;const s=i===2?tp.main:list[i%list.length];rows.push([s,x,y,big?(i===2?72:54):13+r()*26,i%3?'#ff6f9f':'#fff'])}
 const drawGrid=(z,a)=>fade(g,a,()=>{g.save();g.beginPath();g.rect(0,0,W,780);g.clip();g.translate(360,360);g.scale(z,z);g.translate(-360,-360);for(const [s,x,y,size,c] of rows)label(g,s,x,y,size,c,SERIF.replace("'Cormorant Garamond',","'Noto Serif',"),'700',560);g.restore()});
 /* camera: hold on each spot, then glide: ear, eye, eye, lips, cheek, wrist */
 const keys=[[0,.5,.5,1],[6.2,.5,.5,1.1],[7.2,.3,.54,3.3],[8.8,.31,.52,3.7],[9.6,.41,.39,3.7],[10.6,.42,.39,3.8],[11.2,.6,.4,3.4],[12,.52,.63,3.7],[13,.53,.63,3.9],[13.7,.66,.52,3.5],[14.7,.66,.51,3.7],[15.5,.27,.82,3.3],[16.7,.27,.8,3.5],[17.6,.5,.5,1],[24.2,.5,.5,1]];
 /* if a face was found, move each camera stop onto the real feature */
 if(img.face){const fk=Math.max(1080/img.width,1170/img.height),to=([u,v])=>[((1080-img.width*fk)/2+u*img.width*fk)/1080,((1170-img.height*fk)*.42+v*img.height*fk)/1170];
  const f=img.face;[[2,f.ear],[4,f.eyeL],[6,f.eyeR],[7,f.lips],[9,f.cheek]].forEach(([i,p])=>{const [u,v]=to(p);for(const k of[keys[i],keys[i+1]]){if(!k)continue;k[1]=u;k[2]=v}});}
 const spots=[[6.2,'HINDI','माफ़ कर दो'],[9.2,'JAPANESE','ごめんね'],[10.9,'FRENCH','Je suis désolé'],[11.6,'SPANISH','Lo siento'],[13.4,'BENGALI','আমি দুঃখিত'],[15.1,'ENGLISH','Sorry yaar']];
 const lens=mk(1080,1170),lx=lens.getContext('2d');
 function cursor(t,u,v,z){
  const on=prog(t,6.2,6.6)*(1-prog(t,16.8,17.3));if(on<=0)return;
  let n=0;while(n<spots.length-1&&t>=spots[n+1][0])n++;
  const [start,lang,phrase]=spots[n],come=prog(t,6.3,7.2),move=Math.sin(Math.PI*clamp((t-start)/.7));
  const x=lerp(535,430,come)+Math.sin(t*2.1)*14+move*46,y=lerp(663,455,come)+Math.cos(t*1.7)*12-move*30;
  /* real colour around the pointer, soft edge */
  lx.setTransform(1.5,0,0,1.5,0,0);lx.globalCompositeOperation='source-over';lx.clearRect(0,0,720,780);view(lx,warm,u,v,z,0,0,720,780);
  const m=lx.createRadialGradient(x,y,30,x,y,210);m.addColorStop(0,'#000');m.addColorStop(.55,'#000c');m.addColorStop(1,'#0000');
  lx.globalCompositeOperation='destination-in';lx.fillStyle=m;lx.fillRect(0,0,720,780);
  fade(g,on,()=>{g.drawImage(lens,0,0,720,780);g.globalCompositeOperation='lighter';g.globalAlpha*=.9;g.drawImage(lens,0,0,720,780)});
  g.save();g.globalCompositeOperation='lighter';fade(g,on,()=>{glow(g,x,y,150,'#ff3d6e99');glow(g,x,y,55,'#ffd9d055')});g.restore();
  /* words rise and grow near the pointer */
  for(let i=0;i<26;i++){const an=R(i+n*40)*TAU,d=18+R(i+n*40+1)*140,near=1-d/150,pop=prog(t,start+R(i)*.5,start+.6+R(i)*.5);
   fade(g,on*pop*(.35+near*.65),()=>label(g,list[(i*3+n*7)%list.length],x+Math.cos(an)*d*1.35+Math.sin(t+i)*6,y+Math.sin(an)*d*.75-(1-pop)*14,(14+near*26)*(.7+.3*pop),i%3?'#fff0ee':'#ff9dbb',SERIF,'700',190))}
  /* language tag */
  const text=lang+' · '+phrase;g.font='600 15px '+SANS;const w=g.measureText(text).width+24;
  fade(g,on*prog(t,start+.25,start+.55),()=>{rect(g,x+24,y+20,w,30,'#140a0ee0',7);label(g,text,x+24+w/2,y+35,15,'#fff',SANS,'600',w)});
  /* pointer */
  fade(g,on,()=>{g.translate(x,y);g.scale(1.25,1.25);g.beginPath();g.moveTo(0,0);for(const p of[[0,21],[5,16.5],[9,25],[12.5,23.5],[8.5,15],[15,15]])g.lineTo(p[0],p[1]);g.closePath();g.fillStyle='#fff';g.strokeStyle='#111';g.lineWidth=1.6;g.fill();g.stroke()});
 }
 function hud(t,z){
  const say=(s,x,y,al='left',c='#ded8e4')=>{g.fillStyle=c;g.font='13px '+MONO;g.textAlign=al;g.textBaseline='middle';g.fillText(s,x,y)};
  g.save();say('SORRY_LETTER.txt',26,36);say(name,26,54);say('sorrys 9,409 · langs 99',26,72);
  say(String(t|0).padStart(2,'0')+':'+String((t%1*30)|0).padStart(2,'0'),694,36,'right');
  if(t>6&&t<17.3){say('● CURSOR ▸ colour · shine',694,54,'right');say('zoom '+z.toFixed(1)+'×',694,72,'right')}
  ['WORD','PORTRAIT','EAR','EYES','LIPS','CHEEK','WRIST','SORRY'].forEach((s,i)=>say(s,28+i*91,736,'left',t>=[0,3.5,6.2,9.2,11.6,13.4,15.1,17.6][i]?'#fff':'#77707f'));
  g.restore();
 }
 const code=`// 1 said "sorry" 9,000 times…\nconst words = sorryIn(99) // languages\ncamera.zoomOut({from: "${tp.main}"})\nwords.become(myPhoto).blackAndWhite()\ncursor.visit([eyes, lips, cheek, wrist])\nspot.colour(1).bloom().float()\nsay("${tp.final}").bold()\ncamera.zoomIn("${tp.main}") // loop`;
 return t=>{
  black(g,'#05030a');
  const pa=prog(t,3.4,5)*(1-prog(t,20.3,21.8));
  if(t<5)drawGrid(lerp(2.3,.98,prog(t,1.2,3.6)),1-prog(t,3.6,4.8));
  if(t>20.3)drawGrid(lerp(1,2.3,prog(t,21.3,23.6)),prog(t,20.6,21.8));
  if(pa>0){const [u,v,z]=path(keys,t);fade(g,pa,()=>{view(g,bw,u,v,z,0,0,W,780);
    g.save();g.globalCompositeOperation='lighter';g.globalAlpha*=.85;view(g,bw,u,v,z,0,0,W,780);g.restore();cursor(t,u,v,z)})}
  hud(t,path(keys,t)[2]);
  fade(g,P(t,1.4,2)*(1-P(t,4.3,4.8)),()=>label(g,'every word, a different language…',360,100,26,'#fff',SERIF,'italic 700'));
  fade(g,P(t,4.9,5.3)*(1-P(t,6.6,7)),()=>label(g,'…and every word says sorry.',360,100,26,'#fff',SERIF,'italic 700'));
  fade(g,prog(t,17.8,18.4)*(1-P(t,20.2,20.7)),()=>{g.shadowColor=tp.accent;g.shadowBlur=26;label(g,tp.final,360,700,66,tp.accent,SERIF,'italic 700')});
  rect(g,16,752,W*.8*P(t,0,24.2),3,tp.accent);
  label(g,tp.sub,360,822,23,'#fff',SANS,'600',660);
  editor(g,t,16,866,688,300,'sorry-letter.js',code,{to:21,fs:15});
  label(g,'made by '+name,360,1220,17,'#8d86a0',MONO,'400');
 };
});

/* ---------- 3. Tilted laptop, particle sphere, dotted portrait (24.9 s) ---------- */
add('laptop','2am Particle Portrait','💻',24.9,true,'My brain at 2am',"let's do something unnecessary..",'And somehow it turned interesting..','#b6ff2e','Kabile Tareef Tu (your own licensed copy)',({g,img,tp,name})=>{
 const ph=cover(img,150,190),d=ph.getContext('2d').getImageData(0,0,150,190).data,pts=[];
 for(let y=0;y<190;y+=3)for(let x=0;x<150;x+=3){const l=(d[(y*150+x)*4]*.3+d[(y*150+x)*4+1]*.6+d[(y*150+x)*4+2]*.1)/255,e=((x-75)/74)**2+((y-92)/100)**2;if(e<1&&R(x*31+y)<.25+l*1.1)pts.push([(x-75)*2.7,(y-95)*2.7,l,R(x+y*7),R(x*3+y)])}
 const code=Array.from({length:60},(_,i)=>['import { Particles, Sphere } from "./engine"','const cloud = new Particles(9000)','cloud.shape(Sphere, { radius: 180 })','for (const p of cloud) p.glow(0.6)','// morph the sphere into a face','await cloud.morph(photo, { seconds: 2 })','fireworks.launch({ every: 0.8 })','renderer.render(scene, camera)'][i%8]).join('\n');
 function screen(t){g.save();g.translate(360,720);g.rotate(.56);
  rect(g,-470,-430,900,720,'#2b2930',14);editor(g,t,-440,-400,840,640,name+'.js',code,{from:-6,to:6,fs:19,bg:t<4.5?'#1d1c22':'#030205',r:6,bar:'#17161c'});
  rect(g,-470,292,900,16,'#b12ad8');for(let r=0;r<5;r++)for(let c=0;c<15;c++){rect(g,-470+c*60,330+r*56,52,46,'#0c0b10',7);label(g,'QWERTYUIOPASDFGHJKLZXCVBNM'[(r*15+c)%26],-444+c*60,353+r*56,13,'#667',SANS,'400',40)}
  g.restore()}
 return t=>{
  black(g,'#020103');
  if(t<19.5){
   fade(g,t<4.5?1:.45,()=>screen(t));
   if(t>4.3){
    const rise=prog(t,4.4,6.2),ball=prog(t,5.4,6.6),scatter=prog(t,8.3,9.8),face=prog(t,9.8,11.4);
    g.save();g.translate(360,650);g.rotate(-.42*(1-face)+(-.3)*face);
    const n=pts.length,cr=Math.cos(t*.7),sr=Math.sin(t*.7);
    for(let i=0;i<n;i++){const p=pts[i],h=1-2*(i+.5)/n,a=i*2.39996,q=Math.sqrt(1-h*h),sx=q*Math.cos(a)*cr+q*Math.sin(a)*sr,sz=q*Math.sin(a)*cr-q*Math.cos(a)*sr;
     let x=lerp((p[3]-.5)*760,sx*190,ball),y=lerp(330-rise*280+(p[4]-.5)*120,h*190,ball);
     x+=(p[3]-.5)*240*scatter*(1-face);y+=(p[4]-.5)*240*scatter*(1-face);x=lerp(x,p[0],face);y=lerp(y,p[1],face);
     const s=face>0?lerp(3,1.2+p[2]*4.2,face):2.2+(sz+1)*.9;
     g.fillStyle=face>.5?`rgb(${90+p[2]*165|0},${50+p[2]*120|0},${50+p[2]*105|0})`:sz>0?'#e8a7a0':'#8a5560';g.fillRect(x-s/2,y-s/2,s,s)}
    g.restore();
    fade(g,prog(t,10.6,11.6),()=>{g.translate(215,905);g.rotate(.5);label(g,name.toUpperCase(),0,0,38,'#c9908a',SANS,'400',320)});
    for(let k=0;k<12;k++){const a=(t-(9.5+k*.8))/1.3;if(a<0||a>1)continue;const x=R(k)<.5?30+R(k+3)*90:600+R(k+4)*90,y=200+R(k+5)*900,col=`hsl(${R(k+6)*360},90%,65%)`;fade(g,1-a,()=>{for(let i=0;i<22;i++){const an=i/22*TAU;dot(g,x+Math.cos(an)*a*70,y+Math.sin(an)*a*70+a*a*30,2.6,col)}})}
   }
   const first=t<4.5,[h1,h2]=first?[tp.main,tp.final]:[tp.sub.split(' it ')[0],tp.sub.includes(' it ')?'it '+tp.sub.split(' it ')[1]:''];
   label(g,h1,360,90,46,'#fff',SANS,'800');label(g,h2,360,132,20,tp.accent,SANS,'600');
  }else{
   fillBg(g,'#273050','#161b33');for(let i=0;i<40;i++)fade(g,.4+.6*Math.abs(Math.sin(t*2+i)),()=>label(g,'★',R(i)*W,R(i+50)*560,8+R(i+9)*12,'#ffe7a3'));
   glow(g,540,190,190,'#fff6d655');dot(g,540,190,88,'#f3e9c8');for(const s of[-1,1]){g.strokeStyle='#6a5a48';g.lineWidth=5;g.beginPath();g.arc(540+s*30,178,14,.15,Math.PI-.15);g.stroke();dot(g,540+s*50,205,11,'#f1a6a0')}g.beginPath();g.arc(540,208,18,.2,Math.PI-.2);g.stroke();
   const second=t>=22.3,pop=prog(t,second?22.5:19.7,second?23:20.4);
   g.save();g.translate(360,560);g.rotate((second?.025:-.02)+.008*Math.sin(t*2));g.scale(.7+.3*pop,.7+.3*pop);rect(g,-290,-190,580,370,'#f4ead8',8);
   label(g,second?'made with love':'this one is',0,-105,40,'#2a2030',SANS,'800',520);label(g,second?name:'for you',0,0,104,'#e0432f',SANS,'800',520);label(g,second?'♥':'keep watching',0,108,42,'#2a2030',SANS,'800',520);g.restore();
   fade(g,prog(t,20.8,21.3),()=>{rect(g,235,885,250,72,second?'#4fa564':'#fff',36);label(g,second?'♥ forever':'♥ with love',360,922,28,second?'#fff':'#e0432f',SANS,'800',220)});
   for(let i=0;i<16;i++)dot(g,i*50,1270+Math.sin(i*2)*15,52,'#2f3a68');
  }
 };
});

/* ---------- 4. Letter to rose (17.1 s) ---------- */
add('letter','Envelope Rose','💌',17.1,false,'My dear,','but a rose blooms for you.','some words fade,','#e8354f','Soft acoustic romantic track (your own audio)',({g,tp,name})=>{
 const cx=360,L=150,T=392,Ww=420,Hh=262;
 const env=[];const seg=(a,b,c,d,col)=>{const n=Math.hypot(c-a,d-b)/6;for(let i=0;i<=n;i++)env.push([lerp(a,c,i/n),lerp(b,d,i/n),col])};
 for(let y=T;y<T+Hh;y+=7)for(let x=L;x<L+Ww;x+=7)env.push([x,y,'#4a4230']);
 for(let o=0;o<2;o++){const m=o*7;seg(L+m,T+m,L+Ww-m,T+m,'#d8c078');seg(L+m,T+Hh-m,L+Ww-m,T+Hh-m,'#d8c078');seg(L+m,T+m,L+m,T+Hh-m,'#d8c078');seg(L+Ww-m,T+m,L+Ww-m,T+Hh-m,'#d8c078')}
 seg(L,T+Hh,cx,T+Hh*.5,'#b9a466');seg(L+Ww,T+Hh,cx,T+Hh*.5,'#b9a466');
 const code=`def envelope(t):\n    """Sealed letter with a wax heart."""\n    u = (x - cx) / hw\n    v = (y - cy) / hh\n    flap = -1 + 1.25 * np.cos(angle)\n    seal = np.hypot(x - cx, y - tip) < 54\n    lum[seal] = 0.68 + 0.2 * glow\n\ndef paper(rise):\n    top = cy + 10 - 520 * rise\n    lum[inside] = 0.62      # cream page\n    ink = "${tp.main} ${tp.final}"\n\ndef rose(bloom):\n    for k in range(6):\n        edge = r[k] * (1 + 0.1 * np.cos(n[k] * theta))\n        petal = rho <= edge\n        lum[petal] = 0.3 + 0.55 * (rho / edge) ** 2\n    lum[rho < 0.2] += 0.25 * np.sin(9 * theta + 22 * rho)\n\nfor frame in range(510):\n    scene(frame / 30)\n    glow = blur(frame, sigma=12)\n    write(frame + glow)`;
 const petal=(x,y,r,a,col)=>{g.save();g.translate(x,y);g.rotate(a);g.fillStyle=col;g.beginPath();g.ellipse(0,0,r,r*.6,0,0,TAU);g.fill();g.restore()};
 return t=>{
  black(g,'#030205');
  if(t<8.4){
   const form=prog(t,0,1.1),gone=prog(t,7.3,8.4),open=prog(t,4.3,5.5),rise=prog(t,5.6,6.9);
   fade(g,1-gone,()=>{for(let i=0;i<env.length;i++){const [x,y,c]=env[i],a=(1-form)*140+gone*260;g.fillStyle=c;g.fillRect(x+(R(i)-.5)*a-2.5,y+(R(i+1)-.5)*a-2.5-gone*90,5,5)}});
   if(form>.95&&gone<1){fade(g,1-gone,()=>{
     const tip=lerp(T+Hh*.56,T-135,open);g.fillStyle=open>.5?'#4a1f2c':'#57492f';g.beginPath();g.moveTo(L,T);g.lineTo(cx,tip);g.lineTo(L+Ww,T);g.fill();g.strokeStyle='#d8c078';g.lineWidth=4;g.stroke();
     if(rise>0){const py=lerp(T+40,250,rise);rect(g,210,py,300,330,'#4b4337',4);g.strokeStyle='#d8c078';g.lineWidth=3;g.strokeRect(214,py+4,292,322);
      label(g,tp.main,232,py+44,34,'#fff8ee',SERIF,'italic 700',260,'left');label(g,tp.sub,360,py+100,25,'#fff8ee',SERIF,'italic 700',270);
      const w=tp.final.split(' '),m=Math.ceil(w.length/2);label(g,w.slice(0,m).join(' '),360,py+150,34,'#fff',SERIF,'italic 700',270);label(g,w.slice(m).join(' '),360,py+190,34,'#fff',SERIF,'italic 700',270);label(g,'♥',360,py+245,34,'#fff');
      g.fillStyle='#4a4230';g.beginPath();g.moveTo(L,T+70);g.lineTo(cx,T+170);g.lineTo(L+Ww,T+70);g.lineTo(L+Ww,T+Hh);g.lineTo(L,T+Hh);g.fill();g.stroke()}
     if(open<.3){const b=1+.08*Math.max(0,Math.sin(t*4));glow(g,cx,T+Hh*.53,60*b,'#ff3d5a66');dot(g,cx,T+Hh*.53,30*b,'#8e1c30');label(g,'♥',cx,T+Hh*.54,34*b,'#ffd9de')}})}
  }
  if(t>7.6){
   const stem=prog(t,8.2,10),bloom=prog(t,8.8,11.6);
   glow(g,cx,430,240,`rgba(255,40,80,${.75*prog(t,8,9)*(1-.8*prog(t,10,11.5))+.1})`);
   for(let y=500;y<500+430*stem;y+=7){const x=cx+Math.sin(y*.014)*16;g.fillStyle='#2f7a45';g.fillRect(x-4,y,8,5)}
   for(const [s,yy] of[[-1,650],[1,720]])fade(g,prog(t,9,10),()=>{for(let i=0;i<160;i++){const u=R(i+yy),v=(R(i*3+yy)-.5)*Math.sin(Math.PI*u)*75;g.fillStyle=Math.abs(v)<4?'#8fe0a0':'#2f7a45';g.fillRect(cx+s*(12+u*120)+v*.3,yy+v-u*55,5,4)}});
   for(let k=6;k>=1;k--){const rr=k*31*bloom;if(!rr)continue;for(let i=0;i<k*22+14;i++){const a=i/(k*22+14)*TAU+k*.7+(1-bloom)*2,w=1+.13*Math.cos(5*a+k*2),x=cx+Math.cos(a)*rr*w,y=420+Math.sin(a)*rr*w*.92;g.fillStyle=k%2?'#c22945':'#8f1b33';g.fillRect(x-4,y-4,8,7);g.fillStyle=Math.sin(a+k)<0?'#ff93a6':'#d93a57';g.fillRect(x*.92+cx*.08-2,y*.92+420*.08-2,5,4)}}
   for(let i=0;i<34;i++){const s=12+R(i)*4.5;if(t<s)continue;const a=(t-s)*(.25+R(i+2)*.2);petal(cx+(R(i+3)-.5)*230+Math.sin(t*2+i)*18,500+((a%1)*480),7,t*2+i,'#e8354f')}
  }
  const state=t<4.3?'sealed':t<7.6?'opening':t<11.6?'blooming':'bloomed';
  label(g,name+' · 2026',20,985,14,'#6b6f80',MONO,'400',300,'left');label(g,'letter  '+state,20,1008,15,'#cfd6f4',MONO,'400',300,'left');label(g,'letters '+Math.round(t<8?4830+200*t:2650*prog(t,8,12)),20,1030,15,'#cfd6f4',MONO,'400',300,'left');
  editor(g,t,0,1045,W,235,'letter.py',code,{from:0,to:15.5,fs:13,r:0,bg:'#05060a'});
  fade(g,prog(t,16.2,17.1),()=>black(g));
 };
});

/* shared flower sprites */
function flower(hue,size,kind){const c=mk(size,size),x=c.getContext('2d'),m=size/2;
 if(kind===1){for(let i=0;i<18;i++){x.save();x.translate(m,m);x.rotate(i/18*TAU);x.fillStyle=`hsl(${hue},30%,${i%2?94:86}%)`;x.beginPath();x.ellipse(size*.27,0,size*.22,size*.055,0,0,TAU);x.fill();x.restore()}dot(x,m,m,size*.1,'#f2b824');return c}
 for(let k=5;k>0;k--)for(let i=0;i<7+k;i++){const a=i/(7+k)*TAU+k*.6,rr=size*.075*k*.86,px=m+Math.cos(a)*rr*.72,py=m+Math.sin(a)*rr*.72,q=x.createRadialGradient(m,m,size*.04,px,py,size*.2);q.addColorStop(0,`hsl(${hue},80%,${24+k*3}%)`);q.addColorStop(1,`hsl(${hue+k*3},92%,${44+k*6+(i%2)*6}%)`);x.fillStyle=q;x.beginPath();x.ellipse(px,py,size*(.08+k*.012),size*(.06+k*.008),a+1.57,0,TAU);x.fill()}
 return c}
const butterfly=(g,x,y,s,col,flap)=>{g.save();g.translate(x,y);g.shadowColor=col;g.shadowBlur=10;g.fillStyle=col;for(const d of[-1,1]){g.save();g.scale(d*(.25+.75*Math.abs(flap)),1);g.beginPath();g.ellipse(s*.55,-s*.32,s*.55,s*.38,-.5,0,TAU);g.ellipse(s*.4,s*.3,s*.36,s*.27,.5,0,TAU);g.fill();g.restore()}g.restore()};

/* ---------- 5. Garden: day, sunset, night, fireflies (20 s) ---------- */
add('garden','Never-Wilting Garden','🌷',20,false,'she loves flowers…','for you','so I coded her a garden that never wilts','#ffd9ec','Ambient choir-pad loop (your own audio)',({g,tp,name})=>{
 const F=[345,0,22,330,42,290,355].map(h=>flower(h,200,0));F.push(flower(40,200,1));
 const field=Array.from({length:900},(_,i)=>({x:(R(i)-.5)*2.4,z:R(i+1000),k:i*7%F.length,s:.6+R(i+5)*.9})).sort((a,b)=>a.z-b.z);
 const script=textPoints(tp.final,150,640,230,5);
 const code=`// spiral down from the sky into her garden\nconst k = 1 - ease(t / 4.6)\nconst angle = 1.35 * k * k\ncamera.position.copy(walk(t)).add(back)\n// 260,000 blades of grass\nfor (const tuft of tufts(260000)) {\n  blade.height = tuft.h * rand(0.55, 1.15)\n  blade.lean = rand(0.15, 0.7)\n}\n// 900 flowers, each with a glowing night twin\nvec4 day = texture2D(atlas, uvDay);\nvec4 night = texture2D(atlas, uvNight);\nfloat k = smoothstep(0.0, 1.0, uNight);\nsky = mix(goldenSky, nightSky, uNight);\nfloat moon = smoothstep(0.999, 1.0, dot(dir, uMoon));\n// fireflies fly in and write it in the air\nconst pts = sampleText("${tp.final}", "220px serif");\npts.forEach((p, i) => firefly[i].target = p);\nhearts.forEach(h => h.points = heartCurve(64));\ngarden.neverWilts = true;`;
 const mix=(a,b,f)=>`rgb(${a.map((v,i)=>lerp(v,b[i],f)|0)})`;
 return t=>{
  const sun=prog(t,5,9),night=prog(t,11,13.5),low=prog(t,1,5.5),hor=lerp(150,320,low);
  black(g,'#07080c');g.save();g.beginPath();g.rect(0,0,W,860);g.clip();
  const sky=g.createLinearGradient(0,0,0,hor+60);sky.addColorStop(0,mix(mix2([178,130,112],[132,62,105],sun),[30,34,62],night));sky.addColorStop(1,mix(mix2([244,196,142],[255,96,70],sun),[110,108,140],night));g.fillStyle=sky;g.fillRect(0,0,W,hor+60);
  for(let i=0;i<260;i++)fade(g,night*(.3+.7*Math.abs(Math.sin(t*2+i))),()=>dot(g,R(i+3)*W,R(i+4)*hor*1.1,.8+R(i+5)*1.8,'#fff'));
  fade(g,prog(t,11,12),()=>{const my=lerp(330,70,prog(t,11,15));glow(g,585,my,90,'#ffffff88');dot(g,585,my,30,'#fffdf2')});
  const gr=g.createLinearGradient(0,hor,0,860);gr.addColorStop(0,mix([120,130,80],[30,48,52],night));gr.addColorStop(1,mix([46,78,32],[10,22,30],night));g.fillStyle=gr;g.fillRect(0,hor,W,860-hor);
  g.lineWidth=2;for(let i=0;i<700;i++){const z=R(i+7),y=hor+z*z*(870-hor),x=R(i+8)*W,h=4+z*z*55*low;g.strokeStyle=night>.5?'#2c5a4c':i%2?'#6f9a3a':'#507f2c';g.beginPath();g.moveTo(x,y+10);g.quadraticCurveTo(x+4,y-h*.6,x+(R(i+9)-.5)*24+Math.sin(t*1.3+i)*3,y-h);g.stroke()}
  const walk=t*.022;
  for(let i=0;i<field.length;i++){const f=field[i],z=(f.z+walk)%1,p=z*z,y=hor+8+p*(800-hor)*lerp(1.25,.82,low),x=360+f.x*W*(.4+p*.75)+Math.sin(t+i)*3*p,s=(10+p*lerp(60,190,low))*f.s;
   if(x<-s||x>W+s)continue;g.drawImage(F[f.k],x-s/2,y-s/2,s,s*.9);if(night>0&&i%9===0)fade(g,night*.5,()=>{g.globalCompositeOperation='lighter';glow(g,x,y,s*.55,'#ff6ac855')})}
  for(let i=0;i<150;i++){const born=prog(t,11.5+R(i)*3,13+R(i)*3);if(!born)continue;fade(g,born*(.4+.6*Math.abs(Math.sin(t*3+i))),()=>dot(g,R(i+20)*W+Math.sin(t+i)*14,hor-160+R(i+21)*430+Math.cos(t*1.2+i)*10,2,'#fff3b0'))}
  const hp=prog(t,14.5,16);for(let h=0;h<7;h++){const x=[70,190,610,660,110,520,650][h],y=[260,70,100,300,420,130,450][h],s=18+R(h)*12;for(let i=0;i<40*hp;i++){const a=i/40*TAU;dot(g,x+s*Math.sin(a)**3*1.1,y-s*(13*Math.cos(a)-5*Math.cos(2*a)-2*Math.cos(3*a)-Math.cos(4*a))/15+Math.sin(t*2+h)*5,1.8,'#ffc4e4')}}
  const wr=P(t,16,18.6);g.save();g.translate(40,170);for(let i=0;i<script.length;i++){const [x,y]=script[i];if(x/640>wr+.02*R(i))continue;dot(g,x+Math.sin(t*4+i)*.8,y,2.4,'#fff6d8');if(i%14===0)glow(g,x,y,12,'#ffe6a055')}g.restore();
  fade(g,P(t,0,.8)*(1-P(t,5,5.8)),()=>{label(g,'POV',360,70,15,'#fff',SERIF,'italic 700');label(g,tp.main,360,104,42,'#fff',SERIF,'italic 700');const w=tp.sub.split(' '),m=Math.ceil(w.length/2);label(g,w.slice(0,m).join(' '),360,148,25,'#fff',SERIF,'italic 700');label(g,w.slice(m).join(' '),360,176,25,'#fff',SERIF,'italic 700')});
  label(g,'made by '+name,360,828,15,'#ffffffaa',MONO,'400');g.restore();
  editor(g,t,8,870,704,310,'her-garden · three.js',code,{to:19,fs:14});
 };
 function mix2(a,b,f){return a.map((v,i)=>lerp(v,b[i],f))}
});

/* ---------- 6. Stippled bouquet (15.2 s) ---------- */
add('bouquet','Stipple Bouquet','💐',15.2,false,"Real flowers die. These don't.",'Yours, forever.','for you','#ff2f8e','Playful pop-R&B (your own audio)',({g,tp,name})=>{
 function rose(Rr){const c=mk(Rr*2.5,Rr*2.1),x=c.getContext('2d'),mx=c.width/2,my=c.height/2;
  dot(x,mx,my,Rr*.55,'#8d1048');
  for(let k=6;k>=1;k--){const rr=Rr*k/6,lobes=5;for(let j=0;j<lobes;j++){const base=j/lobes*TAU+k*.9;for(let d=0;d<6;d++){const r2=rr*(1-d*.045),n=Math.ceil(r2*1.3/(Rr*.04));for(let i=0;i<=n;i++){const a=base+(i/n-.5)*TAU/lobes*1.35,w=1+.12*Math.sin(Math.PI*i/n);dot(x,mx+Math.cos(a)*r2*w,my+Math.sin(a)*r2*w*.68-(6-k)*Rr*.035,Rr*.017+(d===0?.6:0),d===0?'#ffb3d6':`hsl(${332-d},92%,${62-d*6-(6-k)*2}%)`)}}}}
  return c}
 const big=rose(260),small=rose(100);
 const spots=[[360,285,1.25,0],[255,345,.95,4],[468,340,.95,4.8],[300,245,.85,5.6],[430,250,.85,6.4],[360,400,1,7.2],[210,290,.7,8],[515,290,.7,8.8]];
 const code=['# forever_bouquet.py','RECIPIENT = "you"','MESSAGE = "'+tp.final+'"','ACCENT_THEME = "pink"','',...Array.from({length:42},(_,i)=>`PETAL_${i} = np.array([${(R(i)*255)|0}.0, ${(R(i+1)*120)|0}.0, ${(R(i+2)*200)|0}.0], dtype=np.float32)`),'for frame in range(456):','    bloom(roses, frame / 30)','    write(frame)'].join('\n');
 return t=>{
  black(g,'#050104');glow(g,360,330,520,`rgba(150,20,80,${.35+.25*prog(t,10,12)})`);
  g.save();g.beginPath();g.rect(0,0,W,860);g.clip();
  const z=lerp(2.6,1,prog(t,.3,2.6));g.translate(360,285);g.scale(z,z);g.translate(-360,-285);
  fade(g,prog(t,.8,2),()=>{
   for(let i=0;i<520;i++){const a=R(i)*TAU,q=Math.sqrt(R(i+1)),x=360+Math.cos(a)*q*230,y=330+Math.sin(a)*q*180;g.fillStyle=R(i+2)<.5?'#1f5b41':'#2f7656';g.beginPath();g.ellipse(x,y,9,4,a,0,TAU);g.fill()}
   for(let s=0;s<64;s++){const x0=150+R(s+3)*420,y0=300+R(s+4)*130;for(let i=0;i<50;i++){const f=i/50,x=lerp(x0,360+(s%9-4)*7,f)+Math.sin(f*3.14)*(x0-360)*.1,y=lerp(y0,590,f);dot(g,x,y,1.7,s%3?'#c9c2c6':'#4a8a68')}}
   for(let s=0;s<22;s++)for(let i=0;i<34;i++)dot(g,360+(s-11)*3.4*(1+Math.max(0,i-8)/14),590+i*5.6,1.8,'#d8d2d6');
   for(const d of[-1,1])for(let k=0;k<7;k++){g.strokeStyle='#ece8ee';g.setLineDash([3,3]);g.lineWidth=2;g.beginPath();g.ellipse(360+d*52,588+k*3,50-k*3,22-k*2,d*.3,0,TAU);g.stroke();g.beginPath();g.moveTo(360,590);g.quadraticCurveTo(360+d*(30+k*5),660,360+d*(46+k*5),760);g.stroke();g.setLineDash([])}
   g.save();g.translate(478,668);g.rotate(.4);g.strokeStyle='#ddd';g.strokeRect(-52,-20,104,40);label(g,tp.sub,2,0,19,'#eee',MONO,'400',94);g.restore()});
  spots.forEach(([x,y,s,at],i)=>{const b=i?prog(t,at,at+1):1;if(!b)return;const spr=i?small:big,sc=(i?1:100/260)*s*(.3+.7*b),sway=Math.sin(t*1.4+i)*3;g.drawImage(spr,x+sway-spr.width*sc/2,y-spr.height*sc/2,spr.width*sc,spr.height*sc)});
  fade(g,prog(t,10.5,12),()=>{g.globalCompositeOperation='lighter';glow(g,360,300,300,'#ff5fb055')});
  g.restore();
  for(let i=0;i<34;i++){g.save();g.translate((R(i)*W+Math.sin(t+i)*40)%W,(R(i+1)*860+t*(18+R(i+2)*30))%860);g.rotate(t*(R(i+3)*2-1)+i);g.fillStyle=`hsl(335,85%,${35+R(i+4)*25}%)`;g.beginPath();g.ellipse(0,0,7+R(i+5)*7,5,0,0,TAU);g.fill();g.restore()}
  fade(g,P(t,1.9,2.4)*(1-P(t,3.8,4.4)),()=>label(g,tp.main,360,42,20,'#ffd9ea',MONO,'400'));
  const s=typed(tp.final,(t-10.8)*7);if(s){label(g,s+(t<13?'|':''),360,830,24,'#f4e9ef',MONO,'400');fade(g,prog(t,13,13.3),()=>label(g,'♥',360,800,26+4*Math.sin(t*6),'#ff2e55'))}
  label(g,'by '+name,20,884,15,'#9a8b93',MONO,'400',300,'left');
  editor(g,t,0,900,W,380,'forever_bouquet.py',code,{from:-2,to:15,fs:12,r:0,bg:'#050305'});
 };
});

/* ---------- 7. Garden and butterflies into a petal face (18.1 s) ---------- */
add('petals','Petal Face','🦋',18.1,true,'POV: you said you wanted flowers.','every flower led me to you','I turned a whole garden into you 🦋','#ff5fb4','Cinematic string score (your own audio)',({g,img,tp,name})=>{
 const F=[330,20,45,285,210,350].map(h=>flower(h,150,0));F.push(flower(40,150,1));
 const ph=cover(img,120,160),d=ph.getContext('2d').getImageData(0,0,120,160).data,face=[];
 for(let y=0;y<160;y+=1.6)for(let x=0;x<120;x+=1.6){const i=((y|0)*120+(x|0))*4,e=((x-60)/60)**2+((y-82)/80)**2;if(e>1)continue;const n=face.length;face.push([150+x*3.5+R(n)*3,120+y*3.8+R(n+1)*3,`rgb(${Math.min(255,d[i]*1.12+28)|0},${d[i+1]*.92+8|0},${Math.min(255,d[i+2]*1.05+38)|0})`,n])}
 const code=`// spiral down from the sky into her heart garden\nconst garden = new HeartGarden({ flowers: 4200 });\ncamera.spiral({ from: 26, to: 0.95, turns: 1 });\n// every flower twinkles like a fairy light\nflower.glow = 0.66 + 0.36 * flicker(t * (5 + seed * 9));\nonDot(k => garden.ripple(k, { speed: 9 }));\nsky.set({ night: true, moon: true, stars: 4000 });\nconst wings = swarm(3000, PALETTE).roam(garden.heart);\nonBeat(7.48, () => wings.lift(vortex));\n// her face, floating — made of 7857 petals\nconst her = petalSheet("her.png", { petals: 7857 });\nher.float({ waves: 2, ripples: wings.landings });\nher.eyes.open(14.3);\nscene.add(garden, wings, her);\nrenderer.setAnimationLoop(t => composer.render(t));`;
 const bfly=(t,n,spread)=>{for(let i=0;i<n;i++){const x=(R(i+60)*W+t*40*(R(i+61)-.5)+Math.sin(t*2+i)*30+W*4)%W,y=(R(i+62)*spread+Math.cos(t*1.7+i)*26+H)%860;butterfly(g,x,y,8+R(i+63)*16,['#ff4fa8','#ffb52e','#7fe0ff','#fff','#c77dff'][i%5],Math.sin(t*9+i))}};
 return t=>{
  black(g,'#08051a');g.save();g.beginPath();g.rect(0,0,W,860);g.clip();
  for(let i=0;i<200;i++)fade(g,.3+.6*Math.abs(Math.sin(t+i)),()=>dot(g,R(i+400)*W,R(i+401)*860,1.3,'#cfd0ff'));
  if(t<9){
   const fly=prog(t,.4,2.5);
   if(t<2.6){const z=1+fly*2.2;g.save();g.globalAlpha=1-prog(t,1.6,2.6);g.translate(360,380);g.scale(z,z);g.rotate(fly*.7);
    for(let i=0;i<900;i++){const a=R(i)*TAU,q=Math.sqrt(R(i+1))*16,sx=16*Math.sin(a)**3,sy=-(13*Math.cos(a)-5*Math.cos(2*a)-2*Math.cos(3*a)-Math.cos(4*a));if(i<560)g.drawImage(F[i%7],sx*q*1.25-13,sy*q*1.25-13,26,26)}
    for(let i=0;i<420;i++){const a=i/420*TAU;dot(g,21*16*Math.sin(a)**3+R(i)*8,-21*(13*Math.cos(a)-5*Math.cos(2*a)-2*Math.cos(3*a)-Math.cos(4*a))+R(i+2)*8,6,'#fff3df')}g.restore()}
   if(t>1.2){const gone=prog(t,6.6,8.6);fade(g,prog(t,1.2,2.4)*(1-gone),()=>{const hor=260;for(let i=0;i<520;i++){const z=(R(i+9)+t*.07)%1,y=hor+z*z*640,x=360+(R(i+10)-.5)*W*(.7+z*2),s=14+z*z*230;g.drawImage(F[i%7],x-s/2,y-s/2,s,s);if(i%11===0)glow(g,x,y,s*.5,'#fff0d033')}});
    fade(g,prog(t,5,6),()=>{glow(g,585,lerp(60,330,prog(t,7,9)),130,'#ffffffaa');dot(g,585,lerp(60,330,prog(t,7,9)),34,'#fff')})}
   bfly(t,Math.round(12+40*prog(t,5,7)),600);
  }
  if(t>6.8){
   const make=prog(t,8.6,11.4),cloud=prog(t,6.8,8.4),swirl=(1-make)*(t-7)*.9;
   fade(g,cloud,()=>{for(const [fx,fy,col,n] of face){const a=R(n+5)*TAU+swirl,q=Math.sqrt(R(n+6))*440,x=lerp(360+Math.cos(a)*q,fx,make),y=lerp(420+Math.sin(a)*q,fy+Math.sin(fx*.02+t*2)*4,make),s=lerp(11,6.4,make);g.fillStyle=col;g.beginPath();g.ellipse(x,y,s*.55,s*.4,R(n)*3,0,TAU);g.fill()}});
   for(let i=0;i<900;i++)fade(g,make*.8,()=>dot(g,R(i+70)*W,760+R(i+71)*100,1.8,i%2?'#9a7bd0':'#e8a0c8'));
   bfly(t,26,860);
  }
  const s=typed(tp.final,(t-14.8)*14);if(s)label(g,s,360,808,40,'#ffe1f0',SERIF,'italic 700');
  fade(g,1-P(t,14,14.8),()=>{const sh=g.createLinearGradient(0,700,0,860);sh.addColorStop(0,'#0000');sh.addColorStop(1,'#000a');g.fillStyle=sh;g.fillRect(0,700,W,160);label(g,tp.main,360,785,22,'#fff',SANS,'600');label(g,tp.sub,360,817,21,'#fff',SANS,'400')});
  label(g,'@'+name,700,30,14,'#ffffff88',MONO,'400',300,'right');g.restore();
  editor(g,t,10,866,700,320,'her-garden — three.js',code,{to:16.5,fs:14});
 };
});

/* ---------- 8. Flower built from "I love you" (25.1 s) ---------- */
add('wordflower','Language of Love 3D','🌸',25.1,false,'I love you','Love has no language, yet every language knows how to express it.','pov: I wrote "I love you" 22,000 times… in 117 languages','#ff6fae','Vocal-chop "love you" edit (your own audio)',({g,tp,name})=>{
 const all=[tp.main,...words('love')],font=SERIF.replace("'Cormorant Garamond',","'Noto Serif',");
 const pink=all.map(s=>sprite(s,'#ff77b4',26,'serif')),green=all.map(s=>sprite(s,'#6fe0a6',26,'serif'));
 const code=all.map((s,i)=>`  { "lang": ${i+1}, "text": "${s}" },`).join('\n');
 /* real 3D: petal mesh of fine lines, orbiting camera */
 function bloom(t,open,tilt,yaw,sc,cy){
  g.save();g.globalCompositeOperation='lighter';g.lineWidth=.8;
  const pr=(x,y,z)=>{const X=x*Math.cos(yaw)+z*Math.sin(yaw),Z=z*Math.cos(yaw)-x*Math.sin(yaw),Y=y*Math.cos(tilt)-Z*Math.sin(tilt),D=y*Math.sin(tilt)+Z*Math.cos(tilt),k=sc*900/(900-D*sc*.4);return[360+X*k,cy-Y*k]};
  for(let i=0;i<150;i+=2){const v=i/150,a=pr(Math.sin(v*4)*9,-v*420,0),b=pr(Math.sin((v+.02)*4)*9,-(v+.013)*420,0);g.strokeStyle='#4fd08c';g.lineWidth=13;g.beginPath();g.moveTo(...a);g.lineTo(...b);g.stroke()}
  for(const [s,h] of[[1,190],[-1,290]])for(let j=-5;j<=5;j++){g.strokeStyle='#3fae7288';g.lineWidth=1.2;g.beginPath();for(let i=0;i<=10;i++){const u=i/10;g.lineTo(...pr(s*u*120,-h+u*45-u*u*30+j*5*Math.sin(Math.PI*u),j*Math.sin(Math.PI*u)*4))}g.stroke()}
  for(let k=17;k>=0;k--){const q=k/17,a0=k*2.39996,tl=.12+open*(.1+.88*q),len=120+105*q,wid=.95+.45*q;
   const at=(s,v0)=>{const v=v0*(1-.22*s*s*v0*v0),th=a0+s*wid*Math.sin(Math.PI*(.15+.72*v)),rad=14+len*v*Math.sin(tl)+open*q*30*v**3,y=len*v*Math.cos(tl)-open*q*30*v**4+open*(1-q)*30*v*v+Math.sin(s*9+k)*5*v;return pr(rad*Math.cos(th),y,rad*Math.sin(th))};
   g.globalCompositeOperation='source-over';g.fillStyle=`hsla(${332+k%3*4},72%,${38+q*22}%,.55)`;g.beginPath();for(let j=0;j<=8;j++)g.lineTo(...at(-1,j/8));for(let i=1;i<=14;i++)g.lineTo(...at(i/7-1,1));for(let j=8;j>=0;j--)g.lineTo(...at(1,j/8));g.fill();g.globalCompositeOperation='lighter';
   g.strokeStyle=`hsla(${330+k%3*5},95%,${60+q*14}%,.3)`;g.lineWidth=.9;
   for(let i=0;i<=14;i++){g.beginPath();for(let j=0;j<=9;j++)g.lineTo(...at(i/7-1,j/9));g.stroke()}
   g.strokeStyle='#ffd2e655';for(let j=3;j<=9;j+=2){g.beginPath();for(let i=0;i<=14;i++)g.lineTo(...at(i/7-1,j/9));g.stroke()}
   g.strokeStyle='#ffe3f0aa';g.beginPath();for(let i=0;i<=20;i++)g.lineTo(...at(i/10-1,1));g.stroke()}
  g.restore()}
 return t=>{
  black(g,'#06030a');g.save();g.beginPath();g.rect(0,0,W,860);g.clip();
  if(t<9.3||t>=15.8){
   const early=t<9.3,open=early?lerp(.12,1,prog(t,4.8,8)):1,tilt=early?lerp(.1,1,prog(t,5,8.2)):lerp(.95,.55,prog(t,16,18))+ .05*Math.sin(t),out=prog(t,23,24.2);
   const sc=early?lerp(.55,1.15,prog(t,0,3))+.75*prog(t,5,9):lerp(1.75,.95,out),cy=early?lerp(560,470,prog(t,5,8)):lerp(480,270,out);
   bloom(t,open,tilt,t*.35,sc*(1+.015*Math.sin(t*8)),cy);
   if(early)for(let i=0;i<260;i++){const born=P(t,R(i)*3,R(i)*3+.4)*(1-P(t,4+R(i)*1.5,5.2+R(i)*1.5));if(!born)continue;const z=R(i+1),x=((R(i+2)*1100+t*(i%2?110:-110)*(.4+z))%1100+1100)%1100-190,y=R(i+3)*780;fade(g,born*(.35+.65*z),()=>put(g,(y>600?green:pink)[i%all.length],x,y,.35+z*.55))}
  }else if(t<10.2){for(let i=0;i<240;i++){g.save();g.translate(R(i)*W,R(i+1)*860);g.rotate((R(i+2)-.5)*3+t);put(g,pink[i%all.length],0,0,.8+R(i+3)*1.6);g.restore()}}
  else if(t<14){const z=path([[10.2,.75,-.3],[11,1.5,0],[12,1.55,0],[12.6,2,-.02],[13.3,1.35,-.25],[14,1.3,-.25]],t);g.save();g.translate(360,430);g.scale(z[0],z[0]);g.rotate(z[1]);
   glow(g,190,-130,160,'#ff4f8a44');for(let i=0;i<90;i++){const row=i%18,col=i/18|0;label(g,all[(i*7)%all.length],(col-2)*230+(row%2)*90+Math.sin(t+i)*4,(row-9)*46,34,'#8fd8b4',font,'600',220)}g.restore()}
  else{const z=lerp(2.2,1.1,prog(t,14,15.8));g.save();g.translate(360,430);g.scale(z,z);g.translate(-360,-430);bloom(t,1,lerp(.2,.7,prog(t,14,15.8)),t*.3,1.5,130);
   for(let i=0;i<70;i++){g.save();g.translate(360+(i%5-2)*13+Math.sin(i)*3,(i*31+t*30)%860);g.rotate(1.54);put(g,green[i%all.length],0,0,.55);g.restore()}g.restore()}
  if(t<23){label(g,'sentences',22,48,13,'#ff8fb8',SANS,'600',200,'left');label(g,Math.round(22186*(1-(1-P(t,0,7))**2.2)).toLocaleString('en-US'),22,76,32,'#fff',SANS,'800',300,'left');label(g,'languages',22,110,13,'#ff8fb8',SANS,'600',200,'left');label(g,'117',22,138,30,'#fff',SANS,'800',200,'left')}
  const q=prog(t,23.4,24.1);if(q)fade(g,q,()=>{const w=tp.final.split(' '),m=Math.ceil(w.length/2);label(g,w.slice(0,m).join(' '),360,795,28,'#fff',SERIF,'italic 700');label(g,w.slice(m).join(' '),360,830,28,'#fff',SERIF,'italic 700')});
  label(g,'by '+name,700,30,14,'#ffffff77',MONO,'400',300,'right');g.restore();
  const w=tp.sub.split(' '),m=Math.ceil(w.length*.6);label(g,w.slice(0,m).join(' '),360,905,22,'#fff',SANS,'600');label(g,w.slice(m).join(' '),360,938,22,'#fff',SANS,'600');
  editor(g,t,8,972,704,296,'languageData.json',code,{from:0,to:19,fs:14});
 };
});

/* ---------- 9. ASCII eyes (27.3 s) ---------- */
add('ascii','ASCII Eyes Reveal','👁️',27.3,true,'ascii_eyes.py','eyes that say everything','crop with the face centred','#f0dccd','Teri Nazron Ke Sadke (your own licensed copy)',({g,img,tp})=>{
 const COLS=150,ROWS=60,face=cover(img,600,750),band=mk(COLS,ROWS),b=band.getContext('2d');b.drawImage(face,150,225,300,180,0,0,COLS,ROWS);
 const d=b.getImageData(0,0,COLS,ROWS).data,eyes=[[43,27],[107,27]],CH='.:-=+*o#%&@';
 function sheet(lid){const c=mk(720,432),x=c.getContext('2d');x.fillStyle='#1a1310';x.fillRect(0,0,720,432);x.font='bold 8px monospace';x.textBaseline='top';
  for(let j=0;j<ROWS;j++)for(let i=0;i<COLS;i++){let k=(j*COLS+i)*4,shade=1;
   for(const [ex,ey] of eyes){const u=(i-ex)/17,v=(j-ey)/9;if(u*u+v*v<1){const edge=ey-9*Math.sqrt(1-u*u)+lid*13*Math.sqrt(1-u*u);if(j<edge){k=((Math.max(0,j-13))*COLS+i)*4;shade=.92}else if(lid>0&&j<edge+2.2){shade=.18}}}
   const r=d[k]*shade,gg=d[k+1]*shade,bb=d[k+2]*shade,l=(r*.3+gg*.59+bb*.11)/255;x.fillStyle=`rgb(${r*.55|0},${gg*.55|0},${bb*.55|0})`;x.fillRect(i*4.8,j*7.2,4.8,7.2);x.fillStyle=`rgb(${Math.min(255,r*1.3+14)|0},${Math.min(255,gg*1.28+12)|0},${Math.min(255,bb*1.25+10)|0})`;x.fillText(CH[Math.min(CH.length-1,l*CH.length|0)],i*4.8,j*7.2-1)}
  return c}
 const frames=[0,.25,.5,.75,1].map(sheet);
 const keys=[[0,1],[1.2,1],[2.6,0],[8.3,0],[8.6,1],[9.2,0],[15.7,0],[16.1,.95],[16.8,0],[23.3,0],[23.6,.8],[24.1,0],[27.3,0]];
 const code=`import pygame\nimport cv2\nimport numpy as np\n\n# ---------- SETTINGS ----------\nVIDEO = "yourphoto.jpg"   # crop with the face centred\nCOLS = 150                # ascii characters per row\nFONT_SIZE = 8\nBG = (4, 3, 10)           # dark-navy background\nRAMP = " .:-=+*o#%&@"     # dark -> bright\n\ndef find_box(path):\n    cap = cv2.VideoCapture(path)\n    x0 = y0 = 10 ** 9\n    y1 = x1 = 0\n    while True:\n        ok, f = cap.read()\n        if not ok:\n            break\n        g = cv2.cvtColor(f, cv2.COLOR_BGR2GRAY)\n        ys, xs = np.where(g > 16)\n    return y0, y1 + 1, x0, x1 + 1\n\ndef load_frames(path):\n    y0, y1, x0, x1 = find_box(path)\n    rows = int(COLS * (y1 - y0) / (x1 - x0) * 0.5)\n    raw, bright = [], []\n    small = cv2.resize(g, (COLS, rows))\n    return frames, fps, rows\n\ndef main():\n    pygame.init()\n    font = pygame.font.SysFont("consolas", FONT_SIZE)\n    appear = np.random.default_rng(3).random((rows, COLS))\n    while running:\n        screen.fill(BG)\n        for r in range(rows):\n            screen.blit(glyphs[k], (c * cw, r * lh))\n        pygame.display.flip()\n\nif __name__ == "__main__":\n    main()`;
 return t=>{
  black(g,'#04030c');
  let i=0;while(i<keys.length-2&&t>=keys[i+1][0])i++;const lid=lerp(keys[i][1],keys[i+1][1],prog(t,keys[i][0],keys[i+1][0]));
  const gaze=prog(t,17,18.5)*(1-prog(t,22.5,23.5)),z=1.02+.015*Math.sin(t*.7);
  g.save();g.beginPath();g.rect(0,148,W,432);g.clip();g.translate(360-gaze*14,364);g.scale(z+gaze*.04,z+gaze*.04);g.drawImage(frames[Math.round(lid*4)],-360,-216);g.restore();
  g.globalAlpha=prog(t,0,.6);for(const [ex,ey] of eyes)if(lid<.3)glow(g,ex*4.8-gaze*14,148+ey*7.2-5,9,'#ffffff99');g.globalAlpha=1;
  editor(g,t,0,696,W,584,tp.main,code,{to:26,fs:13,r:0,bg:'#1e1e1e',bar:'#323233',foot:'#007acc'});
 };
});

/* ---------- 10. Dot matrix on a laptop (29.6 s) ---------- */
add('dotmatrix','Peak Engineering','🟤',29.6,true,'PEAK ENGINEERING','worth every line of code','dot by dot','#e9ddc4','Your own audio',({g,img,tp,name})=>{
 const full=cover(img,720,1280,.35),face=cover(img,400,500),small=mk(96,120),s=small.getContext('2d');s.filter='grayscale(1) contrast(1.35)';s.drawImage(face,0,0,96,120);
 const d=s.getImageData(0,0,96,120).data,dots=mk(960,1200),x=dots.getContext('2d');x.fillStyle='#0c0b0d';x.fillRect(0,0,960,1200);
 for(let j=0;j<120;j++)for(let i=0;i<96;i++){const l=d[(j*96+i)*4]/255;x.fillStyle='#e9ddc4';x.fillRect(i*10+(1-l)*3,j*10+1,Math.max(.6,l*9),Math.max(1,l*6))}
 const code=Array.from({length:48},(_,i)=>['def load_video_frames(path, cols):','    cap = cv2.VideoCapture(path)','    while True:','        ok, frame = cap.read()','        small = cv2.resize(gray, (cols, rows))','        lo, hi = np.percentile(stack, (2, 98))','    ascii_frames = []','    return ascii_frames, rows'][i%8]).join('\n');
 function laptop(t,rot,z,draw){g.save();g.translate(360,640);g.rotate(rot);g.scale(z,z);rect(g,-420,-430,840,720,'#24262d',24);g.save();g.beginPath();g.rect(-392,-404,784,664);g.clip();draw();g.restore();rect(g,-392,238,784,22,'#1b3a8a');for(let i=0;i<14;i++)rect(g,-200+i*30,241,18,16,`hsl(${i*47},70%,60%)`,4);
  rect(g,-440,290,880,460,'#35373e',20);for(let r=0;r<6;r++)for(let c=0;c<13;c++){rect(g,-416+c*64,316+r*62,54,50,'#121318',8);label(g,'ESCQWERTYUIOPASDFGHJKLZXCVBNM'[(r*13+c)%29],-389+c*64,341+r*62,14,'#bbb',SANS,'400',40)}g.restore()}
 return t=>{
  fillBg(g,'#4a4744','#1d1b1c');
  if(t<2.6){const z=1.03+.05*t/2.6;g.drawImage(full,360-360*z+Math.sin(t*2)*6,640-640*z,720*z,1280*z)}
  else if(t<10.8){const k=path([[2.6,.12,1.9,120],[4,0,1.05,0],[8,0,1.05,0],[9,-.12,1,0],[10,-.55,1.05,0],[10.8,-.6,1.1,0]],t);g.translate(0,k[2]);laptop(t,k[0],k[1],()=>editor(g,t,-392,-404,784,664,'ascii_eyes.py',code,{from:0,to:14,fs:17,r:0,bg:'#1f1d22'}))}
  else if(t<26){const k=path([[10.8,-.6,1.1],[14,-.55,1.05],[20,-.55,1.05],[21,-.2,.95],[24.8,-.18,.95],[26,-.1,1.7]],t),form=prog(t,11,13.6),u=path([[10.8,.5,.45,1],[14,.5,.45,1.25],[20,.45,.42,1.35],[21,.5,.43,1.6],[26,.5,.43,1.9]],t);
   laptop(t,k[0],k[1],()=>{rect(g,-392,-404,784,664,'#0c0b0d');fade(g,prog(t,12.6,13.8),()=>view(g,dots,u[0],u[1],u[2],-392,-404,784,664));
    if(form<1||t<13.8)for(let i=0;i<5200;i++){const a=R(i),e=1-form;g.fillStyle='#e9ddc4';fade(g,1-P(t,13,13.8),()=>g.fillRect(-392+R(i+1)*784+Math.sin(t*5+i)*30*e,-404+R(i+2)*664+Math.cos(t*4+i)*30*e,2+a*5*form,2+a*3*form))}
    if(t>23.3&&t<23.9)rect(g,-392,-30,784,40,'#0c0b0daa')})}
  else{const z=lerp(1.8,3.6,prog(t,26,29.6));view(g,dots,.42+.02*Math.sin(t),.42,z,0,0,W,H)}
  g.font=`800 27px ${SANS}`;const w=Math.min(640,g.measureText(tp.main).width+40);rect(g,360-w/2,50,w,50,'#000',10);label(g,tp.main,360,76,27,'#fff',SANS,'800',600);
  fade(g,prog(t,27,27.8),()=>label(g,tp.final,360,1185,40,'#fff',SERIF,'italic 700'));
 };
});

/* the golden words template was already rebuilt from its reference */
const gold=BUILTIN.find(t=>t.id==='gold');
if(gold){gold.collection='ref';gold.song='Teri Nazron Ke Sadke (your own licensed copy)'}
})();
