import * as T from 'three';

function paint(w,h,draw){
  const canvas=document.createElement('canvas');
  canvas.width=w;canvas.height=h;
  draw(canvas.getContext('2d'),w,h);
  const map=new T.CanvasTexture(canvas);
  map.colorSpace=T.SRGBColorSpace;
  map.anisotropy=4;
  return map;
}

export function foliage(){
  const map=paint(768,256,(c,w,h)=>{
    const g=c.createLinearGradient(0,0,0,h);
    ['#819489','#d4e9b9','#88a585','#eaf6b3','#869f77','#bacf8d','#628174'].forEach((v,i)=>g.addColorStop([0,.37,.486,.50,.514,.81,1][i],v));
    c.fillStyle=g;c.fillRect(0,0,w,h);
    for(const side of [-1,1])for(let i=-35;i<150;i++){
      const x=i*5.3;
      c.lineWidth=i%7===0?2.1:.8;
      c.strokeStyle=i%7===0?'#f1ffb951':'#1538152e';
      c.beginPath();c.moveTo(x,128);c.quadraticCurveTo(x+48,128+side*24,x+158,128+side*130);c.stroke();
    }
  });
  const geo=new T.BufferGeometry(),pos=[],uv=[],index=[];
  for(let i=0;i<=32;i++)for(let j=0;j<=10;j++){
    const u=i/32,v=j/5-1,s=Math.sin(Math.PI*u);
    pos.push(u,.2*s-.07*u+v*.18*s**.72,(.082-.103*Math.abs(v)+.014*Math.sin(24*u)*v*v)*s-.06*u*u);
    uv.push(u,j/10);
    const k=i*11+j;
    if(i<32&&j<10)index.push(k,k+11,k+1,k+1,k+11,k+12);
  }
  geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  geo.setIndex(index);geo.computeVertexNormals();
  const palette=[0x258764,0x7eb54c,0x298462,0xa8c54b,0x3b9652].map(color=>new T.MeshStandardMaterial({color,map,roughness:.54,side:T.DoubleSide}));
  return {leaves:geo,palette};
}

export function scales(hood=false){
  const map=paint(1024,hood?2048:768,(c,w,h)=>{
    c.fillStyle='#092e29';c.fillRect(0,0,w,h);
    const size=hood?28:32;
    for(let j=-1;j<=(h/size);j++)for(let i=-1;i<=32;i++){
      const x=(i+(j%2)*.5)*32,y=j*size;
      const band=Math.abs(x-w/2)-181+38*Math.cos(y/59);
      const mark=hood&&y<670&&Math.abs(band)<19;
      const shadow=hood&&Math.abs(band)<54&&y<670;
      const g=c.createLinearGradient(x,y,x+6,y+size*1.45);
      g.addColorStop(0,'#092b22');g.addColorStop(.64,mark?'#c8aa46':shadow?'#092e27':'#26835b');
      g.addColorStop(.87,mark?'#f5dd7b':shadow?'#215143':'#62aa64');g.addColorStop(1,'#194c39');
      c.globalAlpha=.78+.2*Math.sin(i*117+j*31)**2;
      c.fillStyle=g;c.beginPath();c.moveTo(x-16,y);
      c.bezierCurveTo(x-16,y+size,x-11,y+size*1.34,x,y+size*1.49);
      c.bezierCurveTo(x+11,y+size*1.34,x+16,y+size,x+16,y);c.fill();
    }
    c.globalAlpha=1;
    if(hood)for(let j=0;j<64;j++){
      const y=j*32,r=116-49*Math.exp(-(((y-228)/172)**2));
      const g=c.createLinearGradient(0,y,0,y+38);
      g.addColorStop(0,'#714a25');g.addColorStop(.47,'#f9da8c');g.addColorStop(1,'#c49348');
      c.fillStyle=g;c.beginPath();c.roundRect(512-r,y,2*r,36,15);c.fill();
    }
  });
  return new T.MeshStandardMaterial({map,bumpMap:map,bumpScale:.003,roughness:.47});
}

// Color the curved surfaces in local space so the detail follows the jaw and eyes.
export function detail(surface,iris=false){
  const geometry=surface.geometry=surface.geometry.clone();
  const p=geometry.attributes.position,colors=[];
  for(let i=0;i<p.count;i++){
    const x=p.getX(i),y=p.getY(i),r=Math.hypot(x,y),a=Math.atan2(y,x);
    const color=new T.Color();
    if(iris){
      const striation=.5+.25*Math.sin(82*a+5*r)+.25*Math.sin(127*a-4*r);
      color.set(0xa94009).lerp(new T.Color(0xffda56),.36+.46*striation-.18*y);
      color.multiplyScalar(1-.94*T.MathUtils.smoothstep(r,.74,.99));
    }else{
      color.set(0x09020a).lerp(new T.Color(0x962a40),T.MathUtils.smoothstep(r,.31,1));
      color.multiplyScalar((.8-.45*y)*(1+.12*Math.cos(36*r+Math.sin(4*a))));
    }
    colors.push(color.r,color.g,color.b);
  }
  geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  surface.material.vertexColors=true;
  return surface;
}
