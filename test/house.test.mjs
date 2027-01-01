import test from 'node:test';
import assert from 'node:assert/strict';
import {worlds,load,read} from '../tools/load.mjs';
import {keeperPage,personalMove} from '../game/house.mjs';
import {startDuel,advance} from '../game/duel.mjs';
import {command,createGame,EDITION,living} from '../game/campaign.mjs';
import {replay} from '../game/session.mjs';
import {paintLayers} from '../client/rig.mjs';
import {artList} from '../tools/manifest.mjs';
import {statSync} from 'node:fs';
import {path,pick} from '../balance/check.mjs';
const books=worlds.map(load);
const corpus=books.flatMap(({story})=>story.house.heroes);
const uniq=(arr,n=arr.length)=>assert.equal(new Set(arr).size,n);
test('Canonical eight-person timelines, unique quests, scenes, trees and 48 complete road histories',()=>{
  uniq(corpus.map(p=>p.id),64);
  uniq(corpus.flatMap(h=>[h.partner.id,h.ward.id,h.id]),192);
  for(const key of ['birth','secret','persona','death'])uniq(corpus.map(h=>h[key]));
  uniq(corpus.flatMap(h=>h.scene),128);
  uniq(corpus.map(h=>h.quest.name));
  uniq(corpus.map(h=>h.branches.flatMap(b=>[b.when,...b.leaves.map(l=>l.fx)]).join('/')));
  uniq(corpus.flatMap(h=>h.branches.flatMap(b=>b.leaves.map(l=>l.id))),256);
  uniq(books.flatMap(b=>b.story.house.enemies.map(e=>e.origin)),48);
  for(const {story:s} of books){
    const h=s.house;
    assert.equal(h.heroes.length,8);assert.equal(h.npcs.length,5);
    assert.deepEqual(h.enemies.map(e=>e.id),s.roster.slice(0,6));
    assert.deepEqual(h.npcs.map(n=>n.town),[1,2,3,4,5]);
    for(const [i,p] of h.heroes.entries()){
      assert.equal(s.cast[i].name,p.name);
      assert.equal(p.role,s.cast[i].role);
      assert.equal(s.acts[i%5].boss,p.boss);
      assert.equal(p.act,(i%5)+1);
      if(i<5)assert.equal(s.acts[i].ending,p.death);
      if(i<7)assert.equal(p.successor,h.heroes[i+1].name);
      uniq(p.branches.map(b=>b.when),2);uniq(p.branches.flatMap(b=>b.leaves.map(l=>l.fx)),4);
      assert.equal(p.quest.choices.length,2);
      assert.ok(!s.cast.some(c=>[p.ward.name,p.partner.name].includes(c.name)));
      for(const t of [p.quest.start,p.quest.finish])assert.ok(s.cities[t-1]);
    }
    assert.equal(keeperPage(s,9),null);
    for(const e of h.enemies)assert.ok(e.origin&&e.returnScene&&e.tell.length===4);
  }
});
test('704 placed layers, valid parent chains, no overlaps in storage, 64 bind poses',()=>{
  const list=artList().filter(a=>a.rig&&a.id.includes('.keeper.'));assert.equal(list.length,64);
  for(const {story} of books) {
    const rig=JSON.parse(read('client/art/houses/'+story.id+'.json'));
    assert.ok(statSync(rig.file).size>100000);
    const placed=[];
    for(const [i,h] of rig.heroes.entries()){
      const art=list.find(a=>a.id===h.id);
      assert.equal(art.tile,i);assert.equal(h.name,story.cast[i].name);assert.equal(h.layers.length,11);
      const all=h.layers.map(p=>p.name);uniq(all);
      for(const part of h.layers){
        const [x,y,w,d]=part.rect;
        assert.ok(x>=0&&y>=0&&w>0&&d>0&&w+x<=rig.size[0]&&d+y<=rig.size[1]);
        assert.ok(placed.every(([u,v,a,b])=>x+w<=u||u+a<=x||y+d<=v||v+b<=y));
        placed.push(part.rect);
        let p=part;
        for(let n=0;p.parent;n++){
          assert.ok(n<11);p=h.layers.find(t=>t.name===p.parent);assert.ok(p);
        }
        assert.equal(p.name,'coat');
      }
      let draws=0;
      const ctx={save(){},restore(){},clearRect(){},translate(){},rotate(){},drawImage(){draws++;}};
      paintLayers(ctx,{},rig,i,{angles:{head:1}});assert.equal(draws,11);
    }
  }
});
test('All 256 techniques trigger once, obey their effects and never reverse a fatal cost',()=>{
  for(const {story:s} of books)for(const h of s.house.heroes)for(let p=0;p<2;p++)for(let t=0;t<2;t++){
    const skill=personalMove(h,{choice:0,path:p,leaf:t});
    const base={...startDuel(s,{act:2,role:h.role}),hp:46,foe:400,total:400,energy:3};
    const setup=[['cut',{}],['guard',{boss:'kit',beat:1}],['spell',{}],
      ['focus',{last:'cut'}],['cut',{last:'guard'}],['guard',{}],['cut',{open:true}],['spell',{last:'cut'}]];
    const [move,patch]=setup[skill.when];
    const a={...base,...patch,training:skill},b=advance(a,move),untrained=advance({...a,training:null},move);
    assert.ok(b.practised&&b.lastEvent.notes.includes(skill.name));
    assert.ok(!advance({...a,practised:true},move).lastEvent.notes.includes(skill.name));
    assert.ok(b.hit>=untrained.hit&&b.spell>=untrained.spell&&b.hp>=untrained.hp&&b.energy>=untrained.energy);
    const fatal=advance({...a,w:'gre',free:true,hp:5,training:{...skill,when:2}},'spell');
    assert.equal(fatal.status,'lost');assert.equal(fatal.practised,false);
  }
});
test('All 128 personal outcomes, both family links and every optional alliance across eight generations',()=>{
  for(const book of books){
    const {story:s}=book;
    for(const h of s.house.heroes){
      const start=path(book,h.generation-1);
      assert.equal(start.failed,null);
      for(const option of [0,1]){
        let state=start.s;
        const send=(type,fields={})=>{
          state=command(state,book,{rev:state.rev,type,id:h.id,...fields});
        };
        assert.throws(()=>send('train',{path:0,leaf:0}));
        assert.throws(()=>send('invest',{id:'foreign'}));
        send('invest');assert.throws(()=>send('invest'));
        assert.throws(()=>send('resolve',{choice:option}));
        send('travel',{town:h.quest.finish,era:h.act});send('resolve',{choice:option});
        assert.throws(()=>send('resolve',{choice:1-option}));
        send('train',{path:option,leaf:1});send('pledge',{link:option?'student':'child'});
        if(!h.partner.fixed){
          send('ally',{index:h.partner.house});
          assert.throws(()=>send('promise',{accept:true}));
          send('promise',{agreed:true,accept:true});assert.throws(()=>send('ally',{index:null}));
        }else assert.throws(()=>send('promise',{accept:false}));
        assert.equal(state.personal.choice,option);
        send('travel',{town:h.act,era:h.act});send('seek');
        assert.ok(state.fight.training);send('retreat');
        assert.equal(living(state,s).name,h.name);
        assert.equal(state.personal.choice,option);
      }
    }
  }
});
test('A full-health opening art still helps, while excess class healing and ordinary vigour never convert',()=>{
  const b=startDuel(load('jap').story,{role:5}),normal=advance(b,'cut');
  const healed=advance({...b,training:{name:'Recovery',when:0,fx:2}},'cut');
  assert.equal(healed.hp,normal.hp+8);
  assert.ok(healed.lastEvent.notes.includes('Overflow shield +8'));
  const full={...b,energy:6};
  const boosted=advance({...full,training:{name:'Energy',when:0,fx:1}},'cut');
  assert.equal(boosted.hp,advance(full,'cut').hp+4);
  assert.equal(advance(full,'guard').shield,0);
  assert.ok(!advance(healed,'cut').lastEvent.notes.some(t=>t.includes('Overflow')));
});
test('Before IX a branch heir can fight in memory. Replaying the log restores the household and training',()=>{
  const book=load('jap'),h=book.story.house.heroes[0],steps=[];
  let s=createGame(book);
  function send(type,params={}){
    const c={type,id:h.id,rev:s.rev,...params};s=command(s,book,c);steps.push(c);
  }
  send('invest');send('travel',{town:2});send('resolve',{choice:0});send('train',{path:0,leaf:0});
  send('ally',{index:0});send('promise',{accept:true,agreed:true});send('pledge',{link:'student'});
  send('travel',{town:1});send('seek');while(s.fight)send('play',pick(s.fight));
  assert.ok(s.pending);assert.equal(s.personal,null);
  assert.equal(s.history[0].home.partner.name,'Nao');assert.equal(s.history[0].home.branch.name,'Itsuki');
  send('inherit',{id:1});
  const cash=s.line.money;
  assert.throws(()=>send('seek',{steward:h.ward.id}));
  assert.throws(()=>send('seek',{memory:1,steward:'other'}));
  send('seek',{memory:1,steward:h.ward.id});
  assert.equal(s.mode,'memory');assert.equal(s.fight.role,h.ward.role);
  while(s.fight)send('play',pick(s.fight));
  assert.equal(s.result.type,'memory');assert.equal(s.line.money,cash);assert.equal(s.history.length,1);
  assert.deepEqual(replay(book,JSON.stringify({edition:EDITION,world:'jap',steps,rev:s.rev})).state,s);
});
test('A pledged line can take the actual oath after VIII and only once per founder',()=>{
  for(const book of books){
    const {steps}=path(book,8);
    const run=(s,type,extra)=>command(s,book,{...extra,type,rev:s.rev});
    let s=createGame(book);
    for(const c of steps.slice(0,-1)){
      if(!s.pending&&!s.fight&&[0,7].includes(s.history.length)&&!s.personal){
        const h=book.story.house.heroes[s.history.length],id=h.id;
        s=run(s,'invest',{id});s=run(s,'travel',{town:h.quest.finish});
        s=run(s,'resolve',{id,choice:1});s=run(s,'pledge',{id,link:'child'});
        s=run(s,'travel',{town:h.act});
      }
      if(s.pending&&s.history.length<8)assert.throws(()=>run(s,'inherit',{id:1,origin:1}));
      s=run(s,c.type,c);
    }
    for(const origin of [1,8]){
      let r=run(s,'inherit',{id:8,origin});
      const livingHeir=living(r,book.story),nominee=book.story.house.heroes[origin-1].ward;
      assert.equal(livingHeir.name,nominee.name+(origin===1?' · 9':''));
      assert.equal(livingHeir.role,nominee.role);assert.equal(livingHeir.id,9);
      assert.equal(livingHeir.branchOrigin,origin);assert.equal(livingHeir.portrait,null);
      r=run(r,'seek',{});assert.equal(r.fight.role,nominee.role);
      while(r.fight)r=run(r,'play',pick(r.fight));
      assert.ok(r.pending);assert.throws(()=>run(r,'inherit',{id:9,origin}));
    }
  }
});
