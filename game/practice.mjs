import {startDuel} from './duel.mjs';
import {beginRoad} from './road.mjs';

export function rehearsal(world,slot,visit=0){
  const p=world.figures[slot];
  if(!p.acts)return beginRoad(p.kind);
  const act=p.acts[visit],role=world.acts[act-1].role;
  const previous=world.acts[act-2]?.role??null;
  const weapon={level:3,branch:'A'},armour={level:3,branch:'A'},charm={level:3,branch:'A'};
  return startDuel(world,{act,role,teacher:previous,calls:previous===null?[]:[{id:act-1,role:previous}],
    inventory:{weapon,armour,charm,tonic:2},slots:{body:'armour',sign:'charm'}});
}
