// What the games understand, out of whatever the speech model wrote down. Pure text in, commands out (used by the local voice server).
const words=t=>t.toLowerCase().replace(/[’']s\b/g,'').replace(/[^a-z0-9]+/g,' ').trim().split(' ').filter(Boolean);
const table=o=>{const m=new Map();for(const k in o)for(const w of o[k].split(' '))m.set(w,k);return m};
/** `done`: the speaker has stopped. A clipped shout can come out as just "Roll", which counts only when it is all that was said. */
export const isRoll=(t,done)=>/\b(roll|role|rol|rowl)[\s-]*(it|et|eat|id)\b|\broll?(et|it)\b/i.test(t)||!!done&&/^\W*(roll|role|rol|rolli|rollies?|rolly|rollit)(\s+(in|is))?\W*$/i.test(t);
/** "Spin!" on its own, or ending what was said. It waits for the speaker to stop, so "spin class" does not count. */
export const isSpin=(t,done)=>!!done&&(/(^|[.,!?])\s*((ok|okay|now|and|go|just|please|lets|let's)[\s,]+)*(spin[\s,!.]*)+(it|the wheel|that wheel)?\W*$/i.test(t)||/^\W*(spend|spine|spinn|spun|spain|spen)\W*$/i.test(t));
const LEFT='left lefts lift lef',RIGHT='right rights write rite wright';
const RUN=table({l:LEFT,r:RIGHT,u:'jump jumps jumped jumping jum hop up',d:'slide slides sliding slid slight duck ducks docked down under'});
const DIRS=table({0:'up ups upp',1:LEFT,2:'down downs dawn downed',3:RIGHT});
// very short shouts are often written down as a grunt: believed only when nothing else was said
const GRUNT={run:table({d:'dog dock doc dug duh',u:'jam chum dump'}),dirs:table({0:'uh oh op app ap hop',2:'dan done town'})};
const list=(mode,m,t,done)=>{const w=words(t),a=w.map(x=>m.get(x)).filter(v=>v!==undefined);return!a.length&&done&&w.length===1&&GRUNT[mode].has(w[0])?[GRUNT[mode].get(w[0])]:a};
/* ---------- chess ---------- */
const PIECE=table({k:'king zeus',q:'queen queens hera',r:'rook rooks rock brook rookie ruck temple tower',b:'bishop bishops hermes',n:'knight knights night nights nite horse pegasus',p:'pawn pawns pond pon prawn spawn pong hoplite'});
const FILE=table({a:'a ay alpha',b:'b be bee bravo',c:'c see sea charlie',d:'d dee delta',e:'e echo',f:'f ef eff foxtrot',g:'g gee jee golf',h:'h age aitch hotel'});
const RANK=table({1:'1 one won',2:'2 two',3:'3 three',4:'4 four for',5:'5 five',6:'6 six',7:'7 seven',8:'8 eight ate'});
/** "Knight to F3", "G1 to F3", "E four", "castle queenside" → {piece, from, to, castle, promo}, or null if there is no move in it. */
export function chessMove(text){const w=words(text),sq=[];let piece=null,promo=null,odd=false;
  for(let i=0;i<w.length;i++){const t=w[i],n=w[i+1];
    if(/^([a-h][1-8]){1,2}$/.test(t)){for(let k=0;k<t.length;k+=2)sq.push(t.slice(k,k+2));continue}
    if(t==='before'){sq.push('b4');continue}
    if(/^8[1-8]$/.test(t)){sq.push('a'+t[1]);continue} // "A7" heard as "87"
    if(FILE.has(t)){const r=RANK.get(n)??(/^(to|too)$/.test(n)&&(w[i+2]===undefined||/^(to|too|2)$/.test(w[i+2]))?'2':null);if(r){sq.push(FILE.get(t)+r);i++;continue}}
    const p=PIECE.get(t);if(p)sq.length?promo=p:piece??=p;else if(!sq.length&&!/^(to|too|2|the|a|my|move|moves|takes|take|captures|on|goes|go|from|at|okay|ok|um|uh)$/.test(t))odd=true}
  if(w.some(x=>/^(castle|castles|castling)$/.test(x))&&!sq.length)return{castle:w.some(x=>/^(queen|queens|queenside|long)$/.test(x))?'q':'k'};
  if(!sq.length)return null;if(odd&&!piece&&sq.length<2)piece='?'; // half heard: never guess a pawn
  return{piece,from:sq.length>1?sq.at(-2):null,to:sq.at(-1),promo:/^[qrbn]$/.test(promo??'')?promo:null}}
/** Everything understood in `text`, oldest first. */
export const understand=(mode,text,done)=>mode==='roll'?(isRoll(text,done)?['roll']:isSpin(text,done)?['spin']:[]):mode==='run'?list('run',RUN,text,done):mode==='dirs'?list('dirs',DIRS,text,done).map(Number):mode==='chess'?[chessMove(text)].filter(Boolean):[];
