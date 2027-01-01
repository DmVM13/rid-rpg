import { pathToFileURL } from 'node:url';
import { load,worlds } from '../tools/load.mjs';
import { createGame,command } from '../game/campaign.mjs';
import { answer,startDuel,canAct,intent,advance } from '../game/duel.mjs';

export function choices(b) {
  const basic=['cut','spell','guard','focus'].filter(k=>canAct(b,k)).map(key=>({key}));
  const dead=b.calls.filter(p=>canAct(b,'call',p.id)).map(p=>({key:'call',who:p.id}));
  return [...basic,...dead];
}
// One-turn forecast policy. No consumables, unseen future moves, revives or save-scumming.
export function pick(b,policy='read'){
  if(policy==='tap') return {key:'cut'};
  if(policy==='routine') return {key:intent(b).code==='H'?'guard':canAct(b,'spell')?'spell':'cut'};
  let best,top=-Infinity;
  for(const move of choices(b)){
    const n=advance(b,move.key,move.who);
    const [lead,finish]=answer(b);
    const prepare=b.knot && move.key===lead && b.last!==lead && (finish!=='spell'||canAct(n,'spell'));
    const score=n.status==='won'?1e5+n.hp:n.status==='lost'?-1e5:
      b.foe-n.foe + 1.36*(n.hp-b.hp) + 2.3*n.energy + 12*n.open + 0.2*n.shield + 15*prepare;
    if(score>top){top=score;best=move;}
  }
  return best;
}
export function drill(start,policy){
  let b=start;
  while(b.status==='playing'){
    const {key,who}=pick(b,policy); b=advance(b,key,who);
  }
  return {win:Number(b.status==='won'),turns:b.turn-1,remaining:b.foe};
}
export function grid(){
  const out=[];
  for(const w of worlds) {
    const {story}=load(w);
    for(let role=0;role<8;role++) for(let act=1;act<=5;act++) {
      for(const policy of ['tap','routine','read']){
        out.push({w,role,act,policy,...drill(startDuel(story,{role,act}),policy)});
      }
    }
  }
  return out;
}
// Only mandatory income. Every transaction passes through the same commands as the client.
export function path(book,count=5){
  let s=createGame(book);
  const steps=[],costs=[];
  function run(type,extra={}){
    const c={type,...extra,rev:s.rev};
    s=command(s,book,c); steps.push(c);
  }
  const town=n=>run('travel',{town:n});
  const kit=(key,branch)=>run('upgrade',{key,branch});
  const buyItem=key=>run('buy',{key});
  const home=()=>town(s.line.keeper);
  town(2); buyItem('weapon'); home();
  for(let i=1;i<=count;i++){
    if(i===2){buyItem('armour');kit('weapon');}
    if(i===3){town(2);kit('weapon');buyItem('charm');home();}
    if(i===4){town(3);town(2);buyItem('material');kit('weapon','A');town(3);home();}
    if(i===5){town(2);buyItem('material');kit('armour');kit('armour');home();}
    if(i===6){town(2);kit('charm');kit('charm');home();}
    if(i===7){buyItem('material');buyItem('material');kit('armour','A');}
    if(i===8){town(2);buyItem('material');kit('charm','A');home();}
    if(i>5) run('ally',{index:1});
    run('seek');
    while(s.fight) run('play',pick(s.fight));
    if(!s.pending) return {s,failed:i,steps,costs};
    costs.push(s.line.money);
    run('inherit',{id:s.history.at(-1).id});
  }
  return {s,steps,costs,failed:null};
}
export function report(){
  const all=grid(),tables={};
  for(const key of ['policy','act','w']) {
    tables[key]={};
    for(const v of new Set(all.map(r=>r[key]))){
      const rows=all.filter(r=>r[key]===v && (key==='policy'||r.policy==='read'));
      const wins=rows.reduce((sum,r)=>sum+r.win,0);
      const turns=rows.reduce((sum,r)=>sum+r.turns,0);
      tables[key][v]={wins,of:rows.length,meanTurns:+(turns/rows.length).toFixed(2)};
    }
  }
  const journeys=worlds.map(w=>{
    const {s,failed,costs}=path(load(w));
    return {w,failed,costs,turns:s.history.map(h=>h.turns)};
  });
  return {runs:all.length, ...tables, journeys};
}
if(process.argv[1] && import.meta.url===pathToFileURL(process.argv[1]).href)
  console.log(JSON.stringify(report(),null,2));
