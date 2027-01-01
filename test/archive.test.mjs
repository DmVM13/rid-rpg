import {test} from 'node:test';
import assert from 'node:assert/strict';
import {load,worlds} from '../tools/load.mjs';
import {path,pick} from '../balance/check.mjs';
import {command,createGame} from '../game/campaign.mjs';
import {AFTERMATH,ORDER,changedTown,circle} from '../game/archive.mjs';
import {CATALOG,libraryOfArt,reconcile,wearArt,eligible} from '../game/supporter.mjs';
const books=Object.fromEntries(worlds.map(w=>[w,load(w)]));
const campaigns=Object.fromEntries(worlds.map(w=>[w,path(books[w],5).s]));
test('A replay opens two permanent local outcomes with no repeat prize or death',()=>{
  for(const w of worlds){
    const send=(s,type,data={})=>command(s,books[w],{type,rev:s.rev,...data});
    let s=campaigns[w];
    assert.throws(()=>send(s,'dedicate',{option:0}));
    s=send(s,'seek',{memory:1});
    while(s.fight)s=send(s,'play',pick(s.fight));
    assert.equal(s.result.type,'memory',w);
    for(const option of [0,1]){
      const a=send(s,'dedicate',{option});
      assert.equal(changedTown(a),null);
      assert.throws(()=>send(a,'dedicate',{option:1-option}));
      const b=send(a,'travel',{town:3,era:3});
      assert.equal(changedTown(b),AFTERMATH[w].choices[option][1]);
      assert.deepEqual(b.history,s.history);assert.equal(b.line.money,s.line.money);
      assert.equal(changedTown(send(b,'travel',{town:3,era:2})),null);
    }
  }
});
test('Eight completions open a single ring with 56 choices of lead pair',()=>{
  for(const first of worlds) for(const second of worlds){
    if(second===first){assert.throws(()=>circle(campaigns,books,first,second));continue;}
    const e=circle(campaigns,books,first,second);
    assert.deepEqual(e.voices,ORDER.map(w=>books[w].story.truth));
    assert.equal(e.witnesses[0].entrustedTo,second);
    assert.equal(e.witnesses.at(-1).entrustedTo,first);
    assert.equal(new Set(e.witnesses.map(x=>x.entrustedTo)).size,8);
    assert.ok(e.witnesses.every(x=>x.entrustedTo!==x.from));
  }
  assert.throws(()=>circle({...campaigns,nor:createGame(books.nor)},books,'gre','jap'));
});
test('Shop policy refuses encounters, handover, prompts and unprepared clients',()=>{
  const ready={screen:'customise',adapterReady:true,openedByPlayer:true};
  const s=campaigns.jap;
  assert.ok(eligible(s,ready));
  for(const screen of ['lost','tree','heir','challenge','map','journal'])assert.ok(!eligible(s,{...ready,screen}));
  for(const cfg of [{quiet:true},{adapterReady:false},{openedByPlayer:false}])assert.ok(!eligible(s,{...ready,...cfg}));
  for(const state of [{pending:true},{fight:{}},{result:{}},{history:s.history.slice(0,1)}])
    assert.ok(!eligible({...s,...state},ready));
});
test('Restore, refund and duplicate reports never write to combat or family state',()=>{
  const original=JSON.stringify(campaigns);
  const item=CATALOG[0],first={revision:1,skus:[item.sku,item.sku]};
  let view=reconcile(libraryOfArt(),first);
  assert.deepEqual(view.owned,[item.art]);
  view=wearArt(view,item.art);
  assert.equal(reconcile(view,first),view);
  const revocation=reconcile(view,{revision:2,skus:[]});
  assert.equal(revocation.selected,null);assert.equal(reconcile(revocation,first),revocation);
  assert.throws(()=>wearArt(revocation,item.art));
  assert.throws(()=>reconcile(view,{revision:4,skus:['rid.extra.life']}));
  assert.equal(JSON.stringify(campaigns),original);
});

import {artList} from '../tools/manifest.mjs';
import {existsSync} from 'node:fs';
test('Artist queue includes all 64 portrait IDs, 24 opponents and forty locations',()=>{
  const jobs=artList();
  assert.equal(new Set(jobs.map(j=>j.id)).size,144);
  const references=jobs.filter(j=>j.status==='prototype');
  assert.equal(references.length,69);
  assert.ok(references.every(j=>existsSync(j.path)));
  assert.deepEqual(references.filter(j=>j.id.startsWith('jap.')).flatMap(j=>j.tile===null?[]:[j.tile]),Array.from({length:12},(_,i)=>i));
  assert.ok(jobs.every(j=>j.label&&j.brief));
});
