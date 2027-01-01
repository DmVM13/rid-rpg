import { EDITION, createGame, command, requireRule } from './campaign.mjs';

// A save holds the decisions that led here. Portraits, scripts and derived rewards
// never come from user-editable snapshot fields. Bump edition when replay rules change.
export function replay(book,raw) {
  requireRule(typeof raw==='string' && raw.length<=4000000,'Invalid save size');
  const data=JSON.parse(raw);
  requireRule(data.edition===EDITION && data.world===book.story.id && Array.isArray(data.steps)
    && data.steps.length===data.rev && data.rev<=30000,'Invalid save edition or length');
  const state=data.steps.reduce((s,c)=>command(s,book,c),createGame(book));
  return {state,steps:data.steps};
}

export function session(book,storage) {
  const base=EDITION+'.'+book.story.id+'.';
  let state=createGame(book), steps=[], writable=!!storage, warning='', heads=[null,null];
  const slots=[0,1].map(index=>{
    try{
      heads[index]=storage?.getItem(base+index)??null;
      if(heads[index]===null) return null;
      const data=replay(book,heads[index]);
      requireRule(data.state.rev%2===index,'Wrong backup slot');
      return data;
    } catch {warning='One local copy could not be read.'; return null;}
  }).filter(Boolean).sort((a,b)=>b.state.rev-a.state.rev);
  if(slots.length) ({state,steps}=slots[0]);
  else if(warning) writable=false;
  if(!writable) warning='Session only. Local storage is unavailable or unreadable.';
  const encode=(queue)=>JSON.stringify({edition:EDITION,world:book.story.id,rev:queue.length,steps:queue});
  return {
    get state(){return state;},
    get warning(){return warning;},
    snapshot:()=>encode(steps),
    run(action){
      const cmd=JSON.parse(JSON.stringify(action));
      const next=command(state,book,cmd);
      const queue=[...steps,cmd],slot=next.rev%2;
      if(writable) {
        const raw=encode(queue);
        requireRule(queue.length<=30000&&raw.length<=4000000,'Save limit. Export your record.');
        let conflict=false;
        try {
          conflict=heads.some((v,i)=>storage.getItem(base+i)!==v);
          if(!conflict) {
            storage.setItem(base+slot,raw);
            heads[slot]=raw;
            warning='';
          }
        } catch {
          writable=false;
          warning='Local save interrupted. Export the record before closing.';
        }
        requireRule(!conflict,'Another tab changed the record. Reload before continuing.');
      }
      steps=queue;state=next;
      return state;
    }
  };
}
