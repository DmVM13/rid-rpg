import { hostGift, depthAction, isInteriorCommand, freeGuardian } from './depths.mjs';
import { mapAction,supplies } from './atlas.mjs';
import { claimants, keeperPage, personalMove, rememberHome, household, stewardFor } from './house.mjs';
import { dedicate } from './archive.mjs';
import { newLine,travel,decide,resolveVictory,nextCycle } from '../reader/route.mjs';
import { buy,upgrade,refit,recycle,investigate,restore } from '../reader/market.mjs';
import { advance,startDuel } from './duel.mjs';
import { SCARS, SIGNS } from './rules.mjs';

export const EDITION='rid.watch.1';
export const SALE = ['material','weapon','armour','charm','coat','mirror','special','commission','tonic'];
export const ROMAN=['I','II','III','IV','V'];
export function requireRule(ok,reason) { if(!ok) throw new Error(reason); }

export function createGame({story}) {
  return {
    edition:EDITION, rev:0, line:{...newLine(story.id),inventory:{},slots:{}},
    history:[], journal:[], lesson:null, alliance:null, boon:{}, records:{}, badges:[],
    fight:null, mode:null, result:null, pending:false, report:'', firstCall:false, dedication:null
  };
}
// Absolute generation never wraps. Portrait templates may recur without reusing an ancestor ID.
export function living(s,story) {
  const index=s.history.length;
  if(s.claim)return {...s.claim,id:index+1,parent:index,cycle:s.line.cycle,act:s.line.keeper};
  const names=story.acts.map(a=>a.name);
  const cast=[...names,...story.cast.filter(v=>!names.includes(v.name)).map(v=>v.name)];
  const portrait=story.cast.findIndex(c=>c.name===cast[index%cast.length]);
  const original=story.cast[portrait];
  return {id:index+1, name:original.name+(index>=8?' · '+(index+1):''), portrait,
    role:original.role, parent:index||null, cycle:s.line.cycle,act:s.line.keeper};
}
export function heirloom(s,story) {
  return {id:story.id+'-hilt', name:story.wares[0], level:s.line.inventory.weapon?.level??null,
    owners:[...s.history.map(h=>({id:h.id,name:h.name,mark:h.boss,level:h.blade})),
      {...living(s,story),mark:null,level:s.line.inventory.weapon?.level??null}], legendary:s.history.length>=6};
}
export function destination(line,to) {
  return line.victories.includes(to)?'memory':line.keeper===to?'watch':'preview';
}
function expedition(s,story,cmd){
  const l=s.line;
  const archived=cmd.memory==null?null:s.history.find(h=>h.id===cmd.memory);
  requireRule(archived || cmd.memory==null,'Unknown ancestor');
  const act=archived?.act??l.era;
  const mode=archived?'memory':destination(l,act);
  requireRule(archived||l.town===l.era,'Visit the marked town first');
  const scar=cmd.scar??null;
  requireRule(scar===null||(mode==='memory'&&Number.isInteger(scar)&&SCARS[scar]),'Oaths are for memories');
  const fight=prepareDuel(s,story,cmd,act,scar);
  return {...s,fight,mode,result:null,report:''};
}
// Guardians and watches share the equipment, bonds and ancestry of the active keeper.
function prepareDuel(s,story,cmd,act,scar){
  const l=s.line;
  const teacher=s.history.find(h=>h.id===s.lesson)?.role??null;
  const steward=stewardFor(s,cmd);
  const training=steward?null:personalMove(keeperPage(story,s.history.length+1),s.personal);
  const fight=startDuel(story,{
    act,cycle:l.cycle,role:steward?.role??living(s,story).role,training,teacher,ally:s.alliance,scar,
    calls:s.history,slots:l.slots,inventory:l.inventory,boon:s.boon
  });
  if(steward)fight.steward=steward;
  return fight;
}
function conclude(s,book,fight) {
  const {story,lore}=book;
  const closed={...s,fight:null,mode:null};
  if(fight.status==='lost') return {...closed,result:{type:'lost',turns:fight.turn-1}};
  if(s.mode==='vault')return freeGuardian({...s,fight},fight.turn-1);
  const act=fight.act, key=fight.boss;
  if(s.mode!=='watch'){
    const past=s.mode==='memory';
    const text=past ? lore.tn[act-1]?.[1]??story.reveal : lore.cr[key].x[1];
    const records={...s.records},badges=[...s.badges];
    if(past) {
      records[act]=text;
      if(fight.scar!==null) {
        const id=act+'/'+fight.scar;
        if(!badges.includes(id)) badges.push(id);
      }
    }
    return {...closed,records,badges,result:{type:s.mode,text,act,scar:fight.scar}};
  }
  const v=resolveVictory(s.line,book);
  requireRule(v.death && v.kind==='succession','Unauthorised lineage change');
  const member=living(s,story);
  const deeds=[];
  if(fight.hasMark) deeds.push(SIGNS[story.id][0]);
  if(fight.used.length) deeds.push('Answered call');
  if(!fight.drinks&&!fight.boosts) deeds.push('Dry flask');
  if(fight.turn<=8) deeds.push('Within seven turns');
  if(!deeds.length) deeds.push('Kept the watch');
  const page=keeperPage(story,member.id);
  const fallen={...member,home:rememberHome(page,s.personal),boss:key,cause:'The threshold scar closed',deeds,
    clan:s.alliance,lesson:s.lesson,blade:s.line.inventory.weapon?.level??null,
    called:[...fight.used],turns:fight.turn-1,prize:v.prize,after:v.text,
    ending:member.cycle===1?v.ending:page?.death??'Another name joins the roll. The hand changes.'};
  const line=act===5?nextCycle(v.state):v.state;
  // Take tonics only on an actual victory. A practice visit or defeat never incurs a bill.
  const inventory={...line.inventory};
  if(fight.drinks) inventory.tonic-=fight.drinks;
  if(fight.boosts) inventory.stimulant-=fight.boosts;
  if(fight.wardUsed) inventory.ward--;
  const slots={...line.slots};
  if(s.depths?.option===0) inventory.ration=(inventory.ration??0)+1;
  if(s.depths?.option===1) inventory.ward=(inventory.ward??0)+1;
  if(v.prize&&!slots.relic&&story.id==='jap') slots.relic=v.prize;
  let inherited={...line,town:line.keeper,inventory,slots};
  const deliveries=Object.keys(s.parcels??{}).filter(t=>s.parcels[t]===member.id);
  for(const town of deliveries)inherited=hostGift(inherited,Number(town),2);
  return {...closed,personal:null,claim:null,history:[...s.history,fallen],pending:true,boon:{},
    line:inherited,lesson:member.id,alliance:null,
    result:{type:'watch',silver:line.money-s.line.money,act,prize:v.prize}};
}

