// Run from the repository root with the dist server running and Playwright on NODE_PATH.
const {chromium}=require('playwright');
const fs=require('node:fs'),{execFileSync}=require('node:child_process');
const {once}=require('node:events'),{spawn}=require('node:child_process');
(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true});
 try{
 for(const [key,poster] of Object.entries({flow:38,rink:15,snake:45,map:23,council:9})){
   if(process.argv[2]&&process.argv[2]!==key)continue;
   const width=key==='rink'?1280:960,height=width/2;
   const dir='dist/previews/'+key;
   fs.mkdirSync(dir,{recursive:true});
   fs.writeFileSync(dir+'/index.html',`<!doctype html><html lang="en"><head><base href="../../"><meta charset="utf-8">
<title>${key} preview</title><link rel="stylesheet" href="style.css">
<script defer src="gsap.min.js"></script><script defer src="${key==="council"?"council":"cinema"}.js"></script></head><body>
<main data-composition-id="${key}" data-story="${key}" data-start="0" data-duration="2" data-width="${width}" data-height="${height}">
<canvas id="scene" class="clip" data-start="0" data-duration="2" data-track-index="0" width="${width}" height="${height}" style="display:block;width:100%"></canvas></main>
<dialog id="cinema"><canvas></canvas><button>Skip intro</button></dialog></body></html>`);
   const page=await browser.newPage({viewport:{width,height}});
   page.on('pageerror',e=>console.error(e.message));
   await page.goto((process.env.PREVIEW_URL||'http://127.0.0.1:5198')+'/previews/'+key+'/');
   await page.evaluate(()=>window.__hf.buildReady);
   const ff=spawn('ffmpeg',['-loglevel','error','-y','-f','image2pipe','-framerate','30','-i','-','-an','-c:v','libx264','-crf','19','-pix_fmt','yuv420p','-movflags','+faststart',dir+'/clip.mp4'],{stdio:['pipe','inherit','inherit']});
   const done=once(ff,'close');
   for(let i=0;i<60;i++){
     const data=await page.evaluate(time=>{
       dispatchEvent(new CustomEvent('hf-seek',{detail:{time}}));
       return document.querySelector('#scene').toDataURL('image/jpeg',.96).split(',')[1];
     },i/30);
     const frame=Buffer.from(data,'base64');
     if(i===poster)execFileSync('cwebp',['-quiet','-q','93','-o',dir+'/still.webp','--','-'],{input:frame});
     if(!ff.stdin.write(frame))await once(ff.stdin,'drain');
   }
   ff.stdin.end();if((await done)[0])throw Error('Encoding failed');
   await page.close();console.log('Rendered',key);
 }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
