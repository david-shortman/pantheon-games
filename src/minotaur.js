// MINOTAUR: the maze is full of lost souls and you are hungry. A 288x200, 16-bit style game on its own canvas.
import {BABY,MINO,SOULS,HEROES,HAND,POTION,GIGA,HEART,text,cv,flip} from './minotaur-sprites.js';
export const W=288,HT=200,TIME=45,K=3; // K: the art is drawn at 3x, so movement can be smooth while pixels stay chunky
const sub=v=>Math.round(v*K)/K;
const T=16,OX=8,OY=20,C=17,ROWS=11,rnd=(a=1,b=0)=>b+Math.random()*(a-b),pickOf=a=>a[Math.random()*a.length|0];
const MAP=['#################','#.......#.......#','#A##.##.#.##.##A#','#...............#','#.###.##-##.###.#','......#HHH#......','#.###.#####.###.#','#.......M.......#','#A##.##.#.##.##A#','#...............#','#################'],MID=8,HOME=5,DOOR=3; // middle column, the heroes' cell, and the corridor outside it
/** Difficulty, all in one place: tiles per second, seconds, and how long heroes hold back. */
export const LEVELS={baby:{fire:0,speed:5.3,hunt:1.7,giga:12,rest:6,waits:[2,20,999,999],crowd:14,safe:1},easy:{fire:0,speed:5.9,hunt:3.1,giga:9,rest:5,waits:[1,6,13,21],crowd:26},medium:{fire:0,speed:5.7,hunt:3.95,giga:7.5,rest:3.5,waits:[0,3,8,14],crowd:32},hard:{speed:5.7,hunt:4.5,fire:1,giga:5.5,rest:2,waits:[0,1.5,4,7],crowd:36}};
export const TUNE={...LEVELS.medium};
const TORCH=[[3,0],[13,0],[3,4],[13,4],[8,6],[5,8],[11,8]]; // set into wall fronts
const READ=5; // seconds the instructions stay up before GO!
const LATE=.2; // a press this fresh may still take the corner he has just run past
const DIRS=[[0,-1],[-1,0],[0,1],[1,0]],wrap=c=>(c+C)%C,at=(c,r)=>MAP[r]?.[wrap(c)]??'#',open=(c,r,gate)=>{const k=at(c,r);return k!=='#'&&(gate||k!=='-'&&k!=='H')};
const WINDUP=.95,BLAST=.36; // seconds of warning, seconds of fire
/** Tiles within n steps along the corridors, each with its distance. */
function flood(c0,r0,n){const seen=new Set([c0+','+r0]),q=[[c0,r0,0]];for(const[c,r,d]of q){if(d===n)continue;for(const[x,y]of DIRS){const a=wrap(c+x),b=r+y;if(open(a,b)&&!seen.has(a+','+b)){seen.add(a+','+b);q.push([a,b,d+1])}}}return q}
/** Steps from every tile to a goal, so returning heroes never get lost. */
function field(gc,gr){const d=new Map([[gc+','+gr,0]]),q=[[gc,gr]];for(const[c,r]of q)for(const[x,y]of DIRS){const a=wrap(c+x),b=r+y,k=a+','+b;if(open(a,b,true)&&!d.has(k)){d.set(k,d.get(c+','+r)+1);q.push([a,b])}}return(c,r)=>d.get(wrap(c)+','+r)??999}
const toHome=field(MID,HOME),toGate=field(MID,DOOR);

/* ---------- looks: a sweet garden, the ruined dungeon, an inferno ---------- */
const daisy=(px,x,y,c='#ffffff')=>{px(x+1,y,2,1,c);px(x+1,y+3,2,1,c);px(x,y+1,1,2,c);px(x+3,y+1,1,2,c);px(x+1,y+1,2,2,'#ffc820')};
const THEMES={
  baby:{bar:'#4a5aa0',STONE:['#f4a0c0','#90c8f0','#f6d880','#98dcb0','#c4a8f0'],FLOOR:['#5468ac','#5a6eb2','#4f63a6','#586cb0'],MOSS:['#fff','#ffe890'],gap:'#48599a',floorHi:'#6478bc',cracks:0,crackF:'#000',crackW:'#000',shade:'#3c4c8c',mortar:'#fff4e4',hi:'#ffffff',lo:'#b08cb8',ruin:0,frontGap:'#e8d8d0',FRONT:['#e088ac','#78b4e0','#e4c468','#80c89c'],frontHi:'#ffffff',bars:['#ffffff','#f4a0c0','#f4a0c0'],cell:['#f6d8e4','#fbe8ee','#f4a0c0'],night:'20,20,60',dark:.02,
    extras(px,spot){const st=(X,Y,c)=>{px(X+2,Y,1,5,c);px(X,Y+2,5,1,c);px(X+1,Y+1,3,3,c)};for(const[x,r]of[[1,1],[4,2],[7,3],[12,3],[15,4],[2,5],[5,6],[13,5],[3,7],[10,7],[12,8],[6,9],[14,9],[9,1],[1,7]]){const[X,Y]=spot(x,r);st(X+3+(x*5+r*3)%8,Y+7+(x+r)%4,(x+r)%3?'#8ea2dc':'#f6e08c')}}},
  easy:{bar:'#3a2454',STONE:['#d582ae','#de90ba','#cb78a6','#e09cc0'],FLOOR:['#3a7a50','#418458','#367249','#3e7e56'],MOSS:['#fff','#ffe060','#70d8ff'],gap:'#2f6642',floorHi:'#4c9264',cracks:0,crackF:'#000',crackW:'#000',shade:'#28563a',mortar:'#9a4a7c',hi:'#ffc8e0',lo:'#b0608e',ruin:0,frontGap:'#7a3864',FRONT:['#b0608e','#bb6c98','#a85886'],frontHi:'#ffffff',bars:['#ff5c8c','#ffffff','#ff5c8c'],cell:['#6a4a94','#7454a0','#8868b4'],night:'20,10,40',dark:.035,
    extras(px,spot){for(const[x,r]of[[1,1],[4,2],[7,3],[12,3],[15,4],[2,5],[5,6],[13,5],[3,7],[10,7],[12,8],[6,9],[14,9],[9,1],[1,7]]){const[X,Y]=spot(x,r);daisy(px,X+2+(x*5+r*3)%9,Y+7+(x+r)%5,(x+r)%3?'#fff':'#ffd8f0')}for(const[x,r]of[[0,2],[16,7],[3,2],[6,8],[14,6],[8,10],[2,10],[12,0],[5,0]]){const[X,Y]=spot(x,r);daisy(px,X+5,Y+2)}}},
  medium:{bar:'#0c0d14',STONE:['#4c5964','#55636c','#445059','#4f5c5e','#5b6870'],FLOOR:['#2a2a38','#2e2d3a','#262733','#302c38'],MOSS:['#3f6a3a','#5a8a44','#335430'],gap:'#17171f',floorHi:'#383846',cracks:.2,crackF:'#101018',crackW:'#1a2028',shade:'#0e0e16',mortar:'#252c35',hi:'#748289',lo:'#36414a',ruin:.4,frontGap:'#161b22',FRONT:['#2b343d','#303a42','#27303a'],frontHi:'#46535b',bars:['#8a6a48','#b88a4c','#94683a'],cell:['#3a1e28','#42222c','#55303a'],night:'4,6,16',dark:.13,
    extras(px,spot,g){for(const[x,r]of[[4,2],[12,8],[2,5]]){const[X,Y]=spot(x,r);g.fillStyle='#1d3a48';g.beginPath();g.ellipse(X+8,Y+10,6.5,3.5,0,0,7);g.fill();px(X+4,Y+9,5,1,'#4f8a98');px(X+9,Y+11,3,1,'#356878')}}},
  hard:{bar:'#120608',STONE:['#4e2c30','#58343a','#44262a','#50302e'],FLOOR:['#221216','#281619','#1d1013','#2a1416'],MOSS:['#3a2422','#54302a','#1c1010'],gap:'#100709',floorHi:'#341c20',cracks:.5,crackF:'#4a1410',crackW:'#ff6a18',shade:'#090304',mortar:'#1c0e11',hi:'#80483f',lo:'#2c171b',ruin:.6,frontGap:'#0e0507',FRONT:['#32191c','#3a1e20','#2a1417'],frontHi:'#6a3028',bars:['#3a3038','#6a5a60','#4a3c44'],cell:['#4a0c0c','#5c1410','#8a2414'],night:'10,0,2',dark:.15,
    extras(px,spot){for(const[x,r]of[[0,3],[16,5],[4,0],[11,10],[8,6]]){const[X,Y]=spot(x,r);px(X+5,Y+3,6,5,'#c8b8a0');px(X+6,Y+8,4,2,'#a89880');px(X+6,Y+5,1,2,'#ff3010');px(X+9,Y+5,1,2,'#ff3010')}}}}; // carved skulls with ember eyes
