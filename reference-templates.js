/* Original 3D ASCII renderer: parametric surfaces, z-buffer and lighting. Load after engine.js. */
(()=>{
const clip=v=>Math.max(0,Math.min(1,v)),sm=v=>(v=clip(v))*v*(3-2*v),r=n=>{const x=Math.sin(n*91.7)*43758.5453;return x-Math.floor(x)};
const CH='.,:-=+*oxX#%&8@',C=80,Rw=80,N=CH.length;
function atlas(hue){const c=mk(9*N,11),x=c.getContext('2d');x.font='bold 13px monospace';x.textAlign='center';x.textBaseline='middle';[...CH].forEach((s,i)=>{x.fillStyle=`hsl(${hue},85%,${22+i*4.4}%)`;x.fillText(s,i*9+4.5,6)});return c}
function raster(g,list,yaw,pitch,scale){
 const zb=new Float32Array(C*Rw).fill(-1e9),lv=new Int8Array(C*Rw),at=new Array(C*Rw),cy=Math.cos(yaw),sy=Math.sin(yaw),cp=Math.cos(pitch),sp=Math.sin(pitch);
 const rot=(x,y,z)=>{const X=x*cy+z*sy,Z=z*cy-x*sy;return[X,y*cp-Z*sp,y*sp+Z*cp]};
 for(const [P,a] of list)for(let i=0;i<P.length;i+=6){
  const [x,y,z]=rot(P[i],P[i+1],P[i+2]),n=rot(P[i+3],P[i+4],P[i+5]),k=scale*4/(4-z),u=Math.round(C/2+x*k),v=Math.round(Rw/2-y*k*.82);
  if(u<0||v<0||u>=C||v>=Rw)continue;const j=v*C+u;if(z<=zb[j])continue;zb[j]=z;
  const s=Math.sign(n[2])||1,d=Math.max(0,s*(-.45*n[0]+.55*n[1]+.7*n[2]));lv[j]=Math.min(N-1,(.12+.7*d+.45*d**12)*N)|0;at[j]=a}
 for(let j=0;j<C*Rw;j++)if(at[j])g.drawImage(at[j],lv[j]*9,0,9,11,(j%C)*9,(j/C|0)*11,9,11);
}
function surface(f,nu,nv){const P=[],e=.002;for(let i=0;i<=nu;i++)for(let j=0;j<=nv;j++){const u=i/nu,v=j/nv,p=f(u,v),a=f(u+e,v),b=f(u,v+e),A=a.map((q,k)=>q-p[k]),B=b.map((q,k)=>q-p[k]),n=[A[1]*B[2]-A[2]*B[1],A[2]*B[0]-A[0]*B[2],A[0]*B[1]-A[1]*B[0]],l=Math.hypot(...n)||1;P.push(...p,n[0]/l,n[1]/l,n[2]/l)}return P}
function rose(open){
 const out=[];for(let k=0;k<26;k++){const q=k/25,a=k*2.39996,tilt=.08+open*1.25*q**1.3,len=.55+.6*q,w=.55+.5*q;
  out.push(surface((u,v)=>{const s=(u-.5)*2,width=w*Math.sin(Math.PI*(.12+.66*v)),th=a+s*width/(.55+q),curl=open*q*.35*v**4,rad=.06+.16*q+len*v*Math.sin(tilt)+curl-.09*s*s*v;
   return[rad*Math.cos(th),len*v*Math.cos(tilt)-curl*.7-.12*s*s*v-.25,rad*Math.sin(th)]},44,30))}
 return out}
function heart(){
 const F=(x,y,z)=>(x*x+2.25*z*z+y*y-1)**3-x*x*y**3-.1125*z*z*y**3,P=[],e=.001;
 for(let i=0;i<14000;i++){const h=1-2*(i+.5)/14000,a=i*2.39996,q=Math.sqrt(1-h*h),d=[q*Math.cos(a),h,q*Math.sin(a)];let lo=0,hi=2;
  for(let k=0;k<22;k++){const m=(lo+hi)/2;F(d[0]*m,d[1]*m,d[2]*m)>0?hi=m:lo=m}
  const [x,y,z]=d.map(v=>v*lo),f=F(x,y,z),n=[F(x+e,y,z)-f,F(x,y+e,z)-f,F(x,y,z+e)-f],l=Math.hypot(...n)||1;P.push(x,y,z,n[0]/l,n[1]/l,n[2]/l)}
 return P}
const bg=g=>{g.fillStyle='#040206';g.fillRect(0,0,720,1280)};
const dust=(g,t)=>{for(let i=0;i<90;i++){g.fillStyle='#ffb3cf';g.globalAlpha=.2+.5*r(i);g.fillRect((r(i+1)*720+Math.sin(t+i)*25)%720,(r(i+2)*1280+t*(12+30*r(i+3)))%1280,3,3)}g.globalAlpha=1};
registerTemplate({id:'ascii-rose-3d',title:'ASCII Rose Bloom',emoji:'🌹',duration:20,photo:false,main:'for you',
setup:({g,tp})=>{const red=atlas(345),green=atlas(130);
 const stem=surface((u,v)=>{const a=u*6.283;return[.05*Math.cos(a)+.12*Math.sin(v*3),-.25-v*1.9,.05*Math.sin(a)]},24,200);
 const leaf=s=>surface((u,v)=>{const w=(u-.5)*.5*Math.sin(Math.PI*v);return[s*v*.75,-1.25+v*.3-v*v*.25+Math.abs(w)*.3,w]},60,80);
 let key=-1,petals;
 return t=>{bg(g);const open=Math.round(sm((t-2)/9)*60)/60;if(open!==key){key=open;petals=rose(open)}
  g.save();g.translate(0,150);raster(g,[...petals.map(p=>[p,red]),[stem,green],[leaf(1),green],[leaf(-1),green]],t*.35,.62-.1*sm(t/12),23+3*sm((t-10)/10));g.restore();
  dust(g,t);g.globalAlpha=sm((t-12)/2);label(g,tp.main,360,1150,64,'#ffd1dc','serif');g.globalAlpha=1}}});
registerTemplate({id:'ascii-heart-3d',title:'ASCII Beating Heart',emoji:'❤️',duration:20,photo:false,main:'I love you',
setup:({g,tp})=>{const red=atlas(350),P=heart(),W=['I love you','Te amo','Je t’aime','আমি তোমাকে ভালোবাসি','Ti amo','我爱你','사랑해','愛してる','Ich liebe dich','Seni seviyorum'];
 return t=>{bg(g);const ph=t%1.1,beat=1+.09*Math.exp(-(((ph-.12)/.07)**2))+.06*Math.exp(-(((ph-.38)/.08)**2));
  const ring=front=>W.forEach((w,i)=>{const a=t*.5+i*6.283/W.length,z=Math.sin(a);if((z>0)!==front)return;g.globalAlpha=.4+.6*(z+1)/2;label(g,w,360+Math.cos(a)*285,620+z*120+(i%2)*30,22+9*z,'#ffc4d6','sans-serif','600',230);g.globalAlpha=1});
  ring(false);g.save();g.translate(0,180);raster(g,[[P,red]],Math.sin(t*.55)*.95,.12,25*beat*(.6+.4*sm(t/2)));g.restore();ring(true);
  dust(g,t);label(g,tp.main,360,1150,62,'#fff','serif')}}});
})();
