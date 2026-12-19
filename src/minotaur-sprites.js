// Hand-placed pixels. Each letter is a palette entry; symmetric sprites are written as a left half and mirrored.
const cv=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
const half=r=>r.map(s=>s+[...s].reverse().join('')),flipRows=r=>r.map(s=>[...s].reverse().join(''));
const pad=(r,w)=>r.map(s=>s.padEnd(w,'.'));
export function sprite(rows,pal){const w=Math.max(...rows.map(r=>r.length)),c=cv(w,rows.length),g=c.getContext('2d');rows.forEach((r,y)=>[...r].forEach((k,x)=>{if(pal[k]){g.fillStyle=pal[k];g.fillRect(x,y,1,1)}}));return c}
/** One bright pixel all the way round: white means food, red means danger. */
export function outline(c,col){const o=cv(c.width+2,c.height+2),g=o.getContext('2d');for(const[x,y]of[[0,1],[2,1],[1,0],[1,2]])g.drawImage(c,x,y);g.globalCompositeOperation='source-in';g.fillStyle=col;g.fillRect(0,0,o.width,o.height);g.globalCompositeOperation='source-over';g.drawImage(c,1,1);return o}
export const flip=c=>{const o=cv(c.width,c.height),g=o.getContext('2d');g.translate(c.width,0);g.scale(-1,1);g.drawImage(c,0,0);return o};

/* ---------- the Minotaur: 20x22, head over body ---------- */
const HORN=['.kk.......','kwwk......','kwwgk.....','.kwwgkkkkk'];
const HEAD={
  down:half([...HORN,'..kggkblll','...kkbllhh','.kkkblllhh','kddbbkklll','.kkkbWrkll','...kbWrlll','...kbllppp','...kblpppp','....kpqqpp','....kppppy','.....kkkky']),
  downO:half([...HORN,'..kggkblll','...kkbllhh','.kkkblllhh','kddbbkklll','.kkkbWrkll','...kbWrlll','...kblpppp','...kbpqqpp','...kkkkkky','...kWmWmmW','...kmmmttt','...kbWmttt','....kkkkkk']),
  up:half([...HORN,'..kggkbbbb','...kkbbbll','.kkkbbblll','kddbbbbbll','.kkkbbbbbb','...kbbbbbd','...kdbbbbd','....kddbbb','.....kkddd','.......kkk']),
  side:pad(['.......kkk','......kwwwk','.......kkwwk','.........kgwk','...kkkkkkkgwk','..kdbbllllkgk','.kddbbllllllkk','.kddbblllkkkllk','.kdbkkbllWrkllkk','.kdbddkllWrllpppk','..kdbkblllllppppqk','..kddbblllllppppppk','...kddbbllllppppyyk','....kkddbbllkkkkyk','......kkkkkk...k'],20),
  sideO:pad(['.......kkk','......kwwwk','.......kkwwk','.........kgwk','...kkkkkkkgwk','..kdbbllllkgk','.kddbbllllllkk','.kddbblllkkkllkk','.kdbkkbllWrkllpppk','.kdbddkllWrllppppqk','..kdbkblllllppppppk','..kddbbllllkkkkkyyk','...kddbblllkWmWmkk','....kddbbllkmmmmk','....kkddbblkmttWk','......kkdbbbbbbbk','........kkkkkkkk'],20)};