export class Minotaur{
  constructor(sfx){this.sfx=sfx;this.canvas=cv(W*K,HT*K);this.g=this.canvas.getContext('2d');this.g.imageSmoothingEnabled=false;this.bgs={};this.setTheme('medium');this.t=0;this.mode='title';this.reset()}
  /* ---------- scenery ---------- */
  paintMaze(P){const c=cv(W,HT),g=c.getContext('2d'),px=(x,y,w,h,col)=>{g.fillStyle=col;g.fillRect(x,y,w,h)};px(0,0,W,HT,P.bar);
    const solid=(a,b)=>a<0||a>=C?b!==HOME:b<0||b>=ROWS||at(a,b)==='#',{STONE,FLOOR,MOSS}=P;
    const crack=(x,y,n,col)=>{for(let i=0;i<n;i++){px(x|0,y|0,1,1,col);x+=pickOf([-1,0,1,1]);y+=pickOf([0,1,1])}},moss=(x,y,w,h,n)=>{for(let i=0;i<n;i++)px(x+rnd(w)|0,y+rnd(h)|0,rnd()<.4?2:1,1,pickOf(MOSS))};
    for(let r=0;r<ROWS;r++)for(let x=-1;x<=C;x++){const X=OX+x*T,Y=OY+r*T,w=x<0||x>=C?r!==HOME:at(x,r)==='#',k=solid;
      if(!w){ // worn flagstones, none of them quite level
        px(X,Y,T,T,P.gap);const f=pickOf(FLOOR);if(rnd()<.45){px(X+1,Y+1,T-1,T-1,f);px(X+1,Y+1,T-1,1,P.floorHi)}else for(const[a,b]of[[0,0],[8,0],[0,8],[8,8]]){px(X+a+1,Y+b+1,7,7,pickOf(FLOOR));px(X+a+1,Y+b+1,7,1,P.floorHi)}
        if(rnd()<P.cracks*.7)crack(X+rnd(12,3),Y+2,rnd(11,5)|0,P.crackF);if(rnd()<.1)moss(X+1,Y+9,14,6,rnd(7,3)|0);
        if(k(x,r-1)){px(X,Y,T,4,P.shade);for(let i=0;i<8;i++)px(X+i*2+(i%2),Y+4,1,1,P.shade)}if(k(x-1,r))px(X,Y,2,T,P.shade)}
      else{const below=!k(x,r+1);px(X,Y,T,T,P.mortar);
        for(let j=0;j<2;j++){const o=((r*2+j)%2)*4-4;for(let a=o;a<T;a+=8){const L=Math.max(0,a),Rr=Math.min(T,a+7);if(Rr<=L)continue;const col=pickOf(STONE);px(X+L,Y+j*8,Rr-L,7,col);px(X+L,Y+j*8,Rr-L,1,P.hi);px(X+L,Y+j*8+6,Rr-L,1,P.lo);if(rnd()<.3)px(X+L+(rnd(5)|0),Y+j*8+2+(rnd(3)|0),2,1,P.lo)}}
        if(rnd()<P.cracks)crack(X+rnd(12,3),Y+1,rnd(12,5)|0,P.crackW);
        // crumbled edges and the rubble they left
        const bite=(a,b,n)=>{px(a,b,n,n,P.gap);px(a+1,b+1,Math.max(1,n-2),Math.max(1,n-2),P.floorHi)};if(!k(x,r-1)&&rnd()<P.ruin)bite(X+rnd(11)|0,Y,rnd(5,3)|0);if(!k(x+1,r)&&rnd()<P.ruin)bite(X+T-4,Y+rnd(8)|0,4);if(!k(x-1,r)&&rnd()<P.ruin)bite(X,Y+rnd(8)|0,4);
        if(below){px(X,Y+9,T,7,P.frontGap);const o=(x+r)%2*4;for(const[a,n]of[[0,7],[8,7]]){px(X+(a+o)%T,Y+10,Math.min(n,T-(a+o)%T),5,pickOf(P.FRONT));px(X+(a+o)%T,Y+10,Math.min(n,T-(a+o)%T),1,P.frontHi)}
          if(rnd()<.25){const m=X+rnd(11)|0;for(let i=0;i<5;i++)px(m+i,Y+8,1,rnd(8,2)|0,pickOf(MOSS))}} // hanging moss
        if(rnd()<.12)moss(X,Y,T,8,rnd(12,5)|0)}}
    const spot=(x,r)=>[OX+x*T,OY+r*T];
    P.extras(px,spot,g);
    px(OX+MID*T,OY+(HOME-1)*T,T,T,P.gap);for(let i=0;i<4;i++)px(OX+MID*T+1+i*4,OY+(HOME-1)*T+1,2,12,P.bars[0]);px(OX+MID*T,OY+(HOME-1)*T+3,T,2,P.bars[1]);px(OX+MID*T,OY+(HOME-1)*T+10,T,2,P.bars[2]);for(let i=MID-1;i<MID+2;i++){const X=OX+i*T,Y=OY+HOME*T;px(X,Y,T,T,P.cell[i%2]);for(let q=0;q<5;q++)px(X+rnd(15)|0,Y+rnd(15)|0,2,1,P.cell[2])}
    // torches: dithered dark everywhere their light does not reach
    for(let y=OY;y<HT;y+=2)for(let x=0;x<W;x+=2){let l=0;for(const[a,b]of TORCH)l=Math.max(l,1-Math.hypot(OX+a*T+8-x,(OY+b*T+16-y)*1.15)/88);const q=(1-Math.max(0,l))*3.2+((x/2+y/2)%2?.35:-.35),n=Math.max(0,Math.min(3,Math.floor(q)));if(n&&P.dark){g.fillStyle=`rgba(${P.night},${n*P.dark})`;g.fillRect(x,y,2,2)}}
    px(0,0,W,OY,P.bar);px(0,OY-1,W,1,P.hi);return c}
  torches(g){const t=this.t,th=this.theme;for(const[i,[a,b]]of TORCH.entries()){const X=OX+a*T+8,Y=OY+b*T+9,f=Math.floor(t*10+i*1.7)%3,k=1+.08*Math.sin(t*11+i*2);
      if(th==='baby'){const sw=Math.sin(t*1.6+i)*1.5,c=['#f4709c','#50b0f0','#f6c840','#70cc90'][i%4],x=sub(X+sw);g.fillStyle='#fff';for(let j=0;j<9;j++)g.fillRect(sub(X+sw*(1-j/9)),Y-1+j,1,1);g.fillStyle='#3a4480';g.fillRect(x-5,Y-12,10,9);g.fillRect(x-4,Y-13,8,11);g.fillStyle=c;g.fillRect(x-4,Y-11,8,7);g.fillRect(x-3,Y-12,6,9);g.fillStyle='#fff';g.fillRect(x-3,Y-10,2,2);g.fillStyle=c;g.fillRect(x-1,Y-3,2,1);continue}
      if(th==='easy'){const sw=Math.round(Math.sin(t*2+i)),c=[['#ff5c9c','#ffd0e4'],['#50c8f0','#e0f8ff'],['#ffc030','#fff4c0'],['#a070f0','#e8d8ff']][i%4];g.fillStyle='#fff';g.fillRect(X-1,Y-1,2,9);g.fillStyle='#5a2c50';g.fillRect(X-5+sw,Y-9,10,8);g.fillRect(X-4+sw,Y-10,8,10);g.fillStyle=c[0];g.fillRect(X-4+sw,Y-8,8,6);g.fillRect(X-3+sw,Y-9,6,8);g.fillStyle=c[1];for(let j=0;j<9;j++){const A=j*.8+t*2,R=j*.42;g.fillRect(X+sw-.5+Math.cos(A)*R|0,Y-5+Math.sin(A)*R|0,1,1)}continue}
      const h=th==='hard',B=h?1.35:1;g.globalCompositeOperation='lighter';for(const[r,o]of[[54,.022],[46,.026],[38,.03],[30,.034],[22,.042],[14,.06]]){g.fillStyle=h?`rgba(255,50,10,${o*1.3})`:`rgba(255,130,40,${o})`;g.beginPath();g.ellipse(X,Y+6,r*k*B,r*k*.85*B,0,0,7);g.fill()}g.globalCompositeOperation='source-over';
      g.fillStyle='#1c1410';g.fillRect(X-2,Y+1,4,6);g.fillStyle=h?'#4a2a28':'#8a5a30';g.fillRect(X-1,Y+1,2,5);if(h){g.fillStyle='#c01808';g.fillRect(X-4,Y-5,8,6);g.fillRect(X-3+(f===1?2:0),Y-10,3,5)}g.fillStyle='#e84818';g.fillRect(X-3,Y-4,6,5);g.fillRect(X-2+(f===1?1:0),Y-7,3,3);g.fillStyle='#ffa028';g.fillRect(X-2,Y-3,4,4);g.fillRect(X-1+(f===2?1:0),Y-6,2,3);g.fillStyle='#fff0a0';g.fillRect(X-1,Y-2,2,3)}
    if(th==='hard')for(let i=0;i<16;i++){const u=(t*.22+i*.37)%1;g.fillStyle=u<.5?'#ffb040':'#e03010';g.fillRect(sub((i*53)%W+Math.sin(t*2+i)*4),sub(HT-u*(HT-OY)),1,1)} // embers
    if(th==='easy'||th==='baby')for(let i=0;i<7;i++){const u=(t*.07+i*.19)%1,x=(i*61+u*70)%W,y=OY+u*(HT-OY);g.fillStyle=i%2?'#fff':'#ffd0e8';g.fillRect(sub(x+Math.sin(t*2+i)*5),sub(y),2,1);g.fillRect(sub(x+Math.sin(t*2+i)*5+.5),sub(y-.5),1,2)}} // petals

