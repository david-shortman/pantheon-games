import '@fontsource/cinzel/700.css';import '@fontsource/cinzel/900.css';import '@fontsource/alegreya-sans/500.css';import '@fontsource/alegreya-sans/700.css';import './style.css';
import * as THREE from 'three';import {Chess} from 'chess.js';
import {Arena,marbleTexture} from './arena.js';import {PieceFactory,GODS} from './pieces.js';import {FX,ease} from './fx.js';import {Sound} from './audio.js';import {Engine} from './engine.js';import {Wheel,GAMES} from './wheel.js';import {Run} from './sisyphus.js';import {Arcade} from './arcade.js';import {Portal} from './portal.js';import {Pad,DIR} from './pad.js';import {HallLooks} from './hall-looks.js';import {Qte} from './qte.js';import {Cat} from './cat.js';import {Aphrodite} from './aphrodite.js';import {Roller} from './roller.js';import {Voice} from './voice.js';import {BlePad} from './ble-pad.js';import positions from './positions.json';
const $=s=>document.querySelector(s),store={get:(k,d)=>{try{return JSON.parse(localStorage['gods.'+k])??d}catch{return d}},set:(k,v)=>{localStorage['gods.'+k]=JSON.stringify(v)}};
await Promise.all(['700 40px Cinzel','900 40px Cinzel'].map(f=>document.fonts.load(f)));
const LIMITS=[60,120,180,180]; // seconds on the clock for mate in 1, 2, 3, 4
const A=new Arena($('#stage')),fx=new FX(A),snd=new Sound(),engine=new Engine(),factory=new PieceFactory(marbleTexture()),wheel=new Wheel(A,fx,snd);
const V=(x,y,z)=>new THREE.Vector3(x,y,z),sq=s=>V(s.charCodeAt(0)-100.5,0,4.5-+s[1]),name=(x,z)=>{const f=Math.round(x+3.5),r=Math.round(3.5-z);return f<0||f>7||r<0||r>7?null:'abcdefgh'[f]+(r+1)};
const CAM={play:[V(0,10.8,10.3),V(0,0,-.4)],top:[V(0,14.6,.01),V(0,0,0)],hot:[V(0,9.5,8.3),V(0,0,-.1)],low:[V(-5.2,2.3,7.6),V(.4,.9,-1)],hub:[V(0,3.8,13.2),V(0,4.05,0)],spin:[V(0,4.6,12.4),V(0,4.75,0)],gate:[V(0,2.5,12.6),V(0,7.1,-12)]};
let S={id:0,phase:'hub'},top=false,men=new Map();

/* ---------- camera ---------- */
let camTok=0;
function cam([p,l],ms=1800,e=ease.io){const tok=++camTok,p0=A.camPos.clone(),l0=A.camLook.clone();return fx.tween(ms,k=>{if(tok!==camTok)return;A.camPos.lerpVectors(p0,p,k);A.camLook.lerpVectors(l0,l,k)},e)}
function orbit(center,r,h,speed){const tok=++camTok,p0=A.camPos.clone(),l0=A.camLook.clone();let a=Math.atan2(p0.x-center.x,p0.z-center.z),t=0;
  A.tickers.add(dt=>{if(tok!==camTok)return false;t+=dt;a+=dt*speed;const k=ease.io(Math.min(1,t/2.2));A.camPos.lerpVectors(p0,V(center.x+Math.sin(a)*r,h,center.z+Math.cos(a)*r),k);A.camLook.lerpVectors(l0,V(center.x,center.y,center.z),k)})}
const home=()=>top?CAM.top:S.over?CAM.hot:CAM.play;

/* ---------- square markers ---------- */
const marks=new THREE.Group();A.scene.add(marks);
const mGeo={fill:new THREE.PlaneGeometry(.98,.98),dot:new THREE.CircleGeometry(.17,32),ring:new THREE.RingGeometry(.38,.47,40)};
function mark(s,kind,color,op,tag){const m=new THREE.Mesh(mGeo[kind],new THREE.MeshBasicMaterial({color,transparent:true,opacity:op,depthWrite:false}));m.rotation.x=-Math.PI/2;m.position.copy(sq(s)).setY(kind==='fill'?.006:.012);m.userData={tag,op};marks.add(m)}
function unmark(...tags){for(const m of[...marks.children])if(tags.includes(m.userData.tag)){m.removeFromParent();m.material.dispose()}}
A.tickers.add((dt,t)=>{for(const m of marks.children)if(['check','legal','hint'].includes(m.userData.tag))m.material.opacity=m.userData.op*(.72+.28*Math.sin(t*5))});

// hovered square: warm on your own pieces and legal targets, faint elsewhere
const hover=new THREE.Mesh(mGeo.fill,new THREE.MeshBasicMaterial({color:0xffc02e,transparent:true,opacity:0,depthWrite:false}));hover.rotation.x=-Math.PI/2;hover.position.y=.009;A.scene.add(hover);
const hoverEdge=new THREE.Mesh(new THREE.RingGeometry(.6,.695,4,1,Math.PI/4),new THREE.MeshBasicMaterial({color:0xffd56a,transparent:true,opacity:0,depthWrite:false}));hoverEdge.rotation.x=-Math.PI/2;hoverEdge.position.y=.014;A.scene.add(hoverEdge);
function showHover(s,hot){if(s){const p=sq(s);for(const m of[hover,hoverEdge]){m.position.x=p.x;m.position.z=p.z}}hover.material.opacity=s?(hot?.62:.26):0;hoverEdge.material.opacity=s?(hot?1:.6):0}

/* ---------- HUD ---------- */
function call(text,glow='#6f8cff'){const c=$('#call');c.textContent=text;c.style.setProperty('--glow',glow);c.classList.remove('go');void c.offsetWidth;c.classList.add('go')}
let wT;function whisper(text,ms=2800){const w=$('#whisper');w.textContent=text;w.classList.add('on');clearTimeout(wT);if(ms)wT=setTimeout(()=>w.classList.remove('on'),ms)}
function flash(c,o=.5){const f=$('#flash');f.style.setProperty('--c',c);f.animate([{opacity:o},{opacity:0}],{duration:800,easing:'ease-out'})}
function favor(sc){const p=!sc?50:sc.type==='mate'?(sc.v>0?98-Math.min(sc.v,10):3):100/(1+Math.exp(-.00368*sc.v));$('#favor i').style.height=p+'%'}
function hud(on){for(const s of['#hud','#favor'])$(s).classList.toggle('hide',!on)}
const fmt=x=>{const s=Math.ceil(x);return `${s/60|0}:${String(s%60).padStart(2,'0')}`};
const baby=()=>S.level==='baby';
function clock(){const c=$('#clock');if(baby()&&S.g){c.textContent='No rush';c.className='calm';return}const s=Math.ceil(S.left);c.textContent=fmt(Math.max(0,s));c.className=s<=20?'low':''}
const goal=n=>`Checkmate in ${n} ${n===1?'move':'moves'}`;

