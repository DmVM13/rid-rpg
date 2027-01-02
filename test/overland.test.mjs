import {test} from 'node:test';
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {mkdtempSync,readFileSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {runInNewContext} from 'node:vm';
import {makeLand,passable,slide,findWalk,rangeTo,riverAt,LAND_W,LAND_H} from '../game/overland.mjs';
import {read,worlds,load} from '../tools/load.mjs';
import {command,createGame} from '../game/campaign.mjs';
import {replay} from '../game/session.mjs';
import {pick} from '../balance/check.mjs';
const grid=JSON.parse(read('client/art/maps/layout.json'));
const fields=worlds.map((v,i)=>makeLand(i,grid.towns[v]));
test('Every destination in all eight fields is reachable without crossing walls or swimming',()=>{
  for(const f of fields){
    assert.equal(f.sites.length,29);
    for(const dest of [...f.sites,...f.towns]){
      const a=f.towns[0],route=findWalk(f,a,dest);
      assert.ok(passable(f,dest.x,dest.y));
      assert.ok(rangeTo(route.at(-1)??a,dest)<1);
      let start=a;
      for(const end of route){
        const n=Math.ceil(rangeTo(start,end)/4);
        for(let j=1;j<=n;j++){
          const x=start.x+(end.x-start.x)*j/n,y=start.y+(end.y-start.y)*j/n;
          assert.ok(passable(f,x,y),worlds[f.index]+' '+dest.id);
        }
        start=end;
      }
    }
  }
});
test('The river blocks off-bridge movement, bridges have open decks and field edges hold',()=>{
  for(const f of fields){
    for(const b of f.bridges){
      const p={x:b.x-113,y:b.y};slide(f,p,226,0);assert.ok(Math.abs(p.x-b.x-113)<1);
    }
    const y=402,x=riverAt(f,y);
    assert.ok(!passable(f,x,y));
    const p={x:x-113,y};slide(f,p,399,0);assert.ok(p.x<x);
    for(const [u,v] of [[0,0],[LAND_W,LAND_H],[NaN,y],[-1,24],[200,Infinity]])assert.ok(!passable(f,u,v));
    assert.ok(!passable(f,f.towns[0].x-55,f.towns[0].y-72));
  }
});
test('Caches give finite family rewards and the older atlas cannot claim them',()=>{
  const book={...load('jap'),atlas:true,overland:true},steps=[];
  let s=createGame(book);
  assert.throws(()=>command(s,{...book,overland:false},{type:'unearth',slot:0,rev:0}));
  for(let slot=0;slot<8;slot++){
    const c={type:'unearth',slot,rev:s.rev};
    s=command(s,book,c);steps.push(c);
    assert.throws(()=>command(s,book,{...c,rev:s.rev}));
  }
  assert.equal(s.line.money,65);assert.equal(s.line.materials,3);assert.equal(s.line.inventory.tonic,2);
  assert.deepEqual(replay(book,JSON.stringify({edition:s.edition,world:'jap',rev:8,steps})).state,s);
});
function runClient(){
  const folder=mkdtempSync(join(tmpdir(),'rid-roam-')),file=join(folder,'open.html');
  let src;
  try{
    execFileSync(process.execPath,['tools/travel.mjs','--open',file]);
    src=readFileSync(file,'utf8').match(/<script>([\s\S]+)<\/script>/)[1];
  }finally{rmSync(folder,{recursive:true,force:true});}
  const local=new Map(),elements={},events={};
  const element=()=>({addEventListener(){},classList:{add(){},remove(){}},style:{setProperty(){}}});
  const root=element(),notify=element(),window={scrollTo(){},addEventListener:(k,v)=>events[k]=v};
  const document={body:element(),addEventListener(){},createElement:element,querySelector:id=>id==='#root'?root:id==='#notice'?notify:null,
    getElementById:id=>root.innerHTML.includes('id="'+id+'"')?(elements[id]??=element()):null};
  const inPage={document,window,localStorage:{getItem:k=>local.get(k)??null,setItem:(k,v)=>local.set(k,v)},
    setTimeout(){},clearTimeout(){},Image:class{},requestAnimationFrame(){},cancelAnimationFrame(){}};
  // Loading is intentionally suspended. Exercise input, navigation and replay without a browser.
  return runInNewContext(src+'\n;({execute,approach,fieldKeys,travelTick,get state(){return s},get game(){return trek},get pane(){return fieldPane},get html(){return root.innerHTML},saves:()=>runs.map(r=>r.snapshot())})',inPage);
}
test('Previewing eight guardians and all forty battle sites leaves every family untouched',()=>{
  const api=runClient();
  const initial=api.saves();
  assert.match(api.html,/Battle gallery/);
  for(const [index,id] of worlds.entries()){
    const story=load(id).story;
    for(let site=1;site<=5;site++){
      api.execute({type:'gallery',mode:'land',index,site});
      assert.match(api.html,/id="battle-art"/);
      if(site>1)assert.ok(api.html.includes(story.cities[site-1]));
      api.execute({type:'gallery',mode:'fight'});
      assert.doesNotMatch(api.html,/battle-picture checker/);
    }
    api.execute({type:'gallery',mode:'cutout'});
    assert.match(api.html,/battle-picture checker/);
  }
  api.execute({type:'world',i:-1});
  assert.doesNotMatch(api.html,/id="battle-art"/);
  assert.deepEqual(api.saves(),initial);
});
test('On-foot client visits shops, switches eras in place, fights and remembers an exact position',()=>{
  const api=runClient(),send=(type,c={})=>api.execute({type,...c});
  const rest=()=>{
    for(let n=0;api.game.route.length&&n<1500;n++)api.travelTick(api.game,.05);
    assert.equal(api.game.route.length,0);
  };
  for(let i=0;i<8;i++){
    send('world',{i});
    const g=api.game;
    g.ready=true;
    const first={...g.p};
    api.fieldKeys({type:'keydown',code:'KeyD',preventDefault(){}});
    api.travelTick(g,.05);api.fieldKeys({type:'keyup',code:'KeyD'});
    assert.ok(g.p.x>first.x);
    send('epoch',{era:3});assert.equal(api.state.line.era,3);
    assert.equal(g.p.y,first.y);send('epoch',{era:1});
    api.approach('cache',1);rest();assert.equal(api.state.line.money,55);
    send('walk',{town:2,panel:'shop'});
    assert.equal(api.state.line.town,1);
    assert.ok(g.route.length>0);
    rest();
    if(api.pane==='foe'){send('backField');send('walk',{town:2,panel:'shop'});rest();}
    assert.equal(api.pane,'shop');send('buy',{key:'weapon'});
    assert.equal(api.state.line.money,7);send('backField');
    const pos={...g.p};
    send('world',{i:-1});send('world',{i});
    assert.equal(api.game.p.x,pos.x);assert.equal(api.game.p.y,pos.y);
    send('trackGate');rest();
    if(api.pane==='foe'){send('backField');send('trackGate');rest();}
    assert.equal(api.pane,'act');send('seek');
    while(api.state.fight)send('play',pick(api.state.fight));
    assert.ok(api.state.pending);send('inherit',{id:1});
    assert.ok(api.game.points.some(o=>o.kind==='echo'&&o.memory===1));
    send('world',{i:-1});
  }
});
test('Enter at a door, change worlds, return to the exact room, win the hidden duel and travel through the gate',()=>{
  const api=runClient(),send=(type,c={})=>api.execute({type,...c});
  const at=()=>[api.game.p.x,api.game.p.y];
  const walk=(kind,slot)=>{
    send('toSite',{kind,town:1,slot});
    for(let n=0;api.game.route.length&&n<1900;n++)api.travelTick(api.game,.05);
    assert.equal(api.game.route.length,0);
  };
  for(let i=0;i<8;i++){
    send('world',{i});
    walk('door');assert.equal(api.state.inside.kind,'house');
    const outside=[api.state.inside.x,api.state.inside.y];
    walk('witness');assert.equal(api.pane,'witness');send('witness');assert.equal(api.state.line.inventory.ration,1);
    const inside=at();
    send('world',{i:-1});send('world',{i});assert.deepEqual(at(),inside);
    walk('shop');assert.equal(api.pane,'shop');send('backField');
    walk('exit');assert.equal(api.state.inside,null);assert.deepEqual(at(),outside);
    walk('vault');assert.equal(api.pane,'vault');send('goInside',{kind:'vault'});
    assert.equal(api.game.f.kind,'vault');
    for(const slot of [1,0]){
      walk('stone',slot);assert.equal(api.pane,'stone');send('inscription',{slot});send('backField');
    }
    walk('bell');assert.equal(api.pane,'bell');
    for(let option=0;option<3&&!api.state.depths.solved;option++)send('ringBell',{option});
    walk('guardian');assert.equal(api.pane,'guardian');send('challenge');
    assert.equal(api.state.mode,'vault');
    const battlePoint=at();
    send('play',pick(api.state.fight));send('world',{i:-1});send('world',{i});
    assert.ok(api.state.fight.guardian);
    while(api.state.fight)send('play',pick(api.state.fight));
    assert.deepEqual(at(),battlePoint);
    assert.equal(api.pane,'guardian');send('bequest',{option:i%2});send('outside');
    assert.ok(api.game.points.some(q=>q.kind==='legacy'));
    walk('portal');assert.equal(api.pane,'portal');
    send('crossGate',{i:(i+1)%8});assert.equal(api.game.index,(i+1)%8);assert.equal(api.game.near.kind,'portal');
    send('interact');send('crossGate',{i});
    assert.equal(api.game.index,i);assert.ok(api.state.depths.cleared);
    send('world',{i:-1});
  }
});
