// How well does the Minotaur obey a human thumb? const F=await import('/tools/feel.js'); await F.measure()
// Plays scripted intentions through the real controller path (fake pad -> pad.js -> game) in virtual time:
// the stick sweeps between directions with slop, overshoot and timing error, and we check he takes the intended turn.
import {Minotaur} from '/src/minotaur.js';import {Pad} from '/src/pad.js';
const D={up:[0,-1],left:[-1,0],down:[0,1],right:[1,0]},rnd=(a,b)=>a+Math.random()*(b-a),names=Object.keys(D);
export function trial({style,err,slop}){ // err: seconds the press is early(-)/late(+) relative to the junction; slop: radians off-axis
  const g=new Minotaur(()=>{});g.draw=()=>{};g.start();g.mode='play';g.heroes=[];g.potions=new Map();g.food=new Set([{c:1,r:1,dx:0,dy:0,p:0,rest:1e9,go:0,s:{}}]);
  // along a corridor towards a junction, wanting a perpendicular turn
  const cases=[];for(let c=1;c<16;c++)for(let r=1;r<10;r++)if(g.isOpen(c,r))for(const a of names)for(const b of names){const A=D[a],B=D[b];if(A[0]*B[0]+A[1]*B[1]!==0)continue;if(g.isOpen(c+B[0],r+B[1])&&[1,2,3].every(i=>g.isOpen(c-A[0]*i,r-A[1]*i))&&(g.isOpen(c+A[0],r+A[1])||err<=0))cases.push([c,r,a,b])}
  const[c,r,a,b]=cases[Math.random()*cases.length|0],A=D[a],B=D[b],m=g.m;Object.assign(m,{c:c-A[0]*3,r:r-A[1]*3,dx:A[0],dy:A[1],p:0,ox:0,oy:0});
  const sp=5.7,tJ=3/sp,tP=tJ+err,pad={id:'Xbox',mapping:'standard',connected:true,index:0,axes:[0,0,0,0],buttons:Array.from({length:17},()=>({pressed:false}))};
  const real=navigator.getGamepads;navigator.getGamepads=()=>[pad];
  const P=Object.create(Pad.prototype);Object.assign(P,{was:{},held:{},active:true,names:{},mode(){},key(k,down=true){const d={ArrowUp:0,ArrowLeft:1,ArrowDown:2,ArrowRight:3}[k];down?g.press(d):g.release(d)},on:{menu:()=>null,board:()=>null,used(){},leave(){},vec:v=>(g.aim(v),true)}});
  const ang=v=>Math.atan2(v[1],v[0]);let a0=ang(A),a1=ang(B)+slop;while(a1-a0>Math.PI)a1-=2*Math.PI;while(a1-a0<-Math.PI)a1+=2*Math.PI;let took=null,wrong=false;
  if(style==='tap'){g.press(names.indexOf(a));g.release(names.indexOf(a))}
  try{for(let i=0,t=0;t<tJ+.9;i++,t+=1/60){
    if(style==='stick'){const k=Math.max(0,Math.min(1,(t-tP)/.05)),th=a0+(a1-a0)*k,mag=.92;pad.axes[0]=Math.cos(th)*mag;pad.axes[1]=Math.sin(th)*mag;P.poll()}
    else if(style==='flick'){const on=t>=tP&&t<tP+.09;pad.axes[0]=on?Math.cos(a1)*.9:0;pad.axes[1]=on?Math.sin(a1)*.9:0;P.poll()}
    else if(t>=tP&&!m._x){m._x=1;g.press(names.indexOf(b));setTimeout(()=>{},0);g.release(names.indexOf(b))}
    g.update(1/60);const[x,y]=g.pos(m);if(took===null&&m.dx===B[0]&&m.dy===B[1]){took=t-Math.max(tP,0);const lane=B[0]?m.r:m.c,want=B[0]?r:c;wrong=lane!==want;break}}}
  finally{navigator.getGamepads=real}
  return took===null?'lost':wrong?'wrong turn':'ok'}
export async function measure(n=400){const out={};for(const style of['stick','flick','tap'])for(const[name,e0,e1]of[['very early',-.5,-.3],['early',-.3,-.05],['on time',-.05,.03],['late',.03,.11]]){const c={ok:0,lost:0,'wrong turn':0};for(let i=0;i<n;i++)c[trial({style,err:rnd(e0,e1),slop:style==='tap'?0:rnd(-.7,.7)})]++;out[style+', '+name]=`${Math.round(c.ok/n*100)}% ok, ${Math.round(c.lost/n*100)}% lost, ${Math.round(c['wrong turn']/n*100)}% wrong`}return out}
