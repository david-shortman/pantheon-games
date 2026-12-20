// A true 24-sided die: 24 identical kite faces (a deltoidal icositetrahedron), opposite faces adding to 25.
// The number is drawn first, from the system's secure random source. The tumble is simulated honestly, and then the numbering is
// turned by one of the solid's 24 symmetries so that the face that came up carries the drawn number.
import * as THREE from 'three';
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),S2=Math.SQRT2,rnd=(a,b)=>a+Math.random()*(b-a);
export const RADIUS=2.1;
/* faces: normals are every arrangement of (±1,±1,±(1+√2)) */
const faces=[];for(let ax=0;ax<3;ax++)for(const s of[1,-1])for(const p of[1,-1])for(const q of[1,-1]){const D=RADIUS*(1+S2),a=D/(1+S2),b=D/(2+S2),c=D/(3+S2),m=(x,y,z)=>{const v=[0,0,0];v[ax]=x*s;v[(ax+1)%3]=y*p;v[(ax+2)%3]=z*q;return V(...v)};faces.push({n:m(1+S2,1,1).normalize(),v:[m(a,0,0),m(b,b,0),m(c,c,c),m(b,0,b)],flip:s*p*q<0})}
const corners=[];for(const f of faces)for(const v of f.v)if(!corners.some(c=>c.distanceTo(v)<1e-4))corners.push(v);
const opposite=i=>faces.findIndex(f=>f.n.dot(faces[i].n)<-.9999);
export const label=new Array(24);{const order=[0,13,6,19,10,3,16,21,8,1,14,23,4,11,18,7,20,2,9,15,22,5,12,17];let k=1;for(const i of order)if(label[i]===undefined){const hi=k%2===0;label[i]=hi?25-k:k;label[opposite(i)]=hi?k:25-k;k++}}
/* the 24 turns that leave the solid looking the same */
const turns=[];for(const p of[[0,1,2],[1,2,0],[2,0,1],[0,2,1],[2,1,0],[1,0,2]])for(let s=0;s<8;s++){const e=[0,0,0,0,0,0,0,0,0];p.forEach((c,r)=>e[r*3+c]=s>>r&1?-1:1);const m=new THREE.Matrix4().set(e[0],e[1],e[2],0,e[3],e[4],e[5],0,e[6],e[7],e[8],0,0,0,0,1);if(m.determinant()>.5)turns.push(new THREE.Quaternion().setFromRotationMatrix(m))}
export function draw(){const a=new Uint32Array(1),lim=Math.floor(2**32/24)*24;do crypto.getRandomValues(a);while(a[0]>=lim);return a[0]%24+1}

/** The die itself: veined marble, gilded edges and numerals. Origin at its centre. */
export function makeDie(gold){const cell=256,c=document.createElement('canvas');c.width=cell*6;c.height=cell*4;const g=c.getContext('2d');g.fillStyle='#e9e2d6';g.fillRect(0,0,c.width,c.height);
  for(let i=0;i<150;i++){let x=rnd(0,c.width),y=rnd(0,c.height),a=rnd(0,6.3);g.strokeStyle=i%5?'#8f8a92':'#b08a4a';g.globalAlpha=rnd(.06,.42);g.lineWidth=rnd(.6,4.5);g.beginPath();g.moveTo(x,y);for(let k=0;k<12;k++){a+=rnd(-.6,.6);x+=Math.cos(a)*34;y+=Math.sin(a)*34;g.lineTo(x,y)}g.stroke()}g.globalAlpha=1;
  const pos=[],uv=[],nor=[];faces.forEach((f,i)=>{const[A,B,C,D]=f.v,mid=V().add(A).add(B).add(C).add(D).multiplyScalar(.25),up=A.clone().sub(C).normalize(),right=up.clone().cross(f.n).normalize(),cx=(i%6+.5)*cell,cy=(Math.floor(i/6)+.5)*cell,sc=cell/(RADIUS*1.16);f.up=up;f.mid=mid;
    const n=String(label[i]);g.font='900 112px Cinzel';g.textAlign='center';g.textBaseline='middle';const ty=cy+14;g.fillStyle='#fffaf0';g.fillText(n,cx+2.5,ty+3);g.fillStyle='#5a3a10';g.fillText(n,cx-1.5,ty-2);g.fillStyle='#b07a1e';g.fillText(n,cx,ty);if(n==='6'||n==='9')g.fillRect(cx-26,ty+48,52,9);
    const at=v=>{const d=v.clone().sub(mid);return[(cx+d.dot(right)*sc)/c.width,1-(cy-d.dot(up)*sc)/c.height]};for(const t of f.flip?[[0,2,1],[0,3,2]]:[[0,1,2],[0,2,3]])for(const k of t){const v=f.v[k];pos.push(v.x,v.y,v.z);uv.push(...at(v));nor.push(f.n.x,f.n.y,f.n.z)}});
  const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));geo.setAttribute('normal',new THREE.Float32BufferAttribute(nor,3));geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
  const map=new THREE.CanvasTexture(c);map.colorSpace=THREE.SRGBColorSpace;map.anisotropy=8;const G=new THREE.Group(),m=new THREE.Mesh(geo,new THREE.MeshStandardMaterial({map,roughness:.3,envMapIntensity:1.3}));m.castShadow=m.receiveShadow=true;G.add(m);
  const seen=new Set(),o=new THREE.Object3D(),E=[];for(const f of faces)for(let k=0;k<4;k++){const a=f.v[k],b=f.v[(k+1)%4],mid=a.clone().add(b),key=[mid.x,mid.y,mid.z].map(v=>v.toFixed(2)).join();if(!seen.has(key)){seen.add(key);E.push([a,b])}}
  const I=new THREE.InstancedMesh(new THREE.CylinderGeometry(.034,.034,1,8),gold,E.length),K=new THREE.InstancedMesh(new THREE.SphereGeometry(.062,12,10),gold,corners.length);E.forEach(([a,b],i)=>{o.position.copy(a).add(b).multiplyScalar(.5);o.quaternion.setFromUnitVectors(V(0,1,0),b.clone().sub(a).normalize());o.scale.set(1,a.distanceTo(b),1);o.updateMatrix();I.setMatrixAt(i,o.matrix)});corners.forEach((v,i)=>{o.position.copy(v);o.scale.setScalar(1);o.updateMatrix();K.setMatrixAt(i,o.matrix)});I.castShadow=true;I.frustumCulled=K.frustumCulled=false;G.add(I,K);
  // one kite that lights up over the winning face
  const win=new THREE.Mesh(new THREE.BufferGeometry(),new THREE.MeshBasicMaterial({color:new THREE.Color(1.7,1.05,.3),transparent:true,opacity:0,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending}));G.add(win);G.userData={win,light(i){const f=faces[i],q=f.v.map(v=>v.clone().addScaledVector(f.n,.012));win.geometry.dispose();win.geometry=new THREE.BufferGeometry().setFromPoints([q[0],q[1],q[2],q[0],q[2],q[3]])}};return G}

