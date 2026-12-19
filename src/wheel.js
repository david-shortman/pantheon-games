// The wheel of the Fates. Add a game to GAMES and it takes over "sealed" wedges automatically.
import * as THREE from 'three';
export const GAMES=[{id:'chess',name:'Gambit',title:'Athena’s Gambit',icon:'♞'},{id:'run',name:'Sisyphus',size:66,draw(g){ // a small man, a big rock, a steep hill
  g.fillStyle=g.strokeStyle='#130d10';g.lineCap='round';g.beginPath();g.moveTo(-190,120);g.lineTo(190,-10);g.lineTo(190,120);g.fill();g.beginPath();g.arc(62,-72,98,0,7);g.fill();g.beginPath();g.arc(-92,-42,25,0,7);g.fill();
  g.lineWidth=26;for(const p of[[[-100,-8],[-128,34]],[[-128,34],[-98,56],[-112,84]],[[-128,34],[-158,62],[-172,104]],[[-98,0],[-40,-22]]]){g.beginPath();p.forEach(q=>g.lineTo(...q));g.stroke()}}},{id:'mino',name:'Minotaur',size:64,draw(g){ // a bull's head with its mouth wide open
  g.fillStyle='#130d10';for(const s of[-1,1]){g.save();g.scale(s,1);g.beginPath();g.moveTo(40,-62);g.quadraticCurveTo(120,-60,118,-150);g.quadraticCurveTo(185,-30,84,-14);g.lineTo(150,8);g.lineTo(84,22);g.quadraticCurveTo(80,90,48,120);g.lineTo(0,120);g.lineTo(0,-70);g.fill();g.fillStyle=col;g.beginPath();g.moveTo(22,0);g.lineTo(62,-18);g.lineTo(54,12);g.fill();g.beginPath();g.moveTo(0,58);g.lineTo(52,50);g.lineTo(38,100);g.lineTo(0,104);g.fill();g.fillStyle='#130d10';g.beginPath();g.moveTo(14,56);g.lineTo(38,52);g.lineTo(27,80);g.fill();g.restore()}}}];
