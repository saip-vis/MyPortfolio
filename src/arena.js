import * as T from 'three';

// Smooth filtering at grazing angles keeps the paint on the ice legible.
export function smoothMap(map){
  map.magFilter=T.LinearFilter;
  map.minFilter=T.LinearMipmapLinearFilter;
  map.anisotropy=8;
  return map;
}

export function stands(texture,rand){
  return smoothMap(texture(3072,768,(c,w,h)=>{
    c.fillStyle='#101c34';c.fillRect(0,0,w,h);
    const ellipse=(x,y,a,b,color)=>{
      c.fillStyle=color;c.beginPath();c.ellipse(x,y,a,b,0,0,Math.PI*2);c.fill();
    };
    for(let j=0;j<17;j++){
      const y=j*46+18;
      c.fillStyle='#243951';c.fillRect(0,y+20,w,4);
      for(let i=0;i<90;i++){
        const id=i+j*127;
        if(i%18<2||rand(id)<.075)continue;
        const x=i*34+(j%2)*13+rand(id+12)*7,top=y+rand(id+2)*15;
        const jersey=['#2268b6','#d14956','#244772','#f0f5ff','#1a2f54','#4573a2'][Math.floor(rand(id+9)*6)];
        ellipse(x,top+27,15,20,jersey);
        ellipse(x,top+4,9,12,rand(id+19)>.35?'#d1a186':'#88584c');
        ellipse(x,top-3,10,6,rand(id+13)>.5?'#172038':jersey);
        c.fillStyle='#07153277';c.fillRect(x-14,top+27,28,14);
      }
    }
    const g=c.createLinearGradient(0,0,0,h);
    g.addColorStop(0,'#061028da');g.addColorStop(.55,'#07163768');g.addColorStop(1,'#0d214996');
    c.fillStyle=g;c.fillRect(0,0,w,h);
    c.fillStyle='#172d52';c.fillRect(0,316,w,68);
    c.fillStyle='#80d5fa';c.fillRect(0,316,w,3);c.fillRect(0,381,w,3);
    c.font='bold 35px sans-serif';c.textAlign='center';
    for(let i=0;i<8;i++){
      c.fillStyle='#c1e9ff';c.fillText('NHL ENGINE',192+i*384,362);
      c.fillStyle='#448ace';c.fillRect(i*384-45,347,90,5);
    }
  }));
}

export function goalMesh(texture){
  const map=smoothMap(texture(1024,640,(c,w,h)=>{
    c.strokeStyle='#fff';c.lineWidth=2.8;
    c.beginPath();
    for(let i=-h;i<=w+h;i+=32){
      c.moveTo(i,0);c.lineTo(i+h,h);c.moveTo(i,0);c.lineTo(i-h,h);
    }
    c.stroke();
  }));
  return new T.MeshBasicMaterial({map,transparent:true,side:T.DoubleSide,depthWrite:false,opacity:.83});
}

export function iceFinish(c,w,h){
  for(const x of [146,392,632,878]){
    for(let y=110;y<h;y+=220){
      c.save();c.translate(x,y);c.scale(1,.42);
      const g=c.createRadialGradient(0,0,0,0,0,87);
      g.addColorStop(0,'#ffffffc9');g.addColorStop(.45,'#ffffff66');g.addColorStop(1,'#ffffff00');
      c.fillStyle=g;c.fillRect(-88,-88,176,176);c.restore();
    }
  }
  const edge=c.createLinearGradient(0,0,w,0);
  edge.addColorStop(0,'#4685b858');edge.addColorStop(.22,'#ffffff00');
  edge.addColorStop(.78,'#ffffff00');edge.addColorStop(1,'#4685b858');
  c.fillStyle=edge;c.fillRect(0,0,w,h);
  for(const x of [250,774])for(const y of [422,1626]){
    c.lineWidth=3;c.strokeStyle='#bd4058';c.beginPath();
    for(const side of [-1,1])for(const d of [-1,1]){
      c.moveTo(x+side*38,y+d*12);c.lineTo(x+side*12,y+d*12);c.lineTo(x+side*12,y+d*38);
      c.moveTo(x+d*18,y+side*139);c.lineTo(x+d*18,y+side*158);
    }
    c.stroke();
  }
}
