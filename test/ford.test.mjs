import { test } from 'node:test';
import assert from 'node:assert/strict';
import { worlds, load, traits, read, echoes } from '../tools/load.mjs';
import {newLine,travel,available,decide,resolveVictory,nextCycle,roads} from '../reader/route.mjs';

function pair(v,n=320){
  assert.equal(v.length,2);
  assert.ok(typeof v[1]==='string'&&v[1].length>0&&[...v[1]].length<=n,v[1]);
  assert.equal(v[0],v[1]);
  assert.doesNotMatch(v[1],/['"…]|\.{3}/);
}
const ranges={hp:[-10,-3],heal:[10,45],max:[-10,10],str:[-1,3],sp:[-1,2],mx:[1,1],xp:[4,13],br:[1,1],anc:[4,8]};
const pool=worlds.map(load);
for(const {story:s,lore:l} of pool){
  const w=s.id;
  test(w+' | cast, local records, disclosures and typed game data',()=>{
    for (const f of ['docs/'+w+'.md','lore/'+w+'.js','story/'+w+'.json'])
      assert.doesNotMatch(read(f),/[\p{Script=Cyrillic}…]|\.{3}/u);
    assert.deepEqual(Object.keys(l),['op','wt','tn','cr','boss','clans','ev']);
    assert.deepEqual([l.op.length,l.wt.length,l.tn.length,l.clans.length,l.ev.length],[5,5,4,3,8]);
    for (const a of [...l.op,...l.wt,...l.tn]) pair(a);
    for(const v of l.op)assert.ok([2,3,4].includes(v[1].match(/[.?!]/g).length));
    assert.deepEqual(Object.keys(l.cr),s.roster);
    assert.equal(s.roster.length,9);
    assert.equal(s.cast.length,8);
    assert.equal(s.relics.length,3);
    assert.equal(new Set(s.cities).size,5);
    assert.equal(new Set(s.cast.map(v=>v.role)).size,8);
    assert.ok(s.cast.every(v=>traits.profiles[v.role]));
    assert.ok(s.acts.every(a=>s.cast.some(v=>a.name===v.name)));
    assert.deepEqual(s.acts.map(a=>a.boss),[6,7,6,7,8].map(i=>s.roster[i]));
    for(const c of Object.values(l.cr)){ pair(c.x,90);pair(c.why,140); }
    for(const b of Object.values(l.boss)){pair(b.before);pair(b.after);}
    for(const c of l.clans){pair(c.person);pair(c.secret);pair(c.habit);}
    assert.equal(l.boss[s.acts[4].boss].after[1],'“'+s.truth+'”');
    assert.equal(read('lore/'+w+'.js').split(s.truth).length,2);
    l.ev.forEach((e,i)=>{
      assert.equal(e.i,w+'_'+(9+i)); assert.equal(e.w,w);pair(e.n);pair(e.x);
      assert.equal(s.acts.findIndex(a=>a.events.includes(e.i))+1,e.mg);
      assert.equal(e.c.length,2);
      for(const [c,x,fx] of e.c){
        pair(c);pair(x);
        assert.ok([1,2,3].includes(Object.keys(fx).length));
        for(const [k,v] of Object.entries(fx)){
          if(k==='fl'){ assert.ok(v.startsWith(w+'_'));continue; }
          if(k==='know'){assert.ok(v===2||v==='boss');continue;}
          assert.ok(ranges[k]&&Number.isInteger(v)&&v>=ranges[k][0]&&v<=ranges[k][1]);
          if(k==='anc')assert.ok(e.mg>=2);
        }
      }
    });
  });
  test(w+' | the guest can visit all 25 town and era pairs without collecting future victories',()=>{
    let st=newLine(w);
    for(const [a,b] of roads) for(let e=1;e<=5;e++){
      assert.equal(travel({...st,town:a},b,e).town,b);
      assert.equal(travel({...st,town:b},a,e).town,a);
    }
    for(let t=1;t<=5;t++)for(let e=1;e<=5;e++){
      const p=travel({...st,town:t},t,e);
      assert.equal(p.keeper,1);assert.equal(p.era,e);assert.equal(p.town,t);
    }
    const early=resolveVictory(travel(st,5,5),{story:s,lore:l});
    assert.equal(early.kind,'preview');assert.notEqual(early.text,s.truth);assert.equal(early.state.money,50);
    for(let k=1;k<=5;k++){
      st=travel(st,k,k);
      const v=resolveVictory(st,{story:s,lore:l});
      assert.ok(v.death);assert.equal(v.text.includes(s.truth),k===5);
      st=v.state;
      const past=travel(st,k,k),again=resolveVictory(past,{story:s,lore:l});
      assert.equal(again.state,past);assert.equal(again.prize,null);assert.equal(again.death,false);
    }
    assert.equal(st.money,740);assert.equal(st.materials,10);assert.equal(st.seals,3);
    assert.equal(st.relics.length,3);assert.equal(nextCycle(st).cycle,2);
  });
  test(w+' | both branches of all four inherited stories, with revisits',()=>{
    for(let k=0;k<4;k++)for(let opt=0;opt<2;opt++){
      const start=l.ev[k],late=l.ev[k+4];
      let st=travel(newLine(w),1,start.mg);
      assert.equal(late.q({}),false);
      st=decide(st,l,start.i,opt).state;
      assert.throws(()=>decide(st,l,start.i,1-opt));
      assert.ok(!available(st,l).includes(late));
      st=travel(st,2,late.mg);
      assert.equal(available(st,l).includes(late),opt===0||w==='sla');
      if(w==='sla')assert.ok(echoes[start.c[opt][2].fl]);
      if(available(st,l).includes(late))for(const b of [0,1]){
        const r=decide(st,l,late.i,b);
        assert.ok(!available(travel(r.state,1,1),l).includes(late));
      }
    }
  });
}
test('Economy | one complete set, both branches, no road income',()=>{
  const pay=50+80+105+135+165+205;
  const cost=48+42+36+3*(18+32+55)+(3*6-10)*9;
  assert.equal(cost,513);assert.equal(pay-cost,227);
  assert.equal(pay-(48+18+42+16),616);
  assert.equal(50+80-48-18-42-16,6);
});