/* ---------- pieces ---------- */
function clear(){for(const p of men.values())p.removeFromParent();men.clear();unmark('sel','legal','last','check','hint')}
async function setup(fen,drop=true){clear();const list=new Chess(fen).board().flat().filter(Boolean),all=[];
  list.sort((a,b)=>(a.color===b.color?0:a.color==='b'?-1:1)||'pnbrqk'.indexOf(a.type)-'pnbrqk'.indexOf(b.type));
  list.forEach((p,i)=>{const m=factory.make(p.color,p.type),at=sq(p.square);if(p.type==='k'&&p.color==='b')m.add(m.userData.fire=A.crownFire(1.62));m.position.copy(at);A.scene.add(m);men.set(p.square,m);
    if(drop){m.position.y=14;all.push(fx.wait(i*55).then(()=>fx.tween(330,k=>{m.position.y=14*(1-k)},ease.in)).then(()=>{if(m.parent){fx.dust(at,8,.6);A.trauma=Math.max(A.trauma,.22);if(i%2===0||i===list.length-1)snd.play('slam',.22)}}))}});
  await Promise.all(all)}
function pose(s,y){const m=men.get(s);if(m)fx.tween(130,k=>{m.position.y+=(y-m.position.y)*k},ease.out)}
/** Animate one move with its full theatre. `m` is a chess.js verbose move already applied to the rules board. */
async function perform(m){
  const id=S.id,w=m.color==='w',p=men.get(m.from),a=p.position.clone(),b=sq(m.to);men.delete(m.from);
  const capSq=m.isEnPassant()?m.to[0]+m.from[1]:m.to,victim=m.captured?men.get(capSq):null;if(victim)men.delete(capSq);men.set(m.to,p);
  unmark('sel','legal','last','check','hint');mark(m.from,'fill',0x6fa0ff,.26,'last');mark(m.to,'fill',0x6fa0ff,.36,'last');
  snd.play('whoosh');const hi=m.piece==='n'||victim?2.1:1.0,dist=a.distanceTo(b);
  const fly=fx.tween(330+dist*35,k=>{p.position.lerpVectors(a,b,k);p.position.y=a.y*(1-k)+Math.sin(k*Math.PI)*hi;p.rotation.x=Math.sin(k*Math.PI)*(w?-.16:.16)},ease.io);
  if(m.isKingsideCastle()||m.isQueensideCastle()){const r=m.from[1],[f,t]=m.isKingsideCastle()?['h','f']:['a','d'],k=men.get(f+r),ka=sq(f+r),kb=sq(t+r);men.delete(f+r);men.set(t+r,k);fx.tween(480,e=>{k.position.lerpVectors(ka,kb,e);k.position.y=Math.sin(e*Math.PI)*.4})}
  await fly;if(id!==S.id)return;p.position.copy(b);p.rotation.x=0;
  if(victim){victim.removeFromParent();fx.shatter(b,victim.userData.c,victim.userData.t==='q'?130:80);snd.play('shatter');
    if(w){fx.lightning(b,{big:'qr'.includes(m.captured)?1.25:.85});snd.play('thunder',.75);snd.roar(1.6,.3)}else{fx.hellfire(b);fx.lightning(b,{hell:true,big:.8});snd.play('hell');flash('#1452a0',.4);snd.play('hoot',.6)}
    A.hype.value=Math.max(A.hype.value,.8)}
  else{fx.dust(b);fx.ring(b,w?0xffd98a:0xff6a3a,1.4,450);A.trauma=Math.max(A.trauma,.3)}
  snd.play('slam',victim?1:.7);
  if(m.promotion){const q=factory.make(m.color,m.promotion);q.position.copy(b);p.removeFromParent();A.scene.add(q);men.set(m.to,q);fx.lightning(b,{big:1.2,hell:!w});fx.burst(b,80,[1.6,1.1,.3],{up:5});snd.play('thunder',.8);call('Ascension','#f0c061')}
  await fx.wait(victim?430:170)}

/* ---------- flow ---------- */
const ODDS={baby:[1,0,0,0],easy:[1,0,0,0],medium:[.42,.42,.11,.05],hard:[0,0,.5,.5]}; // chance of mate in 1, 2, 3, 4
const SKILL={baby:0,easy:4,medium:20,hard:20}; // Stockfish skill, 20 is full strength
function pick(level='medium'){const seen=new Set(store.get('seen',[]));let x=Math.random(),tier=1;while(tier<4&&(x-=ODDS[level][tier-1])>=0)tier++;
  const pool=positions.filter(p=>p.tier===tier);let fresh=pool.filter(p=>!seen.has(p.name));if(!fresh.length){pool.forEach(p=>seen.delete(p.name));fresh=pool}
  const p=fresh[Math.random()*fresh.length|0];seen.add(p.name);store.set('seen',[...seen]);return p}
/* difficulty: Medium is lit and starts by itself; whichever one is lit when the time runs out is the one that starts */
const AUTO=10,LEVELS=['baby','easy','medium','hard'],cap=s=>s[0].toUpperCase()+s.slice(1);let lit='medium',autoAt=0;
for(const l of LEVELS){const b=document.createElement('button');b.dataset.level=l;b.append(Object.assign(document.createElement('b'),{textContent:cap(l)}),document.createElement('span'));b.onclick=()=>startLevel(l);b.onfocus=()=>light(l);b.onpointerenter=()=>b.focus({preventScroll:true});$('#levels').append(b)}
function light(l){lit=l;for(const b of $('#levels').children){b.classList.toggle('on',b.dataset.level===l);b.setAttribute('aria-pressed',b.dataset.level===l)}if(S.phase==='ready')S.preview?.(l)}
const looks=new HallLooks(A,fx,factory);
function offer(notes){light('medium');[...$('#levels').children].forEach((b,i)=>b.lastChild.textContent=notes[i]);$('#auto').textContent=''}
function startLevel(l){if(S.phase!=='ready'||!autoAt)return;autoAt=0;snd.play('select');const go=S.start;panel(null);go(l)}
A.tickers.add(()=>{if(!autoAt||S.phase!=='ready')return;const s=Math.ceil((autoAt-A.now())/1000);if(s<=0)return startLevel(lit);const t=`${cap(lit)} starts in ${s}`,e=$('#auto');if(e.textContent!==t){if(s<=3&&!e.textContent.endsWith(' '+s))snd.play('tick');e.textContent=t}});
const panel=id=>{for(const p of['hub','ready','end'])$('#'+p).classList.toggle('hide',p!==id);if(id)setTimeout(()=>{const p=$('#'+id);if(!p.classList.contains('hide'))(p.querySelector('.on')??p.querySelector('button')).focus({preventScroll:true})},80);if(id==='ready')autoAt=A.now()+AUTO*1000;else autoAt=0}; // a panel cannot take focus until its fade has begun
/* 1. hub: one button */
function hub(){if(S.phase!=='hub')venus.stop();qte.cancel();cat.hide();$('#splats').replaceChildren();looks.set('medium');const was=S.phase,far=run.phase!=='off';portal.close();run.stop();const up=arcade.stop();if(far){A.camPos.set(0,1.1,3.4);A.camLook.set(0,3.4,-9);fx.ring(V(0,.06,0),0x7fc0ff,4.5,900);snd.play('whoosh')} // climb back out of the dais
  document.body.classList.remove('over');S={id:S.id+1,phase:'hub'};engine.stop();$('#promo').close();hud(false);showHover(null);clear();$('#whisper').classList.remove('on');snd.level=0;snd.crowd(.2);A.hypeTarget=.2;was==='hub'?wheel.show(true):wheel.rise(up?420:120);panel('hub');cam(CAM.hub,1600)}
