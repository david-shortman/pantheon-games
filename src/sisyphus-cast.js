// Everyone on the mountain: Sisyphus (a jointed figure that can come apart), the boulder, Athena's hand, goats, spears and roots.
import * as THREE from 'three';
import {mergeGeometries,mergeVertices} from 'three/addons/utils/BufferGeometryUtils.js';
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),rnd=(a=1,b=0)=>b+Math.random()*(a-b),c3=new THREE.Color();
const mat=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.8}),rock=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.95,flatShading:true});
const paint=(g,hex)=>{g=g.index?g.toNonIndexed():g;for(const k of Object.keys(g.attributes))if(k!=='position'&&k!=='normal')g.deleteAttribute(k);const n=g.attributes.position.count,c=new Float32Array(n*3);c3.setHex(hex);for(let i=0;i<n;i++)c3.toArray(c,i*3);g.setAttribute('color',new THREE.BufferAttribute(c,3));return g};
const ball=(hex,r,x,y,z,sx=1,sy=1,sz=1)=>paint(new THREE.SphereGeometry(r,18,12).scale(sx,sy,sz).translate(x,y,z),hex);
const limb=(hex,a,b,r,r2=r)=>{const d=b.clone().sub(a),g=new THREE.CapsuleGeometry(Math.min(r,r2),d.length(),6,12);const p=g.attributes.position,h=d.length();for(let i=0;i<p.count;i++){const k=THREE.MathUtils.lerp(r,r2,THREE.MathUtils.clamp(p.getY(i)/h+.5,0,1))/Math.min(r,r2);p.setX(i,p.getX(i)*k);p.setZ(i,p.getZ(i)*k)}
  g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0,1,0),d.normalize())).translate((a.x+b.x)/2,(a.y+b.y)/2,(a.z+b.z)/2);return paint(g,hex)};
const cone=(hex,r,h,x,y,z,rx=0,rz=0)=>paint(new THREE.ConeGeometry(r,h,10).rotateX(rx).rotateZ(rz).translate(x,y,z),hex);
const mesh=(list,m=mat)=>{const o=new THREE.Mesh(mergeGeometries(list),m);o.castShadow=true;return o};
const LEATHER=0x6b3d1c,GOLD=0xd8a032;

