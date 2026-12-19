// Dev helpers for the Sisyphus run. In the console:
//   const B=await import('/tools/run-bot.js'); B.bot(__g.run)   plays the live run perfectly
//   B.simulate(__g.run,50)                                       fast-forwards 50 random courses and counts the bot's hits
export function brain(run,react=.42){const acted=new Set();return()=>{const next=run.list.filter(o=>!o.done&&o.t>run.t-.02).sort((a,b)=>a.t-b.t)[0];if(!next)return;
  const group=run.list.filter(o=>Math.abs(o.t-next.t)<.3),at=l=>group.filter(o=>o.lane===l),cost=l=>at(l).some(o=>o.type==='spear')?99:at(l).length*2+Math.abs(l-run.h.lane),best=[-1,0,1].sort((a,b)=>cost(a)-cost(b))[0];
  if(next.t-run.t<react+.25&&best!==run.h.lane)run.press(best<run.h.lane?'l':'r');const o=at(run.h.lane)[0];if(!o||acted.has(o))return;const e=o.t-run.t;
  if(o.type==='owl'&&!o.dive&&e<.2){acted.add(o);run.press('d')}else if((o.type==='root'||o.type==='goat'||o.dive)&&e<.3){acted.add(o);run.press('u')}}}
export function bot(run){const step=brain(run),id=setInterval(()=>{if(run.phase==='run')step();else if(run.phase!=='intro')clearInterval(id)},8)}
export function simulate(run,n=50,idle=false,level='medium'){run.setLevel(level);const{win,smush,bonk}=run,snd=run.snd.play,out={wins:0,hits:[],survived:[]};run.snd.play=()=>{};run.win=()=>{run.phase='x';out.wins++};run.smush=()=>{run.phase='x';out.survived.push(+run.t.toFixed(1))};run.bonk=o=>{if(!idle)out.hits.push([o.type,o.lane,+o.t.toFixed(2)]);bonk.call(run,o)};
  const clock=run.A.time,t0=clock.value;try{for(let i=0;i<n;i++){run.reset();run.phase='run';run.list=run.course();const step=brain(run);while(run.phase==='run'){clock.value+=1/60;if(!idle)step();run.update(1/60)}}}finally{clock.value=t0;run.snd.play=snd;delete run.win;delete run.smush;delete run.bonk;run.stop()}return out}
