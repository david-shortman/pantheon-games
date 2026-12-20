// You came to watch Sisyphus. Athena flicks his boulder, he is rolled flat and stuck to it, and you run from both for thirty seconds.
// The runner stays at the origin of a tilted group and the world scrolls past him; -z is downhill.
import * as THREE from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {Hero,pancake,boulder,hand,goat,spear,root,wings,rock,paint,limb,mesh} from './sisyphus-cast.js';
import {ease} from './fx.js';import {bonnet} from './nursery.js';import {MOOD,SCENERY,groundColor,coat,throwable,ringColor,arch,dress} from './sisyphus-looks.js';
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),rnd=(a=1,b=0)=>b+Math.random()*(a-b),clamp=THREE.MathUtils.clamp,lerp=THREE.MathUtils.lerp,smooth=THREE.MathUtils.smoothstep,pickOf=a=>a[Math.random()*a.length|0];
/** pace: running speed; gap: time between obstacles; mix: how early the tricky ones appear; forgive: two hits within this many seconds and you are flat. */
const SLIDE=.75; // seconds on the ground per slide, however long the button is held; a jump cuts it short
const LEVELS={baby:{pace:.6,gap:1.75,mix:0,forgive:1.2,safe:1},easy:{pace:.86,gap:1.32,mix:-.25,forgive:7},medium:{pace:1,gap:1,mix:0,forgive:15},hard:{pace:1.16,gap:.87,mix:.22,forgive:30,tricks:1}};let L_=LEVELS.medium;
const TIME=30,LANE=2.2,R=2.3,L=60,TOP=9,PITCH=.225,G=27,JUMP=8.5; // seconds, lane width, boulder radius, tile length, summit edge, slope, gravity, jump speed
const dist=t=>L_.pace*(13*t+.15*t*t),speedAt=t=>L_.pace*(13+.3*t);
const ground=(x,z)=>{const a=Math.abs(x),k=Math.PI*2/L,n=Math.sin(z*k*5+x*.9)*.5+Math.sin(z*k*9-x*1.7)*.3+Math.sin(z*k*2+x*.4)*.6;return a<3.9?.03*n*smooth(a,2.8,3.9):smooth(a,3.9,6.4)*(1.5+n*.8)-smooth(a,8.5,20)*(13+n*2)};

export class Run{
  constructor(A,fx,snd,ui){Object.assign(this,{A,fx,snd,ui,phase:'off',id:0});
    const S=this.scene=new THREE.Scene(),W=this.W=new THREE.Group();S.add(W);W.rotation.x=-PITCH;S.fog=new THREE.FogExp2(0xb9705c,.0105);S.environment=A.scene.environment;S.environmentIntensity=.3;
    const hemi=new THREE.HemisphereLight(0x8fa4e8,0x6a3a22,1.1);S.add(hemi);const sun=new THREE.DirectionalLight(0xffc48a,2.7);sun.position.set(-9,15,11);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sun.shadow.bias=-.0005;sun.shadow.normalBias=.03;Object.assign(sun.shadow.camera,{left:-13,right:13,top:22,bottom:-14,near:1,far:60});S.add(sun);
    const rim=new THREE.DirectionalLight(0xff7a4a,1.1);rim.position.set(6,5,-14);S.add(rim);this.lamps={hemi,sun,rim};
    this.sky();this.mood='medium';this.sets={medium:[0,1,2].map(()=>this.tile('medium'))};this.tiles=this.sets.medium;this.props();
    this.keys=new Set();addEventListener('keydown',e=>this.key(e,true));addEventListener('keyup',e=>this.key(e,false))}

