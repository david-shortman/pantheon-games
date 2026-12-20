// Three moods for the mountain. Each gives the sky, light, ground, scenery, boulder and the things Athena throws.
import * as THREE from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {paint,ball,limb,mesh,rock} from './sisyphus-cast.js';
import {block,duck,stack,teddy,balloon,rattle,foam,bonnet} from './nursery.js';
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),rnd=(a=1,b=0)=>b+Math.random()*(a-b),pickOf=a=>a[Math.random()*a.length|0],ni=g=>g.index?g.toNonIndexed():g;
const C=(r,g,b)=>new THREE.Color(r,g,b);
/** sky: horizon, middle, top, sun, cloud. ground: path, grass, rock. */
export const MOOD={
  baby:{sky:[C(.86,.62,.7),C(.38,.62,.86),C(.2,.42,.8),C(.3,.24,.12),C(.9,.86,.9)],fog:0xd8b0cc,sun:[0xfff0d8,1.7],hemi:[0xc0d4fa,0xe0a4b8,.92],rim:[0xffc0dc,.5],far:[0xb8b0e8,0xa0b8ec,0x98d0c0],cloud:[C(.6,.5,.68),C(.85,.8,.86)],path:0xf0d8b0,grass:0x90cc98,rock:0xb8a4e0,puff:[0xffffff,0xd8ecff,0xffe0ee]},
  easy:{sky:[C(.8,.42,.52),C(.2,.45,.78),C(.04,.17,.55),C(.42,.3,.12),C(.85,.72,.82)],fog:0xc98aa4,sun:[0xffeccc,1.75],hemi:[0xa8d0ff,0x5c9048,.95],rim:[0xff9ccc,.6],far:[0xc890c8,0xa878c0,0x7aa878],cloud:[C(.6,.35,.5),C(.85,.68,.78)],path:0xd8ae72,grass:0x55a038,rock:0xc47c9c,puff:[0xffffff,0xffd8ec,0xfff0c0]},
  medium:{sky:[C(.82,.36,.2),C(.36,.2,.36),C(.05,.07,.2),C(1,.5,.18),C(1,.5,.36)],fog:0xb9705c,sun:[0xffc48a,2.7],hemi:[0x8fa4e8,0x6a3a22,1.1],rim:[0xff7a4a,1.1],far:[0x7a4660,0x5c3552,0x432a45],cloud:[C(.5,.26,.3),C(.98,.6,.45)],path:0xc79a68,grass:0x7f7a3e,rock:0x8c6f5c,puff:[0xd9b48a,0xcaa078,0xe6c8a0]},
  hard:{sky:[C(.62,.06,.02),C(.2,.02,.04),C(.02,.005,.015),C(1,.12,.03),C(.5,.05,.03)],fog:0x3a0d0c,sun:[0xff8058,2.1],hemi:[0x8a3a48,0x3a0c08,1.0],rim:[0xff2a10,2.4],far:[0x3c0f14,0x280a10,0x16060a],cloud:[C(.25,.03,.02),C(1,.22,.05)],path:0x6a4a46,grass:0x2c1e22,rock:0x3c2a2e,puff:[0x5a4444,0x3c2c30,0xff7a30]}};
/* ---------- roadside ---------- */
export const flower=(s=1,c=0xffffff)=>mergeGeometries([paint(new THREE.CylinderGeometry(.03,.03,.5,5).translate(0,.25,0),0x3c8a3c),...Array.from({length:7},(_,i)=>{const a=i/7*6.283;return paint(new THREE.SphereGeometry(.13,8,6).scale(1.25,.35,.75).rotateY(-a).translate(Math.cos(a)*.19,.52,Math.sin(a)*.19),c)}),paint(new THREE.SphereGeometry(.13,10,8).scale(1,.6,1).translate(0,.55,0),0xffc020)].map(ni)).rotateX(.35).scale(s,s,s);
export function lollipop(h){const cols=pickOf([[0xff5c9c,0xffffff],[0x48c0f0,0xffffff],[0xffc030,0xff7a50],[0xa070f0,0xffe0ff]]),r=h*.27,g=[paint(new THREE.CylinderGeometry(.07,.07,h,8).translate(0,h/2,0),0xffffff)];
  for(let i=0;i<5;i++)g.push(paint(new THREE.TorusGeometry(r*(1-i*.21),r*.12,8,28).translate(0,h,0),cols[i%2]));g.push(paint(new THREE.SphereGeometry(r*.12,8,6).translate(0,h,0),cols[1]));return mergeGeometries(g.map(ni))}
