import {test} from 'node:test';
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {mkdtempSync,readFileSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {runInNewContext} from 'node:vm';
import {pick} from '../balance/check.mjs';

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
function renderer(map=new Map()){
  const views={'#app':{},'#sheet':{open:false,showModal(){this.open=true;},close(){this.open=false;}},'#status':{}};
  const stub={document:{querySelector:id=>views[id],addEventListener(){}},
    window:{scrollTo(){},localStorage:{getItem:k=>map.get(k)??null,setItem:(k,v)=>map.set(k,v)}},
    setTimeout(){},clearTimeout(){}};
  const api=runInNewContext(script+'\n;({respond,get s(){return run.state;}})',stub);
  const frame=()=>views['#sheet'].open?views['#sheet'].innerHTML:views['#app'].innerHTML;
  const fire=code=>{
    assert.ok(frame().includes('data-do="'+code+'"'),'missing control '+code);
    api.respond(code);
    assert.doesNotMatch(frame(),/undefined|NaN/);
  };
  return {api,fire,frame};
}
test('Offline artifact has two embedded illustrations, no script or font dependency, no connection',()=>{
  assert.equal((html.match(/data:image\/webp;base64,/g)||[]).length,2);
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
