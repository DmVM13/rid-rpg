// Town and historical era are independent. Replays never pay a second victory prize.
export const roads = [[1,2],[2,3],[3,4],[4,5],[5,1],[1,3],[2,5]];
export const rewards = [80,105,135,165,205];
export const materials = [1,2,2,2,3];

export function newLine(world) {
  return {world,town:1,era:1,keeper:1,cycle:1,money:50,materials:0,seals:0,flags:{},done:{},relics:[],victories:[]};
}
function valid(v) { return Number.isInteger(v) && v>=1 && v<=5; }
export function travel(s, town, era=s.era) {
  if(!valid(town)||!valid(era)) throw new RangeError('Use a town and era from 1 to 5');
  if(town!==s.town && !roads.some(edge => edge.includes(s.town)&&edge.includes(town)))
    throw new Error('Take an adjoining road');
  return {...s,town,era};
}
export function available(s, lore) {
  return lore.ev.filter(e=>e.w===s.world&&!Object.hasOwn(s.done,e.i)&&s.era>=e.mg&&(!e.q||e.q(s.flags)));
}
export function decide(s,lore,id,option) {
  const e=available(s,lore).find(v=>v.i===id);
  if (!e || ![0,1].includes(option)) throw new Error('Unavailable choice');
  const [,result,fx]=e.c[option];
  const {fl,...effects}=fx;
  const flags=fl?{...s.flags,[fl]:true}:s.flags;
  return {state:{...s,flags,done:{...s.done,[id]:option}},result:result[1],effects};
}
export function resolveVictory(s,{story,lore}) {
  if(story.id!==s.world||s.town!==s.era) throw new Error('Seek this era’s boss in its home town');
  const act=story.acts[s.era-1];
  if(s.era!==s.keeper || s.victories.includes(s.era)){
    const past=s.victories.includes(s.era);
    return {state:s,kind:past?'memory':'preview',death:false,prize:null,
      text:past ? (lore.tn[s.era-1]?.[1] ?? story.reveal) : lore.cr[act.boss].x[1]};
  }
  const i=s.era-1;
  const prize=s.relics.includes(act.boss)?null:act.boss;
  const heir=Math.min(5,s.keeper+1);
  const state={...s,keeper:heir,era:heir,money:s.money+rewards[i],
    materials:s.materials+materials[i],seals:s.seals+Number(i>=2),
    victories:[...s.victories,s.era],relics:prize?[...s.relics,prize]:s.relics};
  return {state,kind:'succession',death:true,prize,text:lore.boss[act.boss].after[1],ending:act.ending};
}
export function nextCycle(s) {
  if (s.victories.length!==5) throw new Error('Finish this line first');
  return {...s,keeper:1,era:1,cycle:s.cycle+1,victories:[]};
}