  /* ---------- state ---------- */
  reset(){this.food=new Set();this.potions=new Map();const spots=[];MAP.forEach((row,r)=>[...row].forEach((k,c)=>{if(k==='.'&&Math.hypot(c-MID,r-7)>2.5)spots.push([c,r]);if(k==='A')this.potions.set(c+','+r,{c,r})}));for(const[c,r]of spots.sort(()=>Math.random()-.5).slice(0,TUNE.crowd))this.food.add({c,r,dx:0,dy:0,p:0,s:pickOf(this.snacks),ph:rnd(6),rest:rnd(2.5),go:0,q:rnd(6)});this.total=this.food.size;this.lives=3;this.left=TIME;this.keys=[];this.aimed={};this.tap=null;this.log=[];this.bits=[];this.pops=[];this.place()}
  place(){this.m={c:MID,r:7,dx:0,dy:0,p:0,face:'down',ox:0,oy:0,chew:0};this.rage=0;this.hold=0;this.wave=0;this.heroes=HEROES.map((s,i)=>({s,i,c:MID+[0,0,-1,1][i],r:i?HOME:DOOR,dx:0,dy:0,p:0,state:i?'wait':'hunt',wait:TUNE.waits[i]}))}
  setTheme(l){this.theme=l;this.bg=this.bgs[l]??=this.paintMaze(THEMES[l])}
  setLevel(l){Object.assign(TUNE,LEVELS[l]);this.setTheme(l)}
  start(){this.reset();this.go('ready')}
  isOpen=(c,r)=>open(c,r);
  go(m){this.mode=m;this.mt=0}
  /* Input. Every source (keys, d-pad, stick) becomes a list of held directions, newest last, plus one remembered press.
     A press is never dropped: it waits for the first chance to turn, until you ask for something else. */
  press(d){this.keys=this.keys.filter(k=>k!==d);this.keys.push(d);this.tap={d,t:this.t};this.log.push({t:+this.t.toFixed(3),d:'ULDR'[d],at:this.pos(this.m).map(v=>+v.toFixed(2)).join(),go:'ULDR'[DIRS.findIndex(([x,y])=>x===this.m.dx&&y===this.m.dy)]??'-'});if(this.log.length>600)this.log.shift()}
  release(d){this.keys=this.keys.filter(k=>k!==d)}
  /** Analog stick, every frame. Each axis counts on its own, so rolling from up towards left asks for left long before up lets go. */
  aim(v){const was=this.aimed??={};const len=v?Math.hypot(v[0],v[1]):0;const now=DIRS.map(([x,y],d)=>({d,c:len>.28?(v[0]*x+v[1]*y)/len:0})).sort((a,b)=>a.c-b.c);for(const{d,c}of now){const on=c>(was[d]?.36:.55);if(on===!!was[d])continue;was[d]=on;on?this.press(d):this.release(d)}} // strongest axis last, so it wins a tie
  /* ---------- movement ---------- */
  step(e,sp,dt,choose){if(!e.dx&&!e.dy){choose(e);if(!e.dx&&!e.dy)return}e.p+=sp*dt;while(e.p>=1){e.c=wrap(e.c+e.dx);e.r+=e.dy;e.p-=1;choose(e);if(!e.dx&&!e.dy){e.p=0;break}}}
  pos(e){return[e.c+e.dx*e.p+(e.ox||0),e.r+e.dy*e.p+(e.oy||0)]}
  /** Forgiving corners. Pressed early: remembered until the junction. Pressed late: he swings back round the corner he just passed.
      The grid position jumps to the corridor you chose; ox/oy hold the leftover distance and melt away within a few frames. */
  steer(m,sp,dt){const melt=Math.max(sp*1.9,(Math.abs(m.ox)+Math.abs(m.oy))*13)*dt;for(const k of['ox','oy'])m[k]=Math.abs(m[k])<=melt?0:m[k]-Math.sign(m[k])*melt;
    const held=this.keys,list=[];if(this.tap)list.push([this.tap.d,this.t-this.tap.t]);for(let i=held.length-1;i>=0;i--)if(held[i]!==this.tap?.d)list.push([held[i],9]);
    for(let i=0;i<list.length;i++){const[d,age]=list[i],[wx,wy]=DIRS[d],moving=m.dx||m.dy,mine=i===0&&this.tap;
      if(!moving){if(!open(m.c+wx,m.r+wy))continue;m.dx=wx;m.dy=wy;m.p=0;if(mine)this.used(age);break}
      if(wx===m.dx&&wy===m.dy){if(mine)this.used(age);break}
      if(wx===-m.dx&&wy===-m.dy){if(!mine)continue;this.turn(m);this.used(age);break} // only a new press turns him round
      const nc=m.c+m.dx,nr=m.r+m.dy,next=open(nc+wx,nr+wy),prev=open(m.c+wx,m.r+wy),[x,y]=this.pos(m);let c=null,r=0;
      if(m.p>=.5&&next){c=nc;r=nr}else if(prev&&mine&&(m.p<=.42||age<LATE&&this.ahead(m,wx,wy)>m.p*1.7)){c=m.c;r=m.r} // go back only if that corner is clearly the nearer one
      if(c!==null){m.ox=x-c;m.oy=y-r;m.c=wrap(c);m.r=r;m.dx=wx;m.dy=wy;m.p=0;if(mine)this.used(age);break}
      if(mine)break} // a new press that has to wait outranks anything older
    if(m.dx||m.dy){m.p+=sp*dt;while(m.p>=1){m.c=wrap(m.c+m.dx);m.r+=m.dy;m.p-=1;if(!open(m.c+m.dx,m.r+m.dy)){m.p=0;m.dx=m.dy=0;break}}
      if(m.dx||m.dy)m.face=m.dx>0?'side':m.dx<0?'left':m.dy<0?'up':'down'}}
  /** Distance in tiles to the next opening on that side, if he keeps going. */
  ahead(m,wx,wy){for(let i=1;i<12;i++){const c=m.c+m.dx*i,r=m.r+m.dy*i;if(!open(c,r))break;if(open(c+wx,r+wy))return i-m.p}return 99}
  used(age){const l=this.log.at(-1);if(l&&l.ms===undefined)l.ms=Math.round(age*1000);this.tap=null}
  hunt=h=>{const f=h.state==='home'?toHome:h.state==='out'?toGate:null;if(h.state==='home'&&h.c===MID&&h.r===HOME)h.state='out';else if(h.state==='out'&&h.c===MID&&h.r===DOOR)h.state='hunt';
    const inside=h.state!=='hunt',opts=DIRS.filter(([x,y])=>open(h.c+x,h.r+y,inside)&&!(x===-h.dx&&y===-h.dy&&(h.dx||h.dy))),o=opts.length?opts:DIRS.filter(([x,y])=>open(h.c+x,h.r+y,inside));
    if(inside){const g=h.state==='home'?toHome:toGate,all=DIRS.filter(([x,y])=>open(h.c+x,h.r+y,true));[h.dx,h.dy]=all.sort((a,b)=>g(h.c+a[0],h.r+a[1])-g(h.c+b[0],h.r+b[1]))[0];return}
    if(this.rage>0&&!h.calm){[h.dx,h.dy]=pickOf(o);return}
    const m=this.m;let tx=m.c,ty=m.r;const cyc=this.wave%11,corner=[[15,1],[1,1],[15,9],[1,9]][h.i];
    if(cyc<TUNE.rest)[tx,ty]=corner;else if(h.i===1){tx+=m.dx*4;ty+=m.dy*4}else if(h.i===2&&Math.random()<.45){[h.dx,h.dy]=pickOf(o);return}else if(h.i===3&&Math.hypot(m.c-h.c,m.r-h.r)<4)[tx,ty]=corner;
    [h.dx,h.dy]=o.sort((a,b)=>Math.hypot(h.c+a[0]-tx,h.r+a[1]-ty)-Math.hypot(h.c+b[0]-tx,h.r+b[1]-ty))[0]};
  /** Lost souls: drift a few tiles, stop, wonder where they are. If they see you they shuffle one tile away, then just panic. */
  sees(f,x,y){const a=Math.round(x),b=Math.round(y);if(f.c!==a&&f.r!==b||Math.abs(f.c-a)+Math.abs(f.r-b)>6)return false;const X=Math.sign(a-f.c),Y=Math.sign(b-f.r);for(let c=f.c,r=f.r;c!==a||r!==b;c+=X,r+=Y)if(!open(c,r))return false;return true}
  stroll(f,dt,x,y){f.cool=Math.max(0,(f.cool||0)-dt);const saw=f.alarm>0;if(this.sees(f,x,y)){if(!saw&&!f.cool){this.sfx('gasp');f.bang=.6;f.react=.28;f.fled=false}f.alarm=1.1}else f.alarm=Math.max(0,(f.alarm||0)-dt);f.bang=Math.max(0,(f.bang||0)-dt);
    const taken=(c,r)=>{if(this.potions.has(c+','+r))return true;for(const o of this.food)if(o!==f&&(o.c===c&&o.r===r||o.c+o.dx===c&&o.r+o.dy===r))return true;return false},exits=()=>DIRS.filter(([a,b])=>f.c+a>0&&f.c+a<C-1&&open(f.c+a,f.r+b)&&!taken(f.c+a,f.r+b));
    if(!f.dx&&!f.dy){if(f.alarm>0){if((f.react-=dt)<=0&&!f.fled){f.fled=true;f.cool=2.5;const d=exits().map(e=>[e,Math.hypot(f.c+e[0]-x,f.r+e[1]-y)]).sort((a,b)=>b[1]-a[1])[0];if(d&&d[1]>Math.hypot(f.c-x,f.r-y)){[f.dx,f.dy]=d[0];f.go=1}}}
      else{f.fled=false;if((f.rest-=dt)<=0){const e=exits();if(e.length){[f.dx,f.dy]=pickOf(e);f.go=1+Math.random()*4|0}f.rest=rnd(3,.8)}}}
    if(f.dx||f.dy){f.p+=dt*(f.alarm>0?2.3:1.5);if(f.p>=1){f.c+=f.dx;f.r+=f.dy;f.p=0;if(--f.go<=0||f.alarm>0||!open(f.c+f.dx,f.r+f.dy)||f.c+f.dx<1||f.c+f.dx>C-2||taken(f.c+f.dx,f.r+f.dy)){const e=f.go>0&&!(f.alarm>0)?exits().filter(([a,b])=>a!==-f.dx||b!==-f.dy):[];[f.dx,f.dy]=e.length?pickOf(e):[0,0]}}}}
  turn(e){if(!e.dx&&!e.dy)return;e.c=wrap(e.c+e.dx);e.r+=e.dy;e.dx=-e.dx;e.dy=-e.dy;e.p=1-e.p}
  /* ---------- per frame ---------- */
  update(dt){if(this.frozen){this.t+=dt*.12;this.draw();const g=this.g;if(Math.floor(performance.now()/180)%4){g.fillStyle='#0c0d14e0';g.fillRect(0,HT/2-16,W,32);text(g,Math.floor(performance.now()/720)%2?'SMACK ME':'ERROR',W/2,HT/2-11,'#ff5040',3)}return}
    this.t+=dt;this.mt=(this.mt||0)+dt;for(const b of this.bits){b.x+=b.vx*dt;b.y+=b.vy*dt;b.vy+=260*dt;b.l-=dt}this.bits=this.bits.filter(b=>b.l>0);for(const p of this.pops){p.y-=14*dt;p.l-=dt}this.pops=this.pops.filter(p=>p.l>0);
    if(this.mode==='ready'&&this.mt>READ+.9)this.go('play');if(this.mode==='hurt'&&this.mt>1.5){if(this.lives<=0)this.over('lose');else{this.place();this.go('play')}}
    if(this.mode==='play')this.play(dt);this.draw()}
  play(dt){this.grow=Math.max(0,(this.grow||0)-dt);if(this.hold>0){this.hold-=dt;return}const m=this.m;if(!TUNE.safe)this.left-=dt;this.wave+=dt;const s=Math.ceil(this.left);if(s<=10&&s!==this.lastS){this.lastS=s;this.sfx('tick')}if(this.left<=0){this.left=0;return this.over('time')}
    if(this.rage>0){this.rage-=dt;if(this.rage<=0){this.rage=0;this.combo=0}}
    this.steer(m,TUNE.speed*(this.rage>0?1.12:1),dt);m.chew=Math.max(0,m.chew-dt);
    const[x,y]=this.pos(m);if(this.rage>0&&(m.dx||m.dy)){const st=m.c+','+m.r;if(st!==this.st){this.st=st;this.sfx('stomp')}}const k=wrap(Math.round(x))+','+Math.round(y);
    for(const f of this.food){const[a,b]=this.pos(f);if(Math.hypot(a-x,b-y)>.62){this.stroll(f,dt,x,y);continue}this.food.delete(f);m.chew=.22;this.sfx('chomp',this.total-this.food.size);this.toss(x,y,f.s);if(!this.pops.length&&Math.random()<.4)this.pop(pickOf(TUNE.safe?['NOM!','NOM NOM!','YUMMY!','GUMMY!','WHEEE!']:['NOM!','NOM NOM!','WOOO!','NOT AGAIN!','OH NO!','BOO-HOO!']),x,y-.8,'#fff');if(!this.food.size)return this.over('win')}
    if(this.potions.has(k)){this.potions.delete(k);this.rage=TUNE.giga;this.combo=0;this.grow=.6;this.hold=.14;this.sfx('giga');this.pop(TUNE.safe?'GIGA BABY!':'GIGA BEAST!',x,y-1.6,'#ff70d0');for(let i=0;i<18;i++)this.bits.push({x:OX+x*T+8,y:OY+y*T+8,vx:rnd(110,-110),vy:rnd(20,-150),l:rnd(.7,.3),c:pickOf(['#ff4cc0','#ffa8f0','#fff'])});for(const h of this.heroes)if(h.state==='hunt'){h.calm=false;this.turn(h)}}
    this.burn(dt,x,y);if(this.mode!=='play')return;
    const push=1+Math.max(0,(TIME-this.left-25)/35)*.1;
    for(const h of this.heroes){if(h.state==='wait'){if((h.wait-=dt)<=0)h.state='out';continue}
      if(h.flat&&(h.flat.l-=dt)<=0)h.flat=null;if(!h.fire)this.step(h,h.state==='home'?9:this.rage>0&&h.state==='hunt'&&!h.calm?2.6:TUNE.hunt*push*(h.i===2?1.08:1),dt,this.hunt);
      const[a,b]=this.pos(h);if(h.state==='home'||h.state==='wait')continue;if(Math.hypot(a-x,b-y)<(this.rage>0?.85:.56)){
        if(this.rage>0&&!h.calm&&!TUNE.safe){h.state='home';h.calm=true;h.flat={x:a,y:b,l:.9};this.hold=.07;this.combo=(this.combo||0)+1;this.sfx('splat',this.combo);this.pop(['SPLAT!','DOUBLE SPLAT!','TRIPLE SPLAT!','PANCAKE STACK!'][Math.min(3,this.combo-1)],a,b-1,'#ffd040');for(let i=0;i<14;i++)this.bits.push({x:OX+a*T+8,y:OY+b*T+8,vx:rnd(90,-90),vy:rnd(-30,-130),l:rnd(.7,.3),c:pickOf([h.s.color,'#fff','#ffd040'])})}
        else if(TUNE.safe){h.state='home';h.calm=true;this.hold=.25;this.sfx('tick');this.pop(pickOf(['PEEKABOO!','BOOP!','TICKLE!']),a,b-1,'#ffe890')} // nobody is hurt on Baby
        else{this.lives--;this.go('hurt');this.sfx('hurt');return}}}
    if(this.rage<=0)for(const h of this.heroes)if(h.state==='hunt')h.calm=false}
  /** Hard only: a slinger near you stops, his corridor glows as a warning, then everything within two tiles of him goes up in flames. */
  burn(dt,x,y){if(!TUNE.fire)return;let busy=this.heroes.filter(h=>h.fire&&h.fire.t<WINDUP+BLAST).length;
    for(const h of this.heroes){h.cd=(h.cd??rnd(4,2.5))-dt;const f=h.fire;
      if(!f){if(h.state!=='hunt'||this.rage>0||h.cd>0||busy>1)continue;const[a,b]=this.pos(h),c=wrap(Math.round(a)),r=Math.round(b),near=flood(c,r,4);if(!near.some(q=>Math.hypot(q[0]-x,q[1]-y)<.6))continue;h.fire={t:0,tiles:flood(c,r,2)};busy++;this.sfx('fuse');continue}
      if(this.rage>0&&f.t<WINDUP){h.fire=null;h.cd=2;continue}
      const was=f.t;f.t+=dt;if(was<WINDUP&&f.t>=WINDUP){this.sfx('boom');const[a,b]=this.pos(h);this.pop(pickOf(['BOOM!','OOPS!','KABLAM!']),a,b-1.2,'#ffb040');for(const[c,r]of f.tiles)for(let i=0;i<6;i++)this.bits.push({x:OX+c*T+rnd(14,2),y:OY+r*T+rnd(14,2),vx:rnd(70,-70),vy:rnd(-30,-150),l:rnd(.7,.3),w:rnd()<.3?3:2,c:pickOf(['#fff4b0','#ffb020','#ff5010','#5a3030'])})}
      if(f.t>=WINDUP&&f.t<WINDUP+BLAST&&this.rage<=0&&f.tiles.some(q=>Math.hypot(q[0]-x,q[1]-y)<.62)){this.lives--;this.go('hurt');this.sfx('hurt');return}
      if(f.t>WINDUP+BLAST+.55){h.fire=null;h.cd=rnd(6.5,4)}}}
  /** The warning on the floor, and then the flames themselves. */
  flames(g,top){const t=this.t;for(const h of this.heroes){const f=h.fire;if(!f)continue;const k=f.t/WINDUP;for(const[c,r,d]of f.tiles){const X=OX+c*T,Y=OY+r*T;
      if(k<1&&!top){const on=Math.floor(f.t*(6+k*14))%2,e=Math.round(1+6*k);g.fillStyle=`rgba(255,${on?150:60},20,${.16+.34*k})`;g.fillRect(X+8-e-1,Y+8-e-1,e*2+2,e*2+2);g.fillStyle=on?'#ffd040':'#ff5a18';for(const[a,b]of[[0,0],[1,0],[0,1],[1,1]]){g.fillRect(X+1+a*10,Y+1+b*13,4,1);g.fillRect(X+1+a*13,Y+1+b*10,1,4)}}
      if(k>=1&&top){const u=(f.t-WINDUP)/BLAST;if(u<1){const s=Math.sin(Math.min(1,u*1.15)*Math.PI);for(const[rr,col]of[[10,'#c82808'],[8,'#ff6a10'],[5.5,'#ffc030'],[3,'#fffbe0']]){const q=rr*s*(1+.12*Math.sin(t*40+c*3+r));g.fillStyle=col;g.fillRect(X+8-q,Y+8-q*.8,q*2,q*1.6);g.fillRect(X+8-q*.7,Y+8-q*1.25,q*1.4,q*2.2)}}
        else if(d<2){const v=Math.min(1,(f.t-WINDUP-BLAST)/.5);g.fillStyle=`rgba(40,34,40,${.6*(1-v)})`;for(let i=0;i<3;i++)g.fillRect(X+3+i*4,Y+4-v*10+((i*5)%4),4,4)}}}}}
  over(how){this.result=how;this.go(how==='win'?'won':'lost');this.sfx(how==='win'?'win':'lose');this.pops=[];this.bits=[]}
  toss(x,y,s){const X=OX+x*T+8,Y=OY+y*T+4;for(let i=0;i<6;i++)this.bits.push({x:X,y:Y+5,vx:rnd(60,-60),vy:rnd(-20,-80),l:rnd(.45,.2),c:pickOf(['#fff','#b4c4d4','#8397ad'])})}
  pop(s,x,y,c){const hw=s.length*3;this.pops.push({s,x:Math.max(hw+6,Math.min(W-hw-6,OX+x*T+8)),y:Math.max(OY+12,OY+y*T),c,l:.8})}

