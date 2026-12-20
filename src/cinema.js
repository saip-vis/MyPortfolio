import {smoothMap,stands,goalMesh,iceFinish} from './arena.js';
import {chops} from './chop.js';
import {foliage} from './jungle.js';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {cobra} from './strike.js';
import * as T from 'three';
const {sin,cos,PI,max,min,abs}=Math, clamp=t=>max(0,min(1,t)), smooth=t=>t*t*(3-2*t);
const step=(t,a,b)=>smooth(clamp((t-a)/(b-a)));
const rand=i=>{const n=sin(534.6*i+31)*7352;return n-Math.floor(n)};
const layer=document.querySelector('#cinema'),flat=layer.querySelector('canvas'),skip=layer.querySelector('button');
const fallback=window.playIntro, motion=matchMedia('(prefers-reduced-motion:reduce)');
const screen=document.createElement('canvas');
screen.style.cssText='position:absolute;inset:0;pointer-events:none';
skip.style.zIndex=2;
layer.insertBefore(screen,skip);
screen.hidden=true;
const hide3d=()=>{screen.style.display='none';flat.style.display='block'};
hide3d();
let renderer,live,unsupported=false;
const shapes={},materials=new Map();
const basic=(color,extra={})=>new T.MeshBasicMaterial({color,...extra});
function mesh(parent,geo,material,x=0,y=0,z=0){
 if(typeof material!=='object'){
   if(!materials.has(material))materials.set(material,new T.MeshStandardMaterial({color:material,flatShading:true,roughness:.7}));
   material=materials.get(material);
 }
 const obj=new T.Mesh(geo,material);parent.add(obj);obj.position.set(x,y,z);return obj;
}
function group(parent,x=0,y=0,z=0){const p=new T.Group();parent.add(p);p.position.set(x,y,z);return p}
function box(parent,color,x,y,z,w,h,d){
 const obj=mesh(parent,shapes.cube??=new T.BoxGeometry(),color,x,y,z);
 obj.scale.set(w,h,d);return obj;
}
function ball(parent,color,x,y,z,w,h,d){
 const obj=mesh(parent,shapes.round??=new T.SphereGeometry(1,12,8),color,x,y,z);
 obj.scale.set(w,h,d);return obj;
}
function rod(parent,color,a,b,r){
 const start=new T.Vector3(...a),end=new T.Vector3(...b),v=end.clone().sub(start);
 const obj=mesh(parent,shapes.tube??=new T.CylinderGeometry(1,1,1,8),color);
 obj.position.lerpVectors(start,end,.5);obj.scale.set(r,v.length(),r);
 obj.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.normalize());return obj;
}
function texture(width,height,paint){
 const sheet=document.createElement('canvas');sheet.width=width;sheet.height=height;
 paint(sheet.getContext('2d'),width,height);
 const tex=new T.CanvasTexture(sheet);tex.colorSpace=T.SRGBColorSpace;tex.magFilter=T.NearestFilter;return tex;
}
function lighting(scene,ambient,ground,sun){
 scene.add(new T.HemisphereLight(ambient,ground,1.75));
 const key=new T.DirectionalLight(sun,2.18);key.position.set(4,7,3);scene.add(key);
 const fill=new T.DirectionalLight(ambient,1.5);fill.position.set(-4,2,-5);scene.add(fill);
}
function backdrop(scene,name){
 const tex=new T.TextureLoader().load(name+'.webp');
 tex.colorSpace=T.SRGBColorSpace;
 scene.background=tex;
 return ()=>{
   if(!tex.image)return;
   const aspect=innerWidth/innerHeight/(tex.image.width/tex.image.height);
   tex.repeat.set(min(1,aspect),min(1,1/aspect));tex.offset.set((1-tex.repeat.x)/2,(1-tex.repeat.y)/2);
 };
}
function burst(parent,count,colors,options={}){
 const geo=new T.BufferGeometry(),points=new Float32Array(count*3);
 const attr=new T.BufferAttribute(points,3);geo.setAttribute('position',attr);
 const shades=Array.from({length:count},(_,i)=>new T.Color(colors[i%colors.length]).toArray()).flat();
 geo.setAttribute('color',new T.Float32BufferAttribute(shades,3));
 const obj=new T.Points(geo,new T.PointsMaterial({size:.037,vertexColors:true,...options}));
 obj.frustumCulled=false;parent.add(obj);
 return update=>{for(let i=0;i<count;i++)attr.setXYZ(i,...update(i));attr.needsUpdate=true};
}
function jungle(s,cam){
 const cover=backdrop(s,'snake');lighting(s,0xe6ffe3,0x31402d,0xffe0a5);
 const cuts=[.98,2.25,3.52],gates=[];
 const {leaves,palette}=foliage();
 for(let n=0;n<3;n++){
   const gate=group(s,0,1.54,-cuts[n]*1.28-1.12),stems=[];
   for(let j=0;j<30;j++){
     const side=j%2?1:-1,base=group(gate,side*(1.4+rand(j)*.55),(rand(j+n*55)-.54)*2.25,rand(j+15)*.33-.045);
     base.scale.x=-side;
     const crossing=j>=26;
     const tilt=crossing?side*.085:(rand(24*j+n)-.5)*1.28;
     if(crossing)base.position.set(side*1.24,.18-(j-26)*.135,.015+.045*(j-26));
     const leaf=mesh(base,leaves,palette[j%5]);
     leaf.scale.set(1.21+rand(j+8)*.74,.82+rand(j+6)*1.1,1);
     leaf.rotation.x=rand(j)*.87-.4;
     if(crossing)leaf.scale.set(1.68+.12*rand(j+n),.82,1);
     base.rotation.z=tilt;
     stems.push({base,leaf,tilt,side,origin:base.position.clone()});
   }
   gates.push({gate,stems});
 }
 const pollen=texture(64,64,c=>{
   const glow=c.createRadialGradient(32,32,0,32,32,32);
   glow.addColorStop(0,'white');glow.addColorStop(.24,'#ffffffa0');glow.addColorStop(1,'#ffffff00');
   c.fillStyle=glow;c.fillRect(0,0,64,64);
 });
 pollen.magFilter=T.LinearFilter;
 const flick=burst(s,80,[0xffed8b,0xdfff72,0xffffec],{
   map:pollen,size:.084,transparent:true,depthWrite:false,blending:T.AdditiveBlending
 });
 const hand=group(cam,.35,-.36,-.72);
 const steel=group(hand),blade=new T.Shape();
 blade.moveTo(-.041,0);blade.lineTo(-.066,.54);blade.lineTo(-.034,.75);blade.lineTo(.063,.61);blade.lineTo(.044,0);
 mesh(steel,new T.ExtrudeGeometry(blade,{depth:.017,bevelThickness:.006,bevelSize:.006,bevelSegments:4}),new T.MeshStandardMaterial({color:0xc4d4dc,metalness:.26,roughness:.35}),0,.07,0);
 rod(steel,basic(0xfffeed),[.044,.08,.021],[.063,.68,.021],.006);
 box(hand,0x4c281d,0,-.07,0,.08,.29,.075);
 box(hand,0xb28039,0,.06,0,.16,.032,.09);
 rod(hand,0x15433a,[.20,-.47,.09],[.025,-.12,0],.112);
 const grip=(_,color,x,y,z,w,h,d)=>mesh(hand,new RoundedBoxGeometry(w,h,d,4,.022),new T.MeshStandardMaterial({color}),x,y,z);
 grip(hand,0x754228,.008,-.055,.015,.156,.18,.132);
 for(let j=0;j<4;j++)grip(hand,0xe59b69,-.028,.012-j*.04,.081,.116-j*.009,.036,.049);
 grip(hand,0xfaba80,.045,-.006,.103,.05,.135,.039).rotation.z=.76;
 const speed=1.3*1.15;
 const strike=cobra(cam,{group,ball,rod,mesh,basic,step});
 const bush=group(cam,0,-1.5,-1.48);
 for(let j=0;j<24;j++){
   const side=j%2?1:-1;
   const twig=mesh(bush,leaves,palette[j%5],side*(.1+rand(j)*1.45),-.12,rand(j+6)*.33);
   twig.rotation.z=1.57-side*(rand(j+7)-.25)*1.66;
   twig.scale.set(.45+rand(6*j)*.48,.85,1);
 }
 const chop=chops(s,cam,hand,steel,gates,cuts,leaves,palette);
 return {duration:5.78,draw(seconds){
   strike(seconds);
   bush.position.y=-1.57+.54*step(seconds,2.52,3.15)-.68*step(seconds,4.66,5.09);
   bush.visible=seconds>2.4&&seconds<5.1;
   const t=min(seconds*speed,4.5);
   cover();chop(t);
   flick(i=>[rand(i)*8-4,rand(i+2)*4+.1*seconds,-rand(i+20)*11]);
 }};
}
function finishMaterial(color){
 if(typeof color==='object')return color;
 const key='smooth'+color;
 if(!materials.has(key))materials.set(key,new T.MeshStandardMaterial({color,roughness:.52}));
 return materials.get(key);
}
function round(parent,color,x,y,z,w,h,d){
 const obj=mesh(parent,shapes.helmet??=new T.SphereGeometry(1,36,24),finishMaterial(color),x,y,z);
 obj.scale.set(w,h,d);return obj;
}
function shaft(parent,color,a,b,r){
 const start=new T.Vector3(...a),end=new T.Vector3(...b),v=end.clone().sub(start);
 const obj=mesh(parent,shapes.shaft??=new T.CylinderGeometry(1,1,1,24),finishMaterial(color));
 obj.position.lerpVectors(start,end,.5);obj.scale.set(r,v.length(),r);
 obj.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.normalize());return obj;
}
function player(scene,number,goalie=false){
 const pad=(parent,color,x,y,z,w,h,d)=>mesh(parent,new RoundedBoxGeometry(w,h,d,3,Math.min(.085,w*.35,h*.36,d*.35)),finishMaterial(color),x,y,z);
 const root=group(scene),torso=group(root,0,.87,0),legs=[];
 const navy=0x132342,white=0xffffff,shirt=goalie?0x1654c8:0xe42335;
 const shade=basic(0x325b88,{transparent:true,opacity:.28});
 const shadow=round(scene,shade,0,.013,0,.53,.007,.28);
 pad(torso,shirt,0,.29,0,.55,.55,.31);
 pad(torso,white,0,.1,0,.56,.073,.32);
 pad(torso,navy,0,-.04,0,.51,.2,.32);
 round(torso,0xb57d5b,0,.664,.045,.135,.146,.128);
 round(torso,navy,0,.775,.03,.18,.145,.185);
 pad(torso,0x497494,0,.7,.16,.309,.08,.07);
 pad(torso,navy,0,.654,.163,.27,.022,.037);
 for(const side of [-1,1]){
   round(torso,shirt,side*.227,.465,0,.128,.115,.16);
   shaft(torso,white,[0,.45,.161],[side*.096,.544,.13],.013);
   shaft(torso,navy,[side*.13,.73,.178],[side*.105,.565,.177],.011);
 }
 for(let i=0;i<3;i++)shaft(torso,0x8fabc4,[-.113,.635-i*.03,.18],[.113,.635-i*.03,.18],.006);
 const numberMap=smoothMap(texture(384,336,ctx=>{ctx.scale(4,4);ctx.fillStyle='white';ctx.font='900 65px sans-serif';ctx.textAlign='center';ctx.fillText(number,48,66)}));
 mesh(torso,new T.PlaneGeometry(.33,.29),basic(white,{map:numberMap,transparent:true}),0,.325,.162);
 for(const side of [-1,1]){
   const leg=group(root,.145*side,.8,0);
   pad(leg,navy,0,-.18,0,.214,.39,.25);
   pad(leg,white,0,-.51,.037,goalie?.30:.165,.35,.195);
   pad(leg,shirt,0,-.47,.037,goalie?.31:.17,.057,.2);
   pad(leg,navy,0,-.7,.077,.184,.14,.333);
   pad(leg,0x7e939d,0,-.788,.055,.047,.054,.362);
   if(goalie){
     pad(leg,white,0,-.49,.15,.304,.507,.085);
     for(let k=0;k<4;k++)pad(leg,k===1?shirt:0xc2d7eb,0,-.33-k*.096,.197,.275,.03,.014);
   }
   legs.push(leg);
   round(torso,shirt,side*.41,.225,.16,.111,.112,.111);
   shaft(torso,shirt,[side*.265,.47,0],[side*.41,.225,.16],.112);
   shaft(torso,white,[side*.41,.225,.16],[side*.28,side===1?-.072:.145,.39],.084);
   pad(torso,navy,side*.28,side===1?-.072:.145,.391,goalie?.29:.2,goalie?.25:.175,.19);
 }
 shaft(root,navy,[-.38,1.015,.43],[.98,.075,.66],.029);
 pad(root,navy,1.116,.069,.66,.36,.113,.048);
 return {root,skate(t){
   shadow.position.set(root.position.x,.013,root.position.z);
   torso.rotation.x=.26;torso.rotation.z=sin(t*5)*.095;
   legs.forEach((leg,j)=>{
     const side=j?1:-1;
     leg.rotation.z=side*(goalie?.44:.23+.21*sin(t*7+j*PI));
     leg.rotation.x=goalie?.05:sin(t*7+j*PI)*.22;
     // Keep the bottom of the steel blade on the ice as each leg leans.
     const angle=leg.rotation.z+root.rotation.z;
     const height=.815*cos(angle)*cos(leg.rotation.x)+.023*abs(sin(angle))+.18*abs(sin(leg.rotation.x));
     leg.position.y=(height-leg.position.x*sin(root.rotation.z))/cos(root.rotation.z);
   });
 }};
}
function hockey(s,cam,tl){
 s.background=new T.Color(0x102341);s.fog=new T.FogExp2(0x7399c6,.018);
 lighting(s,0xf0f9ff,0x92c4ed,0xffffff);
 const ice=smoothMap(texture(2048,4096,(ctx)=>{
   const w=1024,h=2048;ctx.scale(2,2);
   ctx.fillStyle='#d8edfb';ctx.fillRect(0,0,w,h);
   for(let i=0;i<3400;i++){
     ctx.strokeStyle=i%2?'#fff6':'#7a96ac29';ctx.beginPath();ctx.arc(rand(i)*w,rand(i+2)*h,38+rand(i+7)*150,i,i+.38);ctx.stroke();
   }
   iceFinish(ctx,w,h);
   for(const y of [202,705,1024,1343,1846]){ctx.fillStyle=y===705||y===1343?'#397dc7':'#d2405a';ctx.fillRect(0,y,w,9)}
   for(const [x,y] of [[512,1024],[250,422],[774,422],[250,1626],[774,1626]]){
     ctx.strokeStyle=x===512?'#367fc7':'#d2405a';ctx.lineWidth=5;
     ctx.beginPath();ctx.arc(x,y,140,0,PI*2);ctx.stroke();ctx.fillStyle=ctx.strokeStyle;ctx.fillRect(x-8,y-8,16,16);
   }
   ctx.fillStyle='#78c7ea';ctx.beginPath();ctx.arc(512,207,70,0,PI);ctx.fill();ctx.lineWidth=3;ctx.stroke();
 }));
 mesh(s,new T.PlaneGeometry(26,52),basic(0xffffff,{map:ice}),0,0,-10).rotation.x=-PI/2;
 const crowd=stands(texture,rand);
 const glass=basic(0x88c1e6,{transparent:true,opacity:.105,depthWrite:false});
 const bright=basic(0xe9fcff),ad=basic(0xf4faff);
 for(const [x,z,w,angle] of [[0,-36,26,0],[13,-10,52,-PI/2],[-13,-10,52,PI/2]]){
   const stand=group(s,x,0,z);stand.rotation.y=angle;
   box(stand,ad,0,.58,0,w,1.16,.2);box(stand,0xfab600,0,.10,.12,w,.2,.04);
   box(stand,0xc72738,0,1.16,0,w,.08,.23);
   mesh(stand,new T.PlaneGeometry(w,6.5),basic(0xffffff,{map:crowd}),0,4.3,-.2);
   mesh(stand,new T.PlaneGeometry(w,2.3),glass,0,2.32,.075);
   box(stand,0x96bad5,0,3.47,.1,w,.036,.046);
   for(let j=-4;j<=4;j++){
     box(stand,bright,w*j/10,8.05,0,w/12,.19,.22);
     box(stand,0x456c9c,w*j/10,2.32,.1,.046,2.3,.05);
   }
 }
 for(let j=0;j<10;j++){
   box(s,0x263b60,0,10,-j*4,28,.36,.45);
   for(const x of [-8,0,8]){
     box(s,bright,x,9.71,-j*4,3,.13,.8);

   }
 }
 const net=group(s,0,0,-31),red=basic(0xeb2c37);
 for(const x of [-1.28,1.28])shaft(net,red,[x,0,0],[x,1.58,0],.048);
 shaft(net,red,[-1.3,1.58,0],[1.3,1.58,0],.052);
 const strings=new T.PlaneGeometry(2.56,1.58,48,30);
 const cord=goalMesh(texture);
 mesh(net,strings,cord,0,.79,-.55);
 for(const side of [-1,1]){
   mesh(net,new T.PlaneGeometry(.55,1.58),cord,side*1.28,.79,-.275).rotation.y=PI/2;
   shaft(net,red,[side*1.28,.035,0],[side*1.28,.035,-.55],.035);
 }
 mesh(net,new T.PlaneGeometry(2.56,.55),cord,0,1.58,-.275).rotation.x=PI/2;
 shaft(net,red,[-1.28,.035,-.55],[1.28,.035,-.55],.035);
 const pos=strings.attributes.position;
 const skaters=[11,17,23].map((n,i)=>{const p=player(s,n);p.root.position.z=-7-i*7;return p});
 const goalie=player(s,31,true);
 const puck=mesh(s,new T.CylinderGeometry(.118,.118,.065,64),finishMaterial(0x0a1324));
 const reflection=ball(s,basic(0x304c6c,{transparent:true,opacity:.22}),0,.013,0,.15,.006,.145);
 const stick=group(s);shaft(stick,0x122942,[.24,.075,0],[1.11,.84,1.7],.037);
 mesh(stick,new RoundedBoxGeometry(.39,.119,.044,4,.021),finishMaterial(0x19213c),.09,.073,0);
 for(let i=0;i<5;i++)box(stick,0xf5eeda,i*.043-.069,.073,0,.021,.121,.048);
 const action={shot:0,dive:0};
 tl.to(action,{shot:.78,duration:.32,ease:'power1.out'},3.65).to(action,{shot:1,duration:.57,ease:'sine.inOut'},3.97)
   .to(action,{dive:1,duration:.62},3.8);
 const goal=smoothMap(texture(1024,256,(ctx,w,h)=>{ctx.scale(2,2);ctx.fillStyle='#db192b';ctx.fillRect(0,0,w,h);ctx.font='900 107px sans-serif';ctx.fillStyle='white';ctx.textAlign='center';ctx.fillText('GOAL!',256,104)}));
 const sign=mesh(s,new T.PlaneGeometry(3.8,.95),basic(0xffffff,{map:goal}),0,2.36,-31);
 return {duration:5.35,draw(t){
   const x=1.26*cos(PI*t)*step(t,0,.61)*(1-step(t,3,3.65)),z=-7*min(t,3.65)-step(t,3.65,5.28)*min(2.4,max(.24,5.45-2.4/cam.aspect));
   const q=action.shot;
   cam.position.set(x,1.48+.028*sin(t*10),z);
   cam.lookAt(x*.72,.5+q*.65,z-4.2);
   cam.rotateZ(.033*sin(t*PI)* (1-q));
   skaters.forEach(({root,skate},i)=>{
     root.position.x=(i===1?-.42:.42)+sin(t*3+i)*.20;
     root.rotation.y=.23*sin(t*3+i);skate(t+i);
   });
   goalie.root.position.set(-.25-action.dive*.55,0,-30.42);goalie.root.rotation.z=action.dive*.18;goalie.skate(t);
   const px=x+.48*sin(t*5)*min(1,cam.aspect),pz=z-2.22;
   stick.position.set(px+.114+q*.8,.002+.34*q,pz+.135+q*.2);
   puck.position.set(px*(1-q)+.88*q,.04+q*1.13+sin(q*PI)*.2,pz+(-31.54-pz)*q);
   reflection.position.set(puck.position.x,.013,puck.position.z);
   reflection.material.opacity=.22*(1-q);
   const impact=max(0,t-4.54);
   for(let i=0;i<pos.count;i++){
     const d=Math.hypot(pos.getX(i)-.88,pos.getY(i)-.38);
     pos.setZ(i,-.52*Math.exp(-d*3-impact*4)*sin(impact*20));
   }
   pos.needsUpdate=true;sign.visible=impact>0;sign.scale.setScalar(step(impact,0,.15)*min(1,cam.aspect));
 }};
}
function storm(s,cam,tl){
 const cover=backdrop(s,'map');lighting(s,0xa4c5e5,0x455577,0xffe1b8);
 const funnel=new T.ShaderMaterial({
  uniforms:{time:{value:0}},transparent:true,depthWrite:false,side:T.DoubleSide,
  vertexShader:`
   varying vec2 coord;
   uniform float time;
   void main(){
    coord=uv;vec3 p=position;float h=uv.y;
    p.x+=.43*sin(5.*h+time)*(.95-h)+.13*sin(14.*h+time*3.);
    gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
   }`,
  fragmentShader:`
   varying vec2 coord;
   uniform float time;
   float hash(vec2 uv){return fract(sin(dot(uv,vec2(31.3,127.1)))*43211.9);}
   float noise(vec2 uv){
    vec2 f=fract(uv),a=f*f*(3.-2.*f),i=floor(uv);
    return mix(mix(hash(i),hash(i+vec2(1,0)),a.x),mix(hash(i+vec2(0,1)),hash(i+1.),a.x),a.y);
   }
   void main(){
    float h=coord.y;
    float x=coord.x*2.-1.;
    float t=time*.54+pow(time,3.)*.16;
    float r=.075+pow(h,3.)*.91+.024*sin(h*14.+t)+.095*pow(1.-h,16.);
    float a=x/r;
    vec2 q=vec2(asin(clamp(a,-1.,1.))*1.6-t, h*21.-time*2.+a*.74);
    float m=noise(q)*.48+noise(q*2.4)*.29+noise(q*5.)*.15+noise(q*10.)*.08;
    float fog=1.-smoothstep(.68,1.17,abs(a)+.49*(m-.5));
    vec3 color=mix(vec3(.008,.017,.042),vec3(.32,.47,.54),clamp(m*1.14+.25*a-.27,0.,1.));
    gl_FragColor=vec4(color,fog*smoothstep(.0,.054,h)*(1.-smoothstep(.80,1.,h)));
   }`
 });
 const vortex=mesh(s,new T.PlaneGeometry(10,7.4,1,96),funnel,0,.96,-8);
 const debris=burst(s,480,[0x40352e,0x1a2b33,0x687579,0x99845f]);
 const rain=burst(s,300,[0x8db2c3,0xb8e3eb]);
 const heli=group(s),ink=0x111e2c,orange=0xed5422;
 const glass=new T.MeshStandardMaterial({color:0x275672,metalness:.35,roughness:.18,flatShading:true});
 ball(heli,orange,0,0,0,1.48,.72,.69);ball(heli,glass,.68,.135,0,.86,.55,.64);
 box(heli,ink,-.45,.66,0,1.38,.22,.72);
 const rotor=group(heli,0,1.04,0),tail=group(heli,-4.02,.45,.15);
 for(let i=0;i<2;i++){
   box(rotor,ink,0,0,0,7.65,.048,.19).rotation.y=i*PI/2;
   box(tail,ink,0,0,0,1.04,.084,.045).rotation.z=i*PI/2;
 }
 rod(heli,ink,[0,.6,0],[0,1.04,0],.07);
 rod(heli,orange,[-.84,.12,0],[-4.06,.44,0],.139);
 box(heli,orange,-4,.62,0,.25,1,.075).rotation.z=.34;
 box(heli,0xffeed3,-3.59,.43,0,.16,.32,.28);
 for(const side of [-1,1]){
   const z=side*.65;
   box(heli,ink,-.26,.074,z,.78,.64,.065);
   box(heli,glass,-.26,.145,z*1.05,.68,.392,.05);
   box(heli,0xffe9c3,-.26,-.162,z*1.05,.69,.087,.05);
   rod(heli,ink,[-1.18,-.94,z],[1,-.94,z],.046);
   rod(heli,ink,[1,-.94,z],[1.2,-.85,z],.046);
   for(let j of [-1,1])rod(heli,ink,[.56*j,-.37,z*.48],[.65*j,-.94,z],.045);
 }
 const beacon=ball(heli,basic(0xff3322),-4.15,1.12,0,.07,.06,.07);
 ball(heli,basic(0xfff8c2),1.28,-.296,0,.124,.096,.12);
 const flight={x:-9,z:-14};
 tl.to(flight,{x:.48,z:-.65,duration:2.04,ease:'power2.in'},2.71);
 return {duration:4.82,draw(t,fx){
   cover();funnel.uniforms.time.value=t;fx.warp.value=step(t,.65,3.78)*.31;
   const k=min(1,cam.aspect*1.3);vortex.scale.x=k;
   debris(i=>{
     const y=rand(i+2),a=i+t*1.8+t**3*.46,r=k*(.45+rand(i*2)*1.54+y*y*2);
     return [cos(a)*r,-2.38+y*5.2+sin(a)*.18,-7.97+sin(a)*r];
   });
   rain(i=>[(rand(i)*2-1)*9-t*.36,6-((rand(i+7)*12+t*8)%12),-5-rand(i+6)*9]);
   rotor.rotation.y=t*29;tail.rotation.z=t*41;
   const approach=step(t,2.68,4.35);
   const entry=flight.x*min(1,cam.aspect*.73)*(.97-.52*approach);
   heli.position.set(entry,.21+.16*sin(t*4),flight.z);
   heli.rotation.set(.13,-.34-.4*step(t,3.8,4.6),-.13);
   heli.visible=t>2.68;
   heli.scale.setScalar(step(t,2.68,3.24));
   beacon.visible=sin(t*14)>0;
 }};
}
function notebook(s,cam,tl){
 s.background=new T.Color(0xc4dcf9);lighting(s,0xf2faff,0x9bacd3,0xffeddc);
 box(s,0x4864ae,0,0,-.38,23,16,.1);
 const book=group(s);
 box(book,0x172967,0,0,-.16,5.46,3.68,.17);
 for(const k of [-1,1]){
   box(book,0xe3daca,1.31*k,0,-.021,2.61,3.49,.18);
   box(book,0xfffefa,1.31*k,0,.075,2.6,3.45,.014);
 }
 function paper(ctx,w,h){
   ctx.fillStyle='#fffdf5';ctx.fillRect(0,0,w,h);
   ctx.fillStyle='#bcd2e0';
   for(let i=20;i<w;i+=24)for(let j=20;j<h;j+=24)ctx.fillRect(i,j,2,2);
 }
 const left=texture(512,680,paper),right=texture(512,680,paper),page=texture(512,680,paper);
 const surface=tex=>basic(0xffffff,{map:tex,side:T.DoubleSide});
 mesh(book,new T.PlaneGeometry(2.58,3.44),surface(left),-1.31,0,.09);
 mesh(book,new T.PlaneGeometry(2.58,3.44),surface(right),1.31,0,.09);
 const sheet=new T.PlaneGeometry(2.58,3.44,40,2);
 const front=surface(page);
 front.side=T.FrontSide;
 mesh(book,sheet,front,0,0,.105);
 mesh(book,sheet,basic(0xfffcf0,{side:T.BackSide}),0,0,.105);
 const pen=group(book);
 rod(pen,0x1b2a45,[0,0,0],[.062,.071,.038],.018);
 rod(pen,0xffbe65,[.063,.07,.038],[.133,.15,.08],.05);
 rod(pen,0xff8422,[.133,.15,.08],[.88,1,.53],.066);
 rod(pen,0x8b9cac,[.88,1,.53],[.94,1.07,.57],.071);
 rod(pen,0xeb6968,[.94,1.07,.57],[1.01,1.15,.61],.067);
 const points=sheet.attributes.position;
 for(let i=0;i<13;i++)mesh(book,new T.TorusGeometry(.097,.017,6,14),0x324667,0,1.5-i*.25,.11).rotation.x=PI/2;
 const pose={flip:0,zoom:0,draw:0};
 tl.to(pose,{draw:1,duration:2.2,ease:'none'},0)
   .to(pose,{flip:1,duration:1.32,ease:'power2.inOut'},2.22)
   .to(pose,{zoom:1,duration:1.51,ease:'power2.inOut'},3.41);
 function node(ctx,x,y,label,filled=false){
   ctx.lineWidth=6;ctx.fillStyle=filled?'#305fe3':'#e2ecff';ctx.strokeStyle='#2460c8';
   ctx.beginPath();ctx.roundRect(x-117,y-47,234,94,22);ctx.fill();ctx.stroke();
   ctx.fillStyle=filled?'white':'#154190';ctx.font='bold 37px DM, sans-serif';ctx.textAlign='center';ctx.fillText(label,x,y+12);
 }
 const cover=right.image.getContext('2d');
 node(cover,256,340,'Publish',true);right.needsUpdate=true;
 return {duration:5.02,draw(t){
   const l=left.image.getContext('2d'),r=page.image.getContext('2d');
   paper(l,512,680);paper(r,512,680);
   l.fillStyle='#2e52da';l.font='bold 40px DM, sans-serif';l.fillText('Diagramora',65,165);
   for(let j=0;j<41;j++){
     const h=8+Math.pow(sin(PI*j/41),2)*102*abs(cos(j*.41+min(t,2.24)*6));
     l.fillRect(54+j*10,341-h,6,h*2);
   }
   left.needsUpdate=true;
   r.save();r.beginPath();r.rect(0,0,512,pose.draw*735);r.clip();
   r.fillStyle='#25539c';r.fillRect(252,120,7,446);
   node(r,256,115,'Speak');node(r,256,340,'Review');node(r,256,565,'Publish',true);r.restore();
   pen.visible=t<2.22;
   pen.position.set(1.31+.13*sin(pose.draw*19),1.7-3.45*pose.draw,.13);
   page.needsUpdate=true;
   // Integrate tangents along the sheet to keep its length fixed as the page curls.
   let x=.016,z=0;
   for(let i=0;i<=40;i++){
     const a=PI*pose.flip+.78*sin(PI*pose.flip)*cos(i/40*PI);
     if(i){x+=2.58/40*cos(a);z+=2.58/40*sin(a)}
     for(let j=0;j<3;j++){points.setX(i+j*41,x);points.setZ(i+j*41,z)}
   }
   points.needsUpdate=true;
   const zoom=pose.zoom,start=max(4.68,5.24/cam.aspect);
   book.rotation.set(-.20*(1-zoom),.07*(1-zoom),-.08*(1-zoom));
   cam.position.set(1.31*zoom,.08*(1-zoom),start*(1-zoom)+.17*zoom);
 }};
}
function pipeline(){
 const target=new T.WebGLRenderTarget(1,1,{minFilter:T.LinearFilter,magFilter:T.LinearFilter});
 const scene=new T.Scene(),camera=new T.OrthographicCamera(-1,1,1,-1,0,2);
 const uniforms={frame:{value:target.texture},warp:{value:0},time:{value:0},fade:{value:0},pixel:{value:new T.Vector2()}};
 const mat=new T.ShaderMaterial({uniforms,depthTest:false,depthWrite:false,
 vertexShader:`varying vec2 uvScreen;
 void main(){uvScreen=uv;gl_Position=vec4(position.xy,0.,1.);}`,
 fragmentShader:`
 varying vec2 uvScreen;
 uniform sampler2D frame;
 uniform float warp,time,fade;
 uniform vec2 pixel;
 void main(){
  vec2 p=uvScreen-.5;
  float angle=warp*(.8-length(p))*(sin(time*time*1.72+length(p)*6.)+1.);
  vec2 uv=mat2(cos(angle),-sin(angle),sin(angle),cos(angle))*p*(1.-warp*.45)+.5;
  vec3 color=texture2D(frame,uv).rgb;
  vec3 glow=vec3(0.);
  for(int i=0;i<8;i++){
   float a=float(i)*.7854;
   vec3 v=texture2D(frame,uv+vec2(cos(a),sin(a))*pixel*3.).rgb;
   glow+=max(vec3(0.),v-.75)*.058;
  }
  color=(color+glow)*(1.02-.43*dot(p,p));
  gl_FragColor=vec4(mix(color,vec3(.006,.012,.034),fade),1.);
  #include <colorspace_fragment>
 }`});
 mesh(scene,new T.PlaneGeometry(2,2),mat);
 return {target,uniforms,scene,camera};
}
let post;
function resize(){
 if(!live)return;
 const aspect=innerWidth/innerHeight,hd=['snake','rink'].includes(live.item.art);
 const scale=min(devicePixelRatio,2,Math.sqrt(3000000/(innerWidth*innerHeight)));
 const h=Math.round(hd?innerHeight*scale:min(680,max(405,385/aspect))),w=Math.round(h*aspect);
 const samples=hd?min(4,renderer.capabilities.maxSamples):0;
 if(post.target.samples!==samples){post.target.dispose();post.target.samples=samples}
 renderer.setSize(w,h,false);post.target.setSize(w,h);post.uniforms.pixel.value.set(1/w,1/h);
 live.cam.aspect=aspect;live.cam.updateProjectionMatrix();
}
function finish(failed=false){
 if(!live)return;
 const {done,item,tl,scene,raf}=live;
 live=null;cancelAnimationFrame(raf);tl.kill();
 const used=new Set();
 scene.traverse(obj=>{
   if(obj.geometry)used.add(obj.geometry);
   if(obj.material){used.add(obj.material);for(const map of [obj.material.map,obj.material.bumpMap])if(map)used.add(map)}
 });
 if(scene.background?.isTexture)used.add(scene.background);
 used.forEach(resource=>resource.dispose());
 materials.clear();for(const key in shapes)delete shapes[key];
 renderer?.setRenderTarget(null);
 layer.classList.remove('blackout');hide3d();layer.close();
 if(failed){unsupported=true;fallback(item,done,true)}else done();
}
skip.addEventListener('click',()=>finish());
layer.addEventListener('cancel',e=>{if(live){e.preventDefault();finish()}});
motion.addEventListener('change',()=>{if(motion.matches)finish()});
addEventListener('resize',resize);
screen.addEventListener('webglcontextlost',()=>{unsupported=true;finish()});
const stories={flow:notebook,snake:jungle,rink:hockey,map:storm};
window.playIntro=(item,done,force=false)=>{
 if(unsupported||!window.gsap||!stories[item.art])return fallback(item,done,force);
 if(!force&&motion.matches)return done();
 if(live)return;
 const scene=new T.Scene(),cam=new T.PerspectiveCamera(63,1,.025,86);
 const tl=window.gsap.timeline({paused:true});
 scene.add(cam);live={scene,cam,tl,done,item};
 try{
   if(!renderer){
     const context=screen.getContext('webgl2',{antialias:false,alpha:false});
     if(!context)return finish(true);
     renderer=new T.WebGLRenderer({canvas:screen,context,antialias:false});
     renderer.debug.onShaderError=()=>{throw new Error('Could not compile intro shader')};
     post=pipeline();
   }
   const {duration,draw}=stories[item.art](scene,cam,tl);
   // Retain the full scene and its final reveal while shortening playback.
   const rate=item.art==='map'?duration/(duration-2.5):item.art==='snake'?duration/(duration-1.5):1;
   resize();post.uniforms.warp.value=0;
   screen.hidden=false;screen.style.display='block';flat.style.display='none';
   layer.setAttribute('aria-label',item.name+' introduction');layer.showModal();
   let last=null,elapsed=0;
   function frame(now){
     if(!live)return;
     try{
       if(last!==null)elapsed+=min(.12,(now-last)*.001)*rate;
       // After the third cut, accelerate the snake until the bite fades.
       const snakeRate=1.15*1.15;
       const t=item.art==='snake'?elapsed+(snakeRate-1)*Math.max(0,Math.min(elapsed-3.02,(5.21-3.02)/snakeRate)):elapsed;
       last=now;
       if(t>=duration)return finish();
       tl.time(t,false);draw(t,post.uniforms);
       post.uniforms.time.value=t;post.uniforms.fade.value=item.art==='snake'?step(t,5.21,5.38):step(t,duration-.24,duration);
       layer.classList.toggle('blackout',item.art==='snake'&&t>=5.38);
       renderer.setRenderTarget(post.target);renderer.render(scene,cam);
       renderer.setRenderTarget(null);renderer.render(post.scene,post.camera);
       layer.style.setProperty('--elapsed',String(t/duration));
       live.raf=requestAnimationFrame(frame);
     }catch(error){console.warn(error);finish(true)}
   }
   live.raf=requestAnimationFrame(frame);
 }catch(error){console.warn(error);finish(true)}
};

