const work = [
  {name:'Prompt Aid',art:'council',tags:['Software'],repo:'Prompt-Aid',stack:'SwiftUI · Python · Ranked-choice voting',
   summary:'Watch AI agents debate different ways to approach a prompt, then follow the votes to see which idea wins.',
   question:'What if your first idea isn’t your best one?',
   story:'I wanted to see what gets lost when an AI settles on a single interpretation of a request. Ask for a pizza shop website and you could get a neighborhood classic or a neon slice bar. I built Agent Council to let different agents propose directions, critique each other’s ideas and rank their choices.',
   decision:'The pizza demo starts with a 2–2–1 split. When the third proposal drops out, its voter’s next choice takes the lead, 3–2. I made those transfers visible so you can trace the decision. The demo uses saved ballots and leaves agent scores alone.'},
  {name:'Diagramora', art:'flow', tags:['Software'], repo:'Diagramora',
   stack:'Python · Flask · MediaPipe · JavaScript',
   summary:'Speak and gesture to draw a flowchart, then rearrange the steps and export your diagram.',
   question:'How do you sketch a workflow while you’re still explaining it?',
   story:'I built Diagramora so a speaker can describe a process, gesture to introduce a branch, and see a diagram take shape. MediaPipe runs in the browser and timestamps gestures so they line up with the transcript.',
   decision:'A late model response could undo a change someone had just made. I separated the editable graph from the rendered diagram and made manual edits take priority when recording ends.'},
  {name:'NHL Engine',art:'rink',tags:['Machine learning'],stack:'Python · FastAPI · Random forest · WebGL',
   summary:'Move the puck around a 3D rink to see how the expected goals (xG) model estimates scoring chances from different locations.',
   question:'What does a save count leave out?',
   story:'I lead development on our club’s NHL project. We built a simulator that lets you move a puck around a 3D rink and see how a shot’s estimated scoring probability changes with location and game context.',
   decision:'We test the model on games it hasn’t seen. The shot map lets you compare its estimate with actual outcomes from similar shots in that held-out data. The simulator also has a 2D view for comparing distances.',note:'Team project · Private repository'},
  {name:'SerpentShaper',art:'snake',tags:['Machine learning'],repo:'SerpentShaper',stack:'Python · JavaScript · SVG',
   summary:'Explore published snake data alongside illustrations you can edit and export.',
   question:'How do you make a scientific dataset approachable without overstating what it shows?',
   story:'I used Python to organize published data, then built a browser tool where readers can explore species references alongside generated illustrations. The viewer supports zoom, panning, and PNG and SVG exports.',
   decision:'The underlying examples pair data at the species level. They don’t match individual animals to photographs. I separated the reference artwork from the generated concept and labeled exports so an illustration won’t be mistaken for a biological prediction.'},
  {name:'Storm Signal',art:'map',tags:['Software','Machine learning'],repo:'storm-signal',stack:'Node.js · MapLibre · Python · XGBoost',
   summary:'Explore how simulated floods could affect individual buildings in Richardson, Texas.',
   question:'How can someone tell which parts of a flood map are observed and which are simulated?',
   story:'I worked on connecting local geography, building records, and hypothetical flooding in one interface. The map gives people a way to investigate an area and check the evidence behind what they see.',
   decision:'The app keeps source geography separate from modeled damage estimates. The backend serves cached map data and limits the investigation assistant to a defined set of tools. The scenarios are for exploration, not live flood warnings.'}
];
const art = {
  council:'<img src="previews/council/still.webp" alt="Five tabbies at a conference table with a golden fish trophy">',
  flow: `<svg viewBox="0 0 560 280"><g fill="none" stroke="#638be0" stroke-width="3"><path d="M5 142H200M325 142H391V69H560M391 142V211H560"/><circle cx="391" cy="142" r="5" fill="#fff"/></g>
  <g font-size="15" font-weight="650" text-anchor="middle" fill="#19336a" style="filter:drop-shadow(0 6px 6px #3861bb25)">
  <rect x="38" y="118" width="110" height="48" rx="24" fill="white" stroke="#79a1ff" stroke-width="2"/><text x="93" y="148">Start</text>
  <path d="M265 68Q270 63 275 68L348 136Q354 142 348 148L275 216Q270 221 265 216L192 148Q186 142 192 136Z" fill="#365cea"/><text x="270" y="148" fill="white">Ready?</text>
  <rect x="427" y="46" width="104" height="46" rx="9" fill="white" stroke="#79a1ff" stroke-width="2"/><text x="479" y="74">Publish</text>
  <rect x="427" y="188" width="104" height="46" rx="9" fill="white" stroke="#79a1ff" stroke-width="2"/><text x="479" y="216">Revise</text></g>
  <g fill="#335289" font-size="14"><text x="357" y="90">Yes</text><text x="361" y="201">No</text></g>
  <path d="M312 170l9 34 7-11 13-2Z" stroke="white" stroke-width="2" fill="#172950"/></svg>`,
  rink: `<svg viewBox="0 0 560 280"><g transform="translate(280 144) rotate(-13) skewX(12) scale(.91 .72) translate(-260 -130)">
  <rect y="15" width="520" height="260" rx="89" fill="#6698cc"/><rect width="520" height="260" rx="89" fill="#e4f6ff" stroke="#b4dffa" stroke-width="7"/>
  <g fill="none" stroke="#ea6476" stroke-width="2"><path d="M260 0v260M45 14v232M475 14v232"/><circle cx="112" cy="69" r="35"/><circle cx="112" cy="191" r="35"/><circle cx="408" cy="69" r="35"/><circle cx="408" cy="191" r="35"/></g>
  <path d="M185 0v260M335 0v260" stroke="#538dd6" stroke-width="5"/><circle cx="260" cy="130" r="38" stroke="#538dd6" stroke-width="3" fill="none"/>
  <path d="M475 102a28 28 0 0 0 0 56Z" fill="#8dd6fa"/><path d="M382 185L475 117V143Z" fill="#ff815c80"/><path d="M382 185L475 130" stroke="#ea442f" stroke-width="3" stroke-dasharray="7 5"/>
  <circle cx="382" cy="185" r="18" fill="#f6704744"/><circle cx="382" cy="185" r="9" fill="#132442"/></g></svg>`,
  snake:'<img loading="lazy" src="cobra.webp" alt="">',
  map:`<svg viewBox="0 0 560 280"><defs><pattern id="blocks" width="68" height="38" patternUnits="userSpaceOnUse" patternTransform="rotate(-20)"><rect width="68" height="38" fill="#d4e3df" stroke="white" stroke-width="4"/><path d="M8 10h24v18H8zM38 7h20v24H38z" fill="#bdcfcb"/></pattern></defs><path fill="url(#blocks)" d="M0 0h560v280H0z"/><path d="M-10 230Q230 160 330 20T580 100M100 -10l160 320" stroke="#fff" stroke-width="12" fill="none"/><path d="M0 49C180 30 145 230 315 160S395 330 600 214" stroke="#649ae484" stroke-width="86" fill="none"/><path d="M0 49C180 30 145 230 315 160S395 330 600 214" stroke="#357cda" stroke-width="15" fill="none"/><g fill="#103968" stroke="white" stroke-width="4"><circle cx="135" cy="104" r="10"/><circle cx="307" cy="163" r="10"/><circle cx="432" cy="223" r="10"/></g></svg>`
};
const grid=document.querySelector('#grid'),dialog=document.querySelector('#case');
function figure(item) {
  return '<div aria-hidden="true" class="art '+item.art+'">'+art[item.art]+'</div>';
}
function source(item, cls='') {
  return item.repo ? '<a class="'+cls+'" href="https://github.com/saip-vis/'+item.repo+'">View on GitHub</a>' : '';
}
dialog.addEventListener('close',()=>dialog.classList.remove('paper-reveal'));
function show(item){
  const tool=item.art==='snake'?'<a class="primary" href="explorer/MainInterface/index.html" target="_blank" rel="noopener">Open SerpentShaper</a>':'';
  const detail=document.querySelector('#detail');
  detail.innerHTML=figure(item)+'<div class="copy"><h2 id="case-title">'+item.name+'</h2><div class="meta">'+item.stack+'</div><div class="project-links">'+tool+source(item)+'<button class="replay">Replay intro</button></div><h3>'+item.question+'</h3><p>'+item.story+'</p><h3>Engineering choices</h3><p>'+item.decision+'</p>'+(item.note?'<div class="meta">'+item.note+'</div>':'')+'</div>';
  detail.querySelector('.replay').onclick=()=>{dialog.close();launch(item,true)};
  dialog.showModal();
  dialog.scrollTop=0;
}
function launch(item,force=false){
  if(!window.playIntro)return show(item);
  window.playIntro(item,()=>show(item),force);
}
dialog.addEventListener('click',e=>{
  if(e.target!==dialog)return;
  const r=dialog.getBoundingClientRect();
  if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close();
});
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const previewStops=[];
function preview(card,title,key){
  const root='previews/'+key+'/';
  const image=card.querySelector('.still');
  const clip=document.createElement('video');
  clip.muted=true;clip.playsInline=true;clip.preload='none';
  image.after(clip);
  let active=false;
  function stop(){
    active=false;clip.pause();clip.classList.remove('playing');
  }
  function start(){
    if(active||reduced.matches||navigator.connection?.saveData||document.querySelector('dialog[open]'))return;
    previewStops.forEach(reset=>reset());
    active=true;
    if(!clip.src)clip.src=root+'clip.mp4';
    clip.currentTime=0;
    clip.play().then(()=>{if(active)clip.classList.add('playing')}).catch(stop);
  }
  title.addEventListener('pointerenter',event=>{if(event.pointerType==='mouse')start()});
  title.addEventListener('pointerleave',stop);
  title.addEventListener('focus',()=>{if(title.matches(':focus-visible'))start()});
  title.addEventListener('blur',stop);
  title.addEventListener('click',stop);
  clip.addEventListener('ended',stop);
  previewStops.push(stop);
}
reduced.addEventListener('change',()=>previewStops.forEach(stop=>stop()));
document.addEventListener('visibilitychange',()=>{if(document.hidden)previewStops.forEach(stop=>stop())});
for(const item of work){
  const card=document.createElement('article');
  card.innerHTML='<div aria-hidden="true" class="art preview"><img class="still" loading="lazy" width="960" height="480" alt="" src="previews/'+item.art+'/still.webp"></div><h3><button class="open">'+item.name+'</button></h3><p>'+item.summary+'</p><div class="meta">'+item.stack+'</div><div class="actions"><button aria-label="Read about '+item.name+'">Read case study</button>'+source(item)+'</div>';
  const title=card.querySelector('.open');
  title.tabIndex=0;
  title.setAttribute('aria-label','Play '+item.name+' intro');
  title.onclick=()=>launch(item);
  card.querySelector('.actions button').onclick=()=>show(item);
  const play=document.createElement('span');
  play.className='play';
  play.textContent='Play intro';
  card.querySelector('.art').append(play);
  grid.append(card);
  preview(card,title,item.art);
}
const filters=document.querySelectorAll('.filters button');
filters.forEach(button=>button.onclick=()=>{
  previewStops.forEach(stop=>stop());
  filters.forEach(b=>b.setAttribute('aria-pressed',String(b===button)));
  work.forEach((item,i)=>grid.children[i].hidden=button.textContent!=='All'&&!item.tags.includes(button.textContent));
});
