// POST /voice: a short WAV in, the commands heard in it out ({say:[…]}, see src/spoken.js). It runs the Parakeet model that Handy downloaded, through transcribe.cpp,
// on this Mac. Clips stay in memory and the words are never stored or sent back. PANTHEON_VOICE_MODEL can name another .gguf file.
import {fork} from 'node:child_process';import {existsSync,readdirSync} from 'node:fs';import {homedir} from 'node:os';import {join} from 'node:path';import {fileURLToPath} from 'node:url';import {understand} from '../src/spoken.js';
const MAX=260_000;
function findModel(){const own=process.env.PANTHEON_VOICE_MODEL;if(own)return existsSync(own)?own:null;const s=join(process.env.HF_HOME??join(homedir(),'.cache/huggingface'),'hub/models--handy-computer--parakeet-unified-en-0.6b-gguf/snapshots');try{for(const d of readdirSync(s))for(const f of readdirSync(join(s,d)))if(f.endsWith('.gguf'))return join(s,d,f)}catch{}return null}
/** The model's process: started once, and started again (a few times at most) if it ever dies. */
class Listener{constructor(file){this.file=file;this.jobs=new Map();this.id=0;this.lives=4;this.start()}
  start(){this.ready=new Promise(ok=>{const p=this.p=fork(fileURLToPath(new URL('voice-worker.js',import.meta.url)),[this.file],{serialization:'advanced',stdio:['ignore','ignore','ignore','ipc']});p.on('message',m=>{if(m.ready)return ok(true);const j=this.jobs.get(m.id);this.jobs.delete(m.id);m.error?j?.no(new Error('voice')):j?.ok(m.text)});p.on('error',()=>{});p.on('exit',()=>{ok(false);for(const j of this.jobs.values())j.no(new Error('voice'));this.jobs.clear();if(!this.closed&&--this.lives>0)setTimeout(()=>this.closed||this.start(),500)})})}
  async text(wav,bare=false){if(!await this.ready)throw new Error('voice');return new Promise((ok,no)=>{const id=++this.id;this.jobs.set(id,{ok,no});this.p.send({id,wav,bare})})}
  close(){this.closed=true;this.p.kill()}}
export const voice={name:'roll-it',apply:'serve',configureServer(server){const file=findModel(),ear=file&&new Listener(file);if(ear){server.httpServer?.once('close',()=>ear.close());process.once('exit',()=>ear.close())}
  server.middlewares.use('/voice',(req,res)=>{const send=(c,o)=>{if(res.writableEnded)return;res.statusCode=c;res.setHeader('Content-Type','application/json');res.end(JSON.stringify(o))};
  // only this page, on this computer
  const local=/^(127\.0\.0\.1|::1|::ffff:127\.0\.0\.1)$/.test(req.socket.remoteAddress||''),o=req.headers.origin;if(!local||o&&!/^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(o))return send(403,{});
  if(req.method==='GET')return void(ear?ear.ready:Promise.resolve(false)).then(ready=>send(200,{ready}));if(req.method!=='POST'||!o||!ear)return send(405,{});
  const parts=[];let n=0;req.on('data',d=>{n+=d.length;if(n>MAX){send(413,{});req.destroy()}else parts.push(d)});req.on('end',()=>{if(n<=MAX){const wav=Buffer.concat(parts),mode=req.headers['x-mode'],done=req.headers['x-done']==='1',hear=async bare=>understand(mode,await ear.text(wav,bare),done);hear().then(async say=>say.length||!done?say:hear(true)).then(say=>send(200,{say}),()=>send(500,{}))} // a finished shout nobody understood gets a second listen, without the padding
  })})}};