/* 2. the wheel picks a game and the camera dives into it */
async function challenge(pick){if(S.phase!=='hub')return;snd.start();const id=S.id+1;S={id,phase:'spin'};panel(null);snd.level=3;snd.crowd(.6);A.hypeTarget=.6;snd.play('whoosh');cam(CAM.spin,1500);
  const game=pick??await wheel.spin();if(id!==S.id)return;
  snd.level=0;A.hypeTarget=1;snd.crowd(.9);const at=V(0,wheel.group.position.y+2.3,.3);fx.lightning(V(0,0,1.2),{big:1});snd.play('thunder',.8);snd.roar(2.5,.5);
  await fx.wait(pick?350:1100);if(id!==S.id)return;if(game.id==='run')return runPortal();wheel.sink();A.hypeTarget=.3;snd.crowd(.3); // one unbroken shot: the wheel drops away and the next thing is simply there
  games[game.id](true)}
/* 3. ready gate: the board stays empty so nobody gets to think early */
function chessGate(){S={id:S.id+1,phase:'ready',start:l=>begin(pick(l),l),preview:l=>looks.set(l)};offer(['Just tap the sparkly one','Mate in 1','Mostly mate in 1 or 2','Mate in 3 or 4']);$('#ready h1').textContent='Athena’s Gambit';$('#ready .lede').textContent='Checkmate Athena before your clock runs out. You are the white pieces.';snd.play('horn');cam(CAM.gate,2600).then(()=>{});setTimeout(()=>S.phase==='ready'&&panel('ready'),2100)}
/* Sisyphus lives on the far side of a hole in the dais */
async function runPortal(){const id=S.id;run.setMood('medium');A.hypeTarget=.6;run.gate(true);await portal.enter({scene:run.scene,eye:run.eye,look:run.look,wheel,cam,swap:()=>run.show()});if(id!==S.id)return;A.trauma=.45;snd.play('slam',.5);runReady()}
function runGate(){run.gate();runReady()}
function runReady(){S={id:S.id+1,phase:'ready',start:startRun,preview:l=>run.setMood(l)};offer(['No bumps, no boo-boos','A gentle jog','A proper run','Pure panic']);$('#ready h1').textContent='Meet Sisyphus';$('#ready .lede').textContent='You came to watch him push. Survive the next 30 seconds. Left and right to dodge, up to jump, down to duck.';A.hypeTarget=.3;snd.play('horn');setTimeout(()=>S.start===startRun&&S.phase==='ready'&&panel('ready'),700)}
function startRun(l='medium'){snd.start();S={id:S.id+1,phase:'run',level:l};run.setLevel(l);panel(null);$('#pname').textContent='Tourist';$('#goal').textContent='Stay ahead of the boulder';$('#foeline').textContent='Cheating';S.left=30;clock();if(l==='baby')snd.play('musicbox');run.begin()}
const alive=()=>S.phase==='run';
const run=new Run(A,fx,snd,{splat,call,whisper,flash,hud:on=>$('#hud').classList.toggle('hide',!on),start(){$('#hud').classList.remove('hide')},danger:d=>{$('#heat').style.opacity=d>.02?Math.min(1,d*1.1):''},
  clock(s){S.left=s;const c=$('#clock');c.textContent=fmt(s);c.className=s<=5?'low':''},end(a,b){if(!alive())return;S.phase='over';$('#end h1').textContent=a;$('#end .lede').textContent=`${b} ${cap(S.level)} level.`;panel('end')}});
const arcade=new Arcade(A,fx,snd,marbleTexture(),{cam,end(a,b){if(S.phase!=='mino')return;S.phase='over';$('#end h1').textContent=a;$('#end .lede').textContent=`${b} ${cap(S.level)} level.`;panel('end');cam(arcade.view.end,2200)}});
function minoGate(drop){S={id:S.id+1,phase:'ready',start:startMino,preview:l=>{arcade.game.setTheme(l);looks.set(l)}};offer(['Peekaboo only','Slow slingers','Hungry work','Fast slingers']);$('#ready h1').textContent='Minotaur';$('#ready .lede').textContent='Eat every lost soul in 45 seconds. Dodge the slingers, or drink a potion and trample them.';cam(arcade.view.gate,1900);fx.wait(drop?520:0).then(()=>{if(S.start!==startMino||S.phase!=='ready')return;arcade.gate(drop);fx.wait(drop?1750:1500).then(()=>S.phase==='ready'&&S.start===startMino&&panel('ready'))})}
function startMino(l='medium'){looks.set(l);snd.start();S={id:S.id+1,phase:'mino',level:l};arcade.game.setLevel(l);panel(null);snd.level=0;snd.crowd(.15);A.hypeTarget=.3;arcade.begin()}
addEventListener('resize',()=>S.phase==='mino'&&arcade.phase==='play'&&cam(arcade.view.play,300));
const portal=new Portal(A,fx,snd);setTimeout(()=>portal.warm(run.scene),1500);for(const[i,m]of['baby','easy','hard','medium'].entries())setTimeout(()=>{if(S.phase==='hub'&&run.phase==='off')run.setMood(m)},3000+i*700); // build the other two looks while nobody is waiting
const games={chess:chessGate,run:runGate,mino:minoGate};
/* 4. play */
async function begin(pos,level='medium'){looks.set(level);
  snd.start();engine.stop();engine.skill(SKILL[level]);const id=S.id+1;S={id,pos,level,phase:'intro',g:new Chess(pos.fen),left:level==='baby'?300:level==='easy'?180:LIMITS[pos.tier-1],mate:pos.tier,sel:null,moves:0};
  document.body.classList.remove('over');wheel.show(false);panel(null);hud(false);$('#pname').textContent=pos.name;$('#goal').textContent=goal(pos.tier);$('#foeline').textContent='Waiting for your move';favor({type:'mate',v:pos.tier});clock();
  A.hypeTarget=.35;snd.level=0;snd.crowd(.35);snd.play('intro');cam(CAM.low,1300);
  await setup(pos.fen);if(id!==S.id)return;
  await cam(home(),1200);if(id!==S.id)return;
  hud(true);call('Mate in '+pos.tier);snd.play('thunder',.6);A.flash.value=.5;snd.roar(2,.35);if(S.g.inCheck())mark(kingSq('w'),'fill',0xff2a10,.6,'check');
  S.phase='you';snd.level=1;cur=kingSq('w');if(baby()){snd.play('musicbox');babyHint();whisper('Tap the sparkly piece, then the sparkly square.',5000)}}
