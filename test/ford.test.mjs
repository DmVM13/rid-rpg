import { test } from 'node:test';
import { route } from '../reader/route.mjs';
import assert from 'node:assert/strict';
import { lore as l, story as s, echoes, read } from '../tools/load.mjs';

const strings = x => typeof x === 'string' ? [x] :
  x && typeof x === 'object' ? Object.values(x).flatMap(strings) : [];
function pair(x, max = 320) {
  assert.ok(Array.isArray(x));
  assert.equal(x.length, 2);
  assert.equal(x[0], x[1]);
  assert.ok(typeof x[1] === 'string' && x[1].trim() && [...x[1]].length <= max, x[1]);
}
test('Five generations and four retrospective margins', () => {
  assert.deepEqual(Object.keys(l), ['op','wt','tn','cr','boss','clans','ev']);
  assert.equal(l.op.length, 5);
  assert.equal(l.wt.length, 5);
  assert.equal(l.tn.length, 4);
  assert.equal(s.acts.length, 5);
  assert.equal(new Set(s.names).size, 8);
  assert.deepEqual(s.acts.map(a => a.boss), ['upy','lis','upy','lis','pid']);
  for (const r of l.op) {
    const n = r[1].match(/[.!?](?= |$)/g)?.length || 0;
    assert.ok(n >= 2 && n <= 4, r[1]);
  }
  for (const r of [...l.op,...l.wt,...l.tn]) pair(r);
  s.acts.forEach((a,i) => {
    assert.equal(a.memory?.act ?? 0, i);
    assert.ok(a.win && /you die/i.test(a.end));
    assert.ok(a.legacy && a.stake);
    a.seen.forEach(k => assert.ok(l.cr[k]));
  });
});
test('Every creature, confrontation and marriage profile has both text slots', () => {
  const ids = ['blud','zly','pot','mav','bol','vov','upy','lis','pid'];
  assert.deepEqual(Object.keys(l.cr), ids);
  assert.deepEqual(Object.keys(s.creatures), ids);
  assert.deepEqual(Object.keys(l.boss), ids.slice(-3));
  for (const {x,why} of Object.values(l.cr)) { pair(x,90); pair(why,140); }
  for (const {before,after} of Object.values(l.boss)) { pair(before); pair(after); }
  assert.equal(l.clans.length,3);
  l.clans.forEach(({habit,secret,person}) => { pair(habit); pair(secret); pair(person); });
});
test('English copy, typographic quotes and one final disclosure', () => {
  for (const str of strings([s,l,echoes])) {
    assert.doesNotMatch(str, /[\p{Script=Cyrillic}"'…]|\.{3}/u);
    assert.equal(str.split('“').length, str.split('”').length, str);
  }
  const line = 'We never attacked.';
  assert.equal(l.boss.pid.after[1], '“'+line+'”');
  assert.equal(strings([s,l,echoes]).filter(v=>v.includes(line)).length,2);
  for (const file of ['docs/ford-bible.md','docs/sources.md','README.md','lore/sla.js'])
    assert.doesNotMatch(read(file), /\p{Script=Cyrillic}/u);
});
test('Event ids, earliest acts, choice count, flags and effect ranges', () => {
  assert.equal(l.ev.length,8);
  const keys = new Set();
  const ranges = { hp:[-10,-3],heal:[10,45],max:[-10,10],str:[-1,3],sp:[-1,2],mx:[1,1],xp:[4,13],br:[1,1],anc:[4,8] };
  l.ev.forEach((e,i)=>{
    assert.equal(e.i,'sla_'+(i+9)); assert.equal(e.w,'sla');
    assert.equal(e.c.length,2); pair(e.n); pair(e.x);
    assert.equal(s.acts.findIndex(a=>a.events.includes(e.i))+1,e.mg);
    for (const [text,result,fx] of e.c) {
      pair(text); pair(result);
      assert.ok(Object.keys(fx).length>=1 && Object.keys(fx).length<=3);
      for(const [k,v] of Object.entries(fx)){
        if(k==='know') {assert.ok(v===2 || v==='boss');continue;}
        if(k==='fl'){assert.match(v,/^sla_[a-z_]+$/);assert.ok(echoes[v]);keys.add(v);continue;}
        const range=ranges[k];
        assert.ok(range && Number.isInteger(v) && v>=range[0] && v<=range[1]);
        if(k==='anc') assert.ok(e.mg>=2);
      }
    }
  });
  assert.equal(keys.size,16);
  assert.equal(Object.keys(echoes).length,keys.size);
  assert.deepEqual(s.acts.flatMap(a=>a.events), Array.from(l.ev,e=>e.i));
});
test('Four later events read both earlier branches and reject unrelated flags', () => {
  for(let i=0;i<4;i++) {
    const first=l.ev[i], late=l.ev[i+4];
    assert.ok(late.mg>first.mg);
    assert.equal(late.q({}),false);
    for (const e of l.ev) for (const [, ,fx] of e.c)
      assert.equal(late.q({[fx.fl]:true}), e.i===first.i);
  }
});
test('All 256 complete paths and 2,145 paths with skipped scenes reach the same final watch', () => {
  let total=0, full=0;
  const line = l.boss.pid.after[1];
  function visit(choices) {
    const {pages,flags} = route(l,s,echoes,choices);
    const last = pages.at(-1);
    if(last.id) {
      for(const answer of [-1,0,1]) visit({...choices, [last.id]:answer});
      return;
    }
    assert.ok(last.final);
    assert.equal(pages.filter(p=>p.kind==='The inheritance').length,5);
    const truth = pages.filter(p=>p.text.includes(line));
    assert.equal(truth.length,1);
    assert.equal(truth[0].act,5);
    assert.equal(truth[0].kind,'After the fight');
    const texts=pages.flatMap(p=>p.text);
    for (const fl of Object.keys(flags)) assert.ok(texts.includes(echoes[fl]),fl);
    assert.equal(texts.filter(t=>Object.values(echoes).includes(t)).length,Object.keys(flags).length);
    total++;
    if(Object.keys(flags).length===8)full++;
  }
  visit({});
  assert.equal(total,2401); assert.equal(full,256);
});
