// The amphitheatre: sky, stands, crowd, columns, braziers and the board.
import * as THREE from 'three';
import {mergeGeometries,mergeVertices} from 'three/addons/utils/BufferGeometryUtils.js';
import {Academy} from './academy.js';
import {Hall,H} from './hall.js';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
import {EffectComposer} from 'three/addons/postprocessing/EffectComposer.js';
import {RenderPass} from 'three/addons/postprocessing/RenderPass.js';
import {UnrealBloomPass} from 'three/addons/postprocessing/UnrealBloomPass.js';
import {OutputPass} from 'three/addons/postprocessing/OutputPass.js';
const rnd=(a=1,b=0)=>b+Math.random()*(a-b);
const NOISE=`float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*n(p);p=p*2.03+7.1;a*=.5;}return s;}`;
function canvasTex(w,h,draw){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return t}
function veins(g,x,y,w,h,n,color,max=2){g.save();g.beginPath();g.rect(x,y,w,h);g.clip();g.strokeStyle=color;
  for(let i=0;i<n;i++){let px=x+rnd(w),py=y+rnd(h),a=rnd(6.28);g.lineWidth=rnd(max,.3);g.globalAlpha=rnd(.5,.08);g.beginPath();g.moveTo(px,py);for(let k=0;k<14;k++){a+=rnd(.6,-.6);px+=Math.cos(a)*w*.07;py+=Math.sin(a)*w*.07;g.lineTo(px,py)}g.stroke()}g.restore()}
