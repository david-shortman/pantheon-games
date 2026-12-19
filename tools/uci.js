import {spawn} from 'node:child_process';
import {createRequire} from 'node:module';
const require=createRequire(import.meta.url);
export class Engine{
  constructor(kind='lite-single'){
    this.p=spawn(process.execPath,[require('stockfish').findEngine(kind)],{stdio:['pipe','pipe','ignore']});
    this.buf='';this.lines=[];
    this.p.stdout.on('data',d=>{this.buf+=d;let i;while((i=this.buf.indexOf('\n'))>=0){const l=this.buf.slice(0,i).trim();this.buf=this.buf.slice(i+1);this.lines.push(l);if(this.w&&this.w.re.test(l)){const w=this.w;this.w=null;const ls=this.lines;this.lines=[];w.r(ls);}}});
  }
  send(s){this.p.stdin.write(s+'\n')}
  until(re){return new Promise(r=>{this.w={re,r}})}
  async init(opts={}){this.send('uci');await this.until(/^uciok/);await this.set(opts)}
  async set(o){for(const k in o)this.send(`setoption name ${k} value ${o[k]}`);this.send('isready');await this.until(/^readyok/)}
  async go(fen,cmd){
    this.lines=[];this.send('position fen '+fen);this.send('go '+cmd);
    const ls=await this.until(/^bestmove/);const pv={};
    for(const l of ls){const m=l.match(/ multipv (\d+) .*?score (cp|mate) (-?\d+)(?! (?:lower|upper)bound).* pv (.+)$/);if(m)pv[m[1]]={type:m[2],v:+m[3],pv:m[4].split(' ')}}
    return {best:ls.at(-1).split(' ')[1],pv};
  }
  quit(){this.p.kill()}
}