const cane=h=>{const pts=[V(0,0,0),V(0,h*.75,0),V(.1,h*.95,0),V(.45,h,0),V(.75,h*.85,0)],cv=new THREE.CatmullRomCurve3(pts),g=ni(new THREE.TubeGeometry(cv,46,.13,9)),n=g.attributes.position.count,c=new Float32Array(n*3),R=C(.9,.06,.12),W=C(1,.96,.94);for(let i=0;i<n;i+=6){const k=Math.floor(i/54)%4<2?R:W;for(let j=0;j<6;j++)k.toArray(c,(i+j)*3)}g.deleteAttribute('uv');g.setAttribute('color',new THREE.BufferAttribute(c,3));return g};
export const deadTree=h=>{const g=[limb(0x1c1216,V(),V(rnd(.3,-.3),h,rnd(.3,-.3)),.2,.07)];for(let i=0;i<6;i++){const a=rnd(6.3),y=h*rnd(.9,.35),l=h*rnd(.45,.2),e=V(Math.cos(a)*l,y+l*.7,Math.sin(a)*l);g.push(limb(0x1c1216,V(0,y,0),e,.08,.03),limb(0x1c1216,e.clone().multiplyScalar(.75).setY(y+l*.5),e.clone().add(V(rnd(.5,-.5),l*.4,rnd(.5,-.5))),.04,.015))}return mergeGeometries(g.map(ni))};
const spike=()=>{const h=rnd(3.4,1);return paint(new THREE.ConeGeometry(h*.2,h,5).translate(0,h/2,0).rotateZ(rnd(.4,-.4)),pickOf([0x2a1c20,0x38252a,0x1e1418]))};
export const skull=()=>mergeGeometries([ball(0xc8b8a0,.3,0,.3,0,1,.95,1.1),ball(0xc8b8a0,.2,0,.12,-.2,.95,.7,.9),...[-1,1].map(s=>ball(0x140606,.085,s*.12,.3,-.27))].map(ni));
/** Roadside things for a tile: returns [geometry, minX, maxX, count, minScale, maxScale]. */
export const SCENERY={
  baby:[[()=>block(rnd(1.5,.8)),5.9,9.5,20,1,1],[()=>duck(),4.5,7,9,.7,1.4],[()=>stack(),4.9,8,8,.9,1.7],[()=>teddy(),4.9,7.5,8,.9,1.7],[()=>balloon(rnd(4.5,2)),4.6,9.5,18,1,1.3]],
  easy:[[()=>lollipop(rnd(4.6,2.6)),5.4,9.5,11,1,1],[()=>flower(1,pickOf([0xffffff,0xffffff,0xffc8e4,0xfff0a0])),4.1,9.5,70,.6,1.5],[()=>cane(rnd(2.6,1.6)),4.7,7.5,7,1,1],[()=>ni(paint(new THREE.SphereGeometry(.5,12,8).scale(1,.75,1).translate(0,.3,0),pickOf([0xff8cc0,0x8ad8ff,0xffe070,0xb8f090]))),4.5,9,16,.5,1.5]],
  hard:[[()=>deadTree(rnd(5.2,2.6)),5.2,10,11,1,1],[spike,4.6,10,34,.6,1.3],[skull,4.2,7.5,14,.7,1.7]]};
