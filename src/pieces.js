// Procedural pantheon. Every piece is two merged meshes: body (marble/obsidian) and trim (gold/ember bronze).
import {bonnet} from './nursery.js';import {setMaterials} from './hall-looks.js';import * as THREE from 'three';
import {mergeGeometries,mergeVertices} from 'three/addons/utils/BufferGeometryUtils.js';
const V=(x,y,z)=>new THREE.Vector3(x,y,z);
export const GODS={
  w:{k:['Zeus','King'],q:['Hera','Queen'],r:['Temple','Rook'],b:['Hermes','Bishop'],n:['Pegasus','Knight'],p:['Hoplite','Pawn']},
  b:{k:['Athena','King'],q:['Nike','Queen'],r:['Library','Rook'],b:['Socrates','Bishop'],n:['Trojan Horse','Knight'],p:['Scholar','Pawn']}};
export class Build{
  constructor(){this.body=[];this.trim=[]}
  add(part,g,x=0,y=0,z=0,rx=0,ry=0,rz=0,sx=1,sy=sx,sz=sx){
    g=g.index?g.toNonIndexed():g;
    for(const k of Object.keys(g.attributes))if(!['position','normal','uv'].includes(k))g.deleteAttribute(k);
    g.applyMatrix4(new THREE.Matrix4().compose(V(x,y,z),new THREE.Quaternion().setFromEuler(new THREE.Euler(rx,ry,rz)),V(sx,sy,sz)));
    this[part].push(g);return this;
  }
  limb(part,a,b,r,r2=r){
    const d=b.clone().sub(a),g=new THREE.CylinderGeometry(r2,r,d.length(),12);
    g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0,1,0),d.clone().normalize()));
    const m=a.clone().add(b).multiplyScalar(.5);this.add(part,g,m.x,m.y,m.z);
    this.ball(part,r,a.x,a.y,a.z);return this.ball(part,r2,b.x,b.y,b.z);
  }
  ball(part,r,x,y,z,sx=1,sy=1,sz=1){return this.add(part,new THREE.SphereGeometry(r,20,14),x,y,z,0,0,0,sx,sy,sz)}
  lathe(part,pts,seg=40,folds=0,depth=0,maxY=9){
    const g=new THREE.LatheGeometry(pts.map(p=>new THREE.Vector2(...p)),seg);
    if(folds){const p=g.attributes.position;for(let i=0;i<p.count;i++){
      const x=p.getX(i),y=p.getY(i),z=p.getZ(i),a=Math.atan2(z,x),k=y<maxY?1+Math.cos(a*folds)*depth*(1-y/maxY*.6):1;p.setX(i,x*k);p.setZ(i,z*k)}g.computeVertexNormals()}
    return this.add(part,g);
  }
  extrude(part,pts,depth,bevel,x,y,z,rx=0,ry=0,rz=0,s=1){
    const sh=new THREE.Shape();pts.forEach((p,i)=>p.length===2?(i?sh.lineTo(...p):sh.moveTo(...p)):sh.quadraticCurveTo(...p));
    const g=new THREE.ExtrudeGeometry(sh,{depth,bevelEnabled:bevel>0,bevelSize:bevel,bevelThickness:bevel,bevelSegments:3,curveSegments:10});
    g.translate(0,0,-depth/2);return this.add(part,g,x,y,z,rx,ry,rz,s);
  }
  plinth(r=.38){
    this.lathe('body',[[0,0],[r,0],[r,.07],[r*.93,.1],[r*.93,.13],[0,.13]]);
    return this.add('trim',new THREE.TorusGeometry(r*.95,.022,10,48),0,.1,0,Math.PI/2);
  }
  // Classic chess tops, shared by both armies so every piece reads at a glance
  kingTop(y){this.lathe('trim',[[0,y-.02],[.165,y-.02],[.175,y+.05],[.16,y+.07],[.25,y+.23],[.22,y+.25],[.1,y+.3],[0,y+.32]],36);
    this.add('trim',new THREE.BoxGeometry(.085,.36,.07),0,y+.47,0);return this.add('trim',new THREE.BoxGeometry(.27,.085,.07),0,y+.51,0)}
  queenTop(y){this.lathe('trim',[[0,y-.02],[.15,y-.02],[.16,y+.04],[.145,y+.06],[.27,y+.25],[.23,y+.25],[.12,y+.2],[0,y+.22]],36);
    for(let i=0;i<8;i++){const a=i/8*Math.PI*2;this.ball('trim',.052,Math.cos(a)*.25,y+.28,Math.sin(a)*.25)}return this.ball('trim',.085,0,y+.29,0)}
  mitre(y){this.lathe('body',[[.1,y],[.17,y+.07],[.195,y+.16],[.17,y+.28],[.1,y+.4],[.03,y+.48],[0,y+.49]],36);
    this.add('trim',new THREE.CylinderGeometry(.2,.2,.04,32),.015,y+.24,0,0,0,.7,1,1,.95);
    this.add('trim',new THREE.TorusGeometry(.125,.03,10,32),0,y+.015,0,Math.PI/2);return this.ball('trim',.055,0,y+.52,0)}
  battlements(y){this.add('body',new THREE.CylinderGeometry(.38,.32,.14,40),0,y+.07,0).add('trim',new THREE.TorusGeometry(.375,.022,8,48),0,y+.13,0,Math.PI/2);
    for(let i=0;i<6;i++){const a=i/6*Math.PI*2,s=new THREE.Shape();s.absarc(0,0,.385,a,a+.66,false);s.absarc(0,0,.25,a+.66,a,true);
      this.add('body',new THREE.ExtrudeGeometry(s,{depth:.17,bevelEnabled:false,curveSegments:8}),0,y+.14,0,-Math.PI/2)}
    return this.add('body',new THREE.CylinderGeometry(.24,.24,.03,32),0,y+.15,0)}
  wing(part,x,y,z,ry,rz,s){
    for(let i=0;i<5;i++)this.add(part,new THREE.SphereGeometry(.1,10,8),x+Math.sign(x||1)*i*.035*s*Math.cos(rz),y+i*.045*s,z+.04*i*s,0,ry,rz+i*.16*Math.sign(x),.28*s,(2.5-i*.28)*s,.7*s);
    return this;
  }
}
export const robe=(b,h,r=.3)=>b.lathe('body',[[r,.13],[r*.96,.2],[r*.78,h*.45],[r*.62,h*.6],[r*.7,h*.72],[r*.78,h*.82],[r*.6,h*.9],[r*.25,h*.95],[r*.22,h]],72,11,.075,h*.62);
const M={
  k(side){const b=new Build().plinth(.42);robe(b,1.3,.34);
    b.ball('body',.15,0,1.42,0,1,1.12,1);
    if(side==='w'){b.add('body',new THREE.ConeGeometry(.12,.3,16),0,1.29,-.07,Math.PI+.25);               // beard
    b.add('body',new THREE.SphereGeometry(.165,16,12),0,1.42,.045,0,0,0,1,1.15,.85);          // hair
    for(let i=0;i<9;i++){const a=i/8*Math.PI;b.ball('body',.062,Math.cos(a)*.145,1.33+(i%2)*.04,.03+Math.sin(a)*.12,1,1.5,1)}}
    else{b.add('body',new THREE.SphereGeometry(.165,16,12),0,1.4,.05,0,0,0,1,1.25,.8);b.limb('body',V(0,1.3,.14),V(0,.95,.2),.07,.03)}
    b.add('trim',new THREE.TorusGeometry(.215,.034,8,40),0,1.0,0,Math.PI/2,.62,0,1,1,1);
    b.kingTop(1.52);
    b.add('trim',new THREE.TorusGeometry(.215,.025,8,32),0,.78,0,Math.PI/2);
    b.limb('body',V(-.22,1.08,0),V(-.35,.82,-.12),.075,.055);
    if(side==='w'){ // raised thunderbolt
      b.limb('body',V(.22,1.08,0),V(.41,1.2,0),.078,.06).limb('body',V(.41,1.2,0),V(.43,1.46,-.02),.06,.05);
      b.extrude('trim',[[.02,.46],[.13,.46],[.05,.14],[.16,.14],[.03,-.12],[.12,-.12],[-.12,-.5],[-.03,-.2],[-.12,-.2],[-.02,.04],[-.12,.04]],.02,.008,.43,1.6,-.04,0,.3,-.3,.82);
    }else{ // spear and aspis
      b.limb('body',V(.22,1.08,0),V(.4,.96,-.1),.078,.055);
      b.limb('trim',V(.43,.13,-.12),V(.43,1.62,-.12),.024).add('trim',new THREE.ConeGeometry(.06,.26,4),.43,1.76,-.12);
      b.ball('body',.24,-.42,.66,-.06,.34,1,1).add('trim',new THREE.TorusGeometry(.24,.03,8,36),-.42,.66,-.06,0,Math.PI/2,0).ball('trim',.07,-.49,.66,-.06);
    }return b},
  q(side){const b=new Build().plinth(.4);robe(b,1.18,.31);
    b.add('trim',new THREE.TorusGeometry(.195,.024,8,32),0,.71,0,Math.PI/2).add('trim',new THREE.TorusGeometry(.2,.024,8,36),0,.92,0,Math.PI/2,-.6);
    b.limb('body',V(-.2,1,0),V(-.3,.78,-.14),.06,.048).limb('body',V(.2,1,0),V(.36,.95,-.06),.06,.048);
    b.ball('body',.135,0,1.3,0,1,1.12,1).queenTop(1.39);
    b.limb('trim',V(.38,.13,-.07),V(.38,1.2,-.07),.02).ball('trim',.07,.38,1.26,-.07);
    if(side==='b')for(const s of[-1,1])for(let i=0;i<5;i++){const L=.55-i*.06;b.extrude(i%2?'trim':'body',[[0,-.03],[L*.4,-.075,L,-.02],[L*.5,.07,0,.05]],.012,.01,s*.1,.92-i*.05,.16,0,s>0?-.5:Math.PI+.5,.9-i*.2)}
    return b},
  b(side){const b=new Build().plinth(.35);robe(b,1.02,.25);
    b.mitre(1.0);
    b.limb('body',V(.16,.86,0),V(.29,.74,-.1),.052,.042).limb('body',V(-.16,.86,0),V(-.22,.62,-.12),.052,.042);
    if(side==='w'){
      b.limb('trim',V(.3,.13,-.11),V(.3,1.16,-.11),.018).ball('trim',.045,.3,1.2,-.11);
      for(let i=0;i<26;i++){const t=i/26*Math.PI*4;for(const s of[0,Math.PI])b.ball('trim',.018,.3+Math.cos(t+s)*.055,.72+i*.015,-.11+Math.sin(t+s)*.055)}
      b.wing('trim',.35,1.08,-.11,0,-.8,.35).wing('trim',.25,1.08,-.11,0,.8,.35);
    }else{ // philosopher: staff and scroll
      b.limb('trim',V(.3,.13,-.11),V(.3,1.16,-.11),.02);
b.ball('trim',.05,.3,1.2,-.11).add('trim',new THREE.CylinderGeometry(.055,.055,.3,14),-.22,.66,-.16,0,.3,Math.PI/2);
    }return b},
  n(){const b=new Build().plinth(.37);
    b.lathe('body',[[.3,.13],[.26,.2],[.2,.27],[0,.3]]);
    // profile faces -x in shape space, rotated so the muzzle points forward (-z)
    b.extrude('body',[[.22,.0],[.34,.42,.16,.78],[.1,.94,.02,.98],[.03,1.1],[-.06,1.0],[-.2,.93,-.3,.74],[-.43,.6],[-.42,.5],[-.35,.47],[-.22,.56,-.14,.58],[-.2,.36,-.24,0]],.12,.06,0,.2,0,0,-Math.PI/2,0);
    for(let i=0;i<8;i++){const t=i/7;b.add('trim',new THREE.SphereGeometry(.07,10,8),0,.4+t*.78,.29-t*t*.2+Math.sin(t*3)*.02,-.5,0,0,.5,1.35,.8)}
    for(const s of[-1,1]){b.ball('trim',.024,s*.115,1.0,-.15);b.add('body',new THREE.ConeGeometry(.04,.14,8),s*.06,1.25,-.02,-.1,0,-s*.15);
      for(let i=0;i<7;i++){const L=.62-i*.055;b.extrude(i%2?'trim':'body',[[0,-.03],[L*.4,-.075,L,-.02],[L*.5,.07,0,.05]],.012,.01,s*(.13+i*.008),.46+i*.035,.04,0,-Math.PI/2+s*.55,1.15-i*.17)}}
    return b},
  r(side){const b=new Build();
    [[.8,.07],[.7,.07],[.62,.06]].reduce((y,[w,h],i)=>{b.add(i===1?'trim':'body',new THREE.BoxGeometry(w,h,w),0,y+h/2,0);return y+h},0);
    b.add('body',new THREE.BoxGeometry(.3,.52,.3),0,.46,0);
    for(const x of[-.23,0,.23])for(const z of[-.23,0,.23])if(x||z){
      const c=new THREE.CylinderGeometry(.042,.053,.5,12);b.add('body',c,x,.45,z);b.add('trim',new THREE.BoxGeometry(.12,.035,.12),x,.715,z)}
    b.add('trim',new THREE.CylinderGeometry(.33,.33,.04,36),0,.75,0).battlements(.77);
    return b},
  p(side){const b=new Build().plinth(.29);
    b.lathe('body',[[.22,.13],[.19,.2],[.13,.3],[.14,.36],[.2,.46],[.2,.52],[.1,.58],[.07,.64]],40);
    b.add('trim',new THREE.TorusGeometry(.142,.018,8,28),0,.32,0,Math.PI/2);
    b.add('body',new THREE.CylinderGeometry(.17,.19,.045,32),0,.6,0).ball('body',.185,0,.78,0);b.add('trim',new THREE.TorusGeometry(.178,.016,8,32),0,.605,0,Math.PI/2);
    return b}
};
const H={k:2.2,q:1.8,b:1.58,n:1.35,r:1.12,p:.98};
// Sticker outline: white line plus a hairline dark edge, constant width on screen. Nudged back in depth so only the
// silhouette shows (no lines inside a piece) while it still draws over pieces standing behind.
const rim=(px,color,back)=>new THREE.ShaderMaterial({side:THREE.BackSide,uniforms:{c:{value:new THREE.Color(...color)}},
  vertexShader:`void main(){vec4 v=modelViewMatrix*vec4(position,1.);vec3 n=normalize(normalMatrix*normal);vec4 p=projectionMatrix*v;
    vec2 d=n.xy/max(length(n.xy),1e-4);p.xy+=d*vec2(projectionMatrix[0][0]/projectionMatrix[1][1],1.)*${px.toFixed(5)}*p.w;
    vec4 b=projectionMatrix*vec4(v.xy,v.z-${back.toFixed(2)},1.);p.z=b.z/b.w*p.w;gl_Position=p;}`,
  fragmentShader:'uniform vec3 c;void main(){gl_FragColor=vec4(c,1.);}'});
