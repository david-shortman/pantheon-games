import * as THREE from 'three';
import {MeshSurfaceSampler} from 'three/addons/math/MeshSurfaceSampler.js';
const rnd=(a=1,b=0)=>b+Math.random()*(a-b),V=(x,y,z)=>new THREE.Vector3(x,y,z);
export const ease={io:t=>t<.5?4*t*t*t:1-(-2*t+2)**3/2,out:t=>1-(1-t)**3,in:t=>t*t*t};
export class FX{
  constructor(A){this.A=A;
    this.shards=this.pool(new THREE.TetrahedronGeometry(.11),new THREE.MeshStandardMaterial({roughness:.35,metalness:.25}),420,true);
    this.leaves=this.pool(new THREE.PlaneGeometry(.09,.2),new THREE.MeshStandardMaterial({color:0xffc84e,metalness:.8,roughness:.3,side:THREE.DoubleSide,emissive:0x6a4200}),500,false);
    const N=this.N=900,g=new THREE.BufferGeometry();this.sp=Array.from({length:N},()=>({l:0,p:V(0,-99,0),v:V(0,0,0)}));this.si=0;
    for(const[k,n]of[['position',3],['color',3],['size',1]])g.setAttribute(k,new THREE.BufferAttribute(new Float32Array(N*n),n));
    this.sparks=new THREE.Points(g,new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,uniforms:{px:A.px},
      vertexShader:'attribute vec3 color;attribute float size;uniform float px;varying vec3 c;void main(){c=color;vec4 v=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*v;gl_PointSize=px*size/-v.z;}',
      fragmentShader:'varying vec3 c;void main(){float a=smoothstep(.5,0.,length(gl_PointCoord-.5));gl_FragColor=vec4(c*a,a);}'}));
    this.sparks.frustumCulled=false;A.scene.add(this.sparks);
    this.flashLight=new THREE.PointLight(0xaec4ff,0,14,1.6);A.scene.add(this.flashLight);
    this.kingLight=new THREE.PointLight(0x2f7bff,0,5,1.8);A.scene.add(this.kingLight);
    A.shared=[this.shards.I,this.leaves.I,this.sparks,this.flashLight];
    A.tickers.add(dt=>{this.step(dt)});
  }
  tween(ms,fn,e=ease.io){return new Promise(r=>{const t0=this.A.now();this.A.tickers.add(()=>{const k=Math.min(1,(this.A.now()-t0)/ms);fn(e(k),k);if(k>=1){r();return false}})})}
  wait(ms){return this.tween(ms,()=>{})}
  pool(g,m,n,shadow){const I=new THREE.InstancedMesh(g,m,n);I.frustumCulled=false;I.castShadow=shadow;const z=new THREE.Matrix4().makeScale(0,0,0),w=new THREE.Color(1,1,1);for(let i=0;i<n;i++){I.setMatrixAt(i,z);I.setColorAt(i,w)}this.A.scene.add(I);
    return{I,i:0,n,it:Array.from({length:n},()=>({l:0,p:V(0,0,0),v:V(0,0,0),r:new THREE.Euler(),w:V(0,0,0),s:1}))}}
  step(dt){const o=this._o??=new THREE.Object3D();
    for(const[P,leaf]of[[this.shards,false],[this.leaves,true]]){for(let i=0;i<P.n;i++){const s=P.it[i];if(s.l<=0)continue;s.l-=dt;
        if(leaf){s.v.y=Math.max(s.v.y-dt*2,-1.1);s.v.x+=Math.sin(s.l*3+i)*dt*1.5}else s.v.y-=dt*13;
        s.p.addScaledVector(s.v,dt);const fl=Math.max(Math.abs(s.p.x),Math.abs(s.p.z))<4.9?.05:-.1;
        if(s.p.y<fl){s.p.y=fl;s.v.y*=-.35;s.v.x*=.6;s.v.z*=.6;s.w.multiplyScalar(.5)}
        s.r.x+=s.w.x*dt;s.r.y+=s.w.y*dt;s.r.z+=s.w.z*dt;o.position.copy(s.p);o.rotation.copy(s.r);o.scale.setScalar(s.l<=0?0:s.s*Math.min(1,s.l*2));o.updateMatrix();P.I.setMatrixAt(i,o.matrix)}P.I.instanceMatrix.needsUpdate=true}
    const a=this.sparks.geometry.attributes;for(let i=0;i<this.N;i++){const s=this.sp[i];if(s.l>0){s.l-=dt;s.v.y-=dt*s.g;s.v.multiplyScalar(1-dt*s.d);s.p.addScaledVector(s.v,dt)}
      const k=Math.max(0,s.l/(s.m||1));a.position.setXYZ(i,s.p.x,s.p.y,s.p.z);a.size.setX(i,k?s.s*(s.grow?1.6-k:k):0);if(s.c)a.color.setXYZ(i,s.c[0]*k,s.c[1]*k,s.c[2]*k)}
    a.position.needsUpdate=a.color.needsUpdate=a.size.needsUpdate=true;this.flashLight.intensity*=Math.exp(-dt*7)}
  spark(p,v,o){const s=this.sp[this.si=(this.si+1)%this.N];s.p.copy(p);s.v.copy(v);Object.assign(s,{l:o.l,m:o.l,s:o.s,c:o.c,g:o.g??6,d:o.d??.5,grow:o.grow})}
  burst(p,n,c,{speed=5,up=3,l=.9,s=.12,g=8}={}){for(let i=0;i<n;i++){const a=rnd(6.28),r=rnd(speed,.5);this.spark(p,V(Math.cos(a)*r,rnd(up*2,.5),Math.sin(a)*r),{l:rnd(l,l*.4),s:rnd(s,s*.4),c,g})}}
  dust(p,n=26,power=1){for(let i=0;i<n;i++){const a=i/n*6.28;this.spark(V(p.x+Math.cos(a)*.3,.08,p.z+Math.sin(a)*.3),V(Math.cos(a)*rnd(3,1.5)*power,rnd(.5),Math.sin(a)*rnd(3,1.5)*power),{l:rnd(.8,.4),s:rnd(.55,.25),c:[.2,.16,.1],g:-.2,d:3.5,grow:true})}}
  shatter(p,c,n=80,power=1){const P=this.shards,col=new THREE.Color();for(let i=0;i<n;i++){const k=P.i=(P.i+1)%P.n,s=P.it[k],a=rnd(6.28),r=rnd(3.6,.4)*power;
      s.p.set(p.x+rnd(.2,-.2),rnd(1.3,.1),p.z+rnd(.2,-.2));s.v.set(Math.cos(a)*r,rnd(6,1.5)*power,Math.sin(a)*r);s.w.set(rnd(14,-14),rnd(14,-14),rnd(14,-14));s.l=rnd(2.6,1.2);s.s=rnd(1.5,.35);
      const trim=Math.random()<.2;col.setHex(c==='w'?(trim?0xffc04a:0xf0e8d8):(trim?0xc2401e:0x2a2634));P.I.setColorAt(k,col)}P.I.instanceColor.needsUpdate=true}
  laurels(n=260){const P=this.leaves;for(let i=0;i<n;i++){const s=P.it[P.i=(P.i+1)%P.n];s.p.set(rnd(9,-9),rnd(15,5),rnd(7,-9));s.v.set(rnd(1,-1),rnd(0,-1),rnd(1,-1));s.w.set(rnd(5,-5),rnd(5,-5),rnd(5,-5));s.l=rnd(9,5);s.s=rnd(1.4,.7)}}
  ring(p,color,R=2.6,ms=600){const m=new THREE.Mesh(new THREE.RingGeometry(.82,1,64),new THREE.MeshBasicMaterial({color,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide}));m.rotation.x=-Math.PI/2;m.position.set(p.x,.05,p.z);this.A.scene.add(m);
    return this.tween(ms,(e)=>{m.scale.setScalar(.2+e*R);m.material.opacity=1-e},ease.out).then(()=>{m.removeFromParent();m.geometry.dispose();m.material.dispose()})}
  lightning(p,{hell=false,big=1}={}){ // zeus strikes from the sky; hades erupts from below in crimson
    const col=hell?new THREE.Color(.5,1.7,3.6):new THREE.Color(1.7,2.2,4.2),G=new THREE.Group(),H=hell?9:17;
    const bolt=(a,b,r,d)=>{const pts=[a];const n=Math.max(4,a.distanceTo(b)*1.1|0);for(let i=1;i<n;i++){const t=i/n,j=(1-t*.6)*.75*(d?.5:1);pts.push(a.clone().lerp(b,t).add(V(rnd(j,-j),rnd(.3,-.3),rnd(j,-j))));if(!d&&Math.random()<.38)bolt(pts[i].clone(),pts[i].clone().add(V(rnd(3,-3),-rnd(3,1),rnd(3,-3))),r*.45,1)}pts.push(b);
      const path=new THREE.CurvePath();for(let i=0;i<pts.length-1;i++)path.add(new THREE.LineCurve3(pts[i],pts[i+1]));G.add(new THREE.Mesh(new THREE.TubeGeometry(path,pts.length*3,r,5),mat))};
    const mat=new THREE.MeshBasicMaterial({color:col,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false});
    bolt(V(p.x+rnd(4,-4),H,p.z-rnd(5,1)),V(p.x,0,p.z),.055*big,0);this.A.scene.add(G);
    this.flashLight.color.set(hell?0x3a9cff:0xaec4ff);this.flashLight.position.set(p.x,1.6,p.z);this.flashLight.intensity=85*Math.min(big,1.3);if(!hell)this.A.flash.value=Math.max(this.A.flash.value,.45*big);
    this.A.trauma=Math.min(1,this.A.trauma+.55*big);this.burst(p,70*big,hell?[.2,.8,1.8]:[.7,.95,1.8],{speed:6*big,up:4});this.ring(p,hell?0x3a9cff:0x9db8ff,3*big);
    return this.tween(420,e=>{mat.opacity=1-e},ease.in).then(()=>{G.removeFromParent();G.traverse(o=>o.geometry?.dispose());mat.dispose()})}
  /** Crumble a piece into black dust, crown first: the surface burns away exactly where each grain lifts off. */
  disintegrate(piece,ms=3400){
    const h=piece.userData.h,k={value:-.06},meshes=piece.children.filter(m=>m.isMesh&&!m.userData.rim&&m!==piece.userData.hit),cold=piece.userData.c==='b',old=meshes.map(m=>m.material);
    const thr=p=>{const n=.5+.5*Math.sin(p.x*31+p.y*9)*Math.sin(p.y*27+p.z*11)*Math.sin(p.z*29+p.x*7);return .62*(1-p.y/h)+.16*(p.x+.5)+.22*n};
    for(const m of piece.children)if(m.userData.rim)m.visible=false;
    for(const m of meshes){m.material=m.material.clone();m.material.onBeforeCompile=s=>{s.uniforms.k=k;
      s.vertexShader='varying vec3 vL;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvL=position;');
      s.fragmentShader='uniform float k;varying vec3 vL;\n'+s.fragmentShader.replace('#include <clipping_planes_fragment>',`#include <clipping_planes_fragment>
        float dn=.5+.5*sin(vL.x*31.+vL.y*9.)*sin(vL.y*27.+vL.z*11.)*sin(vL.z*29.+vL.x*7.);
        float dt=.62*(1.-vL.y/${h.toFixed(3)})+.16*(vL.x+.5)+.22*dn-k;if(dt<0.)discard;`)
        .replace('#include <opaque_fragment>',`outgoingLight=mix(vec3(.004),outgoingLight,smoothstep(0.,.22,dt));outgoingLight+=${cold?'vec3(.25,1.1,3.2)':'vec3(3.,.75,.12)'}*smoothstep(.022,0.,dt);\n#include <opaque_fragment>`)};
      m.material.customProgramCacheKey=()=>'dust'+h+cold}
    piece.updateWorldMatrix(true,true);const N=9000,g=new THREE.BufferGeometry(),P=new Float32Array(N*3),D=new Float32Array(N),R=new Float32Array(N*3),v=V(0,0,0);
    const sam=meshes.map(m=>new MeshSurfaceSampler(m).build());
    for(let i=0;i<N;i++){const j=i%5?0:1;sam[j].sample(v);D[i]=thr(v);v.applyMatrix4(meshes[j].matrixWorld);v.toArray(P,i*3);R.set([Math.random(),Math.random(),Math.random()],i*3)}
    g.setAttribute('position',new THREE.BufferAttribute(P,3));g.setAttribute('d',new THREE.BufferAttribute(D,1));g.setAttribute('r',new THREE.BufferAttribute(R,3));
    const T={value:0},life=2.4,dur=ms/1000,mat=new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{T,px:this.A.px},
      vertexShader:`attribute float d;attribute vec3 r;uniform float T,px;varying float a,e;
        void main(){float s=(T-(d+.06)/1.12*${dur.toFixed(2)})/(${life.toFixed(1)}*(.55+.45*r.x));float l=clamp(s,0.,1.),q=l*l*.55+l*.45;vec3 p=position;
          p.x+=q*(1.5+r.y*2.2);p.y+=q*(.25+r.z*1.5);p.z+=q*(r.x-.65)*1.5;
          float w=q*.5;p+=w*vec3(sin(p.y*4.+T*2.6+r.x*3.),sin(p.x*3.+T*2.+r.y*4.)*.7,cos(p.y*3.5+T*2.3+r.z*3.));
          a=s<=0.||s>=1.?0.:1.-smoothstep(.45,1.,l);e=step(.93,r.y)*(1.-l);
          vec4 v=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*v;gl_PointSize=a<=0.?0.:px*(.012+r.z*.03)*(1.-l*.35)/-v.z;}`,
      fragmentShader:`varying float a,e;void main(){float c=smoothstep(.5,.25,length(gl_PointCoord-.5));gl_FragColor=vec4(mix(vec3(.004,.003,.006),${cold?'vec3(.2,.9,2.6)':'vec3(2.2,.55,.08)'},e),c*a*.92);}`});
    const pts=new THREE.Points(g,mat);pts.frustumCulled=false;this.A.scene.add(pts);
    this.tween(ms+life*1000,(_,u)=>{T.value=u*(dur+life);k.value=-.06+T.value/dur*1.12},t=>t).then(()=>{pts.removeFromParent();g.dispose();mat.dispose()});
    return this.wait(ms).then(()=>{piece.removeFromParent();meshes.forEach((m,i)=>{m.material.dispose();m.material=old[i]})})}
  hellfire(p,n=70){for(let i=0;i<n;i++){const a=rnd(6.28),r=rnd(.4);this.spark(V(p.x+Math.cos(a)*r,rnd(.3),p.z+Math.sin(a)*r),V(rnd(.8,-.8),rnd(5,1.5),rnd(.8,-.8)),{l:rnd(1.1,.4),s:rnd(.6,.25),c:[.08,.45,1.1],g:-1.5,d:1.2})}}
}
