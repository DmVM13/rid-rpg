import assert from 'node:assert/strict';
import test from 'node:test';
import {read,load,worlds} from '../tools/load.mjs';
import {runInNewContext} from 'node:vm';
import {mkdtempSync,rmSync,readFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {tmpdir} from 'node:os';
import {join} from 'node:path';

test('The offline gallery can show all 64 lives, 704 individual layers and both city journals',()=>{
  const dir=mkdtempSync(join(tmpdir(),'rid-atlas-'));
  let html;
  try{
    const result=join(dir,'gallery.html');
    execFileSync(process.execPath,['tools/gallery.mjs',...(process.env.RID_ATLAS_TEST_LANG?[process.env.RID_ATLAS_TEST_LANG]:['']),result]);
    html=readFileSync(result,'utf8');
  }finally{rmSync(dir,{recursive:true,force:true});}
  assert.equal((html.match(/data:image\/webp;base64,/g)||[]).length,16);
  assert.doesNotMatch(html,/fetch\(|XMLHttpRequest|<script src/);
  const fields=new Map(),sheetImages=[];
  let count=0;
  const ctx={drawImage(){count++;},clearRect(){},save(){},restore(){},rotate(){},translate(){}};
  const querySelector=k=>{
    if(!fields.has(k))fields.set(k,{value:'',innerHTML:'',getContext:()=>ctx,setAttribute(){}});
    return fields.get(k);
  };
  const document={querySelector,querySelectorAll:()=>Array.from({length:8},()=>({style:{}}))};
  const sandbox={document,Image:class{set src(s){assert.ok(s.length>200000);sheetImages.push(this);this.onload();}}};
  const code=html.split('<script>')[1].split('</script>')[0];
  const api=runInNewContext(code+'\n;({data,record})',sandbox);
  const click=(target,i)=>querySelector(target).onclick({target:{closest(){return {dataset:{i}};}}});
  for(let i=0;i<worlds.length;i++){
    querySelector('#world').onchange({target:{value:i}});
    const h=api.data[i];assert.equal(h.id,worlds[i]);
    for(let t=0;t<8;t++){
      click('#faces',t);
      assert.equal(api.record().id,load(worlds[i]).story.house.heroes[t].id);
      const text=querySelector('#notes').innerHTML;
      for(const str of [h.heroes[t].name,h.heroes[t].death,h.heroes[t].ward.name])assert.ok(text.includes(str));
      for(const layer of h.rig.heroes[t].layers){
        const selector=querySelector('#layer');selector.value=layer.name;
        count=0;selector.onchange();assert.equal(count,1);
      }
      querySelector('#angle').value=2;querySelector('#angle').oninput();
      count=0;querySelector('#reset').onclick();assert.equal(count,11);
    }
    click('#switches',1);
    for(const n of h.npcs)assert.ok(querySelector('#notes').innerHTML.includes(n.line));
    click('#switches',2);
    for(const n of h.enemies)assert.ok(querySelector('#notes').innerHTML.includes(n.returnScene));
  }
  count=0;sheetImages[0].onload();assert.equal(count,0);
  assert.ok(read('client/gallery.html').includes('width=device-width'));
});