/** Baby mode shows the answer. */
function babyHint(){const h=S.pos.hint;unmark('hint');for(const s of[h.slice(0,2),h.slice(2,4)]){mark(s,'fill',0xffc020,.85,'hint');mark(s,'ring',0xff3c98,1,'hint')}cur=h.slice(0,2)}
const kingSq=c=>S.g.board().flat().find(p=>p?.type==='k'&&p.color===c).square;
async function after(m){ // shared: check / game end. Returns true when the game is over.
  const g=S.g;if(g.isCheckmate()){await finish(m.color==='w'?'win':'mate');return true}
  if(g.isDraw()||g.isGameOver()){await finish(g.isStalemate()?'stalemate':'draw');return true}
  if(g.inCheck()){const k=kingSq(g.turn());mark(k,'fill',0xff2a10,.65,'check');snd.play('check');flash(g.turn()==='w'?'#b01c0c':'#3a55c0',.4);call('Check',g.turn()==='w'?'#ff4a1a':'#6f8cff');A.trauma=Math.max(A.trauma,.45);fx.ring(sq(k),0xff3a1a,2,800)}
  return false}
async function play(mv){
  if(baby()){const t=new Chess(S.g.fen());t.move(mv);if(!t.isCheckmate()){select(null);babyHint();snd.play('boing',.7);whisper('Not that one, sweet pea. Try the sparkly one!',2600);return}} // only the winning move counts
  const id=S.id,m=S.g.move(mv);S.phase='busy';S.sel=null;S.moves++;await perform(m);if(id!==S.id||await after(m)||id!==S.id)return;
  S.phase='foe';$('#foeline').textContent='Athena is thinking…';A.hypeTarget=.2;snd.crowd(.2);
  const [r]=await Promise.all([engine.search(S.g.fen()),fx.wait(900)]);if(id!==S.id)return;
  const was=S.mate,sc=r.score;S.mate=sc?.type==='mate'&&sc.v>0?sc.v:0;if(sc)favor(sc);
  const em=S.g.move({from:r.move.slice(0,2),to:r.move.slice(2,4),promotion:r.move[4]});S.phase='busy';await perform(em);if(id!==S.id||await after(em)||id!==S.id)return;
  if(S.mate){$('#goal').textContent=goal(S.mate);whisper(S.mate<was?`The crowd can feel it. ${goal(S.mate)}.`:`You still have him. ${goal(S.mate)}.`);A.hypeTarget=.55;snd.play('eerieCheer',.75)}
  else{$('#goal').textContent='Find a new checkmate';if(was){snd.play('slip');snd.play('boo',.9);snd.play('hissing',.8);whisper('Athena saw that coming. The mate is gone.',3800);A.hypeTarget=.12}else A.hypeTarget=.3}
  if(S.over){$('#goal').textContent=S.mate?`Overtime: mate in ${S.mate}`:'Overtime: any checkmate wins';A.hypeTarget=.75}else if(S.moves>=S.pos.tier)overtime();
  snd.crowd(A.hypeTarget);$('#foeline').textContent='Waiting for your move';S.phase='you'}
/* the fallen king: lightning strikes, a held breath, then he blows away as black dust */
async function fall(k,at,hell){const id=S.id,p=men.get(k);A.hypeTarget=0;snd.crowd(0);
  fx.lightning(at,{big:1.6,hell});snd.play('thunder',1);if(hell)snd.play('hell');await fx.wait(900);if(id!==S.id||!p)return;
  snd.play('dust');const c=A.camPos.clone(),l=A.camLook.clone();cam([c.lerp(l,.2),l.add(V(.35,.15,0))],3600);
  if(p.userData.fire)p.userData.fire.visible=false;await fx.disintegrate(p);men.delete(k);if(id===S.id)await fx.wait(650)}
async function finish(kind){
  const id=S.id;S.phase='over';document.body.classList.remove('over');showHover(null);S.sel=null;snd.level=0;hud(false);$('#whisper').classList.remove('on');$('#tip').classList.remove('on');unmark('sel','legal','hint');
  const win=kind==='win',k=kingSq(win?'b':'w'),at=sq(k);
  if(win){A.hypeTarget=1;snd.crowd(1);cam([V(at.x*.6+2.6,3.1,at.z+5.6),V(at.x,.8,at.z)],900);await fx.wait(850);if(id!==S.id)return;
    await fall(k,at,false);if(id!==S.id)return;call('Checkmate','#f0c061');snd.play('victory');fx.laurels();
    setTimeout(()=>id===S.id&&fx.laurels(220),2200)}
  else{A.hypeTarget=.05;snd.crowd(.05);flash('#8a0f06',.75);snd.play('defeat');if(kind==='mate'||kind==='time'||kind==='yield'){cam([V(at.x*.6-2.4,2.8,at.z+4.6),V(at.x,.8,at.z)],1100);await fx.wait(900);if(id!==S.id)return;
      await fall(k,at,true);if(id!==S.id)return;call(kind==='time'?'Time is up':kind==='yield'?'You yield':'Checkmate','#3a9cff')}
    else call(kind==='stalemate'?'Stalemate':'Draw','#8a8aa8')}
  await fx.wait(2400);if(id!==S.id)return;orbit(V(0,3.4,0),11,3.6,.11);
  const n=S.moves,T={win:baby()?['What a clever baby!','You did a checkmate all by yourself.']:['Athena concedes',`Checkmate in ${n} ${n===1?'move':'moves'}, with ${fmt(S.left)} left on the clock.`],mate:['Outwitted','Athena found checkmate first.'],time:['Class dismissed','Your time ran out.'],yield:['You yield','The crowd has seen enough.'],stalemate:['Stalemate','Athena has no legal move but is not in check, so nobody wins.'],draw:['A bloodless draw','Neither side can win from here. The crowd wanted a checkmate.']}[kind];
  $('#end h1').textContent=T[0];$('#end .lede').textContent=`${T[1]} ${cap(S.level)} level.`;panel('end')}
/* ---------- input ---------- */
const ray=new THREE.Raycaster(),mouse=new THREE.Vector2();let down=null,hov=null;
function squareAt(e){mouse.set(e.clientX/innerWidth*2-1,1-e.clientY/innerHeight*2);ray.setFromCamera(mouse,A.camera);
  const legal=S.sel?S.legal:null,h=ray.intersectObjects([...men.values()].map(p=>p.userData.hit))[0],pt=ray.intersectObject(A.top)[0];
  let a=null;if(h)for(const[s,p]of men)if(p.userData.hit===h.object)a=s;const b=pt?name(pt.point.x,pt.point.z):null;
  if(legal){if(a&&legal.has(a))return a;if(b&&legal.has(b))return b}return a&&(S.g?.get(a)?.color==='w'||!b)?a:b??a}