const BODY=half(['...kkbbdll','..kblkbdll','..kllkbbll','...kkrrrrR','.....krrrr']),LEGS=['.....kbbkkkkbbk.....','.....kddk..kkkk.....','.....kkkk...........'];
const PM={k:'#22101c',b:'#8a4a26',l:'#b8743c',h:'#dda25e',d:'#5a2c1a',w:'#fff4d8',g:'#bda583',p:'#eeb898',q:'#7a2c34',r:'#e02828',R:'#ff7050',y:'#ffd040',m:'#45081c',t:'#e85a6a',W:'#ffffff'};
const PG={...PM,b:'#a42850',l:'#d8465c',h:'#ff8e70',d:'#5c1640',r:'#ffe83c',R:'#fff6a0',W:'#fffcc0',p:'#ff9a9a',q:'#701038'}; // potion-red, eyes burning
function mino(head,step,pal){const b=sprite([...BODY,...(step?flipRows(LEGS):LEGS)],pal),h=sprite(head,pal),c=cv(20,22),g=c.getContext('2d');g.drawImage(b,0,14);g.drawImage(h,0,step?1:0);return c}
export const MINO={};for(const[n,pal]of[['n',PM]])for(const k in HEAD)for(const s of[0,1]){const c=MINO[n+k+s]=mino(HEAD[k],s,pal);if(k.startsWith('side'))MINO[n+k.replace('side','left')+s]=flip(c)}

/* ---------- GIGA BEAST: 30x31, the same head on a great deal more bull ---------- */
const BULK=half(['.....kkkkkkkkkk','...kkbllllbbbbb','..kbllhhllbdbbb','.kbllhhlllbdbll','.kbllllllbkdlll','kbblllllbkkdlll','kblllllbk.kdbll','kblllbbk..kddbd','kbllbbk...kdbbb','kkbbbk...kkrrrr','kllllbk..krrRrr','kllhllk..kkrrrr','kbllbbk..kbbkkr','.kkkkk..kbbbk..','........kddddk.','........kkkkkk.']);
export const GIGA={};for(const k in HEAD)for(const s of[0,1]){const c=cv(30,31),g=c.getContext('2d');g.drawImage(sprite(BULK.map((r,i)=>s&&i>12?flipRows([r])[0].slice(1)+'.':r),PG),0,15);g.drawImage(sprite(HEAD[k],PG),5,s);GIGA[k+s]=c;if(k.startsWith('side'))GIGA[k.replace('side','left')+s]=flip(c)}

/* ---------- lost souls: 12x12 gray-blue people in rags, shoulders slumped, brows tilted, arms hanging ---------- */
const SAD=half(['...kkk','..kDDD','..kDBB','..kBDB','..kxBB','..kBBx','..kkkB','.kCCCC','.kBkCC','.kBkcc','..kLLk','..kkkk']),WAIL=half(['...kkk','.kkDDD','kBkDBB','kBkBDB','kBkxBB','kBkBxx','.kCkxx','..kCCC','..kCCC','..kkcc','..kLLk','..kkkk']);
export const SOULS=[['#b9d0ec','#34487a','#4f72a8','#3c5a8a'],['#a4bfe0','#28385e','#6084b8','#486a9a'],['#c6daf2','#4a6494','#446496','#345078']].map(([B,D,C,c])=>{const pal={k:'#18202c',B,D,C,c,L:'#7c9ac4',x:'#0e1420',m:'#2c3c50'},w=r=>outline(sprite(r,pal),'#ffffff');
  return{calm:w(SAD),walk:w([...SAD.slice(0,10),'..kLLkkkkk..','..kkkk......']),eek:w(WAIL)}});

/* ---------- slingers: 16x18 angry men in red, who turn blue when you can eat them. The whirling sling is drawn live. ---------- */
const MAN=half(['.....kkk','...kkhhh','..khhhhh','..kCCCCC','..kCCCCC','..ksssss','..kkksss','..kseess','..ksssss','..khhhhh','...khhkk','..kkkhhh','.kCCCCCC','ksCCCCcc','kskCCCcc','.kkLLLLL']),ML=['...kssk.kkkk....','...kkkk.........'];
export const HAND=[15,4]; // where the sling is held, inside the outlined sprite
export const HEROES=[['SCYLAX','#ff3030','#a01420'],['DORIEUS','#d81c38','#7c1028'],['KLEON','#ff5a3c','#a82c18'],['BRASIDAS','#b81420','#680c18']].map(([name,C,c])=>{
  const p={k:'#140a14',h:'#2c1c24',C,c,s:'#c08c68',e:'#ff2818',L:'#4c3020'},sc={k:'#0c1038',h:'#1c2cb0',C:'#3c6cff',c:'#2444d0',s:'#78a8ff',e:'#ffffff',L:'#1c2cb0'},w={...sc,C:'#ff4040',c:'#b02030',s:'#ffffff'};
  const f=(pal,o,arm)=>[0,1].map(s=>{const b=sprite([...MAN,...(s?flipRows(ML):ML)],pal);if(arm){const g=b.getContext('2d');g.fillStyle=pal.k;g.fillRect(12,3,4,11);g.fillStyle=pal.s;g.fillRect(13,4,2,9)}return outline(b,o)}); // one arm up, holding the sling
  return{name,color:C,run:f(p,'#ff1c1c',1),scared:f(sc,'#70c8ff'),blink:f(w,'#ff1c1c'),helmet:sprite(MAN.slice(0,12),p)}});