function withQuest(s,lore,cmd) {
  const decision=decide(s.line,lore,cmd.id,cmd.option);
  const f=decision.effects, boon={...s.boon};
  // A short campaign has no persistent wounds. Convert road healing to a bounded provision.
  const inventory={...decision.state.inventory};
  if(f.heal||f.br) inventory.tonic=(inventory.tonic??0)+1;
  const inc=(key,by,limit)=>{boon[key]=Math.min(limit,(boon[key]??0)+by);};
  inc('hit',f.str??0,4); inc('spell',f.sp??0,4);
  inc('hp',(f.max??0)+(f.hp??0)+(f.mx??0)*3+Math.floor((f.xp??0)/2),16);
  inc('call',f.anc??0,8);
  if(f.know) boon.sight=true;
  const entry={id:cmd.id,option:cmd.option,text:decision.result,generation:s.history.length+1};
  return {...s,line:{...decision.state,inventory},boon,journal:[...s.journal,entry],report:entry.text};
}
export function trade(line,cmd,atlas=false) {
  const key=cmd.key;
  const slots={...line.slots};
  let next;
  switch(cmd.type){
    case 'buy':
      requireRule(SALE.includes(key)||(atlas&&supplies.includes(key)),'Not offered in this edition');
      next=buy(line,key);
      if(key==='armour'||key==='coat') slots.body=key;
      if(['charm','mirror','commission'].includes(key)) slots.sign=key;
      break;
    case 'wear': {
      const kind=line.relics.includes(key)&&line.world==='jap'?'relic':
        ['armour','coat'].includes(key)?'body':['charm','mirror','commission'].includes(key)?'sign':null;
      requireRule(kind&&(kind==='relic'||line.inventory[key]),'Item unavailable');
      next=line;slots[kind]=key;break;
    }
    case 'upgrade': next=upgrade(line,key,cmd.branch);break;
    case 'refit': next=refit(line,key);break;
    case 'restore': next=restore(line,key);break;
    case 'recycle':
      requireRule(line.town===2,'Visit the smith');
      next=recycle(line,key,cmd.method);
      if(slots.body===key) delete slots.body;
      if(slots.sign===key) delete slots.sign;
      break;
    default: throw Error('Unknown order');
  }
  return {...next,slots};
}
function reduce(s,book,c) {
  const {story,lore}=book;
  if(s.pending){
    requireRule(c.type==='inherit','Accept the inheritance first');
    requireRule(s.history.some(h=>h.id===c.id),'Pick a recorded teacher');
    const heir=c.origin==null?null:claimants(s).find(a=>a.branchOrigin===c.origin);
    requireRule(c.origin==null||heir,'That branch cannot take the oath');
    return {...s,claim:heir,lesson:c.id,pending:false,result:null};
  }
  if(s.fight) {
    if(c.type==='retreat') return {...s,fight:null,mode:null,result:null,report:'The inn restored your supplies.'};
    requireRule(c.type==='play','Finish the encounter first');
    const b=advance(s.fight,c.key,c.who);
    const updated={...s,firstCall:s.firstCall||c.key==='call'};
    return b.status==='playing'?{...updated,fight:b}:conclude(updated,book,b);
  }
  const clean={...s,result:null,report:''};
  if(book.overland&&!s.road&&isInteriorCommand(c.type))
    return depthAction(clean,story,c,()=>prepareDuel(s,story,{},2,null),living(s,story));
  if(s.inside){
    const allowed=['dismiss','teach','ally','promise','train','pledge','choose','recall','wear','cancelDelivery'];
    if(s.inside.kind==='house')allowed.push('buy','upgrade','restore','refit','recycle');
    requireRule(allowed.includes(c.type),'Return outside first.');
  }
  if(book.overland&&c.type==='unearth'&&!s.road){
    const k=c.slot;
    requireRule(Number.isInteger(k)&&k>=0&&k<8&&!s.hoards?.includes(k),'Unknown or empty chest');
    const line={...s.line,inventory:{...s.line.inventory}};
    if(k%3===0)line.money+=5;
    if(k%3===1)line.materials++;
    if(k%3===2)line.inventory.tonic=(line.inventory.tonic??0)+1;
    return {...clean,line,hoards:[...(s.hoards??[]),k]};
  }
  if(book.atlas&&(s.road||['walk','contract','cancelDelivery','scout','recall'].includes(c.type)))
    return mapAction(clean,story,c);
  switch(c.type){
    case 'invest': case 'resolve': case 'train': case 'promise': case 'pledge':
      return household(clean,story,c);
    case 'travel': return {...clean,line:travel(s.line,c.town,c.era)};
    case 'ally':
      requireRule(c.index===null||(Number.isInteger(c.index)&&story.clans[c.index]),'Unknown alliance');
      requireRule(!s.personal?.married||s.alliance===c.index,'Release the pledge before changing houses');
      return {...clean,alliance:c.index};
    case 'teach':
      requireRule(s.history.some(h=>h.id===c.id),'Unknown teacher');
      return {...clean,lesson:c.id};
    case 'seek': return expedition(clean,story,c);
    case 'dedicate': return dedicate(clean,c.option);
    case 'choose': return withQuest(clean,lore,c);
    case 'trail': {
      const r=investigate(s.line,story);
      return {...clean,line:r.state,report:r.scene};
    }
    case 'dismiss': return clean;
    default: return {...clean,line:trade(s.line,c,book.atlas)};
  }
}
export function command(s,book,c) {
  requireRule(s.edition===EDITION && s.line.world===book.story.id,'Wrong campaign');
  requireRule(c && c.rev===s.rev,'Stale action');
  const next=reduce(s,book,c);
  return {...next,rev:s.rev+1};
}
