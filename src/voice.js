// Always listening for the few words that matter on the current screen. Speech is cut out here and sent to this Mac's own dev server,
// where a speech model turns it into commands. Nothing is kept and nothing leaves the computer; without that server (the public site)
// listening is simply off.
const RATE=16000,MAX=120; // blocks are 50 ms; nobody is listened to for more than 6 s at a stretch
/** When to check a clip: shortest speech, how often while it lasts, and how many quiet blocks after it. The runner cannot wait. */
const MENU=[3,8,[3,6]],PACE={roll:[4,4,[2,6]],chess:[4,8,[3,6]],run:[3,2,[1,3,6]],dirs:[3,2,[1,3,6]],qte:[3,2,[1,3,6]],ready:MENU,end:MENU,quit:MENU,promo:MENU};
export class Voice{
  /** `mode()` names what to listen for (the keys of PACE) or null: then sound is dropped unheard. */
  constructor(onSay,onState,mode){Object.assign(this,{onSay,onState,mode,state:'off',utt:0});this.clear()}
  clear(){this.blocks=[];this.floor??=.004;this.quiet=99;this.talk=this.len=0;this.acted=[];this.seen=null;this.utt++}
  set(s){this.state=s;this.onState(s)}
  async start(){if(this.state!=='off')return;for(let i=0;;i++){try{const r=await fetch('voice');if(r.status===404||r.ok&&!/json/.test(r.headers.get('content-type')))return;if(r.ok&&(await r.json()).ready)break}catch{}if(i>20||this.state!=='off')return;await new Promise(r=>setTimeout(r,3000))} // the server may be restarting
    this.set('asking');try{const mic=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true,autoGainControl:true,channelCount:1}}),c=this.c=new AudioContext({sampleRate:RATE});await c.audioWorklet.addModule('ears.js');const n=new AudioWorkletNode(c,'ears',{numberOfOutputs:0});c.createMediaStreamSource(mic).connect(n);n.port.onmessage=e=>this.hear(e.data);mic.getAudioTracks()[0].onended=()=>{c.close();this.clear();this.set('off');setTimeout(()=>this.start(),1500)}; // unplugged or switched: pick up whatever microphone is there now
      this.set('on');if(c.state!=='running'){const wake=()=>c.resume();for(const e of['pointerdown','keydown'])addEventListener(e,wake,{once:true});c.resume()}}
    catch(e){this.set(e.name==='NotAllowedError'?'blocked':'off')}}
  /** Find speech by loudness against the room's own noise, and check it while it lasts and again as it stops. */
  hear(b){const m=this.mode();if(m!==this.now){this.now=m;this.clear()}if(!m)return;let s=0;for(const v of b)s+=v*v;const r=Math.sqrt(s/b.length),speech=r>Math.max(.009,this.floor*2.6);if(!speech)this.floor=this.floor*.97+r*.03;else this.floor=Math.min(.05,this.floor*1.003);
    this.blocks.push(b);if(speech){this.talk++;this.quiet=0}else this.quiet++;if(this.talk)this.len++;else if(this.blocks.length>8)this.blocks.shift(); // keep 0.4 s from before the first word
    const[least,every,after]=PACE[m];if(this.talk>=least&&(speech?this.talk%every===0:after.includes(this.quiet)))this.check();
    if(this.talk&&this.quiet>16||this.len>MAX){this.blocks=this.blocks.slice(-8);this.talk=this.len=0;this.acted=[];this.seen=null;this.utt++}}
  async check(){if(this.busy){this.again=true;return}this.busy=true;const{utt,now}=this,done=this.quiet>=6;try{const r=await fetch('voice',{method:'POST',headers:{'Content-Type':'audio/wav','X-Mode':now,'X-Done':done?'1':'0'},body:wav(this.blocks)});
      if(r.ok){const{say}=await r.json();if(now===this.mode()&&utt===this.utt){ // the clip is the whole utterance so far, so only what is new in it counts
        if(!/^(run|dirs|qte)$/.test(now)){if(say.length&&this.onSay(now,say[0],done))this.clear()}else{const a=this.acted,n=a.length,from=n&&say[n-1]!==a[n-1]&&say[n]===a[n-1]?n+1:n,fresh=[];for(let i=from;i<say.length;i++){if(i&&say[i]===say[i-1]&&this.seen?.[i]!==say[i]&&!done)break;fresh.push(say[i])}this.seen=say; // an earlier word may turn up late: "left" becomes "up, left". A repeat must be heard twice, as half a word can be written down as several
          if(say.length>=n)this.acted=say.slice(0,Math.max(n,from+fresh.length));for(const c of fresh)this.onSay(now,c,done)}}}}catch{}
    this.busy=false;if(this.again){this.again=false;if(this.talk)this.check()}}
}
export function wav(blocks){const n=blocks.reduce((a,b)=>a+b.length,0),d=new DataView(new ArrayBuffer(44+n*2)),s=(o,t)=>{for(let i=0;i<t.length;i++)d.setUint8(o+i,t.charCodeAt(i))};s(0,'RIFF');d.setUint32(4,36+n*2,true);s(8,'WAVEfmt ');d.setUint32(16,16,true);d.setUint16(20,1,true);d.setUint16(22,1,true);d.setUint32(24,RATE,true);d.setUint32(28,RATE*2,true);d.setUint16(32,2,true);d.setUint16(34,16,true);s(36,'data');d.setUint32(40,n*2,true);let o=44;for(const b of blocks)for(const v of b){d.setInt16(o,Math.max(-1,Math.min(1,v))*32767,true);o+=2}return d.buffer}
