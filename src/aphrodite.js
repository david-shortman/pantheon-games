// Aphrodite walks through the room the game is in, and you, the player, cannot help looking.
// Nothing is moved or paused: the camera's gaze drifts off the game towards her, snaps back, then steals another glance.
import * as THREE from 'three';
import {ball,limb,mesh as build,paint,mat} from './sisyphus-cast.js';import {ease} from './fx.js';
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),lerp=THREE.MathUtils.lerp,clamp=THREE.MathUtils.clamp;
const silk=mat.clone();silk.emissive.setHex(0x4a343c);silk.roughness=.6;const mesh=l=>{const m=build(l,silk);m.castShadow=false;return m}; // a little light of her own
const SKIN=0xf0c4a4,HAIR=0xe8b04a,HAIR2=0xd0923a,DRESS=0xfff4f6,ROSE=0xe87a9c,GOLD=0xe0aa3c;
function goddess(){const G=new THREE.Group(),J={};const node=(n,p,x,y,z,list)=>{const g=J[n]=new THREE.Group();g.position.set(x,y,z);p.add(g);g.add(mesh(list));return g};
  // a long gown that gathers at the hips and pools into pleats
  const rows=[[.05,0],[.5,.0],[.47,.12],[.36,.45],[.27,.85],[.245,1.06],[.2,1.2],[.165,1.32],[.18,1.44],[.215,1.56],[.19,1.66],[.08,1.72]],gown=new THREE.LatheGeometry(rows.map(a=>new THREE.Vector2(...a)),72),p=gown.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),a=Math.atan2(z,x),f=Math.max(0,1-y/1.1),k=1+.1*f*Math.cos(a*11+y*2.5);p.setXYZ(i,x*k,y,z*k*(y>1.3?.82:.95)-f*f*.12)}gown.computeVertexNormals();
  const hips=node('hips',G,0,0,0,[paint(gown,DRESS),paint(new THREE.TorusGeometry(.172,.022,8,36).rotateX(Math.PI/2).scale(1,1,.84).translate(0,1.33,0),GOLD),...[-1,1].map(s=>ball(DRESS,.085,s*.075,1.55,.075,1,1,.75)),limb(ROSE,V(-.2,1.66,.06),V(.2,1.2,.14),.03),limb(ROSE,V(.2,1.2,.14),V(.3,.5,.1),.03,.06)]);
  const torso=node('torso',hips,0,1.7,0,[limb(SKIN,V(0,-.06,0),V(0,.12,0),.062),ball(SKIN,.1,-.15,-.06,0),ball(SKIN,.1,.15,-.06,0),ball(SKIN,.13,0,-.06,.03,1.25,.6,.7),paint(new THREE.TorusGeometry(.1,.012,6,28).rotateX(1.25).translate(0,-.01,.035),GOLD)]);
  const head=node('head',torso,0,.14,0,[ball(SKIN,.15,0,.14,0,.92,1.14,.96),ball(SKIN,.06,0,.035,.07,1,.8,.9),ball(0xd83a5c,.024,0,.07,.139,1.3,.55,.5),...[-1,1].map(s=>limb(0xd83a5c,V(s*.018,.07,.142),V(s*.052,.088,.126),.008,.004)),ball(SKIN,.018,0,.125,.148,.8,1.2,1),...[-1,1].flatMap(s=>[ball(0xffffff,.032,s*.056,.165,.122,1.15,.75,.5),ball(0x2c7cc8,.018,s*.056,.163,.137,1,1.05,.5),ball(0x100a0a,.009,s*.056,.163,.145),limb(0x3a2010,V(s*.026,.184,.136),V(s*.06,.196,.133),.006),limb(0x3a2010,V(s*.06,.196,.133),V(s*.1,.18,.108),.006),limb(0xb07a34,V(s*.03,.226,.13),V(s*.062,.24,.125),.006),limb(0xb07a34,V(s*.062,.24,.125),V(s*.1,.224,.1),.005),ball(0xf09a90,.03,s*.088,.1,.1,1,.6,.5),ball(GOLD,.016,s*.142,.07,.01)]),
    ball(HAIR,.172,0,.185,-.03,.98,1.02,1),ball(HAIR,.1,0,.36,-.08,1.1,.8,1),ball(HAIR2,.06,0,.43,-.1),...[-1,1].map(s=>limb(HAIR,V(0,.315,.085),V(s*.135,.2,.085),.045,.05)),...Array.from({length:9},(_,i)=>{const a=-.95+i*.2375;return ball(i%2?GOLD:0xfff0f4,.024,Math.sin(a)*.165,.285,Math.cos(a)*.135+.005)}),paint(new THREE.SphereGeometry(.06,20,8,0,Math.PI).scale(1,.95,.3).translate(0,.335,.12),0xffc8d8)]);
  // waves of hair down her back, loose enough to sway
  J.locks=Array.from({length:11},(_,i)=>{const a=(i-5)*.3,L=.95+.16*Math.cos(i*2.1),g=new THREE.Group();g.position.set(Math.sin(a)*.12,.2,-.05-Math.cos(a)*.07);const cv=new THREE.CatmullRomCurve3(Array.from({length:8},(_,k)=>V(Math.sin(a)*(.02+k*.02)+Math.sin(k*1.5+i)*.04,-k*L/7,-.03-k*.008+Math.cos(k*1.5+i)*.03)));g.add(mesh([paint(new THREE.TubeGeometry(cv,32,.052,8),i%3?HAIR:HAIR2),ball(HAIR,.055,cv.getPoint(1).x,-L,cv.getPoint(1).z)]));head.add(g);return g});
  for(const[s,k]of[[-1,'L'],[1,'R']]){const a=node('arm'+k,torso,s*.19,-.07,0,[limb(SKIN,V(),V(0,-.3,0),.048,.038),paint(new THREE.TorusGeometry(.05,.012,6,20).rotateX(Math.PI/2).translate(0,-.16,0),GOLD)]);node('fore'+k,a,0,-.3,0,[limb(SKIN,V(),V(0,-.26,0),.037,.026),paint(new THREE.TorusGeometry(.034,.01,6,18).rotateX(Math.PI/2).translate(0,-.23,0),GOLD),ball(SKIN,.04,0,-.3,0,.75,1.25,.6),...[-1,0,1].map(i=>limb(SKIN,V(i*.015,-.32,0),V(i*.022,-.39,.01),.011,.008))])}
  G.traverse(o=>{if(o.isMesh)o.castShadow=false});G.userData=J;return G}
