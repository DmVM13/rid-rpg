// JSON handoff for a native map. Town, act and region are distinct fields.
import {worlds,load,read} from './load.mjs';
import {roads} from '../reader/route.mjs';
import {shop} from '../reader/market.mjs';
import {writeFileSync,mkdirSync,readFileSync} from 'node:fs';
import {dirname} from 'node:path';
const out=process.argv[2]||'dist/world-map.json';
const loc=process.argv[3]?JSON.parse(readFileSync(process.argv[3],'utf8')):{};
const grid=JSON.parse(read('client/art/maps/layout.json'));
const common=['tonic','stimulant','ward','ration','coat','mirror'];
const regional=['weapon','armour','charm','material','special','commission'];
const products={tonic:'Healing potion',stimulant:'Vigour potion',ward:'Binding ward',ration:'Travel ration',
  coat:'Wayfarer coat',mirror:'Bronze mirror',ink:'Memory ink'};
const services=['Provisions','Smithy','Curios','Workshop','Relics'];
const tr=k=>loc.labels?.[k]??k;
const slot=(sheet,col,row)=>({sheet,col,row});
const districts=worlds.map((id,i)=>{
  const s={...load(id).story,...loc.worlds?.[id]};
  const series=1+Math.floor(i/4),row=i%4;
  const inventory=Object.entries(shop).map(([key,[town,silver]])=>{
    const col=regional.indexOf(key),n=common.indexOf(key);
    const item=products[key]?tr(products[key]):col<4?s.wares[col]:s[key].name;
    const sprite=n>=0?slot('goods',n%3,Math.floor(n/3)):col>=0?slot('gear'+series,col,row):null;
    if(!item||(!sprite&&key!=='ink'))throw Error(id+' '+key);
    return {key,item,town,silver,sprite};
  });
  const towns=s.cities.map((name,j)=>{
    const town=j+1,npc=s.house.npcs[j],a=s.acts[j];
    return {town,name,pinPercent:grid.towns[id][j],description:s.landmarks[j],service:tr(services[j]),
      host:{id:npc.id,name:npc.name,role:npc.role,dialogue:npc.line,portrait:slot('merchants'+series,j,row)},
      act:{number:town,title:a.title,hero:a.name,bossId:a.boss,bossName:s.creatures[a.boss]},
      roadsTo:roads.filter(r=>r.includes(town)).flat().filter(n=>n!==town),
      encounters:s.house.enemies.filter(e=>e.town===town).map(e=>({id:e.id,name:e.name})),
      inventory:inventory.filter(v=>v.town===town)};
  });
  return {id,area:s.area,threshold:s.gate,art:id+'.webp',towns};
});
const {towns,...sheets}=grid;
const data={version:1,language:loc.lang??'en',canvas:[1536,1024],origin:'top-left',
  pinUnits:'percent',spriteIndexBase:0,townIndexBase:1,sheets,roads,districts};
mkdirSync(dirname(out),{recursive:true});
writeFileSync(out,JSON.stringify(data,null,2)+'\n');
