import {spine} from './spine.js';
import {scales,detail} from './jungle.js';
import * as T from 'three';

// All positions are camera-relative. The jaws pivot at the back of the skull.
export function cobra(camera,{group,rod,mesh,basic,step}){
  const snake=group(camera),head=group(snake),upper=group(head),lower=group(head);
  const sphere=new T.SphereGeometry(1,48,32);
  function ball(parent,color,x,y,z,w,h,d){
    const material=color.isMaterial?color:new T.MeshStandardMaterial({color,roughness:.48});
    const obj=mesh(parent,sphere,material,x,y,z);obj.scale.set(w,h,d);return obj;
  }
  const jade=scales(),lime=0x265c36,dark=0x042d29;
  const throat=basic(0xffffff),ivory=new T.MeshStandardMaterial({color:0xfff8e0,emissive:0x544336,roughness:.29});
  const slither=spine(snake,scales(true));
  const shade=new T.ShaderMaterial({
    transparent:true,depthWrite:false,uniforms:{opacity:{value:0}},
    vertexShader:'varying vec2 p; void main(){p=uv*2.-1.; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:'varying vec2 p; uniform float opacity; void main(){gl_FragColor=vec4(.012,.009,.003,opacity*pow(max(0.,1.-dot(p,p)),2.));}'
  });
  const shadow=mesh(camera,new T.PlaneGeometry(3.5,6.4),shade);
  shadow.rotation.x=-Math.PI/2;
  const fangs=[];
  const fangGeometry=new T.TubeGeometry(new T.QuadraticBezierCurve3(
    new T.Vector3(0,0,0),new T.Vector3(0,-.16,.052),new T.Vector3(0,-.26,-.052)),24,1,20);
  const positions=fangGeometry.attributes.position;
  for(let i=0;i<positions.count;i++){
    const t=Math.floor(i/21)/24,center=fangGeometry.parameters.path.getPointAt(t);
    const point=new T.Vector3().fromBufferAttribute(positions,i).sub(center).multiplyScalar(.052*(1-t)**.76).add(center);
    positions.setXYZ(i,point.x,point.y,point.z);
  }
  fangGeometry.computeVertexNormals();
  const skull=ball(upper,jade,0,.132,.192,.484,.263,.46);
  skull.geometry=sphere.clone();
  const skullPos=skull.geometry.attributes.position;
  for(let i=0;i<skullPos.count;i++){
    skullPos.setX(i,skullPos.getX(i)*(1-.24*skullPos.getZ(i)));
    if(skullPos.getY(i)<0)skullPos.setY(i,skullPos.getY(i)*.49);
  }
  skull.geometry.computeVertexNormals();
  ball(upper,jade,0,.113,.453,.372,.177,.265);
  ball(upper,0xedc765,0,.036,.316,.44,.085,.404);
  ball(upper,0x822940,0,-.023,.315,.416,.070,.394);
  ball(lower,0xe3b354,0,-.085,.298,.423,.106,.414);
  ball(lower,0xa93550,0,-.026,.302,.386,.077,.379);
  const mouth=detail(ball(head,throat,0,0,.26,.399,.01,.064));
  const tongue=group(head);
  rod(tongue,0xe73858,[0,-.047,.65],[0,-.07,.94],.012);
  for(const side of [-1,1]){
    rod(tongue,0xe73858,[0,-.07,.94],[side*.059,-.043,1.09],.009);
    ball(upper,dark,side*.287,.212,.492,.126,.116,.108);
    detail(ball(upper,basic(0xffffff),side*.288,.209,.535,.094,.086,.092),true);
    ball(upper,basic(0x100f17),side*.275,.21,.625,.019,.071,.019);
    ball(upper,basic(0xffffff),side*.295,.251,.64,.015,.015,.009);
    ball(upper,basic(0xffeeb1),side*.31,.226,.64,.006,.006,.004);
    const brow=ball(upper,lime,side*.296,.304,.523,.14,.035,.085);
    brow.rotation.z=.31*side;
    ball(upper,dark,side*.111,.123,.707,.03,.022,.015);
    const tooth=mesh(upper,fangGeometry,ivory,side*.251,-.018,.55);
    tooth.rotation.z=-side*.12;fangs.push(tooth);
    for(let i=0;i<3;i++)mesh(lower,new T.ConeGeometry(.023,.081,24),ivory,side*(.30-i*.061),.051,.46+i*.057);
    for(let j=0;j<4;j++)ball(upper,0x0d583b,side*(.046+j*.055),.285-j*.009,.497,.032,.023,.041);
  }
  return elapsed=>{
    const seconds=elapsed-.72;
    snake.visible=elapsed>2.52&&seconds<4.75;
    shadow.visible=snake.visible;
    if(!snake.visible)return;
    const emerge=step(elapsed,2.52,2.96),crawl=step(elapsed,2.52,3.87);
    const rise=step(elapsed,3.38,4.2),wind=step(seconds,3.54,3.95);
    const strike=step(seconds,4.01,4.67),bite=step(seconds,4.47,4.68);
    const gap=step(seconds,3.81,4.27)*(1-bite);
    const distance=2.23+1.62*(1-crawl)+.37*wind-2.18*strike;
    const phase=(elapsed-2.52)*7.4-1.1;
    const scale=1-(1-step(camera.aspect,.36,.98))*.31*(1-strike);
    const amplitude=(.48-.36*rise)*(1-strike);
    const x=amplitude*Math.sin(phase)-.17*wind*(1-strike);
    snake.scale.setScalar(scale);
    snake.position.set(scale*x,(-2.52*(1-emerge)-(1.52-.31*scale)*(1-rise)+.13*rise)*(1-strike),-distance);
    slither(phase,rise,step(elapsed,3.53,4.23),strike,amplitude,scale);
    shadow.position.set(.25*x,-1.69,-distance-1.05-2.2*strike);
    shade.uniforms.opacity=.85*emerge*(1-strike);
    head.rotation.z=.09*Math.sin(phase)*(1-strike);
    head.rotation.y=(.36-.25*rise)*Math.cos(phase)*(1-strike);
    head.rotation.x=-.16*(1-rise);
    upper.rotation.x=-gap*.64;
    lower.rotation.x=gap*.84;
    upper.position.y=.06*gap;
    lower.position.y=-.04*gap;
    mouth.scale.y=.035+.367*gap;
    tongue.visible=(elapsed>2.94&&elapsed<3.36)||(seconds>3.25&&seconds<3.85);
    tongue.scale.z=.63+.37*Math.abs(Math.sin(16*seconds));
    tongue.rotation.x=.05*Math.sin(32*seconds);
    for(const fang of fangs)fang.scale.y=Math.max(.001,gap);
  };
}
