// A short hand-drawn meeting, staged against the bedroom's night skyline.
(()=>{
'use strict';
const modal=document.querySelector('#cinema'),skip=modal.querySelector('button');
const prior=window.playIntro,reduce=matchMedia('(prefers-reduced-motion:reduce)');
const duration=3.0, {sin,cos,PI}=Math, clamp=x=>Math.min(1,Math.max(0,x));
const step=(x,a,b)=>{const k=clamp((x-a)/(b-a));return k*k*(3-2*k)};
const board=new Image();
function load(){
 if(!board.src)board.src='previews/council/board.webp';
 return board.decode();
}
const calls=[[.12,0,365],[.4,1,460],[.66,3,260],[.9,4,390],[1.14,2,510]];
function movie(canvas){
 const c=canvas.getContext('2d',{alpha:false});
 const ink='#452239',cream='#fff1ce',gold='#ffcb56';
 const paths=new Map();
 function path(d,fill,stroke=ink,width=4){
   if(!paths.has(d))paths.set(d,new Path2D(d));
   const p=paths.get(d);
   if(fill){c.fillStyle=fill;c.fill(p)}
   if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke(p)}
 }
 function oval(x,y,w,h,col,edge=false){
   c.beginPath();c.ellipse(x,y,w,h,0,0,2*PI);c.fillStyle=col;c.fill();
   if(edge){c.strokeStyle=ink;c.lineWidth=4;c.stroke()}
 }
 function at(x,y,a,s,fn){c.save();c.translate(x,y);c.rotate(a);c.scale(s,s);fn();c.restore()}
 function shadow(x,y,size){
   at(x,y,0,size,()=>{c.scale(1,.17);const g=c.createRadialGradient(0,0,0,0,0,1);
     g.addColorStop(0,'#1c0613ca');g.addColorStop(1,'#21080200');oval(0,0,1,1,g)});
 }
 function sparkle(x,y,s){
   if(s>0)at(x,y,0,s,()=>path('M0 -18 Q2 -2 13 0 Q2 2 0 18 Q-2 2 -13 0 Q-2 -2 0 -18',cream,null));
 }
 function trophy(t){
   const shine=.5+.5*sin(7*t);
   const glow=c.createRadialGradient(0,-88,0,0,-88,150);
   glow.addColorStop(0,'#ffdc6680');glow.addColorStop(1,'#ffa32900');
   oval(0,-88,150,150,glow);
   path('M-43 -9 L-39 -27 H39 L43 -9 Z','#864439');
   path('M-48 -1 V-10 H48 V-1Z','#47253b');
   path('M-29 -27 Q-28 -38 -9 -39 L-6 -72 H6 L9 -39 Q28 -38 29 -27Z',gold);
   path('M-38 -105 Q-6 -170 59 -119 Q56 -69 -7 -68 Q-29 -70 -38 -86 L-72 -65 Q-62 -98 -75 -126Z',gold);
   path('M-34 -93 Q7 -68 56 -114 Q37 -60 -11 -71 Q-31 -74 -34 -93','#ef9135',null);
   path('M15 -130 Q-10 -115 10 -84 M-42 -100 L-26 -106 M-42 -95 L-24 -92',null,'#ce722d',3);
   oval(34,-111,5,6,ink);oval(35,-113,1.5,1.5,cream);
   path('M-19 -117 Q-10 -129 5 -128',null,cream,5);
   sparkle(55,-130,shine*1.25);sparkle(-60,-70,1-shine*.8);
 }
 function cat(i,t,jump,crouch,talk,landing){
   const fur=['#ffa745','#ee8642','#ffb94f','#f38b41','#ffc167'][i];
   const cloth=['#59866e','#755483','#287c86','#354365','#8b4244'][i];
   const dir=[1,-1,0,1,-1][i],blink=step(Math.abs(t-(.47+i*.415)),.085,.012);
   const nod=talk*(.5+.5*sin(32*t));
   c.scale(1+.1*crouch,1-.18*crouch);
   path('M-57 -7 Q-64 -85 0 -88 Q64 -85 57 -7 Q0 6 -57 -7Z',cloth);
   if(i===3)path('M-24 -60 L0 -12 L24 -60Z',cream);
   if(i===3)path('M0 -56 L9 -32 L0 -15 L-9 -32Z','#d95143');
   if(i===4)path('M-26 -47 L0 -36 L26 -47 V-24 L0 -35 L-26 -24Z',gold);
   at(0,-100-7*nod+2*sin(4*t+i),.038*sin(t*4+i)+dir*.09*talk,1,()=>{
     path('M-65 -22 Q-71 -80 -58 -77 L-25 -53 Q0 -60 25 -53 L58 -77 Q71 -80 65 -22 C103 73 -103 73 -65 -22Z',fur);
     for(const side of [-1,1]){
       c.save();c.scale(side,1);
       path('M41 -46 L57 -62 L58 -32Z','#f47f71',null);
       path('M64 -10 L46 -5 L67 0 M66 9 L47 10 L62 18','#cc622d',null);
       path('M54 13 L82 9 M54 21 L79 26',null,ink,2.7);
       c.restore();
     }
     path('M-21 -51 Q-16 -20 -10 -52 M-6 -53 Q0 -10 6 -53 M10 -52 Q16 -20 21 -51','#ca612a',null);
     c.save();c.translate(dir*9*(1-jump),jump*7);
     oval(0,22,36,22,cream);
     for(const side of [-1,1]){
       const x=side*28;
       oval(x*1.35,13,9,4,'#f57f64');
       if(jump>.2)at(x,-3,0,1,()=>path('M-8 -6 L0 1 L8 -6',null,ink,4));
       else{
         oval(x,-3,5.4,1+9*(1-blink),ink);
         if(blink<.35)oval(x+1,-7,1.6,1.8,cream);
       }
       if(i===0||i===4&&side===1)oval(x,-3,19,19,'#fff6be27',true);
     }
     if(i===0)path('M-9 -5 Q0 -11 9 -5',null,ink,3);
     if(i===3)path('M-39 -24 L-19 -18 M39 -24 L19 -18',null,ink,4);
     if(nod>.09||jump>.12){
       const h=3+nod*9+jump*6;
       oval(0,20,10,h,ink);oval(0,20+h*.55,6,h*.35,'#ff9090');
     }else path('M-13 16 Q-6 25 0 14 Q6 25 13 16',null,ink,3);
     path('M-6 8 Q0 5 6 8 L0 14Z',ink,null);c.restore();
     if(i===1)at(0,-56,.18,1,()=>{
       path('M0 -15 Q-3 -27 7 -27',null,ink,7);
       path('M-47 4 C-64 -27 48 -35 47 2 Q0 14 -47 4Z',cloth);
     });
     if(talk>.25)at(dir*74,-43,0,talk,()=>{
       c.scale(dir||1,1);path('M0 -6 L13 -18 M5 4 L23 2 M4 14 L17 22',null,gold,5);
     });
   });
   for(const side of [-1,1]){
     const reach=jump*(side===dir||!dir?1:.5);
     const front=i>=3 && side===dir;
     const turn=front?1.08+landing*1.79:i===2?.46:.75;
     at(side*36,-11,-side*(reach*turn+(side===dir?nod*.45:0)),1,()=>{
       const length=reach*(front?82:52)+(side===dir?nod*23:0);
       c.beginPath();c.moveTo(0,-10);c.lineTo(0,length);
       c.strokeStyle=ink;c.lineWidth=31;c.stroke();c.strokeStyle=fur;c.lineWidth=24;c.stroke();
       at(0,length,0,1,()=>{oval(0,0,19,14,cream,true);path('M-6 11 V6 M5 11 V6',null,ink,2)});
     });
   }
 }
 // A little ink-and-paper scuffle at the apex of the jump.
 function sheet(x,y,angle,size,flip,hero=false){
   at(x,y,angle,size,()=>{
     c.scale(1,flip);
     c.shadowColor='#2c152b63';c.shadowBlur=14;c.shadowOffsetY=7;
     path('M-100 -131 H67 L100 -98 V131 H-100Z','#fff','#c9bfae',1.5);
     c.shadowBlur=c.shadowOffsetY=0;
     path('M67 -131 V-98 H100Z','#efe5d5','#c9bfae',1);
     if(hero){
       c.fillStyle=ink;c.font='italic bold 23px Georgia';c.textAlign='left';
       c.fillText('Prompt Aid',-76,-88);
       path('M-76 -77 Q0 -82 72 -77',null,'#e6a43f',3);
     }
     for(let j=0;j<6;j++){
       c.fillStyle=j===0?'#81899c':'#ccd2dc';
       c.fillRect(-75,-60+j*17,145-(j*37)%44,4);
     }
     at(49,84,.29,1,()=>{
       oval(0,3,13,10,'#e99455');
       for(let i=0;i<4;i++)oval(i*10-15,-9-(i%3?6:0),4,6,'#e99455');
     });
   });
 }
 function scuffle(t,W,H,v,mobile){
   if(t<=2.17)return;
   const age=t-2.17,pop=step(age,0,.15),cy=(mobile?-112:-51)*v;
   at(0,cy,0,v*pop,()=>{
     c.scale(1,1.12);
     // Outstretched paws and a striped tail behind the rolling dust.
     const radius=mobile?213:293;
     at(radius-8,27,-.28+.26*sin(age*19),1,()=>{
       for(const [color,width] of [[ink,39],['#ffab50',30]])
         path('M0 0 Q177 44 161 -69 Q149 -122 119 -89',null,color,width);
       path('M117 -2 L130 20 M148 -46 L175 -54',null,'#d86a32',9);
     });
     for(const side of [-1,1])at(side*(radius-39),-81,side*(.95+.22*sin(age*24+side)),1,()=>{
       path('M-22 15 V-148 H22 V15Z','#ff9b47');
       oval(0,-150,34,31,cream,true);oval(0,-143,14,11,'#f58c80');
       for(let j=-1;j<=1;j++)oval(j*16,-161+4*j*j,5,7,'#f58c80');
     });
     // Trace a single silhouette so the puffs share one outline.
     for(let pass=0;pass<3;pass++){
       const fill=[ink,'#efd3a6','#fff3d8'][pass];
       oval(0,0,radius,193,fill);
       for(let j=0;j<13;j++){
         const a=j*2*PI/13+age*.95,r=90+13*sin(4*j+age*22)-[0,6,9][pass];
         oval(radius*cos(a),155*sin(a)-(pass===2?19:0),r,r,fill);
       }
     }
     for(let j=0;j<5;j++)at((j-2)*radius*.32,61*sin(j*3+age*12),age*5+j*2,1,()=>{
       path('M-42 4 Q-17 -40 28 -17 Q55 3 26 23',null,'#e8c49a',6);
     });
     for(let j=0;j<8;j++){
       const a=j*PI/4+.21+age*.6;
       at((radius+126)*cos(a),275*sin(a),age*6+j,1.1+.27*sin(j+age*19),()=>{
         path('M0 -29 L8 -9 30 -8 13 6 19 27 0 15 -19 27 -13 6 -30 -8 -8 -9Z',gold,ink,3);
       });
     }
   });
   for(let j=0;j<9;j++){
     const f=clamp((age-.044-(j%3)*.037)/.66);
     if(!f)continue;
     const a=j*2*PI/9+.31;
     sheet(cos(a)*W*.81*f,cy+sin(a)*H*.78*f-210*f*(1-f),j+f*(j%2?5:-4),
       v*(.12+f*.8),cos(j+f*7));
   }
   const q=clamp((age-.22)/.56);
   if(!q)return;
   const land=step(q,.15,1),size=.36*v+q**3*Math.max(W/176,H/224);
   sheet(-W*.13*(1-land),cy*(1-land)-H*.13*sin(PI*q),-.64*(1-land),
     size,.54+.46*land,true);
   c.fillStyle='rgba(255,255,255,'+step(q,.76,1)+')';c.fillRect(-W,-H,2*W,2*H);
 }
 function draw(t){
   const w=canvas.width,h=canvas.height,r=w/h,mobile=r<1.13;
   const W=mobile?800:1600,H=W/r,v=Math.min(1,H/(mobile?1330:840));
   // The fish gets a head start. All five cats meet it at the apex.
   const toss=clamp((Math.min(t,2.18)-1.38)/1.52),lift=4*toss*(1-toss);
   const u=clamp((Math.min(t,2.18)-1.65)/.98),arc=4*u*(1-u),jump=step(u,0,.53);
   const crouch=step(t,1.37,1.61)*step(t,1.73,1.61);
   c.setTransform(w/W,0,0,w/W,w/2,h/2);c.lineCap=c.lineJoin='round';
   c.fillStyle='#100e17';c.fillRect(-W,-H,2*W,2*H);
   const bw=mobile?1510:Math.max(1600,H*1.78),bh=bw*9/16,top=mobile?-612*v:-bh/2;
   c.drawImage(board,-bw/2,top,bw,bh);
   if(mobile){
     const end=top+bh*.73;
     c.drawImage(board,0,board.height*.73,board.width,board.height*.27,-bw/2,end-1,bw,H/2-end+12);
     const g=c.createLinearGradient(0,top-1,0,top+100);g.addColorStop(0,'#100e17');g.addColorStop(1,'#100e1700');
     c.fillStyle=g;c.fillRect(-W,top-1,2*W,102);
   }
   at(0,(mobile?-367:-252)*v,-.03,v,()=>{
     c.globalAlpha=1-step(t,1.45,1.85);c.font='italic bold 81px Georgia';c.textAlign='center';c.fillStyle=cream;c.fillText('Prompt Aid',0,15);
     path('M-193 42 Q-40 27 187 41 Q54 40 -40 49',null,gold,4);
   });
   const seats=mobile?[[-234,45,1.29],[234,45,1.29],[0,-62,1.15],[-251,387,1.67],[251,387,1.67]]:
    [[-335,166,1.44],[335,166,1.44],[0,103,1.24],[-606,355,1.86],[606,355,1.86]];
   const targets=mobile?[[-192,-171],[192,-171],[0,-238],[-189,71],[189,71]]:
     [[-206,-91],[206,-91],[0,-159],[-201,162],[201,162]];
   const actors=seats.map(([sx,sy,s],i)=>{
     const [tx,ty]=targets[i],x=sx+(tx-sx)*jump;
     const y=(sy+(ty-sy)*arc)*v;
     const talk=calls.find(call=>call[1]===i)[0];
     shadow(x,sy*v,s*v*110*(1-.64*arc));
     return ()=>at(x,y,-Math.sign(sx)*.39*arc,s*v,()=>{
       cat(i,t,step(t,1.65,2.02),crouch,step(t,talk-.07,talk)*step(t,talk+.28,talk+.18),jump);
     });
   });
   if(t<2.32)at(0,0,0,1-step(t,2.22,2.32),()=>{for(const i of [2,0,1,3,4])actors[i]()});
   const base=mobile?282:321,height=mobile?301:261;
   shadow(0,base*v,114*v*(1-.62*lift));
   // Rotate about the fish's center of mass, keeping its pedestal clear of the table.
   at(0,(base-height*lift-93)*v,.28*sin(toss*2*PI),1.28*v,()=>{
     c.translate(0,73);trophy(t);
     const flash=step(t,2,2.15)*step(t,2.43,2.15);
     sparkle(-82,-135,flash*1.5);sparkle(80,-49,flash);
   });
   scuffle(t,W,H,v,mobile);
   c.fillStyle='rgba(10,6,15,'+(1-step(t,0,.12))+')';
   c.fillRect(-W,-H,2*W,2*H);
 }
 return {draw};
}
const composition=document.querySelector('[data-story="council"]');
if(composition){
 (window.__hf??={}).buildReady=Promise.all([load(),document.fonts.load('bold 42px DM')]).then(()=>{
   const film=movie(composition.querySelector('canvas'));
   addEventListener('hf-seek',e=>film.draw(.64+e.detail.time));film.draw(.64);
 });
 return;
}
// The bedroom sound switch also enables the council's short synthesized calls.
function soundTrack(audio){
 const bus=audio.createGain();bus.gain.value=.09;bus.connect(audio.destination);
 function note(at,len,hz,peak,end,level,type='sine'){
   const osc=audio.createOscillator(),vol=audio.createGain(),t=audio.currentTime+at;
   osc.type=type;osc.connect(vol);vol.connect(bus);
   osc.frequency.setValueAtTime(hz,t);
   osc.frequency.exponentialRampToValueAtTime(peak,t+len*.32);
   osc.frequency.exponentialRampToValueAtTime(end,t+len);
   vol.gain.setValueAtTime(0,t);vol.gain.linearRampToValueAtTime(level,t+.017);
   vol.gain.exponentialRampToValueAtTime(.001,t+len);
   osc.start(t);osc.stop(t+len+.02);
 }
 for(const [at,,f] of calls){
   note(at,.26,f,f*1.48,f*.74,.62,'triangle');note(at,.23,2*f,2.95*f,f*1.45,.16);
 }
 note(1.38,.49,195,395,615,.4);
 note(2.14,.4,1047,1047,1047,.38);
 note(2.19,.21,158,95,54,.64,'triangle');
 return ()=>bus.disconnect();
}
function warm(){if(!reduce.matches&&!navigator.connection?.saveData)load().catch(()=>{})}
document.addEventListener('pointerover',e=>{if(e.target.closest('.object-council'))warm()});
document.addEventListener('focusin',e=>{if(e.target.closest('.object-council'))warm()});
window.playIntro=(item,done,force=false)=>{
 if(item.art!=='council')return prior(item,done,force);
 if(!window.gsap||(!force&&reduce.matches))return done();
 const canvas=modal.querySelector('canvas'),events=new AbortController(),options={signal:events.signal};
 let clock,mute;
 function finish(paper=false){
   if(events.signal.aborted)return;
   events.abort();mute?.();clearTimeout(timeout);clock?.kill();modal.close();
   if(paper===true&&!reduce.matches)document.querySelector('#case').classList.add('paper-reveal');
   done();
 }
 const timeout=setTimeout(finish,3750);
 function resize(){
   const d=Math.min(devicePixelRatio,2,2560/Math.max(innerWidth,innerHeight));
   canvas.width=Math.round(innerWidth*d);canvas.height=Math.round(innerHeight*d);
 }
 resize();
 modal.style.setProperty('--elapsed','0');
 modal.setAttribute('aria-label','Prompt Aid introduction. Five cats discuss a project and lunge together for a golden fish trophy in midair. A sheet of meeting notes opens into the project.');
 modal.showModal();
 skip.addEventListener('click',finish,options);
 modal.addEventListener('cancel',finish,options);
 reduce.addEventListener('change',finish,options);
 addEventListener('resize',resize,options);
 load().then(()=>{
   if(events.signal.aborted)return;
   const film=movie(canvas);
   const playhead={t:0};
   document.dispatchEvent(new CustomEvent('council-audio',{detail:audio=>{mute=soundTrack(audio)}}));
   clock=gsap.to(playhead,{t:duration,duration,ease:'none',onComplete:()=>finish(true),onUpdate(){
     film.draw(playhead.t);modal.style.setProperty('--elapsed',playhead.t/duration);
   }});
 }).catch(finish);
};
})();
