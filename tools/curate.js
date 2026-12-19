// Pick 10 positions per tier and PROVE each mate: follow White's best move against every legal Black reply.
import {Chess} from 'chess.js';import fs from 'node:fs';import {Engine} from './uci.js';
const dir=process.argv[2];
const rows=fs.readdirSync(dir).filter(f=>/^raw-/.test(f)).flatMap(f=>fs.readFileSync(dir+'/'+f,'utf8').trim().split('\n').map(l=>JSON.parse(l)));
const V={p:1,n:3,b:3,r:5,q:9,k:0};
const uci=m=>({from:m.slice(0,2),to:m.slice(2,4),promotion:m[4]});
for(const r of rows){const g=new Chess(r.fen);let d=0;for(const s of g.board().flat())if(s)d+=(s.color==='w'?1:-1)*V[s.type];
  r.diff=d;r.unique=r.second?.type!=='mate';const m=g.move(uci(r.pv[0]));r.san=m.san;r.quiet=!m.captured;r.piece=m.piece;
  r.score=(r.unique?4:0)+(d<=0?5:d<=3?3:0)+Math.min(r.pieces,26)/6+(r.quiet?1:0)+Math.random()*2-(m.promotion?3:0)}
const E=new Engine('single');await E.init({Hash:256});
let nodes;
async function prove(fen,n){ // White to move, mate in <=n; returns first move or null
  if(++nodes>6000)return null;
  const g=new Chess(fen);
  for(const m of g.moves({verbose:true}).filter(m=>/#/.test(m.san)))return m.lan;
  if(n<=1)return null;
  const r=await E.go(fen,'depth '+(8+n*4));const a=r.pv[1];
  if(a?.type!=='mate'||a.v<1||a.v>n)return null;
  g.move(uci(a.pv[0]));
  const f2=g.fen();if(g.isGameOver())return null;
  for(const b of g.moves()){const h=new Chess(f2);h.move(b);if(h.isGameOver()||!await prove(h.fen(),n-1))return null}
  return a.pv[0];
}
const NAMES=[['The Spark of Prometheus','Hermes at the Crossroads','Cupbearer’s Gambit','The Golden Apple','Echo’s Last Word','Pandora’s Latch','A Thread for Theseus','The Sandal of Jason','Narcissus Looks Away','The Owl Takes Wing'],
['Medusa’s Mirror','The Nemean Lion','Wings of Icarus','Arrow of Paris','The Ceryneian Hind','Bow of Artemis','Circe’s Cup','The Stymphalian Sky','Chariot of Helios','The Boar of Erymanthos'],
['The Wooden Horse','Labyrinth of Crete','Scylla & Charybdis','The Lernaean Hydra','Wrath of Achilles','The Cyclops’ Cave','Seven Against Thebes','The Shield of Ajax','Song of the Sirens','The Golden Fleece'],
['Judgment of Hades','The Titanomachy','Cerberus Unchained','Trident of Poseidon','The Fates Cut the Thread','Typhon Rises','Athena’s Stratagem','Thunder over Olympus','The River Styx','Throne of Zeus']];
const out=[],used=new Set();
for(let t=1;t<=4;t++){
  const pieces={};let got=0;
  // mate must be exactly t; keep one per game and spread the first-moving piece
  for(const r of rows.filter(r=>r.mate===t&&r.pieces>=14&&r.diff>=-9&&r.diff<=6).sort((a,b)=>b.score-a.score)){
    if(got===10)break; if(used.has(r.game)||(pieces[r.piece]||0)>=(r.piece==='q'?4:3))continue;
    nodes=0;const m=await prove(r.fen,t);if(!m)continue;
    if(t>1){nodes=0;const s=await E.go(r.fen,'depth 22');if(s.pv[1].v!==t)continue}
    used.add(r.game);pieces[r.piece]=(pieces[r.piece]||0)+1;
    out.push({name:NAMES[t-1][got++],tier:t,fen:r.fen,hint:m,unique:r.unique,material:r.diff,pieces:r.pieces});
  }
  console.log('tier',t,got,pieces,'diffs',out.filter(o=>o.tier===t).map(o=>o.material).join(' '));
}
fs.writeFileSync('src/positions.json',JSON.stringify(out,null,1));E.quit();console.log(out.length);
