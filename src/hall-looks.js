// The hall in three moods, and the chess set to match: toy plastic with daisies and lollipops, marble, or obsidian and embers.
import * as THREE from 'three';
import {flower,lollipop,skull,deadTree} from './sisyphus-looks.js';import {mesh} from './sisyphus-cast.js';import {block,duck,stack,teddy,balloon,PASTEL} from './nursery.js';
const S=o=>new THREE.MeshStandardMaterial(o),C=(r,g,b)=>new THREE.Color(r,g,b);
const LOOK={
  baby:{key:[0xfff0e0,1.9],hemi:[0xc0dcff,0xffc0d8,1],rim:[0xffc8e0,1.2],fog:0x2c2444,board:C(1.3,1.12,1.35),eye:C(.5,.8,1.1),fire:[C(.6,.3,.42),C(.3,.3,.6)],king:0xffa8d0,flame:C(1.1,.95,1.4)},
  easy:{key:[0xffe8f4,2.1],hemi:[0xb8c8ff,0xff9cc8,.95],rim:[0xff9cd8,1.6],fog:0x2c1a34,board:C(1.25,1.1,1.5),eye:C(1.1,.35,.8),fire:[C(.62,.16,.42),C(.36,.08,.6)],king:0xff5cc0,flame:C(1.1,.8,1.5)},
  medium:{key:[0xffd9a0,1.75],hemi:[0x5b6fc0,0x3a2010,.4],rim:[0x6f8fff,1.5],fog:0x17131a,board:C(1,1,1),eye:C(.12,.6,1.25),fire:[C(.16,.5,1),C(.02,.1,1)],king:0x2f7bff,flame:C(1,1,1)},
  hard:{key:[0xff7050,1.15],hemi:[0x6a2a3c,0x3a0a08,.42],rim:[0xff3018,2.2],fog:0x200808,board:C(.62,.34,.34),eye:C(1.9,.08,.04),fire:[C(1,.32,.05),C(.9,.04,.01)],king:0xff4a18,flame:C(1.25,.55,.4)}};
/** Piece materials for each look. */
export const setMaterials=tex=>({
  baby:{w:{body:S({color:0xf8a8c4,roughness:.45}),trim:S({color:0xfff4e0,roughness:.4})},b:{body:S({color:0x7cbcec,roughness:.45}),trim:S({color:0xf8dc88,roughness:.4})}},
  easy:{w:{body:S({color:0xffd23c,roughness:.22,envMapIntensity:1.3}),trim:S({color:0xff4f96,roughness:.22,envMapIntensity:1.3})},b:{body:S({color:0x2f9cf0,roughness:.22,envMapIntensity:1.3}),trim:S({color:0x62d64a,roughness:.22,envMapIntensity:1.3})}},
  hard:{w:{body:S({color:0xb8aa94,map:tex,roughness:.85,envMapIntensity:.4}),trim:S({color:0x8c1a12,roughness:.4,metalness:.5,emissive:0x500804,emissiveIntensity:.6})},b:{body:S({color:0x0c0a0e,roughness:.14,metalness:.25,envMapIntensity:2.4}),trim:S({color:0xff3a10,roughness:.5,emissive:0xff2a06,emissiveIntensity:.85})}}});
export class HallLooks{
  constructor(A,fx,factory){Object.assign(this,{A,fx,factory,now:'medium',decor:{}})}
  /** Things standing on the dais, clear of the board and of Athena's books. */
  build(l){const G=new THREE.Group(),spots=[[-6.1,1.2],[-5.9,-5.2],[-2.6,-6.3],[2.7,-6.3],[5.9,-.6],[6.4,1.4],[-3.4,6.2],[3.6,6.2],[-5.6,4.9],[5.2,5]],dim=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.8,color:l==='easy'||l==='baby'?0x9a9a9a:0xb0a8a0}),put=(g,x,z,s=1,y=-.1,turn=0)=>{const m=mesh([g.index?g.toNonIndexed():g],dim);m.position.set(x,y,z);m.rotation.y=Math.atan2(-x,10-z)+turn;m.scale.setScalar(s);m.receiveShadow=true;G.add(m)};
    if(l==='baby'){const mk=[()=>block(1.25,PASTEL[0],0),()=>teddy(1.15),()=>balloon(3),()=>balloon(2.5,PASTEL[1]),()=>stack(.95),()=>duck(.8),()=>block(.85,PASTEL[2],1),()=>duck(.7),()=>block(.8,PASTEL[3],2),()=>teddy(.75)];spots.forEach(([x,z],i)=>put(mk[i](),x,z,1));put(block(.9,PASTEL[4],3),spots[0][0]+.15,spots[0][1],1,1.15,.4);put(balloon(3.6,PASTEL[3]),spots[2][0]+.7,spots[2][1]-.3)}
    else if(l==='easy'){spots.forEach(([x,z],i)=>{if(i<4)put(lollipop(2.2+i%2*.7),x,z,1);for(let k=0;k<5;k++)put(flower(1,k%3?0xffffff:0xffc8e4),x+Math.sin(k*2.4+i)*.75,z+Math.cos(k*2.4+i)*.5,.75+((k*7+i)%5)*.08)})}
    else spots.forEach(([x,z],i)=>i<4?put(deadTree(2.6),x,z,1):put(skull(),x,z,.9+(i%3)*.3,-.1,Math.PI));
    this.A.hallScene.add(G);return G}
  set(l){if(l===this.now)return;this.now=l;const D=LOOK[l],A=this.A,{key,hemi,rim}=A.lamps;key.color.setHex(D.key[0]);key.intensity=D.key[1];hemi.color.setHex(D.hemi[0]);hemi.groundColor.setHex(D.hemi[1]);hemi.intensity=D.hemi[2];rim.color.setHex(D.rim[0]);rim.intensity=D.rim[1];
    A.hallScene.fog.color.setHex(D.fog);A.top.material.color.copy(D.board);A.hall.eyeColor.value.copy(D.eye);A.crown.a.value.copy(D.fire[0]);A.crown.b.value.copy(D.fire[1]);A.flameTint.value.copy(D.flame);this.fx.kingLight.color.setHex(D.king);this.factory.look=l;
    if(l!=='medium')this.decor[l]??=this.build(l);for(const k in this.decor)this.decor[k].visible=k===l}
}
