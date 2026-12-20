// Controller input. Directions and buttons become the same arrow keys and clicks the games already understand.
// Standard-mapped pads work as they are; the Switch 2 Pro arrives unmapped over USB, so its layout is spelled out here.
const STD={a:0,b:1,y:3,x:2,l:4,r:5,zl:6,zr:7,minus:8,plus:9,up:12,down:13,left:14,right:15},
  SW2={b:0,a:1,y:2,x:3,r:4,zr:5,plus:6,down:8,right:9,left:10,up:11,l:12,zl:13,minus:14};
const KEY={up:'ArrowUp',down:'ArrowDown',left:'ArrowLeft',right:'ArrowRight'},DIRS={up:[0,-1],down:[0,1],left:[-1,0],right:[1,0]};
/** One pad as named buttons plus a left stick, y down. Nintendo pads confirm with A on the right, others with the bottom button. */
export function read(p,last){const sw2=/2069/.test(p.id)&&p.mapping!=='standard',nin=/057e|nintendo|switch|joy-?con/i.test(p.id),b=i=>!!p.buttons[i]?.pressed,M=sw2?SW2:STD,o={};for(const k in M)o[k]=b(M[k]);
  if(!sw2&&nin)[o.a,o.b]=[o.b,o.a];
  let x=p.axes[0]||0,y=p.axes[1]||0;if(sw2)y=-y;const far=Math.hypot(x,y);const X=Math.abs(x),Y=Math.abs(y),side=last==='left'||last==='right'?X*1.35>Y:last?X>Y*1.35:X>Y; // stay on the current axis until the other clearly wins
  o.stick=far>(last?.3:.42)?(side?(x>0?'right':'left'):(y>0?'down':'up')):null;o.diag=far>.5?[Math.abs(x)>far*.38?Math.sign(x):0,Math.abs(y)>far*.38?Math.sign(y):0]:null;o.vec=far>.22?[x,y]:null;return o}
export {DIRS as DIR};
/** What the buttons are called on the pad in hand. */
const label=id=>/054c|dualsense|dualshock|playstation/i.test(id)?{a:'✕',b:'○',l:'L1',r:'R1',plus:'Options'}:/057e|nintendo|switch|joy-?con/i.test(id)?{a:'A',b:'B',l:'L',r:'R',plus:'+'}:{a:'A',b:'B',l:'LB',r:'RB',plus:'Menu'};
export class Pad{
  /** `on` supplies: menu() → element holding the visible buttons or null, back(), leave(), board() → chess handlers or null, used(). */
  constructor(on){this.on=on;this.was={};this.active=false;this.held={};this.names=label('');
    for(const e of['pointermove','pointerdown','keydown'])addEventListener(e,ev=>{if(!ev.isTrusted||e==='pointermove'&&Math.hypot(ev.movementX,ev.movementY)<3)return;this.mode(false)},true)}
  mode(v){if(v===this.active)return;this.active=v;document.body.classList.toggle('pad',v);this.on.used(v)}
  key(k,down=true){document.body.dispatchEvent(new KeyboardEvent(down?'keydown':'keyup',{key:k,bubbles:true,cancelable:true}))}
  /** Called at the very start of each drawn frame, so the games always see the newest input. */
  tick(){this.poll();this.on.hints?.()}
  poll(){const now=performance.now(),o={};let diag=null,vec=null,stick=null;for(const p of[...navigator.getGamepads?.()||[],this.ble?.pad]){if(!p?.connected)continue;const q=read(p,this.sticks?.[p.index]);(this.sticks??={})[p.index]=q.stick;if(p.id!==this.id&&(q.vec||Object.values(q).includes(true))){this.id=p.id;this.names=label(p.id);this.on.used(this.active)}for(const k in q)if(q[k]===true)o[k]=true;if(q.vec)vec=q.vec;if(q.stick)stick=q.stick;diag=diag||q.diag}if(this.on.qte?.()||!(this.on.vec?.(vec)))if(stick)o[stick]=true;
    const hit=k=>o[k]&&!this.was[k],dir=Object.keys(DIRS).filter(k=>o[k]);if(vec&&Math.hypot(...vec)>.5||Object.keys(o).some(hit))this.mode(true);
    // both shoulders together: start this game's surprise on purpose
    const rolling=this.on.rolling?.();if(rolling){for(const k in this.held)this.release(k);if(hit('a')||hit('b')||hit('plus'))rolling.skip();this.was=o;return}if(hit('x')&&this.on.roll&&!document.querySelector('dialog[open]'))this.on.roll();
    const both=o.l&&o.r;if(both&&!this.both)this.on.surprise?.();this.both=both;const z=o.zl&&o.zr;if(z&&!this.z2)this.on.visit?.();this.z2=z; // both triggers: Aphrodite
    const qte=!this.on.menu()&&this.on.qte?.();if(qte){for(const k in this.held)this.release(k);for(const k of['left','right','up','down','a','b'])if(hit(k))qte.input(k);if(hit('plus')||hit('minus'))this.on.leave();this.was=o;return}
    const menu=this.on.menu(),board=!menu&&this.on.board();
    if(menu||board){for(const k in this.held)this.release(k);
      // a held direction repeats, slowly at first
      let d=dir.length?(board&&diag?diag:dir.reduce((a,k)=>[a[0]+DIRS[k][0],a[1]+DIRS[k][1]],[0,0])):null;if(d&&!d[0]&&!d[1])d=null;const id=d?d.join():'';if(id!==this.rep){this.rep=id;this.at=now;this.next=now}
      if(d&&now>=this.next){this.next=now+(this.next===this.at?330:board?135:200);menu?this.move(menu,d):board.move(...d)}
      if(menu){if(hit('a')||hit('plus')&&!menu.matches('dialog')){const f=menu.contains(document.activeElement)?document.activeElement:menu.querySelector('button');f?.click()}else if(hit('b')||hit('plus'))this.on.back(menu)}
      else{if(hit('a'))board.pick();if(hit('b'))board.cancel();if(hit('r')||hit('zr'))board.cycle(1);if(hit('l')||hit('zl'))board.cycle(-1);if(hit('plus')||hit('minus'))this.on.leave()}}
    else{this.rep='';const want=new Set(dir);if(o.a)want.add('up');if(o.b)want.add('down'); // A jumps and B ducks on the mountain
      for(const k of Object.keys(this.held))if(!want.has(k))this.release(k);for(const k of want)if(!this.held[k]){this.held[k]=true;this.key(KEY[k])}
      if(hit('plus')||hit('minus'))this.on.leave()}
    this.was=o}
  release(k){delete this.held[k];this.key(KEY[k],false)}
  /** Step to the nearest button in that direction. */
  move(menu,[dx,dy]){const all=[...menu.querySelectorAll('button')].filter(b=>!b.disabled&&b.offsetParent!==null||b.getClientRects().length),cur=all.includes(document.activeElement)?document.activeElement:null;if(!cur){all[0]?.focus();return}
    const c=cur.getBoundingClientRect(),X=c.x+c.width/2,Y=c.y+c.height/2;let best=null,score=1e9;for(const b of all){if(b===cur)continue;const r=b.getBoundingClientRect(),x=r.x+r.width/2-X,y=r.y+r.height/2-Y,along=x*dx+y*dy,off=Math.abs(x*dy)+Math.abs(y*dx);if(along<8)continue;const s=along+off*2.2;if(s<score){score=s;best=b}}
    if(best){best.focus({preventScroll:true});this.on.tick()}}
}