function select(s){if(S.sel)pose(S.sel,0);unmark('sel','legal');S.sel=s;if(!s)return;S.legal=new Set();pose(s,.28);mark(s,'fill',0xffc94a,.55,'sel');snd.play('select');
  for(const m of S.g.moves({square:s,verbose:true})){if(S.legal.has(m.to))continue;S.legal.add(m.to);m.captured?mark(m.to,'ring',0xff4020,1,'legal'):mark(m.to,'dot',0xffe9a8,.9,'legal')}
  if(!S.legal.size)whisper(S.g.inCheck()?'Your king is in check. That piece cannot save him.':'That piece has no legal move.',1800)}
async function tryMove(to){const from=S.sel,ms=S.g.moves({square:from,verbose:true}).filter(m=>m.to===to);let promotion;
  if(ms[0].promotion){const id=S.id,d=$('#promo'),row=d.querySelector('.row');S.phase='promo';promotion=await new Promise(r=>{row.replaceChildren(...['q','n','r','b'].map(t=>{const b=document.createElement('button');b.textContent=GODS.w[t].join(', ');b.onclick=()=>{d.close();r(t)};return b}));d.oncancel=()=>r(null);d.showModal()});
    if(id!==S.id||S.phase!=='promo')return;S.phase='you';if(!promotion)return select(null)}
  play({from,to,promotion})}
const stage=$('#stage');
stage.addEventListener('pointerdown',e=>{if(S.phase!=='you')return;const s=squareAt(e);down=s;if(!s)return select(null);
  if(S.sel&&S.legal.has(s)){down=null;return tryMove(s)}
  if(S.g.get(s)?.color==='w')select(s===S.sel?null:s);else{if(S.sel)snd.play('deny');select(null)}});
stage.addEventListener('pointerup',e=>{if(S.phase!=='you'||!S.sel||!down)return;const s=squareAt(e);if(s&&s!==down&&S.legal.has(s))tryMove(s);down=null});
stage.addEventListener('pointermove',e=>{const tip=$('#tip');if(!['you','foe'].includes(S.phase)){tip.classList.remove('on');showHover(null);return}const s=squareAt(e),p=s&&men.get(s);showHover(s,S.phase==='you'&&(p?.userData.c==='w'||!!S.sel&&S.legal.has(s)));
  stage.style.cursor=S.phase==='you'&&(p?.userData.c==='w'||S.sel&&S.legal.has(s))?'pointer':'default';
  if(s!==hov){hov=s;if(p&&p.userData.c==='w'&&S.phase==='you')snd.play('hover')}
  if(p){const[a,b]=GODS[p.userData.c][p.userData.t];tip.innerHTML=`<b>${a}</b> ${b}`;}tip.classList.toggle('on',!!p)});
// host-only shortcuts, deliberately not shown on screen
stage.addEventListener('pointerleave',()=>{showHover(null);$('#tip').classList.remove('on')});
const keys={v(){top=!top;if(['you','foe','busy'].includes(S.phase))cam(home(),900)},m(){snd.setMuted(!snd.muted)},E(){surprise()},r(){rollIt()},A(){visit()},f(){if(document.fullscreenElement){byKey=true;document.exitFullscreen()}else document.documentElement.requestFullscreen().then(()=>navigator.keyboard?.lock?.(['Escape'])).catch(()=>{})},Q:hub};
let byKey=false;const quit=$('#quit');
/* Esc freezes everything and asks. Esc again, or Keep playing, carries on from the same instant. */
function askLeave(){if(roller.active||quit.open||$('#promo').open||S.phase==='hub')return;if(S.phase==='over'&&!$('#end').classList.contains('hide'))return hub();A.pause(true);snd.c?.suspend();quit.showModal()}
function carryOn(){if(A.frozen==null)return;A.pause(false);snd.c?.resume()}
quit.addEventListener('close',carryOn);$('#stayBtn').onclick=()=>quit.close();$('#leaveBtn').onclick=()=>{quit.close();carryOn();hub()};
// browsers that keep Esc for leaving full screen still get the question
document.addEventListener('fullscreenchange',()=>{if(document.fullscreenElement)return;if(!byKey)askLeave();byKey=false});
addEventListener('keydown',e=>{if(e.metaKey||e.ctrlKey||e.altKey||e.repeat||quit.open)return;if(e.key==='Escape'&&!$('#promo').open){e.preventDefault();return askLeave()}const d=DIR[{ArrowUp:'up',ArrowDown:'down',ArrowLeft:'left',ArrowRight:'right'}[e.key]],m=d&&e.isTrusted&&pad.on.menu();if(m){e.preventDefault();return pad.move(m,d)}keys[e.key]?.()});
$('#spinBtn').onclick=()=>{if(!roller.active)challenge()};for(const g of GAMES){const b=document.createElement('button');b.textContent=g.title??g.name;b.onclick=()=>{if(!roller.active)challenge(g)};$('#picks').append(b)}$('#hubBtn').onclick=hub;
/* the restless dead: cheers while your mate is alive, mostly boos and hisses once you have lost it */
let heckle=A.now()+9000;A.tickers.add(()=>{const n=A.now();if(n<heckle)return;heckle=n+6000+Math.random()*8000;if(!['you','foe'].includes(S.phase))return;
  const r=Math.random(),v=.35+Math.random()*.3;if(r<(S.mate?.6:.15)){snd.play('eerieCheer',v);A.hype.value=Math.max(A.hype.value,.6)}else snd.play(Math.random()<.5?'boo':'hissing',v)});
/* the burning king carries his own light; the owls watch whatever you point at */
A.tickers.add((dt,t)=>{let k=null;for(const p of men.values())if(p.userData.fire?.visible)k=p;const L=fx.kingLight;if(k){L.position.copy(k.position);L.position.y+=2.1}L.intensity=k?11+2*Math.sin(t*11)+1.5*Math.sin(t*27):0;
  A.hall.awake=S.phase==='foe'||!!S.over||S.phase==='ready';if(hov)A.academy.look.copy(sq(hov));else if(S.phase==='hub'||S.phase==='spin'||S.phase==='ready')A.academy.look.copy(A.camPos)});
/* overtime: out of moves but still alive, so everything tightens */
function overtime(){S.over=true;$('#goal').textContent=S.mate?`Overtime: mate in ${S.mate}`:'Overtime: any checkmate wins';document.body.classList.add('over');call('Overtime','#ff5a1a');whisper(`That was your ${S.pos.tier===1?'one move':S.pos.tier+' moves'}. The clock now runs 30% faster.`,4500);
  flash('#c23a10',.6);A.trauma=.8;A.hypeTarget=.75;snd.level=3;snd.play('horn',[110,116.5,164.8],1.8,.4);snd.play('thunder',.7);cam(home(),1600)}
