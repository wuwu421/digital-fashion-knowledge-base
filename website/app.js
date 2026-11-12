
import * as THREE from 'three';
import CustomShaderMaterial from './vendor/custom-shader-material.js';
import {RoomEnvironment} from './vendor/RoomEnvironment.js';
import {makeGeometry,createMorphController} from './morphs.js';
import {frostVertex,frostFragment} from './shaders.js';
import {createSurfaceLabels} from './surface-labels.js';

const stage=document.querySelector('.stage');
const canvas=document.querySelector('#orb');
const handle=document.querySelector('.orb-handle');
const entries=[...document.querySelectorAll('.entry')];
const status=document.querySelector('#status');
const hint=document.querySelector('.hint');
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const uniforms={uTime:{value:0}};
let renderer;
try{
 renderer=new THREE.WebGLRenderer({canvas,alpha:false,antialias:true,powerPreference:'low-power'});
}catch(error){
 status.textContent='三维球体需要浏览器开启 WebGL。';
 status.classList.remove('sr-only');
 throw error;
}
renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.25));
renderer.setClearColor('#efebe7');
renderer.outputColorSpace=THREE.SRGBColorSpace;
renderer.toneMapping=THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure=.95;
renderer.debug.onShaderError=(gl,program,vs,fs)=>{
 const details=[gl.getProgramInfoLog(program),gl.getShaderInfoLog(vs),gl.getShaderInfoLog(fs)].join('\n');
 window.metisRenderError=details;console.error(details);
 status.textContent='球体材质编译失败，请检查浏览器 WebGL 支持。';status.classList.remove('sr-only');
};
const scene=new THREE.Scene();
const camera=new THREE.OrthographicCamera(-7.93,7.93,4.96,-4.96,.1,40);
camera.position.set(0,0,15);camera.lookAt(0,0,0);
const environment=new RoomEnvironment();
const pmrem=new THREE.PMREMGenerator(renderer);
const environmentMap=pmrem.fromScene(environment,.035);
scene.environment=environmentMap.texture;
environment.dispose();pmrem.dispose();
scene.add(new THREE.HemisphereLight(0xfff7f4,0xd5d0df,.65));
const key=new THREE.DirectionalLight(0xfff8f2,1.4);key.position.set(-4,6,7);scene.add(key);
const fill=new THREE.DirectionalLight(0xe7ddff,.6);fill.position.set(4,-1,4);scene.add(fill);

const backdropVertex='varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}';
const backdropFragment="precision highp float;\nvarying vec2 vUv;\nvoid main(){\n float y=1.-vUv.y;\n vec3 left=mix(vec3(242.,237.,235.),vec3(231.,226.,225.),y);\n vec3 right=mix(vec3(241.,238.,235.),vec3(231.,226.,225.),y);\n gl_FragColor=vec4(mix(left,right,vUv.x)/255.,1.);\n}";
const backdropMaterial=new THREE.ShaderMaterial({vertexShader:backdropVertex,fragmentShader:backdropFragment,depthWrite:false,toneMapped:false});
const backdrop=new THREE.Mesh(new THREE.PlaneGeometry(15.86,9.92),backdropMaterial);
backdrop.position.z=-5;backdrop.renderOrder=-1;scene.add(backdrop);

