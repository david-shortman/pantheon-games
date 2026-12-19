// Athena's lecture theatre: chalked slate floor, lectern, books and a watching owl.
import * as THREE from 'three';
const rnd=(a=1,b=0)=>b+Math.random()*(a-b),V=(x,y,z)=>new THREE.Vector3(x,y,z),TAU=Math.PI*2;
const HAND='"Chalkduster","Bradley Hand","Segoe Print",cursive';
function tex(w,h,draw){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return t}
function slate(g,w,h){g.fillStyle='#1c2a28';g.fillRect(0,0,w,h);for(let i=0;i<60;i++){g.save();g.translate(rnd(w),rnd(h));g.rotate(rnd(3));g.fillStyle=`rgba(200,220,210,${rnd(.035,.008)})`;g.fillRect(0,0,rnd(700,150),rnd(120,30));g.restore()}}
// chalk helpers, all in a unit of roughly 100px
const chalk=(g,a=.8,w=4,c='235,240,230')=>{g.strokeStyle=g.fillStyle=`rgba(${c},${a})`;g.lineWidth=w;g.lineCap=g.lineJoin='round'};
const poly=(g,pts,close)=>{for(let k=0;k<2;k++){g.beginPath();pts.forEach((p,i)=>g[i?'lineTo':'moveTo'](p[0]+rnd(2,-2),p[1]+rnd(2,-2)));close&&g.closePath();g.stroke()}};
const circ=(g,x,y,r)=>{g.beginPath();g.arc(x,y,r,0,TAU);g.stroke()};
const text=(g,s,x,y,px)=>{g.font=`${px}px ${HAND}`;g.textAlign='center';g.textBaseline='middle';g.fillText(s,x,y)};
const DRAW={
  pythagoras(g){poly(g,[[-60,50],[60,50],[-60,-40]],1);poly(g,[[-60,50],[60,50],[60,170],[-60,170]],1);poly(g,[[-60,50],[-150,50],[-150,-40],[-60,-40]],1);poly(g,[[60,50],[-60,-40],[30,-160],[150,-70]],1);text(g,'a²+b²=c²',190,120,40)},
  circle(g){circ(g,0,0,130);circ(g,0,0,65);poly(g,[[0,-130],[113,65],[-113,65]],1);poly(g,[[0,0],[113,65]]);text(g,'π',30,-18,56);text(g,'r',62,18,30)},
  spiral(g){g.beginPath();for(let i=0;i<220;i++){const a=i*.09,r=5+i*.68;g.lineTo(Math.cos(a)*r,Math.sin(a)*r)}g.stroke();poly(g,[[0,0],[170,-60]])},
  knight(g){for(let i=0;i<=5;i++){poly(g,[[-125+i*50,-125],[-125+i*50,125]]);poly(g,[[-125,-125+i*50],[125,-125+i*50]])}text(g,'♞\uFE0E',0,0,52);chalk(g,.95,5,'255,214,120');for(const[a,b]of[[1,2],[2,1],[-1,2],[-2,1],[1,-2],[2,-1],[-1,-2],[-2,-1]])circ(g,a*50,b*50,13)},
  platonic(g){poly(g,[[0,-130],[115,-60],[115,70],[0,140],[-115,70],[-115,-60]],1);poly(g,[[0,-130],[0,10],[115,70]]);poly(g,[[0,10],[-115,70]]);poly(g,[[-115,-60],[0,10],[115,-60]])},
  owl(g){g.beginPath();g.ellipse(0,20,90,120,0,0,TAU);g.stroke();circ(g,-36,-45,32);circ(g,36,-45,32);circ(g,-36,-45,9);circ(g,36,-45,9);poly(g,[[-10,-22],[10,-22],[0,5]],1);poly(g,[[-78,-60],[-70,-125],[-25,-95]]);poly(g,[[78,-60],[70,-125],[25,-95]]);for(let i=0;i<4;i++)poly(g,[[-40+i*26,50],[-27+i*26,66],[-14+i*26,50]])}};