/* the sand only falls on the player's turn */
// Baby: the winning piece bounces and both squares twinkle until somebody notices
let twink=0;A.tickers.add((dt,t)=>{if(!baby()||S.phase!=='you'||!S.pos)return;const h=S.pos.hint,f=h.slice(0,2),p=men.get(f);if(p&&S.sel!==f)p.position.y=Math.abs(Math.sin(t*4.5))*.22;if((twink-=dt)<0){twink=.13;for(const q of[f,h.slice(2,4)]){const c=sq(q);fx.burst(V(c.x+between(-.5,.5),.1+between(0,q===f?1.2:.3),c.z+between(-.5,.5)),2,Math.random()<.5?[2.2,1.6,.4]:[2.2,.7,1.4],{speed:.5,up:1.1,s:.5})}}});
let lastS=0;A.tickers.add(()=>{const now=A.now(),dt=(now-(A._ct||now))/1000;A._ct=now;if(!['you','promo'].includes(S.phase)||baby())return;S.left-=Math.min(dt,1)*(S.over?1.3:1);const s=Math.ceil(S.left);if(s!==lastS){lastS=s;clock();snd.level=S.over||s<=20?3:s<=60?2:1;if(S.over&&s>20)snd.play('heartbeat');if(s<=20)snd.play('tick')}
  if(S.left<=0){S.left=0;$('#promo').close();select(null);finish('time')}});
/* ---------- surprises: two games in three, or whenever the host holds L and R (Shift+E) ---------- */
const CHANCE=2/3,VENUS=1/2,venus=new Aphrodite(A,fx,snd),qte=new Qte(A,snd,()=>pad?.active?pad.names:null),cat=new Cat(A,fx,snd),between=(a,b)=>a+Math.random()*(b-a);
function splat(kind){const pee=kind==='pee',c=pee?['#ffe23a','#f4c81c']:['#f6f4e6','#c9c99a'],W=1600,H=900;let h='';const blob=(x,y,r,f)=>{const n=14,P=Array.from({length:n},(_,i)=>{const a=i/n*6.283,q=r*between(.78,1.18);return[x+Math.cos(a)*q,y+Math.sin(a)*q]}),mid=(a,b)=>`${(a[0]+b[0])/2} ${(a[1]+b[1])/2}`;let d='M'+mid(P[n-1],P[0]);P.forEach((q,i)=>d+=`Q${q[0]} ${q[1]} ${mid(q,P[(i+1)%n])}`);return `<path d="${d}Z" fill="${f}" stroke="${f}" stroke-width="${r*.35}" stroke-linejoin="round"/>`};
  const x=between(560,1040),y=between(300,430);if(!pee)h+=blob(x,y,150,c[0])+blob(x-15,y-15,70,c[1])+blob(x+22,y+28,28,'#7a7a48');for(let i=0;i<(pee?26:13);i++){const a=between(0,6.3),d=pee?between(40,620):between(170,380),bx=x+Math.cos(a)*d,by=y+Math.sin(a)*d*.7,r=pee?between(12,46):between(14,60);h+=blob(bx,by,r,c[i%4?0:1]);h+=`<rect x="${bx-r*.28}" y="${by}" width="${r*.56}" height="${between(60,pee?320:230)}" rx="${r*.28}" fill="${c[0]}" opacity=".92"/>`}
  const s=document.createElementNS('http://www.w3.org/2000/svg','svg');s.setAttribute('viewBox',`0 0 ${W} ${H}`);s.setAttribute('preserveAspectRatio','xMidYMid slice');s.innerHTML=h;s.style.opacity=pee?.8:1;s.onanimationend=()=>s.remove();$('#splats').append(s)}
async function catEvent(){if(S.phase!=='you'||qte.active)return false;const id=S.id,ok=()=>id===S.id,hard=S.level==='hard';select(null);showHover(null);S.phase='cat';snd.level=0;const ks=kingSq('w'),king=men.get(ks),at=sq(ks),side=at.x>0?-1:1;snd.play('sting');$('#foeline').textContent='Is that a cat?';
  cam([V(at.x*.5+side*.9,4.3,Math.min(at.z+6.4,9.6)),V(at.x+side*.75,.55,at.z-.1)],1100);await cat.arrive(at,side,ok);if(!ok())return;const r0=king.rotation.clone();fx.tween(500,k=>{if(ok()&&S.phase==='cat')king.rotation.z=side*.16*k});
  const say={left:'Shoo it left!',right:'Shove it right!',a:'Clap!',b:'Hiss at it!',down:'Catch the king!'},seq=hard?['left','right','a','b','down']:['left','a','right'];
  const won=await qte.run('Save the board!',seq.map(k=>({k,say:say[k]})),{step:hard?950:1150,onStep:k=>{cat.react(k);if(k==='a')snd.play('thwack');if(k==='b')snd.play('hissing',.6);if(k==='down'){snd.play('clack');fx.tween(160,e=>king.rotation.z=side*.16*(1-e))}}});if(!ok()||won===null)return;
  if(won){fx.tween(200,e=>{king.rotation.z=side*.16*(1-e)}).then(()=>king.rotation.copy(r0));whisper('Good. Back to the chess.',2000);snd.play('eerieCheer',.8);await cat.flee(ok)}
  else{snd.play('crash');A.trauma=.8;cat.stroll(ok);const all=[...men].map(([s,p])=>({p,b:sq(s),r:(p===king?r0:p.rotation).clone(),v:V(between(-2.6,2.6)-side*1.4,between(2.5,5.5),between(-2.4,2.4)),w:V(between(-7,7),between(-5,5),between(-7,7)),d:between(0,.18)}));
    await fx.tween(1050,(e,k)=>{if(ok())for(const o of all){const t=Math.max(0,k*1.05-o.d);o.p.position.set(o.b.x+o.v.x*t,Math.max(.12,o.v.y*t-7.5*t*t),o.b.z+o.v.z*t);const s=Math.min(t,.72);o.p.rotation.set(o.r.x+o.w.x*s,o.r.y+o.w.y*s,o.r.z+o.w.z*s)}},t=>t);if(!ok())return;if(baby())call('Silly kitty!','#ff9cc8');else{S.left=Math.max(5,S.left-15);clock();call('Minus 15 seconds','#ff6a3a')}await fx.wait(650);if(!ok())return;
    const from=all.map(o=>[o.p.position.clone(),o.p.quaternion.clone()]),q=new THREE.Quaternion();await fx.tween(800,(e,k)=>{if(ok())all.forEach((o,i)=>{o.p.position.lerpVectors(from[i][0],o.b,e);o.p.position.y+=Math.sin(k*Math.PI)*.9;o.p.quaternion.slerpQuaternions(from[i][1],q.setFromEuler(o.r),e)})});if(!ok())return;for(const o of all){o.p.position.copy(o.b);o.p.rotation.copy(o.r)}snd.play('slam',.6)}
  if(!ok())return;$('#foeline').textContent='Waiting for your move';await cam(home(),800);if(ok()&&S.phase==='cat'){S.phase='you';snd.level=1}}
