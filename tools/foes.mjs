import {load, read} from './load.mjs';

// Join by roster key. Town IDs and acts are one-based. Tiles are zero-based.
export function bestiary(id) {
  const {story:s,lore}=load(id);
  const extra=JSON.parse(read('story/foes/'+id+'.json'));
  const figures=s.roster.map((key,i)=>{
    const base={key,name:s.creatures[key],...extra[key]};
    if(i<6){
      const road=s.house.enemies.find(e=>e.id===key);
      return {...road,...base,kind:s.tells[i]};
    }
    const [origin,first,second,returnScene,tell]=s.bossStories[i-6];
    const acts=s.acts.flatMap((act,j)=>act.boss===key?[j+1]:[]);
    const {before,after}=lore.boss[key];
    return {...base,origin,first,second,returnScene,tell,acts,relic:s.relics[i-6],
      appearance:lore.cr[key].x[1],reason:lore.cr[key].why[1],
      before:before[1].replace(/^[“]|[”]$/g,''),after:after[1].replace(/^[“]|[”]$/g,'')};
  });
  return {id,area:s.area,gate:s.gate,cities:s.cities,figures,base:s.base,commission:{values:s.commission.values},
    acts:s.acts.map(({name,boss,city},i)=>({name,boss,city,role:s.cast[i].role}))};
}