const EDGE=rim(.0074,[.012,.014,.03],.17),RIMS={w:[rim(.0052,[.86,.86,.86],.14),EDGE],b:[rim(.0052,[.86,.03,.03],.14),EDGE]}; // white = yours, red = Athena's
const HAT={p:[.8,.13],k:[1.72,.17],q:[1.5,.15],b:[1.28,.14]}; // bonnet height and size on Baby
export class PieceFactory{
  constructor(marbleTex){
    const S=o=>new THREE.MeshStandardMaterial(o);
    this.mats={w:{body:S({color:0xe6dcc6,map:marbleTex,roughness:.72,envMapIntensity:.55}),trim:S({color:0xffc04a,metalness:1,roughness:.5,envMapIntensity:2.1})},
      b:{body:S({color:0x1c2230,roughness:.6,metalness:.05,envMapIntensity:1.3}),trim:S({color:0x4a9fd0,metalness:.7,roughness:.5,envMapIntensity:1.6,emissive:0x1a6aa8,emissiveIntensity:.18})}};
    this.burning=this.mats.b.trim.clone();this.burning.color.setHex(0x4aa8ff);this.burning.emissive.setHex(0x1466ff);this.burning.emissiveIntensity=1;
    this.cache={};this.look='medium';const more=setMaterials(marbleTex);this.sets={medium:this.mats,...more};this.burns={medium:this.burning};for(const l in more)this.burns[l]=more[l].b.trim.clone();this.burns.easy.color.setHex(0xff5cc0);this.burns.easy.emissive.setHex(0xff2a90);this.burns.easy.emissiveIntensity=.5;this.burns.baby.emissive.setHex(0xf0a040);this.burns.baby.emissiveIntensity=.25;
  }
  geo(c,t){return this.cache[c+t]??=(()=>{const b=M[t](c);const body=mergeGeometries(b.body),trim=mergeGeometries(b.trim);let o=mergeGeometries([body,trim]);o.deleteAttribute('uv');o.deleteAttribute('normal');o=mergeVertices(o,1e-3);o.computeVertexNormals();return{body,trim,o}})()}
  make(c,t){
    const g=new THREE.Group(),geo=this.geo(c,t);
    for(const part of['body','trim']){const m=new THREE.Mesh(geo[part],c==='b'&&t==='k'&&part==='trim'?this.burns[this.look]:this.sets[this.look][c][part]);m.castShadow=m.receiveShadow=true;g.add(m)}
    for(const r of RIMS[c]){const m=new THREE.Mesh(geo.o,r);m.userData.rim=true;g.add(m)}
    g.rotation.y=c==='w'?-.35:Math.PI-.3;if(t==='r')g.rotation.y=0;if(t==='n')g.rotation.y=c==='w'?.75:Math.PI+.75;
    if(this.look==='baby'&&HAT[t]){const[y,r,z=0]=HAT[t],b=bonnet(r,c==='w'?0xffffff:0xf8dc88,t==='p'||t==='k');b.position.set(0,y,z);g.add(b)}
    const hit=new THREE.Mesh(new THREE.CylinderGeometry(.3,.34,H[t]*.92,8),new THREE.MeshBasicMaterial());hit.position.y=H[t]*.46;hit.visible=false;g.add(hit);
    g.userData={c,t,h:H[t],hit};return g;
  }
}
