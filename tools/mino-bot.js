// Dev helper for MINOTAUR: const B=await import('/tools/mino-bot.js'); B.simulate(40) plays random games fast.
// `lag` is how often it looks (seconds) and `nerve` how many tiles of margin it wants, so a sloppy player is simulate(40,.25,0).
import {Minotaur,TUNE} from '/src/minotaur.js';
export {TUNE};
const D=[[0,-1],[-1,0],[0,1],[1,0]],C=17,w=c=>(c+C)%C,K=(c,r)=>c*20+r;
export function think(g,nerve=1){const m=g.m,open=g.isOpen,flood=(src)=>{const d=new Map(),q=[];for(const[c,r,n]of src){d.set(K(c,r),n);q.push([c,r])}for(const[c,r]of q)for(const[x,y]of D){const a=w(c+x),b=r+y;if(open(a,b)&&!d.has(K(a,b))){d.set(K(a,b),d.get(K(c,r))+1);q.push([a,b])}}return d};
  const bad=g.heroes.filter(h=>['hunt','out'].includes(h.state)&&!(g.rage>1&&!h.calm)),prey=g.rage>1.5?g.heroes.filter(h=>h.state==='hunt'&&!h.calm).map(h=>K(w(h.c+h.dx),h.r+h.dy)):[];
  const H=flood(bad.map(h=>[w(h.c+h.dx),h.r+h.dy,1-h.p]).sort((a,b)=>a[2]-b[2])),ratio=TUNE.speed/TUNE.hunt,ok=(k,n)=>(H.get(k)??99)*ratio>n+nerve;
  const food=new Set([...g.food].map(f=>K(w(f.c+f.dx),f.r+f.dy)));const moving=m.dx||m.dy,s=moving?[w(m.c+m.dx),m.r+m.dy,1-m.p]:[m.c,m.r,0],back=moving?D.findIndex(([x,y])=>x===-m.dx&&y===-m.dy):-1,q=[],seen=new Set([K(s[0],s[1])]);
  if(moving&&!ok(K(s[0],s[1]),s[2]))return back;D.forEach(([x,y],i)=>{const c=w(s[0]+x),r=s[1]+y;if(open(c,r)){q.push([c,r,i,s[2]+1]);seen.add(K(c,r))}});
  let best=-1,far=-1;for(const[c,r,i,n]of q){const k=K(c,r);if(!ok(k,n))continue;if(n<9&&prey.includes(k))return i;if(food.has(k)||g.potions.has(c+','+r)&&(H.get(k)??99)<9&&g.rage<=0)return i;const v=(H.get(k)??50)-n;if(v>far){far=v;best=i}for(const[x,y]of D){const a=w(c+x),b=r+y;if(open(a,b)&&!seen.has(K(a,b))){seen.add(K(a,b));q.push([a,b,i,n+1])}}}
  return best<0?(back<0?Math.random()*4|0:back):best}
export function simulate(n=40,lag=.1,nerve=1,level='medium'){const o={win:0,lose:0,time:0,left:[],ate:[],hits:0};for(let i=0;i<n;i++){const g=new Minotaur(()=>{});g.draw=()=>{};g.setLevel(level);g.start();let next=0,t=0;while(g.mode!=='won'&&g.mode!=='lost'){t+=1/60;if(t>next){next=t+lag;g.press(think(g,nerve))}g.update(1/60)}o[g.result]++;o.hits+=3-g.lives;if(g.result==='win')o.left.push(Math.round(g.left));else o.ate.push(g.total-g.food.size)}return o}