  /* ---------- scenery ---------- */
  sky(){const S=this.scene,g=new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,fog:false,uniforms:this.skyU={t:this.A.time,c:{value:MOOD.medium.sky.map(q=>q.clone())}},vertexShader:'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader:`varying vec3 d;uniform float t;uniform vec3 c[5];float n(vec2 p){return .5+.25*(sin(p.x*1.7+sin(p.y*2.1))+sin(p.y*1.9+sin(p.x*1.3+1.)));}
        void main(){vec3 v=normalize(d);float h=v.y;vec3 o=mix(c[0],c[1],smoothstep(-.02,.22,h));o=mix(o,c[2],smoothstep(.15,.75,h));
          float s=max(0.,dot(v,normalize(vec3(.42,.05,-1.))));o+=c[3]*(pow(s,9.)*.4+pow(s,60.)*.55)+(c[3]*1.4+vec3(.2))*smoothstep(.9987,.999,s);
          vec2 q=v.xz/(abs(h)+.12)*1.1;float cl=smoothstep(.5,.9,n(q*1.2+t*.02)*.6+n(q*3.1-t*.03)*.4);o=mix(o,c[4],cl*.5*smoothstep(0.,.08,h)*smoothstep(.6,.15,h));gl_FragColor=vec4(o,1.);}`});
    const sky=this.dome=new THREE.Mesh(new THREE.SphereGeometry(150,40,24),g);sky.renderOrder=-2;S.add(sky);
    // far ranges and a sea of cloud below, both outside the tilted group so the horizon stays level
    const far=this.far=new THREE.Group();S.add(far);[[128,15,0x7a4660],[106,12,0x5c3552],[86,9,0x432a45]].forEach(([r,h,col],k)=>{const s=new THREE.Shape();s.moveTo(-190,-60);for(let i=0;i<=64;i++){const x=-190+i*5.94;s.lineTo(x,h*(.35+.65*Math.abs(Math.sin(i*.61+k*2)*Math.sin(i*.23+k)))+(i%2)*h*.12)}s.lineTo(190,-60);const m=new THREE.Mesh(new THREE.ShapeGeometry(s),new THREE.MeshBasicMaterial({color:col,fog:false}));m.position.set(0,-13-k*5,-r);far.add(m)});
    const cm=new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:this.seaU={t:this.A.time,a0:{value:MOOD.medium.cloud[0].clone()},a1:{value:MOOD.medium.cloud[1].clone()}},vertexShader:'varying vec2 u;void main(){u=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 u;uniform float t;uniform vec3 a0,a1;void main(){vec2 p=u*.075;float a=.5+.25*sin(p.x*2.+sin(p.y*2.7+t*.1))+.25*sin(p.y*3.1-t*.12+sin(p.x*3.3));gl_FragColor=vec4(mix(a0,a1,a),smoothstep(135.,60.,length(u))*(.35+.6*a));}'});
    this.cloud=new THREE.Mesh(new THREE.PlaneGeometry(280,280),cm);this.cloud.rotation.x=-Math.PI/2;S.add(this.cloud)}
  tile(m){const T=new THREE.Group(),g=new THREE.PlaneGeometry(46,L,58,L).rotateX(-Math.PI/2).toNonIndexed(),p=g.attributes.position,c=new Float32Array(p.count*3),k=new THREE.Color();
    for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i)-L/2;p.setXYZ(i,x,ground(x,z),z)} // tile runs from z=0 (uphill edge) to -L
    for(let i=0;i<p.count;i+=3){const x=(p.getX(i)+p.getX(i+1)+p.getX(i+2))/3,y=(p.getY(i)+p.getY(i+1)+p.getY(i+2))/3,a=Math.abs(x),rut=Math.min(Math.abs(a-1.1),9);
      groundColor(m,k,a,y,rut,x,(p.getZ(i)+p.getZ(i+1)+p.getZ(i+2))/3);for(let j=0;j<3;j++)k.toArray(c,(i+j)*3)}
    g.setAttribute('color',new THREE.BufferAttribute(c,3));g.computeVertexNormals();const land=new THREE.Mesh(g,rock);land.receiveShadow=true;T.add(land);
    const stuff=[],put=(g,x,z,s=1,dy=0)=>stuff.push(g.rotateY(rnd(6)).scale(s,s,s).translate(x,ground(x,z)+dy,z)),side=(a,b)=>rnd(b,a)*(Math.random()<.5?-1:1);
    const stone=()=>{const g=new THREE.IcosahedronGeometry(1,1),q=g.attributes.position;for(let i=0;i<q.count;i++){const f=1+.2*Math.sin(q.getX(i)*5+q.getY(i)*3)*Math.sin(q.getZ(i)*4);q.setXYZ(i,q.getX(i)*f,q.getY(i)*f*.75,q.getZ(i)*f)}return paint(g,pickOf({baby:[0xf4c0d4,0xb8d8f4,0xf8e4b0],easy:[0xe0a8c4,0xc8b0e0,0xf0c8b0],medium:[0x8f7a69,0x7b6a60,0xa08872],hard:[0x3a2a2e,0x2a1d22,0x4a3234]}[m]))};
    for(let i=0;i<34;i++)put(stone(),side(4.6,11),-rnd(L-1,1),rnd(1.1,.2));for(let i=0;i<26;i++)put(stone(),side(0,3.6),-rnd(L-1,1),rnd(.1,.04));
    if(m!=='medium')for(const[make,a,b,n,s0,s1]of SCENERY[m])for(let i=0;i<n;i++)put(make(),side(a,b),-rnd(L-2,2),rnd(s1,s0));
    else{for(let i=0;i<13;i++){const x=side(5.6,10),z=-rnd(L-2,2),h=rnd(5,2.8);put(mergeGeometries([paint(new THREE.CylinderGeometry(.1,.14,.8,6),0x4a3020),paint(new THREE.ConeGeometry(.55,h,8).translate(0,h/2+.3,0),0x2f4a30),paint(new THREE.ConeGeometry(.42,h*.6,8).translate(.04,h*.62+.4,0),0x3d5c38)]),x,z)}
    for(let i=0;i<14;i++)put(mergeGeometries([0,1,2].map(j=>paint(new THREE.IcosahedronGeometry(.42,1).translate(j*.4-.4,.2+(j%2)*.15,(j%2)*.3),j%2?0x7c8a44:0x66783a))),side(4.4,8),-rnd(L-2,2),rnd(1.1,.5))}
    for(let i=0;i<4;i++){const x=side(4.9,6.2),z=-rnd(L-4,4),h=rnd(4,1.2);put(mergeGeometries([paint(new THREE.BoxGeometry(1.3,.35,1.3),0xd9c9a8),paint(new THREE.CylinderGeometry(.4,.48,h,12).translate(0,h/2+.1,0),0xe5d8bb),...(h>2.8?[paint(new THREE.BoxGeometry(1.25,.3,1.25).translate(0,h+.2,0),0xd9c9a8)]:[])]),x,z,1,-.45)}
    const s=mesh(stuff.map(g=>{const q=g.index?g.toNonIndexed():g;return q}),rock);s.receiveShadow=true;T.add(s);
    this.W.add(T);return T}
  props(){const W=this.W,A=this.A;this.rock=boulder(R);W.add(this.rock);this.flat=pancake(this.rock,R);this.rock.add(this.flat);this.hand=hand();this.hand.scale.setScalar(2.4);W.add(this.hand);
    const sg=document.createElement('canvas');sg.width=sg.height=128;const x=sg.getContext('2d'),gr=x.createRadialGradient(64,64,20,64,64,64);gr.addColorStop(0,'rgba(8,3,12,.95)');gr.addColorStop(.7,'rgba(8,3,12,.75)');gr.addColorStop(1,'rgba(8,3,12,0)');x.fillStyle=gr;x.fillRect(0,0,128,128);
    this.shade=new THREE.Mesh(new THREE.PlaneGeometry(7.4,9).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(sg),transparent:true,depthWrite:false,fog:false}));this.shade.position.y=.05;W.add(this.shade);
    // cartoon dust: solid little clouds that swell and vanish
    const N=140;this.puffs={i:0,it:Array.from({length:N},()=>({l:0,p:V(),v:V()})),I:new THREE.InstancedMesh(new THREE.IcosahedronGeometry(.5,1),new THREE.MeshLambertMaterial({color:0xffffff}),N)};this.puffs.I.frustumCulled=false;W.add(this.puffs.I);const w=new THREE.Color(0xd9b48a);for(let i=0;i<N;i++){this.puffs.I.setMatrixAt(i,new THREE.Matrix4().makeScale(0,0,0));this.puffs.I.setColorAt(i,w)}
    // the finish: a marble gate at the foot of the mountain
    const c=document.createElement('canvas');c.width=1024;c.height=128;const q=c.getContext('2d');q.fillStyle='#e6d9ba';q.fillRect(0,0,1024,128);q.fillStyle='#8a2f1a';q.font='900 96px Cinzel';q.textAlign='center';q.textBaseline='middle';q.fillText('SAFETY, PROBABLY',512,70);const tx=new THREE.CanvasTexture(c);tx.colorSpace=THREE.SRGBColorSpace;
    const gate=this.gateway=new THREE.Group();gate.add(mesh([-1,1].flatMap(s=>[paint(new THREE.CylinderGeometry(.5,.6,6.4,20).translate(s*4.3,3.2,0),0xefe3c8),paint(new THREE.BoxGeometry(1.7,.4,1.7).translate(s*4.3,6.5,0),0xe0cfa8),paint(new THREE.BoxGeometry(1.7,.4,1.7).translate(s*4.3,.1,0),0xe0cfa8)]).concat(paint(new THREE.BoxGeometry(11,1.3,1.5).translate(0,7.35,0),0xe6d9ba),paint(new THREE.CylinderGeometry(3.4,3.4,1.2,3,1).rotateX(Math.PI/2).rotateZ(Math.PI).scale(1.75,.42,1).translate(0,8.7,0),0xd9c9a8))));
    const sign=new THREE.Mesh(new THREE.PlaneGeometry(9.6,1.15),new THREE.MeshLambertMaterial({map:tx}));sign.position.set(0,7.35,.78);const back=sign.clone();back.position.z=-.78;back.rotation.y=Math.PI;gate.add(sign,back);W.add(gate)}
  puff(x,y,z,n=6,{v=1.5,up=1.5,s=.5,l=.7,col=null,vz=0}={}){const P=this.puffs;for(let i=0;i<n;i++){const k=P.i=(P.i+1)%P.it.length,q=P.it[k];q.p.set(x+rnd(.3,-.3),y+rnd(.2),z+rnd(.3,-.3));q.v.set(rnd(v,-v),rnd(up),rnd(v,-v)+vz);q.l=q.m=rnd(l,l*.6);q.s=rnd(s,s*.5);P.I.setColorAt(k,new THREE.Color(col??pickOf(MOOD[this.mood].puff)))}P.I.instanceColor.needsUpdate=true}
  stepPuffs(dt){const P=this.puffs,o=this._o??=new THREE.Object3D();P.it.forEach((q,i)=>{if(q.l<=0)return;q.l-=dt;q.v.multiplyScalar(1-dt*2.5);q.p.addScaledVector(q.v,dt);q.p.z+=this.speed*dt;const k=Math.max(0,q.l/q.m);o.position.copy(q.p);o.scale.setScalar(q.s*Math.sin(Math.PI*Math.min(1,k*.9+.05))*1.7);o.updateMatrix();if(q.l<=0)o.matrix.makeScale(0,0,0);P.I.setMatrixAt(i,o.matrix)});P.I.instanceMatrix.needsUpdate=true}
  world(v){return this.W.localToWorld(v)}
  spark(p,n,col,o){this.fx.burst(this.world(p.clone()),n,col,o)}

  /* ---------- course ---------- */
  setLevel(l){L_=LEVELS[l];this.setMood(l)}
  /** Bonnets on (or off) for the tourist and Sisyphus. */
  bonnets(){const on=this.mood==='baby';for(const[h,c]of[[this.hero,0xf48fb4],[this.sis,0x78c0ee]]){if(!h)continue;if(on&&!h.bonnet){h.bonnet=bonnet(.3,c);h.bonnet.position.set(0,.235,.03);h.bonnet.rotation.y=Math.PI;h.j.head.add(h.bonnet)}if(h.bonnet)h.bonnet.visible=on;if(h.j.hat)h.j.hat.visible=!on}}
  /** Change the whole mountain's look. Scenery for each mood is built once, the first time it is wanted. */
  setMood(m){if(m===this.mood)return;this.mood=m;const D=MOOD[m],{hemi,sun,rim}=this.lamps,set=this.sets[m]??=[0,1,2].map(()=>this.tile(m));for(const k in this.sets)for(const T of this.sets[k])T.visible=false;this.tiles=set;
    this.skyU.c.value.forEach((c,i)=>c.copy(D.sky[i]));this.seaU.a0.value.copy(D.cloud[0]);this.seaU.a1.value.copy(D.cloud[1]);this.scene.fog.color.setHex(D.fog);hemi.color.setHex(D.hemi[0]);hemi.groundColor.setHex(D.hemi[1]);hemi.intensity=D.hemi[2];sun.color.setHex(D.sun[0]);sun.intensity=D.sun[1];rim.color.setHex(D.rim[0]);rim.intensity=D.rim[1];this.far.children.forEach((f,i)=>f.material.color.setHex(D.far[i]));coat(this.rock,m);this.bonnets()}
  course(){const out=[],add=(t,type,lane)=>out.push({t,d:dist(t),type,lane,on:false}),L3=[-1,0,1],shuf=a=>[...a].sort(()=>Math.random()-.5);let t=2.5,last='';
    // the first three each teach one answer
    for(const k of shuf(['spear','root','owl'])){if(k==='spear')add(t,k,0);else L3.forEach(l=>add(t,k,l));out.at(-1).teach=k;t+=1.75}
    if(L_.safe){let k='';while(t<TIME-1.5){k=pickOf(['spear','goat','root'].filter(q=>q!==k));add(t,k,pickOf(L3));t+=2.2}return out} // Baby: one thing at a time, in one lane
    while(t<TIME-.75){const p=clamp(t/TIME+L_.mix,0,1),[a,b,c]=shuf(L3);const deck=['s1','g1','root','owl',...(p>.25?['s2','g2','root','owl']:[]),...(p>.42?['s2r','so','gr','s2']:[]),...(p>.6?['mix','s2r','s2o']:[])].filter(k=>k!==last),k=last=pickOf(deck);
      ({s1:()=>{add(t,'spear',a);if(p>.2)add(t+.22,'spear',b)},g1:()=>{add(t,'goat',a);if(L_.tricks&&Math.random()<.7)out.at(-1).step=a===0?pickOf([-1,1]):-a},root:()=>L3.forEach(l=>add(t,'root',l)),owl:()=>{L3.forEach(l=>add(t,'owl',l));if(L_.tricks&&Math.random()<.45)for(const q of out.slice(-3))q.dive=true},s2:()=>{add(t,'spear',a);add(t,'spear',b)},g2:()=>{add(t,'goat',a);add(t,'spear',b)},
        s2r:()=>{add(t,'spear',a);add(t,'spear',b);add(t,'root',c)},s2o:()=>{add(t,'spear',a);add(t,'goat',b);add(t,'owl',c)},so:()=>{add(t,'spear',a);add(t,'owl',b);add(t,'owl',c)},gr:()=>{add(t,'goat',a);add(t,'root',b);add(t,'root',c)},mix:()=>{add(t,'root',a);add(t,'owl',b);add(t,'spear',c)}})[k]();
      t+=(t>TIME-6?.8:lerp(1.42,.9,clamp(t/TIME,0,1)))*L_.gap}
    return out}
  spawn(o){const mood=this.mood,plain=mood==='medium',m=o.m=o.type==='spear'?(plain?spear():throwable(mood)):o.type==='root'?(plain?root():arch(mood)):o.type==='goat'?goat():this.A.academy.makeOwl();if(o.type==='goat'||o.type==='owl')dress(m,o.type,mood);o.x=o.lane*LANE;o.on=true;m.visible=false;
    if(o.type==='owl'){wings(m);m.scale.setScalar(1.35);o.side=rnd(1,-1)}if(o.type==='goat'){m.rotation.y=Math.random()<.5?rnd(.5,-.5):Math.PI+rnd(.5,-.5);m.scale.setScalar(1.15)}
    if(o.type==='spear'){m.rotation.set(rnd(.12,-.02),0,rnd(.12,-.12));const r=o.ring=new THREE.Mesh(new THREE.RingGeometry(.62,.92,36).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({color:new THREE.Color(...ringColor[mood]),transparent:true,depthWrite:false,fog:false}));r.position.y=.06;const f=new THREE.Mesh(new THREE.CircleGeometry(.6,30).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({color:{baby:0xf6cf6a,easy:0xff6ac0,medium:0x2a7cff,hard:0xff3010}[mood],transparent:true,opacity:.35,depthWrite:false,fog:false}));r.add(f);this.W.add(r)}
    this.W.add(m)}
  drop(o){o.m?.removeFromParent();o.ring?.removeFromParent();o.gone=true}
  moveObstacles(dt){const T=this.A.time.value;for(const o of this.list){if(o.gone)continue;const left=o.t-this.t,z=this.s-o.d;if(left>4.2)continue;if(!o.on)this.spawn(o);const m=o.m;
      if(o.fly){o.fly.v.y-=G*dt;m.position.addScaledVector(o.fly.v,dt);m.position.z+=this.speed*dt*.6;m.rotation.x+=o.fly.w.x*dt;m.rotation.z+=o.fly.w.z*dt;if(m.position.y<-14)this.drop(o);continue}
      if(z>9){this.drop(o);continue}
      if(o.type==='spear'){o.ring.position.set(o.x,.06,z);o.ring.material.opacity=smooth(-left,-3,-2.4)*(.75+.25*Math.sin(T*16));const k=clamp((left-1.12)/.3,0,1);o.ring.visible=!o.hit||k>0;m.visible=k<1;m.position.set(o.x+k*3,k*26-.25,z-k*8);
        if(left<1.42&&!o.whistled){o.whistled=1;this.snd.play('whistle')}if(k===0&&!o.hit){o.hit=1;o.wob=1;this.puff(o.x,.1,z,7,{up:2.5});this.spark(V(o.x,.2,z),16,[.4,.9,2],{speed:4,up:3,s:.25});this.snd.play('thunk');this.A.trauma=Math.max(this.A.trauma,.28)}if(o.wob){o.wob*=Math.exp(-dt*5);m.rotation.z=Math.sin(T*48)*.09*o.wob}}
      else if(o.type==='root'){const k=clamp((1.75-left)/.22,0,1);m.visible=k>0;m.position.set(o.x,0,z);m.scale.set(1,k*(1+.35*Math.sin(Math.min(1,k)*Math.PI)),1);if(k>0&&!o.hit){o.hit=1;this.puff(o.x,.1,z,5,{up:2});if(o.lane===0||!this.list.some(q=>q.t===o.t&&q.type==='root'&&q.lane===0))this.snd.play('crack')}}
      else if(o.type==='owl'){const k=smooth(left,.25,2.2);m.visible=left<2.6;const dv=o.dive?smooth(-left,-1.05,-.66):0;m.position.set(o.x+o.side*k*5,lerp(1.32,.02,dv)+k*k*9+Math.sin(T*9+o.lane)*.04,z*(1+.55*k)-k*4);m.rotation.set(.15-Math.sin(dv*Math.PI)*.9,0,-o.side*k*.5);if(o.dive&&left<1.05&&!o.dove){o.dove=1;if(o.lane===0){this.snd.play('whistle');this.ui.whisper((this.names?this.names.a:'↑')+'  They’re diving: jump!',900)}}if(dv>0&&dv<1&&Math.random()<dt*30)this.spark(V(o.x,m.position.y+.5,z),1,[2.4,.2,.05],{speed:.6,up:.8,s:.2});m.userData.wings.forEach((w,i)=>w.rotation.z=(i?1:-1)*(.15+.65*Math.sin(T*(k>.15?17:5)+o.lane)));if(left<1.5&&!o.hit){o.hit=1;if(o.lane===0||Math.random()<.4)this.snd.play('screech')}}
      else{m.visible=true;if(o.step){const g=clamp((1.55-left)/.5,0,1);if(g>0&&!o.told2){o.told2=1;this.snd.play('bleat',.9);o.from=o.x;o.lane+=o.step}if(g>0)o.x=lerp(o.from,o.from+o.step*LANE,smooth(g,0,1));m.position.y=Math.abs(Math.sin(g*Math.PI*2))*.45}else m.position.y=0;m.position.x=o.x;m.position.z=z;m.userData.head.rotation.z=Math.sin(T*2.2+o.d)*.14;m.userData.head.rotation.y=Math.sin(T*.9+o.d)*.5;if(left<1.6&&!o.hit){o.hit=1;this.snd.play('bleat',.5)}}
      if(o.teach&&left<1.5&&!o.told){o.told=1;const n=this.names;this.ui.whisper({spear:n?'◀ ▶  Dodge!':'← →  Dodge!',root:(n?n.a:'↑')+'  Jump!',owl:(n?n.b:'↓')+'  Slide!'}[o.teach],1400)}
      // contact, checked once as it passes under him
      if(!o.done&&z>-.35){if(z>.45){o.done=1;continue}const h=this.h;if(Math.abs(h.x-o.x)<1.02){const clear=o.type==='root'?h.y>.55:o.type==='goat'?h.y>.8:o.type==='owl'?(o.dive?h.y>.55:h.duck>0):false;if(!clear&&!this.safe(T)){o.done=1;this.bonk(o)}}}}}
  /* ---------- the owls have eaten ---------- */
  /** Athena whistles and one big owl flies alongside. It turns its back on you, takes aim and lobs: the shot arcs up and over
      to wherever you were when it fired, with a ring where it will land. Pee sweeps the two lanes nearest the owl. */
  startRaid(hard){if(this.phase!=='run'||this.raid||this.lift||TIME-this.t<4.5)return false;const F=hard?1.15:1.4,plan=hard?['poop','pee','poop','two','pee']:['poop','poop','pee'],AIM=.85;let t=1.7,side=pickOf([-1,1]);
    const items=plan.map(kind=>{const o={kind,at:t,side,fire:t+AIM,land:t+AIM+F,F};o.end=kind==='pee'?o.fire+1.5:o.land;t=kind==='pee'?o.end+.15:o.fire+F*.6;side=Math.random()<.75?-side:side;return o}).filter(o=>o.end<TIME-this.t-1);if(!items.length)return false;const end=items.at(-1).end;
    // obstacles stay, only thinner: none while a shot is landing, and about a third fewer in between
    const now=this.t,keep=new Map(),busy=q=>items.some(o=>o.kind==='pee'?q>o.fire-.15&&q<o.end+.25:q>o.land-.62&&q<o.land+.42);for(const o of this.list)if(!o.gone&&!o.fly&&o.t>now+.85&&o.t<now+end+.5){const k=Math.round(o.t*2);if(!keep.has(k))keep.set(k,Math.random()<.67);if(busy(o.t-now)||!keep.get(k)){if(o.m?.visible)this.puff(o.x,.6,this.s-o.d,5);this.drop(o)}}
    const owl=this.owl(side);this.raid={t:0,items,end,bits:[],shots:[],owl,from:V(items[0].side*13,8,-16)};this.snd.play('whistleCall');this.snd.play('sting');this.ui.whisper('Athena has called her owl…',1500);
    if(!this.lurk&&this.A.hall.statue){const g=this.lurk=new THREE.Group(),a=this.A.hall.statue.clone();a.scale.setScalar(.36);a.position.set(-26.36*.36,0,-24.87*.36);a.rotation.set(0,0,0);const hd=hand();hd.scale.setScalar(5.2);hd.position.set(-7.5,36.5,8);hd.rotation.set(0,-.95,1.35);g.add(a,hd);g.position.set(27,-60,-78);g.rotation.y=-.3;this.scene.add(g)}
    return true}
  owl(){const m=this.A.academy.makeOwl();wings(m);m.scale.setScalar(2.5);dress(m,'owl',this.mood);m.add(mesh([-2,-1,0,1,2].map(i=>paint(new THREE.ConeGeometry(.075,.46,5).rotateX(-1.95).rotateY(i*.28).translate(Math.sin(i*.28)*-.3,.2,-.36),i%2?0x5a4632:0x8a7458))));m.position.set(0,9,-18);this.W.add(m);return m}
  blob(col,r,x,y,z){const m=new THREE.Mesh(new THREE.SphereGeometry(r,14,10),new THREE.MeshStandardMaterial({color:col,roughness:.35}));m.position.set(x,y,z);m.castShadow=true;this.W.add(m);return m}
  mark(col,w,d,x,op){const m=new THREE.Mesh(w===d?new THREE.CircleGeometry(w,36).rotateX(-Math.PI/2):new THREE.PlaneGeometry(w,d).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({color:col,transparent:true,opacity:op,depthWrite:false,fog:false}));m.position.set(x,.075,w===d?0:-d*.32);this.W.add(m);return m}
  fouled(kind){const h=this.h;this.snd.play(kind==='pee'?'tinkle':'splatter');this.ui.splat(kind);this.A.trauma=Math.max(this.A.trauma,.35);if(kind==='poop'){this.snd.play('boo',.5);const hat=this.hero.j.hat?.userData.mesh;for(const[a,b,c]of[[0,.2,.1],[.12,.14,.16],[-.13,.12,.05]]){const m=new THREE.Mesh(new THREE.SphereGeometry(c||.1,10,8).scale(1,.5,1),new THREE.MeshStandardMaterial({color:a?0xf4f2e4:0xcfd0a8,roughness:.4}));m.position.set(a,b,.1);hat?.add(m)}}}
  stepRaid(dt){const R_=this.raid;if(!R_)return;const T=this.A.time.value,h=this.h,W=this.W;R_.t+=dt;const q=R_.t,rise=smooth(q,.1,1.5)*(1-smooth(q,R_.end-.2,R_.end+1));if(this.lurk){this.lurk.visible=rise>0;this.lurk.position.y=lerp(-66,-29,rise);this.lurk.rotation.z=.16*rise+Math.sin(T*1.7)*.025}
    this.over=smooth(q,.5,1.6)*(1-smooth(q,R_.end+.1,R_.end+1)); // step back a little so the owl and the arc are both in view
    const O=R_.owl,cur=R_.items.find(o=>q<(o.kind==='pee'?o.end:o.fire+.35))??null,o=cur&&q>=cur.at-.55?cur:null;O.userData.wings.forEach((w,i)=>w.rotation.z=(i?1:-1)*(.25+.5*Math.sin(T*(o&&q>o.at?11:15))));
    const PERCH=n=>V(n*5.5,2.75,-6.2);if(cur){const k=smooth(q,cur.at-.55,cur.at);if(!cur.start&&q>=cur.at-.55)cur.start=O.position.clone();if(cur.start)O.position.lerpVectors(cur.start,PERCH(cur.side),k);O.position.y+=Math.sin(k*Math.PI)*1.1+Math.sin(T*3)*.004}else{O.position.y+=dt*7;O.position.z-=dt*9}
    if(cur&&q>=cur.at){const u=q-cur.at,aim=smooth(u,0,.3),sq=smooth(u,.3,.78),shot=smooth(q,cur.fire,cur.fire+.16);O.rotation.y=cur.side*Math.PI/2*aim;O.rotation.x=.5*sq*(1-shot*.7);O.rotation.z=u>.3&&q<cur.fire?Math.sin(T*42)*.07*sq:0;O.scale.set(2.5*(1+.2*sq-.28*shot*(q<cur.fire+.3)),2.5*(1-.2*sq+.22*shot*(q<cur.fire+.3)),2.5*(1+.15*sq));O.userData.head.rotation.y=-cur.side*1.5*aim;if(!cur.warned){cur.warned=1;this.snd.play('screech')}if(u>.3&&!cur.strain){cur.strain=1;this.snd.play('strain')}}else{O.rotation.y*=.9;O.rotation.x*=.9;O.userData.head.rotation.y*=.9}
    const rump=o=>V(o.side*4.7,2.75,-6.2),arc=(a,x,k)=>V(lerp(a.x,x,k),lerp(a.y,.15,k)+4*3.9*k*(1-k),lerp(a.z,0,k));
    for(const o of R_.items){if(o.kind==='pee'){if(q>=o.at&&!o.warn&&!o.over)o.warn=this.mark(0xffe030,LANE*2+.5,26,o.side*LANE*.5,.2);if(o.warn)o.warn.material.opacity=q<o.fire?.16+.28*(Math.sin(T*20)>0):.16;
        if(q>=o.fire&&!o.over){if(!o.jet){o.jet=new THREE.InstancedMesh(new THREE.SphereGeometry(.14,8,6),new THREE.MeshStandardMaterial({color:0xffe030,emissive:0xd8a800,emissiveIntensity:.5,roughness:.25}),46);o.jet.frustumCulled=false;this.W.add(o.jet);this.snd.play('tinkle')}
          const g=clamp((q-o.fire-.3)/(o.end-o.fire-.3),0,1),x=lerp(o.side*3.5,-o.side*.95,g),reach=clamp((q-o.fire)/.3,0,1),a=rump(o),m4=this._m4??=new THREE.Matrix4();for(let i=0;i<46;i++){const k=((i/46+T*1.6)%1),p=arc(a,x,k);const w=k<=reach?1+.5*k:0;m4.makeScale(w,w,w).setPosition(p.x+Math.sin(T*20+i)*.04,p.y,p.z);o.jet.setMatrixAt(i,m4)}o.jet.instanceMatrix.needsUpdate=true;
          if(reach>=1){if(Math.random()<dt*70)this.puff(x,.1,0,1,{v:1.8,up:2,s:.17,l:.35,col:0xffe860});if(Math.random()<dt*22)R_.bits.push({m:this.mark(0xf0d838,.32,.32,x,.7),roll:1});if(!o.hit&&Math.abs(h.x-x)<.8){o.hit=1;this.fouled('pee')}}if(q>=o.end){o.over=1;o.jet.removeFromParent();o.warn.removeFromParent()}}continue}
      if(q>=o.fire&&!o.fired){o.fired=1;const l=[h.lane];if(o.kind==='two')l.push(pickOf([-1,0,1].filter(v=>v!==h.lane)));for(const v of l){const b=this.blob(0xf6f3e2,.42,0,0,0),dot=new THREE.Mesh(new THREE.SphereGeometry(.25,12,10),new THREE.MeshStandardMaterial({color:0x7f7c40,roughness:.4}));dot.position.set(.05,.24,.06);b.add(dot);R_.shots.push({b,x:v*LANE,a:rump(o),t0:o.fire,F:o.F,shade:this.mark(0x2a1020,1,1,v*LANE,.5),ring:this.mark(0xff4030,1.16,1.16,v*LANE,.3)})}this.snd.play('toot');this.ui.whisper(o.kind==='two'?'Two incoming!':'Incoming!',900);for(let i=0;i<6;i++)this.puff(o.side*4.6,2.7,-6.2,1,{v:1.2,up:.8,s:.3,l:.5,col:0xd8d8a0})}}
    for(const d of R_.shots){if(d.over)continue;const k=clamp((q-d.t0)/d.F,0,1),p=arc(d.a,d.x,k);d.b.position.copy(p);d.b.rotation.set(T*6,T*4,0);const w=Math.sin(T*24)*.12;d.b.scale.set(1+w,1-w,1+w);if(Math.random()<dt*34)this.puff(p.x,p.y,p.z,1,{v:.3,up:.3,s:.2,l:.55,col:0xf4f2e4});const s=.3+.75*k;for(const m of[d.shade,d.ring])m.scale.setScalar(s);d.ring.material.opacity=.35+.45*(Math.sin(T*(12+k*24))>0);d.shade.renderOrder=2;d.ring.renderOrder=1;
      if(k>=1){d.over=1;for(const m of[d.shade,d.ring,d.b])m.removeFromParent();const a=this.mark(0xf2efdc,.85,.85,d.x,.96),b=this.mark(0xa8a468,.36,.36,d.x+.08,.9);b.position.y=.085;R_.bits.push({m:a,roll:1},{m:b,roll:1});for(let i=0;i<7;i++){const t=i/7*6.283,r=.8+Math.random()*.55,c=.12+Math.random()*.14,m=this.mark(0xf2efdc,c,c,d.x+Math.cos(t)*r,.95);m.position.z=Math.sin(t)*r;R_.bits.push({m,roll:1})}for(let i=0;i<9;i++)this.puff(d.x,.15,0,1,{v:3.4,up:2.8,s:.26,col:i%3?0xf4f2e4:0xb8b480});if(Math.abs(h.x-d.x)<1.05)this.fouled('poop');else this.snd.play('splatter')}}
    for(const b of R_.bits){if(b.roll){b.m.position.z+=this.speed*dt}if(b.away){b.m.position.y+=dt*9;b.m.position.z-=dt*14;b.m.userData.wings?.forEach((w,i)=>w.rotation.z=(i?1:-1)*(.2+.6*Math.sin(T*17)))}}
    if(q>R_.end+1.1)this.endRaid()}
  endRaid(){const r=this.raid;this.over=0;if(this.lurk)this.lurk.visible=false;if(!r)return;r.owl.removeFromParent();for(const b of r.bits)b.m.removeFromParent();for(const o of r.items){o.jet?.removeFromParent();o.warn?.removeFromParent()}for(const d of r.shots)for(const m of[d.b,d.shade,d.ring])m.removeFromParent();this.raid=null}
  safe(T){return T<(this.grace||0)}

  /* ---------- flow ---------- */
  clear(){this.endRaid();this.lift=0;for(const o of this.list||[])this.drop(o);this.list=[];for(const p of this.parts||[])p.m.removeFromParent();this.parts=null;this.hero?.root.removeFromParent();this.sis?.root.removeFromParent();this.rock.scale.setScalar(1);this.ui.danger(0);this.snd.rumble(0);this.grace=0}
  reset(){this.clear();this.id++;const h=this.hero=new Hero(true),z=this.sis=new Hero();this.W.add(h.root,z.root);this.bonnets();this.flat.visible=false;this.flat.userData.settle();this.kick=0;this.act='push';Object.assign(this,{t:0,s:0,speed:0,danger:0,slow:1,h:{x:0,lane:0,y:0,vy:0,duck:0,trip:0}});this.W.rotation.x=-PITCH;this.rock.visible=true;this.hand.visible=false;this.shade.visible=false;this.gateway.visible=true;this.keys.clear();
    if(!this.athena&&this.A.hall.statue){const a=this.athena=this.A.hall.statue.clone();a.scale.setScalar(.3);a.position.set(26.36*.3+3,-40,34);a.rotation.y=Math.PI;this.scene.add(a)}this.rise=0;if(!this.ticking){this.ticking=true;this.A.tickers.add(dt=>{if(this.phase==='off'){this.ticking=false;return false}this.update(dt)})}}
  /** Ready screen: he is nearly at the top, and has no idea. */
  gate(portal=false){this.phase='gate';this.reset();this.push=0;this.W.updateWorldMatrix(true,false);this.eye=this.world(V(3.4,2.3,-9));this.look=this.world(V(-.3,.9,2));if(!portal)this.show()}
  /** Step into the mountain scene (the portal shows it from outside first). */
  show(){this.A.setScene(this.scene,56);this.A.camPos.copy(this.eye);this.A.camLook.copy(this.look)}
  stop(){if(this.phase==='off')return;this.phase='off';this.id++;this.clear();this.A.setScene(null)}
  cam(p,l,ms,e=ease.io){const A=this.A,p0=A.camPos.clone(),l0=A.camLook.clone(),n=this.camN=(this.camN||0)+1;p=this.world(p);l=this.world(l);if(!ms){A.camPos.copy(p);A.camLook.copy(l);return}return this.fx.tween(ms,k=>{if(n!==this.camN)return;A.camPos.lerpVectors(p0,p,k);A.camLook.lerpVectors(l0,l,k)},e)}
  async begin(){const id=this.id,ok=()=>id===this.id,{fx,snd,ui}=this;if(this.phase!=='gate')return;this.phase='intro';this.act='push';snd.play('grunt');
    await fx.tween(1150,k=>{if(ok())this.push=k},t=>t);if(!ok())return;snd.play('slam',.6);this.puff(0,.1,6.6,10,{v:3});this.act='cheer';snd.play('eerieCheer',.8);await fx.wait(500);if(!ok())return;
    fx.tween(1300,k=>{if(ok())this.rise=k},ease.out);snd.play('horn',[110,130.8,164.8],1.6,.3);this.cam(V(3.2,1.3,-9.6),V(-.2,4.4,6),1300);await fx.wait(1050);if(!ok())return;
    this.hand.visible=true;this.hand.userData.cock(1);this.hand.rotation.set(-.5,.15,0);await fx.tween(400,k=>{if(ok())this.hand.position.set(lerp(6,-.5,k),lerp(14,6.1,k),lerp(15,9.1,k))},ease.out);if(!ok())return;await fx.wait(260);if(!ok())return;
    fx.tween(90,k=>this.hand.userData.cock(1-k),t=>t);snd.play('flick');await fx.wait(80);if(!ok())return;snd.play('thunder',.8);this.A.trauma=.6;this.spark(V(0,4.4,7.2),70,[.5,1.1,2.4],{speed:7,up:4,s:.4});
    // he slips, and the boulder arrives
    this.act='slip';snd.play('slip');this.kick=1;this.cam(V(-1.5,1.7,-3.3),V(.05,1.75,4),430);await fx.tween(560,(e,k)=>{if(ok())this.roller(lerp(6.5,5.82,k*k),(1-k*k)*.6-.34)},t=>t);if(!ok())return;
    // contact: his real body is flattened onto the stone from exactly the pose it was in
    const F=this.flat.userData;F.capture(this.sis);F.morph(0);this.sis.root.visible=false;this.flat.visible=true;this.turn=undefined;this.act='stare';snd.play('bonk');this.A.trauma=.6;
    fx.wait(110).then(()=>{if(!ok())return;snd.play('squish');snd.play('ow',1);this.A.trauma=1;this.puff(0,.5,2.9,12,{v:4,up:3})});
    await fx.tween(620,(e,k)=>{if(!ok())return;F.morph(k);const z=1-(1-k)**2.5;this.roller(lerp(5.82,4.85,z),-.34-.04*z)},t=>t);if(!ok())return;F.settle();
    await fx.tween(420,(e,k)=>{if(ok())this.roller(lerp(4.85,4.75,k),-.38-.04*k)},t=>t);if(!ok())return; // a beat to take it in
    this.act='flee';snd.play('slam',.8);snd.rumble(.8);this.cam(V(-.8,1.8,-17.5),V(.1,1.6,-6),1300);await fx.tween(1650,(e,k)=>{if(!ok())return;const q=k*k*.55+k*.45;this.roller(lerp(4.75,-5,q),-.42-Math.PI*4*q);this.flee=k;this.A.trauma=Math.max(this.A.trauma,.3)},t=>t);if(!ok())return;
    // cut behind you and go
    this.camN++;this.phase='run';this.list=this.course();this.hand.visible=false;this.rock.visible=false;this.sis.root.visible=false;this.shade.visible=true;this.h.y=0;this.hero.root.rotation.y=0;this.chase(1);this.A.trauma=.5;ui.start();ui.call('Run!','#ff7a3c');snd.level=2;snd.crowd(.5);snd.play('roar0')}
  roller(z,rot){if(Math.random()<.4)this.puff(rnd(1.6,-1.6),.1,z,1,{v:2});this.rock.position.set(0,R*.97,z);this.rock.rotation.x=rot}
  key(e,down){const k={ArrowLeft:'l',a:'l',ArrowRight:'r',d:'r',ArrowUp:'u',w:'u',' ':'u',ArrowDown:'d',s:'d'}[e.key];if(!k||this.phase!=='run'||down&&this.A.frozen!=null)return;e.preventDefault();if(!down){this.keys.delete(k);return}if(e.repeat)return;this.keys.add(k);this.press(k)}
  press(k){const h=this.h;if(h.trip>.45)return;if(k==='l'||k==='r'){const n=clamp(h.lane+(k==='l'?-1:1),-1,1);if(n!==h.lane){h.lane=n;this.snd.play('step',.5)}}
    if(k==='u'){if(h.y<.12&&h.vy<=0){h.vy=JUMP;h.duck=0;h.up=1;this.snd.play('hop');this.puff(h.x,.05,.2,4)}else h.want=this.t+.14}if(k==='d'){if(h.y>.05)h.vy=-16;h.duck=SLIDE;this.snd.play('slide')}}
  bonk(o){const h=this.h,T=this.A.time.value;this.snd.play('bonk');this.A.trauma=Math.max(this.A.trauma,.7);this.spark(V(h.x,1.3,-.3),30,[2,1.5,.5],{speed:5,up:4,s:.3});
    if(o.type==='goat'){this.snd.play('bleat',1);o.fly={v:V(rnd(4,-4),11,-6),w:V(rnd(12,-12),0,rnd(12,-12))}}else if(o.type==='owl'){this.snd.play('screech');o.fly={v:V(rnd(5,-5),9,-5),w:V(9,0,rnd(8,-8))};for(let i=0;i<8;i++)this.puff(h.x,1.5,-.4,1,{v:3,s:.25,col:0xd8c8a6})}else if(o.type==='root')this.puff(h.x,.4,-.2,6,{col:0x8fae4a,v:3});
    if(L_.safe){this.grace=T+1;h.trip=.35;this.ui.whisper(pickOf(['Oopsie!','Whoopsie daisy!','Up you get!','So brave!']),1200);this.snd.play('boing',.8);return} // nobody gets flattened on Baby
    if(this.danger>0){this.smush();return} // a second hit before the first has worn off
    this.danger=1;this.grace=T+1.1;h.trip=.6;this.ui.whisper('One more hit and you’re flat!',2000);this.snd.play('boo',.5)}

  /* ---------- per frame ---------- */
  /** The usual view behind the runner, for the little window while the player is looking elsewhere. */
  strip(cam){const h=this.h;cam.position.copy(this.world(V(h.x*.6,4.9,9.2)));cam.lookAt(this.world(V(h.x*.7,.5,-6.5)))}
  chase(k=1){const h=this.h,d=this.danger,a=this.world(V(h.x*.6,3.5+d*.25,7.3-d*.7)),b=this.world(V(h.x*.72,1.25,-8)),o=this.over||0;const up=this.lift||0;if(up){a.lerp(this.world(V(h.x*.35,10.5,9.5)),up);b.lerp(this.world(V(h.x*.35,0,-4.5)),up)}if(o){a.lerp(this.world(V(h.x*.45,5.1,10.2)),o);b.lerp(this.world(V(h.x*.4,1.7,-7)),o)}this.A.camPos.lerp(a,k);this.A.camLook.lerp(b,k)}
  scenery(){for(const[i,T]of this.tiles.entries()){const n=3,first=Math.floor((this.s+TOP-22)/L),k=first+((i-first)%n+n)%n;T.visible=k>=0;T.position.z=this.s+TOP-k*L}
    this.gateway.position.z=this.s-dist(TIME);this.dome.position.copy(this.phase==='gate'?this.eye:this.A.camPos);const p=clamp(this.t/TIME,0,1);this.cloud.position.y=lerp(-34,-13,p);this.far.position.y=lerp(-4,6,p);
    if(this.athena)this.athena.position.y=lerp(-42,-9,this.rise);if(this.athena)this.athena.visible=this.phase==='intro'&&this.rise>0}
  update(dt){const{snd}=this,h=this.h,H=this.hero;if(this.phase==='gate'||this.phase==='intro')this.intro(dt);else if(this.phase==='run')this.play(dt);else if(this.phase==='smush')this.loose(dt);else if(this.phase==='won')this.after(dt);
    const T=this.A.time.value;this.flat.userData.pupils.forEach((p,i)=>p.position.set(Math.cos(T*9+i*2)*.075,Math.sin(T*9+i*2)*.075,.1)); // dizzy
    if(this.flat.visible&&this.phase!=='run'&&dt>0){const r=this.rock.rotation.x,n=Math.floor((r+.9)/(Math.PI*2));if(n!==this.turn){if(this.turn!==undefined&&Math.abs(n-this.turn)===1)this.snd.play('ow',.7);this.turn=n}}
    this.scenery();this.stepPuffs(dt)}
  intro(dt){const S=this.sis,H=this.hero,T=this.A.time.value,k=this.push,gate=this.phase==='gate',g=gate?Math.sin(T*1.6)*.06:0,bz=lerp(3.9,6.5,k)+g,r=S.root,v=H.root;if(!this.kick){this.rock.position.set(0,R*.97,bz);this.rock.rotation.x=bz/R;r.position.set(0,0,bz-2.95)}
    if(this.act==='push'){r.rotation.y=Math.PI;const w=gate?T*1.6:k*13,a=Math.sin(w);if(gate&&Math.random()<dt*1.2)this.puff(rnd(.4,-.4),.05,r.position.z-.3,1,{s:.25});
        S.pose({y:.84,lean:-.62,nod:.35+Math.sin(T*23)*.02,aL:1.75,aR:1.75,wL:.2,wR:.2,eL:.35,eR:.35,lL:.5+a*.6,lR:.5-a*.6,kL:-.6-Math.max(0,a)*.5,kR:-.6-Math.max(0,-a)*.5,wide:.8},dt,12)}
    else if(this.act==='cheer'){r.rotation.y+=(Math.PI*2-.2-r.rotation.y)*Math.min(1,dt*9);const b=Math.abs(Math.sin(T*8));r.position.y=b*.28;S.pose({y:.97,lean:.12,nod:.2,aL:2.9,aR:2.9,wL:.45,wR:.45,eL:.3+b*.3,eR:.3+b*.3,lL:.1,lR:.1,wide:1.1},dt)}
    else if(this.act==='slip'){r.position.y=0;S.pose({y:.82,tilt:.3,nod:-.2,lL:1.5+Math.sin(T*30)*.6,lR:1.5-Math.sin(T*30)*.6,kL:-.4,kR:-.4,aL:2.2+Math.sin(T*28)*.8,aR:2.2-Math.sin(T*28)*.8,wL:.9,wR:.9,wide:2},dt,20)}
    // the visitor, flag in hand, having a lovely time until they are not
    if(this.act==='flee'){const f=this.flee||0;v.rotation.y=Math.PI*Math.max(0,1-f*5);v.position.set(2.3*(1-f*.5),0,lerp(-3.4,-11,f*f*.5+f*.5));H.run(dt,15,true);if(Math.random()<dt*14)this.puff(v.position.x,.05,v.position.z+.2,1,{s:.3})}
    else{v.position.set(2.3,0,-3.4);v.rotation.y=Math.PI+.4;if(this.act==='stare')H.pose({y:.97,lean:.12,nod:.15,aL:.7,aR:.7,wL:.7,wR:.7,eL:1.9,eR:1.9,wide:2},dt,20);else if(this.act==='slip')H.pose({y:.95,lean:.1,aL:1.2,aR:1.2,wL:.5,wR:.5,eL:1.6,eR:1.6,wide:1.6},dt,14);
      else{const b=this.act==='cheer'?Math.abs(Math.sin(T*9)):0;v.position.y=b*.2;H.pose({y:.97,nod:.1,aR:2.75,wR:.35+Math.sin(T*7)*.35,eR:.25,aL:this.act==='cheer'?2.6:.1,wL:.3,eL:.3,wide:1.1},dt,12)}}}
  play(dt){const h=this.h,H=this.hero,snd=this.snd;this.t+=dt;this.s=dist(this.t);this.speed=speedAt(this.t);
    // body
    h.trip=Math.max(0,h.trip-dt);if(h.want&&h.want>this.t&&h.y<.05&&h.vy<=0){h.want=0;this.press('u')}
    const tx=h.lane*LANE,ox=h.x;h.x+=clamp(tx-h.x,-dt*15,dt*15);const lean=clamp((h.x-ox)/Math.max(dt,.001)/15,-1,1);
    if(h.y>0||h.vy>0){h.vy-=G*dt;h.y+=h.vy*dt;if(h.y<=0){h.y=0;h.vy=0;this.puff(h.x,.05,0,5);snd.play('step',1)}}
    if(h.duck>0&&h.y<=.05){h.duck-=dt}
    H.root.position.set(h.x,h.y,0);H.root.rotation.set(0,-lean*.35,-lean*.16);
    const panic=this.danger>.3||!!this.raid;if(h.trip>0)H.pose({y:.85,lean:-.9,nod:.6,aL:2.2+Math.sin(this.t*40)*.7,aR:2.2+Math.cos(this.t*37)*.7,wL:.9,wR:.9,lL:Math.sin(this.t*30),lR:-Math.sin(this.t*30),kL:-1,kR:-.4,wide:1.8},dt,24);
    else if(h.duck>0){H.pose({y:.3,tilt:.95,lean:.15,nod:-.6,lL:.55,lR:.75,kL:-.1,kR:-.55,aL:-.7,aR:2.6,wL:.5,wR:.4,eL:.2,eR:.3},dt,30);if(Math.random()<dt*45)this.puff(h.x,.05,-.3,1,{s:.4})}
    else if(h.y>.02)H.pose({y:.98,lean:-.15,lL:1.5,lR:-.5,kL:-1.5,kR:-.9,aL:2.3,aR:1.2,wL:.7,wR:.7,eL:.4,eR:.4},dt,26);
    else{const p0=Math.sin(H.ph);H.run(dt,this.speed,panic);if(p0*Math.sin(H.ph)<0){snd.play('step',.35);this.puff(h.x+rnd(.15,-.15),.02,.2,1,{s:.28,l:.4})}}
    // the boulder, felt more than seen
    this.danger=Math.max(0,this.danger-dt/L_.forgive);const d=this.danger,wob=Math.sin(this.t*7)*.25;this.shade.position.z=lerp(8.4,1.2,smooth(d,0,1))+wob;this.shade.position.x=h.x*.75;this.shade.material.opacity=.45+.4*d;snd.rumble(.35+d*.65);if((this.roll=(this.roll||0)+this.speed*dt/R)>Math.PI*4){this.roll=0;snd.play('ow',.16+.5*d)}this.ui.danger(d);this.A.trauma=Math.max(this.A.trauma,.13+d*.26);
    if(Math.random()<dt*(6+d*26))this.puff(rnd(3,-3),.1,5.5-d*2,1,{v:2,up:3,s:.4+d*.3,vz:-this.speed*.9});
    this.moveObstacles(dt);if(this.phase!=='run')return;this.stepRaid(dt);this.chase(1-Math.exp(-dt*11));this.ui.clock(Math.max(0,TIME-this.t));
    const left=TIME-this.t,sc=Math.ceil(left);if(sc!==this.lastS){this.lastS=sc;if(sc<=5&&sc>0){snd.play('tick');snd.level=3}}this.W.rotation.x=-PITCH*smooth(left,-.2,1.6);
    if(this.t>=TIME)this.win()}

  /* ---------- smushed ---------- */
  /** The last hit trips you: fly, faceplant, slide, look back... and the boulder arrives. */
  async smush(){const id=this.id,ok=()=>id===this.id,{fx,snd,ui,h}=this;this.phase='smush';this.stage='trip';const lasted=this.t,v0=this.speed,y0=h.y;ui.hud(false);ui.danger(0);snd.level=0;snd.rumble(.7);snd.crowd(.1);
    this.endRaid();for(const o of this.list)if(!o.gone)this.drop(o);this.shade.visible=false;this.rock.visible=true;const side=h.x>0?-1:1;this.cam(V(h.x+side*3.2,1.35,-6.6),V(h.x,1.15,1),0);this.hero.root.rotation.set(0,0,0);
    snd.play('whoosh');snd.play('ow',.8);let hit=false,slid=false;await fx.tween(1950,(e,k)=>{if(!ok())return;const t=k*1.95,z=lerp(22,R*.95,k**1.25);
      this.speed=v0*Math.max(0,1-t/1.05)**1.4;h.y=t<.42?y0*(1-t/.42)+Math.sin(t/.42*Math.PI)*.75:Math.abs(Math.sin((t-.42)*11))*.22*Math.max(0,1-(t-.42)*3);
      if(!hit&&t>.42){hit=true;this.stage='slide';snd.play('bonk');snd.play('slide');this.A.trauma=.75;this.puff(h.x,.1,-.8,12,{v:3,up:2.5});this.spark(V(h.x,.3,-.9),24,[2,1.5,.5],{speed:4,up:3,s:.25})}
      if(!slid&&t>1.15){slid=true;this.stage='doom';snd.play('grunt')}if(this.stage==='slide'&&Math.random()<.5)this.puff(h.x+rnd(.4,-.4),.05,-.7,1,{s:.45,v:1.5});
      this.rock.position.set(h.x*.5,R+Math.abs(Math.sin(k*17))*.28,z);this.rock.rotation.x=1.55+(z-.7)/R;snd.rumble(.5+k*.5);this.A.trauma=Math.max(this.A.trauma,.12+k*k*.45)},t=>t);if(!ok())return;this.speed=0;h.y=0;
    // a held beat as a pancake, then everything lets go at once
    this.stage='flat';snd.rumble(0);snd.play('squish');ui.flash('#fff3d6',.5);this.A.trauma=1;const r=this.hero.root;await fx.tween(170,k=>{if(ok()){r.scale.set(1+k*.9,1-k*.86,1+k*.9);this.rock.position.z=lerp(R*.95,.7,k);this.rock.position.y=R+.1}},t=>t);if(!ok())return;
    r.scale.set(1,1,1);this.hero.pose({y:.6},1,60);const at=V(h.x,.6,0);this.parts=this.hero.burst(this.W).map(m=>{const out=m.position.clone().sub(at),n=m.userData.name;return{m,n,r:m.userData.r,v:V(out.x*5+rnd(4,-4),rnd(12,7)+(n==='head'?1.5:0),-rnd(7.5,2.5)),w:V(rnd(16,-16),rnd(16,-16),rnd(16,-16)),hits:0}});
    this.stage='loose';this.rv=4.4;snd.play('pop');snd.play('slam',1);this.puff(h.x,.6,0,26,{v:6,up:7,s:1,l:1});this.spark(at,60,[2,1.4,.5],{speed:8,up:6,s:.35});ui.call('Smushed','#ff7a3c');snd.play('hissing',.7);
    setTimeout(()=>ok()&&snd.play('eerieCheer',.9),700);await fx.wait(4300);if(!ok())return;this.snd.play('slip');ui.end('Flattened',`You lasted ${Math.floor(lasted)} ${Math.floor(lasted)===1?'second':'seconds'}. At least you have company.`)}
  /** Loose limbs: spheres with spin that bounce down the slope, knock into each other and get booted by the boulder. */
  loose(dt){const T=this.A.time.value,h=this.h;this.s+=this.speed*dt;const H=this.hero;
    if(this.stage==='trip'){H.root.position.set(h.x,h.y,0);H.pose({y:.8,tilt:-1.05,lean:-.1,nod:.5,aL:2.6+Math.sin(T*30)*.7,aR:2.6-Math.sin(T*27)*.7,wL:.7,wR:.7,lL:-.5+Math.sin(T*24)*.5,lR:-.5-Math.sin(T*24)*.5,kL:-.7,kR:-.4,wide:1.9},dt,11);return}
    if(this.stage==='slide'){H.root.position.set(h.x,h.y,0);H.pose({y:.27,tilt:-1.62,nod:.35,aL:2.95,aR:2.85,wL:.35,wR:.35,eL:.1,eR:.1,lL:-.75,lR:-.55,kL:-1.3,kR:-1.1,wide:1.2},dt,16);return} // face down, heels in the air
    if(this.stage==='doom'){this.hero.root.position.set(h.x,0,0);this.hero.root.rotation.set(0,0,0);this.hero.pose({y:.27,tilt:-1.5,lean:.5,nod:.75,look:Math.sin(T*16)*.5,aL:2+Math.sin(T*26)*.45,aR:2+Math.cos(T*23)*.45,wL:.6,wR:.6,eL:.5,eR:.5,lL:.05+Math.sin(T*22)*.12,lR:.05-Math.sin(T*22)*.12,kL:-.5-Math.sin(T*22)*.5,kR:-.5+Math.sin(T*22)*.5,wide:2.1},dt,20);return}
    if(!this.parts)return;const slope=Math.sin(PITCH),K=this.rock;this.rv*=Math.exp(-dt*.95);K.position.z-=this.rv*dt;K.rotation.x-=this.rv*dt/R;K.position.y=R+Math.abs(Math.sin(K.position.z*.45))*.08*this.rv;if(Math.random()<dt*5*this.rv)this.puff(K.position.x+rnd(1.2,-1.2),.1,K.position.z,1,{s:.7});
    const P=this.parts,q=new THREE.Quaternion(),ax=V(),d=V();for(let step=0;step<2;step++){const e=dt/2;for(const p of P){const o=p.m.position;p.v.y-=20*e;if(!p.rest)p.v.z-=20*slope*e*(p.hits<2?.6:.05);o.addScaledVector(p.v,e);
        const sp=p.w.length();if(sp>.01){ax.copy(p.w).divideScalar(sp);q.setFromAxisAngle(ax,sp*e);p.m.quaternion.premultiply(q)}
        const fl=Math.max(0,ground(o.x,o.z-this.s-0))+p.r*.72;if(o.y<fl){o.y=fl;const im=-p.v.y;if(im>.9){p.hits++;p.v.y=im*(p.hits>6?.3:.66);if(im>2.5){this.snd.play('boing',clamp(im/11,.15,1),p.n==='head'?.6:1);this.puff(o.x,o.y-p.r*.5,o.z,2,{s:.3})}p.w.set(p.v.z/p.r*.55+rnd(5,-5),rnd(6,-6),-p.v.x/p.r*.55+rnd(5,-5)).multiplyScalar(Math.min(1,im/4))}else{p.v.y=0;const f=Math.exp(-e*(p.n==='head'?3:4));p.v.x*=f;p.v.z*=f;if(p.n==='head')p.w.set(p.v.z/p.r,0,-p.v.x/p.r);else p.w.multiplyScalar(Math.exp(-e*7));}p.v.x*=.97;p.v.z*=.94}if(o.z<-8)p.v.z+=16*e;
        if(Math.abs(o.x)>3.6)p.v.x-=Math.sign(o.x)*14*e;
        d.copy(o).sub(K.position);const g=d.length()-R-p.r;if(g<0){d.normalize();o.addScaledVector(d,-g);const vn=p.v.dot(d);if(vn<4){p.v.addScaledVector(d,6-vn);p.v.z-=this.rv*.8;p.v.y+=3;this.snd.play('boing',.6)}}}
      for(let i=0;i<P.length;i++)for(let j=i+1;j<P.length;j++){d.copy(P[i].m.position).sub(P[j].m.position);const s=P[i].r+P[j].r-d.length()-.06;if(s>0&&P[i].hits+P[j].hits>0){d.normalize();P[i].m.position.addScaledVector(d,s/2);P[j].m.position.addScaledVector(d,-s/2);const r=P[i].v.dot(d)-P[j].v.dot(d);if(r<0){P[i].v.addScaledVector(d,-r*.8);P[j].v.addScaledVector(d,r*.8)}}}}
    const hd=P.find(p=>p.n==='head');if(T>(this.blink||0))this.blink=T+rnd(1.6,.5);for(const e of this.hero.eyes){e.scale.set(1.6,this.blink-T<.1?.15:1.6,1.6)}
    const a=this.world(V(hd.m.position.x*.4+1.6,2.5+Math.max(0,hd.m.position.y)*.2,Math.min(-6,hd.m.position.z)-5.2)),b=this.world(V(hd.m.position.x*.6-.2,Math.max(.9,hd.m.position.y*.6),lerp(hd.m.position.z,K.position.z,.35)));this.camN++;const k=1-Math.exp(-dt*6);this.A.camPos.lerp(a,k);this.A.camLook.lerp(b,k*1.3>1?1:k*1.3)}

  /* ---------- he made it ---------- */
  async win(){const id=this.id,ok=()=>id===this.id,{fx,snd,ui,h}=this;this.endRaid();this.phase='won';this.act='dive';ui.hud(false);ui.danger(0);snd.level=0;for(const o of this.list)if(!o.fly)this.drop(o);this.shade.visible=false;this.keys.clear();h.vy=0;
    const x0=h.x,v0=this.speed;this.rock.visible=true;this.rock.position.set(0,R,17);ui.call('Safe!','#f0c061');snd.play('whoosh');this.W.rotation.x=0;
    this.cam(V(1.2,2.2,-12),V(1,1.4,0),0);this.cam(V(2.7,1.9,-10.4),V(.8,1.7,0),2000);fx.tween(1500,(e,k)=>{if(ok())this.speed=v0*(1-k)**2},t=>t);
    fx.tween(620,(e,k)=>{if(!ok())return;h.x=lerp(x0,2.9,k);h.y=Math.sin(k*Math.PI)*1.5},t=>t).then(()=>{if(ok()){h.y=0;this.puff(2.9,.1,0,12,{v:3});snd.play('bonk');this.act='lie'}});
    await fx.tween(1900,(e,k)=>{if(!ok())return;const z=lerp(17,-2.4,1-(1-k)**2.2);this.rock.rotation.x=-.2+(z+2.4)/R;this.rock.position.z=z;this.rock.position.x=-.75*k;this.A.trauma=Math.max(this.A.trauma,.45*(1-k));if(k<.8&&Math.random()<.5)this.puff(rnd(1.5,-1.5),.1,z,1,{s:.7})},t=>t);if(!ok())return;
    snd.play('slam',.8);snd.rumble(0);this.puff(-.75,.1,-2.4,12,{v:3});this.act='cheer';snd.play('victory');snd.crowd(1);fx.laurels();await fx.wait(2300);if(!ok())return;
    // he peels off, reinflates, and gets back to work
    this.act='realise';snd.crowd(.1);this.cam(V(2.7,2.1,-11.6),V(.7,1.4,-2),1300);await fx.wait(900);if(!ok())return;const r=this.sis.root,F=this.flat.userData;r.rotation.y=Math.PI;r.scale.setScalar(1);r.position.set(-.75,0,-5.5);this.sis.pose({y:.92,lean:-.4,nod:-.6,aL:.05,aR:.05,eL:.05,eR:.05},9,9);F.capture(this.sis);this.shove=0;
    snd.play('peel');await fx.tween(1000,(e,k)=>{if(ok())F.morph(1-k,true)},t=>t);if(!ok())return;snd.play('pop');this.flat.visible=false;r.visible=true;this.puff(-.75,.2,-5.5,8,{v:2});await fx.wait(650);if(!ok())return;this.act='shrug';snd.play('grunt');fx.tween(6000,k=>{if(ok())this.shove=k},t=>t);await fx.wait(900);if(!ok())return;
    ui.end('You survived','Thirty seconds, all limbs attached. Sisyphus has to start over.')}
  after(dt){this.s+=this.speed*dt;const H=this.hero,h=this.h,T=this.A.time.value,r=H.root;r.position.set(h.x,h.y,0);if(this.phase==='won'&&this.act==='dive')H.pose({y:.8,tilt:-1.2,nod:.8,aL:3,aR:3,wL:.2,wR:.2,lL:-.3,lR:.1,wide:1.6},dt,18);
    else if(this.act==='lie')H.pose({y:.26,tilt:-1.5,nod:.9,aL:2.8,aR:2.6,wL:.6,wR:.5,lL:.05,lR:-.05,wide:1.4},dt,18);
    else if(this.act==='cheer'){const b=Math.abs(Math.sin(T*8));r.position.y=b*.45;r.rotation.y=Math.sin(T*4)*.4;H.pose({y:.97,nod:.2,aL:2.9,aR:2.9,wL:.4+b*.3,wR:.4+b*.3,eL:.2,eR:.2,lL:b*.4,lR:b*.4,kL:-b*.8,kR:-b*.8,wide:1.2},dt)}
    else{r.position.y=0;r.rotation.y+=(-.35-r.rotation.y)*Math.min(1,dt*6);this.act==='realise'?H.pose({y:.97,look:.75,aL:1.4,aR:1.4,wL:.4,wR:.4,eL:.8,eR:.8,wide:1.8},dt,7):H.pose({y:.97,look:.5,nod:.1,aR:2.75,wR:.35+Math.sin(T*7)*.35,eR:.25,aL:.1,eL:.2,wide:1},dt,8)}
    if(this.sis.root.visible&&(this.act==='realise'||this.act==='shrug')){const k=this.shove,a=Math.sin(T*3.2);this.rock.position.z=-2.4+k*3;this.rock.rotation.x=-.2+k*3/R;this.sis.root.position.z=-5.5+k*3;this.act==='shrug'?this.sis.pose({y:.84,lean:-.62,nod:.1,aL:1.75,aR:1.75,wL:.2,wR:.2,eL:.35,eR:.35,lL:.5+a*.6,lR:.5-a*.6,kL:-.6-Math.max(0,a)*.5,kR:-.6-Math.max(0,-a)*.5},dt,9):this.sis.pose({y:.92,lean:-.4,nod:-.6,aL:.05,aR:.05,eL:.05,eR:.05},dt,9)}}
}
