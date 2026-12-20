// Every sound is synthesised live: no audio files, nothing to download.
const rnd=(a=1,b=0)=>b+Math.random()*(a-b);
export class Sound{
  start(){if(this.c){this.c.resume();return}
    const c=this.c=new AudioContext();this.master=c.createGain();this.master.gain.value=this.muted?0:.85;
    const lim=c.createDynamicsCompressor();lim.threshold.value=-10;lim.ratio.value=8;const ff=this.farF=c.createBiquadFilter();ff.type='lowpass';ff.frequency.value=20000;this.master.connect(ff).connect(lim).connect(c.destination);this.near=lim;
    this.noise=c.createBuffer(1,c.sampleRate*4,c.sampleRate);const d=this.noise.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=rnd(1,-1);
    const ir=c.createBuffer(2,c.sampleRate*3.2,c.sampleRate);for(let ch=0;ch<2;ch++){const b=ir.getChannelData(ch);for(let i=0;i<b.length;i++)b[i]=rnd(1,-1)*(1-i/b.length)**3.2}
    const rv=c.createConvolver();rv.buffer=ir;this.wet=c.createGain();this.wet.gain.value=.5;this.wet.connect(rv).connect(this.master);
    this.ambience()}
  setMuted(m){this.muted=m;if(this.c)this.master.gain.setTargetAtTime(m?0:.85,this.c.currentTime,.05)}
  out(v=1,wet=.6){const g=this.c.createGain();g.gain.value=v;g.connect(this.master);const w=this.c.createGain();w.gain.value=wet;g.connect(w).connect(this.wet);return g}
  env(g,t,a,peak,d){g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(peak,t+a);g.gain.exponentialRampToValueAtTime(.0001,t+a+d)}
  tone(type,f0,f1,t,a,peak,d,dst){const o=this.c.createOscillator(),g=this.c.createGain();o.type=type;o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(f1,t+a+d);this.env(g,t,a,peak,d);o.connect(g).connect(dst);o.start(t);o.stop(t+a+d+.05);return o}
  hiss(type,f0,f1,q,t,a,peak,d,dst){const s=this.c.createBufferSource(),f=this.c.createBiquadFilter(),g=this.c.createGain();s.buffer=this.noise;s.loop=true;f.type=type;f.Q.value=q;f.frequency.setValueAtTime(f0,t);f.frequency.exponentialRampToValueAtTime(f1,t+a+d);this.env(g,t,a,peak,d);s.connect(f).connect(g).connect(dst);s.start(t,rnd(3));s.stop(t+a+d+.05)}
  ambience(){const c=this.c,t=c.currentTime;
    const loop=(type,f,q,v)=>{const s=c.createBufferSource(),b=c.createBiquadFilter(),g=c.createGain();s.buffer=this.noise;s.loop=true;b.type=type;b.frequency.value=f;b.Q.value=q;g.gain.value=v;s.connect(b).connect(g).connect(this.master);s.start();return g};
    loop('lowpass',170,.7,.11);this.crowdA=loop('bandpass',520,1.1,.02);this.crowdB=loop('bandpass',1150,1.6,.009);
    this.drone=c.createGain();this.drone.gain.value=.05;const lp=c.createBiquadFilter();lp.type='lowpass';lp.frequency.value=260;this.drone.connect(lp).connect(this.master);lp.connect(this.wet);
    for(const[f,d]of[[55,0],[55,7],[82.4,-4],[110,5]]){const o=c.createOscillator();o.type='sawtooth';o.frequency.value=f;o.detune.value=d;o.connect(this.drone);o.start(t)}
    this.level=0;this.beat=0;this.next=t+.2;setInterval(()=>this.drums(),60)}
  crowd(v){if(!this.c)return;const t=this.c.currentTime;this.crowdA.gain.setTargetAtTime(.015+v*.1,t,.4);this.crowdB.gain.setTargetAtTime(.007+v*.06,t,.4)}
  roar(len=2.5,v=.5){if(!this.c)return;const t=this.c.currentTime,o=this.out(v);for(const f of[430,780,1250,2100])this.hiss('bandpass',f*.8,f*1.1,1.3,t+rnd(.1),.35,.55,len,o)
    for(let i=0;i<7;i++){const f=rnd(620,260);this.tone('sine',f,f*rnd(1.7,.6),t+rnd(.5),len*.3,.07,len*.6,o)}} // ghostly wails over the roar
  // 0 silent, 1 slow war drum, 2 driving, 3 frantic
  drums(){if(!this.level){this.next=this.c.currentTime+.1;return}const bpm=[0,66,92,138][this.level],st=60/bpm/2;
    while(this.next<this.c.currentTime+.15){const b=this.beat++%16,t=Math.max(this.next,this.c.currentTime);
      const hit=[[],[0,3,8,11],[0,3,6,8,10,14],[0,2,3,6,8,10,11,14]][this.level];if(hit.includes(b))this.drum(t,b%8===0?.55:.3);
      if(this.level>1&&b%2)this.hiss('highpass',6000,5000,.7,t,.002,.035,.05,this.out(1,.2));this.next+=st}}
  drum(t,v){const o=this.out(v,.5);this.tone('sine',118,46,t,.003,1,.42,o);this.hiss('lowpass',900,200,.5,t,.002,.5,.09,o)}
  pluck(f,t=this.c.currentTime,v=.3){const o=this.out(v,.8);for(const[m,a,d]of[[1,1,1.3],[2,.45,.8],[3,.22,.45],[4.02,.1,.25]])this.tone('triangle',f*m,f*m*.999,t,.004,a*.6,d,o)}
  play(n,...a){if(this.c)this[n]?.(...a)}
  clack(){const t=this.c.currentTime,o=this.out(.8,.25);this.hiss('bandpass',2600,1500,2.5,t,.001,.5,.035,o);this.tone('triangle',720,420,t,.001,.3,.04,o)}
  select(){this.pluck(440)} hover(){this.hiss('bandpass',2200,1500,4,this.c.currentTime,.004,.04,.05,this.out(1,.2))}
  deny(){this.tone('square',140,90,this.c.currentTime,.01,.12,.18,this.out(.7))}
  whoosh(){this.hiss('bandpass',300,1500,1.2,this.c.currentTime,.2,.28,.25,this.out(1))}
  slam(v=1){const t=this.c.currentTime,o=this.out(v);this.tone('sine',130,38,t,.002,.9,.35,o);this.hiss('lowpass',2600,160,.6,t,.002,.7,.2,o);this.hiss('bandpass',3400,2200,3,t,.001,.25,.05,o)}
  thunder(v=1){const t=this.c.currentTime,o=this.out(v,1);this.hiss('highpass',4200,900,.5,t,.002,.75,.16,o);this.hiss('lowpass',1900,60,.6,t+.02,.02,1.1,2.2,o);this.hiss('lowpass',420,50,.8,t+.3,.2,.7,2.6,o);this.tone('sine',74,26,t,.004,.9,1.3,o)}
  hoot(v=.5){const t=this.c.currentTime,o=this.out(v,.9);for(const[d,f,l]of[[0,370,.22],[.34,350,.6]]){this.tone('sine',f,f*.9,t+d,.06,.5,l,o);this.tone('triangle',f*2,f*1.8,t+d,.06,.06,l,o)}}
  bell(){const t=this.c.currentTime,o=this.out(.4,.8);for(let k=0;k<3;k++)for(const[m,a,d]of[[1,1,1.1],[2.76,.5,.7],[5.4,.25,.35]])this.tone('sine',880*m,878*m,t+k*.26,.002,a*.5,d,o)}
  heartbeat(){const t=this.c.currentTime,o=this.out(1.1,.2);this.tone('sine',74,40,t,.005,1,.2,o);this.tone('sine',66,38,t+.2,.005,.7,.22,o)}
  hell(){const t=this.c.currentTime,o=this.out(.9,1);this.hiss('bandpass',180,1700,.9,t,.12,.8,.8,o);this.tone('sawtooth',98,31,t,.02,.4,1.3,o);this.tone('sawtooth',103,29,t,.02,.35,1.3,o);this.tone('sine',60,24,t,.01,.9,1.2,o)}
  shatter(){const t=this.c.currentTime,o=this.out(.55);this.hiss('lowpass',3800,240,.5,t,.002,.9,.4,o);for(let i=0;i<14;i++){const f=rnd(4200,1100);this.tone('triangle',f,f*.8,t+rnd(.55,.02),.001,rnd(.16,.04),rnd(.12,.04),o)}}
  horn(notes=[110,164.8],len=1.4,v=.34){const t=this.c.currentTime,o=this.c.createBiquadFilter();o.type='lowpass';o.Q.value=1.5;o.frequency.setValueAtTime(280,t);o.frequency.linearRampToValueAtTime(1500,t+.25);o.frequency.linearRampToValueAtTime(400,t+len);o.connect(this.out(v,.9));
    for(const f of notes)for(const d of[-9,0,8])this.tone('sawtooth',f*2**(d/1200),f*2**(d/1200),t,.12,.3,len,o)}
  check(){this.horn([146.8,220,155.6],1.3)} tick(){this.tone('sine',1150,850,this.c.currentTime,.001,.22,.06,this.out(.8,.4));}
  slip(){const t=this.c.currentTime;[392,369.9,311.1,233].forEach((f,i)=>this.pluck(f,t+i*.16,.26))}
  intro(){this.bell();this.horn([110,165,220],2.2,.4);this.drum(this.c.currentTime,.8);this.drum(this.c.currentTime+.35,.5);this.drum(this.c.currentTime+.7,.8)}
  dust(len=3.4){const t=this.c.currentTime,o=this.out(.9,1);this.tone('sine',52,30,t,.01,.8,.9,o); // the snap, then everything hushes into ash
    this.hiss('highpass',2600,6500,.5,t+.1,len*.35,.16,len*.8,o);this.hiss('bandpass',700,2600,1.1,t+.1,len*.4,.2,len*.7,o);
    for(let i=0;i<60;i++){const f=rnd(6500,1800);this.tone('sine',f,f*.7,t+.2+rnd(len),.001,rnd(.03,.008),rnd(.05,.015),o)}
    for(const f of[220,233.1,329.6])this.tone('sine',f,f*.94,t+.2,len*.5,.05,len*.6,o)}
  /* one ghost's voice: buzzing throat through two vowel formants, with a wobble */
  voice(f0,f1,t,len,vowel,v,dst){const c=this.c,o=c.createOscillator(),l=c.createOscillator(),lg=c.createGain(),g=c.createGain();o.type='sawtooth';
    o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(f1,t+len);l.frequency.value=rnd(7,4);lg.gain.value=f0*.035;l.connect(lg).connect(o.frequency);
    this.env(g,t,len*.3,v,len*.7);for(const[f,q,a]of[[vowel[0],6,1],[vowel[1],9,.55]]){const b=c.createBiquadFilter(),bg=c.createGain();b.type='bandpass';b.frequency.value=f*rnd(1.1,.92);b.Q.value=q;bg.gain.value=a;o.connect(b).connect(bg).connect(g)}
    g.connect(dst);o.start(t);l.start(t);o.stop(t+len+.1);l.stop(t+len+.1)}
  boo(v=1){const t=this.c.currentTime,o=this.out(1.4*v,.9);for(let i=0;i<14;i++){const f=rnd(210,95);this.voice(f*1.08,f*.72,t+rnd(.5),rnd(1.9,1.1),[310,760],.5,o)}}
  hissing(v=1){const t=this.c.currentTime,o=this.out(1.9*v,.6);for(let i=0;i<7;i++)this.hiss('bandpass',rnd(7200,4200),rnd(6000,3600),1.1,t+rnd(.7),rnd(.25,.08),rnd(.22,.1),rnd(1.3,.5),o)}
  eerieCheer(v=1){const t=this.c.currentTime,o=this.out(2.2*v,1);for(let i=0;i<14;i++){const f=rnd(330,150);this.voice(f*.75,f*rnd(1.7,1.2),t+rnd(.6),rnd(2.2,1.2),[rnd(760,520),rnd(1500,1100)],.4,o)}
    for(let i=0;i<4;i++){const f=rnd(900,520);this.tone('sine',f,f*rnd(1.8,1.3),t+rnd(.9),.5,.05,1.1,o)}this.hiss('bandpass',700,1500,1,t,.5,.2,1.4,o)}
  peel(){const t=this.c.currentTime,o=this.out(.7,.2);this.hiss('bandpass',350,2400,5,t,.5,.8,.45,o);this.tone('sawtooth',90,420,t,.6,.12,.35,o)}
  hit(i=0){const t=this.c.currentTime,o=this.out(.8,.3);this.tone('triangle',520*1.19**i,540*1.19**i,t,.002,.5,.16,o);this.tone('sine',1040*1.19**i,1050*1.19**i,t,.002,.25,.22,o);this.drum(t,.5)}
  sting(){const t=this.c.currentTime,o=this.out(.55,.8);for(const[f,d]of[[220,0],[233,0],[330,.12],[349,.12],[440,.24],[466,.24]])this.tone('sawtooth',f,f*1.02,t+d,.01,.2,.5,o);this.drum(t,.9);this.drum(t+.24,.9)}
  meow(v=1){const t=this.c.currentTime,o=this.out(1.5*v,.35);this.voice(430,720,t,.2,[500,1500],.8,o);this.voice(720,430,t+.16,.42,[900,1300],.9,o)}
  yowl(){const t=this.c.currentTime,o=this.out(1.7,.5);this.voice(600,1150,t,.25,[800,1900],1,o);this.voice(1100,480,t+.2,.55,[1000,1700],1,o);this.hiss('bandpass',4200,2600,1.2,t,.05,.5,.5,o)}
  purr(){const t=this.c.currentTime,o=this.out(1.1,.1);for(let i=0;i<34;i++)this.tone('sawtooth',52,44,t+i*.045,.006,.3,.035,o)}
  crash(){for(let i=0;i<14;i++){const t=this.c.currentTime+i*.05+rnd(.05),o=this.out(.6,.4),f=rnd(900,350);this.tone('triangle',f,f*.6,t,.001,.6,.09,o);this.hiss('lowpass',2600,300,.7,t,.001,.4,.06,o)}this.slam(1)}
  thwack(){const t=this.c.currentTime,o=this.out(1.1,.35);this.tone('sine',150,48,t,.002,1,.28,o);this.hiss('lowpass',1800,200,.8,t,.001,.9,.1,o);this.tone('square',310,120,t,.001,.2,.08,o)}
  static(){const t=this.c.currentTime,o=this.out(.5,.1);this.hiss('bandpass',2600,1200,.5,t,.02,.8,.9,o);this.tone('square',60,60,t,.02,.4,.9,o);this.tone('sawtooth',1800,120,t,.01,.2,.5,o)}
  whistleCall(){const t=this.c.currentTime,o=this.out(.5,1);this.tone('sine',1100,2300,t,.05,.7,.35,o);this.tone('sine',2300,1500,t+.42,.04,.7,.5,o)}
  drip(){const t=this.c.currentTime;this.tone('sine',1500,260,t,.15,.16,.8,this.out(.7,.3))}
  splatter(){const t=this.c.currentTime,o=this.out(1.2,.2);this.hiss('lowpass',2400,260,1.2,t,.004,1,.2,o);this.tone('sine',320,60,t,.003,.8,.18,o);this.hiss('bandpass',900,300,3,t+.1,.02,.5,.3,o)}
  tinkle(){const t=this.c.currentTime,o=this.out(.6,.3);this.hiss('bandpass',3800,3000,1.6,t,.15,.4,1.5,o);for(let i=0;i<20;i++)this.tone('sine',rnd(2600,1500),1300,t+i*.075,.002,.1,.05,o)}
  /** The game, when you have stopped paying attention to it. */
  far(on){if(this.c)this.farF.frequency.setTargetAtTime(on?1100:20000,this.c.currentTime,on?.3:.05)}
  lobby(v=1){const g=this.c.createGain();g.gain.value=this.muted?0:v;g.connect(this.near);const w=this.c.createGain();w.gain.value=.5;g.connect(w).connect(this.wet);return g}
  harp(down){const t=this.c.currentTime,o=this.lobby(.5),n=[0,2,4,7,9,12,14,16,19,21,24,26,28,31,33,36];(down?n.reverse():n).forEach((k,i)=>{const f=262*2**(k/12);this.tone('triangle',f,f,t+i*.055,.004,.3,1.3,o);this.tone('sine',f*2,f*2,t+i*.055,.004,.12,.8,o)})}
  choir(){const t=this.c.currentTime,o=this.lobby(.5);for(const[ch,d]of[[[262,330,392,523],0],[[294,349,440,587],2.6],[[262,330,392,659],5.2],[[247,294,392,587],7.4]])for(const f of ch)for(const x of[-5,5])this.voice(f*2**(x/1200),f*2**(x/1200),t+d,2.9,[620,1100],.11,o)}
  giggle(){const t=this.c.currentTime,o=this.lobby(.9);[640,720,690,600].forEach((f,i)=>this.voice(f,f*.85,t+i*.12,.1,[700,1500],.5,o))}
  /** "Mmm...wah!": a hum, a wet smack, an open vowel, and a sparkle after it. */
  kiss(){const t=this.c.currentTime,o=this.lobby(2.1);this.voice(330,370,t,.34,[260,900],.75,o);this.hiss('bandpass',2600,5200,5,t+.3,.012,1,.05,o);this.hiss('lowpass',1400,500,1,t+.32,.004,.9,.05,o);this.tone('sine',420,1500,t+.3,.003,.9,.06,o);this.voice(470,330,t+.35,.42,[850,1250],.8,o);const p=this.lobby(.6);[1047,1319,1568,2093,2637].forEach((f,i)=>this.tone('sine',f,f,t+.5+i*.07,.004,.4,.9,p))}
  scratch(){const t=this.c.currentTime,o=this.out(1.1,.1);this.hiss('bandpass',900,4200,3,t,.02,.9,.09,o);this.hiss('bandpass',4400,500,3,t+.11,.01,1,.16,o);this.tone('sawtooth',700,90,t+.1,.005,.3,.18,o)}
  ting(){const t=this.c.currentTime,o=this.lobby(1.1);for(const[f,a]of[[2637,.6],[3951,.35],[5274,.25],[7902,.12]])this.tone('sine',f,f,t,.002,a,1.3,o)}
  shimmer(){const t=this.c.currentTime,o=this.lobby(.5);for(let i=0;i<34;i++){const f=1047*2**([0,2,4,7,9][i%5]/12+Math.floor(i/5)*.28);this.tone('sine',f,f,t+i*.058,.004,.22,.7,o)}this.hiss('bandpass',500,3200,.8,t+.7,.5,.3,.8,o)}
  crash1(v=1){const t=this.c.currentTime,o=this.out(v,.5);this.hiss('lowpass',1500,90,.7,t,.002,.9,.5,o);this.tone('sine',95,30,t,.002,.8,.5,o);for(let i=0;i<4;i++)this.tone('triangle',rnd(1500,700),rnd(600,300),t+i*.02,.001,.25,.08,o)}
  /** Brahms' lullaby, first line, on a music box. */
  musicbox(){const t=this.c.currentTime,o=this.out(.5,.4);[[4,0,.5],[4,.5,.5],[7,1,1.5],[4,2.5,.5],[4,3,.5],[7,3.5,1.5],[4,5,.5],[7,5.5,.5],[12,6,1],[11,7,1],[9,8,1],[9,9,1],[7,10,2]].forEach(([n,b,d])=>{const f=523.25*2**(n/12),a=t+b*.36;this.tone('sine',f,f,a,.003,.35,d*.36+.9,o);this.tone('sine',f*4,f*4,a,.002,.06,.35,o)})}
  drumroll(){const o=this.out(.6,.3);for(let i=0;i<26;i++){const t=this.c.currentTime+i*.042;this.tone('sine',170,90,t,.002,.2+i*.02,.06,o);this.hiss('bandpass',1800,1200,.8,t,.001,.12+i*.012,.04,o)}}
  strain(){const t=this.c.currentTime,o=this.out(1.2,.2);this.voice(210,330,t,.5,[420,900],.8,o)}
  toot(){const t=this.c.currentTime,o=this.out(1.3,.2);for(let i=0;i<9;i++)this.tone('sawtooth',150-i*7,120-i*6,t+i*.028,.003,.5,.03,o);this.tone('sine',300,900,t+.05,.01,.5,.25,o)}
  portal(){const t=this.c.currentTime,o=this.out(.9,1);this.tone('sine',46,92,t,.5,.9,1.8,o);this.tone('sawtooth',55,220,t,.6,.16,1.4,o);this.tone('sawtooth',55.6,223,t,.6,.16,1.4,o);this.hiss('bandpass',240,2600,1.6,t,.7,.55,1.5,o);for(let i=0;i<16;i++)this.tone('triangle',rnd(1900,500),rnd(400,200),t+.15+i*.05,.002,.1,.14,o)}
  fall(){const t=this.c.currentTime,o=this.out(.8,.8);this.tone('sine',900,110,t,.05,.3,1,o);this.hiss('lowpass',1600,120,.7,t+.45,.05,.7,.6,o);this.tone('sine',80,28,t+.5,.01,.8,.7,o)}
  wind(){const t=this.c.currentTime,o=this.out(.9,.5);this.hiss('bandpass',500,1500,.8,t,.7,.75,1.9,o);this.hiss('highpass',2500,4200,.5,t+.2,.8,.16,1.4,o)}
  flip(){const t=this.c.currentTime,o=this.out(.35,.6);this.tone('sine',2960,2900,t,.002,.5,.9,o);this.tone('sine',4480,4400,t,.002,.25,.6,o);for(let i=0;i<13;i++)this.tone('sine',rnd(3500,3100),3000,t+.08+i*.07,.002,.1,.04,o)}
  coin(){const t=this.c.currentTime,o=this.out(.6,.5);this.tone('square',988,988,t,.002,.25,.07,o);this.tone('square',1319,1319,t+.08,.002,.25,.4,o);for(let i=0;i<4;i++)this.tone('triangle',rnd(4200,2600),2400,t+.25+i*.07,.001,.2/(i+1),.1,o)}
  /* --- the mountain --- */
  rumble(v){if(!this.c)return;if(!this.rum){const c=this.c,s=c.createBufferSource(),f=c.createBiquadFilter(),g=this.rum=c.createGain(),l=c.createOscillator(),lg=c.createGain();s.buffer=this.noise;s.loop=true;f.type='lowpass';f.frequency.value=150;f.Q.value=2;g.gain.value=0;l.frequency.value=7;lg.gain.value=45;l.connect(lg).connect(f.frequency);s.connect(f).connect(g).connect(this.master);s.start();l.start()}this.rum.gain.setTargetAtTime(v*.95,this.c.currentTime,.12)}
  step(v=1){const t=this.c.currentTime;this.hiss('lowpass',900,220,.8,t,.002,.4*v,.07,this.out(1,.15));this.tone('sine',110,60,t,.002,.3*v,.06,this.out(1,.1))}
  hop(){this.tone('sine',260,620,this.c.currentTime,.01,.22,.16,this.out(.8,.3))} slide(){this.hiss('bandpass',1900,500,1,this.c.currentTime,.02,.4,.4,this.out(.9,.2))}
  whistle(){this.tone('sine',2300,620,this.c.currentTime,.03,.13,.3,this.out(.8,.5))} thunk(){const t=this.c.currentTime,o=this.out(.75,.4);this.tone('triangle',240,90,t,.001,.7,.16,o);this.hiss('lowpass',2400,300,.7,t,.001,.6,.09,o);for(let i=0;i<5;i++)this.tone('sine',310,300,t+.04+i*.045,.004,.14-i*.02,.04,o)}
  crack(){const t=this.c.currentTime,o=this.out(.7,.4);for(let i=0;i<7;i++)this.hiss('bandpass',rnd(1900,700),400,2,t+rnd(.16),.001,.8,.05,o);this.tone('sawtooth',70,120,t,.02,.25,.2,o)}
  screech(){const t=this.c.currentTime,o=this.out(.5,.7);this.tone('sawtooth',1250,820,t,.03,.16,.28,o);this.hiss('bandpass',3300,1900,3,t,.03,.5,.28,o)}
  bleat(v=1){const t=this.c.currentTime,o=this.out(1.5*v,.5),f=rnd(430,330);for(let i=0;i<7;i++)this.voice(f*(1-i*.02),f*.93,t+i*.075,.085,[820,1750],.6,o)}
  bonk(){const t=this.c.currentTime,o=this.out(.9,.3);this.tone('sine',420,130,t,.001,.9,.16,o);this.tone('square',180,70,t,.001,.2,.1,o);this.hiss('lowpass',1500,200,.7,t,.001,.6,.08,o)}
  boing(v=1,m=1){const t=this.c.currentTime,o=this.out(.5*v,.35),f=rnd(330,150)*m,q=this.c.createOscillator(),g=this.c.createGain(),l=this.c.createOscillator(),lg=this.c.createGain();q.type='triangle';q.frequency.setValueAtTime(f,t);q.frequency.exponentialRampToValueAtTime(f*2.1,t+.28);l.frequency.setValueAtTime(34,t);l.frequency.linearRampToValueAtTime(16,t+.3);lg.gain.value=f*.4;l.connect(lg).connect(q.frequency);this.env(g,t,.004,.8,.3);q.connect(g).connect(o);q.start(t);l.start(t);q.stop(t+.35);l.stop(t+.35)}
  squish(){const t=this.c.currentTime,o=this.out(1.1,.2);this.hiss('bandpass',420,1700,3,t,.02,.9,.16,o);this.hiss('bandpass',1500,260,4,t+.1,.01,.9,.18,o);this.tone('sine',190,45,t,.004,.9,.25,o)}
  pop(){const t=this.c.currentTime,o=this.out(1,.5);this.tone('sine',180,1150,t,.002,.8,.08,o);this.hiss('highpass',1500,3500,.6,t,.001,.7,.12,o)} flick(){const t=this.c.currentTime,o=this.out(1,.4);this.hiss('bandpass',900,3800,1.5,t,.03,.5,.06,o);this.tone('square',900,260,t+.06,.001,.4,.05,o)}
  ow(v=1){const t=this.c.currentTime,o=this.out(1.3*v,.4),f=rnd(175,130);this.voice(f*1.25,f*.95,t,.14,[780,1250],.7,o);this.voice(f,f*.62,t+.1,.24,[430,800],.6,o)}
  grunt(){const t=this.c.currentTime,o=this.out(1.1,.4);this.voice(120,96,t,.45,[480,1050],.6,o);this.voice(126,88,t+.62,.55,[520,1000],.6,o)} roar0(){this.roar(2,.4);this.drum(this.c.currentTime,.8)}
  victory(){this.eerieCheer(1.3);setTimeout(()=>this.eerieCheer(1.1),1500);setTimeout(()=>this.eerieCheer(.9),3600);const n=[[220,277,330],[247,294,370],[277,330,440],[330,415,494,659]];n.forEach((x,i)=>setTimeout(()=>this.horn(x,i===3?3.2:.5,.42),[0,330,660,1000][i]));this.roar(6,.8);setTimeout(()=>this.roar(5,.6),1600)}
  defeat(){this.boo(.9);setTimeout(()=>this.hissing(1.1),700);const t=this.c.currentTime,o=this.out(.7,1);for(const m of[1,1.48,2.02,2.74,3.9])this.tone('sine',62*m,61*m,t,.004,.5/m,5/m+1,o);this.horn([73.4,87.3,110],3,.35);this.hiss('bandpass',700,250,1,t+.3,.5,.5,2.5,o)}
}