/* Where she walks in each place: scale, floor, path, and how far (in degrees) your eyes may wander from the game. */
const WALK={
  board:{s:3.3,from:[-11,-.9,-10.5],to:[11,-.9,-10.5],max:25,face:1.2},
  arcade:{s:2.7,from:[8.4,-.9,-9],to:[10.4,-.9,7.5],max:41,face:1.2},
  mountain:{s:14.5,from:[-46,-37,-74],to:[70,-37,-74],max:18,face:1.6}};
export class Aphrodite{
  constructor(A,fx,snd){Object.assign(this,{A,fx,snd,id:0,on:false,w:0,q:new THREE.Quaternion(),aim:V()})}
  build(){const G=this.root=new THREE.Group();this.her=goddess();G.add(this.her);this.hearts=Array.from({length:14},()=>{const s=new THREE.Shape();s.moveTo(0,-.07);s.bezierCurveTo(-.13,.01,-.07,.1,0,.045);s.bezierCurveTo(.07,.1,.13,.01,0,-.07);const h=new THREE.Mesh(new THREE.ShapeGeometry(s),new THREE.MeshBasicMaterial({color:0xff5c8a,transparent:true,side:THREE.DoubleSide,fog:false,depthWrite:false}));h.visible=false;G.add(h);return h})}
  /** where: 'board' | 'arcade' | 'mountain'; scene: the one the game is drawn in. `rise(k)` lets the game lift its own camera first. */
  async go(where,scene,rise){if(this.on)return;if(!this.root)this.build();const id=++this.id,ok=()=>id===this.id,{A,fx,snd,her,root:G}=this,D=WALK[where],J=her.userData,flip=where!=='arcade'&&Math.random()<.5,a=V(...(flip?D.to:D.from)),b=V(...(flip?D.from:D.to)),yaw=Math.atan2(b.x-a.x,b.z-a.z);
    this.on=true;this.w=0;this.max=D.max*Math.PI/180;this.face=D.face;this.s=D.s;scene.add(G);G.scale.setScalar(D.s);G.position.copy(a);let look=0,kiss=0,walk=1,at=0,pace=1/8.6;const spin=V();
    A.tickers.add((dt,t)=>{if(!ok())return false;at=Math.min(1,at+dt*pace*walk);G.position.lerpVectors(a,b,at);const s=Math.sin(t*3.1);her.position.y=Math.abs(s)*.018*walk;
      // turn to face whoever is watching
      spin.copy(A.camera.position).sub(G.position);let d=Math.atan2(spin.x,spin.z)-yaw;d=Math.atan2(Math.sin(d),Math.cos(d));her.rotation.y=yaw+d*look*.55;J.head.rotation.y=clamp(d*look*.45,-1.1,1.1);J.head.rotation.x=look*clamp(-Math.atan2(spin.y-D.s*D.face*1.5,Math.hypot(spin.x,spin.z)),-.5,.4);
      J.hips.rotation.z=s*.05*walk;J.torso.rotation.z=-s*.055*walk;J.torso.rotation.y=s*.06*walk;J.head.rotation.z=look*.12-s*.02;J.locks.forEach((l,i)=>{l.rotation.z=Math.sin(t*2.4+i*.5)*.07;l.rotation.x=-.1*walk+Math.sin(t*1.9+i)*.05});
      J.armL.rotation.set(s*.32*walk,0,-.14);J.armR.rotation.set(lerp(-s*.32*walk,-1.15,kiss),0,lerp(.14,-.25,kiss));J.foreL.rotation.x=-.25;J.foreR.rotation.x=lerp(-.25,-1.75,kiss);this.aim.copy(G.position).setY(G.position.y+D.s*D.face);
      for(const h of this.hearts)if(h.visible){const u=h.userData;u.l+=dt;if(u.l<0)continue;h.position.addScaledVector(u.v,dt);h.position.x+=Math.sin(u.l*5+u.p)*dt*.1;h.scale.setScalar(.6+u.l*.7);h.material.opacity=clamp(1.3-u.l/1.5,0,1);h.quaternion.copy(A.camera.quaternion);if(u.l>2)h.visible=false}});
    const gaze=(to,ms,e)=>{const w0=this.w;return fx.tween(ms,k=>{if(ok())this.w=lerp(w0,to,k)},e)};
    snd.play('harp');snd.play('choir');if(rise)fx.tween(1100,k=>{if(ok())rise(k)});await fx.wait(700);if(!ok())return;snd.far?.(true);await gaze(1,1500);if(!ok())return;
    await fx.wait(650);if(!ok())return;snd.play('giggle');await fx.tween(450,k=>{if(ok()){look=k;walk=1-k*.85}});if(!ok())return;await fx.tween(380,k=>{if(ok())kiss=k});if(!ok())return;await fx.wait(220);if(!ok())return;snd.play('kiss');
    spin.copy(A.camera.position).sub(G.position).normalize();for(const h of this.hearts){h.visible=true;h.position.set(spin.x*.3+(Math.random()-.5)*.1,1.78,spin.z*.3);h.userData={l:-Math.random()*.3,p:Math.random()*6,v:V(spin.x*.5+(Math.random()-.5)*.6,.1+Math.random()*.35,spin.z*.5+(Math.random()-.5)*.3)}}
    fx.tween(420,k=>{if(ok())kiss=1-k}).then(()=>fx.tween(450,k=>{if(ok()){look=1-k;walk=.15+k*.85}}));await fx.wait(550);if(!ok())return;
    snd.play('whoosh');snd.far?.(false);await gaze(0,230,ease.out);if(!ok())return; // focus!
    await fx.wait(950);if(!ok())return;snd.far?.(true);await gaze(.85,620);if(!ok())return;await fx.wait(650);if(!ok())return;snd.play('whoosh');snd.far?.(false);await gaze(0,230,ease.out);if(!ok())return;
    if(rise)await fx.tween(900,k=>{if(ok())rise(1-k)});if(!ok())return;pace=1/5;while(ok()&&at<1)await fx.wait(120);if(ok())this.stop()}
  stop(){if(!this.on)return;this.id++;this.on=false;this.w=0;this.root.removeFromParent();for(const h of this.hearts)h.visible=false;this.snd.far?.(false)}
  /** Bend the finished camera towards her, but never so far that the game leaves the view. */
  turn(cam){if(!this.on||this.w<=.001)return;const base=this.q.copy(cam.quaternion),up=cam.up;_m.lookAt(cam.position,this.aim,up);_q.setFromRotationMatrix(_m);const ang=base.angleTo(_q),half=Math.atan(Math.tan(cam.fov*Math.PI/360)*cam.aspect),lim=Math.min(this.max,half*.95);if(ang<1e-4)return;cam.quaternion.copy(base).slerp(_q,Math.min(1,lim/ang)*this.w);cam.updateMatrixWorld()}
}
const _m=new THREE.Matrix4(),_q=new THREE.Quaternion();
