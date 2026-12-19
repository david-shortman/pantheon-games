// A hole in the dais that looks onto another world. The other scene is drawn live and shown in screen space,
// so when the hole fills the view the two pictures are identical and the cut is invisible.
import * as THREE from 'three';
import {ease} from './fx.js';
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),rnd=(a=1,b=0)=>b+Math.random()*(a-b),R=4.35,lerp=THREE.MathUtils.lerp;
export class Portal{
  constructor(A,fx,snd){Object.assign(this,{A,fx,snd,id:0});const G=this.group=new THREE.Group();G.visible=false;A.scene.add(G);
    this.rt=new THREE.WebGLRenderTarget(4,4,{type:THREE.HalfFloatType,samples:4});this.cam=new THREE.PerspectiveCamera(56,1,.35,160);
    const u=this.u={m:{value:this.rt.texture},res:{value:new THREE.Vector2(1,1)},t:A.time,calm:{value:0}};
    this.disc=new THREE.Mesh(new THREE.CircleGeometry(1,128),new THREE.ShaderMaterial({uniforms:u,vertexShader:'varying vec2 p;void main(){p=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader:`varying vec2 p;uniform sampler2D m;uniform vec2 res;uniform float t,calm;
        float n(float a,float k){return sin(a*3.+k*2.1)*.5+sin(a*7.-k*3.3)*.3+sin(a*13.+k*5.)*.2;}
        void main(){float r=length(p),a=atan(p.y,p.x),w=1.-calm;if(r>.965+.03*n(a,t))discard;
          vec2 q=gl_FragCoord.xy/res;float pull=w*pow(r,4.);q+=vec2(-p.y,p.x)*pull*.16+p*pull*.07*sin(t*5.+r*9.);vec3 c=texture2D(m,clamp(q,.002,.998)).rgb;
          float arm=pow(.5+.5*sin(a*4.+r*11.-t*7.+n(a,t)),5.)*smoothstep(.35,1.,r);c=mix(c,vec3(.25,.75,1.9),arm*.6*w);
          c+=vec3(.12,.4,1.05)*smoothstep(.74,.97,r)*w+vec3(1.5,.75,.16)*smoothstep(.935,.975,r);gl_FragColor=vec4(c,1.);}`}));
    this.disc.rotation.x=-Math.PI/2;this.disc.position.y=.035;G.add(this.disc);
    this.light=new THREE.PointLight(0x5aa8ff,0,22,1.5);this.light.position.set(0,1.6,0);A.scene.add(this.light); // always in the scene, so opening never recompiles shaders
    const I=this.tiles=new THREE.InstancedMesh(new THREE.BoxGeometry(.97,.14,.97),new THREE.MeshStandardMaterial({roughness:.5}),64),c=new THREE.Color();I.frustumCulled=false;I.castShadow=true;G.add(I);
    this.sq=Array.from({length:64},(_,i)=>{const x=i%8-3.5,z=(i>>3)-3.5;I.setColorAt(i,c.setHex((i+(i>>3))%2?0x5e3c20:0xb8a06e));return{x,z,d:Math.hypot(x,z),s:0}})}
  size(){const A=this.A,s=A.renderer.getDrawingBufferSize(new THREE.Vector2()),asp=innerWidth/innerHeight;if(this.rt.width!==s.x||this.rt.height!==s.y)this.rt.setSize(s.x,s.y);this.u.res.value.copy(s);this.cam.aspect=asp;this.cam.fov=asp<1.5?Math.min(85,56*1.5/asp):56;this.cam.updateProjectionMatrix()}
  draw(scene){const r=this.A.renderer,old=r.getRenderTarget();r.setRenderTarget(this.rt);r.clear();r.render(scene,this.cam);r.setRenderTarget(old)}
  /** Draw the other world once while nobody is looking, so the first opening does not stutter. */
  warm(scene){this.size();this.draw(scene)}
  close(){this.id++;this.group.visible=false;this.light.intensity=0;this.live=false}
  /** Open under the wheel, swallow it, and fall through to `eye`. Resolves at the far side, or never if cancelled by close(). */
  async enter({scene,eye,look,wheel,cam,swap}){const id=++this.id,ok=()=>id===this.id,{A,fx,snd,u,disc}=this,far=eye.clone().add(V(1,52,-9)),o=new THREE.Object3D();
    this.group.visible=true;this.live=true;u.calm.value=0;disc.scale.setScalar(.01);this.sq.forEach(q=>Object.assign(q,{s:0,y:.02,v:0,r:[0,0,0],w:[rnd(7,-7),rnd(4,-4),rnd(7,-7)],x1:q.x,z1:q.z}));let open=0,through=false,fall=0;
    const place=()=>{this.cam.position.lerpVectors(far,eye,fall);this.cam.position.x+=Math.sin(fall*Math.PI)*3;this.cam.lookAt(look)};
    A.tickers.add(dt=>{if(!ok()||!this.live)return false;const rad=open*R;disc.scale.setScalar(Math.max(.01,rad));this.light.intensity=open*(24+5*Math.sin(A.time.value*17));
      this.sq.forEach((q,i)=>{if(q.d>R-.35){o.scale.setScalar(0);o.updateMatrix();this.tiles.setMatrixAt(i,o.matrix);return}if(!q.s&&rad>q.d-.45){q.s=1;q.v=rnd(6.5,3.5)}if(q.s){q.v-=15*dt;q.y+=q.v*dt;for(let k=0;k<3;k++)q.r[k]+=q.w[k]*dt;const a=dt*(1.2+q.d*.25),x=q.x1*Math.cos(a)-q.z1*Math.sin(a),z=q.x1*Math.sin(a)+q.z1*Math.cos(a),s=1-dt*.7;q.x1=x*s;q.z1=z*s}
        o.position.set(q.x1,q.y,q.z1);o.rotation.set(...q.r);o.scale.setScalar(q.y<-1.5||!q.s?0:1);o.updateMatrix();this.tiles.setMatrixAt(i,o.matrix)});this.tiles.instanceMatrix.needsUpdate=true;
      if(Math.random()<dt*60&&open>.2&&!through){const a=rnd(6.3);fx.burst(V(Math.cos(a)*rad,.1,Math.sin(a)*rad),1,Math.random()<.5?[.5,1.2,2.6]:[2.2,1.4,.5],{speed:1,up:3.5,s:.2})}
      if(!through){place();this.size();this.draw(scene)}});
    snd.play('portal');A.trauma=.8;cam([V(0,9.6,9.4),V(0,-.2,.2)],1050);fx.tween(900,(e,k)=>{if(ok())open=1-(1-k)**3},t=>t);
    wheel.tok++;const g=wheel.group,y0=g.position.y;await fx.wait(430);if(!ok())return new Promise(()=>{});snd.play('fall');
    await fx.tween(760,(e,k)=>{if(!ok())return;g.position.y=y0+Math.sin(Math.min(1,k*4)*Math.PI)*.35-13*k*k*k;g.rotation.z=k*k*.5;g.scale.setScalar(1-k*.25)},t=>t);if(!ok())return new Promise(()=>{});
    wheel.show(false);await fx.wait(160);if(!ok())return new Promise(()=>{});snd.play('whoosh');snd.play('wind');
    const p0=A.camPos.clone(),l0=A.camLook.clone();cam([p0,l0],1); // take the camera over
    await fx.tween(2500,(e,k)=>{if(!ok())return;fall=1-(1-k)**2.6;const d=Math.min(1,k/.36);u.calm.value=THREE.MathUtils.smoothstep(d,.35,.95);
      if(!through){const z=d*d;A.camPos.lerpVectors(p0,V(0,2.2,.02),z);A.camLook.lerpVectors(l0,V(0,-2,0),z);if(d>=1){through=true;this.group.visible=false;this.light.intensity=0;swap()}}
      if(through){place();A.camPos.copy(this.cam.position);A.camLook.copy(look)}},t=>t);if(!ok())return new Promise(()=>{});this.live=false;this.group.visible=false}
}