function surprise(quiet){if(A.frozen!=null||qte.active||venus.on)return;const hard=S.level==='hard';if(S.phase==='mino')arcade.fault(qte,hard);else if(S.phase==='run'){if(run.startRaid(hard)===false&&run.phase==='run'&&!run.raid&&quiet!==true)whisper('Too close to the finish for owls',1500)}else if(S.g)catEvent()}
A.gaze=venus;
function visit(quiet){if(A.frozen!=null||venus.on||qte.active)return;if(S.phase==='run'&&run.phase==='run'){if(run.raid)return;if(30-run.t<13.5)return quiet===true||whisper('Too close to the finish for romance',1500);venus.go('mountain',run.scene,k=>run.lift=k,false,c=>run.strip(c))}else if(S.phase==='mino'&&arcade.phase==='play')venus.go('arcade',A.hallScene,null,arcade.game.pos(arcade.game.m)[0]<8);else if(['you','foe','busy'].includes(S.phase))venus.go('board',A.hallScene)}
const dueIn=c=>Math.random()<c?between(3,14):0,playing=()=>S.phase==='you'||S.phase==='mino'&&arcade.game.mode==='play'&&!arcade.game.frozen||S.phase==='run'&&run.phase==='run';
A.tickers.add(()=>{if(venus.on&&venus.stripCam&&run.phase!=='run'){venus.stop();run.lift=0}}); // dying or finishing ends the daydream
A.tickers.add(dt=>{if(!playing()||venus.on||run.raid)return;S.due??=dueIn(CHANCE);S.visit??=dueIn(VENUS);if(S.due>0&&(S.due-=dt)<=0){S.due=0;surprise(true)}if(S.visit>0&&(S.visit-=dt)<=0){S.visit=0;visit(true)}});

/* ---------- "roll it!": a d24 for the real game on the table ---------- */
const roller=new Roller(A,snd,{hide:()=>[...men.values(),wheel.group,arcade.group,portal.group,marks,hover,hoverEdge,cat.root,venus.root],needsCount:()=>S.phase==='run'||S.phase==='mino'||S.phase==='you'});
let wish=0;function rollIt(){wish=performance.now()+12000;tryRoll()}
// if this is an awkward moment (a menu pop-up, or halfway through the portal), it happens as soon as it can
function tryRoll(){if(!wish)return;if(performance.now()>wish){wish=0;return}if(roller.active){wish=0;return}if(A.frozen==null&&!portal.live&&!$('#promo').open){wish=0;roller.start()}else setTimeout(tryRoll,250)}
/** A spoken move: find the one legal move it can mean, lift the piece so everyone sees it, then play it. Returns true once dealt with. */
const PNAME={k:'king',q:'queen',r:'rook',b:'bishop',n:'knight',p:'pawn'};
function sayMove(c,done){if(S.phase!=='you')return true;const all=S.g.moves({verbose:true}),fit=c.castle?all.filter(m=>c.castle==='k'?m.isKingsideCastle():m.isQueensideCastle()):all.filter(m=>m.to===c.to&&(!c.from||m.from===c.from)&&(!c.piece||m.piece===c.piece)),from=[...new Set(fit.map(m=>m.from))];
  if(!done)return false; // wait for the end of the sentence
  if(from.length!==1){const what=c.piece==='?'?`something to ${c.to}`:c.castle?'castling':`${c.from??(c.piece?PNAME[c.piece]:'something')} to ${c.to}`;snd.play('deny');whisper(from.length?`Which one? Say where it starts, like “${from[0]} to ${c.to}”.`:`I heard “${what}”. ${c.piece==='?'?'Which piece?':'That is not a legal move.'}`,2600);return true}
  const m=fit.find(x=>x.promotion===(c.promo??'q'))??fit[0],id=S.id;if(S.sel!==m.from)select(m.from);fx.wait(420).then(()=>{if(id===S.id&&S.phase==='you'&&S.sel===m.from&&A.frozen==null)play({from:m.from,to:m.to,promotion:m.promotion})});return true}
const ARROWS=['up','left','down','right'],GAME={chess:0,run:1,mino:2};
/** The menus by voice: which game, which level, done, keep playing, what to become. */
function sayMenu(mode,c){
  if(mode==='roll')c==='roll'?rollIt():c==='spin'?$('#spinBtn').click():$('#picks').children[GAME[c]].click();
  else if(mode==='ready'){if(c==='back')return askLeave();const l=c==='go'?lit:c,id=S.id;$(`[data-level=${l}]`).focus({preventScroll:true});light(l);fx.wait(c==='go'?0:450).then(()=>{if(S.id===id)startLevel(l)})} // let everyone see which one was heard
  else if(mode==='end')$('#hubBtn').click();
  else if(mode==='quit')$(c==='leave'?'#leaveBtn':'#stayBtn').click();
  else $('#promo').querySelectorAll('.row button')['qnrb'.indexOf(c)]?.click()}
function onSay(mode,c,done){let ok=true;if(c==='pause')askLeave();else if(['roll','ready','end','quit','promo'].includes(mode))sayMenu(mode,c);else if(mode==='chess')ok=sayMove(c,done);else if(mode==='run')run.press(c);else if(qte.active)qte.input(ARROWS[c]??c);else{arcade.game.press(c);arcade.game.release(c);arcade.lean=c;arcade.leanT=.16}
  if(ok){mic.classList.remove('heard');void mic.offsetWidth;mic.classList.add('heard')}return ok}
// "Roll it" and "Spin" only count on the home screen; each game has its own few words
const mic=$('#mic'),SAY={roll:'Shout “Spin!”, “Roll it!” or a game',ready:'Shout a level: “Baby!” “Easy!” “Medium!” “Hard!”',end:'Say “Done”',quit:'Say “Keep playing” or “Leave”',promo:'Say “Queen”, “Knight”, “Rook” or “Bishop”',chess:'Say “Knight to F3” or “G1 to F3”',run:'Say “Left, Right, Jump, Slide”',dirs:'Say “Up, Down, Left, Right”'};
const voice=new Voice(onSay,s=>mic.className=s,()=>roller.active?null:quit.open?'quit':A.frozen!=null?null:$('#promo').open?'promo':qte.active?'qte':S.phase==='ready'&&autoAt?'ready':S.phase==='over'&&!$('#end').classList.contains('hide')?'end':S.phase==='hub'?'roll':S.phase==='you'?'chess':S.phase==='run'&&run.phase==='run'?'run':S.phase==='mino'&&arcade.phase==='play'?'dirs':null);voice.start();
function micLabel(){const p=S.phase,k=quit.open?'quit':$('#promo').open?'promo':p==='ready'&&autoAt?'ready':p==='over'&&!$('#end').classList.contains('hide')?'end':p==='hub'?'roll':['you','foe','busy','promo','cat'].includes(p)?'chess':p==='run'?'run':p==='mino'?'dirs':null,t=voice.state==='on'?(qte.active?'Shout what it says!':SAY[k])??'':k!=='roll'?'':{blocked:'Microphone is blocked',asking:'Allow the microphone to play by voice'}[voice.state]??'';if(mic.textContent!==t)mic.textContent=t}

