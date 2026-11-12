
import * as THREE from 'three';

// Same displacement function as the vertex shader, evaluated only at 4 label anchors.
function wave(p,time){
 const t=time*.95;
 const qx=p.x+.20*Math.sin(p.y*2.2+t*.63);
 const qy=p.y+.18*Math.cos(p.z*2.4-t*.55);
 const qz=p.z+.16*Math.sin(p.x*2.1-t*.48);
 return .145*Math.sin(qx*4.1+qy*1.6+t*.86)*Math.cos(qz*2.8-t*.43)
 +.095*Math.sin(qy*4.4-qz*2.7-t*.71)
 +.060*Math.cos(qz*4.6+qx*2.6+t*.59);
}
const smooth=(lo,hi,x)=>{const t=THREE.MathUtils.clamp((x-lo)/(hi-lo),0,1);return t*t*(3-2*t)};
export function createSurfaceLabels(mesh,camera,buttons){
 const directions=[
  new THREE.Vector3(-.837,.343,.426).normalize(),
  new THREE.Vector3(.76,.48,.44).normalize(),
  new THREE.Vector3(-.64,-.62,.45).normalize(),
  new THREE.Vector3(.84,-.33,.43).normalize()
 ];
 const bases=[2.65,1.45,1.13,2.65];
 const geometry=mesh.geometry,position=geometry.attributes.position,normal=geometry.attributes.normal;
 const test=new THREE.Vector3(),p=new THREE.Vector3(),n=new THREE.Vector3(),world=new THREE.Vector3();
 const direction=new THREE.Vector3(),right=new THREE.Vector3(),up=new THREE.Vector3(),delta=new THREE.Vector3();
 const labels=buttons.map((button,i)=>{
  let best=-Infinity,vertex=0;
  for(let j=0;j<position.count;j++){test.fromBufferAttribute(position,j).normalize();const dot=test.dot(directions[i]);if(dot>best){best=dot;vertex=j}}
  const base=new THREE.Vector3().fromBufferAttribute(position,vertex).normalize();
  const tangent=new THREE.Vector3().crossVectors(new THREE.Vector3(0,1,0),base).normalize();
  const upright=new THREE.Vector3().crossVectors(base,tangent).normalize();
  return {button,vertex,base,tangent,upright,screen:{x:0,y:0},front:0};
 });
 return {
  update(time){
   mesh.updateMatrixWorld(true);camera.updateMatrixWorld();
   for(let i=0;i<labels.length;i++){
    const item=labels[i],button=item.button;
    mesh.getVertexPosition(item.vertex,p);
    p.addScaledVector(item.base,wave(item.base,time));
    // Corresponding morphed normal keeps the attachment offset on the current surface.
    n.fromBufferAttribute(normal,item.vertex);
    for(let j=0;j<mesh.morphTargetInfluences.length;j++){
     delta.fromBufferAttribute(geometry.morphAttributes.normal[j],item.vertex);
     n.addScaledVector(delta,mesh.morphTargetInfluences[j]);
    }
    n.normalize();p.addScaledVector(n,.055);
    world.copy(p);mesh.localToWorld(world);
    direction.copy(item.base).applyQuaternion(mesh.quaternion);
    const facing=direction.z;
    const front=smooth(.65,.975,facing);
    // At a side face, give the word room beside its surface; head-on it sits on the face.
    world.x+=direction.x*3.7*THREE.MathUtils.clamp(1-facing,0,1);
    world.project(camera);
    const x=THREE.MathUtils.clamp((world.x+1)*50,9,91);
    const y=THREE.MathUtils.clamp((1-world.y)*50,19,77);
    right.copy(item.tangent).applyQuaternion(mesh.quaternion);
    up.copy(item.upright).applyQuaternion(mesh.quaternion);
    const depth=smooth(-1,1,facing),scale=.65+.55*depth;
    // Tangent-plane projection, gently softened so Chinese remains legible at grazing angles.
    const a=Math.max(.42,.65+.35*right.x),b=-.35*right.y;
    const c=.35*up.x,d=Math.max(.6,.65+.35*up.y);
    button.style.left=x+'%';button.style.top=y+'%';
    button.style.transform='translate(-50%,-50%) matrix('+[a,b,c,d,0,0].join(',')+') scale('+scale+')';
    button.style.zIndex=String(Math.round(15+depth*15));
    button.style.opacity=String(.42+.58*smooth(-.65,.6,facing));
    button.style.setProperty('--size',Math.max(bases[i],bases[i]+(2.95-bases[i])*front)+'cqw');
    const color=[57,54,61].map(v=>Math.round(v+(255-v)*front));
    const secondary=[119,113,120].map(v=>Math.round(v+(255-v)*front));
    button.style.setProperty('--ink','rgb('+color.join(',')+')');
    button.style.setProperty('--secondary','rgb('+secondary.join(',')+')');
    button.style.setProperty('--glow',String(front*.82));
    button.dataset.front=front.toFixed(3);
    item.screen={x,y};item.front=front;
   }
  },
  getState(){return labels.map(item=>({label:item.button.dataset.section,...item.screen,front:item.front}))}
 };
}


