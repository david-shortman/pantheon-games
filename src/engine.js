// Full-strength Stockfish 19 in a worker. One search at a time; new searches queue behind the old one.
export class Engine{
  constructor(){this.chain=Promise.resolve();this.ready=this.boot()}
  async boot(){
    const full=globalThis.crossOriginIsolated;
    try{await this.start(full?'stockfish-19.js':'stockfish-19-lite-single.js');this.full=full}
    catch(e){console.warn('Full engine unavailable, using lite:',e);await this.start('stockfish-19-lite-single.js');this.full=false}
    if(this.full)this.w.postMessage('setoption name Threads value '+Math.max(1,Math.min(8,(navigator.hardwareConcurrency||4)-4)));
    this.w.postMessage('setoption name Hash value '+(this.full?256:32));
    this.w.postMessage('setoption name Skill Level value 20');
    await this.ask('isready',/^readyok/);
  }
  start(file){
    this.w?.terminate();
    return new Promise((res,rej)=>{
      const t=setTimeout(()=>rej(new Error('engine timeout')),180000);
      this.w=new Worker(import.meta.env.BASE_URL+'engine/'+file);
      this.w.onerror=e=>{clearTimeout(t);rej(e)};
      this.w.onmessage=e=>{for(const l of String(e.data).split('\n'))this.line(l.trim())};
      this.ask('uci',/^uciok/).then(()=>{clearTimeout(t);res()});
    });
  }
  line(l){this.onLine?.(l);if(this.wait?.re.test(l)){const w=this.wait;this.wait=null;w.res(l)}}
  ask(cmd,re){return new Promise(res=>{this.wait={re,res};this.w.postMessage(cmd)})}
  /** Resolves {move, score:{type,v}} with the score from WHITE's point of view. */
  search(fen,limit='movetime 1300'){
    const run=async()=>{
      await this.ready;let score=null;const s=fen.split(' ')[1]==='w'?1:-1;
      this.onLine=l=>{const m=l.match(/score (cp|mate) (-?\d+)(?! (?:lower|upper)bound)/);if(m)score={type:m[1],v:+m[2]*s}};
      this.w.postMessage('position fen '+fen);
      const b=await this.ask('go '+limit,/^bestmove/);
      return {move:b.split(' ')[1],score};
    };
    return this.chain=this.chain.catch(()=>{}).then(run);
  }
  /** 0 to 20; takes effect from the next search. */
  skill(v){this.chain=this.chain.catch(()=>{}).then(()=>this.ready).then(()=>this.w.postMessage('setoption name Skill Level value '+v))}
  stop(){this.w?.postMessage('stop')}
}
