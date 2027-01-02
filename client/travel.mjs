// The same replayable campaign powers every atlas region. All view state lives here.
const root=document.querySelector('#root'), notice=document.querySelector('#notice');
const tr=v=>words[v]??v;
const esc=v=>String(v??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const textOf=v=>esc(tr(v));
const P=v=>v?`<p>`+esc(v)+'</p>':'';
const K=v=>'<div class="eyebrow">'+esc(v)+'</div>';
const H=v=>'<h3>'+esc(v)+'</h3>';
const join=(v,fn)=>v.map(fn).join('');
const btn=(label,data,cls='',off=false)=>`<button type="button" class="${cls}" data-c="${esc(JSON.stringify(data))}" ${off?'disabled':''}>${label}</button>`;
const actBtn=(title,type,data={},cls='',off=false)=>btn(textOf(title),{type,...data},cls,off);
const select=(title,panel)=>actBtn(title,'panel',{panel},panel===tab?'selected':'');
const block=(title,body,open=false)=>`<details ${open?'open':''}><summary>${esc(title)}</summary>${body}</details>`;
const zoneNames=['Provisions','Smithy','Curios','Workshop','Relics'];
const listOfGoods=[['tonic','stimulant','ward','ration'],['weapon','armour','charm','material'],['coat','mirror','special','ink'],['commission'],[]];
const tags=['Ukrainian','Norse','Greek','Egyptian','Japanese','Irish','Mexica','Chinese'];
const stockKeys=['weapon','armour','charm','material','special','commission'],sharedKeys=['tonic','stimulant','ward','ration','coat','mirror'];
const marks=['I','II','III','IV','V','VI','VII','VIII'];
const onFoot=typeof fieldFrames!=='undefined';
const atlasBooks=stories.map(story=>{
  const lore=LORE_NEW[story.id],a=story.copy,pair=v=>[v,v];
  if(a){
    for(const k of ['op','wt','tn'])lore[k]=a[k].map(pair);
    story.roster.forEach((id,i)=>{
      lore.cr[id].x=pair(a.cr[i][1]);lore.cr[id].why=pair(a.cr[i][2]);
      if(i>=6)lore.boss[id]={before:pair(a.boss[i-6][0]),after:pair(a.boss[i-6][1])};
    });
    lore.ev.forEach((e,i)=>{
      const v=a.events[i];e.n=pair(v[0]);e.x=pair(v[1]);
      e.c.forEach((c,j)=>{c[0]=pair(v[2+j*2]);c[1]=pair(v[3+j*2]);});
    });
  }
  return {story,lore,atlas:true,overland:onFoot};
});
const storePrefix=onFoot?'rid.roam.1.':'rid.map.1.';
const runs=atlasBooks.map(b=>session(b,{getItem:k=>localStorage.getItem(storePrefix+k),
  setItem:(k,v)=>localStorage.setItem(storePrefix+k,v)}));
for(const [name,url] of Object.entries(sheets))root.style.setProperty('--'+name,'url('+url+')');
let region=-1,tab='town',showRoads=false,showHosts=false,s,l,w,scriptLore,hero,track=[],timer,openHint=false,discard=null;
function statusLine(message){
  notice.textContent=message;notice.classList.add('visible');
  clearTimeout(timer);timer=setTimeout(()=>notice.classList.remove('visible'),3000);
}
function sprite(key,col,row,style='face',size=grid[key],aspect=null){
  const [x,y]=size;
  return `<i aria-hidden="true" class="picture ${style}" style="background-image:var(--${key});background-size:${x*100}% ${y*100}%;background-position:${100*col/(x-1)}% ${100*row/(y-1)}%;aspect-ratio:${aspect??(style.startsWith('face')?1:1.5*y/x)}"></i>`;
}
function head(who){
  const n=who.portrait??0;
  return sprite(w.id+'hero',n%4,Math.floor(n/4),'face hero',[4,w.id==='jap'?3:2]);
}
function foe(id,style='face'){const n=w.roster.indexOf(id);return sprite(w.id+'foe',n%3,Math.floor(n/3),style,[3,3]);}
function host(n){return sprite('merchants'+(1+Math.floor(region/4)),n,region%4,'face vendor');}
function icon(key){
  if(key==='ink')return '<i class="picture item inkwell" aria-hidden="true"><svg viewBox="0 0 60 60"><path d="M13 31h24l8 11v10H5V42Z M16 25h18v6H16Z M26 27Q31 4 55 4Q53 25 26 27L48 10Z"/></svg></i>';
  const n=sharedKeys.indexOf(key);
  return n!==-1?sprite('goods',n%3,Math.floor(n/3),'item'):sprite('gear'+(1+Math.floor(region/4)),stockKeys.indexOf(key),region%4,'item');
}
const row=(img,main,action='',c='')=>`<div class="row ${c}">${img}<div class="grow">${main}</div>${action}</div>`;
const rank=n=>ROMAN[n-1];
const city=n=>w.cities[n-1];
const tag=n=>tr(zoneNames[n-1]);
const stepTo=(town,panel,era=l.era)=>btn('↗ '+esc(city(town))+' · '+rank(era),{type:'walk',town,era,panel},'accent');
const symbol=`<svg viewBox="0 0 52 52" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="1.5"><path d="M26 2 50 26 26 50 2 26Z M26 10 42 26 26 42 10 26Z"/><path d="M26 43V22m0 12L14 23m12 11 12-11M26 27l-6-7m6 7 6-7M26 37l-5 5m5-5 5 5"/></g><path fill="currentColor" d="M26 12l3 5-3 5-3-5z"/></svg>`;
function brand(){
  return btn(symbol+'<span>'+textOf('RID')+'</span>',{type:'world',i:-1},'brand');
}
function memoryPages(){
  return join(ROMAN,(_,i)=>s.records[i+1]||s.readings?.[i+1]?
    P(rank(i+1)+' · '+scriptLore.tn[i][1]):'');
}
function inkPanel(){
  if(!l.inventory.ink)return '';
  const seen=new Set();
  return H(tr('Memory ink'))+P(tr('Read a page for one ink. A replay is still needed to change a town.'))+
    (join(s.history,v=>{
      if(seen.has(v.act)||s.records[v.act]||s.readings?.[v.act])return '';
      seen.add(v.act);
      return btn(esc(v.name)+' · '+rank(v.act),{type:'recall',id:v.id,panel:'quests'});
    })||P(tr('No unread pages.')));
}
function memorial(guide=false){
  if(!s.history.length)return '';
  const m=AFTERMATH[w.id],title=tr(m.title);
  if(!s.records[1])return guide?H(title)+P(w.memory)+actBtn('Replay the first watch','seek',{memory:1}):'';
  if(s.dedication==null){
    if(l.town!==1||l.era!==1)return guide?H(title)+stepTo(1,'town',1):'';
    return '<div class="inset">'+K(title)+P(tr(m.hook))+
     join(m.choices,([answer],option)=>btn(textOf(answer),{type:'dedicate',option}))+'</div>';
  }
  const change=changedTown(s);
  if(change)return '<div class="inset">'+K(title)+P(tr(change))+'</div>';
  return guide||l.town===1?H(title)+stepTo(3,'town',3):'';
}
let entrusted=[];
try{
  const savedPair=JSON.parse(localStorage.getItem(storePrefix+'ring'));
  if(Array.isArray(savedPair)&&savedPair.length===2&&savedPair.every(v=>ORDER.includes(v))&&
     savedPair[0]!==savedPair[1])entrusted=savedPair;
}catch{}
function together(){
  const opening=H(tr('The ninth door'));
  if(entrusted.length<2)return '<section class="guide">'+opening+
    P(tr(entrusted.length?'Who will remember that name?':'Whose name did you call first?'))+
    join(stories,(v,i)=>entrusted.includes(v.id)?'':
      btn(esc(runs[i].state.history[0].name)+' · '+esc(v.area),{type:'ring',name:v.id}))+
    (entrusted.length?actBtn('Start over','resetRing',{},'quiet'):'')+'</section>';
  const byId=values=>Object.fromEntries(stories.map((v,i)=>[v.id,values[i]]));
  const a=byId(stories),result=circle(byId(runs.map(r=>r.state)),byId(atlasBooks),...entrusted);
  return '<section class="guide">'+opening+P(result.voices.join(' '))+
    block(tr('Eight witnesses'),join(result.witnesses,v=>P(v.keeper+' → '+a[v.entrustedTo].area)))+
    P(tr('A sheet slips under the ninth door. Eight different hands have written the same question.'))+
    H(tr('When they called you home, what did they call you?'))+
    P(tr('Someone slides a second, blank sheet back under the door. Now there is something to write on.'))+
    actBtn('Retell the ending','resetRing',{},'quiet')+'</section>';
}
function changeRing(c){
  if(!runs.every(r=>r.state.history.length>=5))return;
  if(c.type==='resetRing')entrusted=[];
  else if(ORDER.includes(c.name)&&!entrusted.includes(c.name)&&entrusted.length<2)entrusted.push(c.name);
  try{localStorage.setItem(storePrefix+'ring',JSON.stringify(entrusted));}catch{}
}

function overview(){
  const total=runs.reduce((v,r)=>v+Math.min(r.state.history.length,5),0);
  const all=stories.map((v,i)=>{
    const a=runs[i].state,done=Math.min(5,a.history.length),town=v.cities[a.line.town-1];
    const text=`<span class="world-art" style="background-image:var(--${v.id})"></span><span class="numeral">${marks[i]}</span>
      <span class="caption"><small>${esc(v.gate)} · ${done}/5</small><strong>${esc(v.area)}</strong>
      <span class="subtle">${esc(town)} <b>↗</b></span></span>`;
    return btn(text,{type:'world',i},'world');
  }).join('');
  return `<header>${brand()}<div class="grow"></div><b class="gold">${total} / 40</b>${actBtn('Guide','help',{},'quiet')}</header>
    <main class="home"><div class="mast">${K(tr(onFoot?'RID · Open world':'Atlas of the living and the dead'))}<h1>${textOf(total===40?'Eight lines endure':'Eight thresholds')}</h1>
    ${P(tr(total===40?'Every family has answered. Revisit the dead or lead another generation.':onFoot?'Choose a land and explore it on foot. Each family keeps its own history.':'Choose a homeland. Each family keeps its own history, silver and equipment.'))}
    ${onFoot?actBtn('Battle gallery','gallery',{},'accent'):''}</div>
    ${openHint?help():''}${total===40?together():''}<div class="worlds">${all}</div>
    <footer>${textOf('40 towns')}　✦　${textOf('48 road encounters')}　✦　${textOf(onFoot?'24 story bosses and 8 hidden guardians':'24 bosses')}</footer>
    ${runs.some(r=>r.warning)?P(tr('Local saving is unavailable or a backup is damaged. Keep this page open.')):''}</main>`;
}
function help(){
  if(onFoot)return fieldGuide();
  return '<section class="guide">'+H(tr('How to travel'))+[
    'Touch any town to move there. The map follows roads automatically. Roman numerals also mark the home of each act.',
    'Choose an act under the map. Travel back to fight a memory or scout a future boss. Only victory on the current watch costs a life and passes on your gear.',
    'Silver · Materials · Seals',
    'Visit the first town for potions and the second for weapons. Earn silver on the road or carry a parcel to a distant town.',
    'Guard, follow the highlighted reply, then offer peace. Your first clear earns eight silver either way.',
    'Your browser keeps two local saves per world. Use the same file and browser to continue.'
  ].map(v=>P(tr(v))).join('')+actBtn('Close','help')+'</section>';
}
function paneMap(){
  const points=grid.towns[w.id];
  const segments=roads.map(([a,b],i)=>{
    const [[x,y],[u,v]]=[points[a-1],points[b-1]];
    const lit=track.some((n,k)=>k&&[a,b].includes(n)&&[a,b].includes(track[k-1]));
    const bend=[[3,-1],[1,3],[0,2],[-3,0],[0,6],[5,1],[0,8]][i];
    return showRoads||lit?`<path d="M${x*3} ${y*2} Q${(x+u)*1.5+bend[0]*3} ${y+v+bend[1]*2} ${u*3} ${v*2}" class="${lit?'lit':''}"/>`:'';
  }).join('');
  const pins=points.map(([x,y],i)=>{
    const n=i+1,active=l.town===n,cls=active?'active':n===l.era?'target':'';
    const pin=btn((showHosts?host(i):'<b>'+rank(n)+'</b>')+'<span>'+esc(city(n))+(showHosts?'<small>'+esc(w.house.npcs[i].name+' · '+tag(n))+'</small>':'')+'</span>',{type:'walk',town:n,panel:'town'},'pin '+cls+(showHosts?' mapped':''));
    return `<div style="left:${x}%;top:${y}%" class="point">${pin}</div>`;
  }).join('');
  const buttons=join(w.acts,(a,i)=>{
    const n=i+1;
    return btn(`<b>${rank(n)}${l.victories.includes(n)?' ✓':l.keeper===n?' ◆':''}</b><span>${esc(a.name)}</span>`,{type:'walk',town:n,era:n,panel:'act'},n===l.era?'selected':'');
  });
  return `<section class="cartography">
    <div class="maphead"><div>${K(tr(tags[region])+' · '+w.gate)}<h1>${esc(w.area)}</h1></div>
    <div class="maptools">${actBtn('Hosts','hosts',{},showHosts?'selected':'quiet')}${actBtn('Roads','roadlines',{},showRoads?'selected':'quiet')}</div></div>
    <div class="board" style="background-image:var(--${w.id})"><svg class="paths" viewBox="0 0 300 200" aria-hidden="true">${segments}</svg>${pins}</div>
    <div class="cities">${join(w.cities,(v,i)=>btn(rank(i+1)+' · '+esc(v)+(showHosts?'<small>'+esc(w.house.npcs[i].name+' · '+tag(i+1))+'</small>':''),{type:'walk',town:i+1,panel:'town'},l.town===i+1?'selected':''))}</div>
    <div class="strip"><b>${textOf('Acts')}</b> <small>◆ ${textOf('Current watch')} · ${rank(l.keeper)}</small></div>
    <div class="eras">${buttons}</div>
    <div class="strip info"><span>${esc(hero.name)} · ${textOf('Generation')} ${hero.id}</span><span>${textOf('Cycle')} ${l.cycle}</span></div>
    </section>`;
}
function localScreen(){
  const n=l.town-1,npc=w.house.npcs[n],a=w.acts[l.era-1];
  const locals=join(w.house.enemies,(e,slot)=>{
    if(e.town!==l.town)return '';
    const id=w.roster[slot],seen=s.sightings?.[id],o=w.notes[id];
    return row(foe(id),'<strong>'+esc(e.name)+'</strong>'+P(seen?e.returnScene:e.appearance)+
      '<small>'+textOf(seen==='peace'?'Peace':seen?'Cleared':'First visit · +8 silver')+'</small>',
      actBtn('Meet','scout',{slot},'accent'))+
      (l.inventory.ration?actBtn('Use a ration · +12 life','scout',{slot,meal:true}):'')+
      block(tr('Tracks')+' · '+e.name,P(e.origin)+P(o.gesture)+P(o.voice)+(seen?P(o.keepsake):''));
  });
  const home=l.town===l.era;
  const orders=s.contract
    ?P(tr('Finish a road encounter here')+' → '+city(s.contract.to))+
      (s.contract.to!==l.town?stepTo(s.contract.to,'town'):'')+actBtn('Cancel parcel','cancelDelivery',{},'quiet')
    :P(tr('Clear a road encounter at the destination to earn 6 silver.'))+
      join(w.cities,(v,i)=>routeTo(l.town,i+1).length>=3?btn(esc(v)+' · +6',{type:'contract',town:i+1}):'');
  return K(tag(l.town)+' · '+rank(l.town))+'<h2>'+esc(city(l.town))+'</h2>'+P(w.landmarks[n])+memorial()+
    row(host(n),'<strong>'+esc(npc.name)+'</strong>'+P(npc.role),actBtn('Trade','panel',{panel:'shop'},'accent'))+
    '<div class="inset">'+K(tr('Act')+' '+rank(l.era)+' · '+tr(destination(l,l.era)))+
    H(a.title)+P(w.creatures[a.boss]+' · '+city(l.era))+
    (home?actBtn('Approach the boss','panel',{panel:'act'},'warm'):stepTo(l.era,'act'))+'</div>'+
    H(tr('On the road'))+locals+H(tr('Parcel')+' · '+(s.deliveries||0))+orders;
}
function goods(key){
  const names={ink:'Memory ink',tonic:'Healing potion',stimulant:'Vigour potion',ward:'Binding ward',ration:'Travel ration',coat:'Wayfarer coat',mirror:'Bronze mirror'};
  const record=l.inventory[key],level=record?.level??0;
  const name=key==='special'?w.special.name:key==='commission'?w.commission.name:
    w.wares[stockKeys.indexOf(key)]??tr(names[key]);
  const details={ink:'Read a past scene here without the fight',tonic:'+25 life · uses a turn',stimulant:'+2 vigour · uses a turn',ward:'Stops the first binding drain automatically',ration:'+12 life for a road encounter',
    coat:'Life and one starting vigour',mirror:'Read the next move',material:'Smithing material',
    special:'A clue for the artisan’s commission',commission:'Family commission',weapon:'Cut',armour:'Life',charm:'Spell'};
  const numbers={weapon:[2,3,4,record?.branch==='B'?4:6],armour:[8,12,16,record?.branch==='B'?16:22],charm:[2,3,4,record?.branch==='B'?4:6],coat:[4,8,12]};
  const detail=key==='commission'?w.commission.effect+' '+w.commission.values[level]:tr(details[key])+
    (numbers[key]?' +'+numbers[key][level]:'');
  const worn=record&&(key==='weapon'||Object.values(l.slots).includes(key));
  const count=key==='material'?l.materials:record;
  const qty=Number.isInteger(count)&&count?' ×'+count:level?' +'+level+(record.branch??''):'';
  const label='<strong>'+esc(name+qty)+'</strong>'+(worn?' <small>◆ '+textOf('Equipped')+'</small>':'')+P(detail);
  return {record,worn,label,name};
}
const bPaths={weapon:'First attack after guard gains 6',armour:'First hit blocked by 8',charm:'First spell costs 2'};
function forge(key){
  const {record,label,name}=goods(key),lv=record.level,price=steps[lv],max=lv>=limits[key];
  const title=tr('Upgrade')+' +'+(lv+1),blocked=!max&&(l.money<price[0]||l.materials<price[1]||l.seals<price[2]);
  const next=max?P(tr('Fully upgraded')):P(title+' · '+price[0]+' ◉ · '+price[1]+' ◇'+(price[2]?' · 1 ✦':''))+
   (lv===2?['A','B'].map(branch=>btn(branch+' · '+textOf(branch==='B'?bPaths[key]:'Higher base stat'),{type:'upgrade',key,branch},'accent',blocked)).join(''):
   actBtn('Upgrade','upgrade',{key},'accent',blocked));
  const salv=steps.slice(0,lv).reduce((n,v)=>n+v[1],0);
  const recycle=discard===key?P(tr('This removes the item and all upgrades.'))+
    actBtn('Confirm sale','recycle',{key,method:'sell'})+
    actBtn('Confirm salvage','recycle',{key,method:'salvage'},'',salv<2)+actBtn('Keep','discard',{key:null}):
    btn(textOf('Sell')+' · '+Math.floor(shop[key][1]/2)+' ◉ / '+textOf('Salvage')+' · '+Math.floor(salv/2)+' ◇'+(lv===3?' · 1 ✦':''),{type:'discard',key},'quiet');
  return '<div class="inset">'+row(icon(key),label)+next+recycle+'</div>';
}
function smith(){
  const keys=Object.keys(limits).filter(k=>l.inventory[k]);
  return H(tr('Forge'))+(keys.length?join(keys,forge):P(tr('Buy equipment to begin upgrading it.')));
}
function relics(){
  return H(tr('Relics'))+(join(l.relics,key=>{
    const index=w.roster.indexOf(key)-6,[name,ability,scene]=w.relics[index];
    const fixed=l.restored?.includes(key);
    return row(foe(key),'<strong>'+esc(name)+'</strong>'+P(w.creatures[key]))+
      (fixed?P(scene):l.town===5?btn(textOf('Restore')+' · 24 ◉ + 2 ◇',{type:'restore',key},'',l.money<24||l.materials<2):stepTo(5,'shop'))+
      (w.id==='jap'?P(ability)+actBtn(l.slots.relic===key?'Equipped':'Equip','wear',{key},'',l.slots.relic===key):'');
  })||P(tr('Defeat a boss on the current watch to earn a family relic.')));
}
function shopPanel(){
  const npc=w.house.npcs[l.town-1],menu=listOfGoods[l.town-1];
  let vendors=join(menu,key=>{
    const {record,label}=goods(key),price=shop[key][1],owned=record&&unique.has(key);
    return row(icon(key),label,owned?'<small>✓ '+textOf('Owned')+'</small>':
      btn(textOf('Buy')+'<br>'+price+' ◉',{type:'buy',key},'accent',l.money<price));
  });
  if(l.town===2)vendors+=smith();
  if(l.town===4){
    const keys=Object.keys(limits).filter(k=>l.inventory[k]?.level===3);
    vendors+=P(w.commission.pitch)+H(tr('Refit'))+(join(keys,key=>row(icon(key),goods(key).label,
     actBtn('Switch · 20','refit',{key},'',l.money<20)))||P(tr('Change the branch of a tier 3 item here.')));
  }
  if(l.town===5)vendors+=relics();
  return K(city(l.town))+'<h2>'+esc(tag(l.town))+'</h2>'+
    (onFoot&&!s.inside?actBtn('Enter the house','toSite',{kind:'door',town:l.town},'warm'):'')+
    row(host(l.town-1),'<strong>'+esc(npc.name)+'</strong>'+P(npc.line))+block(tr('Meet the host'),P(npc.meeting))+
    vendors+H(tr('Other services'))+join(zoneNames,(name,i)=>l.town!==i+1?btn(textOf(name)+' · '+esc(city(i+1)),{type:'walk',town:i+1,panel:'shop'}):'');
}
function bag(){
  const kit=kitFor(l.inventory,l.slots),ord=l.inventory.commission,clue=w.commission.trail[ord?.level??0];
  return K(tr('Family property'))+'<h2>'+textOf('Pack')+'</h2>'+
    P(l.money+' ◉ '+tr('Silver')+' · '+l.materials+' ◇ '+w.wares[3]+' · '+l.seals+' ✦ '+tr('Seals'))+
    P(tr('Cut')+' +'+kit.hit+' · '+tr('Life')+' +'+kit.hp+' · '+tr('Spell')+' +'+kit.spell+' · '+tr('Vigour')+' +'+kit.vigour)+
    (join(listOfGoods.flat(),key=>{
      const {record,label,worn}=goods(key);
      if(key==='material'?!l.materials:!record)return '';
      return row(icon(key),label,(!worn&&['armour','charm','coat','mirror','commission'].includes(key)?actBtn('Equip','wear',{key}):''));
    })||P(tr('Your pack is empty.')))+actBtn('Visit smith','walk',{town:2,panel:'shop'})+
    actBtn('Get provisions','walk',{town:1,panel:'shop'})+
    (l.inventory.weapon?block(tr('Owners')+' · '+w.wares[0],join(heirloom(s,w).owners.filter(a=>a.level!=null),v=>P(v.name+' · +'+v.level+(v.mark?' · '+w.creatures[v.mark]:'')))):'')+H(w.commission.name)+
    (!ord?stepTo(4,'shop'):!l.inventory.special?P(w.special.name)+stepTo(3,'shop'):
     !clue?P(tr('Both clues recovered.')):clue.town===l.town&&clue.era===l.era?actBtn('Follow the clue','trail',{},'accent'):stepTo(clue.town,'bag',clue.era))+
    (ord?.level?join(w.commission.trail.slice(0,ord.level),v=>P(v.scene)):'') + inkPanel()+relics();
}
function actPanel(){
  const n=l.era-1,a=w.acts[n],id=a.boss,mode=destination(l,l.era),o=w.notes[id];
  return K(tr('Act')+' '+rank(l.era)+' · '+tr(mode))+'<h2>'+esc(a.title)+'</h2>'+
    P(scriptLore.op[n][1])+row(foe(id,'face large'),'<strong>'+esc(w.creatures[id])+'</strong>'+
      P((n===2||n===3)&&(o.rematch||o.second)?o.rematch||o.second:scriptLore.boss[id].before[1]))+
    P(tr(mode==='watch'?'Victory ends this life. The next generation keeps your property.':'Practice only. No death, item cost or reward.'))+
    (l.town===l.era?actBtn('Fight','seek',{},'warm'):stepTo(l.era,'act'))+
    block(tr('Why this foe?'),P(scriptLore.cr[id].x[1])+P(scriptLore.cr[id].why[1])+P(o.gesture))+
    block(tr('Witness'),P(w.witness)+P(scriptLore.wt[n][1]))+
    H(w.curse[0])+P(w.curse[1])+block(w.family,P(w.intro)+P(w.gift)+P(w.travel));
}
function journal(){
  const todo=available(l,scriptLore);
  return (onFoot?depthJournal():'')+K(tr('Local stories')+' · '+s.journal.length+'/8')+'<h2>'+textOf('Quests')+'</h2>'+
    (join(todo,e=>'<div class="inset">'+K(tr('Act')+' '+rank(e.mg))+H(e.n[1])+P(e.x[1])+
      join(e.c,(opt,option)=>btn(esc(opt[0][1]),{type:'choose',id:e.i,option}))+'</div>')||
      P(tr('No open choices in this act. Try another era.')))+
    H(tr('Record'))+join([...s.journal].reverse(),p=>block(scriptLore.ev.find(e=>e.i===p.id).n[1]+' · '+p.generation,P(p.text)))+
    H(tr('Memories'))+memoryPages()+memorial(true);
}
function familyTask(p){
  const r=s.personal??{},q=p.quest,done=r.choice!=null,n=r.begun?q.finish:q.start,id=p.id;
  const move=done?P(q.choices[r.choice].label+' · '+q.choices[r.choice].change):
    l.town!==n||l.era!==p.act?stepTo(n,'family',p.act):
    !r.begun?actBtn('Begin quest','invest',{id},'accent'):
    join(q.choices,(c,choice)=>btn(esc(c.label),{type:'resolve',id,choice},'accent'));
  const training=done?H(tr('Training'))+join(p.branches,(b,path)=>
    '<b>'+esc(b.name)+'</b>'+P(b.trigger)+join(b.leaves,(v,leaf)=>btn(esc(v.benefit),
      {type:'train',id,path,leaf},r.path===path&&r.leaf===leaf?'selected':''))):'';
  const partner=p.partner,ward=p.ward;
  const bonds=done?H(partner.name)+P(partner.detail)+
    (partner.fixed?P(tr('Family bond')):r.married?actBtn('End pledge','promise',{id,accept:false}):
     s.alliance===partner.house?actBtn('Agree to marry','promise',{id,accept:true,agreed:true}):
     btn(esc(w.clans[partner.house].name),{type:'ally',index:partner.house}))+
    H(ward.name)+P(ward.detail)+join(['child','student',null],link=>
     actBtn(link??'Release','pledge',{id,link},(r.link??null)===link?'selected':'')):'';
  return H(q.name)+P(q.task)+move+training+bonds;
}
function familyPanel(){
  const p=keeperPage(w,hero.id);
  return K(tr('Generation')+' '+hero.id)+row(head(hero),'<h2>'+esc(hero.name)+'</h2>'+P(p?.form.join(' · ')||tr(FORM[hero.role].title)))+
    (p?block(tr('Biography'),P(p.birth)+P(p.bio)+P(p.secret))+familyTask(p):'')+
    H(tr('Alliance'))+join(w.clans,(c,i)=>btn(esc(c.name)+'<small>'+esc(c.gift)+'</small>',{type:'ally',index:i},s.alliance===i?'selected':'',!!s.personal?.married))+
    (s.alliance!=null?actBtn('Leave alliance','ally',{index:null},'',!!s.personal?.married):'')+
    (onFoot&&s.depths?.option!=null?legacyText():'')+H(tr('Family tree'))+
    (join([...s.history].reverse(),a=>'<div class="ancestor">'+row(head(a),'<b>'+a.id+' · '+esc(a.name)+'</b>'+
      P(rank(a.act)+' · '+w.creatures[a.boss])+P(tr(ECHO[a.role].passive)))+
      block(tr('Last watch'),P(a.ending)+P(a.home?.change)+P(a.home?.scene.join(' / '))+P(a.home?.branch?.name))+
      actBtn(s.lesson===a.id?'Teacher':'Learn','teach',{id:a.id},s.lesson===a.id?'selected':'')+
      actBtn('Revisit','seek',{memory:a.id})+'</div>')||P(tr('The first portrait will remain here when the next keeper takes the watch.')));
}
function bar(value,max,c=''){
  return `<div class="meter ${c}"><div style="width:${100*value/max}%"></div></div>`;
}
const moves={cut:'Cut',spell:'Spell',guard:'Guard',focus:'Focus',peace:'Peace',tonic:'Healing potion',stimulant:'Vigour potion',relic:'Use relic'};
function arena(){
  const b=s.fight||s.road,duel=!!s.fight,id=duel?b.boss:w.roster[b.slot],o=b.guardian?chambers[w.id]:w.notes[id];
  const next=duel?intent(b):null;
  const tip=duel?tr(next.hint):b.step===2?o.peace:b.step===1?tr('Reply')+' · '+tr(moves[roadReply(b)]):tr('Guard first to open a peaceful path.');
  const caption=duel?tr(next.name)+' · '+next.damage:tr('On the road');
  const pre=duel&&b.phase===2?o.phase:o.gesture;
  const forecast=(key,who)=>{
    if(!canAct(b,key,who))return '';
    const hit=advance(b,key,who).lastEvent;
    return '<small>'+hit.hit+' ⚔　'+(hit.delta>0?'+':'')+hit.delta+' ♥</small>';
  };
  const choices=duel?
    join(['cut','spell','guard','focus',...(b.stock?['tonic']:[]),...(b.flasks?['stimulant']:[]),...(b.relic?['relic']:[])],key=>
      btn(textOf(moves[key])+(key==='spell'?' · '+costOfSpell(b):'')+forecast(key),{type:'play',key},'move',!canAct(b,key)))+
    join([...s.history].reverse().filter(a=>canAct(b,'call',a.id)),a=>
      btn(textOf('Call')+' · '+esc(a.name)+forecast('call',a.id),{type:'play',key:'call',who:a.id},'move accent')):
    join(roadMoves(b),key=>btn(textOf(moves[key]),{type:'step',key},key===(['guard',roadReply(b),'peace'][b.step])?'move accent':'move'));
  const truth=duel&&b.kit.mirror?P(tr('Next')+' · '+tr(intent(b,1).name)):'';
  const stage=onFoot?duelStage(b,hero,b.guardian?o.boss:w.creatures[id]):`<div class="landscape" style="background-image:var(--${w.id})"></div>
    <div class="match"><div>${head(hero)}<strong>${esc(hero.name)}</strong>${bar(b.hp,b.max)}♥ ${b.hp} / ${b.max}　◆ ${b.energy}</div>
      <div>${b.guardian?guardianPortrait():foe(id)}<strong>${esc(b.guardian?o.boss:w.creatures[id])}</strong>${bar(b.foe,b.total,'red')}♥ ${b.foe} / ${b.total}</div></div>`;
  return `<article class="arena${onFoot?' illustrated':''}">${stage}
    <section>${K(tr('Turn')+' '+b.turn+'/'+(duel?LIMIT:10)+(duel?' · '+tr('Phase')+' '+rank(b.phase)+' · '+tr(s.mode):''))}
    <h2>${esc(caption)}</h2>${P(tip)}${truth}
    ${duel&&b.knot?'<b class="gold">'+textOf('Break the knot')+' · '+answer(b).map(k=>textOf(moves[k])).join(' → ')+'</b>':''}
    ${duel&&b.open?K(tr('Opening')):''}<div class="moves">${choices}</div>
    ${duel?P(tr('Forecast · damage dealt ⚔ / life change ♥'))+block(w.curse[0],P(w.curse[1])):''}
    ${P(pre)}${actBtn('Withdraw',duel?'retreat':'withdraw',{},'quiet')}</section></article>`;
}
function inheritance(){
  const last=s.history.at(-1),a=s.result;
  return `<article class="inherit">${K(tr('Watch completed')+' · '+rank(last.act))}${row(head(last),'<h2>'+esc(last.name)+'</h2>'+P(last.after))}
    ${P(last.ending)}${P(w.notes[last.boss].exit)}${last.act===5?H(w.reveal):''}
    ${onFoot?wrappedGifts(last.id,'Parcels from the previous keeper'):''}
    ${onFoot&&s.depths?.option!=null?P(tr('Family bequest')+' · +1 '+tr(s.depths.option?'Binding ward':'Travel ration')):''}
    ${P('+'+a.silver+' ◉ · +'+materials[last.act-1]+' ◇'+(last.act>=3?' · +1 ✦':''))}
    ${H(tr('Next keeper')+' · '+hero.name)}${P(tr('Choose a teacher. Your equipment stays in the family.'))}
    ${join([...s.history].reverse(),v=>btn(esc(v.name)+' · '+textOf(ECHO[v.role].passive),{type:'inherit',id:v.id},'accent'))}
    ${join(claimants(s),v=>btn(textOf('Side branch')+' · '+esc(v.name),{type:'inherit',id:last.id,origin:v.branchOrigin}))}</article>`;
}
function resultMessage(){
  const r=s.result;
  const message=r?.type==='vault'?chambers[w.id].release+' · +12 ◉ · +1 ◇':r?.type==='lost'||r?.outcome==='lost'?tr('Defeat. You keep your life and supplies.'):
    r?.type==='road'?[tr(r.outcome==='peace'?'Peace':'Cleared'),w.creatures[r.id],'+'+r.silver+' ◉',r.delivery?tr('Parcel delivered'):null,
      r.outcome==='peace'?w.notes[r.id].keepsake:null].filter(Boolean).join(' · '):r?.text||tr(s.report);
  return message?'<div class="feedback">'+esc(message)+' '+actBtn('Close','dismiss',{},'quiet')+'</div>':'';
}
function render(){
  if(onFoot)leaveLandscape();
  if(region<0){root.innerHTML=overview();return;}
  w=stories[region];scriptLore=atlasBooks[region].lore;s=runs[region].state;l=s.line;hero=living(s,w);
  if(onFoot&&!s.pending&&!s.fight&&!s.road)return renderLandscape();
  const caption=`<header>${brand()}${actBtn('Worlds','world',{i:-1},'quiet')}<div class="grow"></div>
    <div class="cash" title="${textOf('Silver · Materials · Seals')}">${l.money} ◉ <span>${l.materials} ◇</span> ${l.seals} ✦</div>${actBtn('?','help',{},'quiet')}</header>`;
  const warning=runs[region].warning?'<div class="warning">'+textOf('Local saving is unavailable or a backup is damaged. Keep this page open.')+'</div>':'';
  const panels={town:localScreen,shop:shopPanel,bag,act:actPanel,quests:journal,family:familyPanel};
  const tabs=join(['Town','Shop','Pack','Act','Quests','Family'],(v,i)=>select(v,Object.keys(panels)[i]));
  root.innerHTML=caption+warning+(openHint?help():'')+
   (s.pending?inheritance():s.fight||s.road?arena():
      `<main class="game">${paneMap()}<aside><nav>${tabs}</nav><div class="panel">${resultMessage()}${panels[tab]()}</div></aside></main>`);
  if(onFoot&&(s.fight||s.road))mountBattle(battleSpec());
}
function execute(c){
  if(onFoot&&c.type==='gallery'&&region<0)return gallery(c);
  if(onFoot&&fieldDispatch(c))return;
  const oldTab=tab,oldRegion=region,old=region>=0?runs[region].state:null;
  const previous=document.querySelector('.panel')?.scrollTop??0;
  if(c.type!=='help')openHint=false;
  if(c.type!=='discard')discard=null;
  if(c.type==='world'){region=c.i;tab='town';track=[];}
  else if(c.type==='ring'||c.type==='resetRing')changeRing(c);
  else if(c.type==='help')openHint=!openHint;
  else if(c.type==='hosts')showHosts=!showHosts;
  else if(c.type==='roadlines')showRoads=!showRoads;
  else if(c.type==='panel')tab=c.panel;
  else if(c.type==='discard')discard=c.key;
  else {
    const {panel,...args}=c;
    if(args.type==='walk')track=routeTo(l.town,args.town);
    const next=runs[region].run({...args,rev:old.rev});
    if(panel)tab=panel;
    if(c.type==='recall')statusLine(tr('New memory in your record'));
    if(c.type==='inherit'||c.type==='withdraw'||old.road&&!next.road)tab='town';
    if(['buy','upgrade','wear','refit','restore','recycle'].includes(c.type))
      statusLine(tr('Inventory updated')+' · '+next.line.money+' ◉');
    if(c.type==='contract')statusLine(tr('Parcel')+' → '+city(c.town));
    if(c.type==='walk'&&track.length>1)statusLine(track.map(city).join(' → '));
  }
  if(onFoot)fieldResult(c,old);
  render();
  const screen=region>=0?runs[region].state:null;
  const change=oldRegion!==region||!!(old?.fight||old?.road||old?.pending)!==!!(screen?.fight||screen?.road||screen?.pending)||(!old?.pending&&screen?.pending);
  const panel=document.querySelector('.panel');
  if(panel&&oldTab===tab&&!change&&c.type!=='walk'&&!screen.result&&!screen.report)panel.scrollTop=previous;
  if(change||c.type==='help')window.scrollTo(0,0);
  else if(!onFoot&&(c.type==='walk'||c.type==='panel'||screen?.result||screen?.report)&&window.innerWidth<900)
    document.querySelector('aside')?.scrollIntoView({block:'start'});
}
root.addEventListener('click',e=>{
  const b=e.target.closest('button[data-c]');
  if(!b||b.disabled||!root.contains(b))return;
  try{execute(JSON.parse(b.dataset.c));}
  catch(err){statusLine(tr(err.message));}
});
render();
