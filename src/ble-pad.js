// The Switch 2 Pro Controller over Bluetooth, straight from the page (Chrome's Web Bluetooth).
// macOS cannot pair this controller itself, so the game reads its input reports and dresses them up as an ordinary
// standard-mapped gamepad that pad.js already understands. X and Y keep the letters printed on the controller.
// Protocol notes come from the open-source procon2-mac and switch2bridge-macos projects; firmware revisions differ,
// so both report layouts they describe are understood here.
const SVC_A='ab7de9be-89fe-49ad-828f-118f09df7fd0',IN_A='ab7de9be-89fe-49ad-828f-118f09df7fd2',CMD_A='649d4ac9-8eb7-4e6c-af44-1ea54fe5f005',
  SVC_B='7492866c-ec3e-4619-8258-32755ffcc0f0',IN_B='7492866c-ec3e-4619-8258-32755ffcc0f9';
const NAMES=['B','A','X','Y','L','R','ZL','ZR','−','+','LS','RS','up','down','left','right','home'];
const stick=(lo,mid,hi)=>[lo|(mid&15)<<8,mid>>4|hi<<4].map(v=>Math.max(-1,Math.min(1,(v-2048)/1600)));

/** Layout A (procon2-mac): buttons are a little-endian 32-bit field at 4–7, sticks packed at 10–15. */
function layoutA(d){const b=d.getUint32(4,true),on=i=>!!(b>>i&1),u=i=>d.getUint8(i);
  return{btn:[on(2),on(3),on(1),on(0),on(22),on(6),on(23),on(7),on(8),on(9),on(11),on(10),on(17),on(16),on(19),on(18),on(12)],L:stick(u(10),u(11),u(12)),R:stick(u(13),u(14),u(15))}}
/** Layout B (switch2bridge): buttons in bytes 2–4, sticks packed at 5–10. */
function layoutB(d){const u=i=>d.getUint8(i),b2=u(2),b3=u(3),b4=u(4),on=(x,m)=>!!(x&m);
  return{btn:[on(b2,1),on(b2,2),on(b2,8),on(b2,4),on(b3,16),on(b2,16),on(b3,32),on(b2,32),on(b3,64),on(b2,64),on(b3,128),on(b2,128),on(b3,8),on(b3,1),on(b3,4),on(b3,2),on(b4,1)],L:stick(u(5),u(6),u(7)),R:stick(u(8),u(9),u(10))}}

export class BlePad{
  /** `on(state, text)` hears about connecting / connected / lost / off. */
  constructor(on){this.on=on;this.dev=null;this.pad=null;this.state='off';this.count=0}
  get supported(){return !!navigator.bluetooth?.requestDevice}
  set(s,t){this.state=s;this.on?.(s,t)}
  /** Must run inside a click: Chrome shows its device list. */
  async connect(){if(!this.supported)return this.set('off','This browser has no Bluetooth: use Chrome');
    let dev;try{dev=await navigator.bluetooth.requestDevice({filters:[{manufacturerData:[{companyIdentifier:0x0553}]},{manufacturerData:[{companyIdentifier:0x057e}]},{namePrefix:'Pro Controller'},{namePrefix:'Nintendo'}],optionalServices:[SVC_A,SVC_B]})}
    catch(e){return this.set('off',e.name==='NotFoundError'?'':'Bluetooth: '+e.message)} // NotFoundError = the list was closed
    this.adopt(dev);return this.link()}
  /** A controller chosen on an earlier visit, if Chrome remembers it (needs Chrome's newer Bluetooth permissions). */
  async resume(){if(!navigator.bluetooth?.getDevices)return;try{const[dev]=await navigator.bluetooth.getDevices();if(dev){this.adopt(dev);await this.link(true)}}catch{}}
  adopt(dev){if(this.dev===dev)return;this.dev=dev;dev.addEventListener('gattserverdisconnected',()=>{this.pad=null;if(this.state==='on'){this.set('lost','Controller disconnected, reconnecting…');this.retry()}})}
  async retry(){for(let i=0;i<8&&this.state==='lost';i++){await new Promise(r=>setTimeout(r,1500));if(await this.link(true))return}if(this.state==='lost')this.set('off','Controller lost: press Connect again')}
  async link(quiet){this.set('connecting',quiet?'':'Connecting to the controller…');
    try{const g=await this.dev.gatt.connect();let input=null,layout=null,cmd=null;
      for(const s of[SVC_A,SVC_B]){let svc;try{svc=await g.getPrimaryService(s)}catch{continue}const chars=await svc.getCharacteristics();
        const known=chars.find(c=>c.uuid===IN_A||c.uuid===IN_B);if(known&&!input){input=known;layout=known.uuid===IN_A?layoutA:layoutB}
        cmd??=chars.find(c=>c.uuid===CMD_A);if(!input){const any=chars.find(c=>c.properties.notify);if(any){input=any;layout=null}}}
      if(!input)throw new Error('no input channel found');
      input.addEventListener('characteristicvaluechanged',e=>this.report(e.target.value,layout));await input.startNotifications();
      // player-1 light, so the controller stops flashing (BlueRetro's SET_LED); harmless if ignored
      try{await cmd?.writeValueWithoutResponse(new Uint8Array([9,0x91,1,7,0,8,0,0,1,0,0,0,0,0,0,0]))}catch{}
      this.set('on','Controller connected!');return true}
    catch(e){if(!quiet)this.set('off','Could not connect: '+e.message);else if(this.state!=='lost')this.set('off','');return false}}
  report(d,layout){if(d.byteLength<11)return;this.count++;
    // an unknown channel: long reports have been layout A, short ones layout B
    const r=(layout??(d.byteLength>=16?layoutA:layoutB))(d);
    this.pad={id:'Switch 2 Pro Controller Bluetooth (Vendor: 057e Product: 2069)',index:99,mapping:'standard',connected:true,
      buttons:r.btn.map(pressed=>({pressed,value:+pressed})),axes:[r.L[0],-r.L[1],r.R[0],-r.R[1]]};
    if(this.debug)console.log([...new Uint8Array(d.buffer)].map(x=>x.toString(16).padStart(2,'0')).join(' '),NAMES.filter((_,i)=>r.btn[i]).join(' '),this.pad.axes.map(a=>a.toFixed(2)).join(' '))}
}