/** Paint for the ground. On Hard, lava shows through cracks beside the path. */
const MAT=[0xf2b4cc,0xa8d4f4,0xf8e2a0,0xb4e4c0]; // a foam play mat
export function groundColor(m,k,a,y,rut,x=0,z=0){const D=MOOD[m];if(m==='baby'&&a<3.7){const i=Math.floor((x+40)/2),j=Math.floor(-z*29/60);return k.setHex(MAT[(i+j*2)%4]).multiplyScalar(.86)}k.setHex(a<3.7?D.path:a<9&&y<1.5&&Math.random()<(m==='easy'?.92:.65)?D.grass:D.rock);if(a<3.7)k.multiplyScalar(rut<.24?.82:1);k.multiplyScalar(rnd(1.07,.93));if(m==='hard'&&a>3.6&&a<8&&Math.random()<.045)k.setRGB(1.5,.045,.004);return k}
/* ---------- the boulder ---------- */
const BALL=[0xf48fb4,0xfff6e6,0x78c0ee,0xf6cf6a,0xfff6e6,0x86d6a0,0xfff6e6].map(h=>new THREE.Color(h)); // on Baby, a beach ball
export function coat(b,m){const g=b.geometry,p=g.attributes.position,v=V(),k=new THREE.Color(),o=b.userData.coats??={medium:g.attributes.color.array.slice()};if(!o[m]){const c=o[m]=new Float32Array(p.count*3),candy=[C(1,.42,.66),C(1,.95,.97),C(.45,.8,1),C(1,.86,.4)];
    for(let i=0;i<p.count;i+=3){const q=rnd(1.08,.92);for(let j=0;j<3;j++){v.fromBufferAttribute(p,i+j).normalize();if(m==='baby'){const s=Math.floor((Math.atan2(v.z,v.y)/6.283+1)*6)%6;k.copy(Math.abs(v.x)>.86?BALL[6]:BALL[s]).multiplyScalar(q*.5+.45)}else if(m==='easy')k.copy(candy[((Math.floor((Math.atan2(v.z,v.x)+v.y*2.2)/6.283*8)%4)+4)%4]).multiplyScalar(q*.95);else{const x=Math.abs(Math.sin(v.x*5+Math.sin(v.y*4)*1.6)*Math.cos(v.z*4+v.y*3))<.075||Math.abs(Math.sin(v.y*6+v.x*3)*Math.sin(v.z*5-v.x*2))<.03;x?k.setRGB(2.1,.1,.008):k.setHex(0x2e2226).multiplyScalar(q)}k.toArray(c,(i+j)*3)}}}
  g.attributes.color.array.set(o[m]);g.attributes.color.needsUpdate=true}
