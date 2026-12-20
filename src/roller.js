// "Roll it!": whatever is happening freezes, the view swings up, and a colossal marble d24 comes through the roof.
// Runs on its own clock while the game is paused, then puts everything back exactly as it was.
import * as THREE from 'three';
import {makeDie,roll,faces,RADIUS,OUT} from './d24.js';import {ease} from './fx.js';
/* ---------- the announcer: the Mac's oldest, flattest voice, in no hurry at all ---------- */
const WORDS=['','one','two','three','four','five','six','seven','eight','nine','ten','eleven','twelve','thirteen','fourteen','fifteen','sixteen','seventeen','eighteen','nineteen','twenty','twenty-one','twenty-two','twenty-three','twenty-four'];
export const phrase=n=>['You rolled',`${[8,11,18].includes(n)?'an':'a'} ${WORDS[n]}.`];
export function robot(){const all=globalThis.speechSynthesis?.getVoices().filter(v=>v.localService&&/^en/i.test(v.lang))??[];for(const n of['Fred','Ralph','Albert','Zarvox','Daniel'])for(const v of all)if(v.name.startsWith(n))return v;return all[0]??null}
globalThis.speechSynthesis?.getVoices(); // browsers load the list lazily, so ask early
const speak=(text,quiet)=>new Promise(r=>{const s=globalThis.speechSynthesis;if(!s||quiet)return setTimeout(r,700);const u=new SpeechSynthesisUtterance(text),v=robot();if(v)u.voice=v;u.lang='en-US';u.rate=.74;u.pitch=.55;u.volume=1;let t=0;const end=()=>{clearTimeout(t);r()};u.onend=u.onerror=end;t=setTimeout(end,3500);s.speak(u)});
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),rnd=(a,b)=>a+Math.random()*(b-a),lerp=THREE.MathUtils.lerp,clamp=THREE.MathUtils.clamp,ROOF=18.84,HOLE=V(0,ROOF,-1.5);
export class Roller{
  /** `hide()` lists what must leave the dais, `back()` says whether a countdown is needed on return. */
  constructor(A,snd,{hide,needsCount}){Object.assign(this,{A,snd,hide,needsCount,active:false,last:null});this.el=document.querySelector('#roll');
    addEventListener('keydown',e=>{if(!this.active)return;e.preventDefault();e.stopImmediatePropagation();if(!e.repeat)this.skip()},true);this.el.addEventListener('pointerdown',()=>this.skip())}
  build(){const G=this.root=new THREE.Group();this.die=new THREE.Group();this.skin=makeDie(this.A.gold);this.die.add(this.skin);G.add(this.die);
    // the hole: ragged blue sky, a collar of broken coffers, and a shaft of daylight
    const H=this.hole=new THREE.Group();H.position.copy(HOLE);G.add(H);const s=new THREE.Shape(),n=26;for(let i=0;i<n;i++){const a=i/n*6.283,r=3.1+(i%2?.55:-.25)+Math.sin(i*2.3)*.3;s[i?'lineTo':'moveTo'](Math.cos(a)*r,Math.sin(a)*r)}
    const sky=new THREE.Mesh(new THREE.ShapeGeometry(s).rotateX(Math.PI/2),new THREE.ShaderMaterial({side:THREE.DoubleSide,fog:false,uniforms:{t:{value:0}},vertexShader:'varying vec3 w;void main(){w=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}',
      fragmentShader:'varying vec3 w;uniform float t;void main(){vec3 d=normalize(w-cameraPosition);vec2 p=d.xz/d.y*2.6+t*.05;float n=.5+.25*sin(p.x*3.+sin(p.y*4.))+.25*sin(p.y*3.4-sin(p.x*2.6+1.));gl_FragColor=vec4(mix(vec3(.12,.4,.9),vec3(.95,.97,1.),smoothstep(.52,.86,n)),1.);}'}));this.sky=sky;H.add(sky);
    const stone=new THREE.MeshStandardMaterial({color:0x6e5f4c,roughness:.9}),blue=new THREE.MeshStandardMaterial({color:0x1c3a68,roughness:.8});for(let i=0;i<30;i++){const a=i/30*6.283,r=rnd(3.1,3.9),m=new THREE.Mesh(new THREE.BoxGeometry(rnd(.5,1.2),rnd(.2,.6),rnd(.4,1)),i%3?stone:blue);m.position.set(Math.cos(a)*r,rnd(-.3,.05),Math.sin(a)*r);m.rotation.set(rnd(-.7,.7),rnd(0,6),rnd(-.7,.7));H.add(m)}
    this.shaft=new THREE.Mesh(new THREE.CylinderGeometry(3,5,ROOF,40,1,true),new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending,uniforms:{k:{value:0}},vertexShader:'varying vec2 u;varying vec3 n,v;void main(){u=uv;n=normalMatrix*normal;vec4 m=modelViewMatrix*vec4(position,1.);v=-m.xyz;gl_Position=projectionMatrix*m;}',fragmentShader:'varying vec2 u;varying vec3 n,v;uniform float k;void main(){float f=abs(dot(normalize(n),normalize(v)));gl_FragColor=vec4(vec3(.75,.88,1.)*pow(f,2.2)*.16*k*smoothstep(0.,.25,u.y),1.);}'}));this.shaft.position.set(0,-ROOF/2,0);H.add(this.shaft);
    this.bits=new THREE.InstancedMesh(new THREE.BoxGeometry(.5,.42,.46,1,1,1),new THREE.MeshStandardMaterial({roughness:.9}),110);this.bits.frustumCulled=false;this.bits.castShadow=true;const c=new THREE.Color();this.b=Array.from({length:110},(_,i)=>{this.bits.setColorAt(i,c.setHex([0x6e5f4c,0x8a6a34,0x1c3a68,0xb5a68a][i%4]));return{p:V(),v:V(),r:V(),w:V(),s:0}});G.add(this.bits);
    this.dust=new THREE.InstancedMesh(new THREE.IcosahedronGeometry(.5,1),new THREE.MeshLambertMaterial({color:0xcfc3ae,transparent:true,opacity:.55,depthWrite:false}),120);this.dust.frustumCulled=false;this.d=Array.from({length:120},()=>({p:V(),v:V(),l:0,m:1,s:1}));this.di=0;G.add(this.dust)}
  puff(p,n,s=1,up=1){for(let i=0;i<n;i++){const d=this.d[this.di=(this.di+1)%120],a=rnd(0,6.283);d.p.copy(p).add(V(Math.cos(a)*rnd(0,s),0,Math.sin(a)*rnd(0,s)));d.v.set(Math.cos(a)*rnd(.6,2.4)*s,rnd(.2,1.6)*up,Math.sin(a)*rnd(.6,2.4)*s);d.l=d.m=rnd(.7,1.5);d.s=rnd(.5,1.2)*s}}
  rubble(n){for(let i=0;i<n;i++){const b=this.b[i],a=rnd(0,6.283),r=rnd(.3,3.2);b.p.set(Math.cos(a)*r,ROOF-rnd(0,.5),HOLE.z+Math.sin(a)*r);b.v.set(Math.cos(a)*rnd(0,3),rnd(-9,-1),Math.sin(a)*rnd(0,3));b.w.set(rnd(-6,6),rnd(-6,6),rnd(-6,6));b.s=rnd(.35,1.5)}}
  parts(dt){const o=this._o??=new THREE.Object3D();this.b.forEach((b,i)=>{if(b.s>0){b.v.y-=22*dt;b.p.addScaledVector(b.v,dt);b.r.addScaledVector(b.w,dt);const f=.2*b.s+(Math.hypot(b.p.x,b.p.z)>9?-.9:-.05);if(b.p.y<f){b.p.y=f;b.v.y*=-.28;b.v.x*=.6;b.v.z*=.6;b.w.multiplyScalar(.5)}}o.position.copy(b.p);o.rotation.set(b.r.x,b.r.y,b.r.z);o.scale.set(b.s*(.7+i%5*.16),b.s*(.45+i%3*.2),b.s*(.8+i%4*.14));o.updateMatrix();this.bits.setMatrixAt(i,o.matrix)});this.bits.instanceMatrix.needsUpdate=true;
    o.rotation.set(0,0,0);this.d.forEach((d,i)=>{if(d.l>0){d.l-=dt;d.v.multiplyScalar(1-dt*1.8);d.p.addScaledVector(d.v,dt)}o.position.copy(d.p);o.scale.setScalar(d.l>0?d.s*Math.sin(Math.PI*clamp(d.l/d.m,0,1))*1.5:0);o.updateMatrix();this.dust.setMatrixAt(i,o.matrix)});this.dust.instanceMatrix.needsUpdate=true}
  /** Own clock: tweens and waits that run while the game is frozen. */
  tween(ms,f=()=>{},e=ease.io){return new Promise(r=>{let t=0;this.jobs.add(dt=>{t+=dt*1000;const k=Math.min(1,t/ms);f(e(k),k);if(k>=1){r();return false}})})}
  say(n,s=''){this.el.querySelector('b').textContent=n;this.el.querySelector('span').textContent=s}
  skip(){if(this.ready)this.ready()}
  async start(){const A=this.A;if(this.active||A.frozen!=null)return false;if(!this.root)this.build();this.active=true;this.ready=null;const snd=this.snd,cam=A.camera,G=this.root,R=roll(ROOF-.6);this.jobs=new Set();snd.start();
    // freeze the game and remember the view
    const keep={pos:cam.position.clone(),q:cam.quaternion.clone(),fov:cam.fov,up:cam.up.clone(),scene:A.scene===A.hallScene?null:A.scene,afov:A.fov,time:A.time.value,level:snd.level,hype:A.hypeTarget};A.pause(true);document.body.classList.add('rolling');snd.level=0;
    const P=keep.pos.clone(),L=P.clone().add(V(0,0,-12).applyQuaternion(keep.q)),U=V(0,1,0);let fov=cam.fov,shake=0,play=-1,knock=0;const lookUp=V(0,ROOF,-.6),under=V(0,5.6,9.4);
    this.hole.visible=false;this.shaft.material.uniforms.k.value=0;this.die.visible=false;for(const b of this.b)b.s=0;for(const d of this.d)d.l=0;this.skin.quaternion.copy(R.fix);this.skin.userData.win.material.opacity=0;this.skin.userData.light(R.face);const follow=V(),q=new THREE.Quaternion(),q2=new THREE.Quaternion();
    const frame=t=>{const x=clamp(t/OUT,0,R.frames.length-1),i=Math.floor(x),a=R.frames[i],b=R.frames[Math.min(i+1,R.frames.length-1)],k=x-i;this.die.position.set(lerp(a[0],b[0],k),lerp(a[1],b[1],k),lerp(a[2],b[2],k));q.set(a[3],a[4],a[5],a[6]);this.die.quaternion.copy(q.slerp(q2.set(b[3],b[4],b[5],b[6]),k))};
    A.side=dt=>{A.time.value+=dt;A.hype.value+=(A.hypeTarget-A.hype.value)*dt*2;for(const j of[...this.jobs])if(j(dt)===false)this.jobs.delete(j);this.sky.material.uniforms.t.value+=dt;this.parts(dt);
      if(play>=0){const t0=play;play+=dt;frame(play);for(const k of R.knocks)if(k.t>=t0&&k.t<play){const s=clamp(k.v/14,.12,1);snd.play('slam',s);if(s>.4)snd.play('crash1',s);shake=Math.max(shake,s);this.puff(V(k.x,.1,k.z),Math.round(5+s*16),.6+s*1.5,.7);knock++}}
      shake=Math.max(0,shake-dt*1.5);const s=shake*shake*.4,t=A.time.value;cam.up.copy(U);cam.position.copy(P).add(V(Math.sin(t*61)*s,Math.sin(t*53+1)*s,Math.sin(t*47+2)*s));cam.lookAt(L);if(Math.abs(cam.fov-fov)>.001){cam.fov=fov;cam.updateProjectionMatrix()}};
    // 1. eyes to the ceiling
    const p0=P.clone(),l0=L.clone(),f0=fov,outside=!!keep.scene;snd.play('sting');snd.rumble(.5);
    if(outside){await this.tween(650,k=>{L.lerpVectors(l0,p0.clone().add(V(0,14,-5)),k)});this.el.classList.add('flash');await this.tween(160);A.setScene(null);P.copy(under);L.copy(lookUp);fov=f0===undefined?40:A.baseFov;await this.tween(60);this.el.classList.remove('flash')}
    else{const f1=A.baseFov;await this.tween(900,k=>{P.lerpVectors(p0,under,k);L.lerpVectors(l0,lookUp,k);fov=lerp(f0,f1,k)})}
    const hidden=this.hide().filter(o=>o&&o.visible);for(const o of hidden)o.visible=false;A.scene.add(G);A.hypeTarget=.7;
    // 2. something is up there
    this.say('','…');for(const[v,w]of[[.35,330],[.55,300],[.8,420]]){shake=v;snd.play('slam',v*.9);this.puff(V(rnd(-2,2),ROOF-.3,rnd(-3,1)),7,.7,-1.2);await this.tween(w)}
    // 3. and now it is in here
    this.hole.visible=this.die.visible=true;this.shaft.material.uniforms.k.value=1;frame(0);play=0;shake=1.25;this.rubble(110);this.puff(V(0,ROOF-.8,HOLE.z),40,2.6,-1.5);snd.play('thunder',1);snd.play('shatter');snd.play('crash');snd.rumble(0);A.flash.value=1;this.say('');
    const dur=R.frames.length*OUT,seat=V(0,6.4,10.6);follow.copy(L);await this.tween(dur*1000+120,(e,k)=>{const t=k*dur,m=clamp(t/.9,0,1);P.lerpVectors(under,seat,ease.io(m));follow.lerp(V(this.die.position.x*.85,Math.max(.8,this.die.position.y*.96),this.die.position.z*.85),.16);L.copy(follow)},t=>t);play=-1;frame(1e9);
    // 4. lean in over the winning face, the right way up
    const D=this.die.position.clone(),f=faces[R.face],up=f.up.clone().applyQuaternion(R.fix).applyQuaternion(this.die.quaternion).setY(0).normalize(),p1=P.clone(),l1=L.clone(),top=D.clone().add(V(0,RADIUS*.9,0)),p2=top.clone().add(V(0,6.4,0)).addScaledVector(up,-2.5),win=this.skin.userData.win.material;snd.play('drumroll');
    await this.tween(1150,k=>{P.lerpVectors(p1,p2,k);P.y+=Math.sin(k*Math.PI)*1.2;L.lerpVectors(l1,top,k);U.set(0,1,0).lerp(up,k*.9).normalize()});this.last=R.n;A.hypeTarget=.2;globalThis.speechSynthesis?.cancel();const[lead,tail]=phrase(R.n);await this.tween(250);await speak(lead,snd.muted);await this.tween(520);this.say(R.n);this.el.classList.add('done');snd.play('thwack');speak(tail,snd.muted); // said once, with no further comment
    let t=0;const glow=dt=>{t+=dt;win.opacity=.07+.06*Math.sin(t*5)};this.jobs.add(glow);await this.tween(700);await Promise.race([this.tween(3600),new Promise(r=>this.ready=r)]);this.ready=null;this.jobs.delete(glow);this.el.classList.remove('done');
    // 5. back up, and back to whatever it interrupted
    const p3=P.clone(),l3=L.clone();await this.tween(800,k=>{P.lerpVectors(p3,under,k);L.lerpVectors(l3,lookUp,k);U.lerp(V(0,1,0),k).normalize()});for(const o of hidden)o.visible=true;this.die.visible=false;A.hypeTarget=keep.hype;
    if(outside){this.el.classList.add('flash');await this.tween(160);G.removeFromParent();A.setScene(keep.scene,keep.afov);P.copy(keep.pos);L.copy(l0);U.copy(keep.up);fov=keep.fov;await this.tween(60);this.el.classList.remove('flash');await this.tween(300)}
    else{await this.tween(850,k=>{P.lerpVectors(under,p0,k);L.lerpVectors(lookUp,l0,k);fov=lerp(A.baseFov,keep.fov,k)});G.removeFromParent()}
    document.body.classList.remove('rolling');if(this.needsCount())for(const n of[3,2,1]){this.say(n);this.el.classList.add('count');snd.play('tick');await this.tween(430)}this.el.classList.remove('count');this.say('');
    A.side=null;cam.position.copy(keep.pos);cam.quaternion.copy(keep.q);cam.up.copy(keep.up);cam.fov=keep.fov;cam.updateProjectionMatrix();A.time.value=keep.time;snd.level=keep.level;this.active=false;A.pause(false);return R.n}
}