/* ---------- controller ---------- */
let cur='e2';const own=s=>S.g?.get(s)?.color==='w',open=d=>d.open&&d;
const board={
  move(dx,dy){const f='abcdefgh'.indexOf(cur[0])+dx,r=+cur[1]-dy;if(f<0||f>7||r<1||r>8)return;cur='abcdefgh'[f]+r;snd.play('hover')},
  pick(){if(S.phase!=='you')return;if(S.sel&&S.legal.has(cur))return tryMove(cur);if(own(cur))select(cur===S.sel?null:cur);else{snd.play('deny');select(null)}},
  cancel(){if(S.phase==='you'&&S.sel){cur=S.sel;select(null)}},
  // shoulder buttons hop between the pieces that can move, or between a chosen piece's moves
  cycle(n){if(S.phase!=='you')return;const l=(S.sel?[...S.legal]:[...new Set(S.g.moves({verbose:true}).map(m=>m.from))]).sort((a,b)=>a[0].localeCompare(b[0])||a[1]-b[1]);if(!l.length)return;const i=l.indexOf(cur);cur=l[((i<0?(n>0?-1:0):i)+n+l.length)%l.length];snd.play('hover')}};
let pad;pad=new Pad({board:()=>['you','foe','busy','intro'].includes(S.phase)&&A.frozen==null?board:null,tick:()=>snd.play('hover'),leave:askLeave,
  menu:()=>open(quit)||open($('#promo'))||['hub','ready','end'].map(i=>$('#'+i)).find(p=>!p.classList.contains('hide'))||null,
  back(m){if(m===quit)quit.close();else if(m.id==='promo'){m.dispatchEvent(new Event('cancel'));m.close()}else if(m.id!=='hub')askLeave()},
  used(v){arcade.game.pad=v;run.names=v?pad?.names:null;if(v){snd.start();if(S.phase==='hub'&&!$('#hub').contains(document.activeElement))$('#spinBtn').focus();if(snd.c.state!=='running')setTimeout(()=>snd.c.state!=='running'&&!A.frozen&&(()=>{const w=$('#whisper');w.classList.add('high');whisper('Click the page once to turn the sound on',5000);setTimeout(()=>w.classList.remove('high'),5500)})(),600)}else{showHover(null);$('#tip').classList.remove('on')}}});
/* the controls that matter right now, in the words of whatever is in the player's hands */
const keyBar=$('#keys');let shown='';
function hints(){const n=pad.names,P=pad.active,m=pad.on.menu(),h=[],dlg=open(quit)||open($('#promo'));
  if(m){if(m.id==='hub')h.push([P?'X':'R','Roll it']);if(m.id!=='end')h.push([P?'✥':'← →','Move']);h.push([P?n.a:'Enter',m.id==='end'?'Done':'Select','a']);if(m.id==='quit')h.push([P?n.b:'Esc','Keep playing']);else if(m.id==='promo')h.push([P?n.b:'Esc','Cancel']);else if(m.id==='ready')h.push([P?n.b:'Esc','Leave'])}
  else if(S.phase==='run'){h.push(...(P?[['◀ ▶','Dodge'],[n.a,'Jump','a'],[n.b,'Slide']]:[['← →','Dodge'],['↑','Jump'],['↓','Slide']]),[P?n.plus:'Esc','Pause'])}
  else if(S.phase==='mino')h.push([P?'✥':'← ↑ ↓ →','Move'],[P?n.plus:'Esc','Pause']);
  else if(['you','foe','busy'].includes(S.phase)){if(P)h.push(['✥','Move'],[n.a,S.sel?'Place':'Pick up','a'],...(S.sel?[[n.b,'Put down']]:[]),[`${n.l} ${n.r}`,S.sel?'Next move':'Next piece'],[n.plus,'Pause']);else h.push(['Click','a piece, then a square'],['Esc','Pause'])}
  if(qte.active&&!m)h.length=0;const k=JSON.stringify(h)+(dlg?dlg.id:'');if(k===shown)return;shown=k;(dlg||$('#ui')).append(keyBar); // an open dialog covers the page, so the bar moves inside it
  keyBar.replaceChildren(...h.map(([a,b,c])=>{const s=document.createElement('span');const e=document.createElement('kbd');e.textContent=a;if(c)e.className=c;s.append(e,b);return s}))}
pad.on.hints=hints;pad.on.roll=rollIt;pad.on.rolling=()=>roller.active?roller:null;pad.on.qte=()=>qte.active&&A.frozen==null?qte:null;pad.on.surprise=surprise;pad.on.visit=visit;pad.on.vec=v=>{const live=arcade.phase==='play'&&A.frozen==null&&!qte.active;if(live)arcade.game.aim(v);return live};A.before=()=>{pad.tick();micLabel();btLabel()};
// wireless Switch 2 Pro: macOS cannot pair it, so Chrome connects to it from the page
const bt=new BlePad((s,t)=>{if(t)whisper(t,s==='connecting'?0:3200);else if(s!=='connecting')$('#whisper').classList.remove('on');if(s==='on'){snd.play('ting');$('#btPad').blur()}});pad.ble=bt;bt.resume();
$('#btPad').onclick=()=>{snd.start();bt.connect()};
function btLabel(){const b=$('#btPad'),show=bt.supported&&S.phase==='hub'&&bt.state!=='on'&&!roller.active;if(b.classList.contains('hide')===show)b.classList.toggle('hide',!show);const t=bt.state==='connecting'?'Connecting…':bt.state==='lost'?'Reconnecting…':'🎮 Connect controller';if(b.textContent!==t)b.textContent=t}
let padOn=false;A.tickers.add(()=>{const v=pad.active&&S.phase==='you';if(v){showHover(cur,own(cur)||!!S.sel&&S.legal.has(cur));hov=cur;const p=men.get(cur),tip=$('#tip');if(p){const[a,b]=GODS[p.userData.c][p.userData.t];tip.innerHTML=`<b>${a}</b> ${b}`}tip.classList.toggle('on',!!p)}else if(padOn){showHover(null);$('#tip').classList.remove('on')}padOn=v});
engine.ready.then(()=>{if(!engine.full)console.warn('Lite engine in use: run through npm start for full strength')});
A.camPos.set(0,7,21);hub();cam(CAM.hub,3000,ease.out);
if(import.meta.env.DEV)window.__g={get S(){return S},bt,play,begin,positions,engine,A,fx,men,hub,challenge,cam,CAM,wheel,snd,finish,pick,overtime,run,games,arcade,portal,pad,qte,cat,venus,roller,voice,rollIt,surprise,visit,startLevel,get cur(){return cur}};
