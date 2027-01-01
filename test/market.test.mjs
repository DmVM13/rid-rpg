import {test} from 'node:test';
import assert from 'node:assert/strict';
import {newLine,travel,resolveVictory} from '../reader/route.mjs';
import {shop,buy,investigate,upgrade,refit,restore,recycle} from '../reader/market.mjs';
import {worlds,load} from '../tools/load.mjs';
test('40 towns, eight distinct travel tools and one price',()=>{
  const names=new Set(), cities=new Set();
  for(const w of worlds){
    const {story:s}=load(w);
    assert.equal(s.landmarks.length,5);
    s.cities.forEach(n=>cities.add(n));names.add(s.special.name);
    assert.equal(s.special.price,shop.special[1]);
    assert.equal(s.special.town,shop.special[0]);
    const state=buy(travel(newLine(w),3),'special');
    assert.equal(state.money,28);
    assert.throws(()=>buy(travel(state,3,5),'special'));
  }
  assert.equal(names.size,8);assert.equal(cities.size,40);
});
test('Both starting builds and the workshop limit',()=>{
  const s=newLine('nor');
  assert.throws(()=>buy(s,'weapon'));
  assert.equal(buy(travel(s,2),'weapon').money,2);
  let t=buy(travel(buy(s,'ration'),2),'armour');
  assert.equal(t.money,0);assert.throws(()=>upgrade(t,'armour'));
  let coat=travel(buy({...s,town:3,money:250,materials:5},'coat'),2);
  coat=upgrade(upgrade(coat,'coat'),'coat');
  assert.throws(()=>upgrade(coat,'coat','A'));
});
test('Pay once for a full set and switch branches without stacking',()=>{
  let s={...newLine('chi'),town:2,money:740,materials:10,seals:3};
  for(let i=0;i<8;i++)s=buy(s,'material');
  for(const k of ['weapon','armour','charm']){
    s=upgrade(upgrade(buy(s,k),k),k);
    assert.throws(()=>upgrade(s,k));
    s=upgrade(s,k,'A');
    assert.throws(()=>upgrade(s,k,'B'));
  }
  assert.deepEqual([s.money,s.materials,s.seals],[227,0,0]);
  s=refit({...s,town:4},'weapon');
  assert.equal(s.inventory.weapon.branch,'B'); assert.equal(s.money,207);
  const salvaged=recycle(s,'weapon','salvage');
  assert.equal(salvaged.seals,1);assert.equal(salvaged.materials,3);
  assert.throws(()=>recycle(salvaged,'weapon','sell'));
  assert.equal(recycle(s,'weapon','sell').money,231);
});
test('No hint payments on missing or previously restored relics',()=>{
  let s={...newLine('egy'),town:5,materials:5,relics:['amm']};
  assert.throws(()=>restore(s,'apo'));
  s=restore(s,'amm');assert.equal(s.money,26);
  assert.throws(()=>restore(travel(s,5,3),'amm'));
});

test('Every named charm has two persistent leads in different eras',()=>{
  const names=new Set();
  for(const w of worlds){
    const data=load(w);
    const {story}=data;
    const ticket=story.commission;
    names.add(ticket.name);
    assert.deepEqual([ticket.town,ticket.price],shop.commission);
    assert.ok(ticket.values[0]<ticket.values[1]&&ticket.values[1]<ticket.values[2]);
    let s=resolveVictory(newLine(w),data).state;
    const go=(town,era)=>{s=travel(s,town,era)};
    go(5,4);go(4,4);
    s=buy(s,'commission');
    assert.throws(()=>investigate(s,story));
    go(3,3);s=buy(s,'special');
    assert.equal(s.money,70);
    go(4,4);assert.throws(()=>investigate(s,story));
    go(5,2);go(1,2);assert.throws(()=>investigate(s,story));
    go(1,1);
    assert.throws(()=>investigate(s,load(w==='sla'?'nor':'sla').story));
    const clue=investigate(s,story);
    assert.equal(clue.value,ticket.values[1]);
    assert.ok(clue.scene.length>12);
    s=clue.state;
    assert.throws(()=>investigate(s,story));
    go(5,1);go(4,4);
    const end=investigate(s,story);
    assert.equal(end.value,ticket.values[2]);
    assert.ok(end.scene.length>12);
    assert.throws(()=>investigate(end.state,story));
    assert.equal(end.state.keeper,2);
    assert.deepEqual(end.state.victories,[1]);
    assert.deepEqual([end.state.money,end.state.materials,end.state.seals],[70,1,0]);
    go(5,2);go(2,2);
    assert.throws(()=>upgrade(s,'commission'));
  }
  assert.equal(names.size,8);
});
