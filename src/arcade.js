// A marble arcade cabinet, built like a small temple, that stands where the chessboard is and plays MINOTAUR on its screen.
import * as THREE from 'three';
import {Minotaur,W,HT,K} from './minotaur.js';
import {text} from './minotaur-sprites.js';
import {ease} from './fx.js';
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),rnd=(a=1,b=0)=>b+Math.random()*(a-b);
const SW=5.5,SH=3.85,MID=V(0,5.75,.78),TILT=-.15; // screen size, centre and lean
function tex(w,h,draw){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return t}
const key=(g,x,y,s,n)=>{for(let i=0;i<n;i++){const X=x+i*s*5;g.beginPath();g.moveTo(X,y+4*s);g.lineTo(X,y);g.lineTo(X+4*s,y);g.lineTo(X+4*s,y+3*s);g.lineTo(X+2*s,y+3*s);g.lineTo(X+2*s,y+1.8*s);g.stroke();g.beginPath();g.moveTo(X,y+4*s);g.lineTo(X+5*s,y+4*s);g.stroke()}};
const carve=(g,fn)=>{g.save();g.translate(3,4);g.strokeStyle=g.fillStyle='#fff6dc';fn();g.restore();g.strokeStyle=g.fillStyle='#5c4c38';fn()}; // lit lower edge, dark cut

