// Keeps the speech model loaded in its own process, so a fault in the native engine can never take the game down with it.
import {TranscribeModel} from 'transcribe-cpp';
const model=await TranscribeModel.load(process.argv[2]);await model.transcribe(new Float32Array(16000)); // the first run is slow: get it over with
let queue=Promise.resolve();process.on('message',({id,wav})=>{queue=queue.then(async()=>{const b=Buffer.from(wav),n=(b.length-44)>>1,x=new Float32Array(Math.max(0,n));for(let i=0;i<n;i++)x[i]=b.readInt16LE(44+i*2)/32768;try{process.send({id,text:(await model.transcribe(x)).text})}catch{process.send({id,error:true})}})});
process.on('disconnect',()=>process.exit(0));process.send({ready:true});
