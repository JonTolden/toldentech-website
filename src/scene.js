import * as THREE from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js';

const clamp=THREE.MathUtils.clamp,lerp=THREE.MathUtils.lerp;
const smooth=t=>t*t*(3-2*t);
const stages=[
 {camera:[6.2,6.1,8.0],target:[0,.1,0],rotation:[.08,-.58,-.12],board:[1.55,.55,0],scale:1},
 {camera:[3.7,7.6,5.3],target:[.1,.1,0],rotation:[.14,-.08,-.06],board:[1.62,.45,0],scale:1.1},
 {camera:[7.7,4.5,4.6],target:[.2,.3,0],rotation:[-.07,.78,.08],board:[1.7,.7,0],scale:1.05},
 {camera:[4.1,7.2,7.4],target:[0,.2,0],rotation:[.1,2.6,-.12],board:[1.55,.7,0],scale:1},
 {camera:[6.0,5.6,9.8],target:[0,0,0],rotation:[.16,3.65,.04],board:[1.5,.8,0],scale:.9},
];

export function createWorld(canvas,{reducedMotion=false,hotspot}){
 let renderer;
 try{renderer=new THREE.WebGLRenderer({canvas,antialias:true,alpha:false,powerPreference:'high-performance'})}catch(error){throw Error('WebGL is not available',{cause:error})}
 renderer.setPixelRatio(Math.min(devicePixelRatio,innerWidth<760?1:1.25));renderer.setSize(innerWidth,innerHeight,false);
 renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=.95;
 // A soft contact patch preserves the floating composition without rendering
 // a second high-resolution pass over every detailed CAD surface each frame.
 renderer.shadowMap.enabled=false;
 const world=new THREE.Scene();world.background=new THREE.Color('#dfe6e3');world.fog=new THREE.FogExp2('#dfe6e3',.042);
 const camera=new THREE.PerspectiveCamera(38,innerWidth/innerHeight,.1,160);
 const pmrem=new THREE.PMREMGenerator(renderer);const environment=new RoomEnvironment();const envTarget=pmrem.fromScene(environment,.035);world.environment=envTarget.texture;environment.dispose();pmrem.dispose();
 const hemisphere=new THREE.HemisphereLight('#f5fbff','#899d91',.8);world.add(hemisphere);
 const sun=new THREE.DirectionalLight('#fffdf5',2.2);sun.position.set(-5,10,5);world.add(sun);
 const rim=new THREE.DirectionalLight('#d7eaff',.9);rim.position.set(4,2,-5);world.add(rim);
 const board=new THREE.Group();world.add(board);
 const floorGeometry=new THREE.PlaneGeometry(110,110,100,100);floorGeometry.rotateX(-Math.PI/2);
 const vertices=floorGeometry.attributes.position;
 for(let i=0;i<vertices.count;i++){const x=vertices.getX(i),z=vertices.getZ(i),radius=Math.hypot(x,z);const waves=Math.sin(x*.2+z*.11)*.75+Math.sin(x*.08-z*.22)*.85+Math.cos(x*.32)*Math.cos(z*.13)*.35;vertices.setY(i,-2.1+waves*smooth(clamp((radius-5)/12,0,1)))}
 floorGeometry.computeVertexNormals();const floor=new THREE.Mesh(floorGeometry,new THREE.MeshStandardMaterial({color:'#cbd7d1',roughness:1,metalness:0}));floor.receiveShadow=true;world.add(floor);
 const plinth=new THREE.Group();plinth.position.set(1.4,-1.8,0);world.add(plinth);
 const pedestal=new THREE.Mesh(new THREE.CylinderGeometry(3.1,3.4,.24,96),new THREE.MeshStandardMaterial({color:'#d5dfd9',roughness:.85,metalness:.08}));pedestal.receiveShadow=true;plinth.add(pedestal);
 const shadowCanvas=document.createElement('canvas');shadowCanvas.width=128;shadowCanvas.height=128;const shadowContext=shadowCanvas.getContext('2d');const shadowGradient=shadowContext.createRadialGradient(64,64,5,64,64,64);shadowGradient.addColorStop(0,'rgba(37,57,45,.24)');shadowGradient.addColorStop(1,'rgba(37,57,45,0)');shadowContext.fillStyle=shadowGradient;shadowContext.fillRect(0,0,128,128);const contactShadow=new THREE.Mesh(new THREE.PlaneGeometry(6,4),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(shadowCanvas),transparent:true,depthWrite:false}));contactShadow.rotation.x=-Math.PI/2;contactShadow.position.y=.14;plinth.add(contactShadow);
 const circleGeometry=new THREE.BufferGeometry().setFromPoints(Array.from({length:161},(_,i)=>{const angle=i/160*Math.PI*2;return new THREE.Vector3(Math.cos(angle)*3.1,.13,Math.sin(angle)*3.1)}));
 const ring=new THREE.Line(circleGeometry,new THREE.LineBasicMaterial({color:'#92a69a',transparent:true,opacity:.28}));plinth.add(ring);
 const gridLines=[];for(let i=-9;i<=9;i++){const span=Math.sqrt(9*9-i*i)*.29;gridLines.push(new THREE.Vector3(i*.3,.13,-span),new THREE.Vector3(i*.3,.13,span),new THREE.Vector3(-span,.13,i*.3),new THREE.Vector3(span,.13,i*.3))}
 const grid=new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(gridLines),new THREE.LineBasicMaterial({color:'#9caf9f',transparent:true,opacity:.15}));plinth.add(grid);
 // Quiet geometric fragments create depth without competing with the real PCB.
 const shards=new THREE.Group();world.add(shards);
 const shardMaterial=new THREE.MeshStandardMaterial({color:'#d8e3dd',roughness:.38,metalness:.07,flatShading:true});
 let seed=7043;const random=()=>{seed=(seed*16807)%2147483647;return(seed-1)/2147483646};
 for(let i=0;i<18;i++){const angle=random()*Math.PI*2,radius=8+random()*17;const shard=new THREE.Mesh(new THREE.IcosahedronGeometry(.5+random()*1.4,0),shardMaterial);shard.position.set(Math.cos(angle)*radius,-1.4,Math.sin(angle)*radius);shard.scale.set(.6+random(),.3+random()*.9,.6+random());shard.rotation.set(random(),random(),random());shards.add(shard)}
 const count=1100,positions=new Float32Array(count*3),sizes=new Float32Array(count);
 for(let i=0;i<count;i++){positions[i*3]=(random()-.5)*40;positions[i*3+1]=random()*15-2;positions[i*3+2]=(random()-.5)*35;sizes[i]=.4+random()}
 const dustGeometry=new THREE.BufferGeometry();dustGeometry.setAttribute('position',new THREE.BufferAttribute(positions,3));dustGeometry.setAttribute('aSize',new THREE.BufferAttribute(sizes,1));
 const dustMaterial=new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{time:{value:0},pixelRatio:{value:renderer.getPixelRatio()}},vertexShader:`attribute float aSize;uniform float time;uniform float pixelRatio;varying float vAlpha;void main(){vec3 p=position;p.x+=sin(time*.08+p.z*.2)*.3;p.y+=sin(time*.12+p.x*.3)*.18;vec4 mv=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*mv;gl_PointSize=clamp(aSize*45./-mv.z,1.,3.)*pixelRatio;vAlpha=clamp(1.-(-mv.z)/35.,0.,1.)*.34;}`,fragmentShader:`varying float vAlpha;void main(){float d=length(gl_PointCoord-.5);float a=smoothstep(.5,.1,d);gl_FragColor=vec4(.58,.67,.62,a*vAlpha);}`});
 const dust=new THREE.Points(dustGeometry,dustMaterial);world.add(dust);
 const waveGroup=new THREE.Group();world.add(waveGroup);
 for(let i=0;i<3;i++){const wave=new THREE.Mesh(new THREE.TorusGeometry(1,.004,4,100),new THREE.MeshBasicMaterial({color:'#6e9280',transparent:true,opacity:0,depthWrite:false}));wave.rotation.x=Math.PI/2;waveGroup.add(wave)}
 const loader=new GLTFLoader();loader.setMeshoptDecoder(MeshoptDecoder);
 const cache=new Map();let activeObject=null,modelCenter=new THREE.Vector3(),modelScale=1,metadata={},projectToken=0;
 let targetPosition=0,currentPosition=0,currentChapter=null,paused=false,dirty=true,disposed=false,hasModel=false,lastInteraction=performance.now(),lastFrame=0;
 const pointer=new THREE.Vector2(),pointerSmooth=new THREE.Vector2(),clock=new THREE.Clock();
 const target=new THREE.Vector3(),projected=new THREE.Vector3();
 const handleMove=event=>{pointer.set(event.clientX/innerWidth-.5,event.clientY/innerHeight-.5);dirty=true;lastInteraction=performance.now()};addEventListener('pointermove',handleMove,{passive:true});
 const handleResize=()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight,false);renderer.setPixelRatio(Math.min(devicePixelRatio,innerWidth<760?1:1.25));dirty=true;lastInteraction=performance.now()};addEventListener('resize',handleResize);
 canvas.addEventListener('webglcontextlost',event=>{event.preventDefault();document.body.classList.remove('world-ready');document.body.dataset.render='poster';hasModel=false});

 function frame(now){
  if(disposed)return;requestAnimationFrame(frame);
  const elapsed=clock.getElapsedTime();if(document.hidden||paused)return;
  const moving=Math.abs(currentPosition-targetPosition)>.002||now-lastInteraction<700;
  // Stop GPU work when idle, retaining smooth camera motion during interaction.
  if(!moving&&!dirty)return;
  if(now-lastFrame<1000/30)return;
  const delta=Math.min(.15,(now-lastFrame)/1000);lastFrame=now;
  if(reducedMotion&&!dirty)return;dirty=false;
  currentPosition=reducedMotion?targetPosition:lerp(currentPosition,targetPosition,1-Math.exp(-delta*8));
  pointerSmooth.lerp(pointer,reducedMotion?1:1-Math.exp(-delta*3));
  const a=clamp(Math.floor(currentPosition),0,stages.length-1),b=Math.min(a+1,stages.length-1),t=smooth(currentPosition-a),from=stages[a],to=stages[b];
  const mobile=innerWidth<760;
  for(let axis=0;axis<3;axis++){camera.position.setComponent(axis,lerp(from.camera[axis],to.camera[axis],t));target.setComponent(axis,lerp(from.target[axis],to.target[axis],t));board.position.setComponent(axis,lerp(from.board[axis],to.board[axis],t));board.rotation[['x','y','z'][axis]]=lerp(from.rotation[axis],to.rotation[axis],t)}
  if(mobile){camera.position.multiplyScalar(1.3);target.y=-2.3;target.x=0;board.position.x=0;board.position.y=.5;board.scale.setScalar(lerp(from.scale,to.scale,t)*.85);plinth.position.x=0}else board.scale.setScalar(lerp(from.scale,to.scale,t));
  if(!reducedMotion){camera.position.x+=pointerSmooth.x*.35;camera.position.y-=pointerSmooth.y*.25;board.position.y+=Math.sin(elapsed*.45)*.045;board.rotation.y+=Math.sin(elapsed*.16)*.012;dustMaterial.uniforms.time.value=elapsed}
  camera.lookAt(target);board.updateMatrixWorld(true);
  const waveIntensity=Math.max(0,1-Math.abs(currentPosition-2));waveGroup.position.copy(board.position);waveGroup.position.y-=.2;
  waveGroup.children.forEach((wave,i)=>{const phase=((reducedMotion?.4:elapsed*.18)+i/3)%1;wave.scale.setScalar(1.2+phase*4);wave.material.opacity=waveIntensity*(1-phase)*.18});
  const focus=currentChapter?.focus,point=metadata.hotspots?.[focus];
  if(point&&hasModel){projected.fromArray(point).sub(modelCenter).multiplyScalar(modelScale);board.localToWorld(projected);projected.project(camera);const x=(projected.x*.5+.5)*innerWidth,y=(-projected.y*.5+.5)*innerHeight;const visible=projected.z<1&&x>10&&x<innerWidth-160&&y>110&&y<innerHeight-160;hotspot.classList.toggle('visible',visible);hotspot.style.transform=`translate3d(${Math.round(x)}px,${Math.round(y)}px,0)`}else hotspot.classList.remove('visible');
  renderer.render(world,camera);
 }
 requestAnimationFrame(frame);

 return {
  async setProject(project,onProgress=()=>{}){
   const token=++projectToken;hasModel=false;hotspot.classList.remove('visible');
   if(!cache.has(project.id)){const promise=Promise.all([loader.loadAsync(new URL(project.model,document.baseURI).href,event=>onProgress(event.total?event.loaded/event.total:Math.min(.92,event.loaded/12000000))),fetch(new URL(project.metadata,document.baseURI)).then(response=>response.ok?response.json():{}).catch(()=>({}))]);cache.set(project.id,promise)}
   const [gltf,data]=await cache.get(project.id);if(token!==projectToken)return;
   if(activeObject)board.remove(activeObject);
   const object=gltf.scene;object.position.set(0,0,0);object.scale.setScalar(1);object.updateMatrixWorld(true);
   const bounds=new THREE.Box3().setFromObject(object),size=bounds.getSize(new THREE.Vector3());modelCenter=bounds.getCenter(new THREE.Vector3());modelScale=5.4/Math.max(size.x,size.z);
   object.scale.setScalar(modelScale);object.position.copy(modelCenter).multiplyScalar(-modelScale);
   object.traverse(child=>{if(child.isMesh){child.castShadow=false;child.receiveShadow=false;const materials=Array.isArray(child.material)?child.material:[child.material];materials.forEach(material=>{if(material.isMeshStandardMaterial){material.envMapIntensity=.4;material.roughness=Math.max(.3,material.roughness)}})}});
   board.add(object);activeObject=object;metadata=data;hasModel=true;dirty=true;onProgress(1);
  },
  setPosition(value,chapter){targetPosition=clamp(value,0,4);currentChapter=chapter;dirty=true;lastInteraction=performance.now()},
  setPaused(value){paused=value;dirty=true},
  setReducedMotion(value){reducedMotion=value;dirty=true},
  dispose(){disposed=true;removeEventListener('pointermove',handleMove);removeEventListener('resize',handleResize);renderer.dispose();envTarget.dispose()},
 };
}
