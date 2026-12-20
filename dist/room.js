(()=>{
 const $=id=>document.getElementById(id);
 const room=$('room'),classic=$('classic'),stage=$('stage'),objects=$('objects');
 const portrait=matchMedia('(max-aspect-ratio:4/5)');
 const points=[
  ['rink','NHL Engine',[30.5,54,9,43],[21,51,14,22]],
  ['flow','Diagramora',[52,65,17,10],[48,54,24,8]],
  ['map','Storm Signal',[82,30,19,22],[81,36,23,10]],
  ['snake','SerpentShaper',[83,54,19,23],[81,48,23,11]],
  ['council','Prompt Aid',[11,65,16,12],[14,68,24,10]],
  ['about','About Me',[47,23,19,21],[41,35,24,11],'#about'],
  ['github','GitHub',[53,43.5,11,15],[49,44,15,7],'experience'],
  ['mail','Contact',[66,61,7,7],[65,56,6,5],'#contact']
 ];
 let transition;
 function enter(key,el){
   if(transition||document.querySelector('dialog[open]'))return;
   const item=work.find(x=>x.art===key);
   if(reduced.matches||!window.gsap)return launch(item);
   const box=el.getBoundingClientRect(),frame=stage.getBoundingClientRect();
   const x=box.left+box.width/2-frame.left,y=box.top+box.height/2-frame.top;
   const council=key==='council';
   room.classList.add('entering');
   transition=gsap.timeline({onComplete(){
     launch(item);
     reset();
   }}).set(stage,{transformOrigin:x+'px '+y+'px'})
    .to(stage,{xPercent:-50,yPercent:-50,x:frame.width/2-x,y:frame.height/2-y,scale:council?1.75:3.7,duration:council?.35:.78,ease:'power3.inOut'})
    .to(stage,{opacity:0,duration:.2,ease:'power2.in'},council?.15:.58);
 }
 function reset(){
   if(!transition)return;
   transition.kill();transition=null;
   stage.removeAttribute('style');
   room.classList.remove('entering');
 }
 for(const [id,title,land,mobile,url] of points){
   const el=document.createElement(url&&id!=='github'?'a':'button');
   el.className='point object-'+id+(url?' secondary':'');
   if(id==='github')el.onclick=()=>$('experience').showModal();
   else if(url)el.href=url;
   else el.onclick=()=>enter(id,el);
   el.setAttribute('aria-label',url?title:'Play '+title+' intro');
   for(const [i,dim] of ['x','y','w','h'].entries()){
     el.style.setProperty('--'+dim,land[i]+'%');el.style.setProperty('--m'+dim,mobile[i]+'%');
   }
   el.innerHTML='<span class="pin"></span><span class="tag">'+title+'</span>';
   if(id==='github')el.setAttribute('aria-label','GitHub and experience');
   objects.append(el);
 }
 function toggle(button,on,label){
   button.setAttribute('aria-pressed',String(on));button.title=label;button.setAttribute('aria-label',label);
 }
 $('labels').onclick=()=>{
   const hidden=objects.classList.toggle('no-labels');
   toggle($('labels'),!hidden,hidden?'Show labels':'Hide labels');
 };
 // Soft filtered noise, generated locally only after a user gesture.
 let audio,volume;
 $('rain').onclick=()=>{
   if(!audio){
     audio=new AudioContext();volume=audio.createGain();volume.gain.value=0;volume.connect(audio.destination);
     const buffer=audio.createBuffer(2,audio.sampleRate*8,audio.sampleRate);
     for(let channel=0;channel<2;channel++){
       const wave=buffer.getChannelData(channel);
       let low=0;
       for(let i=0;i<wave.length;i++){
         const white=Math.random()*2-1;
         low=.975*low+.025*white;wave[i]=low*2.6+white*.07;
       }
     }
     const source=audio.createBufferSource();source.buffer=buffer;source.loop=true;source.connect(volume);source.start();
   }
   audio.resume();
   const on=$('rain').getAttribute('aria-pressed')==='false';
   toggle($('rain'),on,on?'Turn rain and intro sounds off':'Turn rain and intro sounds on');sound();
 };
 document.addEventListener('council-audio',e=>{
   if(audio&&$('rain').getAttribute('aria-pressed')==='true')e.detail(audio);
 });
 function sound(){
   if(volume)volume.gain.setTargetAtTime(!room.hidden&&!document.hidden&&$('rain').getAttribute('aria-pressed')==='true'?.15:0,audio.currentTime,.1);
 }
 const canvas=$('weather'),ctx=canvas.getContext('2d');
 // Offset the camera's projection center so the skyline lags behind the desk.
 const view=$('viewpoint');
 let raf=0,last=0,dx=0,dy=0,aimX=0,aimY=0;
 function center(){aimX=aimY=0}
 function camera(ms){
   const k=1-Math.exp(-Math.min(80,ms-last)/115);
   dx+=(aimX-dx)*k;dy+=(aimY-dy)*k;
   if(Math.abs(aimX-dx)<.001)dx=aimX;
   if(Math.abs(aimY-dy)<.001)dy=aimY;
   view.style.setProperty('--px',dx.toFixed(4));
   view.style.setProperty('--py',dy.toFixed(4));
 }
 room.addEventListener('pointermove',e=>{
   if(transition||reduced.matches||e.pointerType==='touch')return;
   aimX=2*e.clientX/innerWidth-1;aimY=2*e.clientY/innerHeight-1;
 });
 room.addEventListener('pointerleave',center);
 room.addEventListener('focusin',e=>{
   if(!e.target.matches('.point:focus-visible'))return;
   const box=e.target.getBoundingClientRect();
   aimX=(box.x+box.width/2)/innerWidth-.5;
   aimY=(box.y+box.height/2)/innerHeight-.5;
 });
 room.addEventListener('focusout',center);
 function size(){
   const d=Math.min(1.5,devicePixelRatio);
   canvas.width=Math.round(stage.clientWidth*d);canvas.height=Math.round(stage.clientHeight*d);
   animate();
 }
 function animate(){
   cancelAnimationFrame(raf);
   if(room.hidden||document.hidden||reduced.matches||$('cinema').open||$('case').open){
     center();dx=dy=0;view.removeAttribute('style');
     ctx.clearRect(0,0,canvas.width,canvas.height);return;
   }
   raf=requestAnimationFrame(draw);
 }
 function draw(ms){
   raf=requestAnimationFrame(draw);
   if(ms-last<32)return;
   if(!transition&&(dx!==aimX||dy!==aimY))camera(ms);
   last=ms;
   const m=portrait.matches,w=m?391:1000,h=m?740:563,t=ms/1000;
   ctx.setTransform(canvas.width/w,0,0,canvas.height/h,0,0);ctx.clearRect(0,0,w,h);
   ctx.save();ctx.beginPath();
   const panes=m?[[22,185],[85,211],[77,350],[15,366]]:[[81,16],[269,60],[269,293],[32,314],[25,178]];
   for(const p of panes)ctx.lineTo(...p);
   ctx.clip();ctx.strokeStyle='rgba(184,220,255,.44)';ctx.lineWidth=.68;ctx.beginPath();
   for(let i=0;i<155;i++){
     const x=(i*73.334)%(m?95:279),y=((i*93.38+t*(102+19*(i%9)))%355)+(m?112:0);
     ctx.moveTo(x,y);ctx.lineTo(x-1,y+4+i%10);
   }
   ctx.stroke();ctx.restore();
   const [x,y]=m?[139,364]:[429,307];
   for(let i=0;i<3;i++){
     ctx.beginPath();
     for(let j=0;j<32;j++){
       const v=j/32;
       ctx.lineTo(x+Math.sin(v*7+t*1.8+i)*v*7,y-v*(m?24:44));
     }
     ctx.strokeStyle='rgba(255,231,194,.15)';ctx.lineWidth=1.6;ctx.stroke();
   }
 }
 function route(){
   reset();
   const classicMode=['#quick','#projects','#about','#contact'].includes(location.hash);
   room.hidden=classicMode;classic.hidden=!classicMode;
   document.body.classList.toggle('in-room',!classicMode);
   sound();size();
   const target=classicMode&&$(location.hash.slice(1));
   window.scrollTo({top:target?target.getBoundingClientRect().top+scrollY:0,behavior:'instant'});
 }
 new ResizeObserver(size).observe(stage);
 const observer=new MutationObserver(animate);
 for(const el of [$('cinema'),$('case')])observer.observe(el,{attributes:true,attributeFilter:['open']});
 addEventListener('hashchange',route);addEventListener('keydown',e=>{if(e.key==='Escape')reset()});
 document.addEventListener('visibilitychange',()=>{sound();animate()});
 reduced.addEventListener('change',animate);route();
})();