/** Sisyphus, or (tourist) the visitor you play: sun hat, blue tunic, satchel and a souvenir flag. Faces -z (downhill). Every joint is a Group whose mesh can fly off on its own. */
export class Hero{
  constructor(tourist=false){const[SKIN,CLOTH,TRIM,HAIR]=tourist?[0xb97a4e,0x3f86cc,0xf0d070,0x4a2c18]:[0xc98a5e,0xe9dfc8,0xb5402a,0xd8d2c8];
    const G=this.root=new THREE.Group(),j=this.j={},node=(n,p,x,y,z,list,r)=>{const g=j[n]=new THREE.Group();g.position.set(x,y,z);p.add(g);const m=mesh(list);m.userData.r=r;g.add(m);g.userData.mesh=m;return g};
    const hips=node('hips',G,0,.98,0,[ball(CLOTH,.25,0,-.02,0,1.05,.8,.85),paint(new THREE.CylinderGeometry(.25,.37,.36,20,1,true).translate(0,-.16,0),CLOTH),paint(new THREE.TorusGeometry(.365,.022,6,24).rotateX(Math.PI/2).translate(0,-.33,0),TRIM)],.28);
    const torso=node('torso',hips,0,.06,0,[limb(CLOTH,V(0,.1,0),V(0,.42,0),.24,.28),ball(SKIN,.15,.2,.52,0,1.1,.9,1),ball(CLOTH,.16,-.19,.53,0),limb(TRIM,V(-.2,.66,-.02),V(.22,.1,-.2),.035),limb(TRIM,V(-.2,.66,.02),V(.22,.1,.2),.035),paint(new THREE.TorusGeometry(.262,.035,8,24).rotateX(Math.PI/2).translate(0,.06,0),LEATHER),limb(SKIN,V(0,.6,0),V(0,.72,0),.09),...(tourist?[ball(LEATHER,.16,-.3,.02,.06,.6,1,1.15)]:[])],.32);
    const head=node('head',torso,0,.74,0,[ball(SKIN,.26,0,.2,0,1,1.08,1),ball(HAIR,.275,0,.27,.07,1,.95,.9),...(tourist?[]:[ball(HAIR,.2,0,.05,-.13,1.05,1.1,.75),cone(HAIR,.13,.3,0,-.1,-.17,Math.PI+.25)]),ball(SKIN,.06,0,.19,-.27,.9,1.1,1.1),ball(0x5a1d16,.05,0,.08,-.272,1.5,.7,.5),...[-1,1].flatMap(s=>[ball(SKIN,.06,s*.26,.2,0,.5,1,.8),limb(HAIR,V(s*.05,.34,-.235),V(s*.17,.36,-.2),.026)]),...Array.from({length:tourist?0:14},(_,i)=>{const a=i/14*Math.PI*2;return ball(i%2?GOLD:0x7f9a3a,.05,Math.cos(a)*.275,.37+Math.abs(Math.sin(a))*.02,Math.sin(a)*.275,1,.7,1)})],.27);
    if(tourist){node('hat',head,0,.4,.02,[paint(new THREE.CylinderGeometry(.5,.54,.045,28),0xe3bd6a),ball(0xe9c878,.26,0,.03,0,1,.72,1),paint(new THREE.TorusGeometry(.255,.035,8,28).rotateX(Math.PI/2).translate(0,.05,0),0xb5402a)],.2)}
    this.eyes=[-1,1].map(s=>{const e=new THREE.Group();e.position.set(s*.1,.25,-.225);head.userData.mesh.add(e);e.add(new THREE.Mesh(new THREE.SphereGeometry(.068,16,12),new THREE.MeshStandardMaterial({color:0xfffdf5,roughness:.3})));const p=new THREE.Mesh(new THREE.SphereGeometry(.03,12,8),new THREE.MeshBasicMaterial({color:0x0c0806}));p.position.set(0,0,-.052);e.add(p);return e});
    for(const[s,k]of[[-1,'L'],[1,'R']]){
      const a=node('arm'+k,torso,s*.3,.54,0,[limb(SKIN,V(),V(0,-.3,0),.095,.08)],.13);node('fore'+k,a,0,-.33,0,[...(tourist&&s>0?[limb(LEATHER,V(0,-.28,-.06),V(0,-1.12,-.06),.02),paint(new THREE.BufferGeometry().setAttribute('position',new THREE.Float32BufferAttribute([0,-1.12,-.06,.62,-.92,-.06,0,-.7,-.06, 0,-1.12,-.06,0,-.7,-.06,.62,-.92,-.06],3)).setAttribute('normal',new THREE.Float32BufferAttribute([0,0,1,0,0,1,0,0,1,0,0,-1,0,0,-1,0,0,-1],3)),0xe0402a)]:[]),limb(SKIN,V(),V(0,-.27,0),.078,.06),ball(SKIN,.085,0,-.37,0,.8,1.15,1),paint(new THREE.CylinderGeometry(.082,.072,.11,14).translate(0,-.22,0),LEATHER)],.13);
      const l=node('leg'+k,hips,s*.14,-.08,0,[limb(SKIN,V(),V(0,-.4,0),.125,.095)],.16);const q=node('shin'+k,l,0,-.43,0,[limb(SKIN,V(),V(0,-.36,0),.095,.062),limb(LEATHER,V(-.05,-.2,-.07),V(.05,-.12,-.08),.014),limb(LEATHER,V(.05,-.2,-.07),V(-.05,-.12,-.08),.014)],.15);
      node('foot'+k,q,0,-.43,0,[limb(SKIN,V(0,.01,.05),V(0,-.01,-.16),.06,.052),paint(new THREE.BoxGeometry(.15,.04,.36).translate(0,-.055,-.06),LEATHER)],.12)}
    this.cur={};this.ph=0;G.traverse(o=>{if(o.isMesh)o.castShadow=true})}
  /** Ease every joint toward a pose. Positive limb angles swing forward. */
  pose(p,dt,rate=16){const k=1-Math.exp(-dt*rate),J=this.j,c=this.cur,get=(n,d=0)=>c[n]=(c[n]??d)+((p[n]??d)-(c[n]??d))*k;
    J.hips.position.y=get('y',.98);J.hips.rotation.set(get('tilt'),get('twist'),get('roll'));J.torso.rotation.x=get('lean');J.torso.rotation.y=get('turn');J.head.rotation.set(get('nod'),get('look'),get('cock'));
    for(const s of['L','R']){const m=s==='L'?-1:1;J['arm'+s].rotation.set(get('a'+s),0,m*get('w'+s,.12));J['fore'+s].rotation.x=get('e'+s,.2);J['leg'+s].rotation.set(get('l'+s),0,m*get('s'+s,.03));J['shin'+s].rotation.x=get('k'+s);J['foot'+s].rotation.x=get('f'+s)}
    const w=get('wide',1);for(const e of this.eyes)e.scale.setScalar(w)}
  run(dt,speed,panic){this.ph+=dt*(9+speed*.45);const a=Math.sin(this.ph),b=-a,up=x=>-.35-1.35*Math.max(0,x);const c=Math.cos(this.ph);
    this.pose({y:.97+Math.abs(c)*.09,lean:-.22,twist:a*.12,turn:-a*.3,nod:.1,lL:a*1.05+.15,lR:b*1.05+.15,kL:up(c),kR:up(-c),fL:a*.3,fR:b*.3,
      ...(panic?{aL:2.75+Math.sin(this.ph*1.3)*.6,aR:2.75+Math.cos(this.ph*1.5)*.6,wL:.5+Math.sin(this.ph*.9)*.3,wR:.5+Math.cos(this.ph*.8)*.3,eL:.5,eR:.5,wide:1.5}:{aL:b*1.15,aR:a*1.15,eL:1.5,eR:1.5,wide:1})},dt,40)}
  /** Detach all the meshes into `into`, keeping their place, and return them as loose parts. */
  burst(into){const out=[];this.root.updateWorldMatrix(true,true);for(const[n,g]of Object.entries(this.j)){const m=g.userData.mesh;into.attach(m);m.userData.name=n;out.push(m)}this.root.removeFromParent();return out}
}
export function boulder(r){const g=new THREE.IcosahedronGeometry(1,9),p=g.attributes.position,v=V(),c=new Float32Array(p.count*3),dir=Array.from({length:26},()=>V(rnd(1,-1),rnd(1,-1),rnd(1,-1)).normalize());
  const surf=v=>{let h=1.04;for(const d of dir)h=Math.min(h,.93/Math.max(.2,v.dot(d)));return(Math.max(h,.9)+.018*Math.sin(v.x*13+v.y*7)*Math.sin(v.z*11+v.y*5))*r};
  for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i);v.multiplyScalar(surf(v));p.setXYZ(i,v.x,v.y,v.z)} // flat-cut facets, like worked stone
  for(let i=0;i<p.count;i+=3){const q=rnd(1.08,.9);for(let k=0;k<3;k++){v.fromBufferAttribute(p,i+k).normalize();const crack=Math.abs(Math.sin(v.x*5+Math.sin(v.y*4)*1.6)*Math.cos(v.z*4+v.y*3))<.05?.35:1;c3.setHex(0x8d8073).multiplyScalar(q*crack).toArray(c,(i+k)*3)}}
  g.setAttribute('color',new THREE.BufferAttribute(c,3));g.computeVertexNormals();const m=new THREE.Mesh(g,rock);m.castShadow=m.receiveShadow=true;m.userData.surf=surf;return m}
