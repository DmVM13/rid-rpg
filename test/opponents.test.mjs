import test from 'node:test';
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {mkdtempSync,rmSync,readFileSync,statSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {runInNewContext} from 'node:vm';
import {bestiary} from '../tools/foes.mjs';
import {worlds,read,load} from '../tools/load.mjs';
import {artList} from '../tools/manifest.mjs';
import {paintLayers} from '../client/rig.mjs';
import {roadReply,beginRoad,roadMoves,takeRoad} from '../game/road.mjs';
import {answer} from '../game/duel.mjs';
import {pick} from '../balance/check.mjs';

const books=worlds.map(bestiary);
test('Every roster entry, tile, plate, chapter, opponent and boss act refers to the same record',()=>{
  const jobs=artList().filter(j=>/\.(enemy|boss)\./.test(j.id));
  assert.equal(jobs.filter(j=>j.id.includes('.enemy.')).length,48);
  assert.equal(jobs.length,72);
  const voices=new Set(),keepsakes=new Set(),names=new Set();
  let count=0;
  for(const w of books){
    const story=load(w.id).story,notes=JSON.parse(read('story/foes/'+w.id+'.json'));
    const chapter=read('docs/bestiary/'+w.id+'.md');
    const rig=JSON.parse(read('client/art/foes/'+w.id+'.json'));
    assert.deepEqual(Object.keys(notes),story.roster);
    assert.deepEqual(rig.figures.map(f=>f.key),story.roster);
    assert.deepEqual(rig.cell,[480,480]);
    assert.ok(statSync(rig.file).size>100000);
    const occupied=[];
    for(const [i,p] of w.figures.entries()){
      const f=rig.figures[i],job=jobs.find(j=>j.id===f.id);
      assert.deepEqual(job.grid,[3,3]);assert.equal(job.tile,i);assert.equal(job.layers,f.layers.length);
      assert.equal(f.id,w.id+(i<6?'.enemy.':'.boss.')+p.key);assert.equal(f.name,p.name);
      assert.ok(chapter.includes(f.id)&&chapter.includes(p.gesture));
      for(const field of ['origin','reason','returnScene','appearance','gesture'])assert.ok(p[field]?.length,w.id+' '+field);
      if(i<6){
        assert.ok(p.town>=1&&p.town<=5&&p.tell.length===4&&p.peace&&p.keepsake);
        keepsakes.add(p.keepsake);voices.add(p.voice);
      }else{
        assert.deepEqual(p.acts,[[1,3],[2,4],[5]][i-6]);
        assert.ok(p.exit&&p.first&&p.second&&p.phase&&p.before&&p.after&&p.relic.length===3);
        assert.ok(i===8?p.climax&&!p.rematch:p.rematch&&!p.climax);
        for(const a of p.acts){
          assert.equal(w.acts[a-1].boss,p.key);
          const move=answer({act:a,boss:p.key}).map(s=>s[0].toUpperCase()+s.slice(1)).join(' → ');
          assert.ok(chapter.includes('Phase two knot · '+move));
        }
        voices.add(p.phase);
        if(p.rematch)voices.add(p.rematch);
      }
      names.add(f.id);count+=f.layers.length;
      assert.ok(f.layers.length>=5&&f.layers.length<=12);
      assert.equal(new Set(f.layers.map(t=>t.name)).size,f.layers.length);
      assert.deepEqual(f.draw.slice().sort((a,b)=>a-b),f.layers.map((_,n)=>n));
      for(const t of f.layers){
        const [x,y,a,b]=t.rect,[u,v]=t.origin;
        assert.ok([x,y,a,b,u,v,...t.pivot].every(Number.isInteger));
        assert.ok(a>0&&b>0&&x>=0&&y>=0&&x+a<=rig.size[0]&&y+b<=rig.size[1]);
        assert.ok(u>=0&&v>=0&&u+a<=480&&v+b<=480);
        assert.ok(occupied.every(([l,m,j,k])=>x+a<=l||l+j<=x||y+b<=m||m+k<=y));
        occupied.push(t.rect);
        let root=t;
        for(let n=0;root.parent;n++){
          assert.ok(n<f.layers.length);root=f.layers.find(l=>l.name===root.parent);assert.ok(root);
        }
        assert.equal(root,f.layers[0]);
      }
      let draws=0,rotations=0;
      const context={clearRect(){},translate(){},save(){},restore(){},rotate(){rotations++;},drawImage(){draws++;}};
      paintLayers(context,{},rig,i,{angles:{[f.layers[1].name]:1}});
      assert.equal(draws,f.layers.length);assert.ok(rotations>=1);
      paintLayers(context,{},rig,i,{only:f.layers[0].name});assert.equal(draws,f.layers.length+1);
      if(f.key==='oro')assert.equal(f.layers.filter(l=>l.name.startsWith('neck')).length,8);
    }
  }
  assert.equal(count,534);assert.equal(voices.size,88);assert.equal(keepsakes.size,48);assert.equal(names.size,72);
});

test('Peace requires a reply, a mimic remembers, the close cannot pay twice, all six patterns are beatable by force',()=>{
  for(let i=0;i<6;i++){
    const a=Object.freeze(beginRoad(i));
    assert.throws(()=>takeRoad(a,'peace'));
    const b=takeRoad(a,'guard'),c=takeRoad(b,roadReply(b));
    assert.equal(c.step,2);assert.equal(c.hp,a.hp);assert.equal(c.foe,a.foe);
    assert.equal(roadMoves(c)[0],'peace');
    const peace=takeRoad(c,'peace');
    assert.equal(peace.status,'peace');assert.deepEqual(roadMoves(peace),[]);assert.throws(()=>takeRoad(peace,'peace'));
    let v=takeRoad(c,'cut');
    while(v.status==='playing')v=takeRoad(v,'cut');
    assert.equal(v.status,'won');
    let idle=a;
    for(let n=0;n<10;n++)idle=takeRoad(idle,'guard');
    assert.equal(idle.status,'lost');
  }
  const b=takeRoad(beginRoad(5),'spell');assert.equal(roadReply(b),'cut');
  assert.throws(()=>takeRoad(b,'spell'));assert.throws(()=>beginRoad(6));
});
test('Offline controls reach 48 keepsakes and 40 phase changes and wins without a network or a campaign save',()=>{
  const dir=mkdtempSync(join(tmpdir(),'rid-foes-'));
  let html;
  try{
    const path=join(dir,'book.html');
    execFileSync(process.execPath,['tools/bestiary.mjs',path,...(process.env.RID_FOE_LOCALE?[process.env.RID_FOE_LOCALE]:[])]);
    html=readFileSync(path,'utf8');
  }finally{rmSync(dir,{recursive:true,force:true});}
  assert.equal((html.match(/data:image\/webp;base64,/g)||[]).length,16);
  assert.ok(!/<script src|fetch\(|XMLHttpRequest|localStorage|__LANG__/.test(html));
  const nodes=Object.fromEntries(['#pick','#world','h1','article','aside'].map(n=>[n,{setAttribute(){}}]));
  const document={querySelector:q=>nodes[q],addEventListener(){},documentElement:{style:{setProperty(){}}}};
  const api=runInNewContext(html.match(/<script>([\s\S]+)<\/script>/)[1]+
    '\n;({navigate,chooseSubject,chooseRegion,subject,get b(){return bout},get wins(){return victories.size},get count(){return collected.size}})',
    {document,Image:class{},window:{scrollTo(){}}});
  const nav=cmd=>{
    assert.ok(nodes.article.innerHTML.includes('data-nav="'+cmd+'"'),cmd);
    api.navigate(cmd);
    assert.doesNotMatch(nodes.article.innerHTML,/undefined|NaN/);
  };
  for(let i=0;i<8;i++){
    api.chooseRegion(i);
    for(let j=0;j<9;j++){
      api.chooseSubject(j);nav('screen.0');nav('portrait');nav('screen.2');nav('pose');nav('spread');nav('reset');nav('screen.1');
      const p=api.subject();
      if(j<6){
        nav('play.guard');nav('play.'+roadReply(api.b));nav('play.peace');
        assert.ok(nodes.article.innerHTML.includes(p.keepsake));
      }else for(const [index,act] of p.acts.entries()){
        nav('visit.'+index);assert.equal(api.b.act,act);
        let heard=false;
        while(api.b.status==='playing'){
          if(api.b.phase===2&&nodes.article.innerHTML.includes(index?p.rematch:p.phase))heard=true;
          nav('play.'+pick(api.b).key);
        }
        assert.ok(heard);assert.equal(api.b.status,'won');
        assert.ok(nodes.article.innerHTML.includes(p.exit));
      }
    }
  }
  assert.equal(api.wins,40);assert.equal(api.count,48);
});
