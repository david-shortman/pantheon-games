// The cat. It has no interest in chess.
import * as THREE from 'three';
import {ball,limb,mesh,paint} from './sisyphus-cast.js';import {ease} from './fx.js';
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),O=0xe08a38,D=0xb05c1c,W=0xf8ecd8,P=0xe88a8a,lerp=THREE.MathUtils.lerp;
export class Cat{
  constructor(A,fx,snd){Object.assign(this,{A,fx,snd});const G=this.root=new THREE.Group();G.visible=false;
    const ears=[-1,1].flatMap(s=>[paint(new THREE.ConeGeometry(.15,.3,4).rotateY(.78).translate(s*.21,.33,0),O),paint(new THREE.ConeGeometry(.085,.2,4).rotateY(.78).translate(s*.21,.31,.05),P)]);
    this.body=new THREE.Group();this.body.add(mesh([ball(O,.42,0,.78,-.1,.92,.95,1.55),ball(W,.3,0,.72,.42,.85,1,.7),...[-.45,-.15,.15].map(z=>paint(new THREE.TorusGeometry(.385,.035,6,20,Math.PI).translate(0,.8,z),D))]));G.add(this.body);
    const H=this.head=new THREE.Group();H.position.set(0,1.28,.56);H.add(mesh([ball(O,.38,0,0,0,1.1,.95,.95),ball(W,.17,-.09,-.13,.28,1,.8,.8),ball(W,.17,.09,-.13,.28,1,.8,.8),ball(P,.055,0,-.04,.41,1.2,.8,.8),...ears,...[-1,0,1].map(i=>limb(D,V(i*.1,.34,.1),V(i*.1,.22,.3),.025)),...[-1,1].flatMap(s=>[0,1,2].map(i=>limb(0xffffff,V(s*.2,-.1-i*.035,.33),V(s*.56,-.04-i*.08,.3),.007)))]));
    this.eyes=[-1,1].map(s=>{const e=new THREE.Group();e.position.set(s*.16,.07,.3);e.add(new THREE.Mesh(new THREE.SphereGeometry(.1,16,12).scale(1,1.05,.6),new THREE.MeshStandardMaterial({color:0xb8e040,roughness:.2,emissive:0x50701a,emissiveIntensity:.5})));const p=new THREE.Mesh(new THREE.SphereGeometry(.065,12,10).scale(.42,1.15,.5),new THREE.MeshBasicMaterial({color:0x0a0806}));p.position.z=.045;e.add(p);H.add(e);e.userData.pupil=p;return e});G.add(H);
    this.legs=[[-.2,.38],[.2,.38],[-.2,-.55],[.2,-.55]].map(([x,z])=>{const l=new THREE.Group();l.position.set(x,.62,z);l.add(mesh([limb(O,V(),V(0,-.48,0),.1,.085),ball(W,.11,0,-.55,.04,1,.65,1.25)]));G.add(l);return l});
    this.tail=[];let p=G;for(let i=0;i<7;i++){const t=new THREE.Group();t.position.copy(i?V(0,.2,0):V(0,.95,-.72));t.add(mesh([limb(i%2?D:O,V(),V(0,.2,0),.075-i*.004)]));p.add(t);p=t;this.tail.push(t)}
    G.traverse(o=>{if(o.isMesh)o.castShadow=true});G.scale.setScalar(1.25);A.hallScene.add(G);this.walk=0;this.paw=0;this.flinch=0;this.smug=0;
    let blink=0;A.tickers.add((dt,t)=>{if(!G.visible)return;this.flinch*=Math.exp(-dt*5);const w=this.walk,s=Math.sin(t*11);this.legs.forEach((l,i)=>{l.rotation.x=w*(i===0||i===3?s:-s)*.6;if(i===0)l.rotation.x-=this.paw*1.75});this.body.position.y=w*Math.abs(s)*.05;
      this.tail.forEach((q,i)=>{q.rotation.x=i?.12+.2*Math.sin(t*2.2-i*.5):-.75+this.smug*.6;q.rotation.z=.16*Math.sin(t*(2.6+this.flinch*12)-i*.6)});this.head.scale.set(1+this.flinch*.12,1-this.flinch*.2,1);if(t>blink+.14)blink=t+1.5+Math.random()*3;for(const e of this.eyes){e.scale.y=t>blink&&!this.flinch?.12:1-this.smug*.55;e.userData.pupil.scale.x=1+this.flinch*2.4+this.paw*.8}})}
  /** Come in from `side` and stop beside `king`, one paw up. */
  async arrive(king,side,ok){const{root:G,snd,fx}=this;this.side=side;const x1=king.x+side*1.75,x0=side*10.5;G.position.set(x0,0,king.z+.15);G.rotation.set(0,-side*Math.PI/2,0);this.head.rotation.set(0,0,0);G.visible=true;this.walk=1;this.paw=0;this.smug=0;snd.play('meow',1);
    await fx.tween(1500,(e,k)=>{if(!ok())return;G.position.x=lerp(x0,x1,k);G.position.y=Math.abs(G.position.x)>4.9?-.1:0},t=>1-(1-t)**1.6);if(!ok())return;this.walk=0;
    await fx.tween(420,k=>{if(ok())this.head.rotation.y=side*k*1.25});if(!ok())return;await fx.wait(260);if(!ok())return;snd.play('meow',.6);fx.tween(380,k=>{if(ok())this.paw=k},ease.out)}
  /** A swipe shoves it, anything else startles it. */
  react(k){const G=this.root,x=G.position.x,d=k==='left'?-.3:k==='right'?.3:0;this.flinch=1;this.paw=Math.max(.25,this.paw-.25);this.fx.tween(170,e=>{G.position.x=x+d*e;G.rotation.z=-d*.5*(1-e)},ease.out);this.fx.burst(V(x-this.side*.6,1.5,G.position.z),14,[2,1.5,.5],{speed:3,up:2.5,s:.2})}
  async flee(ok){const G=this.root,x=G.position.x,s=this.side;this.flinch=1.6;this.paw=0;this.walk=2.4;this.snd.play('yowl');this.head.rotation.y=0;await this.fx.tween(900,(e,k)=>{if(!ok())return;G.position.x=lerp(x,s*13,k*k);G.position.y=Math.abs(Math.sin(k*9))*.7;G.rotation.y=-s*Math.PI/2+Math.PI*Math.min(1,k*5);G.rotation.z=Math.sin(k*26)*.14},t=>t);this.hide()}
  async stroll(ok){const G=this.root,x=G.position.x,s=this.side;this.paw=0;this.smug=1;this.head.rotation.y=0;this.snd.play('purr');await this.fx.tween(350,k=>{if(ok())G.rotation.y=-s*Math.PI/2+Math.PI*k});this.walk=.8;await this.fx.tween(2300,(e,k)=>{if(ok())G.position.x=lerp(x,s*12,k)},t=>t);this.hide()}
  hide(){this.root.visible=false;this.walk=0}
}
