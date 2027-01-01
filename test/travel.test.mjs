import {test} from 'node:test';
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {mkdtempSync,readFileSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {runInNewContext} from 'node:vm';
import {pick,path} from '../balance/check.mjs';
import {load,worlds} from '../tools/load.mjs';
import {routeTo} from '../game/atlas.mjs';
import {createGame,command} from '../game/campaign.mjs';
import {roads} from '../reader/route.mjs';
import {roadReply} from '../game/road.mjs';

const folder=mkdtempSync(join(tmpdir(),'rid-atlas-'));
const target=join(folder,'atlas.html');
function build(){
  try{
    execFileSync(process.execPath,['tools/travel.mjs',target]);
    return readFileSync(target,'utf8');
  } finally {rmSync(folder,{recursive:true,force:true});}
}
const html=build();
function harness(map=new Map()){
  const view={style:{setProperty(){}},addEventListener(){}};
  const notice={classList:{add(){},remove(){}}};
  const sandbox={document:{querySelector:id=>id==='#root'?view:id==='#notice'?notice:null},
    window:{innerWidth:390,scrollTo(){}},setTimeout(){},clearTimeout(){},
    localStorage:{getItem:k=>map.get(k)??null,setItem:(k,v)=>map.set(k,v)}};
  const api=runInNewContext(html.match(/<script>([\s\S]+)<\/script>/)[1]+
    '\n;({execute,runs,get state(){return s}})',sandbox);
  const send=(type,opts={})=>{
    const cmd={type,...opts};
    const entries=Array.from(view.innerHTML.matchAll(/data-c="([^"]+)"([^>]*)>/g))
      .filter(m=>!m[2].includes('disabled')).map(m=>JSON.parse(m[1].replaceAll('&quot;','"')));
    const control=entries.find(x=>Object.entries(cmd).every(([k,v])=>v===x[k]));
    assert.ok(control,'Missing enabled control '+JSON.stringify(cmd));
    api.execute(control);
    assert.doesNotMatch(view.innerHTML,/undefined|NaN|\[object Object\]/);
  };
  return {send,api,view};
}
test('The atlas embeds eight regional scenes, five goods and host sheets, and sixteen cast sheets',()=>{
  assert.equal(html.match(/data:image\/webp;base64,/g).length,29);
  assert.doesNotMatch(html,/<script src|@import |fetch\(|XMLHttpRequest/);
  assert.match(html,/default-src 'none'/);
  const {view}=harness();
  assert.equal(view.innerHTML.match(/class="world"/g).length,8);
});
test('Every marker walks legal edges in two hops or fewer',()=>{
  for(let a=1;a<=5;a++)for(let b=1;b<=5;b++){
    const trail=routeTo(a,b);
    assert.equal(trail[0],a);assert.equal(trail.at(-1),b);assert.ok(trail.length<=3);
    for(let i=1;i<trail.length;i++)assert.ok(roads.some(e=>e.includes(trail[i])&&e.includes(trail[i-1])));
  }
  assert.throws(()=>routeTo(1,0));assert.throws(()=>routeTo(6,1));
});
test('All towns, trading panels, contracts, meetings, local quests and save reload',()=>{
  const backup=new Map(),{api,send}=harness(backup);
  for(let i=0;i<8;i++){
    send('world',{i});
    const {story}=load(worlds[i]);
    send('hosts');send('roadlines');send('contract',{town:4});
    send('panel',{panel:'shop'});send('buy',{key:'ration'});
    for(let n=1;n<=5;n++){
      send('walk',{town:n,panel:'town'});
      for(const panel of ['shop','bag','act','quests','family','town'])send('panel',{panel});
      for(const [slot,e] of story.house.enemies.entries())if(e.town===n){
        send('scout',{slot,...(slot===0?{meal:true}:{})});
        if(slot===0)assert.equal(api.state.road.hp,34);
        for(const key of ['guard',roadReply(api.state.road),'peace'])send('step',{key});
        assert.equal(api.state.result.outcome,'peace');
      }
    }
    assert.equal(api.state.deliveries,1);assert.equal(api.state.line.money,96);
    send('walk',{town:1,panel:'town'});send('scout',{slot:0});
    for(const key of ['guard',roadReply(api.state.road),'peace'])send('step',{key});
    assert.equal(api.state.result.silver,0);
    send('panel',{panel:'quests'});
    send('choose',{option:0});assert.equal(api.state.journal.length,1);
    const p=story.house.heroes[0];
    send('walk',{town:p.quest.start,panel:'town'});send('panel',{panel:'family'});
    send('invest');send('walk',{town:p.quest.finish,panel:'family'});
    send('resolve',{choice:0});send('train',{path:1,leaf:1});
    send('world',{i:-1});
  }
  const reload=harness(backup);
  for(let i=0;i<8;i++)assert.equal(reload.api.runs[i].snapshot(),api.runs[i].snapshot());
});
test('The visible controls can buy, upgrade, defeat 40 watches, inherit and return to previous acts',()=>{
  const {api,send,view}=harness();
  for(let i=0;i<8;i++){
    send('world',{i});
    const run=path({...load(worlds[i]),atlas:true});
    assert.ok(!run.failed);
    for(const c of run.steps){
      const {type,rev,...args}=c;
      if(type==='travel'){send('walk',{town:c.town,panel:'town'});continue;}
      if(type==='buy'||type==='upgrade')send('panel',{panel:'shop'});
      if(type==='seek')send('panel',{panel:'act'});
      send(type,args);
    }
    assert.equal(api.state.history.length,5);
    assert.equal(api.state.line.cycle,2);
    send('panel',{panel:'family'});send('seek',{memory:1});
    assert.equal(api.state.mode,'memory');
    while(api.state.fight)send('play',pick(api.state.fight));
    assert.ok(api.state.records[1]);
    send('walk',{town:1,panel:'town'});send('dedicate',{option:0});
    send('walk',{town:3,era:3});send('panel',{panel:'town'});
    assert.equal(api.state.dedication,0);
    send('panel',{panel:'shop'});send('buy',{key:'ink'});
    send('panel',{panel:'bag'});send('recall',{id:2});
    assert.equal(api.state.line.inventory.ink,0);
    assert.equal(api.state.readings[2],true);
    assert.equal(api.state.records[2],undefined);
    send('walk',{town:5,era:5});send('seek');
    assert.equal(api.state.mode,'preview');send('retreat');
    send('world',{i:-1});
  }
  send('ring',{name:'jap'});send('ring',{name:'chi'});
  assert.ok(view.innerHTML.includes('resetRing'));
  assert.match(view.innerHTML,/40 \/ 40/);
});
test('New supplies stay in the atlas and a retreat never debits a flask',()=>{
  const book={...load('egy'),atlas:true};
  let state=createGame(book);
  const run=(type,args={})=>state=command(state,book,{type,rev:state.rev,...args});
  assert.throws(()=>command(state,{...book,atlas:false},{type:'buy',key:'stimulant',rev:0}));
  run('buy',{key:'stimulant'});run('buy',{key:'ward'});run('seek');
  run('play',{key:'stimulant'});
  assert.equal(state.fight.wardUsed,true);
  assert.equal(state.fight.boosts,1);
  run('retreat');assert.equal(state.line.inventory.stimulant,1);assert.equal(state.line.inventory.ward,1);
  assert.throws(()=>run('scout',{slot:1}));
  assert.throws(()=>run('contract',{town:1}));
  assert.throws(()=>run('scout',{slot:0,meal:true}));
});