/** Sisyphus rolled flat and wrapped around the boulder's -z face, arms and legs out like a star. Googly eyes stay round. */
export function pancake(rock,r,S=1.5){const h=new Hero(),v=V(),list=[],src=[],eyes=[];h.pose({y:.98,aL:0,aR:0,wL:2.05,wR:1.9,eL:0,eR:0,sL:.75,sR:.62,cock:.22,kL:0,kR:0},9,9);h.root.updateWorldMatrix(true,true);
  const wrap=(v,lift)=>{const a=v.x*S/r,b=(v.y-1.02)*S/r,t=lift??.05+Math.max(0,.34-v.z)*.26;v.set(Math.sin(a)*Math.cos(b),Math.sin(b),-Math.cos(a)*Math.cos(b));return v.multiplyScalar(rock.userData.surf(v)+t)};
  for(const e of h.eyes)eyes.push(wrap(e.getWorldPosition(V()),.2));
  for(const[n,g]of Object.entries(h.j)){const raw=g.userData.mesh.geometry.attributes.position;for(let i=0;i<raw.count;i++)src.push([n,i]);const q=g.userData.mesh.geometry.clone().applyMatrix4(g.userData.mesh.matrixWorld),p=q.attributes.position;for(let i=0;i<p.count;i++){wrap(v.fromBufferAttribute(p,i));p.setXYZ(i,v.x,v.y,v.z)}q.deleteAttribute('normal');list.push(q)}
  const g=mergeVertices(mergeGeometries(list),.002);g.computeVertexNormals();const m=new THREE.Mesh(g,mat);m.castShadow=m.receiveShadow=true;
  m.userData.pupils=eyes.map((p,i)=>{const e=new THREE.Group();e.position.copy(p);e.lookAt(p.clone().multiplyScalar(2));const w=new THREE.Mesh(new THREE.SphereGeometry(.17,18,12).scale(1,1,.6),new THREE.MeshStandardMaterial({color:0xfffdf5,roughness:.3}));w.scale.setScalar(i?1:1.22);const k=new THREE.Mesh(new THREE.SphereGeometry(.065,12,8).scale(1,1,.5),new THREE.MeshBasicMaterial({color:0x0c0806}));k.position.z=.1;e.add(w,k);m.add(e);return k});
  // morphing: every point remembers which joint it came from, so a live Sisyphus can be flattened (or peeled off) from whatever pose he is in
  const N=g.attributes.position.count,to=g.attributes.position.array.slice(),from=new Float32Array(N*3),late=new Float32Array(N),own=new Array(N),ix=g.index.array;for(let i=0;i<ix.length;i++)own[ix[i]]=src[i];
  for(let i=0;i<N;i++){v.fromArray(to,i*3);late[i]=Math.min(1,Math.hypot(v.x,v.y)/(r*.85))*.22} // the trunk goes first, hands and feet slap down last
  const eyeTo=eyes.map(p=>p.clone()),eyeFrom=eyes.map(()=>V()),groups=m.userData.pupils.map(k=>k.parent),inv=new THREE.Matrix4(),mx={};
  m.userData.capture=hero=>{hero.root.updateWorldMatrix(true,true);rock.updateWorldMatrix(true,false);inv.copy(rock.matrixWorld).invert();for(const n in hero.j)mx[n]=inv.clone().multiply(hero.j[n].userData.mesh.matrixWorld);for(let i=0;i<N;i++){const[n,k]=own[i];v.fromBufferAttribute(hero.j[n].userData.mesh.geometry.attributes.position,k).applyMatrix4(mx[n]).toArray(from,i*3)}hero.eyes.forEach((e,i)=>e.getWorldPosition(eyeFrom[i]).applyMatrix4(inv))};
  const spring=x=>x<=0?0:x>=1?1:1+2.1*(x-1)**3+1.1*(x-1)**2; // a small overshoot, like wet dough
  m.userData.morph=(k,soft)=>{const a=g.attributes.position.array,f=soft?x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)}:spring;for(let i=0;i<N;i++){const u=f((k-late[i])/(1-.22));for(let c=i*3;c<i*3+3;c++)a[c]=from[c]+(to[c]-from[c])*u}g.attributes.position.needsUpdate=true;g.computeVertexNormals();groups.forEach((e,i)=>{const u=f((k-Math.min(1,Math.hypot(eyeTo[i].x,eyeTo[i].y)/(r*.85))*.22)/(1-.22));e.position.lerpVectors(eyeFrom[i],eyeTo[i],u);e.scale.setScalar(.4+.6*u)})};
  m.userData.settle=()=>{g.attributes.position.array.set(to);g.attributes.position.needsUpdate=true;g.computeVertexNormals();groups.forEach((e,i)=>{e.position.copy(eyeTo[i]);e.scale.setScalar(1)})};
  m.frustumCulled=false;return m}
