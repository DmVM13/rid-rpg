import {test} from 'node:test';
import assert from 'node:assert/strict';
import {load,worlds} from '../tools/load.mjs';
import {ECHO,FORM,DUELS,INTENTS,KNOTS} from '../game/rules.mjs';
import {kitFor,advance,canAct,startDuel,answer,intent} from '../game/duel.mjs';
import {createGame,command,heirloom,trade,living} from '../game/campaign.mjs';
import {replay,session} from '../game/session.mjs';
import {path,pick,report} from '../balance/check.mjs';

const japan=load('jap');
const start=(opts={})=>startDuel(japan.story,opts);
const send=(s,type,data={})=>command(s,japan,{type,rev:s.rev,...data});
function end(state){
  let s=state;
  while(s.fight)s=send(s,'play',pick(s.fight));
  return s;
}
function storage(){
  const map=new Map();
  return {map,getItem:k=>map.get(k)??null,setItem:(k,v)=>map.set(k,v)};
}
for(const w of worlds){
  const book=load(w);
  test(w+' | authored encounters cover the whole roster, including rematches',()=>{
    const ids=book.story.roster.slice(6);
    for(const key of ids){
      assert.ok(DUELS[key]);assert.ok(KNOTS[key]);
      for(const row of DUELS[key].slice(1)){
        for(const c of row)assert.ok(INTENTS[c]);
        assert.ok(row.includes('H'));
      }
    }
    for(let act=1;act<=5;act++)for(let role=0;role<8;role++){
      const b=startDuel(book.story,{role,act});
      assert.equal(b.boss,book.story.acts[act-1].boss);
      assert.ok(FORM[role]);assert.ok(ECHO[role]);
      assert.ok(intent(b).name);
      if(act===3||act===4) assert.notDeepEqual(answer(b),answer({...b,act:act-2}));
    }
  });
  test(w+' | ten successive victories without road income, consumables or paid boosts',()=>{
    const {s,steps,failed,costs}=path(book,10);
    assert.equal(failed,null);
    assert.equal(s.line.cycle,3);
    assert.deepEqual(costs,[82,127,194,295,441,471,503,574,739,944]);
    assert.equal(new Set(s.history.map(h=>h.id)).size,10);
    assert.equal(s.history[9].parent,9);
    assert.equal(s.history[0].parent,null);
    assert.ok(s.history.every(h=>h.cause && h.deeds.length>0 && h.called.every(id=>id<h.id)));
    assert.ok(s.history[1].lesson===1);
    assert.equal(heirloom(s,book.story).owners.length,11);
    assert.equal(heirloom(s,book.story).legendary,true);
    assert.equal(s.line.relics.length,3);
    const file=JSON.stringify({world:w,edition:s.edition,steps,rev:steps.length});
    assert.deepEqual(replay(book,file).state,s);
  });
}
test('Forecast is deterministic, includes fatal costs and never mutates battle state',()=>{
  const b=Object.freeze(start({role:1}));
  assert.deepEqual(advance(b,'cut'),advance(b,'cut'));
  const risky={...b,hp:3,foe:1,last:'cut',chain:2};
  const fatal=advance(risky,'cut');
  assert.equal(fatal.status,'lost');assert.equal(fatal.foe,1);
  assert.equal(fatal.lastEvent.hit,0);
  const final=advance({...b,turn:26,foe:1},'cut');
  assert.equal(final.status,'won');
  assert.equal(advance({...b,turn:26},'guard').status,'lost');
  assert.throws(()=>advance(final,'cut'));
});
test('Knot answers bypass armour, a third neutral hit breaks it, and feints punish guarding',()=>{
  const b={...start(),knot:3,phase:2,beat:1};
  const g=advance(b,'guard'),z=advance(g,'spell');
  assert.ok(z.lastEvent.notes.includes('Knot cut'));
  assert.equal(z.knot,0);
  let t={...b,max:1000,hp:1000};
  for(let i=0;i<3;i++)t=advance(t,'cut');
  assert.equal(t.knot,0);
  const feint={...start(),beat:3};
  assert.equal(intent(feint).code,'F');
  assert.ok(advance(feint,'guard').hp<advance(feint,'cut').hp);
});
test('Different moves earn each house sign under its own conditions',()=>{
  const triggers={
    sla:[{guarded:true,last:'guard'},'cut'],nor:[{turn:4,hp:30},'cut'],gre:[{},'spell'],
    egy:[{open:true},'spell'],jap:[{guarded:true,last:'guard'},'spell'],
    cel:[{turn:2,hp:30},'guard'],azt:[{prev:'cut',last:'spell'},'cut'],
    chi:[{prev:'cut',last:'spell'},'cut']
  };
  for(const w of worlds){
    const [setup,move]=triggers[w];
    assert.equal(advance({...startDuel(load(w).story), ...setup},move).hasMark,true,w);
  }
});
test('Family curses, vigour floor, skill caps, healer and free cast have real effects',()=>{
  const b=startDuel(load('gre').story);
  assert.equal(advance(b,'spell').lastEvent.loss,5);
  assert.equal(advance(advance(b,'spell'),'spell').energy,1);
  const ua=startDuel(load('sla').story);
  assert.equal(advance(advance(ua,'cut'),'cut').lastEvent.loss,7);
  assert.equal(advance({...start(),energy:6},'focus').energy,6);
  assert.throws(()=>advance({...start(),energy:0},'spell'));
  const nurse=start({role:5});
  assert.ok(advance({...nurse,hp:15},'guard').hp>15);
  assert.equal(advance({...start({role:0}),energy:0,last:'guard'},'guard').energy,0);
  assert.equal(advance({...startDuel(load('azt').story),hp:5,foe:3},'cut').hp,5);
});
test('Actor, ally, teacher and equipment bonuses apply once, swapping clears the old slot',()=>{
  const inventory={weapon:{level:3,branch:'B'},coat:{level:2},armour:{level:3,branch:'A'},charm:{level:0},commission:{level:2}};
  let l={...createGame(japan).line,inventory,slots:{body:'armour',sign:'charm'}};
  l=trade(l,{type:'wear',key:'coat'});l=trade(l,{type:'wear',key:'commission'});
  const q=kitFor(l.inventory,l.slots);
  assert.equal(q.hp,12);assert.equal(q.hit,4);assert.equal(q.spell,0);
  const a=start({...l,teacher:0,ally:2});
  assert.equal(a.max,104+16+12+6-5);assert.equal(a.energy,6);
  assert.equal(a.custom,11);assert.equal(a.spell,24);
  const hit=advance(advance(a,'guard'),'spell');
  assert.ok(hit.signed);assert.ok(hit.lastEvent.notes.includes('Named charm'));
  assert.throws(()=>trade(l,{type:'wear',key:'fake'}));
});
test('A living keeper cannot answer. Ukraine permits two distinct dead, others one',()=>{
  assert.ok(!canAct(start(),'call',1));
  const calls=[{role:1,id:1},{role:0,id:2}];
  const b=advance(start({calls}),'call',1);
  assert.ok(!canAct(b,'call',2));
  const ua=advance(startDuel(load('sla').story,{calls}),'call',1);
  assert.ok(!canAct(ua,'call',1));assert.ok(canAct(ua,'call',2));
  assert.equal(advance(ua,'call',2).used.length,2);
});
test('Pending succession survives reload and rejects duplicate payments, trade and travel',()=>{
  const memory=storage(),tab=session(japan,memory);
  const action=(type,others={})=>tab.run({type,rev:tab.state.rev,...others});
  action('ally',{index:2});action('seek');
  while(tab.state.fight)action('play',pick(tab.state.fight));
  const s=session(japan,memory).state;
  assert.equal(s.pending,true);assert.equal(s.history[0].clan,2);
  assert.equal(s.line.money,130);assert.equal(s.alliance,null);
  for(const type of ['play','seek','buy','travel'])assert.throws(()=>send(s,type));
  const next=send(s,'inherit',{id:1});
  assert.equal(living(next,japan.story).name,'Ayame');assert.equal(next.lesson,1);
  assert.throws(()=>send(next,'inherit',{id:1}));
  assert.throws(()=>command(next,japan,{rev:s.rev,type:'seek'}));
  assert.throws(()=>command(next,load('nor'),{rev:next.rev,type:'seek'}));
});
test('Visitor, oath and retreat cannot clone death, silver, relics or consume a flask',()=>{
  let s=send(createGame(japan),'buy',{key:'tonic'});
  s=send(s,'travel',{town:5,era:5});
  let f=send(s,'seek');
  assert.equal(f.mode,'preview');
  assert.throws(()=>send(f,'travel',{town:1}));
  assert.throws(()=>send(f,'buy',{key:'tonic'}));
  assert.deepEqual(send(f,'retreat').line,s.line);
  s=send(s,'travel',{town:1,era:1});
  s=send(end(send(s,'seek')),'inherit',{id:1});
  const mem=end(send(s,'seek',{memory:1,scar:1}));
  assert.deepEqual(mem.line,s.line);assert.equal(mem.history.length,1);
  assert.equal(mem.records[1],japan.lore.tn[0][1]);assert.deepEqual(mem.badges,['1/1']);
  const twice=end(send(mem,'seek',{memory:1,scar:1}));
  assert.deepEqual(twice.badges,mem.badges);
});
test('Commission, clan and quest choices persist, effects reset on the next keeper',()=>{
  let s=send(createGame(japan),'choose',{id:'jap_9',option:0});
  assert.equal(s.boon.spell,1);
  s=send(end(send(s,'seek')),'inherit',{id:1});
  assert.deepEqual(s.boon,{});assert.equal(s.journal.length,1);
  assert.throws(()=>send(s,'choose',{id:'jap_9',option:0}));
  s=send(s,'travel',{town:3,era:3});
  assert.equal(send(s,'choose',{id:'jap_13',option:0}).boon.call,6);
});
test('Corrupt newest slot, old editions, stale tabs, quota failures and forged commands',()=>{
  const store=storage(), tab=session(japan,store),stale=session(japan,store);
  tab.run({type:'travel',town:2,rev:0});
  assert.throws(()=>stale.run({type:'travel',town:3,rev:0}),/Another tab/);
  const first=tab.state;
  tab.run({type:'travel',town:3,rev:1});
  const raw=JSON.parse(tab.snapshot());
  assert.throws(()=>replay(japan,JSON.stringify({...raw,edition:'unknown'})));
  raw.steps[0]={rev:0,type:'reward',amount:300};
  assert.throws(()=>replay(japan,JSON.stringify(raw)));
  store.setItem([...store.map.keys()].at(-1),'bad data');
  const recovered=session(japan,store);
  assert.deepEqual(recovered.state,first);assert.ok(recovered.warning);
  store.setItem=()=>{throw Error('Full');};
  recovered.run({type:'travel',town:1,rev:1});assert.ok(recovered.warning);
  assert.equal(recovered.state.line.town,1);
});
test('Three tactics are measured on the actual encounter engine',()=>{
  const data=report();
  assert.equal(data.runs,960);
  assert.ok(data.policy.read.wins>data.policy.routine.wins+50);
  assert.ok(data.policy.routine.wins>data.policy.tap.wins+50);
});

test('New game | six-turn reproducible Fox route ends on the exact receipt',()=>{
  let s=send(createGame(japan),'seek');
  for(const key of ['cut','guard','spell','focus','guard','spell'])s=send(s,'play',{key});
  assert.equal(s.pending,true);
  assert.equal(s.line.money,130);
  assert.deepEqual(s.line.relics,['kit']);
  assert.equal(s.history[0].turns,6);
  assert.equal(living(s,japan.story).name,'Ayame');
  s=send(send(s,'inherit',{id:1}),'seek');
  const call=send(s,'play',{key:'call',who:1});
  assert.ok(call.firstCall);assert.deepEqual(call.fight.used,[1]);
});
