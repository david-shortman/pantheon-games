// Quick-time events: big prompts, one at a time, with a ring that runs out. Works with stick, d-pad, buttons or keyboard.
const ARROW={left:'←',right:'→',up:'↑',down:'↓'},KEYS={ArrowLeft:'left',ArrowRight:'right',ArrowUp:'up',ArrowDown:'down',' ':'a',x:'b',X:'b'};
export class Qte{
  constructor(A,snd,names){Object.assign(this,{A,snd,names});this.el=document.querySelector('#qte');
    addEventListener('keydown',e=>{const k=KEYS[e.key];if(!this.active||!k||A.frozen!=null)return;e.preventDefault();e.stopImmediatePropagation();if(!e.repeat)this.input(k)},true);
    A.tickers.add(()=>this.tick())}
  /** steps: [{k:'left'|'right'|'up'|'down'|'a'|'b', say}]. Resolves true (all hit), false (ran out) or null (cancelled). */
  run(title,steps,{step=1150,first=1900,onStep}={}){this.cancel();Object.assign(this,{active:true,steps,i:0,step,onStep});this.el.querySelector('h2').textContent=title;this.el.classList.add('on');this.next(first);return new Promise(r=>this.done=r)}
  next(ms){this.span=ms;this.at=this.A.now()+ms;this.show()}
  show(){const s=this.steps[this.i],n=this.names(),g=this.el.querySelector('.glyph'),btn=s.k==='a'||s.k==='b';g.className='glyph '+(btn?s.k:'dir '+s.k);g.firstChild.textContent=btn?(n?n[s.k]:s.k==='a'?'Space':'X'):ARROW[s.k];this.el.querySelector('p').textContent=s.say;
    this.el.querySelector('.dots').replaceChildren(...this.steps.map((_,i)=>{const d=document.createElement('i');d.className=i<this.i?'hit':i===this.i?'now':'';return d}));g.style.animation='none';void g.offsetWidth;g.style.animation=''}
  input(k){if(!this.active)return;const s=this.steps[this.i];if(k!==s.k){this.snd.play('deny');this.at-=220;this.el.classList.remove('bad');void this.el.offsetWidth;this.el.classList.add('bad');return} // a wrong press costs a little time
    this.snd.play('hit',this.i);this.onStep?.(s.k,this.i);if(++this.i>=this.steps.length)return this.end(true);this.next(this.step)}
  tick(){if(!this.active)return;const left=(this.at-this.A.now())/this.span;this.el.style.setProperty('--left',Math.max(0,left));if(left<=0)this.end(false)}
  end(v){if(!this.active)return;this.active=false;this.el.classList.remove('on','bad');const d=this.done;this.done=null;d?.(v)}
  cancel(){this.end(null)}
}
