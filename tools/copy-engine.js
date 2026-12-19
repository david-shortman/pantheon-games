import fs from 'node:fs';
// Runs after npm install. Stockfish is GPL-3.0, so its licence travels with it.
fs.mkdirSync('public/engine',{recursive:true});
for(const f of ['stockfish-19.js','stockfish-19.wasm','stockfish-19-lite-single.js','stockfish-19-lite-single.wasm'])fs.copyFileSync('node_modules/stockfish/bin/'+f,'public/engine/'+f);
fs.copyFileSync('node_modules/stockfish/Copying.txt','public/engine/Copying.txt');
