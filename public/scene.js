import * as THREE from './three.module.js';

const canvas=document.querySelector('#river');
let renderer;
try { renderer=new THREE.WebGLRenderer({canvas,antialias:false,alpha:false,powerPreference:'high-performance'}); }
catch { canvas.insertAdjacentHTML('afterend','<p class="webgl-error">กรุณาเปิดใช้งาน WebGL เพื่อชมแม่น้ำ 3D</p>'); }
if(!renderer) throw new Error('WebGL unavailable');
renderer.setPixelRatio(Math.min(devicePixelRatio,1));
renderer.outputColorSpace=THREE.SRGBColorSpace;
renderer.toneMapping=THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure=1.25;
const scene=new THREE.Scene();
scene.fog=new THREE.FogExp2(0xe8bd86,.014);
const camera=new THREE.PerspectiveCamera(57,1,.1,120);
camera.position.set(0,3.1,12);camera.lookAt(0,1.05,-9);scene.add(camera);
const hemi=new THREE.HemisphereLight(0xd3f6ff,0x77618e,2.1);scene.add(hemi);
const sun=new THREE.DirectionalLight(0xffdf9e,3.2);sun.position.set(-12,20,-14);scene.add(sun);
const fill=new THREE.DirectionalLight(0x8ae8ff,1.2);fill.position.set(8,8,10);scene.add(fill);
let seed=48211;
function random(){seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;}
const pick=a=>a[Math.floor(random()*a.length)];
const mats=new Map();
function material(c,opts={}){const key=String(c)+JSON.stringify(opts);if(!mats.has(key))mats.set(key,new THREE.MeshStandardMaterial({color:c,flatShading:true,roughness:.82,...opts}));return mats.get(key);}
function mesh(geo,c,parent=scene,opts={}){let m=new THREE.Mesh(geo,material(c,opts));parent.add(m);return m;}
function pos(m,x,y,z){m.position.set(x,y,z);return m;}
const sphere=new THREE.IcosahedronGeometry(1,1), leaf=new THREE.IcosahedronGeometry(1,0);
function blob(parent,c,x,y,z,a,b,d,geo=sphere){let m=mesh(geo,c,parent);pos(m,x,y,z);m.scale.set(a,b,d);return m;}
const coneGeometries=new Map();
function cone(parent,c,x,y,z,top,base,h,n=8){
 const ratio=Math.round(top/base*10)/10,key=n+':'+ratio;
 if(!coneGeometries.has(key))coneGeometries.set(key,new THREE.CylinderGeometry(ratio,1,1,n));
 const m=mesh(coneGeometries.get(key),c,parent);
 m.scale.set(base,h,base);return pos(m,x,y,z);
}
function box(parent,c,x,y,z,a,b,d){return pos(mesh(new THREE.BoxGeometry(a,b,d),c,parent),x,y,z);}
function ring(parent,c,r,t){let m=mesh(new THREE.TorusGeometry(r,t,5,32),c,parent);m.rotation.x=Math.PI/2;return m;}
function canvasTexture(w,h,draw){let c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);let t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t;}
const sky=canvasTexture(32,256,(g,w,h)=>{let gr=g.createLinearGradient(0,0,0,h);gr.addColorStop(0,'#743e38');gr.addColorStop(.4,'#e9853f');gr.addColorStop(.72,'#ffc778');gr.addColorStop(1,'#ffe0a0');g.fillStyle=gr;g.fillRect(0,0,w,h);});
scene.background=sky;
const sunDisk=new THREE.Mesh(new THREE.CircleGeometry(2.8,40),new THREE.MeshBasicMaterial({color:0xffe5a3,fog:false}));pos(sunDisk,-12,8,-42);scene.add(sunDisk);
for(let i=0;i<36;i++){let x=(random()-.5)*110,z=-30-random()*35;blob(scene,pick([0x547b81,0x426f78,0x68898a]),x,0,z,4+random()*9,4+random()*11,4+random()*7,leaf);}
for(let i=0;i<18;i++){let x=(random()-.5)*90;blob(scene,0xf5d7b0,x,8+random()*7,-35-random()*18,2+random()*4,.3+random()*.5,1.2,leaf);}
// The river runs horizontally across the view, between two sculpted banks.
function bank(z0,depth,near=false){
 let geo=new THREE.PlaneGeometry(100,depth,100,10);geo.rotateX(-Math.PI/2);
 let p=geo.attributes.position;
 for(let i=0;i<p.count;i++){let x=p.getX(i),z=p.getZ(i);let y=.65+.22*Math.sin(x*.7)+.17*Math.cos(x*1.4+z*1.1);p.setY(i,y);}
 geo.computeVertexNormals();let m=mesh(geo,near?0x477b4c:0x43834e);pos(m,0,0,z0);
 box(scene,0x65503d,0,-.25,z0,100,1.2,depth);
}
bank(-15,9);bank(15.5,6,true);
function tree(x,z,size){
 let g=new THREE.Group();scene.add(g);pos(g,x,.65,z);g.scale.setScalar(size);
 cone(g,0x795139,0,1,0,.11,.22,2,7);
 for(let j=0;j<5;j++){let a=j*1.2566;let b=cone(g,0x795139,Math.cos(a)*.3,1.9,Math.sin(a)*.3,.07,.09,1.1,6);b.rotation.z=-Math.cos(a)*.55;b.rotation.x=Math.sin(a)*.55;}
 for(let j=0;j<9;j++){let a=j*2.4,r=j? .45+random()*.65:0;blob(g,pick([0x388450,0x4a9957,0x68a95e,0x26764e]),Math.cos(a)*r,2.5+random()*.7,Math.sin(a)*r,.85+random()*.35,.65+random()*.45,.85+random()*.35,leaf);}
}
for(let x=-46;x<47;x+=1.6){let z=-17-random()*3;tree(x,z,.75+random()*.75);}
for(let x=-27;x<28;x+=2.7){if(Math.abs(x)>8)tree(x,13.7+random()*1.8,.7+random()*.5);}
for(let i=0;i<400;i++){
 let x=(random()-.5)*85,z=-10.8-random()*3.5;
 blob(scene,pick([0x659d50,0x84ac59,0x398451]),x,.8,z,.14+random()*.3,.13+random()*.3,.18+random()*.3,leaf);
 if(i%3===0){cone(scene,0x518d48,x,1,z,.025,.025,.45,4);blob(scene,pick([0xf490ac,0xffce72,0xc99bea,0xf6e8b3]),x,1.24,z,.13,.15,.13,leaf);}
}
// Layered Thai roofs and gilded chedi on the far shore.
function chedi(x,z,k){
 let g=new THREE.Group();scene.add(g);pos(g,x,.9,z);g.scale.setScalar(k);
 for(let j=0;j<3;j++)cone(g,0xd49b46,0,.15+j*.24,0,1.5-j*.18,1.6-j*.18,.23,8);
 blob(g,0xf5c366,0,1.45,0,.95,1.25,.95);
 cone(g,0xe8ad4d,0,2.55,0,.24,.66,.5,12);
 for(let j=0;j<6;j++)cone(g,0xf5c966,0,2.85+j*.22,0,.32-j*.04,.39-j*.04,.18,10);
 cone(g,0xffda78,0,4.65,0,0,.18,1.25,10);
}
function pavilion(x,z,k){
 let g=new THREE.Group();scene.add(g);pos(g,x,.9,z);g.scale.setScalar(k);
 box(g,0xcfa36c,0,.2,0,3.8,.4,2.6);
 for(let a of [-1.45,1.45])for(let b of [-.85,.85])box(g,0xe8bd6e,a,1.25,b,.19,2.1,.19);
 for(let j=0;j<3;j++){
 let roof=mesh(new THREE.ConeGeometry(1,1,4),j===1?0x9f4842:0xb65b40,g);
 roof.rotation.y=Math.PI/4;pos(roof,0,2.3+j*.43,0);roof.scale.set(3.2-j*.55,.85,2.35-j*.4);
 }
 cone(g,0xffce67,0,3.85,0,0,.14,.8);
}
chedi(-8,-13,1.05);pavilion(-3.7,-13,1.05);chedi(8,-15,.85);pavilion(13,-13,.85);
// Layered foliage and flowering reeds on the near shore frame the view.
for(let side of [-1,1])for(let i=0;i<22;i++){
 let x=side*(5.6+random()*5),z=3+random()*8;
 if(Math.abs(x)<(12-z)*.65+1)continue;
 let y=.2+random()*.25;
 blob(scene,0x395765,x,y,z,.65,.46,.7,leaf);
 blob(scene,0x43855b,x,y+.35,z,.6,.27,.64,leaf);
 for(let j=0;j<6;j++){
  let a=j*1.047, m=blob(scene,pick([0x32896b,0x529d70,0x66ad83]),x+Math.cos(a)*.25,y+.68,z+Math.sin(a)*.25,.13,.42,.17,leaf);
  m.rotation.z=-Math.cos(a)*.6;m.rotation.x=Math.sin(a)*.6;
 }
 blob(scene,pick([0xc486d0,0xf1a5c3,0xf6c67c]),x,y+1,z,.17,.23,.17,leaf);
}
// Moss-covered rocks and small islands frame the water at the edges.
for(let side of [-1,1])for(let i=0;i<12;i++){
 let x=side*(10+random()*15),z=-8+random()*16;
 let a=.6+random()*1.6;
 blob(scene,0x405d65,x,.18,z,a,.55+random()*.6,a*.85,leaf);
 blob(scene,0x4e925f,x,.62,z,a*.93,.34,a*.8,leaf);
 for(let j=0;j<5;j++){let xx=x+(random()-.5)*a,zz=z+(random()-.5)*a;
  blob(scene,pick([0x36886c,0x58a879,0x83ad69]),xx,.95+random()*.25,zz,.22,.4,.22,leaf);
  if(j===0)blob(scene,0xd79adb,xx,1.32,zz,.14,.2,.14,leaf);
 }
}
// Fantasy shore plants, with layered leaves and luminous flower heads.
for(let i=0;i<95;i++){
 let x=(random()-.5)*65,z=-10.5-random()*2.2;
 let height=.35+random()*.8;
 cone(scene,0x39856d,x,.9+height/2,z,.035,.055,height,5);
 for(let j=0;j<3;j++){
  let a=j*2.094;let m=blob(scene,pick([0x3c9b78,0x48a78c,0x6cb79a]),x+Math.cos(a)*.18,.95+height*.46,z+Math.sin(a)*.18,.12,.32,.12,leaf);m.rotation.z=Math.cos(a)*.6;
 }
 if(i%2===0){
  let c=pick([0xe489cb,0xb991eb,0xf9a1bc,0xffce79]);
  for(let j=0;j<4;j++){let a=j*1.57;blob(scene,c,x+Math.cos(a)*.13,.9+height,z+Math.sin(a)*.13,.12,.17,.12,leaf);}
  blob(scene,0xffdc8d,x,.98+height,z,.075,.085,.075,leaf);
 }
}
// Batch static scenery that shares geometry and material.
scene.updateMatrixWorld(true);
const batches=new Map();
scene.traverse(o=>{
 if(!o.isMesh || o===sunDisk)return;
 let key=o.geometry.uuid+o.material.uuid;
 if(!batches.has(key))batches.set(key,[]);
 batches.get(key).push(o);
});
for(const list of batches.values()){
 if(list.length<3)continue;
 let inst=new THREE.InstancedMesh(list[0].geometry,list[0].material,list.length);
 list.forEach((o,i)=>{inst.setMatrixAt(i,o.matrixWorld);o.parent.remove(o);});
 inst.instanceMatrix.needsUpdate=true;scene.add(inst);
}
// Water uses an original painted texture, animated on a displaced 3D surface.
const waterTex=canvasTexture(512,512,(g,w,h)=>{
 g.fillStyle='#248ba0';g.fillRect(0,0,w,h);
 for(let i=0;i<6500;i++){let x=random()*w,y=random()*h;g.fillStyle=pick(['#60c6c655','#43a7bd77','#11698766','#a1dfcc44']);g.fillRect(x,y,2+random()*13,1+random()*2);}
});
waterTex.wrapS=waterTex.wrapT=THREE.RepeatWrapping;waterTex.repeat.set(8,2);
const waterGeo=new THREE.PlaneGeometry(100,23,48,16);waterGeo.rotateX(-Math.PI/2);
const water=new THREE.Mesh(waterGeo,new THREE.MeshStandardMaterial({map:waterTex,color:0x53b8c5,roughness:.27,metalness:.18,side:THREE.DoubleSide}));
pos(water,0,0,0);scene.add(water);
const waterPos=waterGeo.attributes.position, base=Float32Array.from(waterPos.array);
const glints=[];
for(let i=0;i<35;i++){
 let m=mesh(new THREE.PlaneGeometry(1,1),pick([0x64c8c8,0x81d6d0,0x3ca6b9]),scene,{transparent:true,opacity:.43,depthWrite:false});
 m.rotation.x=-Math.PI/2;let x=(random()-.5)*65,z=(random()-.5)*20;pos(m,x,.045+random()*.015,z);m.scale.set(.15+random()*.7,.015+random()*.035,1);glints.push({m,x,phase:random()*6.28});
}
for(let i=0;i<35;i++){
 let x=(random()-.5)*50,z=-9.5+random()*2;
 if(i%2===0){let l=mesh(new THREE.CircleGeometry(.22+random()*.16,10),0x4d985a);l.rotation.x=-Math.PI/2;pos(l,x,.09,z);}
}
// Floating lanterns add depth above the far bank.
for(let i=0;i<14;i++){
 let x=(random()-.5)*55,y=3+random()*7,z=-17-random()*12;
 let m=cone(scene,0xffb95c,x,y,z,.17,.23,.42,8);
 m.material=material(0xffb95c,{emissive:0xc45c18,emissiveIntensity:.7});
}
function fin(parent,c,points){
 let geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(points.flat(),3));geo.setIndex([0,1,2]);geo.computeVertexNormals();return mesh(geo,c,parent,{side:THREE.DoubleSide});
}
function makeFish(spec={}){
 let g=new THREE.Group(),body=new THREE.Group();g.add(body);
 let c=spec.color||'#edb348',kind=(spec.id||spec.species_id||5)-1;
 if(kind===2){
  blob(body,0x508b58,0,0,0,.39,.17,.29);
  blob(body,c,0,.07,0,.33,.17,.25);
  blob(body,0x75a966,.38,0,0,.14,.1,.12);
  for(let a of [-1,1])for(let b of [-1,1])blob(body,0x699b60,a*.23,-.07,b*.24,.16,.07,.1);
 }else{
  let length=kind===0?.48:.34;
  blob(body,c,0,0,0,length,kind===0?.11:.18,.15);
  blob(body,0xf3d69c,.035,-.065,0,length*.84,.09,.12);
  let tail=new THREE.Group();body.add(tail);pos(tail,-length*.9,0,0);tail.name='tail';
  fin(tail,c,[[0,0,0],[-.28,.22,0],[-.22,0,0]]);
  fin(tail,c,[[0,0,0],[-.22,0,0],[-.28,-.19,0]]);
  fin(body,c,[[-.22,.09,0],[-.09,.29,0],[.12,.12,0]]);
  for(let side of [-1,1]){
   fin(body,c,[[.1,0,side*.11],[-.1,-.13,side*.27],[-.13,-.02,side*.12]]);
   blob(body,0xeee5bb,.24,.055,side*.112,.054,.054,.035);
   blob(body,0x17343b,.265,.055,side*.136,.028,.031,.024);
  }
  if(kind===3||kind===4)for(let j=0;j<3;j++)blob(body,0xd95835,-.19+j*.14,.075,.09,.065,.066,.045,leaf);
 }
 g.userData.body=body;return g;
}
let rows=[],species=[],fishMeshes=new Map(),held=null,heldMesh=null,release=null,splashes=[];
const fishRoot=new THREE.Group();scene.add(fishRoot);
export function setRiver(r,s){rows=r;species=s;}
export function setHeld(id){let s=species.find(x=>x.id===Number(id))||null;if(held?.id===s?.id)return;held=s;rebuildHeld();}
function rebuildHeld(){
 if(heldMesh){bucket.remove(heldMesh);heldMesh=null;}
 if(held){heldMesh=makeFish(held);bucket.add(heldMesh);pos(heldMesh,0,.29,0);heldMesh.rotation.y=.35;heldMesh.scale.setScalar(.66);}
}
const bucket=new THREE.Group();camera.add(bucket);pos(bucket,.91,-.76,-1.9);bucket.scale.setScalar(.95);
mesh(new THREE.CylinderGeometry(.36,.27,.56,14,1,true),0x775035,bucket,{side:THREE.DoubleSide});
for(let i=0;i<14;i++){let a=i*Math.PI*2/14;let m=box(bucket,i%2?0xa97543:0x95613a,Math.cos(a)*.302,0,Math.sin(a)*.302,.13,.49,.055);m.rotation.y=-a+Math.PI/2;}
for(let y of [-.19,.18]){let r=ring(bucket,0x607f80,y<0?.29:.35,.024);r.position.y=y;}
let surface=mesh(new THREE.CircleGeometry(.325,28),0x50aab9,bucket,{roughness:.2});surface.rotation.x=-Math.PI/2;surface.position.y=.285;
let handle=mesh(new THREE.TorusGeometry(.36,.018,6,24,Math.PI),0x809394,bucket);pos(handle,0,.08,0);
const support=new THREE.Group();camera.add(support);pos(support,.66,-.99,-1.94);
blob(support,0xb87e57,0,0,0,.14,.18,.11);
for(let i=0;i<4;i++){let f=blob(support,0xd6a178,-.08+i*.055,.11,-.05,.038,.12,.05);f.rotation.z=-.35;}
cone(support,0x286758,0,-.22,.02,.13,.2,.28,10);
const hand=new THREE.Group();camera.add(hand);pos(hand,1.13,-.92,-1.85);
let palm=blob(hand,0xc78e64,0,0,0,.17,.19,.12);
for(let i=0;i<4;i++){let f=blob(hand,0xdba579,-.1+i*.066,.12,-.045,.041,.13,.055);f.rotation.z=-.3;}
blob(hand,0xe1ae81,-.15,.02,-.02,.07,.12,.07);
let cuff=cone(hand,0x286758,0,-.24,.02,.15,.22,.3,10);cuff.rotation.z=-.3;
export function animateRelease(s){
 release={start:performance.now(),species:s,launched:false,origin:null,target:null};
}
const ray=new THREE.Raycaster(),pointer=new THREE.Vector2();
export function hitFish(x,y){
 let r=canvas.getBoundingClientRect();pointer.set((x-r.left)/r.width*2-1,-(y-r.top)/r.height*2+1);ray.setFromCamera(pointer,camera);
 let hits=ray.intersectObjects([...fishMeshes.values()].map(f=>f.group),true);
 if(!hits.length)return null;
 let o=hits[0].object;while(o&&!o.userData.row)o=o.parent;return o?.userData.row||null;
}
function splashAt(v){
 let group=new THREE.Group();scene.add(group);group.position.copy(v);
 let ripple=ring(group,0xa4e4df,.36,.015);ripple.position.y=.07;
 let drops=[];for(let i=0;i<12;i++){let m=blob(group,0x9ce2df,0,0,0,.035,.07,.035,leaf);drops.push({m,a:i*2.4,vel:.6+random()*.6});}
 splashes.push({group,ripple,drops,start:performance.now()});
}
function resize(){let w=canvas.clientWidth,h=canvas.clientHeight;if(!w||!h)return;renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();}
new ResizeObserver(resize).observe(canvas);resize();
let inView=true;
new IntersectionObserver(entries=>{inView=entries[0].isIntersecting;}).observe(canvas);
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
let lastFrame=0;
function tick(now){
 requestAnimationFrame(tick);
 if(document.hidden || !inView || now-lastFrame<33)return;
 lastFrame=now;
 let t=now*.001;
 if(reduced)t=0;
 for(let i=0;i<waterPos.count;i++){let x=base[i*3],z=base[i*3+2];waterPos.setY(i,.025*Math.sin(x*1.6+t*1.3)+.018*Math.cos(z*2.6+x*.7-t*1.5));}
 waterPos.needsUpdate=true;waterGeo.computeVertexNormals();waterTex.offset.x=t*.008;
 for(let {m,x,phase} of glints){m.position.x=x+Math.sin(t*.6+phase)*.35;}
 let ids=new Set(rows.filter(r=>r.expires>Date.now()).map(r=>r.id));
 for(let [id,f] of fishMeshes){if(!ids.has(id)){fishRoot.remove(f.group);fishMeshes.delete(id);}}
 rows.forEach(r=>{
  if(!ids.has(r.id))return;
  let f=fishMeshes.get(r.id);
  if(!f){let group=makeFish({...r,id:r.species_id});group.userData.row=r;fishRoot.add(group);f={group,phase:r.id*2.399};fishMeshes.set(r.id,f);}
  let a=t*(.13+(r.id%5)*.012)+f.phase;
  let x=Math.sin(a)*17,z=-1+Math.cos(a*1.37+f.phase)*7;
  let dx=Math.cos(a)*17,dz=-Math.sin(a*1.37+f.phase)*9.59;
  pos(f.group,x,.11+Math.sin(t*2+f.phase)*.025,z);
  f.group.rotation.y=Math.atan2(-dz,dx);
  let tail=f.group.getObjectByName('tail');if(tail)tail.rotation.y=Math.sin(t*6+f.phase)*.55;
 });
 let p=release?(now-release.start)/2600:2;
 bucket.rotation.x=p<1?-Math.sin(p*Math.PI)*1.8:0;
 hand.position.y=-.92+(p<1?Math.sin(p*Math.PI)*.08:0);
 if(heldMesh)heldMesh.visible=!(p>.32&&p<.91);
 if(release&&p>.3&&!release.launched){
  release.launched=true;
  release.fly=makeFish(release.species);scene.add(release.fly);
  release.origin=bucket.localToWorld(new THREE.Vector3(0,.3,0));
  release.target=new THREE.Vector3(1,.12,5);
 }
 if(release?.fly){
  let k=Math.min(1,Math.max(0,(p-.3)/.43));
  release.fly.position.lerpVectors(release.origin,release.target,k);
  release.fly.position.y+=Math.sin(k*Math.PI)*.35;
  release.fly.rotation.z=-k*.6;release.fly.scale.setScalar(.6);
  if(k>=1){scene.remove(release.fly);splashAt(release.target);release.fly=null;}
 }
 if(p>=1)release=null;
 splashes=splashes.filter(s=>{let k=(now-s.start)/850;if(k>=1){scene.remove(s.group);return false;}s.ripple.scale.setScalar(1+k*4);s.ripple.material.transparent=true;s.ripple.material.opacity=1-k;for(let d of s.drops){pos(d.m,Math.cos(d.a)*k*d.vel,Math.sin(k*Math.PI)*d.vel*.6,Math.sin(d.a)*k*d.vel);}return true;});
 renderer.render(scene,camera);
}
requestAnimationFrame(tick);