export const POTION=[0,1,2].map(f=>sprite(['....kkkk....','....kCck....','...kkkkkk...','....kGgk....','....kGgk....','...kGggLk...','..kGgggLLk..',['.kPPpPppPvk.','.kPpPPppPvk.','.kpPPpPPpvk.'][f],['.kPWPPpPPvk.','.kPWPpPPPvk.','.kPWPPPPpvk.'][f],['.kPWPPPWPvk.','.kPWPPPPPvk.','.kPWPWPPPvk.'][f],'.kPPPPPPvvk.','..kvPPvvvk..','...kkkkkk...'],{k:'#22101c',C:'#d8a060',c:'#8a5a30',G:'#e8f8ff',g:'#90b8d0',L:'#587890',P:'#ff4cc0',p:'#ffa8f0',v:'#a01c90',W:'#ffffff'}));
export const HEART=sprite(['.kk.kk.','krrkrrk','krWrrrk','krrrrrk','.krrrk.','..krk..','...k...'],{k:'#22101c',r:'#f03848',W:'#ffc0c0'});

/* ---------- 5x7 font, one hex byte per column ---------- */
const F={0:'3E5149453E',1:'00427F4000',2:'4261514946',3:'2141454B31',4:'1814127F10',5:'2745454539',6:'3C4A494930',7:'0171090503',8:'3649494936',9:'064949291E',A:'7E1111117E',B:'7F49494936',C:'3E41414122',D:'7F4141221C',E:'7F49494941',F:'7F09090901',G:'3E4149497A',H:'7F0808087F',I:'00417F4100',J:'2040413F01',K:'7F08142241',L:'7F40404040',M:'7F020C027F',N:'7F0408107F',O:'3E4141413E',P:'7F09090906',Q:'3E4151215E',R:'7F09192946',S:'4649494931',T:'01017F0101',U:'3F4040403F',V:'1F2040201F',W:'3F4038403F',X:'6314081463',Y:'0708700807',Z:'6151494543','!':'00005F0000','.':'0060600000',',':'0050300000',"'":'0005030000','-':'0808080808','?':'0201510906',':':'0036360000'};
/** Text with a one-pixel outline. `col` may be an array of colours, one per pixel row, for a 16-bit gradient. */
export function text(g,s,x,y,col='#fff',k=1,align=.5,out='#180c20'){s=String(s).toUpperCase();x=Math.round(x-(s.length*6-1)*k*align);const draw=(ox,oy,c)=>{[...s].forEach((ch,i)=>{const f=F[ch];if(!f)return;for(let cx=0;cx<5;cx++){const b=parseInt(f.substr(cx*2,2),16);for(let r=0;r<7;r++)if(b>>r&1){g.fillStyle=Array.isArray(c)?c[r%c.length]:c;g.fillRect(x+(i*6+cx)*k+ox,y+r*k+oy,k,k)}}})};
  if(out){for(const[a,b]of[[-1,0],[1,0],[0,-1],[0,1],[1,1]])draw(a,b,out);if(k>1)draw(2,3,out)}draw(0,0,col)}
export {cv};