export const marbleTexture=()=>canvasTex(512,512,(g,w,h)=>{g.fillStyle='#fff';g.fillRect(0,0,w,h);veins(g,0,0,w,h,26,'#9a9080',2.4)});
function boardTexture(){return canvasTex(2400,2400,(g,W)=>{
  const u=W/9.6,m=.8*u;
  g.fillStyle='#17131a';g.fillRect(0,0,W,W);veins(g,0,0,W,W,50,'#7b6a52',2.5);
  // meander (Greek key) border
  g.strokeStyle='#d9a13b';g.lineWidth=7;const k=u*.4,n=24,off=u*.045;
  for(let s=0;s<4;s++){g.save();g.translate(W/2,W/2);g.rotate(s*Math.PI/2);g.translate(-W/2,-W/2);
    for(let i=0;i<n;i++){const x=i*k,y=off,q=k/5;g.beginPath();g.moveTo(x,y+4*q);g.lineTo(x,y);g.lineTo(x+4*q,y);g.lineTo(x+4*q,y+3*q);g.lineTo(x+2*q,y+3*q);g.lineTo(x+2*q,y+1.7*q);g.stroke();g.beginPath();g.moveTo(x,y+4*q);g.lineTo(x+5*q,y+4*q);g.stroke()}g.restore()}
  g.strokeRect(m-6,m-6,W-2*m+12,W-2*m+12);
  for(let r=0;r<8;r++)for(let f=0;f<8;f++){const x=m+f*u,y=m+r*u,light=(r+f)%2===0;
    const G=g.createLinearGradient(x,y,x+u,y+u);light?(G.addColorStop(0,'#c0aa7c'),G.addColorStop(1,'#a89161')):(G.addColorStop(0,'#6b4628'),G.addColorStop(1,'#523218'));
    g.fillStyle=G;g.fillRect(x,y,u,u);veins(g,x,y,u,u,5,light?'#5f4a28':'#2b180a',3);
    g.globalAlpha=1;g.strokeStyle='rgba(0,0,0,.45)';g.lineWidth=3;g.strokeRect(x,y,u,u)}
  g.globalAlpha=1;g.fillStyle='#f0c66a';g.font=`700 ${u*.2}px Cinzel`;g.textAlign='center';g.textBaseline='middle';
  for(let i=0;i<8;i++){g.fillText('ABCDEFGH'[i],m+(i+.5)*u,W-m+.18*u);g.fillText(8-i,m-.17*u,m+(i+.5)*u)}
})}
export class Arena{
  constructor(canvas){
    const R=this.renderer=new THREE.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'});
    R.shadowMap.enabled=true;R.toneMapping=THREE.ACESFilmicToneMapping;R.toneMappingExposure=1.05;
    const S=this.scene=new THREE.Scene();S.fog=new THREE.FogExp2(0x17131a,.009);
    S.environment=new THREE.PMREMGenerator(R).fromScene(new RoomEnvironment(),.04).texture;S.environmentIntensity=.22;
    this.camera=new THREE.PerspectiveCamera(40,1,.35,160);
    this.time={value:0};this.px={value:1000};this.flash={value:0};this.hype={value:.15};this.hypeTarget=.15;this.trauma=0;this.crown={a:{value:new THREE.Color(.16,.5,1)},b:{value:new THREE.Color(.02,.1,1)}};this.flameTint={value:new THREE.Color(1,1,1)};this.tickers=new Set();
    this.camPos=new THREE.Vector3(0,5,26);this.camLook=new THREE.Vector3(0,3,0);
    this.lights();this.ground();this.hall=new Hall(this);this.spirits();this.board();this.academy=new Academy(this);
    this.fires=[[-6.6,-5.6],[6.6,-5.6]].map(([x,z])=>this.brazier(x,z));
    const rt=new THREE.WebGLRenderTarget(4,4,{type:THREE.HalfFloatType,samples:4});
    this.composer=new EffectComposer(R,rt);this.hallScene=S;this.composer.addPass(this.pass=new RenderPass(S,this.camera));
    this.bloom=new UnrealBloomPass(new THREE.Vector2(4,4),.38,.55,1);const hp=this.bloom.materialHighPassFilter;hp.fragmentShader=hp.fragmentShader.replace('vec4 texel = texture2D( tDiffuse, vUv );','vec4 texel = texture2D( tDiffuse, vUv );\nif(any(equal(floatBitsToUint(texel.rgb)&0x7f800000u,uvec3(0x7f800000u))))texel=vec4(0.,0.,0.,1.); // one NaN pixel would blur into a huge black square');this.composer.addPass(this.bloom);this.composer.addPass(new OutputPass());
    addEventListener('resize',()=>this.resize());this.resize();
    this.clock=performance.now();R.setAnimationLoop(()=>this.frame());
  }
  /** Show another scene (null returns to the hall). Shared effects move with it. */
  setScene(s,fov=40){this.scene=this.pass.scene=s??this.hallScene;this.fov=s?fov:40;for(const o of this.shared||[])this.scene.add(o);this.lens(innerWidth,innerHeight)}
  /** Game time in ms. Stops while paused, so tweens and clocks stop with it. */
  now(){return(this.frozen??performance.now())-(this.lost||0)}
  pause(on){if(on===(this.frozen!=null))return;if(on)this.frozen=performance.now();else{this.lost=(this.lost||0)+performance.now()-this.frozen;this.frozen=null}}
  resize(){const w=innerWidth,h=innerHeight,pr=Math.min(devicePixelRatio,Math.sqrt(4.6e6/(w*h)))*(this.quality??=1); // ~5 MP cap keeps a 4K TV smooth
    this.renderer.setPixelRatio(pr);this.renderer.setSize(w,h,false);this.composer.setPixelRatio(pr);this.composer.setSize(w,h);this.lens(w,h)}
  lens(w,h){const pr=this.renderer.getPixelRatio();this.camera.aspect=w/h;const F=this.fov??40;this.camera.fov=w/h<1.5?Math.min(85,F*1.5/(w/h)):F;this.baseFov=this.camera.fov;this.camera.updateProjectionMatrix();this.px.value=h*pr/2/Math.tan(this.camera.fov*Math.PI/360)}
  frame(){
    this.before?.();
    if(this.frozen!=null){const n=performance.now(),d=Math.min(.05,(n-this.clock)/1000);this.clock=n;if(this.side){this.side(d);this.flash.value*=Math.exp(-d*6);this.bolt.intensity=this.flash.value*9}this.composer.render(0);if(!this.side)this.gaze?.after();return}
    const now=performance.now(),raw=now-this.clock,dt=Math.min(.05,raw/1000);this.govern(raw);this.clock=now;this.time.value+=dt;const t=this.time.value;
    this.flash.value*=Math.exp(-dt*6);this.hype.value+=(this.hypeTarget-this.hype.value)*dt*2;this.trauma=Math.max(0,this.trauma-dt*1.5);
    for(const f of[...this.tickers])if(f(dt,t)===false)this.tickers.delete(f);
    this.fires.forEach((f,i)=>f.light.intensity=(19+4.5*Math.sin(t*9+i*2)+3.5*Math.sin(t*23+i)));
    this.bolt.intensity=this.flash.value*9;
    const k=this.trauma**2*.35;
    this.camera.position.copy(this.camPos).add(new THREE.Vector3(Math.sin(t*61)*k,Math.sin(t*53+1)*k,Math.sin(t*47+2)*k));
    this.camera.lookAt(this.camLook);this.camera.rotation.z+=Math.sin(t*43)*k*.06;
    this.gaze?.turn(this.camera);this.composer.render(dt);this.gaze?.after();
  }
  // if frames run slow for two seconds, quietly drop the resolution a notch (ignores hidden-tab pauses)
  govern(ms){const g=this._g??={n:0,t:0};if(ms>90||this.time.value<5){g.n=g.t=0;return}g.n++;g.t+=ms;if(g.t<2000)return;const avg=g.t/g.n;g.n=g.t=0;if(avg>20.5&&this.quality>.55){this.quality*=.87;this.resize()}}
  lights(){const S=this.scene;
    const hemi=new THREE.HemisphereLight(0x5b6fc0,0x3a2010,.4);S.add(hemi);
    const k=new THREE.DirectionalLight(0xffd9a0,1.75);k.position.set(-7,14,7);k.castShadow=true;k.shadow.mapSize.set(2048,2048);k.shadow.radius=4;k.shadow.bias=-.0004;k.shadow.normalBias=.02;
    Object.assign(k.shadow.camera,{left:-9,right:9,top:9,bottom:-9,near:1,far:40});S.add(k);
    const rim=new THREE.DirectionalLight(0x6f8fff,1.5);rim.position.set(6,9,-12);S.add(rim);this.lamps={key:k,hemi,rim};
    this.bolt=new THREE.DirectionalLight(0xbcd0ff,0);this.bolt.position.set(3,20,-6);S.add(this.bolt)}
  ground(){
    this.stone=new THREE.MeshStandardMaterial({color:0x9c8d72,roughness:.8});
    for(const[r,y,h]of[[8.9,-.9,.3],[8.2,-.6,.28],[7.5,-.32,.2]]){const d=new THREE.Mesh(new THREE.CylinderGeometry(r,r+.06,h,96),this.stone);d.position.y=y+h/2;d.receiveShadow=true;this.scene.add(d);
      const g=new THREE.Mesh(new THREE.TorusGeometry(r+.02,.035,8,128),this.gold=this.gold||new THREE.MeshStandardMaterial({color:0xe0a53c,metalness:1,roughness:.35}));g.rotation.x=Math.PI/2;g.position.y=y+h;this.scene.add(g)}}
  spirits(){ // the audience: hooded lantern ghosts drifting in the side galleries
    const cloak=[],glow=[],add=(list,g,x,y,z,shade,rx=0,rz=0)=>{g=g.index?g.toNonIndexed():g;g.deleteAttribute('uv');g.rotateX(rx);g.rotateZ(rz);g.translate(x,y,z);
      const p=g.attributes.position,c=new Float32Array(p.count*3);for(let i=0;i<p.count;i++)c.fill(typeof shade==='function'?shade(p.getY(i)):shade,i*3,i*3+3);g.setAttribute('color',new THREE.BufferAttribute(c,3));list.push(g)};
    const body=new THREE.LatheGeometry([[.015,-.62],[.1,-.4],[.21,-.1],[.27,.18],[.2,.4],[.23,.52],[.25,.66],[.2,.83],[.09,.97],[0,1.08]].map(a=>new THREE.Vector2(...a)),14),bp=body.attributes.position;
    for(let i=0;i<bp.count;i++){const y=bp.getY(i);if(y>.8)bp.setZ(i,bp.getZ(i)-(y-.8)*.75);if(y<.1)bp.setX(i,bp.getX(i)+Math.sin(y*7)*.07)}body.computeVertexNormals(); // drooping hood, curling tail
    add(cloak,body,0,0,0,y=>.22+.78*THREE.MathUtils.smoothstep(y,-.55,.35));
    add(cloak,new THREE.SphereGeometry(.175,10,7),0,.64,.1,.015);
    for(const s of[-1,1])add(cloak,new THREE.ConeGeometry(.1,.36,8),s*.27,.3,.1,.8,-.5,s*.9);
    add(cloak,new THREE.ConeGeometry(.1,.09,8),.42,.2,.22,.25);add(cloak,new THREE.CylinderGeometry(.085,.07,.03,8),.42,-.035,.22,.25);add(cloak,new THREE.TorusGeometry(.05,.012,3,8),.42,.28,.22,.25);
    add(glow,new THREE.CylinderGeometry(.06,.05,.16,8),.42,.07,.22,1);for(const s of[-1,1])add(glow,new THREE.SphereGeometry(.038,6,4),s*.07,.66,.262,1.5);
    // toga: pleated pale cloth slung over one shoulder, purple-edged, hem fading to nothing (stays inside x<.31, where the lantern begins)
    const toga=[],rows=[[.17,-.5],[.23,-.28],[.278,-.04],[.296,.16],[.292,.28],[.272,.38],[.262,.46]],tg=new THREE.LatheGeometry(rows.map(a=>new THREE.Vector2(...a)),30),tp=tg.attributes.position,tc=new Float32Array(tp.count*3);
    for(let i=0;i<tp.count;i++){const x=tp.getX(i),y=tp.getY(i),z=tp.getZ(i),a=Math.atan2(z,x),k=1+.04*Math.cos(a*10+y*5),up=THREE.MathUtils.smoothstep(y,.05,.46),low=1-THREE.MathUtils.smoothstep(y,-.5,-.1);
      tp.setXYZ(i,x*k*(1-up*.06),y-x*.62*up+low*.07*Math.sin(a*5),z*k);const edge=y>.4,f=.3+.7*THREE.MathUtils.smoothstep(y,-.5,-.02),pleat=.82+.18*Math.cos(a*10+y*5);tc.set(edge?[.34,.06,.3]:[f*pleat,f*pleat*.98,f*pleat],i*3)}
    tg.computeVertexNormals();tg.deleteAttribute('uv');tg.setAttribute('color',new THREE.BufferAttribute(tc,3));toga.push(tg.toNonIndexed());
    const fold=(R,tube,y,tilt,col)=>{const g=new THREE.TorusGeometry(R,tube,4,18).toNonIndexed();g.deleteAttribute('uv');g.rotateX(Math.PI/2);g.scale(1,1.5,1);g.rotateZ(tilt);g.translate(0,y,0);const c=new Float32Array(g.attributes.position.count*3);for(let i=0;i<c.length;i+=3)c.set(col,i);g.setAttribute('color',new THREE.BufferAttribute(c,3));toga.push(g)};
    fold(.318,.03,.2,-.62,[.95,.93,.95]);fold(.318,.02,.12,-.56,[.34,.06,.3]); // bunched drape across the chest
    // a wax tablet in the free hand: they are students, after all
    {const g=new THREE.BoxGeometry(.2,.27,.025).toNonIndexed();g.deleteAttribute('uv');g.rotateX(-.5);g.rotateY(.35);g.translate(-.39,.22,.26);const c=new Float32Array(g.attributes.position.count*3).fill(1.25);g.setAttribute('color',new THREE.BufferAttribute(c,3));toga.push(g)}
    const spots=[];for(const s of[-1,1])for(const y of[H.floor,H.g])for(let row=0;row<4;row++)for(let z=-27;z<17;z+=1.2)if(Math.random()<.86)spots.push([s*(15.4+row*1.35),y+1.15+row*.62,z+rnd(.35)]);
    const move=s=>{s.uniforms.t=this.time;s.uniforms.hy=this.hype;s.vertexShader='uniform float t,hy;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
      float ph=float(gl_InstanceID)*1.618,lan=step(.31,position.x)*step(position.y,.34);
      transformed.x+=sin(t*2.3+ph+position.y*4.)*.09*smoothstep(.35,-.6,position.y)*(1.-lan)+sin(t*.8+ph*2.)*.1;
      transformed.y+=sin(t*1.25+ph)*.11+hy*(.25+.42*sin(t*(3.+mod(ph,2.5))+ph));
      transformed.x+=lan*sin(t*(2.+hy*4.)+ph)*(.04+hy*.12);transformed.y+=lan*hy*.38;`)};
    const bm=new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide,emissive:0x1a1430,emissiveIntensity:.35}),gm=new THREE.MeshBasicMaterial({vertexColors:true});
    bm.onBeforeCompile=move;gm.onBeforeCompile=s=>{move(s);s.fragmentShader='uniform float hy;\n'+s.fragmentShader.replace('#include <opaque_fragment>','outgoingLight*=1.25+hy*1.9;\n#include <opaque_fragment>')};
    const o=new THREE.Object3D(),c=new THREE.Color(),robes=[0x4b3a78,0x2f4a6e,0x5c2f52,0x3d5a50,0x6a4632,0x383350],lights=[0xffa640,0xffa640,0xffc25a,0x63e6c0,0x7fb4ff,0xc58bff];
    const B=new THREE.InstancedMesh(mergeVertices(mergeGeometries(cloak)),bm,spots.length),L=new THREE.InstancedMesh(mergeVertices(mergeGeometries(glow)),gm,spots.length);
    spots.forEach(([x,y,z],i)=>{o.position.set(x,y,z);o.rotation.y=Math.atan2(-x,-z*.45)+rnd(.25,-.25);o.scale.setScalar(rnd(1.3,.95));o.updateMatrix();
      B.setMatrixAt(i,o.matrix);L.setMatrixAt(i,o.matrix);B.setColorAt(i,c.setHex(robes[Math.random()*robes.length|0]).multiplyScalar(rnd(1.1,.6)));L.setColorAt(i,c.setHex(lights[Math.random()*lights.length|0]))});
    const tm=new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide,transparent:true,opacity:.86,emissive:0x8fa0d8,emissiveIntensity:.07});tm.onBeforeCompile=move;
    const T=new THREE.InstancedMesh(mergeVertices(mergeGeometries(toga)),tm,spots.length),m4=new THREE.Matrix4(),tints=[0xb9b6c4,0xa9b4c9,0xc2b8a8,0xa8bcb6];for(let i=0;i<spots.length;i++){B.getMatrixAt(i,m4);T.setMatrixAt(i,m4);T.setColorAt(i,c.setHex(tints[i%4]).multiplyScalar(rnd(1,.65)))}T.frustumCulled=false;this.scene.add(T);
    B.frustumCulled=L.frustumCulled=false;this.scene.add(B,L)}
  board(){
    const slab=new THREE.Mesh(new THREE.BoxGeometry(9.8,.3,9.8),new THREE.MeshStandardMaterial({color:0x2a2028,roughness:.5}));slab.position.y=-.16;slab.receiveShadow=slab.castShadow=true;this.scene.add(slab);
    const e=new THREE.Mesh(new THREE.BoxGeometry(9.9,.07,9.9),this.gold);e.position.y=-.1;this.scene.add(e);
    const top=this.top=new THREE.Mesh(new THREE.PlaneGeometry(9.6,9.6),new THREE.MeshStandardMaterial({map:boardTexture(),roughness:.42,envMapIntensity:.6}));top.rotation.x=-Math.PI/2;top.position.y=.001;top.receiveShadow=true;this.scene.add(top)}
  /** A crown of fire for the piece you have to catch. */
  crownFire(y){const m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,uniforms:{t:this.time,hy:this.hype,px:this.px,ca:this.crown.a,cb:this.crown.b},
      vertexShader:`uniform float t,hy,px;varying float l;void main(){l=fract(position.y+t*(.7+position.x*.6));float a=position.x*40.;float r=.25*(1.-l*.8)*sqrt(position.z);
        vec3 p=vec3(cos(a)*r+sin(t*6.+a)*.04*l,${y.toFixed(2)}+l*(1.+hy*.35),sin(a)*r);vec4 v=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*v;gl_PointSize=px*(.38*(1.-l*.7))/-v.z;}`,
      fragmentShader:'uniform vec3 ca,cb;varying float l;void main(){float d=length(gl_PointCoord-.5);float a=smoothstep(.5,0.,d)*(1.-l)*smoothstep(0.,.1,l);gl_FragColor=vec4(mix(ca,cb,l)*a*.62,a);}'});
    const P=new THREE.Points(this.flameGeo,m);P.frustumCulled=false;P.renderOrder=3;return P}
  brazier(x,z){
    const G=new THREE.Group();G.position.set(x,-.12,z);const bz=new THREE.MeshStandardMaterial({color:0x8a5a2a,metalness:.9,roughness:.45});
    const bowl=new THREE.Mesh(new THREE.LatheGeometry([[0,1],[.3,1.03],[.55,1.22],[.62,1.42],[.55,1.42],[.4,1.25],[0,1.2]].map(a=>new THREE.Vector2(...a)),32),bz);G.add(bowl);
    for(let i=0;i<3;i++){const l=new THREE.Mesh(new THREE.CylinderGeometry(.04,.05,1.35,8),bz),a=i/3*6.28;l.position.set(Math.cos(a)*.33,.55,Math.sin(a)*.33);l.rotation.set(Math.sin(a)*-.25,0,Math.cos(a)*.25);G.add(l)}
    const N=130,g=new THREE.BufferGeometry(),s=new Float32Array(N*3);for(let i=0;i<N*3;i++)s[i]=Math.random();g.setAttribute('position',new THREE.BufferAttribute(s,3));
    const m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,uniforms:{t:this.time,hy:this.hype,px:this.px,ti:this.flameTint},
      vertexShader:`uniform float t,hy,px;varying float l;void main(){l=fract(position.y+t*(.55+position.x*.5));float a=position.x*40.;float r=.42*(1.-l)*sqrt(position.z);
        vec3 p=vec3(cos(a)*r+sin(t*5.+a)*.07*l,1.25+l*(1.15+hy*.9),sin(a)*r);vec4 v=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*v;gl_PointSize=px*(.95*(1.-l*.7))/-v.z;}`,
      fragmentShader:'uniform vec3 ti;varying float l;void main(){float d=length(gl_PointCoord-.5);float a=smoothstep(.5,.0,d)*(1.-l)*smoothstep(0.,.12,l);gl_FragColor=vec4(mix(vec3(1.,.3,.045),vec3(.8,.05,.005),l)*ti*a*.27,a);}'});
    const P=new THREE.Points(g,m);P.frustumCulled=false;G.add(P);this.flameGeo=g;
    const light=new THREE.PointLight(0xff5a1e,20,16,2);light.position.y=2.1;G.add(light);this.scene.add(G);return{light}}
}
