// Self-play: a solid White against an error-prone Black; keep the first moment White has a forced mate.
import {Chess} from 'chess.js';import fs from 'node:fs';import {Engine} from './uci.js';
const id=process.argv[2],end=Date.now()+ +process.argv[3]*1000,out=process.argv[4]+`/raw-${id}.jsonl`;
const W=new Engine(),B=new Engine();
await W.init({MultiPV:3,Hash:32});await B.init({'Skill Level':4,Hash:16});
const uci=m=>({from:m.slice(0,2),to:m.slice(2,4),promotion:m[4]});
while(Date.now()<end){
  const g=new Chess();for(let i=0;i<6;i++){const ms=g.moves();g.move(ms[Math.random()*ms.length|0])}
  let last=99;
  for(let n=0;n<90&&!g.isGameOver();n++){
    if(g.turn()==='w'){
      const r=await W.go(g.fen(),'depth 11'),a=r.pv[1],b=r.pv[2];
      const c=g.board().flat().filter(Boolean).length;
      if(a?.type==='cp'&&a.v<-500||c<12)break;
      if(a?.type==='mate'&&a.v>=1&&a.v<=5&&a.v<last){
        last=a.v;
        fs.appendFileSync(out,JSON.stringify({game:id+'-'+g.history().slice(0,10).join(''),fen:g.fen(),mate:a.v,pv:a.pv,second:b&&{type:b.type,v:b.v},pieces:c})+'\n');
        if(a.v===1)break;
      }
      // vary White a little so games stay messy
      let m=r.best;if(a?.type==='cp'&&b?.type==='cp'&&a.v-b.v<40&&Math.random()<.4)m=b.pv[0];
      g.move(uci(m));
    }else g.move(uci((await B.go(g.fen(),'depth 4')).best));
  }
}
W.quit();B.quit();