const geometry=makeGeometry(THREE);
const material=new CustomShaderMaterial({
 baseMaterial:THREE.MeshPhysicalMaterial,
 vertexShader:frostVertex,
 fragmentShader:frostFragment,
 uniforms,
 patchMap:{"*":{
  "#include <morphtarget_vertex>":"#include <morphtarget_vertex>\nvFormPosition=transformed;",
  "#include <normal_vertex>":"#include <normal_vertex>\nvFormNormal=normalize(transformedNormal);"
 }},
 color:0xffffff,roughness:.46,metalness:0,
 clearcoat:.06,clearcoatRoughness:.5,
 transmission:.87,thickness:1.15,ior:1.34,
 attenuationColor:new THREE.Color('#ded5ef'),attenuationDistance:4,
 iridescence:.8,iridescenceIOR:1.3,iridescenceThicknessRange:[200,620],
 envMapIntensity:.8
});
const sphere=new THREE.Mesh(geometry,material);
sphere.position.set(-.04,.66,0);sphere.scale.setScalar(2.85);
sphere.frustumCulled=false;scene.add(sphere);
const morph=createMorphController(sphere.morphTargetInfluences);
const surfaceLabels=createSurfaceLabels(sphere,camera,entries);
let mode=-1,drag=null,lastPointer=0;
const shapes=['圆润方体','舒展体','三瓣聚合体','扁圆体'];
function select(index){
 mode=index===mode?-1:index;morph.select(mode);
 entries.forEach((button,i)=>button.setAttribute('aria-pressed',String(i===mode)));
 hint.textContent=mode<0?'拖动旋转 · 点击入口切换形态':'再次点击恢复球体 · 拖动查看不同面';
 status.textContent=mode<0?'已恢复球体':'已切换到'+shapes[mode];
}
entries.forEach((button,i)=>button.addEventListener('click',()=>select(i)));
function reset(){if(mode>=0)select(mode)}
handle.addEventListener('dblclick',reset);
const yaw=new THREE.Quaternion(),pitch=new THREE.Quaternion();
const axisX=new THREE.Vector3(1,0,0),axisY=new THREE.Vector3(0,1,0);
function rotate(dx,dy){
 yaw.setFromAxisAngle(axisY,dx);pitch.setFromAxisAngle(axisX,dy);
 sphere.quaternion.premultiply(yaw).premultiply(pitch).normalize();
}
stage.addEventListener('pointerdown',e=>{
 if(e.button!==0||!e.target.closest('.orb-handle,.entry'))return;
 drag={id:e.pointerId,x:e.clientX,y:e.clientY,startX:e.clientX,startY:e.clientY,moved:false};
 e.target.closest('.orb-handle,.entry').setPointerCapture(e.pointerId);stage.classList.add('dragging');e.preventDefault();
});
let suppressClick=false;
stage.addEventListener('pointermove',e=>{
 if(!drag||e.pointerId!==drag.id)return;
 const rect=handle.getBoundingClientRect();
 rotate((e.clientX-drag.x)/rect.width*Math.PI,(e.clientY-drag.y)/rect.height*Math.PI);
 drag.x=e.clientX;drag.y=e.clientY;
 if(Math.hypot(e.clientX-drag.startX,e.clientY-drag.startY)>5)drag.moved=true;
});
function release(){if(drag?.moved)suppressClick=true;drag=null;stage.classList.remove('dragging');setTimeout(()=>suppressClick=false,0)}
stage.addEventListener('pointerup',release);stage.addEventListener('pointercancel',release);stage.addEventListener('lostpointercapture',release);
stage.addEventListener('click',e=>{if(suppressClick){e.preventDefault();e.stopPropagation()}},true);
handle.addEventListener('keydown',e=>{
 const keys={ArrowLeft:[-.12,0],ArrowRight:[.12,0],ArrowUp:[0,-.12],ArrowDown:[0,.12]};
 if(keys[e.key]){rotate(...keys[e.key]);e.preventDefault()}
 if(e.key==='Escape'||e.key.toLowerCase()==='r')reset();
});
function resize(){renderer.setSize(stage.clientWidth,stage.clientHeight,false)}
const observer=new ResizeObserver(resize);observer.observe(stage);resize();
let last=0,elapsed=0,frame;
function render(now){
 frame=requestAnimationFrame(render);
 if(document.hidden){last=now;return}
 if(now-last<1000/30)return;
 const delta=last?Math.min((now-last)/1000,.25):0;last=now;
 if(!reduced.matches)elapsed+=delta;
 uniforms.uTime.value=elapsed;
 morph.update(delta,reduced.matches);
 surfaceLabels.update(elapsed);
 renderer.render(scene,camera);
 window.metisPreviewReady=!window.metisRenderError;
}
requestAnimationFrame(render);
window.metisDemo={
 select,reset,
 getState:()=>({mode,weights:[...sphere.morphTargetInfluences],quaternion:sphere.quaternion.toArray(),position:sphere.position.toArray(),vertices:geometry.attributes.position.count,labels:surfaceLabels.getState(),drawCalls:renderer.info.render.calls,ready:window.metisPreviewReady,error:window.metisRenderError||null}),
 renderer,scene,camera
};
window.addEventListener('pagehide',()=>{
 cancelAnimationFrame(frame);observer.disconnect();geometry.dispose();material.dispose();backdrop.geometry.dispose();backdropMaterial.dispose();environmentMap.dispose();renderer.dispose();
});







