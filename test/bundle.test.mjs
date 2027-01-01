import {test} from 'node:test';
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {mkdtempSync,readFileSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {runInNewContext} from 'node:vm';
import {pick,path} from '../balance/check.mjs';
import {load} from '../tools/load.mjs';
import {command,createGame,EDITION} from '../game/campaign.mjs';

function build(){
  const folder=mkdtempSync(join(tmpdir(),'rid-test-'));
  try{
    const file=join(folder,'rid.html');
    execFileSync(process.execPath,['tools/build.mjs',file]);
    return readFileSync(file,'utf8');
  } finally {rmSync(folder,{recursive:true,force:true});}
}
const html=build();
const script=html.match(/<script>([\s\S]+)<\/script>/)[1];
// Render contract without a browser. Verifies commands and markup, not layout, touch or actual storage.
function renderer(map=new Map(),art=null){
  const views={'#app':{},'#sheet':{open:false,showModal(){this.open=true;},close(){this.open=false;}},'#status':{}};
  const stub={document:{querySelector:id=>views[id],addEventListener(){}},
    window:{scrollTo(){},localStorage:{getItem:k=>map.get(k)??null,setItem:(k,v)=>map.set(k,v)}},
    setTimeout(){},clearTimeout(){}};
  if(art){
    views['#keeper-pose']=art.canvas;
    stub.Image=art.Sheet;
  }
  const api=runInNewContext(script+'\n;({respond,get s(){return run.state;}})',stub);
  const frame=()=>views['#sheet'].open?views['#sheet'].innerHTML:views['#app'].innerHTML;
  const fire=code=>{
    assert.ok(frame().includes('data-do="'+code+'"'),'missing control '+code);
    api.respond(code);
    assert.doesNotMatch(frame(),/undefined|NaN/);
  };
  return {api,fire,frame};
}
test('Offline artifact has five embedded illustrations, no script or font dependency, no connection',()=>{
  assert.equal((html.match(/data:image\/webp;base64,/g)||[]).length,5);
  assert.doesNotMatch(html,/<script src|@import |__family_art__|__lanterns_art__|fetch\(|XMLHttpRequest/);
  assert.ok(html.includes("default-src 'none'"));
});
test('Five playable watches, first call, inherited sword and archive duel',()=>{
  const map=new Map();
  let {api,fire,frame}=renderer(map);
  assert.match(frame(),/Kenji/);
  fire('blade');fire('smith');fire('buy:weapon');
  fire('tab:Lineage');fire('clan');fire('ally:0');
  for(let i=1;i<=5;i++){
    fire('challenge');
    assert.match(frame(),new RegExp('id="keeper-pose" data-slot="'+(i-1)+'"'));
    if(i===2){fire('call');fire('play:call:1');}
    while(api.s.fight){
      const b=api.s.fight,{key,who}=pick(b);
      if(key==='call')fire('call');
      fire('play:'+key+(who?':'+who:''));
    }
    assert.equal(api.s.pending,true);
    if(i===1) ({api,fire,frame}=renderer(map));
    assert.match(frame(),/inherits/);
    fire('inherit:'+i);
    if(i===1){fire('tab:Market');fire('upgrade:weapon:');fire('buy:armour');fire('tab:Lineage');}
  }
  assert.equal(api.s.line.cycle,2);assert.ok(api.s.firstCall);
  fire('members');fire('member:1');fire('memory:1');fire('replay:1');
  fire('exit');fire('retreat');fire('tab:Journal');fire('ending');
  assert.match(frame(),/weather wrong/);
});
test('Era travel, optional quests and both charm clues work in the assembled script',()=>{
  const {api,fire,frame}=renderer();
  fire('tab:Journal');fire('quest:jap_9');fire('choose:jap_9:0');fire('close');
  fire('tab:Lineage');fire('challenge');
  while(api.s.fight)fire('play:'+pick(api.s.fight).key);
  fire('inherit:1');fire('tab:Market');fire('town:3');fire('buy:special');
  fire('town:4');fire('buy:commission');
  for(let i=0;i<2;i++){fire('trace');fire('trail');fire('close');}
  assert.equal(api.s.line.inventory.commission.level,2);
  fire('tab:Map');fire('era:5');fire('visit:5');
  assert.equal(api.s.mode,'preview');
  assert.doesNotMatch(frame(),/There were nine thresholds/);
  fire('exit');fire('retreat');
  assert.equal(api.s.line.keeper,2);
});
test('Household can be completed, reloaded and played through the shipped Japanese controls',()=>{
  const saved=new Map();
  let {frame,fire,api}=renderer(saved);
  fire('tab:Map');fire('street');assert.match(frame(),/Fumi/);fire('close');
  fire('tab:Lineage');fire('personal:1');fire('invest');fire('htravel:2');fire('resolve:1');
  fire('train:1:0');fire('pledge:child');fire('clan');fire('ally:0');fire('personal:1');fire('promise:yes');fire('close');
  ({frame,fire,api}=renderer(saved));
  assert.equal(api.s.personal.married,true);
  fire('challenge');
  while(api.s.fight)fire('play:'+pick(api.s.fight).key);
  assert.match(frame(),/Smile/);fire('inherit:1');fire('member:1');fire('personal:1');
  assert.match(frame(),/Itsuki/);assert.match(frame(),/Nao/);fire('close');fire('memory:1');
  fire('steward:1');assert.equal(api.s.fight.steward.name,'Itsuki');
  assert.doesNotMatch(frame(),/keeper-pose/);
});
test('The first duel swaps the fallback for eleven pieces after decoding and changes the guard pose',()=>{
  let img,draws=0,rotations=0,shown=false;
  const ctx={save(){},restore(){},clearRect(){},translate(){},rotate(){rotations++;},drawImage(){draws++;}};
  const mock={canvas:{dataset:{slot:'0'},getContext:()=>ctx,parentElement:{classList:{add(){shown=true;}}}},
    Sheet:class{set src(value){assert.match(value.slice(0,20),/data:image\/webp/);img=this;}}};
  const {fire}=renderer(new Map(),mock);
  fire('challenge');assert.equal(shown,false);
  img.complete=true;img.naturalWidth=1536;img.onload();
  assert.equal(draws,11);assert.equal(shown,true);assert.equal(rotations,0);
  fire('play:guard');assert.equal(draws,22);assert.ok(rotations>0);
});
test('The eighth receipt offers a named branch, persists the choice and enters IX under that class',()=>{
  const book=load('jap'),steps=[],h=book.story.house.heroes[7],id=h.id;
  let s=createGame(book);
  function add(action){
    const next={...action,rev:s.rev};s=command(s,book,next);steps.push(next);
  }
  for(const step of path(book,8).steps.slice(0,-1)){
    if(s.history.length===7&&!s.pending&&!s.personal){
      add({type:'invest',id});add({type:'travel',town:h.quest.finish});
      add({type:'resolve',id,choice:0});add({type:'pledge',id,link:'student'});add({type:'travel',town:h.act});
    }
    add(step);
  }
  const map=new Map([[EDITION+'.jap.'+(s.rev%2),JSON.stringify({edition:EDITION,world:'jap',rev:s.rev,steps})]]);
  const receipt=renderer(map);assert.ok(receipt.frame().includes(h.ward.name));receipt.fire('branch:8');
  const live=renderer(map);assert.equal(live.api.s.claim.name,h.ward.name);
  live.fire('details:9');live.fire('close');live.fire('challenge');
  assert.doesNotMatch(live.frame(),/keeper-pose/);assert.equal(live.api.s.fight.role,h.ward.role);
});

test('All six Japanese road exercises have local artwork, peace and no permanent campaign consequence',()=>{
  const {api,fire,frame}=renderer();
  const {story}=load('jap');
  fire('tab:Map');
  for(const [i,e] of story.house.enemies.entries()){
    if(api.s.line.town!==e.town)fire('town:'+e.town);
    const before=JSON.stringify(api.s);
    fire('street');fire('rehearse:'+e.id);
    assert.ok(frame().includes('id="opponent-pose" data-slot="'+i+'"'));
    fire('answer:'+e.id+':guard');
    fire('answer:'+e.id+':'+([0,4].includes(story.tells[i])?'cut':'spell'));
    fire('answer:'+e.id+':peace');
    assert.ok(frame().includes(e.returnScene));
    fire('close');assert.equal(JSON.stringify(api.s),before);
  }
});