export class Arcade{
  constructor(A,fx,snd,marble,ui){Object.assign(this,{A,fx,snd,ui,phase:'off',id:0});marble.wrapS=marble.wrapT=THREE.RepeatWrapping;
    this.game=new Minotaur((n,v)=>this.sfx(n,v));this.build(marble);
    addEventListener('keydown',e=>{const d={ArrowUp:0,w:0,ArrowLeft:1,a:1,ArrowDown:2,s:2,ArrowRight:3,d:3}[e.key];if(d===undefined||this.phase!=='play'||this.A.frozen!=null)return;e.preventDefault();if(e.repeat)return;this.game.press(d);this.lean=d;this.leanT=.16});
    addEventListener('keyup',e=>{const d={ArrowUp:0,w:0,ArrowLeft:1,a:1,ArrowDown:2,s:2,ArrowRight:3,d:3}[e.key];if(d!==undefined)this.game.release(d)});addEventListener('blur',()=>this.game.keys=[])}
  build(marble){const A=this.A,G=this.group=new THREE.Group(),gold=A.gold;G.visible=false;A.scene.add(G);
    const m=marble.clone();m.repeat.set(.22,.22);const stone=new THREE.MeshStandardMaterial({color:0xcfc3a8,map:m,roughness:.72}),dark=new THREE.MeshStandardMaterial({color:0x2c2530,roughness:.5}),ivory=new THREE.MeshStandardMaterial({color:0xefe2c4,roughness:.45});
    const add=(g,mt,x=0,y=0,z=0,rx=0,ry=0,rz=0,p=G)=>{const o=new THREE.Mesh(g,mt);o.position.set(x,y,z);o.rotation.set(rx,ry,rz);o.castShadow=o.receiveShadow=true;p.add(o);return o},box=(w,h,d,mt,...a)=>add(new THREE.BoxGeometry(w,h,d),mt,...a);
    // side walls with the classic arcade silhouette
    const prof=new THREE.Shape([[-1.9,0],[1.75,0],[1.75,2.35],[2.75,2.95],[2.65,3.45],[1.3,3.95],[.75,7.75],[1.65,8.0],[1.65,9.3],[-1.9,9.3]].map(p=>new THREE.Vector2(...p))),side=new THREE.ExtrudeGeometry(prof,{depth:.42,bevelSize:.05,bevelThickness:.05,bevelSegments:2});
    for(const x of[-3.4,2.98])add(side,stone,x,0,0,0,-Math.PI/2,0).position.x=x+.42;
    box(6,2.5,3.2,stone,0,1.25,-.15);box(6,.3,.2,gold,0,2.5,1.5);box(6,6.8,1.6,stone,0,5.9,-1);
    // steps, like a temple
    box(8.6,.28,5.6,stone,0,.14,.2);box(8,.26,5,stone,0,.41,.2);
    // carved front: a bull's head and a slot for the drachma
    const front=tex(1200,460,(g,w,h)=>{g.fillStyle='#cbbfa4';g.fillRect(0,0,w,h);for(let i=0;i<900;i++){g.fillStyle=`rgba(${rnd()<.5?'90,76,56':'255,250,230'},${rnd(.12)})`;g.fillRect(rnd(w),rnd(h),rnd(5,1),rnd(5,1))}
      g.lineWidth=7;g.lineJoin='round';carve(g,()=>{key(g,22,18,9.6,24);key(g,22,400,9.6,24)});
      g.lineWidth=9;carve(g,()=>{g.beginPath();g.moveTo(300,120);g.quadraticCurveTo(225,130,205,75);g.quadraticCurveTo(160,170,262,190);g.lineTo(225,215);g.lineTo(268,222);g.quadraticCurveTo(268,300,300,350);g.quadraticCurveTo(345,385,390,350);g.quadraticCurveTo(422,300,422,222);g.lineTo(465,215);g.lineTo(428,190);g.quadraticCurveTo(530,170,485,75);g.quadraticCurveTo(465,130,390,120);g.closePath();g.stroke();for(const x of[308,382]){g.beginPath();g.ellipse(x,222,15,9,x<345?.4:-.4,0,7);g.fill()}for(const x of[326,364]){g.beginPath();g.arc(x,325,8,0,7);g.fill()}g.beginPath();g.arc(345,350,24,0,7);g.stroke()});
      carve(g,()=>{g.strokeRect(760,115,240,250);g.font='900 40px Cinzel';g.textAlign='center';g.fillText('ONE',880,158);g.fillText('DRACHMA',880,354)});g.fillStyle='#120c10';g.fillRect(870,172,20,142);g.strokeStyle='#d9a13b';g.lineWidth=6;g.strokeRect(860,162,40,162)});
    add(new THREE.PlaneGeometry(5.9,1.9),new THREE.MeshStandardMaterial({map:front,roughness:.8}),0,1.5,1.47);
    // the coin: an Athenian owl, struck in silver
    const owl=tex(512,512,g=>{const G=g.createRadialGradient(200,180,20,256,256,260);G.addColorStop(0,'#f4f2ea');G.addColorStop(1,'#a8a8a6');g.fillStyle=G;g.fillRect(0,0,512,512);const art=()=>{g.lineWidth=13;g.lineCap='round';for(let i=0;i<44;i++){g.beginPath();g.arc(256+Math.cos(i/7)*222,256+Math.sin(i/7)*222,8,0,7);g.fill()}
      g.beginPath();g.ellipse(250,300,84,118,.16,0,7);g.stroke();g.beginPath();g.ellipse(256,170,88,66,0,0,7);g.stroke();for(const x of[220,292]){g.beginPath();g.arc(x,168,27,0,7);g.stroke();g.beginPath();g.arc(x,168,9,0,7);g.fill()}g.beginPath();g.moveTo(246,186);g.lineTo(266,186);g.lineTo(256,212);g.fill();for(let r=0;r<4;r++)for(let c=0;c<4-r%2;c++){g.beginPath();g.arc(205+c*30+(r%2)*15,262+r*32,10,0,3.14);g.stroke()}for(const x of[222,280]){g.beginPath();g.moveTo(x,410);g.lineTo(x,438);g.stroke()}g.font='900 72px Cinzel';g.textAlign='center';['Α','Θ','Ε'].forEach((k,i)=>g.fillText(k,396,205+i*76))};
      g.save();g.translate(-4,-4);g.fillStyle=g.strokeStyle='#ffffff';art();g.restore();g.save();g.translate(4,5);g.fillStyle=g.strokeStyle='#55565c';art();g.restore();g.fillStyle=g.strokeStyle='#c9c9c4';art()});
    const metal={metalness:.55,roughness:.32},rim=new THREE.MeshStandardMaterial({color:0xc4c4c0,...metal}),fc=new THREE.MeshStandardMaterial({map:owl,...metal,emissive:0xffffff,emissiveMap:owl,emissiveIntensity:.16});
    this.coin=new THREE.Group();const cm=new THREE.Mesh(new THREE.CylinderGeometry(.28,.28,.055,48,1,true).rotateZ(Math.PI/2),rim);cm.castShadow=true;this.coin.add(cm);for(const s of[-1,1]){const f=new THREE.Mesh(new THREE.CircleGeometry(.28,48),fc);f.rotation.y=s*Math.PI/2;f.position.x=s*.0275;this.coin.add(f)}this.coin.visible=false;G.add(this.coin);
    // control deck
    const deck=new THREE.Group();deck.position.set(0,3.5,1.95);deck.rotation.x=.36;G.add(deck);box(6,.36,1.75,stone,0,0,0,0,0,0,deck);
    const dt=tex(1200,340,(g,w,h)=>{g.fillStyle='#2a2028';g.fillRect(0,0,w,h);g.strokeStyle='#d9a13b';g.lineWidth=6;key(g,24,14,9.6,24);key(g,24,286,9.6,24);g.beginPath();g.arc(330,170,86,0,7);g.stroke();for(let i=0;i<4;i++){g.save();g.translate(330,170);g.rotate(i*Math.PI/2);g.beginPath();g.moveTo(0,-76);g.lineTo(13,-56);g.lineTo(-13,-56);g.fillStyle='#d9a13b';g.fill();g.restore()}});
    const face=add(new THREE.PlaneGeometry(5.9,1.65),new THREE.MeshStandardMaterial({map:dt,roughness:.45}),0,.185,0,-Math.PI/2,0,0,deck);face.castShadow=false;
    const st=this.stick=new THREE.Group();st.position.set(-1.33,.2,0);deck.add(st);add(new THREE.CylinderGeometry(.06,.08,.62,12),gold,0,.3,0,0,0,0,st);add(new THREE.SphereGeometry(.21,24,16),new THREE.MeshStandardMaterial({color:0xc02818,roughness:.2}),0,.7,0,0,0,0,st);
    for(const[x,z,c]of[[.75,.12,0xd83020],[1.4,-.12,0xe8b030],[2.05,.02,0x2c70d0]]){add(new THREE.CylinderGeometry(.27,.29,.09,28),gold,x,.2,z,0,0,0,deck);add(new THREE.CylinderGeometry(.2,.2,.16,28),new THREE.MeshStandardMaterial({color:c,emissive:c,emissiveIntensity:.35,roughness:.25}),x,.24,z,0,0,0,deck)}
    // screen: curved glass in a dark stone frame
    const scr=this.screen=new THREE.Group();scr.position.copy(MID);scr.rotation.x=TILT;G.add(scr);box(6,4.5,.3,dark,0,0,-.3,0,0,0,scr);
    for(const s of[-1,1]){const a=box(.36,4.3,.34,dark,s*(SW/2+.13),0,.02,0,-s*.5,0,scr);a.receiveShadow=false;const b=box(6,.36,.34,dark,0,s*(SH/2+.13),.02,s*.5,0,0,scr);b.receiveShadow=false}
    const t=this.tex=new THREE.CanvasTexture(this.game.canvas);t.colorSpace=THREE.SRGBColorSpace;t.generateMipmaps=true;t.minFilter=THREE.LinearMipmapLinearFilter;t.magFilter=THREE.LinearFilter;
    const pg=new THREE.PlaneGeometry(SW,SH,32,24),p=pg.attributes.position;for(let i=0;i<p.count;i++)p.setZ(i,.14-.016*p.getX(i)**2-.02*p.getY(i)**2);
    this.crt=new THREE.ShaderMaterial({uniforms:{m:{value:t},t:A.time,on:{value:1},gl:{value:0},flip:{value:0}},vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      // a real tube: bowed picture, scanlines, red-green-blue stripes, dark corners, a slow rolling bar. Pixels themselves stay hard-edged.
      fragmentShader:`varying vec2 u;uniform sampler2D m;uniform float t,on,gl,flip;float hash(vec2 p){return fract(sin(dot(p,vec2(12.99,78.23)))*43758.5);}
        vec3 px(vec2 q,vec2 L){vec2 R=L*${K}.,p=q*R+.5,f=fract(p),w=max(fwidth(q*R),vec2(.001));p=floor(p)+clamp((f-.5)/w+.5,0.,1.)-.5;return mix(textureLod(m,p/R,0.).rgb,texture2D(m,q).rgb,smoothstep(1.2,1.8,w.y));} // far away, fall back to a smooth shrink
        void main(){vec2 R=vec2(${W}.,${HT}.),v=u-.5,q=v*(1.01+.11*dot(v,v)*vec2(1.,1.25))+.5;vec2 og=q;if(flip>.5)q=1.-q;if(gl>0.){float row=floor(q.y*26.),n=hash(vec2(row,floor(t*14.)));q.y=fract(q.y+gl*(t*.42+.04*sin(t*31.)));q.x+=gl*(step(.62,n)*(n-.8)*.5+.012*sin(q.y*60.+t*50.));}vec2 s=q*R,w=fwidth(og*R);float near=smoothstep(.5,.28,w.y);
        vec3 c=px(q,R);c.r=mix(c.r,px(q+vec2(.22/R.x,0.),R).r,.6);c.b=mix(c.b,px(q-vec2(.22/R.x,0.),R).b,.6);c=pow(c,vec3(1.06));
        float b=abs(fract(s.y)-.5)*2.,l=dot(c,vec3(.3,.6,.1));c*=1.-near*mix(.5,.3,l)*smoothstep(.35,1.,b); // bright lines bloom wider, as on a tube
        float k=fract(s.x)*3.;vec3 mask=vec3(step(k,1.),step(1.,k)*step(k,2.),step(2.,k));c*=mix(vec3(1.),.82+.36*mask,near);
        c*=1.+.035*sin(q.y*7.-t*2.2)+.012*sin(t*57.);if(gl>0.){float z=hash(floor(og*R*.8)+floor(t*40.));c=mix(c,vec3(z),gl*.38);c.r+=gl*.25*step(.93,hash(vec2(floor(og.y*40.),floor(t*9.))));}vec2 e=min(og,1.-og)*R;float r=14.;vec2 o=max(r-e,0.);float edge=smoothstep(r,r-2.,length(o))*step(0.,e.x)*step(0.,e.y);
        c=min(c*1.16*(1.-dot(v,v)*.85),vec3(.94))*edge;c+=vec3(.014,.012,.022)+vec3(.04)*smoothstep(.05,0.,abs(u.x*.35+u.y-1.12));gl_FragColor=vec4(c*on,1.);}`});
    const glass=new THREE.Mesh(pg,this.crt);scr.add(glass);this.glow=new THREE.PointLight(0x9a7cff,0,9,1.6);this.glow.position.set(0,0,2.2);scr.add(this.glow);
    // lit marquee, pediment and horns
    const mq=document.createElement('canvas');mq.width=256;mq.height=48;const g=mq.getContext('2d');for(let i=0;i<48;i++){g.fillStyle=`hsl(${12+i*.5} 80% ${14+i*.5}%)`;g.fillRect(0,i,256,1)}text(g,'MINOTAUR',128,11,['#fffbe0','#fff0a0','#ffe060','#ffc030','#ff9020','#f05818','#c02818'],4);
    const mt=new THREE.CanvasTexture(mq);mt.colorSpace=THREE.SRGBColorSpace;mt.magFilter=THREE.NearestFilter;box(6,1.3,1.6,stone,0,8.65,.8);add(new THREE.PlaneGeometry(5.8,1.09),new THREE.MeshBasicMaterial({map:mt}),0,8.65,1.62).castShadow=false;for(const y of[8.03,9.27])box(6,.08,.1,gold,0,y,1.63);
    box(8.5,.5,4,stone,0,9.55,-.05);box(8.7,.1,4.15,gold,0,9.83,-.05);
    const ped=new THREE.Shape([[-4.3,0],[4.3,0],[0,1.7]].map(q=>new THREE.Vector2(...q)));add(new THREE.ExtrudeGeometry(ped,{depth:3.6,bevelSize:.08,bevelThickness:.08}),stone,0,9.95,-1.9);
    const tri=new THREE.Shape([[-3.3,0],[3.3,0],[0,1.25]].map(q=>new THREE.Vector2(...q)));add(new THREE.ShapeGeometry(tri),new THREE.MeshStandardMaterial({color:0x7c2a1c,roughness:.8}),0,10.12,1.79);
    const skull=new THREE.Group();skull.position.set(0,10.5,1.95);G.add(skull);add(new THREE.SphereGeometry(.34,24,16).scale(1,1.15,.7),gold,0,.05,0,0,0,0,skull);add(new THREE.SphereGeometry(.22,20,14).scale(1.1,.8,1),gold,0,-.25,.12,0,0,0,skull);
    for(const s of[-1,1]){const cv=new THREE.CatmullRomCurve3([V(s*.28,.2,0),V(s*.85,.3,.05),V(s*1.25,.7,.1),V(s*1.2,1.2,.1)]),hg=new THREE.TubeGeometry(cv,24,.15,12),hp=hg.attributes.position,v=V(),c=V();for(let i=0;i<=24;i++){cv.getPointAt(i/24,c);for(let k=0;k<=12;k++){const n=i*13+k;v.fromBufferAttribute(hp,n).sub(c).multiplyScalar(1-.93*(i/24)**1.6).add(c);hp.setXYZ(n,v.x,v.y,v.z)}}hg.computeVertexNormals();add(hg,ivory,0,0,0,0,0,0,skull);
      // fluted columns carrying the roof
      const N=96,cg=new THREE.CylinderGeometry(.36,.43,8,N,1),q=cg.attributes.position;for(let i=0;i<q.count;i++){const x=q.getX(i),z=q.getZ(i),a=Math.atan2(z,x),k=1-.07*Math.abs(Math.sin(a*8));q.setX(i,x*k);q.setZ(i,z*k)}cg.computeVertexNormals();
      add(cg,stone,s*3.88,4.9,1.25);box(1,.24,1,stone,s*3.88,.68,1.25);add(new THREE.CylinderGeometry(.56,.38,.3,32),stone,s*3.88,9,1.25);box(1.1,.2,1.1,stone,s*3.88,9.22,1.25);add(new THREE.TorusGeometry(.4,.05,8,32),gold,s*3.88,8.82,1.25,Math.PI/2)}
  }
  /** Camera spots in front of the machine. */
  get view(){const n=V(0,-Math.sin(TILT),Math.cos(TILT));const asp=innerWidth/innerHeight,tan=Math.tan(this.A.camera.fov*Math.PI/360),d=Math.max(SH/2/.86/tan,SW/2/.93/tan/asp);return{gate:[V(5.6,4.6,17.5),V(0,4.7,0)],play:[MID.clone().addScaledVector(n,d).add(V(0,-.06,0)),MID.clone().add(V(0,-.06,0))],end:[V(-4.6,5.4,15.5),V(0,5.1,0)]}}
  gate(drop=false){this.phase='gate';const id=++this.id,G=this.group;G.position.y=0;this.crt.uniforms.on.value=1;if(drop)this.arrive(id);G.visible=true;this.game.mode='title';this.game.t=0;if(!this.ticking){this.ticking=true;this.A.tickers.add(dt=>{if(this.phase==='off')return this.ticking=false;this.update(dt)})}}
  /** Fall out of the rafters, land like several tonnes of marble, then flicker awake. */
  async arrive(id){const ok=()=>id===this.id,{fx,snd,A,group:G}=this,on=this.crt.uniforms.on;on.value=0;G.position.y=19;
    await fx.tween(640,(e,k)=>{if(ok())G.position.y=19*(1-k*k)},t=>t);if(!ok())return;snd.play('slam',1.2);snd.play('thunder',.45);A.trauma=1;fx.ring(V(0,.06,0),0xffe2b0,7,700);for(let i=0;i<18;i++){const a=i/18*6.283;fx.dust(V(Math.cos(a)*4.7,.05,Math.sin(a)*3.4),5,1.1)}
    await fx.tween(260,(e,k)=>{if(ok())G.position.y=Math.sin(k*Math.PI)*.22},t=>t);if(!ok())return;G.position.y=0;snd.play('slam',.5);A.trauma=Math.max(A.trauma,.4);await fx.wait(200);if(!ok())return;snd.play('tick');await fx.tween(520,(e,k)=>{if(ok())on.value=k>.7?1:Math.sin(k*70)>0?.75:.08},t=>t);if(ok())on.value=1}
  stop(){if(this.phase==='off')return false;this.phase='off';const id=++this.id,G=this.group;this.calm();this.coin.visible=false;this.fx.tween(520,k=>{if(id===this.id)G.position.y=21*k},ease.in).then(()=>{if(id===this.id)G.visible=false});this.snd.play('whoosh');this.glow.intensity=0;this.music(null);return true}
  /** A drachma spins up from below, drops into the slot, and the machine wakes. */
  async begin(){const id=++this.id,ok=()=>id===this.id,{fx,snd,coin,ui}=this,slot=V(1.377,1.466,1.5);this.phase='coin';this.game.credit=0;this.crt.uniforms.on.value=1;this.group.position.y=0; // in case Ready came before the cabinet had finished arriving
   
    ui.cam([V(2.5,2.15,5.6),V(1.1,1.75,1.5)],850);snd.play('flip');coin.visible=true;
    await fx.tween(1150,(e,k)=>{if(!ok())return;const b=1-(1-k)**2;coin.position.set(slot.x+.35*(1-b),slot.y-1.7*(1-k)+Math.sin(k*Math.PI)*1.15,slot.z+.42+1.5*(1-b));coin.rotation.set(0,Math.PI*9*(1-b)+Math.PI,(1-b)*.5)},t=>t);if(!ok())return;
    snd.play('tick');await fx.wait(130);if(!ok())return;await fx.tween(230,k=>{if(ok())coin.position.z=slot.z+.42-.85*k},ease.in);if(!ok())return;
    coin.visible=false;snd.play('coin');this.A.trauma=.28;this.game.credit=1;this.sfx('start');await fx.wait(260);if(!ok())return;ui.cam(this.view.play,1150);await fx.wait(1000);if(!ok())return;
    this.phase='play';this.game.start();this.music('play')}
  /** The machine plays up: the picture rolls and tears until somebody hits it properly. */
  async fault(qte,hard){const g=this.game,U=this.crt.uniforms,{fx,snd,A,group:G}=this,id=this.id,ok=()=>id===this.id&&this.phase==='play';if(this.phase!=='play'||g.mode!=='play'||g.frozen||qte.active)return false;
    g.frozen=true;g.keys=[];g.aimed={};snd.play('static');snd.play('sting');await fx.tween(650,k=>{if(ok())U.gl.value=k},t=>t);if(!ok())return;
    const S={left:'Smack it left!',right:'Smack it right!',up:'Uppercut!',down:'Slam the top!',a:'Headbutt it!'},seq=hard?['left','right','up','down','a']:['left','right','a'];
    const won=await qte.run('Error! Smack me to fix!',seq.map(k=>({k,say:S[k]})),{step:hard?950:1150,onStep:(k,i)=>{snd.play('thwack');A.trauma=.45;U.gl.value=1-(i+1)/seq.length*.75;const x=k==='left'?-1:k==='right'?1:0,y=k==='up'?1:k==='down'?-.5:0;fx.tween(380,(e,q)=>{if(id!==this.id)return;const w=Math.sin(q*Math.PI*3)*(1-q);G.rotation.z=-x*w*.09;G.position.x=x*w*.5;G.position.y=Math.max(0,y*Math.sin(q*Math.PI)*.8);if(k==='a')G.rotation.x=w*.035},t=>t).then(()=>{if(id===this.id){G.rotation.set(0,0,0);G.position.x=0;G.position.y=0}});if(k==='a')fx.burst(V(1.38,1.6,1.8),40,[2,1.5,.5],{speed:4,up:3,s:.25})}});
    if(!ok()||won===null)return;snd.play('static');await fx.tween(280,k=>{if(ok())U.gl.value=won?.25*(1-k):1-k},t=>t);if(!ok())return;U.gl.value=0;g.hold=.55;g.frozen=false;g.pops=[];
    if(won){snd.play('coin');g.pop('FIXED!',8,4,'#80ff90')}else{U.flip.value=1;g.pop('OH NO!',8,4,'#ff5040');snd.play('boo',.7);await fx.wait(5000);if(id!==this.id)return;snd.play('thwack');U.flip.value=0}}
  calm(){const U=this.crt.uniforms;U.gl.value=U.flip.value=0;this.game.frozen=false;this.group.rotation.set(0,0,0);this.group.position.x=0}
  update(dt){const G=this.game;if(this.phase==='play'&&!G.frozen)this.A.trauma=0; // the cabinet never moves during play
    G.update(Math.min(dt,.034));this.tex.needsUpdate=true;this.glow.intensity=7;
    this.leanT=Math.max(0,(this.leanT||0)-dt);const l=this.leanT>0?this.lean:-1,k=Math.min(1,dt*22),s=this.stick.rotation;s.x+=((l===0?-.4:l===2?.4:0)-s.x)*k;s.z+=((l===1?.4:l===3?-.4:0)-s.z)*k;
    if(this.phase==='play')this.sequence()}
  /* ---------- 16-bit sound chip ---------- */
  bus(){const s=this.snd;if(!s.c)return null;if(!this.b){const c=s.c,f=c.createBiquadFilter();f.type='lowpass';f.frequency.value=6800;this.b=c.createGain();this.b.gain.value=.5;f.connect(s.out(1,.12));this.b.connect(f);this.mus=c.createGain();this.mus.gain.value=.55;this.mus.connect(this.b)}return this.b}
  note(type,f,t,d,v,dst,f1=f){this.snd.tone(type,f,f1,t,.004,v,d,dst)}
  music(m){if(m&&this.bus()){this.beat=0;this.next=this.snd.c.currentTime+.05}this.song=m}
  sequence(){const s=this.snd,g=this.game;if(!this.song||!s.c||!this.bus())return;if(g.mode!=='play'||g.frozen){this.next=s.c.currentTime+.05;return}
    if(g.theme==='baby'){const tw=[0,0,7,7,9,9,7,-1,5,5,4,4,2,2,0,-1,7,7,5,5,4,4,2,-1,7,7,5,5,4,4,2,-1,0,0,7,7,9,9,7,-1,5,5,4,4,2,2,0,-1],bs=[0,0,5,0,5,0,7,0,0,5,0,7,0,5,0,7,0,0,5,0,5,0,7,0],o=this.mus,st=g.rage>0?.2:.3;if(this.next<s.c.currentTime-.3)this.next=s.c.currentTime;while(this.next<s.c.currentTime+.12){const b=this.beat++%48,n=tw[b],t=this.next;if(n>=0){const f=523.25*2**(n/12);this.note('sine',f,t,st*2.6,.4,o);this.note('sine',f*4,t,st*.8,.07,o);this.note('triangle',f*2,t,st*1.2,.06,o)}if(b%2===0)this.note('sine',130.8*2**(bs[b>>1]/12),t,st*2,.35,o);this.next+=st}return} // Twinkle Twinkle, on a music box
    const rage=g.rage>0,hot=g.left<=15,st=60/(rage?176:hot?170:142)/4,N=n=>55*2**(n/12),o=this.mus;if(this.next<s.c.currentTime-.3)this.next=s.c.currentTime; // E phrygian dominant, the sound of every sword-and-sandal film
    const R=7,sc=[0,1,4,5,7,8,10,12,13,16,17,19],mel=rage?[7,9,7,9,10,9,7,9,11,10,9,10,9,7,6,7]:[[7,-1,8,7,6,-1,7,-1,5,-1,4,5,4,2,4,-1],[7,-1,8,9,10,-1,9,8,7,8,7,6,7,-1,-1,-1],[4,-1,5,4,2,-1,4,-1,5,4,5,7,6,5,4,-1],[9,-1,8,7,8,-1,7,6,7,6,5,4,4,-1,4,-1]][Math.floor(this.beat/16)%4],roots=[0,0,1,0,5,5,1,0];
    while(this.next<s.c.currentTime+.12){const b=this.beat++,i=b%16,t=this.next,root=R+roots[Math.floor(b/16)%8];if(i%2===0)this.note('triangle',N(root+(i%4===2?12:0)),t,st*1.5,.62,o);
      const n=mel[i];if(n>=0){this.note('square',N(R+24+sc[n]),t,st*1.5,.15,o);this.note('square',N(R+24+sc[n])*1.005,t+st*.75,st*1.2,.06,o)}if(b%4===2)for(const k of[0,4,7])this.note('square',N(root+24+k),t,st*.6,.045,o);
      if(i%8===0||i===11)this.note('sine',150,t,.1,.8,o,45);if(i%8===4)s.hiss('bandpass',2100,1300,.8,t,.001,.34,.09,o);if(i%2)s.hiss('highpass',7000,6500,.7,t,.001,.1,.03,o);this.next+=st}}
  sfx(n,v){const s=this.snd;if(n==='win'||n==='lose')this.finish(n);if(!s.c||!this.bus())return;const b=this.b,t=s.c.currentTime,q=(f,f1,at,d,vol=.22,ty='square')=>this.note(ty,f,t+at,d,vol,b,f1);
    ({chomp:()=>{const f=(v%2?165:140)*rnd(1.06,.95),o=s.out(1.5,.06);s.voice(f,f*1.06,t,.055,[260,1000],.7,o);s.voice(f*1.12,f*.98,t+.04,.13,[560,900],1,o);s.voice(f*.95,f*.8,t+.14,.1,[240,700],.8,o);s.hiss('lowpass',1900,400,.8,t+.03,.002,.22,.05,b)},giga:()=>{for(let i=0;i<3;i++)q(240+i*60,520+i*90,i*.07,.05,.22,'sine');for(let i=0;i<9;i++)q(110*2**(i/5),150*2**(i/5),.2+i*.04,.05,.16);q(150,48,.5,.8,.42,'sawtooth');q(143,44,.52,.8,.36,'sawtooth');s.hiss('lowpass',1800,180,.8,t+.5,.03,.6,.7,b)},fuse:()=>{for(let i=0;i<9;i++)q(700+i*90,760+i*95,i*.1,.05,.07);s.hiss('highpass',3000,6000,.8,t,.3,.16,.6,b)},boom:()=>{s.hiss('lowpass',3200,120,.6,t,.002,.95,.45,b);q(170,34,0,.45,.6,'sine');q(90,30,0,.3,.3,'sawtooth')},stomp:()=>{q(96,38,0,.11,.6,'sine');s.hiss('lowpass',600,120,.8,t,.001,.3,.07,b)},
      splat:()=>{q(700*(1+v*.2),70,0,.22,.3,'sawtooth');s.hiss('lowpass',3000,200,.7,t,.001,.7,.16,b);q(400+v*140,900+v*200,.2,.12,.18)},hurt:()=>{for(let i=0;i<9;i++)q(620-i*52,520-i*50,i*.085,.07,.24);q(90,40,.8,.35,.5,'triangle')},tick:()=>q(1100,1100,0,.04,.2),
      start:()=>[[0,0],[4,.1],[7,.2],[12,.3],[7,.4],[12,.5]].forEach(([k,a])=>{q(220*2**(k/12),220*2**(k/12),a,.1,.2);q(110*2**(k/12),110*2**(k/12),a,.1,.3,'triangle')}),
      win:()=>{[[0,0],[0,.14],[0,.28],[4,.42],[7,.7],[4,.84],[7,.98],[12,1.12]].forEach(([k,a],i)=>{for(const h of[0,4,7])q(262*2**((k+h)/12),262*2**((k+h)/12),a,i===7?.9:.13,.12);q(131*2**(k/12),131*2**(k/12),a,i===7?.9:.13,.35,'triangle')});for(let i=0;i<22;i++)q(82+rnd(22),58,1.68+i*.042,.05,.4,'sawtooth')},
      lose:()=>[0,-1,-2,-3,-7].forEach((k,i)=>{q(294*2**(k/12),290*2**(k/12),i*.24,i===4?1:.2,.2);q(147*2**(k/12),145*2**(k/12),i*.24,i===4?1:.2,.35,'triangle')})})[n]?.()}
  async finish(n){this.calm();const id=++this.id,{fx,snd,A,ui,game:g}=this;this.phase='over';this.music(null);await fx.wait(n==='win'?900:700);if(id!==this.id)return;A.hypeTarget=n==='win'?1:.1;snd.crowd(n==='win'?1:.05);
    if(n==='win'){fx.laurels();snd.play('victory')}else{snd.play('boo',.8);setTimeout(()=>id===this.id&&snd.play('hissing',.8),900)}await fx.wait(3100);if(id!==this.id)return;
    const left=g.food.size,s=Math.ceil(g.left);ui.end(...(n==='win'?g.theme==='baby'?['All gone!','Every gummy bear gobbled up. Who’s a good Minotaur?']:['Soul food',`Every last one eaten, with ${s} ${s===1?'second':'seconds'} to spare.`]:g.result==='time'?['Closing time',`${left} ${left===1?'soul':'souls'} got away.`]:['Stone cold',`The slingers got you. You ate ${g.total-left} ${g.total-left===1?'soul':'souls'}.`]))}
}
