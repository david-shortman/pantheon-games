// What the games understand, out of whatever the speech model wrote down. Pure text in, commands out (used by the local voice server).
const words=t=>t.toLowerCase().replace(/[’']s\b/g,'').replace(/[^a-z0-9]+/g,' ').trim().split(' ').filter(Boolean);
const table=o=>{const m=new Map();for(const k in o)for(const w of o[k].split(' '))m.set(w,k);return m};
/** `done`: the speaker has stopped. A clipped shout can come out as just "Roll", which counts only when it is all that was said. */
export const isRoll=(t,done)=>/\b(roll|role|rol|rowl)[\s-]*(it|et|eat|id)\b|\broll?(et|it)\b/i.test(t)||!!done&&/^\W*(roll|role|rol|rolli|rollies?|rolly|rollit)(\s+(in|is))?\W*$/i.test(t);
/** "Spin!" on its own, or ending what was said. It waits for the speaker to stop, so "spin class" does not count. */
export const isSpin=(t,done)=>!!done&&(/(^|[.,!?])\s*((ok|okay|now|and|go|just|please|lets|let's)[\s,]+)*(spin[\s,!.]*)+(it|the wheel|that wheel)?\W*$/i.test(t)||/^\W*(spend|spine|skin|sin|spinn|spun|spain|spen)\W*$/i.test(t));
/* ---------- menus: the whole utterance has to be about one thing, give or take some filler ---------- */
const FILL=new Set('ok okay um uh oh hey so well now and just please lets let do the a an on with i want wanna we to us me my pick choose play go start mode level difficulty one game it on this is for gonna going played playing'.split(' '));
const HOME=table({chess:'cheers tease chase chess chest cheese jess gambit gambits athena athenas',run:'sisyphus sisiphus sisyphis sysiphus cisyphus syphilis run running runner boulder bolder',mino:'minotaur minotaurs minotar minator minitor minatore maze pacman'});
const READY=table({baby:'baby babies babys bb maybe bebe',easy:'easy easier ez eazy izzy simple gentle',medium:'medium mediums median normal middle regular',hard:'hard harder hart heart hardest difficult impossible hardcore',back:'back leave quit exit cancel menu home'});
const GO=/^(go|start|ready|play|begin|steady)$/;
const END=table({done:'done on down dun finished finish continue next home menu back ok okay exit again'});
const QUIT=table({leave:'leave left leaf quit exit yes yeah yep yup home menu',stay:'stay no nope nah keep playing continue resume back cancel unpause'});
const PROMO=table({q:'queen queens hera',r:'rook rooks rock brook temple tower',b:'bishop bishops hermes',n:'nine nice right write knight night knights pegasus horse'});
const PAUSE=/^\W*(pause|paws|course|pores|poss|pause (it|the game)|time ?out|(quit|leave|stop|exit)( the| this)? game)\W*$/i;
const menu=(m,t)=>{const w=words(t),k=w.filter(x=>m.has(x)),odd=w.filter(x=>!m.has(x)&&!FILL.has(x)&&!GO.test(x));return k.length&&!odd.length&&w.length<=6?m.get(k.at(-1)):null};
const LEFT='left lefts lift lef',RIGHT='right rights write rite wright';
const RUN=table({l:LEFT,r:RIGHT,u:'jump jumps jumped jumping jum hop hops up over leap fly',d:'slide slides sliding slid slight duck ducks docked down under low crouch drop dive limbo'});
const DIRS=table({0:'up ups upp north top',1:LEFT+' west',2:'down downs dawn downed south bottom',3:RIGHT+' east'});
// shaking off a cat, or smacking the cabinet, has two more: a (clap, headbutt) and b (hiss)
const EXTRA=table({a:'club cloud clamp plan flat clap claps clapped clapping headbutt headbutts butt head',b:'yes hiss hisses his kiss boo',0:'uppercut',2:'slam catch'});
// very short shouts are often written down as a grunt: believed only when nothing else was said
const GRUNT={run:table({d:'dog dock doc dug duh dot',u:'jam chum dump off half house top hub pub huh uh'}),dirs:table({0:'uh oh op app ap hop huh hub',2:'dan done town'})};
const list=(mode,m,t,done)=>{const w=words(t),hit=w.filter(x=>m.has(x)),a=hit.filter((x,i)=>!i||x===hit[i-1]||m.get(x)!==m.get(hit[i-1])).map(x=>m.get(x)); // "jump over" is one jump, "jump jump" is two
  return!a.length&&done&&w.length===1&&GRUNT[mode].has(w[0])?[GRUNT[mode].get(w[0])]:a};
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
const ALL=new Map([...DIRS,...EXTRA]),one=v=>v?[v]:[];
/** Everything understood in `text`, oldest first. */
export function understand(mode,text,done){
  if(done&&/^(run|dirs|chess)$/.test(mode)&&PAUSE.test(text))return['pause'];
  switch(mode){
    case'run':return list('run',RUN,text,done);
    case'dirs':return list('dirs',DIRS,text,done).map(Number);
    case'qte':return list('dirs',ALL,text,done).map(v=>isNaN(v)?v:Number(v));
    case'chess':return one(chessMove(text));
    case'roll':return isRoll(text,done)?['roll']:isSpin(text,done)?['spin']:done?one(menu(HOME,text)):[];
    case'ready':return done?one(menu(READY,text)??(words(text).some(w=>GO.test(w))&&words(text).every(w=>GO.test(w)||FILL.has(w))?'go':null)):[];
    case'end':return done?one(menu(END,text)):[];
    case'quit':return done?one(menu(QUIT,text)):[];
    case'promo':return done?one(menu(PROMO,text)):[]}
  return[]}
