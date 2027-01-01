// Portrait slots repeat in endless play. Authored biographies belong only to the original people.
export function keeperPage(story,generation) {
  return story.house?.heroes[generation-1]??null;
}
export function personalMove(page,record) {
  if(!page||record?.choice==null||record.leaf==null)return null;
  const branch=page.branches[record.path],leaf=branch.leaves[record.leaf];
  return {name:branch.name,id:leaf.id,when:branch.when,trigger:branch.trigger,fx:leaf.fx,benefit:leaf.benefit};
}
export function household(s,story,c) {
  const p=keeperPage(story,s.history.length+1),r=s.personal??{},l=s.line;
  const yes=(ok)=>{if(!ok)throw Error('That household decision is unavailable');};
  yes(p&&p.id===c.id&&p.act===l.keeper&&!s.fight&&!s.pending);
  const q=p.quest, finished=r.choice!=null;
  const apply=(fields,report='')=>({...s,personal:{...r,...fields},report});
  switch(c.type) {
    case 'invest':
      yes(!r.begun&&l.era===p.act&&l.town===q.start);
      return apply({begun:true},q.task);
    case 'resolve':
      yes(r.begun&&!finished&&l.era===p.act&&l.town===q.finish&&[0,1].includes(c.choice));
      return apply({choice:c.choice},q.choices[c.choice].change);
    case 'train':
      yes(finished&&[0,1].includes(c.path)&&[0,1].includes(c.leaf));
      return apply({path:c.path,leaf:c.leaf},p.branches[c.path].leaves[c.leaf].benefit);
    case 'promise':
      yes(finished&&!p.partner.fixed&&typeof c.accept==='boolean');
      yes(!c.accept||(s.alliance===p.partner.house&&c.agreed===true));
      return apply({married:c.accept});
    case 'pledge':
      yes(finished&&[null,'child','student'].includes(c.link));
      return apply({link:c.link});
    default:throw Error('Unknown household action');
  }
}
export function rememberHome(p,record) {
  if(!p)return null;
  const choice=record?.choice,skill=personalMove(p,record);
  return {id:p.id,scene:p.scene,choice:choice??null,change:p.quest.choices[choice]?.change??null,
    partner:p.partner.fixed||record?.married?p.partner:null,skill,
    branch:record?.link?{...p.ward,link:record.link}:null};
}
// A branch claimant may steward a memory. The oath holder remains the canonical heir.
export function stewardFor(s,c) {
  if(c.steward==null)return null;
  const side=s.history.find(h=>h.id===c.memory)?.home?.branch;
  if(!side||side.id!==c.steward)throw Error('Unknown branch steward');
  return side;
}
export function schoolTrigger(b,k,m) {
  if(!b.training||b.practised)return false;
  const strike=k==='cut'||k==='spell',attacked=b.last==='cut'||b.last==='spell';
  return [b.turn===1&&k==='cut',k==='guard'&&m==='H',k==='spell',k==='focus'&&attacked,
    k==='cut'&&b.last==='guard',(k==='guard'||k==='focus')&&b.hp<b.max,
    strike&&b.open,strike&&attacked&&k!==b.last][b.training.when];
}
// Charge costs first. Shield and vigour can affect this turn. Edge bonuses start on the next.
export function practise(b,n,k,m,notes) {
  if(!schoolTrigger(b,k,m))return 0;
  const fx=b.training.fx;
  const [shield,vigour,health,cut,spell]=[
    [9,0,0,0,0],[0,2,0,0,0],[0,0,8,0,0],[5,1,0,0,0],
    [4,0,4,0,0],[0,1,5,0,0],[0,0,0,1,0],[0,0,0,0,2]
  ][fx];
  n.practised=true;n.shield+=shield;n.energy+=vigour;n.hit+=cut;n.spell+=spell;
  notes.push(b.training.name);
  return health;
}

// In the open lineage a new person can take the oath through an older branch.
// A living ward takes it directly from VIII. Older houses send adult descendants.
export function claimants(s) {
  if(!s.pending||s.history.length<8)return [];
  const used=new Set(s.history.map(h=>h.branchOrigin));
  return s.history.filter(h=>h.home?.branch&&!used.has(h.id)).map(h=>{
    const b=h.home.branch,direct=h.id===s.history.length;
    return {branchOrigin:h.id,role:b.role,portrait:null,branchLink:b.link,
      name:direct?b.name:b.name+' · '+(s.history.length+1),branchName:b.name,
      detail:direct?b.detail:'A descendant of '+b.name+'. The branch began with '+h.name+'.'};
  });
}
