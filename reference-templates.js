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

reg('ref-tilted-editor','Late Night Editor','💻',24,true,'And somehow',({g,img,tp})=>t=>{
 bg(g,'#05060a');g.save();g.translate(360,700);g.rotate(-.3+.05*Math.sin(t*.3));g.transform(1,0,-.18,.9,0,0);const z=.9+.2*sm(t/20);g.scale(z,z);
 code(g,t*2,-460,920,-300,600);g.globalAlpha=sm((t-6)/4);cover(g,img,-200,-320,400,520);g.restore();g.globalAlpha=1;
 label(g,t<6?'My brain at 2am':tp.main,360,90,48,'#fff');label(g,t<6?'let’s do something unnecessary.':'it turned interesting…',360,142,24,'#b6e34a')});

reg('ref-apology-wall','Apology Wall','🥺',25,true,'I’m sorry',({g,img,tp})=>{
 const W=wall(SORRY,['#fff','#ff6f9f','#c9c9c9']);
 return t=>{bg(g,'#050305');const p=sm((t-7)/3);g.drawImage(W,-((t*60)%500),-((t*25)%400));
  g.globalAlpha=p;g.filter='grayscale(1)';cover(g,img,60,120,600,700,1+t*.006);g.filter='none';g.globalAlpha=.2*p;g.drawImage(W,-200,-t*15);g.globalAlpha=1;
  label(g,tp.main,360,810,64,'#ff6f9f');code(g,t,860)}});

reg('ref-cherry-tree','Glowing Cherry Tree','🌳',18,false,'bloom with me',({g,tp})=>{
 const B=[],T=[];const grow=(x,y,a,l,d)=>{const X=x+Math.cos(a)*l,Y=y+Math.sin(a)*l;B.push([x,y,X,Y,d]);if(d>5){T.push([X,Y]);return}for(const s of[-1,1])grow(X,Y,a+s*(.3+r(B.length)*.35),l*.78,d+1)};
 grow(360,720,-1.571,150,0);
 return t=>{bg(g,'#030205');g.strokeStyle='#8a6a55';g.lineCap='round';
  for(const[x,y,X,Y,d]of B){const p=sm((t-d*.9)/1.2);if(!p)continue;g.lineWidth=16-d*2.4;g.beginPath();g.moveTo(x,y);g.lineTo(x+(X-x)*p,y+(Y-y)*p);g.stroke()}
  const q=sm((t-6)/6);for(let i=0;i<1800;i++){const c=T[i%T.length];if(r(i)>q)continue;g.fillStyle=['#ff8fc0','#ffc4dd','#e8609a'][i%3];g.fillRect(c[0]+(r(i+1)-.5)*70+Math.sin(t+i)*2,c[1]+(r(i+2)-.5)*60,4,4)}
  for(let i=0;i<60;i++){g.fillStyle='#ffc4dd';if(t>12)g.fillRect((r(i+4)*720+Math.sin(t+i)*20),(r(i+6)*700+t*40)%760,4,4)}
  label(g,tp.main,360,800,40,'#ffd6e8','serif');code(g,t,860)}});

reg('ref-word-heart','Heart of Words','🫀',20,false,'The language of love',({g,tp})=>{
 const P=Array.from({length:420},(_,i)=>{const a=r(i)*6.283,k=i<260?1:Math.sqrt(r(i+1)),x=16*Math.sin(a)**3,y=-(13*Math.cos(a)-5*Math.cos(2*a)-2*Math.cos(3*a)-Math.cos(4*a));return[x*17*k,y*17*k,(r(i+2)-.5)*130*(1-k*k*.6),LOVE[i%LOVE.length],r(i+3)]});
 return t=>{bg(g,'#040204');const turn=Math.sin(t*.6)*1.1,beat=1+.04*Math.max(0,Math.sin(t*5))**4;
  for(const[x,y,z,w,d]of P){const m=sm((t-d*3)/4),X=x*Math.cos(turn)+z*Math.sin(turn),Z=z*Math.cos(turn)-x*Math.sin(turn);g.globalAlpha=(.45+.55*clip(.5+Z/300))*m;label(g,w,360+X*beat+(1-m)*(d*900-450),420+y*beat,15+Z/40,d<.3?'#ff6f9f':'#f4e9ee','sans-serif','600',200)}
  g.globalAlpha=1;label(g,tp.main,360,780,34,'#fff','serif');code(g,t,860)}});

})();