/* ---------- obstacles ---------- */
const toy=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.3}),iron=new THREE.MeshStandardMaterial({vertexColors:true,metalness:.3,roughness:.45});
const caneGeo=(()=>{const g=cane(4.4).scale(1.25,1,1.25);return g})(),trident=mergeGeometries([limb(0x241820,V(0,.9,0),V(0,4.8,0),.07),limb(0x3a2228,V(-.36,.75,0),V(.36,.75,0),.06),...[-.36,0,.36].map(x=>paint(new THREE.ConeGeometry(.12,1.05,5).rotateX(Math.PI).translate(x,.2,0),0xff4a18)),paint(new THREE.TorusGeometry(.14,.05,6,14).rotateX(Math.PI/2).translate(0,1.3,0),0xc01808)].map(ni));
let rat;export function throwable(m){const o=new THREE.Mesh(m==='baby'?rat??=rattle():m==='easy'?caneGeo:trident,m==='hard'?iron:toy);o.castShadow=true;o.scale.set(1.45,1,1.45);return o}
export const ringColor={baby:[1.3,.9,.25],easy:[2.2,.5,1.5],medium:[.25,.9,2.2],hard:[2.6,.35,.08]};
export function arch(m){const g=[];if(m==='baby')return mesh([foam()]);if(m==='easy'){[0xff5a6e,0xffa040,0xffe050,0x60d070,0x50b0ff].forEach((c,i)=>g.push(paint(new THREE.TorusGeometry(.98-i*.1,.06,8,26,Math.PI).scale(1,.92,1),c)));for(const[x,y]of[[-.98,.12],[.98,.12],[0,.95],[-.62,.72],[.62,.72]])g.push(flower(.62).rotateX(.9).translate(x,y-.2,.16))}
  else for(let i=0;i<3;i++){const z=-.22+i*.2,h=rnd(.95,.7),cv=new THREE.CatmullRomCurve3([V(-1.05,-.3,z),V(-.6,h*.8,z),V(rnd(.2,-.2),h,z),V(.6,h*.75,z),V(1.05,-.3,z)]);g.push(paint(new THREE.TubeGeometry(cv,16,.1,6),0x1e1216));for(let j=1;j<9;j++){const p=cv.getPoint(j/9);g.push(paint(new THREE.ConeGeometry(.06,.34,5).translate(0,.17,0).rotateZ(rnd(.9,-.9)).rotateX(rnd(.9,-.9)).translate(p.x,p.y+.05,p.z),j%2?0xff3a14:0x5a1a18))}}
  return mesh(g.map(ni))}
const glow=new THREE.MeshBasicMaterial({color:C(1.9,.05,.03)});
/** Dress a goat or an owl for the mood. */
export function dress(o,type,m){if(m==='medium')return;const add=x=>(type==='goat'?o.userData.head:o.userData.head??o).add(x);
  o.traverse(q=>{if(!q.isMesh||q.userData.dressed)return;q.userData.dressed=1;if(q.material.isMeshBasicMaterial){if(m==='hard'&&q.material.color.r>1)q.material.color.setRGB(1.9,.05,.03);return}q.material=q.material.clone();if(m==='hard')q.material.color.multiply(type==='goat'?C(.16,.13,.15):C(.22,.13,.16));else q.material.color.multiply(type==='goat'?C(1,.86,.94):C(1.25,.95,1.35))});
  if(m==='baby'){const b=bonnet(type==='goat'?.2:.3,pickOf([0xf48fb4,0x78c0ee,0xf6cf6a]),type!=='goat');if(type==='goat'){b.position.set(.14,.22,0);b.rotation.y=Math.PI/2;o.add(mesh([-1,1].map(s=>limb(0x78c0ee,V(-.75,.12,s*.2),V(.75,.12,s*.2),.06)).map(ni)))}add(b);return}
  if(type==='goat'){if(m==='easy'){const ring=[];for(let i=0;i<6;i++){const a=i/6*6.283;ring.push(flower(.42,i%2?0xffffff:0xffd0e8).translate(Math.cos(a)*.17+.04,.22,Math.sin(a)*.17))}add(mesh(ring.map(ni)))}
    else{for(const s of[-1,1]){const e=new THREE.Mesh(new THREE.SphereGeometry(.055,10,8),glow);e.position.set(.24,.26,s*.14);add(e)}add(mesh([-1,1].flatMap(s=>[limb(0x50302c,V(.04,.34,s*.08),V(-.2,.8,s*.24),.07,.05),limb(0x50302c,V(-.2,.8,s*.24),V(.06,1.05,s*.34),.05,.015)]).map(ni)))}}
  else if(m==='easy')add(mesh([paint(new THREE.ConeGeometry(.17,.42,12).translate(0,.42,0),0xff5c9c),ball(0xffe050,.06,0,.64,0)].map(ni)));
  else add(mesh([-1,1].map(s=>limb(0x3a1c1c,V(s*.14,.18,0),V(s*.3,.5,-.04),.06,.012)).map(ni)))}
