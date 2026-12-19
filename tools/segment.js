// Split the statue into ivory skin (1) and gold (0). Regions grow outward from seed points; crossing a crease is expensive, so borders settle in the folds.
const view=(a,c,h,n,k,X,Y)=>({a,c,h,n,k,X,Y});
const T=Math.PI/2,A=[26.36,62.5,24.87,66,[0,T,2*T,3*T]],B=[26,75,24,24,[0,T,2*T,3*T]],F=[27,102,24,12,[0,T,3*T]],G=[26,20,24,22,[0,T,-.6]],C2=[20,78,24,30,[0,-.8,0,0]],C3=[26,78,30,30,[0,0,-1.5,0]],C4=[30,78,24,30,[0,0,0,.9]],E=[27,102,24,10,[0,T,-.9,0]],E1=[27,102,28,10,[0,T,-.9,0]]; // reference views: centre, half height, angles
const SKIN=[[C2,450,395,485,410,505,458,470,385],[C3,820,445,835,456,815,395,850,455,980,455,955,440,1000,440,890,470,790,400],[C4,1270,355,1242,455,1245,425,1245,390,1215,230,1265,350,1245,560,1190,650,1225,400],[E,185,525,170,520,100,388,75,380,138,378,125,535,100,530,150,530,220,215,240,250,915,500,905,520],[E1,515,500],
 [F,190,370,120,420,270,400,165,260,230,260,170,580,195,500,80,340,300,340],[B,490,200,490,300,500,370,470,450,430,520,385,600,545,300,1230,250,1225,330],[A,960,285,985,320,1015,325,952,225,395,342,85,290,1240,300,1250,318,1270,326,1232,318,270,345,288,405],[G,50,448,15,450,395,452,440,458]];
const GOLD=[[E1,630,590,540,665,485,680,655,525,570,640],[C2,535,205,548,235,500,510],[C3,820,505,872,212,868,250,885,265],
 [F,490,200,530,262,378,180,190,170,100,180,300,180,560,230,600,400,670,440,770,300,1230,250,1000,200,1250,420,60,560,330,600,90,700,250,710,30,700,150,700,30,560],
 [A,55,300,50,240,20,265,405,300,405,240,990,240,1012,240,50,360,50,550,413,370,990,400,165,290,130,380,200,380,120,600,180,600,230,600,170,240,100,230,225,230,210,390,105,290,230,290,470,290,510,215,548,280,502,438,480,452,118,212,108,205,245,672,258,700,1245,212,870,300,870,400,870,600,830,330,925,380,910,300,860,240,920,235,820,240,1190,260,1200,380,1200,600,1190,320,310,550,275,500,290,640,540,540,540,415,430,560,560,690,265,458,170,725,170,690,730,480,770,600],
 [B,420,130,560,120,570,250,400,250,40,290,300,290,320,250,1170,250,1180,150,1190,90,60,110,310,110],[G,40,495,395,495,90,430,330,440,200,440]];
export function segment(pos,idx){
  const V=pos.length/3,N=new Float32Array(V*3),p=i=>[pos[i*3],pos[i*3+1],pos[i*3+2]],sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],cr=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
  const adj=Array.from({length:V},()=>new Set());
  for(let i=0;i<idx.length;i+=3){const[a,b,c]=[idx[i],idx[i+1],idx[i+2]],n=cr(sub(p(b),p(a)),sub(p(c),p(a)));for(const v of[a,b,c])for(let k=0;k<3;k++)N[v*3+k]+=n[k];adj[a].add(b).add(c);adj[b].add(a).add(c);adj[c].add(a).add(b)}
  for(let i=0;i<V;i++){const l=Math.hypot(N[i*3],N[i*3+1],N[i*3+2])||1;for(let k=0;k<3;k++)N[i*3+k]/=l}
  // nearest visible vertex to a point in a reference view (1280-wide picture, 819 tall)
  const seed=([cx,cy,cz,h,as],X,Y)=>{const w=1388/as.length,i=Math.floor(X/w),a=as[i],s=819.7/(2*h),u=(X-(i+.5)*w)/s,v=(409.8-Y)/s,r=[Math.cos(a),0,-Math.sin(a)],d=[Math.sin(a),0,Math.cos(a)];let best=-1,bd=-1/0;
    for(let q=0;q<V;q++){const e=sub(p(q),[cx,cy,cz]),du=dot(e,r)-u,dv=e[1]-v;if(du*du+dv*dv<.5&&dot(e,d)>bd){bd=dot(e,d);best=q}}return best};
  const D=new Float32Array(V).fill(1/0),L=new Uint8Array(V),heap=[],push=(c,v)=>{let i=heap.push([c,v])-1;while(i){const j=i-1>>1;if(heap[j][0]<=heap[i][0])break;[heap[i],heap[j]]=[heap[j],heap[i]];i=j}},pop=()=>{const t=heap[0],e=heap.pop();if(heap.length){heap[0]=e;for(let i=0;;){let m=i,l=2*i+1;if(l<heap.length&&heap[l][0]<heap[m][0])m=l;if(l+1<heap.length&&heap[l+1][0]<heap[m][0])m=l+1;if(m===i)break;[heap[i],heap[m]]=[heap[m],heap[i]];i=m}}return t};
  const seeds=[];for(const[l,S]of[[0,GOLD],[1,SKIN]])for(const[v,...xy]of S)for(let i=0;i<xy.length;i+=2){const q=seed(v,xy[i],xy[i+1]);if(q>=0){D[q]=0;L[q]=l;push(0,q);seeds.push([l,...p(q)])}else console.warn('seed missed',l,xy[i],xy[i+1])}
  for(let i=0;i<V;i++){const[x,y,z]=p(i);if(y>107.6||(y>20&&y<55)||y<16.5||(y>101&&z<27)){D[i]=0;L[i]=0;push(0,i)}else if(z>29&&y>98.5&&y<107-.085*(x-25.4)**2){D[i]=0;L[i]=1;push(0,i)}} // crest, skirt and base are gold and the whole face is skin, whatever the creases say
  while(heap.length){const[c,v]=pop();if(c>D[v])continue;for(const w of adj[v]){const e=sub(p(w),p(v)),l=Math.hypot(...e)||1e-6,k=Math.max(0,-(e[0]*(N[w*3]-N[v*3])+e[1]*(N[w*3+1]-N[v*3+1])+e[2]*(N[w*3+2]-N[v*3+2]))/l),n=c+l*.12+k*9;if(n<D[w]){D[w]=n;L[w]=L[v];push(n,w)}}}
  for(let it=0;it<8;it++){const o=L.slice();for(let v=0;v<V;v++){let c=0;for(const w of adj[v])c+=o[w];const r=c/adj[v].size;if(r>.5)L[v]=1;else if(r<.5)L[v]=0}} // drop speckles
  const seen=new Uint8Array(V),isl=[];for(let v=0;v<V;v++)if(!seen[v]){const c=[v];seen[v]=1;for(let i=0;i<c.length;i++)for(const w of adj[c[i]])if(!seen[w]&&L[w]===L[v]){seen[w]=1;c.push(w)}isl.push([L[v],c.length]);if(c.length<700&&c.some(q=>[...adj[q]].some(w=>L[w]!==L[v])))for(const q of c)L[q]^=1} // dissolve stray islands
  console.log('regions',isl.sort((a,b)=>b[1]-a[1]).slice(0,16).map(i=>(i[0]?'skin ':'gold ')+i[1]).join(', '));
  return{label:L,seeds};
}
