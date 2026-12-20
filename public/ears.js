// Passes microphone samples to the page in small blocks.
registerProcessor('ears',class extends AudioWorkletProcessor{constructor(){super();this.b=new Float32Array(800);this.n=0}process(i){const c=i[0][0];if(c)for(const v of c){this.b[this.n++]=v;if(this.n===800){this.port.postMessage(this.b.slice());this.n=0}}return true}});
