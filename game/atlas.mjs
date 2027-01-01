// Map travel and regional contracts. All indices here are one-based except a road's roster slot.
import {roads,travel} from '../reader/route.mjs';
import {beginRoad,takeRoad} from './road.mjs';

export const supplies=['stimulant','ward','ration','ink'];
export function routeTo(from,to) {
  const valid=v=>Number.isInteger(v)&&v>=1&&v<=5;
  if(!valid(from)||!valid(to))throw Error('Unknown town');
  const queue=[[from]],seen=new Set([from]);
  while(queue.length) {
    const path=queue.shift(),here=path.at(-1);
    if(here===to)return path;
    for(const pair of roads)if(pair.includes(here)){
      const next=pair.find(v=>v!==here);
      if(!seen.has(next)){queue.push([...path,next]);seen.add(next);}
    }
  }
  throw Error('Broken road');
}
export function walk(line,town,era=line.era) {
  const plan=routeTo(line.town,town);
  return plan.slice(1).reduce((l,t)=>travel(l,t,era),travel(line,line.town,era));
}
export function mapAction(s,story,c){
  const l=s.line;
  if(s.road){
    if(c.type==='withdraw')return {...s,road:null,result:null};
    if(c.type!=='step')throw Error('Finish the road first');
    const road=takeRoad(s.road,c.key);
    if(road.status==='playing')return {...s,road};
    const id=story.roster[road.slot];
    if(road.status==='lost')return {...s,road:null,result:{type:'road',id,outcome:'lost',silver:0}};
    const discovery=!(s.sightings?.[id]),delivery=s.contract?.to===l.town;
    const outcome=road.status, silver=8*discovery+6*delivery;
    const sightings={...s.sightings,[id]:outcome==='peace'||s.sightings?.[id]==='peace'?'peace':'won'};
    const inventory={...l.inventory};
    if(road.meal)inventory.ration--;
    return {...s,line:{...l,inventory,money:l.money+silver},road:null,sightings,
      contract:delivery?null:s.contract,deliveries:(s.deliveries||0)+Number(delivery),
      result:{type:'road',id,outcome,silver,delivery}};
  }
  switch(c.type){
    case 'recall':{
      const keeper=s.history.find(a=>a.id===c.id);
      if(!keeper||!(l.inventory.ink>0)||s.records[keeper.act]||s.readings?.[keeper.act])
        throw Error('Choose an unread memory');
      const inventory={...l.inventory,ink:l.inventory.ink-1};
      return {...s,line:{...l,inventory},readings:{...s.readings,[keeper.act]:true}};
    }
    case 'walk':return {...s,line:walk(l,c.town,c.era)};
    case 'contract':{
      if(s.contract||routeTo(l.town,c.town).length<3)throw Error('Select a nonadjacent town');
      return {...s,contract:{from:l.town,to:c.town}};
    }
    case 'cancelDelivery':return {...s,contract:null};
    case 'scout':{
      const info=story.house.enemies[c.slot];
      if(!Number.isInteger(c.slot)||!info||info.town!==l.town)throw Error('Wrong trail');
      const meal=!!c.meal;
      if(meal&&!(l.inventory.ration>0))throw Error('Out of rations');
      const road=beginRoad(story.tells[c.slot]);
      if(meal){road.max+=12;road.hp+=12;}
      return {...s,road:{...road,slot:c.slot,meal}};
    }
    default:throw Error('Unknown atlas action');
  }
}