/** A colossal ivory hand, index finger cocked behind the thumb. */
export function hand(){const I=0xe8d8b8,G=new THREE.Group();
  G.add(mesh([ball(I,.5,0,0,0,1,.62,1.12),limb(I,V(0,0,.4),V(0,.1,2.6),.3,.42),paint(new THREE.TorusGeometry(.4,.09,10,32).translate(0,.04,1.35),GOLD),paint(new THREE.TorusGeometry(.42,.05,10,32).translate(0,.05,1.6),GOLD),
    ...[.12,-.1,-.32].flatMap((x,i)=>[limb(I,V(x,.12,-.42),V(x,-.12,-.8+i*.06),.125,.115),limb(I,V(x,-.12,-.8+i*.06),V(x,-.36,-.42),.115,.1)]),limb(I,V(.48,-.12,-.1),V(.42,-.2,-.62),.15,.12),limb(I,V(.42,-.2,-.62),V(.3,-.16,-.9),.12,.1)]));
  const f=new THREE.Group(),t=new THREE.Group();f.position.set(.36,.14,-.42);f.add(mesh([limb(I,V(),V(0,0,-.48),.135,.12)]));t.position.z=-.5;t.add(mesh([limb(I,V(),V(0,0,-.42),.118,.085),ball(0xf6e6d0,.06,0,.06,-.46,1,.5,1.3)]));f.add(t);G.add(f);
  G.userData.cock=k=>{f.rotation.x=-1.25*k+.12*(1-k);t.rotation.x=-1.9*k};G.userData.cock(1);return G}
