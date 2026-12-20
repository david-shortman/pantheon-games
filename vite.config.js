import {spawn,spawnSync} from 'node:child_process';import {existsSync,mkdirSync,statSync} from 'node:fs';import {voice} from './tools/voice-server.js';
// These headers unlock SharedArrayBuffer, which multi-threaded Stockfish needs.
const headers={'Cross-Origin-Opener-Policy':'same-origin','Cross-Origin-Embedder-Policy':'require-corp'};
/** Wakes a USB Switch 2 Pro Controller while the server runs (macOS, built once with Xcode's compiler). */
const pad={name:'switch-2-pad',apply:'serve',configureServer(server){if(process.platform!=='darwin')return;
  const src='tools/pad/wake.swift',dir='node_modules/.cache/pad',bin=dir+'/wake';
  if(!existsSync(bin)||statSync(bin).mtimeMs<statSync(src).mtimeMs){mkdirSync(dir,{recursive:true});const r=spawnSync('swiftc',['-O',src,'-o',bin]);if(r.status!==0){server.config.logger.warn('Switch 2 controller helper was not built; other controllers still work');return}}
  const p=spawn(bin,{stdio:['ignore','pipe','pipe']});p.stdout.on('data',d=>server.config.logger.info('[pad] '+String(d).trim()));const stop=()=>p.kill();server.httpServer?.once('close',stop);process.once('exit',stop)}};
export default {base:'./',plugins:[pad,voice],server:{headers},preview:{headers},build:{target:'esnext'}};