// HyperFrames composition entry. Reuse the real project scenes for the card films.
const composition=document.querySelector('[data-composition-id][data-story]');
if(composition){
 const key=composition.dataset.story;
 const [start,end]={flow:[.55,2.84],rink:[2.94,4.74],snake:[2.86,4.49],map:[.52,3.62]}[key];
 const duration=Number(composition.dataset.duration);
 const clock={time:start},timeline=gsap.timeline({paused:true});
 timeline.to(clock,{time:end,duration,ease:'none'});
 (window.__timelines??={})[composition.dataset.compositionId]=timeline;
 (window.__hf??={}).buildReady=(async()=>{
   await document.fonts.load('bold 40px DM');
   const scene=new T.Scene(),cam=new T.PerspectiveCamera(63,2,.025,86);
   const actions=gsap.timeline({paused:true});
   scene.add(cam);
   const canvas=composition.querySelector('canvas');
   const engine=new T.WebGLRenderer({canvas,preserveDrawingBuffer:true});
   const width=canvas.width,height=canvas.height;
   engine.setSize(width,height,false);
   const fx=pipeline();fx.target.samples=Math.min(engine.capabilities.maxSamples,4);
   fx.target.setSize(width,height);fx.uniforms.pixel.value.set(1/width,1/height);
   const loaded=new Promise(resolve=>{T.DefaultLoadingManager.onLoad=resolve});
   const story=stories[key](scene,cam,actions);
   if(scene.background?.isTexture&&!scene.background.image)await loaded;
   function seek(time){
     timeline.time(time);
     actions.time(clock.time,false);
     story.draw(clock.time,fx.uniforms);fx.uniforms.time.value=clock.time;
     engine.setRenderTarget(fx.target);engine.render(scene,cam);
     engine.setRenderTarget(null);engine.render(fx.scene,fx.camera);
   }
   window.addEventListener('hf-seek',e=>seek(e.detail.time));
   seek(0);
 })();
}