export function goat(){const W=0xf1ebdf,D=0x6f6258,G=new THREE.Group(),H=new THREE.Group();
  G.add(mesh([ball(W,.36,0,.78,0,1.5,1,.95),...Array.from({length:9},(_,i)=>ball(W,.17,-.4+i*.1,.78+Math.sin(i*2.4)*.16,(i%2?1:-1)*.24)),...[[-.34,.18],[-.34,-.18],[.32,.18],[.32,-.18]].flatMap(([x,z])=>[limb(W,V(x,.6,z),V(x,.2,z),.075,.055),limb(D,V(x,.16,z),V(x,.06,z),.06,.07)]),ball(W,.1,-.6,.95,0,1.2,.8,.7)]));
  H.position.set(.5,1.02,0);H.add(mesh([limb(W,V(-.12,-.12,0),V(.06,.12,0),.16,.13),ball(W,.18,.14,.2,0,1.25,.95,.85),ball(0xd9b8a4,.1,.34,.13,0,1,.85,1),cone(W,.06,.24,.26,-.06,0,Math.PI),...[-1,1].flatMap(s=>[limb(D,V(.06,.34,s*.07),V(-.08,.56,s*.1),.05,.035),limb(D,V(-.08,.56,s*.1),V(-.26,.6,s*.13),.035,.015),ball(W,.08,.02,.22,s*.2,.6,.5,1.5),ball(0xe8b828,.038,.22,.26,s*.135),ball(0x0a0806,.02,.235,.26,s*.165)])]));G.add(H);G.userData.head=H;return G}
const spearGeo=mergeGeometries([limb(GOLD,V(0,.2,0),V(0,4.6,0),.075),paint(new THREE.ConeGeometry(.2,.9,4).rotateX(Math.PI).translate(0,.1,0),0xfff0c0),paint(new THREE.TorusGeometry(.12,.05,8,16).rotateX(Math.PI/2).translate(0,.6,0),0x3a78d8),...[0,1,2].map(i=>paint(new THREE.BoxGeometry(.02,.6,.16).translate(0,4.4,.13).rotateY(i*2.094),0x3a78d8))]);
const spearMat=new THREE.MeshStandardMaterial({vertexColors:true,metalness:.35,roughness:.4,emissive:0x6a4a10,emissiveIntensity:.7});
export function spear(){const m=new THREE.Mesh(spearGeo,spearMat);m.castShadow=true;m.scale.set(1.5,1,1.5);return m}
export function root(){const list=[],B=0x6a4424,leaf=[0x8fae4a,0xa9c060,0x6d8d38];for(let i=0;i<4;i++){const z=-.28+i*.19,h=rnd(.95,.6),w=rnd(1.12,.95),cv=new THREE.CatmullRomCurve3([V(-w,-.3,z),V(-w*.6,h*.75,z+rnd(.15,-.15)),V(rnd(.2,-.2),h,z),V(w*.55,h*.65,z+rnd(.15,-.15)),V(w,-.3,z)]);list.push(paint(new THREE.TubeGeometry(cv,18,rnd(.14,.09),7),i%2?B:0x835833));
    for(let k=0;k<9;k++){const p=cv.getPoint(rnd(.9,.1));list.push(paint(new THREE.SphereGeometry(.13,6,5).scale(1.5,.35,.7).rotateY(rnd(6)).rotateZ(rnd(1,-1)).translate(p.x,p.y+.12,p.z),leaf[k%3]))}}
  return mesh(list)}
/** Wings for the academy owl. */
export function wings(o){const m=new THREE.MeshStandardMaterial({color:0xb39a74,roughness:.9,side:THREE.DoubleSide});return o.userData.wings=[-1,1].map(s=>{const g=new THREE.Group(),sh=new THREE.Shape();sh.moveTo(0,.16);sh.quadraticCurveTo(.5,.42,1.15,.1);[[1.0,-.02],[.95,-.2],[.78,-.12],[.7,-.32],[.5,-.2],[.4,-.38],[0,-.2]].forEach(p=>sh.lineTo(...p));const w=new THREE.Mesh(new THREE.ShapeGeometry(sh).rotateX(-Math.PI/2).scale(s,1,1),m);w.castShadow=true;g.position.set(s*.2,.5,-.05);g.add(w);o.add(g);return g})}
export {rock,mat,paint,ball,limb,mesh};