const COLORS=['#a8431f','#3c5c7c','#8a6a1c'];let col;
const N=9,STEP=Math.PI*2/N,R=3.5;
export const WEDGES=Array.from({length:N},(_,i)=>GAMES[i%GAMES.length]); // three games, three wedges each
function face(){const c=document.createElement('canvas'),W=c.width=c.height=2048,g=c.getContext('2d'),r=W/2;g.translate(r,r);
  WEDGES.forEach((w,i)=>{g.save();g.rotate(-i*STEP); // wedge 0 points up, later ones counter-clockwise
    g.beginPath();g.moveTo(0,0);g.arc(0,0,r,-Math.PI/2-STEP/2,-Math.PI/2+STEP/2);g.closePath();g.fillStyle=col=COLORS[i%COLORS.length];g.fill();g.strokeStyle='#e7b04a';g.lineWidth=12;g.stroke();
    g.textAlign='center';g.textBaseline='middle';
    if(w){g.fillStyle='#130d10';g.font='290px "Apple Symbols","Segoe UI Symbol",serif';if(w.draw){g.save();g.translate(0,-r*.72);g.scale(.86,.86);w.draw(g);g.restore()}else g.fillText(w.icon+'\uFE0E',0,-r*.71);g.fillStyle='#ffe2a0';g.font=`700 ${w.size||86}px Cinzel`;g.fillText(w.name,0,-r*.525)}
    else{g.fillStyle='#8d6a2c';g.font='900 260px Cinzel';g.fillText('?',0,-r*.64)}
    g.restore()});
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return t}
export class Wheel{
  constructor(A,fx,snd){this.A=A;this.fx=fx;this.snd=snd;
    const G=this.group=new THREE.Group(),D=this.disc=new THREE.Group(),gold=A.gold,bronze=new THREE.MeshStandardMaterial({color:0x6b3f1e,metalness:.9,roughness:.4});
    G.position.set(0,4.35,0);G.add(D);A.scene.add(G);
    const add=(p,g,m,x=0,y=0,z=0,rx=0,rz=0)=>{const o=new THREE.Mesh(g,m);o.position.set(x,y,z);o.rotation.set(rx,0,rz);o.castShadow=true;p.add(o);return o};
    add(D,new THREE.CylinderGeometry(R+.2,R+.2,.42,96),bronze,0,0,0,Math.PI/2);
    const f=new THREE.MeshStandardMaterial({map:face(),roughness:.45,metalness:.1});add(D,new THREE.CircleGeometry(R,96),f,0,0,.215);
    add(D,new THREE.TorusGeometry(R+.1,.16,16,128),gold,0,0,.17);add(D,new THREE.TorusGeometry(R*.3,.07,12,64),gold,0,0,.23);
    add(D,new THREE.SphereGeometry(.62,40,20),gold,0,0,.12);
    for(let i=0;i<N*2;i++){const a=Math.PI/2+i*STEP/2+STEP/2;add(D,new THREE.SphereGeometry(.1,16,12),gold,Math.cos(a)*(R+.1),Math.sin(a)*(R+.1),.36)}
    // thunderbolt pointer, pivoting above the rim
    const s=new THREE.Shape([[-.2,.75],[.26,.75],[.1,.22],[.3,.22],[0,-.75],[.02,-.08],[-.26,-.08]].map(p=>new THREE.Vector2(...p)));
    this.pointer=add(G,new THREE.ExtrudeGeometry(s,{depth:.12,bevelSize:.03,bevelThickness:.03}),new THREE.MeshStandardMaterial({color:0xfff0c0,emissive:0xffb030,emissiveIntensity:1.1,metalness:.4,roughness:.3}),0,R+.42,.42);
    for(const x of[-1,1]){const p=add(G,new THREE.CylinderGeometry(.28,.36,4.9,28),A.stone,x*1.5,-2.2,-.75);p.rotation.z=x*.2;add(G,new THREE.BoxGeometry(1.5,.35,1.5),A.stone,x*2,-4.25,-.75)}
    add(G,new THREE.CylinderGeometry(.2,.2,1.1,24),bronze,0,0,-.5,Math.PI/2);
    this.idle=true;A.tickers.add((dt,t)=>{if(!G.visible)return;if(this.idle){D.rotation.z-=dt*.12}
      this.pointer.rotation.z*=Math.exp(-dt*16);G.rotation.y=Math.sin(t*.5)*.07*(this.idle?1:.3)})}
  /** Drop out of sight through the dais, spinning, in a ring of sparks. */
  async sink(){const n=this.tok=(this.tok||0)+1,g=this.group,p=new THREE.Vector3(),c=[2.2,1.4,.45];this.idle=false;this.snd.play('fall');
    await this.fx.tween(950,(e,k)=>{if(n!==this.tok)return;g.position.y=4.35+Math.sin(Math.min(1,k*3.2)*Math.PI)*.35-11.5*k**2.6;this.disc.rotation.z-=k*.34;if(k>.12&&k<.92)for(let i=0;i<3;i++)this.fx.burst(p.set((Math.random()-.5)*7.6*Math.sin(Math.PI*Math.min(1,k+.15)),.08,.3),1,c,{speed:1.4,up:3,s:.2})},t=>t);if(n===this.tok)this.show(false)}
  async rise(wait=0){this.show(true);const n=this.tok,g=this.group;g.position.y=-7.5;await this.fx.wait(wait);if(n!==this.tok)return;this.snd.play('whoosh');await this.fx.tween(900,k=>{if(n===this.tok)g.position.y=-7.5+11.85*k},t=>1-(1-t)**3)}
  show(v){this.tok=(this.tok||0)+1;this.group.visible=v;this.group.position.y=4.35;this.group.rotation.z=0;this.group.scale.setScalar(1);this.idle=true}
  /** Spin fast, land on a random playable wedge, resolve with its game. */
  async spin(){
    this.idle=false;const open=WEDGES.map((w,i)=>w?i:-1).filter(i=>i>=0),i=open[Math.random()*open.length|0],T=Math.PI*2,D=this.disc,a0=D.rotation.z;
    const target=-i*STEP+(Math.random()-.5)*STEP*.66,turns=10,a1=target-T*(turns+Math.ceil((target-a0)/T));let peg=Math.floor(a0/(STEP/2)),last=0;
    await this.fx.tween(380,k=>{D.rotation.z=a0+k*.35});const s=a0+.35;
    await this.fx.tween(5200,k=>{D.rotation.z=s+(a1-s)*k;const p=Math.floor(D.rotation.z/(STEP/2));
      if(p!==peg){peg=p;this.pointer.rotation.z=.38;const n=performance.now();if(n-last>38){last=n;this.snd.play('clack')}}},t=>1-(1-t)**3.4);
    return WEDGES[i]}
}
