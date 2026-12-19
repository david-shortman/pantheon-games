// The naos: a two-storey Doric hall with coffered ceiling, galleries, reflecting pool and Athena Parthenos.
import * as THREE from 'three';
const rnd=(a=1,b=0)=>b+Math.random()*(a-b),TAU=Math.PI*2;
export const H={x:13.6,wall:20.5,z0:24,z1:-33,floor:-.9,t1:8.6,g:9.9,t2:17.2,top:19.6}; // colonnade x, wall x, z extents, tier heights
function tex(w,h,draw,rx=1,ry=1){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(rx,ry);return t}
const key=(g,W,H,y,k,col,lw)=>{g.strokeStyle=col;g.lineWidth=lw;for(let x=0;x<W;x+=k){const q=k/5;g.beginPath();g.moveTo(x,y+4*q);g.lineTo(x,y);g.lineTo(x+4*q,y);g.lineTo(x+4*q,y+3*q);g.lineTo(x+2*q,y+3*q);g.lineTo(x+2*q,y+1.7*q);g.moveTo(x,y+4*q);g.lineTo(x+k,y+4*q);g.stroke()}};
export class Hall{
  constructor(A){this.A=A;const S=A.scene,L=o=>new THREE.MeshLambertMaterial(o),gold=A.gold;
    const marble=this.marble=L({color:0xb5a68a}),dark=L({color:0x6e5f4c}),len=H.z0-H.z1,mid=(H.z0+H.z1)/2;
    const add=(g,m,x=0,y=0,z=0,p=S)=>{const o=new THREE.Mesh(g,m);o.position.set(x,y,z);p.add(o);return o},box=(w,h,d,m,x,y,z)=>add(new THREE.BoxGeometry(w,h,d),m,x,y,z);
    // floor: honed two-tone marble
    const ft=tex(512,512,(g,W)=>{for(let i=0;i<4;i++){const x=i%2*256,y=(i>>1)*256,d=(i%2)^(i>>1);g.fillStyle=d?'#6d5c48':'#8f7d63';g.fillRect(x,y,256,256);g.strokeStyle=d?'#4f4233':'#ab987a';for(let k=0;k<9;k++){g.globalAlpha=rnd(.5,.1);g.lineWidth=rnd(3,.6);g.beginPath();let a=x+rnd(256),b=y+rnd(256);g.moveTo(a,b);for(let j=0;j<5;j++)g.lineTo(a=Math.min(x+254,Math.max(x+2,a+rnd(50,-50))),b=Math.min(y+254,Math.max(y+2,b+rnd(50,-50))));g.stroke()}g.globalAlpha=1;g.strokeStyle='#2c2219';g.lineWidth=4;g.strokeRect(x,y,256,256)}},8.2,11.4);
    const f=add(new THREE.PlaneGeometry(H.wall*2,len),L({map:ft}),0,H.floor,mid);f.rotation.x=-Math.PI/2;f.receiveShadow=true;
    // coffered ceiling: lapis panels with gold stars
    const ct=tex(256,256,(g)=>{g.fillStyle='#5d4a34';g.fillRect(0,0,256,256);for(const[i,c]of[[16,'#3a2c1d'],[30,'#8a6a34'],[40,'#2a2016'],[54,'#12264a']]){g.fillStyle=c;g.fillRect(i,i,256-2*i,256-2*i)}g.fillStyle='#e8b850';g.beginPath();for(let i=0;i<16;i++){const r=i%2?14:44,a=i/16*TAU;g.lineTo(128+Math.cos(a)*r,128+Math.sin(a)*r)}g.fill()},14,19);
    const c=add(new THREE.PlaneGeometry(H.wall*2,len),new THREE.MeshLambertMaterial({map:ct,emissive:0xffffff,emissiveMap:ct,emissiveIntensity:.22}),0,H.top,mid);c.rotation.x=Math.PI/2;
    for(let z=H.z1+3;z<H.z0;z+=6)box(H.x*2,.7,.6,dark,0,H.top-.35,z);
    // walls: painted bands over warm stone
    const wt=tex(1024,1024,(g,W,h)=>{g.fillStyle='#6a5136';g.fillRect(0,0,W,h);g.strokeStyle='rgba(30,18,8,.4)';g.lineWidth=3;for(let r=0;r<12;r++)for(let i=0;i<5;i++)g.strokeRect((i+(r%2)*.5)*W/5-W/10,r*h/12,W/5,h/12);g.fillStyle='#173a4a';g.fillRect(0,60,W,120);g.fillRect(0,520,W,100);key(g,W,h,80,80,'#d9a13b',7);key(g,W,h,538,64,'#d9a13b',6)},7,1);
    for(const s of[-1,1]){const w=add(new THREE.PlaneGeometry(len,H.top-H.floor),L({map:wt}),s*H.wall,(H.top+H.floor)/2,mid);w.rotation.y=-s*Math.PI/2}
    const bt=wt.clone();bt.repeat.set(5,1);for(const[z,r]of[[H.z1,0],[H.z0,Math.PI]]){const w=add(new THREE.PlaneGeometry(H.wall*2,H.top-H.floor),L({map:bt}),0,(H.top+H.floor)/2,z);w.rotation.y=r}
    // colonnades, two storeys down each side and across the far end behind the statue
    const spots=[];for(let z=H.z1+4;z<=H.z0-2;z+=4.4)for(const s of[-1,1])spots.push([s*H.x,z]);for(const x of[-9,-4.5,4.5,9])spots.push([x,H.z1+2.2]);
    const tier=(y0,y1,r)=>{const h=y1-y0,sh=new THREE.CylinderGeometry(r*.8,r,h-1,48,5),p=sh.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i),k=1-.085*Math.abs(Math.cos(Math.atan2(z,x)*8));p.setX(i,x*k);p.setZ(i,z*k)}sh.computeVertexNormals();
      for(const[g,y,m]of[[sh,y0+h/2-.25,marble],[new THREE.CylinderGeometry(r*1.4,r*.84,.42,28),y1-.54,marble],[new THREE.BoxGeometry(r*3,.36,r*3),y1-.16,marble],[new THREE.CylinderGeometry(r*1.25,r*1.35,.4,32),y0+.15,marble],[new THREE.TorusGeometry(r*.87,.045,6,32).rotateX(Math.PI/2),y1-.82,gold]]){const I=new THREE.InstancedMesh(g,m,spots.length),o=new THREE.Object3D();spots.forEach(([x,z],i)=>{o.position.set(x,y,z);o.updateMatrix();I.setMatrixAt(i,o.matrix)});S.add(I)}};
    tier(H.floor,H.t1,.82);tier(H.g,H.t2,.58);
    // architraves and gallery floors, with a gilded key frieze facing the hall
    const fr=tex(512,128,(g,W,h)=>{g.fillStyle='#173a4a';g.fillRect(0,0,W,h);g.fillStyle='#d9a13b';g.fillRect(0,0,W,9);g.fillRect(0,h-9,W,9);key(g,W,h,30,85.333,'#e7b04a',8)},16,1);
    for(const[y0,y1]of[[H.t1,H.g],[H.t2,H.t2+1.2]]){for(const s of[-1,1]){box(2,y1-y0,len,marble,s*H.x,(y0+y1)/2,mid);const p=add(new THREE.PlaneGeometry(len,(y1-y0)*.72),L({map:fr,emissive:0xffffff,emissiveMap:fr,emissiveIntensity:.16}),s*(H.x-1.06),(y0+y1)/2,mid);p.rotation.y=-s*Math.PI/2;
        if(y0===H.t1)box(H.wall-H.x,.4,len,dark,s*(H.x+H.wall)/2,y1-.2,mid)}
      box(H.x*2,y1-y0,2,marble,0,(y0+y1)/2,H.z1+2.2);const q=add(new THREE.PlaneGeometry(H.x*2-2,(y1-y0)*.72),L({map:fr,emissive:0xffffff,emissiveMap:fr,emissiveIntensity:.16}),0,(y0+y1)/2,H.z1+3.27)}
    for(const s of[-1,1])for(let r=0;r<4;r++)for(const y of[H.floor,H.g])box(1.35,.5+r*.62,len-4,dark,s*(15.4+r*1.35),y+(.5+r*.62)/2,mid); // risers
    // low bookcases between the ground columns, tall ones beside the statue
    const rack=(rx,ry)=>tex(1024,512,(g,W,h)=>{g.fillStyle='#2f1d10';g.fillRect(0,0,W,h);const s=W/8;for(let r=0;r<4;r++)for(let i=0;i<8;i++){const x=i*s,y=r*s;g.fillStyle='#120b06';g.fillRect(x+6,y+6,s-12,s-12);
      if((i*7+r*5)%3){let bx=x+10;while(bx<x+s-28){const w=rnd(22,12),q=rnd(100,70);g.fillStyle=['#5e2f24','#2f5a56','#7a6228','#39365e','#4a4034'][Math.random()*5|0];g.fillRect(bx,y+s-8-q,w,q);g.fillStyle='#c79c45';g.fillRect(bx,y+s-q+6,w,4);bx+=w+2}}
      else for(let k=0;k<9;k++){const px=x+rnd(s-28,28),py=y+s-24-rnd(62),q=rnd(17,12);g.fillStyle='#bca674';g.beginPath();g.arc(px,py,q,0,TAU);g.fill();g.strokeStyle='#5e4a2a';g.lineWidth=3;for(const z of[q,q*.5]){g.beginPath();g.arc(px,py,z,0,TAU);g.stroke()}}}},rx,ry);
    const low=L({map:rack(11,.5)}),wood=L({color:0x4a2c17});for(const s of[-1,1]){const p=add(new THREE.PlaneGeometry(len,1.5),low,s*(H.x-.42),H.floor+.75,mid);p.rotation.y=-s*Math.PI/2;box(.9,.14,len,wood,s*H.x,H.floor+1.55,mid)}
    const tall=L({map:rack(1,1.6)});for(const s of[-1,1]){add(new THREE.PlaneGeometry(5.4,6.6),tall,s*9.2,H.floor+3.4,H.z1+3.9);box(5.9,.4,.8,wood,s*9.2,H.floor+6.9,H.z1+3.8)}
    // reflecting pool at her feet
    box(11,.3,5.6,marble,0,H.floor+.12,-15.2);const pool=add(new THREE.PlaneGeometry(10.2,4.8),new THREE.MeshStandardMaterial({color:0x0c2a33,roughness:.08,metalness:.6,envMapIntensity:1.6}),0,H.floor+.35,-15.2);pool.rotation.x=-Math.PI/2;
    this.athena();this.shafts()}
  athena(){ // the Varvakeion Athena, scanned in Athens (Scan the World, CC BY-NC-SA 4.0), painted gold and ivory as Phidias made the original
    const S=this.A.scene,u={eye:{value:0}};this.eyeColor={value:new THREE.Color(.12,.6,1.25)};const k=.128;this.eyeGlow=0;
    for(const[w,h,y]of[[11.4,.9,-.45],[9.6,1.2,.6]]){const d=w*.72,p=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),this.marble);p.position.set(0,y,-25.5);S.add(p);const t=new THREE.Mesh(new THREE.BoxGeometry(w+.16,.14,d+.16),this.A.gold);t.position.set(0,y+h/2-.17,-25.5);S.add(t)}
    const m=new THREE.MeshStandardMaterial({color:0xffffff,metalness:1,roughness:.4,envMapIntensity:.95});
    m.onBeforeCompile=s=>{s.uniforms.eye=u.eye;s.uniforms.eyeC=this.eyeColor;
      s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute float skin;varying float sk;varying vec3 op;').replace('#include <begin_vertex>','#include <begin_vertex>\nsk=skin;op=position;');
      s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying float sk;varying vec3 op;uniform float eye;uniform vec3 eyeC;')
        .replace('#include <color_fragment>','float iv=smoothstep(.42,.58,sk);diffuseColor.rgb=mix(vec3(.78,.42,.09),vec3(.62,.52,.38),iv);')
        .replace('#include <roughnessmap_fragment>','float roughnessFactor=mix(.4,.62,iv);').replace('#include <metalnessmap_fragment>','float metalnessFactor=mix(.8,0.,iv);')
        .replace('#include <emissivemap_fragment>',`totalEmissiveRadiance+=mix(vec3(.05,.024,.004),vec3(.03,.024,.015),iv);
          if(op.z>28.){vec2 a=(op.xy-vec2(23.75,104.95))/vec2(1.15,.5),b=(op.xy-vec2(27.25,105.))/vec2(1.15,.5);float e=smoothstep(1.,.35,min(length(a),length(b)));totalEmissiveRadiance+=eyeC*e*eye;}`)};
    fetch(import.meta.env.BASE_URL+'athena.bin').then(r=>r.arrayBuffer()).then(b=>{const d=new DataView(b),nv=d.getUint32(0,true),ni=d.getUint32(4,true),s=d.getFloat32(8,true),q=new Uint16Array(b,12,nv*4),P=new Float32Array(nv*3),K=new Float32Array(nv),g=new THREE.BufferGeometry();
      for(let i=0;i<nv;i++){for(let a=0;a<3;a++)P[i*3+a]=q[i*4+a]*s;K[i]=q[i*4+3]/65535}
      g.setAttribute('position',new THREE.BufferAttribute(P,3));g.setAttribute('skin',new THREE.BufferAttribute(K,1));g.setIndex(new THREE.BufferAttribute(new Uint32Array(b,12+nv*8,ni),1));g.computeVertexNormals();
      const o=this.statue=new THREE.Mesh(g,m);o.scale.setScalar(k);o.position.set(-26.36*k,1.17,-25.5-24.87*k);S.add(o)});
    const up=new THREE.SpotLight(0xffc27a,230,40,.5,.8,1.8);up.position.set(-4,4,-9);up.target.position.set(0,10,-25.5);S.add(up,up.target);
    this.A.tickers.add((dt,t)=>{this.eyeGlow+=((this.awake?1:0)-this.eyeGlow)*dt*3;u.eye.value=.12+this.eyeGlow*(1.7+Math.sin(t*5)*.4)})}
  shafts(){ // dusty light falling between the beams
    const S=this.A.scene,m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending,uniforms:{t:this.A.time},vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader:'varying vec2 u;uniform float t;void main(){float e=smoothstep(0.,.35,u.x)*smoothstep(1.,.65,u.x)*smoothstep(0.,.5,u.y);e*=.75+.25*sin(u.x*23.+t*.35)*sin(u.x*9.-t*.2);gl_FragColor=vec4(vec3(.62,.72,1.)*e*.1,1.);}'});
    for(const[x,z,r,w]of[[-5,-9,.42,4.5],[4,-13,.42,3.5],[-1,-19,.42,5],[7,-6,.42,3]]){const p=new THREE.Mesh(new THREE.PlaneGeometry(w,24),m);p.position.set(x,9,z);p.rotation.z=r;S.add(p)}
    const N=260,g=new THREE.BufferGeometry(),a=new Float32Array(N*3);for(let i=0;i<N;i++)a.set([rnd(12,-12),rnd(14),rnd(11,-22)],i*3);g.setAttribute('position',new THREE.BufferAttribute(a,3));
    const P=new THREE.Points(g,new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,uniforms:{t:this.A.time,px:this.A.px},vertexShader:'uniform float t,px;varying float a;void main(){vec3 p=position;p.x+=sin(t*.2+position.z)*.8;p.y=mod(p.y+t*.08+position.x,14.);a=.5+.5*sin(t+position.x*9.);vec4 v=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*v;gl_PointSize=px*.05/-v.z;}',fragmentShader:'varying float a;void main(){float d=smoothstep(.5,0.,length(gl_PointCoord-.5));gl_FragColor=vec4(vec3(1.,.85,.6)*d*a*.5,1.);}'}));P.frustumCulled=false;S.add(P)}
}
