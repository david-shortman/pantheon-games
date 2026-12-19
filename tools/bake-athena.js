// Slim the Varvakeion Athena scan into public/athena.bin: node tools/bake-athena.js scan.glb [triangles]
// Source: zenodo.org/records/21375907, Scan the World, CC BY-NC-SA 4.0.
import fs from 'fs';import path from 'path';import {createRequire} from 'module';import {MeshoptSimplifier as M} from 'meshoptimizer';import {segment} from './segment.js';
const root=path.resolve(import.meta.dirname,'..'),dir=root+'/node_modules/three/examples/jsm/libs/draco/';
const [,,src,want='160000']=process.argv;
// the decoder is a CommonJS script inside an ES-module package, so evaluate it by hand
const mod={exports:{}};new Function('module','exports','require','__dirname','__filename',fs.readFileSync(dir+'draco_decoder.js','utf8'))(mod,mod.exports,createRequire(import.meta.url),dir,dir+'draco_decoder.js');
const D=await mod.exports({}),b=fs.readFileSync(src),n=b.readUInt32LE(12),j=JSON.parse(b.subarray(20,20+n)),bv=j.bufferViews[0],bin=b.subarray(28+n+(bv.byteOffset||0),28+n+(bv.byteOffset||0)+bv.byteLength);
const dec=new D.Decoder(),buf=new D.DecoderBuffer();buf.Init(new Int8Array(bin),bin.length);const mesh=new D.Mesh(),st=dec.DecodeBufferToMesh(buf,mesh);if(!st.ok())throw Error(st.error_msg());
const V=mesh.num_points(),F=mesh.num_faces(),att=dec.GetAttributeByUniqueId(mesh,0),fa=new D.DracoFloat32Array();dec.GetAttributeFloatForAllPoints(mesh,att,fa);
const P=new Float32Array(V*3);for(let i=0;i<V*3;i++)P[i]=fa.GetValue(i);
const I=new Uint32Array(F*3),t=new D.DracoInt32Array();for(let f=0;f<F;f++){dec.GetFaceFromMesh(mesh,f,t);for(let k=0;k<3;k++)I[f*3+k]=t.GetValue(k)}
// weld
const map=new Map(),W=[],re=new Uint32Array(V);for(let i=0;i<V;i++){const k=Math.round(P[i*3]*500)+','+Math.round(P[i*3+1]*500)+','+Math.round(P[i*3+2]*500);let v=map.get(k);if(v===undefined){v=W.length/3;map.set(k,v);W.push(P[i*3],P[i*3+1],P[i*3+2])}re[i]=v}
let idx=[];for(let f=0;f<F;f++){const a=re[I[f*3]],c=re[I[f*3+1]],d=re[I[f*3+2]];if(a!==c&&c!==d&&a!==d)idx.push(a,c,d)}
let pos=new Float32Array(W);idx=new Uint32Array(idx);
await M.ready;const [out,err]=M.simplify(idx,pos,3,want*3,.01,[]);
// keep the pieces big enough to see, then compact
const par=new Uint32Array(pos.length/3).map((_,i)=>i),find=x=>{while(par[x]!==x)x=par[x]=par[par[x]];return x};for(let i=0;i<out.length;i+=3){par[find(out[i])]=find(out[i+1]);par[find(out[i+1])]=find(out[i+2])}
const size=new Map();for(let i=0;i<out.length;i+=3){const r=find(out[i]);size.set(r,(size.get(r)||0)+1)}
const id=new Map(),Q=[],J=[];for(let i=0;i<out.length;i+=3)if(size.get(find(out[i]))>=60)for(let k=0;k<3;k++){const v=out[i+k];if(!id.has(v)){id.set(v,Q.length/3);Q.push(pos[v*3],pos[v*3+1],pos[v*3+2])}J.push(id.get(v))}
const lo=[0,1,2].map(a=>{let m=1/0;for(let i=a;i<Q.length;i+=3)m=Math.min(m,Q[i]);return m}),hi=[0,1,2].map(a=>{let m=-1/0;for(let i=a;i<Q.length;i+=3)m=Math.max(m,Q[i]);return m}),s=Math.max(...hi.map((h,a)=>h-lo[a]))/65535;
const skin=segment(Q.map((v,i)=>v-lo[i%3]),J).label;
// layout: u32 verts, u32 indices, f32 scale, u16 xyz + u16 skin per vertex, u32 indices
const nv=Q.length/3,pb=nv*8,o=Buffer.alloc(12+pb+J.length*4);o.writeUInt32LE(nv,0);o.writeUInt32LE(J.length,4);o.writeFloatLE(s,8);for(let i=0;i<nv;i++){for(let a=0;a<3;a++)o.writeUInt16LE(Math.round((Q[i*3+a]-lo[a])/s),12+i*8+a*2);o.writeUInt16LE(skin[i]*65535,12+i*8+6)}J.forEach((v,i)=>o.writeUInt32LE(v,12+pb+i*4));
fs.writeFileSync(root+'/public/athena.bin',o);console.log({F,welded:pos.length/3,tris:J.length/3,verts:nv,err,size:hi.map((h,a)=>h-lo[a]),MB:o.length/1e6,parts:[...size.values()].sort((a,b)=>b-a).slice(0,12)});