const put=(g,k,x,y,s,r=0)=>{g.save();g.translate(x,y);g.rotate(r);g.scale(s,s);chalk(g,.72,4.5);DRAW[k](g);g.restore()};
export class Academy{
  constructor(A){this.A=A;const S=A.scene,gold=A.gold;
    const wood=new THREE.MeshStandardMaterial({color:0x4a2c17,roughness:.7}),add=(g,m,x=0,y=0,z=0,ry=0,p=S)=>{const o=new THREE.Mesh(g,m);o.position.set(x,y,z);o.rotation.y=ry;o.castShadow=o.receiveShadow=true;p.add(o);return o};
    // the dais is one big slate, with the lesson chalked all around the board (12 px per .0875 unit)
    const floor=tex(2400,2400,(g,W)=>{slate(g,W,W);const c=W/2,u=W/15; // 15 world units across
      chalk(g,.35,5);circ(g,c,c,7.28*u);circ(g,c,c,7.12*u);
      put(g,'circle',c-6.05*u,c+.9*u,.62);put(g,'platonic',c-5.95*u,c+3*u,.5,.3);put(g,'spiral',c+6*u,c-1.1*u,.62);put(g,'knight',c+6.02*u,c+1.6*u,.66);
      put(g,'pythagoras',c-1.9*u,c-6.02*u,.52);put(g,'owl',c+.9*u,c-6.02*u,.6);put(g,'circle',c+3*u,c-5.85*u,.45);put(g,'pythagoras',c-.5*u,c+6.1*u,.5);
      chalk(g,.6,3);for(const[s,x,y,r,p]of[['ΜΑΤ',-6,-1.6,-.15,66],['γνῶθι σεαυτόν',-3.9,-5.6,-.1,40],['√64 = 8',5.95,-2.9,.1,50],['Σ',5.8,3.3,.1,110],['x → ∞',-6,-2.8,.12,46]]){g.save();g.translate(c+x*u,c+y*u);g.rotate(r);text(g,s,0,0,p);g.restore()}});
    const fl=add(new THREE.CircleGeometry(7.46,96),new THREE.MeshLambertMaterial({map:floor}),0,-.112,0);fl.rotation.x=-Math.PI/2;
    // lectern
    const L=new THREE.Group();L.position.set(8.3,-.9,-9);L.rotation.y=-.7;S.add(L);add(new THREE.CylinderGeometry(.45,.7,3,8),wood,0,1.5,0,0,L);add(new THREE.BoxGeometry(2.1,.14,1.5),wood,0,3.15,0,0,L).rotation.x=.3;
    for(const s of[-1,1]){const p=add(new THREE.BoxGeometry(.9,.1,1.15),new THREE.MeshStandardMaterial({color:0xe8dcc0,roughness:1}),s*.46,3.3,.02,0,L);p.rotation.set(.3,0,s*-.1)}
    this.owl=this.makeOwl();this.owl.scale.setScalar(1.35);this.owl.position.set(8.3,2.75,-9.15);S.add(this.owl);
    // reading piles on the slate, clear of the board
    const books=(x,z,n,r)=>{let y=-.1;for(let i=0;i<n;i++){const h=rnd(.2,.13),w=rnd(.95,.75)-i*.04;const a=r+rnd(.35,-.35);add(new THREE.BoxGeometry(w,h,w*.72),new THREE.MeshStandardMaterial({color:[0x2f5a56,0x5e2f24,0x39365e,0x7a6228,0x33475e][(i+n)%5],roughness:.8}),x,y+h/2,z,a);add(new THREE.BoxGeometry(w*.94,h*.7,w*.73),new THREE.MeshStandardMaterial({color:0xd9caa4,roughness:1}),x+Math.cos(a)*.035,y+h/2,z-Math.sin(a)*.035,a);y+=h}return y};
    const top=books(-6.25,-1.9,4,.3);books(6.3,3.5,3,-.4);books(-5.7,-4,2,1);
    this.owl2=this.makeOwl();this.owl2.position.set(-6.25,top,-1.9);S.add(this.owl2);
    const paper=new THREE.MeshStandardMaterial({color:0xd8c79c,roughness:1});for(const[x,z,r]of[[6.35,-3,.4],[6.15,-3.35,.75],[6.3,-3.15,1.5],[-6.2,3.9,.9]]){add(new THREE.CylinderGeometry(.11,.11,1,16).rotateZ(Math.PI/2),paper,x,.0,z,r);add(new THREE.CylinderGeometry(.05,.05,1.2,10).rotateZ(Math.PI/2),gold,x,.0,z,r)}
    add(new THREE.CylinderGeometry(.13,.19,.26,16),new THREE.MeshStandardMaterial({color:0x141a2a,roughness:.4}),5.75,.02,3.05);const q=add(new THREE.ConeGeometry(.07,.95,6),new THREE.MeshStandardMaterial({color:0xe9eef0,roughness:1}),5.84,.5,3.0);q.rotation.z=-.35;q.scale.z=.25;
    this.look=V(0,0,0);let blink=0;A.tickers.add((dt,t)=>{for(const o of[this.owl,this.owl2]){const h=o.userData.head,a=Math.atan2(this.look.x-o.position.x,this.look.z-o.position.z);h.rotation.y+=(a-h.rotation.y)*Math.min(1,dt*5);h.rotation.z=Math.sin(t*.7+o.position.x)*.12}
      if(t>blink)blink=t+rnd(5,2);const s=blink-t<.13?.1:1;for(const o of[this.owl,this.owl2])o.userData.eyes.forEach(e=>e.scale.y=s)})}
  makeOwl(){const G=new THREE.Group(),H=new THREE.Group(),f=new THREE.MeshStandardMaterial({color:0x8a7458,roughness:.95}),p=new THREE.MeshStandardMaterial({color:0xd8c8a6,roughness:1}),eye=new THREE.MeshBasicMaterial({color:new THREE.Color(2.2,1.45,.3)}),dk=new THREE.MeshBasicMaterial({color:0x050505}),eyes=[];
    const s=(m,r,x,y,z,sx,sy,sz,P)=>{const o=new THREE.Mesh(new THREE.SphereGeometry(r,20,14),m);o.position.set(x,y,z);o.scale.set(sx,sy,sz);o.castShadow=true;P.add(o);return o};
    s(f,.3,0,.36,0,1,1.25,.95,G);s(p,.25,0,.34,.09,.9,1.15,.95,G);for(const x of[-1,1])s(f,.2,x*.26,.36,-.03,.45,1.5,1,G);
    H.position.y=.8;G.add(H);s(f,.27,0,0,0,1.12,.95,1,H);for(const x of[-1,1]){s(p,.14,x*.11,.01,.19,1,1,.5,H);const e=s(eye,.085,x*.11,.02,.255,1,1,.5,H);eyes.push(e);s(dk,.035,x*.11,.02,.295,1,1,.5,H);const t=new THREE.Mesh(new THREE.ConeGeometry(.07,.2,6),f);t.position.set(x*.19,.25,0);t.rotation.z=-x*.4;H.add(t)}
    const k=new THREE.Mesh(new THREE.ConeGeometry(.045,.13,6),new THREE.MeshStandardMaterial({color:0xd09a2c}));k.position.set(0,-.06,.29);k.rotation.x=2.6;H.add(k);G.userData={head:H,eyes};return G}
}
