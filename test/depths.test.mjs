import {test} from 'node:test';
import assert from 'node:assert/strict';
import {load,worlds,read} from '../tools/load.mjs';
import {makeLand,findWalk,passable,rangeTo} from '../game/overland.mjs';
import {fieldLandmarks,makeInterior,patrol} from '../game/rooms.mjs';
import {createGame,command} from '../game/campaign.mjs';
import {GUARDIANS} from '../game/depths.mjs';
import {session,replay} from '../game/session.mjs';
import {pick,drill} from '../balance/check.mjs';

const pins=JSON.parse(read('client/art/maps/layout.json')).towns;
const tales=JSON.parse(read('story/depths.json'));
const bookFor=id=>({...load(id),atlas:true,overland:true});
function accessible(f,start,point){
  assert.ok(passable(f,point.x,point.y));
  const path=findWalk(f,start,point);
  assert.ok(rangeTo(path.at(-1)??start,point)<.01,point.id);
  for(const to of path){
    const steps=Math.ceil(rangeTo(start,to)/4);
    for(let j=1;j<=steps;j++)
      assert.ok(passable(f,start.x+(to.x-start.x)*j/steps,start.y+(to.y-start.y)*j/steps),point.id);
    start=to;
  }
}
test('All 40 doors, eight gates, eight descents, patrols and both states of the northern hall are reachable',()=>{
  const layouts=new Set();
  for(const [index,id] of worlds.entries()){
    const f=makeLand(index,pins[id]),landmarks=fieldLandmarks(f,1);
    assert.equal(landmarks.length,8);
    for(const q of landmarks)accessible(f,f.towns[0],q);
    for(const q of f.sites.filter(a=>a.kind==='foe')){
      for(let t=0;t<11;t+=.25){patrol(f,q,t);assert.ok(passable(f,q.x,q.y));}
    }
    for(let town=1;town<=5;town++){
      const room=makeInterior(index,{kind:'house',town});
      assert.equal(room.sites.length,3);
      for(const q of room.sites)accessible(room,room.spawn,q);
    }
    for(const solved of [false,true]){
      const room=makeInterior(index,{kind:'vault',town:1},solved);
      assert.equal(room.rooms.length,7);
      assert.equal(passable(room,2112,1120),solved);
      assert.equal(room.sites.some(a=>a.kind==='guardian'),solved);
      for(const q of room.sites)accessible(room,room.spawn,q);
      if(solved)layouts.add(JSON.stringify(room.tiles));
    }
  }
  assert.equal(layouts.size,8);
});
test('A house gives one local gift, keeps the floor anchor and blocks remote encounters',()=>{
  for(const id of worlds){
    const book=bookFor(id);let state=createGame(book);
    const send=(type,other={})=>state=command(state,book,{type,...other,rev:state.rev});
    assert.throws(()=>send('enter',{kind:'house',town:2,x:0,y:0}));
    assert.throws(()=>send('enter',{kind:'house',town:1,x:Infinity,y:987}));
    for(let town=1;town<=5;town++){
      send('walk',{town});
      send('enter',{kind:'house',town,x:853.3,y:1823});
      assert.equal(state.inside.x,853.3);
      for(const name of ['seek','travel','walk','unearth','challenge','inscription'])assert.throws(()=>send(name));
      send('witness');assert.throws(()=>send('witness'));send('outside');
    }
    assert.deepEqual(state.witnesses,[1,2,3,4,5]);
    assert.equal(state.line.money,54);assert.equal(state.line.materials,1);
    for(const k of ['ink','ration','stimulant'])assert.equal(state.line.inventory[k],1);
    assert.throws(()=>command(state,{...book,overland:false},{type:'enter',kind:'house',town:5,x:0,y:0,rev:state.rev}));
  }
});
test('Every cold start can solve the trial. Victory, choice, succession and a mid-duel reload replay exactly',()=>{
  for(const [index,id] of worlds.entries()){
    const book=bookFor(id),slots=new Map();
    const disk={getItem:k=>slots.get(k)??null,setItem:(k,v)=>slots.set(k,v)};
    let run=session(book,disk);
    const send=(type,other={})=>run.run({type,...other,rev:run.state.rev});
    const enter=()=>send('enter',{kind:'vault',town:1,x:800,y:1770});
    const act=()=>send('play',pick(run.state.fight));
    const answer=GUARDIANS[id].right;
    assert.ok(tales[id].options[answer]);assert.equal(tales[id].clues.length,2);
    enter();assert.throws(()=>send('challenge'));assert.throws(()=>send('witness'));
    send('inscription',{slot:1});assert.throws(()=>send('inscription',{slot:1}));
    send('outside');enter();
    assert.throws(()=>send('ringBell',{option:answer}));
    send('inscription',{slot:0});send('ringBell',{option:(answer+1)%3});
    assert.ok(run.state.depths.wrong);assert.throws(()=>send('challenge'));
    send('ringBell',{option:answer});assert.throws(()=>send('bequest',{option:0}));
    send('challenge');assert.equal(drill(run.state.fight,'tap').win,0);
    while(run.state.fight)send('play',{key:'cut'});
    assert.equal(run.state.result.type,'lost');assert.equal(run.state.line.money,50);
    send('challenge');act();send('retreat');send('challenge');act();
    const old=run.state;run=session(book,disk);assert.deepEqual(run.state,old);
    while(run.state.fight)act();
    assert.equal(run.state.result.type,'vault');
    assert.equal(run.state.pending,false);assert.equal(run.state.history.length,0);
    assert.equal(run.state.line.money,62);assert.equal(run.state.line.materials,1);
    const option=index%2;
    send('bequest',{option});
    send('outside');enter();assert.throws(()=>send('bequest',{option:1-option}));
    assert.throws(()=>send('challenge'));send('outside');send('seek');
    while(run.state.fight)act();
    assert.ok(run.state.pending);send('inherit',{id:1});
    assert.equal(run.state.depths.founder,1);
    assert.equal(run.state.line.inventory[option?'ward':'ration'],1);
    assert.deepEqual(replay(book,run.snapshot()).state,run.state);
  }
});
test('An unopened parcel goes to the next keeper exactly once, even after a retreat, defeat and second succession',()=>{
  for(const id of worlds){
    const book=bookFor(id);let s=createGame(book);
    const send=(type,other={})=>s=command(s,book,{type,...other,rev:s.rev});
    assert.equal(tales[id].returns.length,5);
    for(let town=1;town<=5;town++){
      send('walk',{town});send('enter',{kind:'house',x:400,y:700,town});
      assert.throws(()=>send('witness',{defer:1}));send('witness',{defer:true});
      assert.throws(()=>send('witness'));send('outside');
    }
    send('walk',{town:1,era:1});send('seek');send('retreat');send('seek');
    while(s.fight)send('play',{key:'focus'});
    assert.equal(s.result.type,'lost');assert.equal(s.history.length,0);
    assert.deepEqual(s.line.inventory,{});assert.equal(s.line.money,50);
    send('seek');while(s.fight)send('play',pick(s.fight));
    assert.ok(s.pending);
    const extra=s.line.money-s.result.silver-50;assert.equal(extra,8);
    assert.equal(s.line.inventory.ration,2);assert.equal(s.line.inventory.ink,2);
    assert.equal(s.line.inventory.stimulant,2);
    send('inherit',{id:1});send('walk',{town:2,era:2});
    send('seek');while(s.fight)send('play',pick(s.fight));
    assert.equal(s.history.length,2);assert.equal(s.line.inventory.ration,2);
    assert.equal(s.line.inventory.ink,2);assert.equal(s.line.inventory.stimulant,2);
  }
});