/* ---------- the tumble ---------- */
const STEP=1/480,OUT=1/120,I0=.4*RADIUS*RADIUS*.8;
/** Drop the die from `h` and let it come to rest on a flat floor, inside a circle. Returns frames at 120 Hz and the knocks. */
function tumble(h,ring){const p=V(rnd(-.5,.5),h,rnd(-.6,.6)),a=rnd(0,6.283),v=V(Math.cos(a)*rnd(2.6,4.4),-7,Math.sin(a)*rnd(2,3.4)),w=V(rnd(-1,1),rnd(-.5,.5),rnd(-1,1)).normalize().multiplyScalar(rnd(7,11)),q=new THREE.Quaternion(Math.random()-.5,Math.random()-.5,Math.random()-.5,Math.random()-.5).normalize(),dq=new THREE.Quaternion();
  const frames=[],knocks=[],r=V(),u=V(),t=V(),imp=V(),c=V();let still=0,last=-1;for(let n=0;n<480*9;n++){v.y-=24*STEP;p.addScaledVector(v,STEP);const s=w.length();if(s>1e-6){dq.setFromAxisAngle(c.copy(w).divideScalar(s),s*STEP);q.premultiply(dq).normalize()}
    let deep=0,hard=0;for(let k=0;k<3;k++)for(const C of corners){r.copy(C).applyQuaternion(q);const y=p.y+r.y;if(y>=.002)continue;deep=Math.min(deep,y);u.copy(w).cross(r).add(v);if(u.y>=0)continue;const hit=-u.y,e=hit>1.2?.36:0,kn=1+(r.x*r.x+r.z*r.z)/I0,j=(1+e)*hit/kn;hard=Math.max(hard,hit);v.y+=j;w.add(c.copy(r).cross(t.set(0,j/I0,0)));
      u.copy(w).cross(r).add(v);t.set(-u.x,0,-u.z);const sl=t.length();if(sl>1e-5){t.divideScalar(sl);c.copy(r).cross(t);const f=Math.min(.5*j,sl/(1+c.lengthSq()/I0));v.addScaledVector(t,f);w.add(c.copy(r).cross(imp.copy(t).multiplyScalar(f/I0)))}}
    if(deep<0)p.y-=deep*.6;const d=Math.hypot(p.x,p.z);if(d>ring){const nx=p.x/d,nz=p.z/d,vn=v.x*nx+v.z*nz;if(vn>0){v.x-=1.5*vn*nx;v.z-=1.5*vn*nz}p.x=nx*ring;p.z=nz*ring}
    if(hard>1.4&&n*STEP-last>.07){last=n*STEP;knocks.push({t:last,v:hard,x:p.x,z:p.z})}if(p.y<RADIUS*1.2){w.multiplyScalar(1-STEP*.35);v.x*=1-STEP*.25;v.z*=1-STEP*.25}
    if(n%4===0)frames.push([p.x,p.y,p.z,q.x,q.y,q.z,q.w]);if(v.lengthSq()<.012&&w.lengthSq()<.02){if((still+=STEP)>.2)break}else still=0}
  let top=0,best=-2;faces.forEach((f,i)=>{const y=r.copy(f.n).applyQuaternion(q).y;if(y>best){best=y;top=i}});return{frames,knocks,top,flat:best,still:still>.2}}
/** A complete roll: the drawn number, the motion, and how the numbering must be turned. */
export function roll(h=19,ring=2.9,n=draw()){let T;for(let i=0;i<60;i++){T=tumble(h,ring);if(T.still&&T.flat>.9985&&T.frames.length>260&&T.frames.length<760)break}
  const from=faces[label.indexOf(n)].n,to=faces[T.top].n,v=V(),fix=turns.find(q=>v.copy(from).applyQuaternion(q).dot(to)>.9999);return{n,...T,fix,face:label.indexOf(n)}}
export {faces,turns,tumble,OUT};
