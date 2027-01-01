// Compare each canonical watch with its own four optional techniques.
// Use the exact same gear, alliance and teacher reached on the no-side-income path.
import {worlds,load} from '../tools/load.mjs';
import {path,pick} from './check.mjs';
import {command,createGame} from '../game/campaign.mjs';
import {advance,canAct} from '../game/duel.mjs';
import {personalMove} from '../game/house.mjs';
import {pathToFileURL} from 'node:url';

function trial(initial){
  let b=initial;
  while(b.status==='playing'){
    const m=pick(b);
    b=advance(b,m.key,m.who);
  }
  return {win:b.status==='won',trigger:b.practised,hp:b.hp,turns:b.turn-1};
}
// Look for a legal alternative opener, then revert to the control policy to finish.
function alternative(initial){
  let frontier=[{b:initial,moves:[]}];
  for(let depth=0;depth<5;depth++){
    const next=[];
    for(const {b,moves} of frontier){
      for(const key of ['cut','spell','guard','focus']){
        if(!canAct(b,key))continue;
        const n=advance(b,key),plan=[...moves,key];
        if(n.practised&&trial(n).win)return plan;
        if(!n.practised&&n.status==='playing')next.push({b:n,moves:plan});
      }
    }
    frontier=next;
  }
  return null;
}
export function compare(){
  const rows=[];
  for(const id of worlds){
    const book=load(id);
    let s=createGame(book);
    for(const c of path(book,8).steps){
      s=command(s,book,c);
      if(c.type!=='seek')continue;
      const page=book.story.house.heroes[s.history.length];
      const control=trial(s.fight);
      for(const p of [0,1])for(const t of [0,1]){
        const training=personalMove(page,{path:p,leaf:t,choice:0});
        const outcome=trial({...s.fight,training});
        const opener=outcome.trigger?null:alternative({...s.fight,training});
        rows.push({world:id,name:page.name,leaf:training.id,opener,...outcome,control});
      }
    }
  }
  return rows;
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const rows=compare();
  const report=list=>({leafTests:list.length,wins:list.filter(r=>r.win).length,triggered:list.filter(r=>r.trigger).length,
    faster:list.filter(r=>r.win&&r.turns<r.control.turns).length,slower:list.filter(r=>r.win&&r.turns>r.control.turns).length});
  console.table(Object.fromEntries([...worlds,'total'].map(w=>[w,report(rows.filter(r=>w==='total'||r.world===w))])));
  console.log('Defeats',rows.filter(r=>!r.win).map(r=>r.leaf));
  const missed=rows.filter(r=>!r.trigger);
  console.table(missed.map(r=>({keeper:r.name,leaf:r.leaf,opener:r.opener?.join(' → ')??'untested'})));
  console.log('Alternate winning openers',missed.filter(r=>r.opener).length,'of',missed.length);
  if(rows.length!==256||rows.some(r=>!r.control.win||!r.win||(!r.trigger&&!r.opener)))process.exitCode=1;
}
