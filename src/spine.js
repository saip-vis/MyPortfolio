import * as T from 'three';

// Sweep the skin along the moving spine. Each successive ring follows the
// head's lateral movement with a delay, while the hood opens near the skull.
export function spine(parent,skin){
  const rings=112,sides=64,stride=sides+1;
  const geo=new T.BufferGeometry(),uv=[],index=[],centers=[];
  const pos=new T.BufferAttribute(new Float32Array((rings+1)*stride*3),3);
  pos.setUsage(T.DynamicDrawUsage);
  for(let j=0;j<=rings;j++){
    centers.push(new T.Vector3());
    for(let i=0;i<=sides;i++){
      const k=j*stride+i;
      uv.push(i/sides,1-j/rings);
      if(i<sides&&j<rings)index.push(k,k+stride,k+1,k+1,k+stride,k+stride+1);
    }
  }
  geo.setIndex(index);geo.setAttribute('position',pos);
  geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  const body=new T.Mesh(geo,skin);parent.add(body);body.frustumCulled=false;
  const tangent=new T.Vector3(),right=new T.Vector3(),front=new T.Vector3();
  const {sin,cos,exp}=Math;
  const angles=Array.from({length:stride},(_,i)=>(i/sides-.5)*2*Math.PI);
  const xs=angles.map(sin),zs=angles.map(cos);
  return (phase,rise,flare,attack,amplitude,scale)=>{
    for(let j=0;j<=rings;j++){
      const u=j/rings,s=u*5.2;
      const delay=3.1*s*(1-rise*.86*(1-u));
      const wave=amplitude*(sin(phase-delay)-sin(phase));
      const bend=rise*.83*sin(2.35*s)*T.MathUtils.smoothstep(s,.6,1.98);
      const height=.31+(1.84/scale-.31)*rise;
      const down=height*Math.tanh(s*(2.4-1.48*rise));
      centers[j].set(wave+bend,-.05-down-.06*sin(5*s)*u,
        -.09-s+rise*1.48*(1-exp(-s*.88))-attack*s*.65);
    }
    for(let j=0;j<=rings;j++){
      const v=j/rings,p=centers[j];
      tangent.subVectors(centers[Math.min(rings,j+1)],centers[Math.max(0,j-1)]).normalize();
      right.set(Math.hypot(tangent.y,tangent.z)**2,-tangent.x*tangent.y,-tangent.x*tangent.z).normalize();
      front.crossVectors(tangent,right).normalize();
      const radius=.202*(1-v**3)+.012;
      const width=radius+.52*flare*exp(-(((v-.077)/.067)**2));
      for(let i=0;i<=sides;i++){
        const x=width*xs[i],z=radius*zs[i];
        pos.setXYZ(j*stride+i,p.x+right.x*x+front.x*z,p.y+right.y*x+front.y*z,p.z+right.z*x+front.z*z);
      }
    }
    pos.needsUpdate=true;geo.computeVertexNormals();
  };
}