  /* ---------- drawing ---------- */
  draw(){const g=this.g;g.setTransform(K,0,0,K,0,0);g.imageSmoothingEnabled=false;if(this.mode==='title')this.title(g);else if((this.mode==='won'||this.mode==='lost')&&this.mt>.55)this.ending(g);else this.field(g)}
  /** His sprite this frame: while the potion kicks in he flickers between sizes, and again as it wears off. */
  look(m,X,Y,moving){const t=this.t,a=Math.floor(t*(this.rage>0?7:11))%2,gape=(m.chew>0||moving&&a||this.grow>0)&&m.face!=='up',k=m.face+(gape?'O':'')+(moving?Math.floor(t*(this.rage>0?7:9))%2:0),big=this.rage>0&&(this.grow>0?Math.floor(t*16)%2:this.rage>1.6||Math.floor(t*9)%2);
    const nb=this.theme==='baby';return nb?(big?{c:BABY.giga[k],x:X-7,y:Y-15,big}:{c:BABY.mino[k],x:X-2,y:Y-6}):big?{c:GIGA[k],x:X-7,y:Y-15,big}:{c:MINO['n'+k],x:X-2,y:Y-6}}
  field(g){g.drawImage(this.bg,0,0);this.torches(g);this.flames(g,false);const t=this.t,[mx,my]=this.pos(this.m),list=[],put=(c,x,y,h,o={})=>list.push({c,x:sub(x),y:sub(y),z:h,...o});
    g.save();g.beginPath();g.rect(0,OY,W,HT-OY);g.clip();
    for(const f of this.food){const[a,b]=this.pos(f),e=f.alarm>0,w=f.dx||f.dy,j=e?Math.abs(Math.sin(t*14+f.ph))*3:w?Math.floor(t*5+f.ph)%2:0,X=OX+a*T+1,Y=OY+b*T+2-j;let c=e?f.s.eek:f.s.calm;if(w&&!e&&Math.floor(t*5+f.ph)%2)c=f.s.walk;put(c,X,Y,b,{say:f.bang>0?'!':!e&&!w&&(t*.45+f.q)%6<1.1?'?':''})}
    for(const a of this.potions.values())put((this.theme==='baby'?BABY.bottle:POTION)[Math.floor(t*5)%3],OX+a.c*T+2,OY+a.r*T+Math.sin(t*4)*1.5,a.r,{glow:1});
    for(const h of this.heroes){const[x,y]=this.pos(h),X=OX+x*T,Y=OY+y*T-4;if(h.flat){if(h.flat.l>0)put(h.s.run[0],OX+h.flat.x*T-4,OY+h.flat.y*T+10,h.flat.y-.5,{w:24,h:5});else h.flat=null}
      if(this.mode==='hurt'&&this.mt>.5)continue;const s=Math.floor(t*8+h.i)%2,hs=this.theme==='baby'?BABY.heroes[h.i]:h.s,sc=this.rage>0&&!h.calm&&h.state!=='home';
      if(h.state==='home')put(hs.helmet,X,Y+2-Math.abs(Math.sin(t*16))*3,y);else put((sc?this.rage<1.6&&Math.floor(t*8)%2?hs.blink:hs.scared:hs.run)[h.fire?0:s],X-1+(h.fire&&h.fire.t<WINDUP?Math.round(Math.sin(t*50)*(.5+h.fire.t)):0),Y-1-(h.state==='wait'?Math.abs(Math.sin(t*5+h.i))*2:0)+(sc?Math.round(Math.sin(t*40)):0),y+.1,{shine:!sc&&h.i+1,say:h.fire?h.fire.t<WINDUP?'!':h.fire.t>WINDUP+BLAST?'?':'':'',lit:h.fire&&h.fire.t<WINDUP})}
    const m=this.m;if(this.mode==='hurt'){const k=this.mt;const f=['down','side','up','left'][Math.floor(k*14)%4];put(MINO['n'+(k>1?'down':f)+'0'],OX+mx*T-2,OY+my*T-6-Math.sin(Math.min(1,k)*Math.PI)*14,20,k>1?{w:24,h:9,dy:13}:{});if(k>.9)for(let i=0;i<4;i++){const a=t*6+i*1.57;this.star(g,0,0);list.push({star:1,x:OX+mx*T+8+Math.cos(a)*12,y:OY+my*T+1+Math.sin(a)*3,z:21})}}
    else if(this.mode!=='ready'||Math.floor(t*8)%2||this.mt>.8){const q=this.look(m,OX+mx*T,OY+my*T,!!(m.dx||m.dy));put(q.c,q.x,q.y,my+.3,{aura:q.big});const w=this.tap;if(w&&this.mode==='play'&&t-w.t>.05){const[x,y]=DIRS[w.d],X=sub(OX+mx*T+8+x*(q.big?20:15)),Y=sub(OY+my*T+6+y*(q.big?20:15));list.push({star:2,x:X,y:Y,z:30,v:[x,y]})}}
    list.sort((a,b)=>a.z-b.z);for(const o of list){if(o.star===2){const[x,y]=o.v;for(const[c,e]of[['#22101c',1],['#ffe060',0]]){g.fillStyle=c;for(let j=0;j<4;j++){const w=8-j*2;x?g.fillRect(o.x+x*j-e,o.y-w/2-e,1+e*2,w+e*2):g.fillRect(o.x-w/2-e,o.y+y*j-e,w+e*2,1+e*2)}}continue}if(o.star){this.star(g,o.x|0,o.y|0);continue}const w=o.w||o.c.width,h=o.h||o.c.height;g.fillStyle='#0c081888';if(!o.w&&!o.glow)g.fillRect(o.x+3,o.y+h-1,w-6,2);
      if(o.glow&&Math.floor(t*6)%2){this.star(g,o.x+3+(Math.floor(t*3)%3)*4,o.y+2)}
      if(o.aura){g.globalCompositeOperation='lighter';for(const[r,a]of[[26,.1],[20,.14]]){g.fillStyle=`rgba(255,50,170,${a})`;g.beginPath();g.ellipse(o.x+15,o.y+17,r+Math.sin(t*14)*2,r*.9,0,0,7);g.fill()}g.globalCompositeOperation='source-over';for(let i=0;i<5;i++){const k=(t*1.6+i*.2)%1;g.fillStyle=k<.5?'#ffa8f0':'#ff4cc0';g.fillRect(o.x+3+i*6+Math.sin(t*9+i)*2|0,o.y+20-k*28|0,2,2)}}
      for(const dx of[0,o.x<OX?C*T:o.x>OX+(C-1)*T?-C*T:0]){g.drawImage(o.c,o.x+dx,o.y+(o.dy||0),w,h);if(o.shine){if(this.theme!=='baby')this.shine(g,o.c,o.x+dx,o.y,o.shine);if(this.theme==='hard'){g.fillStyle='#140a14';for(const[x,y,w,h]of[[1,-3,5,6],[0,-6,4,5],[12,-3,5,6],[14,-6,4,5]])g.fillRect(o.x+dx+x,o.y+y,w,h);g.fillStyle='#f0e0c8';for(const[x,y,w,h]of[[2,-2,3,4],[1,-5,2,4],[13,-2,3,4],[15,-5,2,4]])g.fillRect(o.x+dx+x,o.y+y,w,h)}this.sling(g,o.x+dx+HAND[0],o.y+HAND[1],o.shine,o.lit)}if(o.say)text(g,o.say,o.x+dx+7,o.y-8,o.say==='!'?'#ff5040':'#ffe060');if(!dx&&o.x>=OX&&o.x<=OX+(C-1)*T)break}}
    this.flames(g,true);
    for(const b of this.bits){if(b.s)g.drawImage(b.s,sub(b.x-4),sub(b.y));else{g.fillStyle=b.c;g.fillRect(sub(b.x),sub(b.y),b.w||2,b.w||2)}}for(const p of this.pops)text(g,p.s,p.x,sub(p.y),p.c);g.restore();
    // status bar
    g.fillStyle=THEMES[this.theme].bar;g.fillRect(0,0,W,OY-1);g.drawImage(this.snacks[0].calm,6,2);text(g,String(this.food.size).padStart(3,'0'),24,6,'#fff',1,0);text(g,'TO EAT',46,6,'#f0c050',1,0);for(let i=0;i<3;i++){if(i>=this.lives)g.globalAlpha=.22;g.drawImage(HEART,W/2-14+i*10,6);g.globalAlpha=1}
    const s=Math.ceil(this.left),low=s<=10&&Math.floor(t*6)%2;if(TUNE.safe&&this.theme==='baby')text(g,'NO RUSH',W-8,6,'#ffe890',1,1);else text(g,'TIME',W-34,6,'#f0c050',1,1),text(g,String(s).padStart(2,'0'),W-14,6,low?'#ff5040':'#fff',1,1);
    if(this.rage>0){g.fillStyle='#ff4cc0';g.fillRect(0,OY-2,W*this.rage/TUNE.giga,2)}
    if(this.mode==='ready')this.brief(g)}
  /** Instructions over a darkened maze: what to do, and the four keys. A key lights up when you press it. */
  brief(g){const k=this.mt-READ,hot=['#fff','#fff0a0','#ffe060','#ffc030','#ff9820','#ff7018','#e84818'];g.fillStyle=`rgba(4,5,14,${k<0?.8*Math.min(1,this.mt*4):.8*Math.max(0,1-k*2)})`;g.fillRect(0,0,W,HT);
    if(k>=0){text(g,'GO!',W/2,84,hot,5);return}text(g,TUNE.safe?'NOM NOM TIME':'EAT THE SOULS',W/2,42,hot,3);
    const on=this.keys.length||this.tap&&this.t-this.tap.t<.4?DIRS[this.tap?.d??this.keys.at(-1)]:null,next=Math.floor(this.t*2)%4;DIRS.forEach(([dx,dy],i)=>{const x=W/2-11+dx*25,y=110+(dy<0?-25:0),hit=on&&on[0]===dx&&on[1]===dy,lit=hit||!on&&next===i,d=lit?2:0;
      g.fillStyle='#0c0d14';g.fillRect(x-1,y-1,24,26);g.fillStyle='#6c7484';g.fillRect(x,y+3,22,21);g.fillStyle=lit?'#ffd040':'#e8ecf4';g.fillRect(x,y+d,22,20);g.fillStyle=lit?'#fff4b0':'#ffffff';g.fillRect(x,y+d,22,2);g.fillStyle='#18202c';
      for(let j=0;j<6;j++){const w=j*2+2;if(dx)g.fillRect(x+11+dx*(5-j)-(dx>0?1:0),y+d+11-w/2,1,w);else g.fillRect(x+11-w/2,y+d+10+dy*(5-j),w,1)}if(dx)g.fillRect(x+(dx>0?5:11),y+d+9,6,4);else g.fillRect(x+9,y+d+(dy<0?10:5),4,6)});
    text(g,this.pad?'STICK OR D-PAD TO MOVE':'ARROW KEYS TO MOVE',W/2,150,'#c8d4e8',1)}
  /** Evil: a violet aura and tint that breathe, small glints, rising motes, and eyes that flare red. */
  shine(g,c,x,y,i){const t=this.t,s=this.scr??=cv(18,20),q=s.getContext('2d');q.globalCompositeOperation='source-over';q.clearRect(0,0,18,20);q.drawImage(c,0,0);q.globalCompositeOperation='source-atop';
    q.fillStyle=`rgba(150,50,255,${.16+.14*Math.sin(t*4+i)})`;q.fillRect(0,0,18,20);for(let k=0;k<5;k++){const n=Math.floor(t*7)+k*37+i*91;q.fillStyle=k%2?'#f0c8ff':'#b050ff';q.fillRect(n*7%16+1,n*11%18+1,1,1)} // soft violet breathing and a few glints
    g.globalCompositeOperation='lighter';const p=.5+.5*Math.sin(t*4+i);for(const[w,o]of[[17,.1],[12,.14]]){g.fillStyle=`rgba(140,40,255,${o+p*.07})`;g.beginPath();g.ellipse(x+9,y+10,w,w*.95,0,0,7);g.fill()}g.globalCompositeOperation='source-over';g.drawImage(s,x,y);
    for(let k=0;k<4;k++){const u=(t*.9+k*.25+i*.13)%1;g.fillStyle=u<.5?'#e0a0ff':'#9038f0';g.fillRect(x+2+k*4+Math.sin(t*5+k*2)*1.5|0,y+15-u*20|0,u<.4?2:1,u<.4?2:1)}
    g.globalCompositeOperation='lighter';g.fillStyle=`rgba(255,30,10,${.3+.2*Math.sin(t*9+i)})`;g.fillRect(x+4,y+7,4,3);g.fillRect(x+10,y+7,4,3);g.globalCompositeOperation='source-over'}
  /** A big sling whirling overhead: two cords, a stone, and the blur it leaves behind. */
  sling(g,x,y,i,lit){const t=this.t,th=this.theme,at=a=>[x+Math.round(Math.cos(a)*15-6),y+Math.round(Math.sin(a)*6-4)],A=t*(lit?24:12)+i*1.7,R=(a,b,w,h,c)=>{g.fillStyle=c;g.fillRect(a,b,w,h)};
    for(let k=7;k>0;k--){const[a,b]=at(A-k*.2),s=th==='hard'?4:3;R(a-1,b-1,s,s,th==='easy'?`rgba(255,${150+k*10},220,${.45-k*.055})`:`rgba(255,${(th==='hard'?40:90)+k*8},${th==='hard'?10:40},${.6-k*.07})`)}
    const[a,b]=at(A),n=Math.max(Math.abs(a-x),Math.abs(b-y),1);for(let k=0;k<=n;k++){const u=k/n,X=x+Math.round((a-x)*u),Y=y+Math.round((b-y)*u);R(X,Y+1,1,1,'#140a14');R(X,Y,1,1,th==='easy'?'#ffffff':'#e8c890')}
    if(th!=='baby'){R(a-3,b-2,7,5,'#ff1c1c');R(a-2,b-3,5,7,'#ff1c1c')}
    if(th==='easy'||th==='baby'){R(a-2,b-2,5,5,'#ff8cc0');R(a-1,b-1,3,3,'#fff');R(a,b,1,1,'#ff5c9c')}else if(th==='hard'){const f=Math.floor(t*14+i)%2;R(a-2,b-2,5,5,'#ff7010');R(a-1,b-1,3,3,'#ffe070');R(a-1+f,b-5,2,3,'#ffb020');R(a-2+f*3,b-4,1,2,'#ff5010')}else{R(a-2,b-2,5,5,'#b8bcc8');R(a-1,b-2,2,2,'#fff');R(a,b+2,3,1,'#6c7080')}}
  star(g,x,y){g.fillStyle='#ffe060';g.fillRect(x-1,y,3,1);g.fillRect(x,y-1,1,3)}
  logo(g,s,y,k,cols=['#fffbe0','#fff0a0','#ffe060','#ffc030','#ff9020','#f05818','#c02818']){text(g,s,W/2,y,cols,k)}
  get snacks(){return this.theme==='baby'?BABY.souls:SOULS}
  title(g){const t=this.t;g.fillStyle='#140c24';g.fillRect(0,0,W,HT);for(let i=0;i<14;i++){g.fillStyle=`hsl(${262+i*5} 45% ${9+i*2.2}%)`;g.fillRect(0,40+i*8,W,8)}
    for(let i=0;i<40;i++){g.fillStyle=Math.sin(t*3+i)>.3?'#fff':'#8870c0';g.fillRect((i*83)%W,(i*37)%90,1,1)}
    g.drawImage(this.bg,0,OY+6*T,W,HT-OY-6*T,0,OY+6*T,W,HT-OY-6*T);this.logo(g,'MINOTAUR',26+Math.round(Math.sin(t*2)*2),5);text(g,'LOST this.snacks WANDER HERE',W/2,70,'#c8b8f8');
    const x=(t*52)%(W+190)-30,y=OY+7*T-6;for(let i=0;i<5;i++){const s=this.snacks[i%3];g.drawImage(s.eek,Math.round(x+34+i*17),Math.round(y+8-Math.abs(Math.sin(t*13+i))*4))}g.drawImage(MINO['nside'+(Math.floor(t*8)%2?'O':'')+Math.floor(t*9)%2],Math.round(x),y);HEROES.forEach((h,i)=>g.drawImage(h.run[Math.floor(t*8+i)%2],Math.round(x-46-i*22),y+2));
    if(this.credit)text(g,'CREDIT 1',W/2,90,'#80ff90',2);else if(t%1<.65)text(g,'INSERT ONE DRACHMA',W/2,92,'#ffe060')}
  ending(g){const t=this.t,k=this.mt-.55,win=this.mode==='won';for(let i=0;i<HT/8;i++){g.fillStyle=win?`hsl(${32+i} 70% ${16+i}%)`:`hsl(${235+i*2} 40% ${10+i*.9}%)`;g.fillRect(0,i*8,W,8)}g.save();g.translate(-16,-22);
    g.fillStyle=win?'#8a5424':'#2c2450';g.fillRect(0,176,W+32,48);g.fillStyle=win?'#c88838':'#4a3e80';g.fillRect(0,176,W+32,2);
    if(win){const burp=k>1.1&&k<2.1,m=MINO['ndown'+(burp||Math.floor(k*3)%3===0&&k<1?'O':'')+'0'],w=burp?Math.round(Math.sin(t*50)*2):0;
      g.fillStyle='#5c3418';g.fillRect(118,188,84,5);g.drawImage(m,110+w,82-(k>2.1?Math.abs(Math.sin(t*6))*5|0:0),100,110);
      if(burp&&Math.random()<.22){const s=pickOf(this.snacks);this.bits.push({x:160,y:142,vx:rnd(150,-150),vy:rnd(-60,-190),l:1.6,s:s.eek})}for(const b of this.bits)if(b.s)g.drawImage(b.s,b.x-10|0,b.y-6|0,21,21);
      for(let i=0;i<9;i++)g.drawImage(this.snacks[i%3][Math.sin(t*5+i*2)>.5?'eek':'calm'],[18,40,62,226,250,274,30,262,290][i],[166,171,165,167,172,165,181,184,179][i],21,21);
      g.restore();this.logo(g,burp?'BUUURP!':TUNE.safe?'ALL GONE!':'ALL EATEN',18,burp?5:4)}
    else{const flat=this.result==='lose';g.drawImage(MINO[flat?'ndown0':'nup0'],flat?118:130,flat?138:112,flat?84:60,flat?46:66);if(flat)for(let i=0;i<5;i++){const a=t*4+i*1.26;g.fillStyle='#ffe060';const x=160+Math.cos(a)*38|0,y=136+Math.sin(a)*7|0;g.fillRect(x-3,y,7,2);g.fillRect(x,y-3,2,7)}
      HEROES.forEach((h,i)=>g.drawImage(h.run[flat?0:Math.floor(t*6+i)%2],[28,72,212,256][i],134-(flat?Math.abs(Math.sin(t*5+i))*6:0),36,40));
      for(let i=0;i<12;i++){const up=Math.sin(t*6+i*2)>.4;g.drawImage(up?this.snacks[i%3].eek:this.snacks[i%3].calm,22+i*23,192-(up?4:0),24,24)}
      if(Math.sin(t*9)>.72){g.fillStyle='#ffffff30';g.fillRect(0,0,W+40,HT+40)}for(let i=0;i<3;i++)if(Math.sin(t*(5+i)+i*2)>.85){const x=40+i*110,y=190;g.fillStyle='#fff';g.fillRect(x-7,y,15,1);g.fillRect(x,y-7,1,15);g.fillRect(x-3,y-3,7,7)}
      g.restore();this.logo(g,flat?'STONE':"TIME'S UP",14,4,['#fff','#e0f0ff','#b0d0ff','#80a8ff','#6080f0','#5060d0','#4048a8']);if(flat)this.logo(g,'COLD',47,4,['#fff','#e0f0ff','#b0d0ff','#80a8ff','#6080f0','#5060d0','#4048a8']);else text(g,`${this.food.size} ${this.food.size===1?'SOUL':'this.snacks'} GOT AWAY`,W/2,52,'#fff',2)}}
}
