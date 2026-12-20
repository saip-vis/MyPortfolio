/* Cinematic project transitions. All distances inside a scene are in virtual pixels. */
(() => {
'use strict';
const layer=document.querySelector('#cinema'), canvas=layer.querySelector('canvas');
const c=canvas.getContext('2d',{alpha:false});
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const pi=Math.PI, tau=2*pi, {cos,sin,abs,floor}=Math;
const clamp=v=>Math.min(1,Math.max(0,v));
const range=(v,a,b)=>clamp((v-a)/(b-a));
const ease=v=>v*v*(3-2*v);
const ramp=(v,a,b)=>ease(range(v,a,b));
const hash=n=>{const v=sin(n*137.5+1)*45673.312;return v-floor(v)};
let W,H,X,Y;
function rect(x,y,w,h,col){c.fillStyle=col;c.fillRect(Math.round(x),Math.round(y),Math.ceil(w),Math.ceil(h))}
function oval(x,y,w,h,col){c.fillStyle=col;c.beginPath();c.ellipse(x,y,w,h,0,0,tau);c.fill()}
function path(col,pts,width=0){
  c.beginPath();c.moveTo(pts[0],pts[1]);
  for(let i=2;i<pts.length;i+=2)c.lineTo(pts[i],pts[i+1]);
  if(width){c.strokeStyle=col;c.lineWidth=width;c.stroke()}else{c.fillStyle=col;c.closePath();c.fill()}
}
function place(x,y,k=1,angle=0){c.save();c.translate(x,y);c.rotate(angle);c.scale(k,k)}
function sky(top,bottom){const grad=c.createLinearGradient(0,0,0,H);grad.addColorStop(0,top);grad.addColorStop(1,bottom);rect(0,0,W,H,grad)}
function backdrop(img){
  if(!img.complete||!img.naturalWidth)return;
  const k=Math.max(W/img.naturalWidth,H/img.naturalHeight);
  c.drawImage(img,X-img.naturalWidth*k/2,Y-img.naturalHeight*k/2,img.naturalWidth*k,img.naturalHeight*k);
}
function label(text,x,y,size,color,font='monospace'){
 c.fillStyle=color;c.textAlign='center';c.textBaseline='middle';c.font='bold '+size+'px '+font;c.fillText(text,x,y);
}
const images={};
for(const key of ['snake','map']){
 const img=new Image();img.src=key+'.webp';images[key]=img;
}
function frond(x,y,length,angle,index){
  place(x,y,length/120,angle);
  const hues=[['#093b32','#137557','#50a956'],['#04372f','#176d4b','#9ccb49'],['#052c2d','#0a574b','#298569']][index%3];
  for(let side of [-1,1]){
    for(let j=0;j<10;j++){
      const a=10+j*10,b=sin((j+1)/11*pi)*29+6,h=-sin(a/125*pi)*12;
      path(hues[0],[a,h,a+14,h+side*b*.79,a+34,h+side*b,a+16,h+side*4,a+8,h]);
      path(hues[1],[a+2,h,a+17,h+side*b*.7,a+32,h+side*b*.95,a+10,h]);
      path(hues[2],[a+4,h,a+18,h+side*b*.6,a+23,h+side*b*.7,a+12,h]);
    }
  }
  path('#83b54b',[0,1,30,-8,64,-12,95,-9,130,0,94,-7,55,-9,0,5]);c.restore();
}
function snakeBite(elapsed){
 if(elapsed<2.52)return;
 const t=elapsed-.72,phase=(elapsed-2.52)*7.4-1.1;
 const crawl=ramp(elapsed,2.52,3.87),emerge=ramp(elapsed,2.52,2.96);
 const rise=ramp(t,2.66,3.48),strike=ramp(t,4.01,4.67),gap=ramp(t,3.81,4.27)*(1-ramp(t,4.47,4.68));
 const size=(.52+.48*crawl)*Math.min(W/370,H/360)*(1-.13*ramp(t,3.55,3.94))/(1-.965*strike);
 const offset=Math.min(W*.18,85)*(1-.83*rise)*(1-strike);
 const headY=Y+H*((1-emerge)*.66+.25*(1-rise))-22*(1-strike);
 for(let j=60;j>=0;j--){
   const v=j/60,r=(1-v*.92)*size;
   const x=X+offset*sin(phase-v*8),y=headY+size*(32+rise*165)*Math.min(1,5*v)-v*H*.16;
   oval(x,y,39*r,33*r,j%3?'#185738':'#306844');
 }
 place(X+offset*sin(phase),headY,size,.09*sin(phase)*(1-strike));
 c.save();c.scale(.28+.72*rise,.23+.77*rise);
 oval(0,70,105,118,'#063d36');oval(0,69,96,108,'#24784c');
 for(let j=0;j<14;j++)oval(0,46+j*12,42-j*.8,8,j%2?'#e3ad4d':'#fbe49a');
 for(const side of [-1,1])for(let j=0;j<7;j++){
   place(side*(69-j*1.9),37+j*17,1,side*.42);
   oval(0,0,19,6,'#9fc854');c.restore();
 }
 c.restore();
 oval(0,0,76,15+90*gap,'#521929');oval(0,0,63,12+74*gap,'#0b0412');
 place(0,10+gap*82);oval(0,0,76,23,'#dba755');oval(0,-9,65,10+gap*15,'#a43653');c.restore();
 place(0,-10-75*gap);
 oval(0,-13,84,47,'#104839');oval(0,-17,78,43,'#358246');
 oval(0,9,73,10,'#ffdf85');
 for(const side of [-1,1]){
  const x=side*55;
  oval(x,-29,23,24,'#092b28');oval(x,-29,18,19,'#ffc32b');oval(x,-29,5,18,'#0a1223');oval(x+4,-38,4,4,'#fff');
  oval(side*16,-6,5,4,'#0c2619');
  if(gap>.05)path('#fff7d7',[x-10,13,x+10,13,x*.83,13+gap*47]);
 }
 c.restore();
 if(t>3.26&&t<3.85){
  const y=29+10*sin(34*t);
  path('#e63457',[0,7,0,y,-9,y+8],4);path('#e63457',[0,y,9,y+8],3);
 }
 c.restore();
 if(t<4.22)for(const side of [-1,1]){
   place(X+side*X*.55,H+60-rise*57+strike*250);c.scale(side,1);
   frond(0,0,X*.74,-2.8,2);frond(0,0,X*.65,-1.1,1);c.restore();
 }
}
function jungle(seconds){
 const t=Math.min(4.4,seconds*1.3*1.15);
 const walk=t*.95, bob=3*sin(t*8), cut=[.98,2.25,3.52];
 sky('#17614b','#90c65a');
 place(X+sin(t*4)*3,Y+bob,1.04+t*.044);c.translate(-X,-Y);backdrop(images.snake);c.restore();
 for(let i=0;i<64;i++)rect(hash(i)*W+sin(t+i)*10,(hash(i+3)*H+H-t*8)%H,2,2,'#fff496a0');
 for(let i=2;i>=0;i--){
   const a=t-cut[i],k=1+Math.max(-.85,a*.31);
   if(a>.65)continue;
   for(let s of [-1,1]){
     const fall=ramp(a-(i===1?-1:1)*s*.065,0,.49),reach=X*k+45;
     for(let j=0;j<5;j++){
       const y=Y+25+(j-2)*43*k+bob*2+fall*190;
       const degree=(j-2)*.17-.14+sin(walk+j)*.046+.25*(hash(i*19+j*3+s)-.5)+fall*(.8+j*.09);
       place(X+s*(reach-18+fall*100),y);
       c.scale(-s,1);
       frond(0,0,reach*(.75+hash(i*51+j+s)*.28),degree,j+i+(s===1?1:0));c.restore();
     }
   }
 }
 for(let i=0;i<3;i++){
   const a=t-cut[i];
   if(a>=0&&a<.84){
     for(let j=0;j<38;j++){
       const v=hash(i*120+j),s=i===1?-1:1;
       place(X+(v-.5)*X*.65+s*(a*(55+v*160)),Y-70+hash(j+3)*137-150*a+475*a*a,1,j+a*9);
       path(['#bedd54','#429744','#215d39'][j%3],[-8,0,0,-4,8,0,-2,3]);c.restore();
     }
   }
 }
 const index=t<1.67?0:t<2.94?1:2,dir=index===1?-1:1;
 const dt=t-cut[index];
 const lift=ramp(dt,-.56,-.19)-ramp(dt,.25,.68),slash=ramp(dt,-.215,.225);
 const reach=ramp(dt,-.2,.035)-ramp(dt,.14,.52);
 const rest=index===0?1:dir*(2*ramp(dt,-.56,-.19)-1);
 const swing=-rest*.52*(1-lift)+dir*lift*(-1.01+2.35*slash);
 place(X+Math.min(127,X*.55)*(rest*(1-lift)+dir*lift*(-.78+1.92*slash)),
   H-38+bob*1.5+lift*H*(-.36+.48*slash)+ramp(t,3.8,4.29)*H,
   H/360*(1+.17*lift-.33*reach),swing);
 c.scale(dir,1);
 path('#19242e',[-14,24,-11,-164,0,-203,17,-180,19,-150,8,-46,8,20]);
 path('#a3b4ba',[-10,-29,-8,-161,0,-198,12,-178,15,-150,4,-29]);
 path('#f9f7da',[0,-198,16,-179,17,-150,6,-31,0,-31,10,-151,10,-176]);
 rect(-13,-31,25,63,'#4f3027');rect(-17,-35,34,7,'#c69848');
 path('#153e39',[-42,91,-19,12,16,8,35,77]);
 rect(-22,17,44,19,'#947144');rect(-20,-20,35,39,'#763e2e');
 for(let f=0;f<4;f++){rect(-18,-20+f*9,27-f*2,8,'#ce804e');rect(-18,-20+f*9,16,3,'#ffb775')}
 path('#ef9e68',[17,8,21,-15,7,-24,-7,-17,6,-11,4,6]);c.restore();
 snakeBite(seconds);
}
function skater(x,y,size,number,t,goalie=false){
  place(x,y,size/100);
  const dark='#0d1d38', red=goalie?'#143869':'#bb2035', white='#fafaf4';
  const lean=sin(t*5+number)*4;
  oval(0,0,31,4,'#4a81ad66');
  for(let s of [-1,1]){
    const foot=s*(15+(goalie?9:sin(t*6+s)*5));
    path(dark,[s*7,-43,foot,-24,foot,-6],13);
    path(white,[foot,-26,foot,-9],goalie?16:9);
    rect(foot-5,-21,10,4,red);rect(foot-8,-9,17,7,dark);rect(foot-9,-2,19,2,'#7495a7');
  }
  c.translate(lean,0);
  path(dark,[-16,-55,16,-55,18,-33,2,-32,0,-38,-3,-32,-17,-34]);
  path(red,[-18,-78,-8,-83,10,-83,19,-77,15,-47,-15,-47]);
  rect(-15,-53,30,4,white);rect(-14,-48,28,3,dark);
  for(let s of [-1,1]){
    path(red,[s*15,-74,s*24,-62,s*18,-50],12);
    rect(s*23-6,-64,12,5,white);rect(s*18-6,-55,12,12,dark);
  }
  label(String(number),0,-65,15,white);
  rect(-9,-93,18,13,'#ad6244');rect(-7,-89,14,7,'#e9a972');
  rect(-11,-99,22,10,dark);rect(-8,-102,16,5,dark);rect(-10,-93,20,4,'#7093ac');
  rect(-7,-86,14,2,'#442836');
  path(dark,[-19,-49,21,-48,43,-5,58,-5],3);rect(42,-8,18,5,dark);
  c.restore();
}
function rink(t){
 const shoot=ramp(t,3.30,3.85), travel=Math.min(t,3.3)*7+shoot*1.6;
 const playerX=-1.35*cos((t-1)*pi)*ramp(t,0,.66)*(1-ramp(t,2.97,3.45));
 const F=Math.min(320,W*.84), horizon=H*.32, Z=30-travel;
 const project=(x,z)=>[X+F*(x-playerX)/z,horizon+F*1.48/z];
 sky('#0b142f','#327aaa');
 for(let i=0;i<12;i++){
   const x=W*i/11;
   path('#10203d',[x,0,X+(x-X)*.68,69],4);
   rect(x-18,23,36,5,'#addef7');rect(x-14,22,28,4,'white');
 }
 for(let j=0;j<5;j++){
   for(let i=0;i<W;i+=6){
     const v=hash(i*13+j*9);
     oval(i,57+j*8+v*3,3,4,['#983044','#5479a4','#b9cbde','#172c50'][floor(v*4)]);oval(i,53+j*8+v*3,1.7,1.9,'#be9279');
   }
 }
 rect(0,95,W,22,'#f8faff');rect(0,94,W,3,'#ce343f');rect(0,114,W,5,'#ffbf32');
 const ice=c.createLinearGradient(0,118,0,H);ice.addColorStop(0,'#f6fdff');ice.addColorStop(1,'#afd5ee');rect(0,119,W,H,ice);
 for(let i=0;i<160;i++){
   const z=1+((hash(i)*32-travel+64)%32),p=project((hash(i+4)-.5)*18,z);
   path('#7eb3d833',[...p,...project((hash(i+4)-.5)*18+.2,z+.5)],1);
 }
 for(const z of [5,13,21,30]){
   if(z-travel<=0)continue;
   rect(0,project(0,z-travel)[1],W,Math.max(1,18/(z-travel)),z===13?'#df4a5d':'#5689cc');
 }
 for(const s of [-1,1]){
   const ring=[];
   for(let j=0;j<=70;j++){const a=tau*j/70;ring.push(...project(4*s+2.6*cos(a),Math.max(.1,25-travel+2.6*sin(a))))}
   path('#e15666',ring,2);
 }
 const [gx,gy]=project(0,Z),scale=F/Z;
 place(gx,gy,scale);
 rect(-1.18,-1.52,2.36,1.52,'#fff9');
 for(let i=0;i<17;i++)path('#6186a0',[-1.17+i*.145,0,-1.17+i*.145,-1.52],.016);
 for(let i=0;i<10;i++)path('#6186a0',[-1.17,-i*.15,1.17,-i*.15],.016);
 path('#e52f3c',[-1.2,0,-1.2,-1.53,1.2,-1.53,1.2,0],.105);c.restore();
 skater(gx-scale*(.23+.35*shoot),gy+3,scale*1.5,31,t,true);
 for(let j=2;j>=0;j--){
   const z=7+6.87*j-travel;if(z<.55)continue;
   const p=project((j%2?-.37:.37)+.16*sin(t*2+j),z);
   skater(...p,1.78*F/z,11+j*6,t);
 }
 const sx=X+Math.min(X*.42,74)*sin(5*t), sy=H-55+4*sin(t*8);
 const px=sx+(gx+.78*scale-sx)*shoot,py=sy+(gy-1.13*scale-sy)*shoot-28*sin(pi*shoot);
 place(sx+shoot*W*.55,sy+13-shoot*50,1);
 path('#132746',[W*.48,105,48,4,5,0,-23,-2],11);
 path('#47658b',[W*.48,102,49,0],3);
 for(let i=0;i<5;i++)rect(3-i*5,-6,2,9,'#c9d7df');c.restore();
 oval(px,py,11-7*shoot,6-3*shoot,'#09132b');oval(px,py-2,9-7*shoot,3-2*shoot,'#293449');
 if(t>3.85){
   rect(0,91,W,5,'#ff354e');
   place(X,54,ramp(t,3.85,4.04));rect(-68,-23,136,46,'#ba1430');label('GOAL!',0,1,31,'#fff');c.restore();
 }
}
const buffer=document.createElement('canvas'),b=buffer.getContext('2d');
function helicopter(t){
  const u=range(t,2.55,4.35),k=.18+u**4*8;
  place(-80+(X+80)*u*1.08,80+(Y-80)*u+sin(t*9)*4,k,-.08+sin(t*4)*.08);
  const ink='#091928',paint='#ec5d28';
  path(ink,[-28,-14,-135,-25,-147,-47,-155,-47,-148,-10,-40,9]);
  path(paint,[-34,-10,-140,-22,-145,-18,-25,1]);
  rect(-9,-44,7,27,ink);rect(-35,-31,54,16,ink);
  for(let i=0;i<3;i++){
    const a=t*30+i*tau/3;
    path(ink,[-7,-40,-5+139*cos(a),-40+9*sin(a)],3);
    path('#ffd15b',[-5+132*cos(a),-40+8*sin(a),-5+139*cos(a),-40+9*sin(a)],3);
  }
  place(-145,-23,1,t*35);rect(-20,-2,40,4,ink);rect(-2,-20,4,40,ink);c.restore();
  for(let j of [-27,27])path(ink,[j,18,j+6,35],4);
  path(ink,[-56,35,55,35,64,29],4);
  path(ink,[-62,-8,-43,-24,17,-25,41,-17,63,5,59,16,41,24,-35,23,-58,11]);
  path(paint,[-56,-6,-41,-21,15,-22,39,-14,58,6,52,14,-29,15,-52,7]);
  path('#fcd88a',[-44,-20,16,-22,37,-14,15,-18,-44,-16]);
  rect(-45,-9,90,15,'#f5edcb');
  path(ink,[5,-19,30,-16,54,4,8,4]);path('#458495',[10,-16,27,-14,45,0,12,0]);
  path('#9bc8cf',[13,-15,22,-14,34,-3,27,-3]);
  rect(-22,-16,21,21,ink);rect(-19,-13,15,14,'#346375');
  rect(-40,-14,14,17,ink);rect(49,8,8,4,'#ffeda1');rect(-151,-46,5,3,'#ff4e35');
  c.restore();
}
function storm(t){
  const power=ramp(t,.45,3.35),turn=t*.9+t**3*.39;
  sky('#142634','#d39f60');backdrop(images.map);
  if(t>1.5&&t<1.62)rect(0,0,W,H,'#daf7ff4a');
  for(let i=0;i<106;i++){
    const u=i/105,y=H*(.156+u*.606),radius=11+110*(1-u)**2+8*u**15+sin(u*29+turn)*3+sin(u*47-turn)*1.6,
      x=X+sin(u*5+t*.9)*18*u+sin(u*12+t)*3;
    const angle=turn*1.4+u*12;
    oval(x,y,radius*1.12,6,'#1c304451');
    oval(x,y,radius,4,'#182c40');
    for(let j=0;j<11;j++){
      const a=angle+j*tau/11;
      if(cos(a)<0)continue;
      const f=sin(a);
      const light=Math.round(34+f*17+hash(j+i%6)*15+9*sin(u*49+turn*2));
      oval(x+radius*f*.91,y+f*3,radius*.21,3,'rgb('+light+','+(light+21)+','+(light+30)+')');
    }
  }
  for(let i=0;i<220;i++){
    const u=hash(i),a=turn*(.8+hash(i+6))+i*12,r=(25+119*u*u)*(1+hash(i+7)*.8);
    const x=X+cos(a)*r,y=H*(.75-.59*u)+sin(a)*r*.13;
    if(sin(a)<0&&abs(x-X)<r*.58)continue;
    path(i%4?'#1b303ece':'#b3c3b9a6',[x,y,x-sin(a)*r*.14,y+cos(a)*r*.018],1+i%2);
  }
  for(let i=0;i<50;i++){
    const a=i+turn*1.9;
    oval(X+cos(a)*(hash(i)*76),H*.75+sin(a)*7,5+hash(i)*18,3+hash(i+2)*7,'#433d32a0');
  }
  // Bend the distant scene in horizontal bands, keeping the aircraft in front.
  if(power>0){
    b.drawImage(canvas,0,0);
    for(let y=0;y<H;y+=3){
      const offset=power*sin(y*.026+turn)*22;
      c.drawImage(buffer,0,y,W,3,offset-24*power,y,W+48*power,3);
    }
  }
  if(t>=2.55)helicopter(t);
}
function diagram(t){
  const z=ramp(t,2.95,3.86),fit=Math.min(1,(W-26)/490,H/310);
  rect(0,0,W,H,'#f3f8ff');
  place(X,Y,fit*(1+z**4*16));c.translate(-z*161,0);
  for(let i=-36;i<=36;i++)for(let j=-21;j<=21;j++)rect(i*16,j*16,1.6,1.6,'#bed2f3');
  c.lineJoin='round';c.lineCap='round';
  const ink='#154cb7',blue='#365fec';
  for(let i=0;i<57;i++){
    const a=(.35+.65*ramp(t,0,.42))*(1-ramp(t,.8,1.45));
    const h=2+a*(12+41*abs(sin(i*.24+t*7)))*sin(pi*i/56)**2;
    if(t<1.45)path(blue,[(i-28)*7,-h,(i-28)*7,h],4);
  }
  function trace(points,progress,color,width){
    if(progress<=0)return;
    const pts=[points[0],points[1]],n=points.length/2-1;
    for(let j=0;j<n;j++){
      const v=clamp(progress*n-j);
      if(!v)break;
      for(let k=0;k<2;k++)pts.push(points[j*2+k]*(1-v)+points[j*2+2+k]*v);
    }
    path(color,pts,width);
    if(progress<1)oval(pts.at(-2),pts.at(-1),4,5,'#ef9446');
  }
  function node(x,y,name,start,diamond=false,accent=false){
    const v=ramp(t,start,start+.42);
    if(!v)return;
    place(x,y);
    const pts=diamond?[-60,0,0,-52,60,0,0,52,-60,0]:[-53,-28,54,-28,54,28,-53,28,-53,-28];
    if(v>.9)path(accent?blue:'#fff',pts);
    trace(pts,v,accent?blue:ink,3);
    if(v>.94)label(name,0,1,18,accent?'white':ink,'DM');
    c.restore();
  }
  node(-163,0,'Start',.97);
  trace([-109,0,-60,0],ramp(t,1.33,1.55),ink,3);
  node(0,0,'Ready?',1.45,true);
  trace([0,52,0,111,-109,111],ramp(t,1.87,2.16),ink,3);
  node(-163,111,'Revise',2.03);
  trace([-163,83,-163,28],ramp(t,2.33,2.55),ink,3);
  trace([60,0,108,0],ramp(t,2.35,2.61),ink,3);
  node(161,0,'Publish',2.55,false,true);
  if(t>2.95){
    const x=161+65*(1-ramp(t,2.95,3.27)),y=12+72*(1-ramp(t,2.95,3.27));
    path('#14264c',[x,y,x+6,y+24,x+12,y+16,x+23,y+15]);
    if(t>3.27){c.strokeStyle='#fff';c.lineWidth=2;c.beginPath();c.arc(161,12,(t-3.27)*70,0,tau);c.stroke()}
  }
  c.restore();
}
const scenes={snake:[jungle,5.78],rink:[rink,4.57],map:[storm,4.35],flow:[diagram,3.86]};
let running=null;
function resize(){
  const aspect=innerWidth/innerHeight;
  H=Math.round(Math.max(360,Math.min(560,315/aspect)));W=Math.round(H*aspect);X=W/2;Y=H/2;
  buffer.width=W;buffer.height=H;
  const hd=/^(SerpentShaper|NHL Engine)/.test(layer.getAttribute('aria-label'));
  const ratio=hd?Math.min(innerHeight/H*Math.min(devicePixelRatio,2),Math.sqrt(3000000/(W*H))):1;
  canvas.width=Math.round(W*ratio);canvas.height=Math.round(H*ratio);
  c.imageSmoothingEnabled=!!hd;
  c.imageSmoothingQuality='high';
}
function finish(open=true){
  if(!running)return;
  const {id,done}=running;
  running=null;cancelAnimationFrame(id);
  layer.classList.remove('blackout');layer.close();
  if(open)done();
}
layer.querySelector('button').onclick=()=>finish();
layer.oncancel=e=>{e.preventDefault();finish()};
window.addEventListener('resize',()=>{if(running)resize()});
reduced.addEventListener('change',()=>{if(reduced.matches)finish()});
window.playIntro=function(item,done,force=false){
  if(running||(!force&&reduced.matches)||!scenes[item.art]||!c)return done();
  const [draw,duration]=scenes[item.art];
  // Retain the full scene and its final reveal while shortening playback.
  const rate=item.art==='map'?duration/(duration-2.5):item.art==='snake'?duration/(duration-1.5):1;
  layer.setAttribute('aria-label',item.name+' introduction');
  resize();layer.showModal();
  const start=performance.now();
  function frame(now){
    if(!running)return;
    const elapsed=Math.max(0,(now-start)/1000)*rate;
    // Match the WebGL snake timing without accelerating the cuts or blackout.
    const snakeRate=1.15*1.15;
    const t=item.art==='snake'?elapsed+(snakeRate-1)*Math.max(0,Math.min(elapsed-3.02,(5.21-3.02)/snakeRate)):elapsed;
    if(t>=duration)return finish();
    try{
      c.setTransform(canvas.width/W,0,0,canvas.height/H,0,0);c.globalAlpha=1;
      draw(t);
      const end=item.art==='snake'?ramp(t,5.21,5.38):ramp(t,duration-.29,duration);
      layer.classList.toggle('blackout',item.art==='snake'&&t>=5.38);
      if(end){c.globalAlpha=end;rect(0,0,W,H,'#101b31')}
      layer.style.setProperty('--elapsed',String(t/duration));
    }catch(e){console.error(e);finish();return}
    running.id=requestAnimationFrame(frame);
  }
  running={id:requestAnimationFrame(frame),done};
};
})();
