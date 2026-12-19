// The analytics server opts in via the page markup. Static copies stay offline.
(()=>{
 const endpoint=document.querySelector('meta[name=metrics]')?.content;
 if(!endpoint||navigator.globalPrivacyControl||navigator.doNotTrack==='1')return;
 function count(event){
   fetch(endpoint,{method:'POST',body:event,credentials:'omit',referrerPolicy:'no-referrer',keepalive:true}).catch(()=>{});
 }
 function visit(){
   if(document.visibilityState!=='visible')return;
   document.removeEventListener('visibilitychange',visit);
   count('view');
 }
 document.addEventListener('visibilitychange',visit);
 visit();
 document.addEventListener('click',e=>{
   const el=e.target.closest('a,button');
   if(!el||e.defaultPrevented)return;
   const point=el.closest('.point');
   if(point&&!point.classList.contains('secondary')){
     const item=work.find(x=>point.classList.contains('object-'+x.art));
     if(item)count('room.'+item.art);
   }else if(el.matches('.open,.actions button')){
     const item=work[Array.from(grid.children).indexOf(el.closest('article'))];
     if(item)count('quick.'+item.art);
   }else if(el.matches('.quick'))count('quick');
   else if(el.hostname==='github.com'){
     const item=work.find(x=>x.repo&&el.pathname==='/saip-vis/'+x.repo);
     count(item?'source.'+item.art:'github');
   }else if(el.hostname==='www.linkedin.com')count('linkedin');
   else if(el.matches('a[href^="explorer/"]'))count('demo.snake');
 });
})();
