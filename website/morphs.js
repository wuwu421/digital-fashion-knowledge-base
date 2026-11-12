
/** Same vertex correspondence across all targets; native Three.js morph targets. */
export function makeGeometry(THREE){
 const geometry=new THREE.SphereGeometry(1,80,56);
 const position=geometry.attributes.position;
 const normal=geometry.attributes.normal;
 const positions=[],normals=[];
 const p=new THREE.Vector3();
 for(let mode=0;mode<4;mode++){
  const points=new Float32Array(position.count*3);
  for(let i=0;i<position.count;i++){
   p.fromBufferAttribute(position,i).normalize();
   const x=p.x,y=p.y,z=p.z;
   const a=Math.atan2(z,x);
   let r=1,sx=1,sy=1,sz=1;
   if(mode===0){r=Math.pow(Math.pow(Math.abs(x),6)+Math.pow(Math.abs(y),6)+Math.pow(Math.abs(z),6),-1/6);sx=.84;sy=.84;sz=.84}
   if(mode===1){r=1+.1*Math.cos(4*a)*Math.pow(1-y*y,2);sx=.86;sy=1.14;sz=.86}
   if(mode===2){r=1+.21*Math.cos(3*a)*Math.pow(1-y*y,1.5);sy=.84}
   if(mode===3){r=Math.pow(Math.pow(Math.abs(x),3.1)+Math.pow(Math.abs(y),3.1)+Math.pow(Math.abs(z),3.1),-1/3.1);sx=1.05;sy=.66;sz=.85}
   points[i*3]=x*r*sx;points[i*3+1]=y*r*sy;points[i*3+2]=z*r*sz;
  }
  const target=geometry.clone();target.setAttribute('position',new THREE.BufferAttribute(points,3));target.computeVertexNormals();
  const delta=new Float32Array(points.length),normalDelta=new Float32Array(points.length);
  for(let j=0;j<points.length;j++){delta[j]=points[j]-position.array[j];normalDelta[j]=target.attributes.normal.array[j]-normal.array[j]}
  positions.push(new THREE.BufferAttribute(delta,3));normals.push(new THREE.BufferAttribute(normalDelta,3));target.dispose();
 }
 geometry.morphAttributes.position=positions;geometry.morphAttributes.normal=normals;
 geometry.morphTargetsRelative=true;
 geometry.computeBoundingSphere();
 return geometry;
}
/** Interruptions start from the current state, including during another morph. */
export function createMorphController(weights){
 let elapsed=1.15;
 let start=weights.slice(),target=weights.map(()=>0);
 return {
  select(index){start=weights.slice();target=weights.map((_,i)=>i===index?1:0);elapsed=0},
  update(delta,reduced=false){
   elapsed=Math.min(1.15,elapsed+delta);
   const t=reduced?1:elapsed/1.15;
   const ease=t*t*t*(t*(t*6-15)+10);
   for(let i=0;i<weights.length;i++)weights[i]=start[i]+(target[i]-start[i])*ease;
  }
 };
}

