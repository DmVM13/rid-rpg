// A field chapter can be interrupted by succession. Every finding belongs to the family.
export const GUARDIANS={
  sla: {"right":1,"pattern":[null,"HLEFB","BEHF"],"break":["guard","cut"]},
  nor: {"right":2,"pattern":[null,"LHVBE","HFEV"],"break":["focus","spell"]},
  gre: {"right":0,"pattern":[null,"VFLHB","EHBV"],"break":["guard","spell"]},
  egy: {"right":2,"pattern":[null,"BHFLV","VHBE"],"break":["focus","cut"]},
  jap: {"right":0,"pattern":[null,"FHBEV","HEVF"],"break":["guard","spell"]},
  cel: {"right":1,"pattern":[null,"ELVHB","BFHE"],"break":["focus","cut"]},
  azt: {"right":1,"pattern":[null,"VBELH","FEHV"],"break":["guard","cut"]},
  chi: {"right":2,"pattern":[null,"BEVHF","HVBH"],"break":["focus","spell"]}
};
const interiorCommands=['enter','outside','witness','inscription','ringBell','challenge','bequest'];
export function isInteriorCommand(type){return interiorCommands.includes(type);}
function checkDepths(ok){if(!ok)throw Error('That action is unavailable here.');}
export function hostGift(line,town,count=1){
  const inventory={...line.inventory},extra={};
  if(town===2)extra.materials=line.materials+count;
  else if(town===4)extra.money=line.money+4*count;
  else{
    const item={1:'ration',3:'stimulant',5:'ink'}[town];
    inventory[item]=(inventory[item]??0)+count;
  }
  return {...line,...extra,inventory};
}
export function depthAction(s,story,c,begin,keeper){
  const {line,inside}=s;
  const d={clues:[],...s.depths};
  const profile=GUARDIANS[story.id];
  if(c.type==='enter'){
    checkDepths(!inside&&['house','vault'].includes(c.kind)&&c.town===line.town&&
      (c.kind==='house'||line.town===1)&&Number.isFinite(c.x)&&Number.isFinite(c.y)&&
      c.x>=0&&c.x<4224&&c.y>=0&&c.y<3168);
    return {...s,inside:{kind:c.kind,town:c.town,x:c.x,y:c.y,entered:s.rev+1}};
  }
  checkDepths(inside);
  if(c.type==='outside')return {...s,inside:null};
  if(c.type==='witness'){
    const town=inside.town,seen=s.witnesses??[];
    checkDepths(inside.kind==='house'&&!seen.includes(town));
    checkDepths(c.defer===undefined||typeof c.defer==='boolean');
    const next={...s,witnesses:[...seen,town]};
    if(c.defer)return {...next,parcels:{...s.parcels,[town]:keeper.id}};
    return {...next,line:hostGift(line,town)};
  }
  checkDepths(inside.kind==='vault');
  if(c.type==='inscription'){
    checkDepths([0,1].includes(c.slot)&&!d.clues.includes(c.slot));
    return {...s,depths:{...d,clues:[...d.clues,c.slot]}};
  }
  if(c.type==='ringBell'){
    checkDepths(d.clues.length===2&&!d.solved&&[0,1,2].includes(c.option));
    const solved=c.option===profile.right;
    return {...s,depths:{...d,solved,wrong:!solved}};
  }
  if(c.type==='challenge'){
    checkDepths(d.solved&&!d.cleared);
    const b=begin();
    return {...s,mode:'vault',fight:{...b,boss:story.id+'.guardian',guardian:profile,foe:146,total:146,light:11,heavy:29}};
  }
  checkDepths(c.type==='bequest'&&d.cleared&&d.option==null&&[0,1].includes(c.option));
  return {...s,depths:{...d,option:c.option,founder:keeper.id}};
}
export function freeGuardian(s,turns){
  // A guardian never closes the watch. The three provisions use the normal victory cost.
  const inventory={...s.line.inventory},b=s.fight;
  if(b.drinks)inventory.tonic-=b.drinks;
  if(b.boosts)inventory.stimulant-=b.boosts;
  if(b.wardUsed)inventory.ward--;
  return {...s,fight:null,mode:null,depths:{...s.depths,cleared:s.history.length+1},
    line:{...s.line,inventory,money:s.line.money+12,materials:s.line.materials+1},
    result:{type:'vault',turns}};
}
