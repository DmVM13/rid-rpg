// Equipment and purchases persist across eras. Only the campaign can award a seal.
export const shop = {
  ration:[1,8], tonic:[1,16], stimulant:[1,12], ward:[1,28],
  material:[2,9], weapon:[2,48], armour:[2,42], charm:[2,36],
  coat:[3,58], mirror:[3,64], ink:[3,18], special:[3,22], commission:[4,38]
};
const unique = new Set(['weapon','armour','charm','coat','mirror','special','commission']);
const limits = {weapon:3,armour:3,charm:3,coat:2};
const steps = [[18,1,0],[32,2,0],[55,3,1]];
function spend(s,money,materials=0,seals=0) {
  if(s.money<money||s.materials<materials||s.seals<seals) throw new Error('Insufficient resources');
  return {...s,money:s.money-money,materials:s.materials-materials,seals:s.seals-seals};
}
export function buy(s,key) {
  if(!Object.hasOwn(shop,key)||shop[key][0]!==s.town) throw new Error('Wrong market');
  const inventory={...s.inventory};
  if(unique.has(key)&&inventory[key]) throw new Error('Already owned');
  const next=spend(s,shop[key][1]);
  if(key==='material')return {...next,materials:next.materials+1};
  inventory[key]=unique.has(key)?{level:0}:(inventory[key]||0)+1;
  return {...next,inventory};
}
export function upgrade(s,key,branch) {
  const item=s.inventory?.[key];
  if(s.town!==2||!Object.hasOwn(limits,key)||!item||item.level>=limits[key])throw new Error('Upgrade unavailable');
  if(item.level===2&&!['A','B'].includes(branch))throw new Error('Choose one branch');
  const next=spend(s,...steps[item.level]);
  const result={level:item.level+1};
  if(result.level===3)result.branch=branch;
  return {...next,inventory:{...s.inventory,[key]:result}};
}
export function refit(s,key) {
  const item=s.inventory?.[key];
  if(s.town!==4||item?.level!==3)throw new Error('Tier three gear required at the refitter');
  return {...spend(s,20),inventory:{...s.inventory,[key]:{...item,branch:item.branch==='A'?'B':'A'}}};
}
export function restore(s,boss) {
  if(s.town!==5||!s.relics.includes(boss)||s.restored?.includes(boss))throw new Error('Restore a unique relic once');
  return {...spend(s,24,2),restored:[...(s.restored||[]),boss]};
}
export function recycle(s,key,mode) {
  if(!Object.hasOwn(limits,key)||!s.inventory?.[key]||!['sell','salvage'].includes(mode))throw new Error('Cannot recycle');
  const inventory={...s.inventory},level=inventory[key].level;
  delete inventory[key];
  if(mode==='sell')return {...s,inventory,money:s.money+Math.floor(shop[key][1]/2)};
  const mats=steps.slice(0,level).reduce((n,v)=>n+v[1],0);
  return {...s,inventory,materials:s.materials+Math.floor(mats/2),seals:s.seals+Number(level===3)};
}

// The travel tool stays in the family. No combat reward or era change is issued here.
export function investigate(s,story) {
  const item=s.inventory?.commission;
  if(!item||!s.inventory.special||story.id!==s.world) throw new Error('Bring both local pieces');
  const step=story.commission.trail[item.level];
  if(!step||step.town!==s.town||step.era!==s.era) throw new Error('No new clue here');
  const level=item.level+1;
  const state={...s,inventory:{...s.inventory,commission:{level}}};
  return {state,scene:step.scene,value:story.commission.values[level]};
}
