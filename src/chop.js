import * as T from 'three';

const ease=T.MathUtils.smoothstep;
const {sin,cos}=Math;

// Wind up across the shoulder, extend into the foliage, then follow through below it.
function swing(hand,steel,t,at,n){
  const d=t-at,wind=ease(d,-.56,-.19),slash=ease(d,-.215,.225);
  const reach=ease(d,-.2,.035)-ease(d,.14,.52);
  const recover=ease(d,.25,.68),lift=wind-recover;
  const ready=.32+.025*sin(8*t);
  const direction=n===1?-1:1;
  // Roll the cutting edge during recovery without swapping the gripping hand.
  steel.rotation.y=Math.PI*(ease(t,1.5,1.99)-ease(t,2.77,3.26));
  const rest=n===0?1:direction*(2*wind-1);
  const x=rest*ready*(1-lift)+direction*lift*(-.25+.62*slash);
  const y=-.35+lift*(.31-.43*slash)+reach*(n===1?.015:-.055);
  hand.position.set(x,y-1.15*ease(t,3.8,4.29),-.69+.13*lift-.34*reach);
  hand.rotation.set(-.23-.36*reach,.14-.32*slash*lift,rest*.52*(1-lift)+direction*lift*(1.01-2.35*slash),'ZXY');
}

function walk(cam,t){
  cam.position.set(.044*sin(t*4),1.54+.038*sin(t*8),-1.28*t);
  cam.rotation.z=sin(t*4.4)*.014;
}

// Trace the actual sharpened edge at fixed substeps so slow frames cannot miss a cut.
export function chops(scene,cam,hand,steel,gates,cuts,leaves,palette){
  const ray=new T.Raycaster(),end=new T.Vector3(),debris=[];
  const rows=32,indicesPerRow=leaves.index.count/rows;
  const chipGeometry=leaves.clone();
  chipGeometry.setDrawRange(24*indicesPerRow,8*indicesPerRow);
  chipGeometry.translate(-.875,0,0);
  for(const [n,{gate,stems}] of gates.entries()){
    const at=cuts[n];
    gate.updateMatrixWorld(true);
    for(let i=0;i<=96;i++){
      const t=at-.2+i/240;
      walk(cam,t);swing(hand,steel,t,at,n);cam.updateMatrixWorld(true);
      ray.ray.origin.set(.044,.08,.021).applyMatrix4(steel.matrixWorld);
      end.set(.063,.68,.021).applyMatrix4(steel.matrixWorld);
      ray.far=end.distanceTo(ray.ray.origin);
      ray.ray.direction.subVectors(end,ray.ray.origin).normalize();
      for(const stem of stems){
        if(stem.hit)continue;
        const [hit]=ray.intersectObject(stem.leaf,false);
        if(!hit)continue;
        const row=Math.max(1,Math.min(rows-1,Math.round(hit.uv.x*rows)));
        const {leaf}=stem;
        const tip=new T.Mesh(leaves.clone(),leaf.material);
        tip.geometry.setDrawRange(row*indicesPerRow,(rows-row)*indicesPerRow);
        const pivot=new T.Group();pivot.position.copy(hit.point);scene.add(pivot);
        pivot.updateMatrixWorld();pivot.add(tip);
        tip.matrix.copy(leaf.matrixWorld).setPosition(new T.Vector3().setFromMatrixPosition(leaf.matrixWorld).sub(hit.point));
        tip.matrixAutoUpdate=false;
        leaf.geometry=leaves.clone();
        stem.hit={t,count:row*indicesPerRow};
        debris.push({pivot,dir:n===1?-1:1,t,start:hit.point,j:debris.length,large:true});
        for(let j=0;j<3;j++){
          const chip=new T.Mesh(chipGeometry,palette[(j+n)%palette.length]);
          chip.scale.setScalar(.12+j*.06);scene.add(chip);
          debris.push({pivot:chip,dir:n===1?-1:1,t,start:hit.point,j:debris.length,large:false});
        }
      }
    }
  }
  return t=>{
    const n=t<1.67?0:t<2.94?1:2;
    walk(cam,t);swing(hand,steel,t,cuts[n],n);
    for(const [i,{gate,stems}] of gates.entries()){
      gate.visible=t<cuts[i]+.64;
      if(!gate.visible)continue;
      for(const {base,tilt,side,origin,hit,leaf} of stems){
        const dt=t-(hit?.t??cuts[i]+.12);
        const recoil=ease(dt,0,.42);
        if(hit)leaf.geometry.setDrawRange(0,dt>=0?hit.count:Infinity);
        base.rotation.z=tilt+side*.48*recoil;
        base.position.set(origin.x+side*recoil*1.23,origin.y-recoil*recoil*1.12,origin.z);
      }
    }
    for(const {pivot,dir,t:time,start,j,large} of debris){
      const d=t-time;
      pivot.visible=d>=0&&d<.72;
      if(!pivot.visible)continue;
      const speed=large?1:1.8;
      pivot.position.set(start.x+dir*d*speed*(1.1+.78*sin(j*7)),start.y+d*(.52+cos(j*5)*speed-5.4*d),start.z-d*(.12+.32*sin(j)));
      pivot.rotation.set(d*(3+sin(j)*3),d*cos(j)*5,-dir*d*(3+2*sin(j*3)));
    }
  };
}
