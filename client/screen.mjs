// Assembled by tools/build.mjs. The compiler injects the reviewed story and lore as book.
import { claimants, keeperPage, rememberHome } from '../game/house.mjs';
import { beginRoad,roadMoves,roadReply,takeRoad } from '../game/road.mjs';
import { paintLayers } from './rig.mjs';
import { AFTERMATH, changedTown } from '../game/archive.mjs';
import { available,roads } from '../reader/route.mjs';
import { shop } from '../reader/market.mjs';
import { session } from '../game/session.mjs';
import { answer,intent,advance,canAct,costOfSpell } from '../game/duel.mjs';
import { DUELS,ECHO,FORM,SCARS,SIGNS,LIMIT } from '../game/rules.mjs';
import { heirloom,living,ROMAN,destination,SALE } from '../game/campaign.mjs';

const app=document.querySelector('#app'), sheet=document.querySelector('#sheet');
const {story:storyData,lore:lines}=book;
let cache;
try{cache=window.localStorage;}catch{}
const run=session(book,cache);
let tab='Lineage', selected=run.state.history.length+1;
let toastTimer,focusBack;
const iconPaths={
  Lineage:'M12 4v6m-7 5v-4h14v4M2 16h6v5H2zM9 1h6v5H9zM16 16h6v5h-6z',
  Map:'M2 5l7-3 6 3 7-3v17l-7 3-6-3-7 3zM9 2v17m6-14v17',
  Market:'M3 3h18l2 7q-3 5-7 0-4 5-8 0-4 5-7 0zM4 13v8h16v-8M10 21v-6h4v6',
  Journal:'M12 6q-5-4-10-2v15q6-2 10 2 4-4 10-2V4q-5-2-10 2zM12 6v15',
  coin:'M12 2a10 10 0 1 0 .01 0M9 9h6v6H9z',
  eye:'M1 12q11-15 22 0-11 15-22 0zM12 8a4 4 0 1 0 .01 0',
  sword:'M4 21l5-5m-4-4 7 7m-5-6L18 2h4v4L11 17',
  star:'M12 1Q13 11 23 12 13 13 12 23 11 13 1 12 11 11 12 1z',
  info:'M12 2a10 10 0 1 0 .01 0M12 11v6m0-10v.5',
  shield:'M12 2l9 4c0 9-3 13-9 16C6 19 3 15 3 6zM12 6v12',
  link:'M9 7a6 6 0 1 0 .1 0M15 7a6 6 0 1 0 .1 0',
  arrow:'M3 12h17M14 5l7 7-7 7',
  focus:'M12 2a10 10 0 1 1-9 6m14 4a5 5 0 1 1-5-5',
  call:'M4 22V9a8 8 0 0 1 16 0v13l-4-3-4 3-4-3-4 3M9 9v2m6-2v2',
  close:'M5 5l14 14M5 19L19 5',
  leaf:'M20 2C9 5 1 6 5 18c9 4 15 0 15-16M3 22l12-12',
  seal:'M5 3h14v11H5zM9 15l-1 7 4-3 4 3-1-7',
  jar:'M9 2h6v5q12 12 2 15H7Q-3 19 9 7zM5 15h14M8 2h8'
};
const I=k=>'<svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24"><path d="'+iconPaths[k]+'"/></svg>';
const imageTile=(i,cl='')=>i===null?'<span class="proxy '+cl+'">'+I('leaf')+'</span>':'<span aria-hidden="true" class="tile '+cl+'" style="--x:'+
  ((i%4)*100/3)+'%;--y:'+Math.floor(i/4)*50+'%"></span>';
const btn=(act,label,cl='',off=false,attr='')=>'<button type="button" class="'+cl+'" data-do="'+act+'" '+
  (off?'disabled ':'')+attr+'>'+label+'</button>';
const sub=x=>'<small>'+x+'</small>';
const line=(x,y)=>'<div class="row"><span>'+x+'</span><b>'+y+'</b></div>';
const note=x=>'<p class="hint">'+x+'</p>';
const rn=i=>ROMAN[i-1];
const currency=x=>'<span class="coin">'+I('coin')+x+'</span>';
const coins=(s)=>currency(s.line.money);
const nameOf=id=>storyData.creatures[id];
const relicInfo=id=>storyData.relics[storyData.roster.indexOf(id)-6];
const bossPic=id=>storyData.roster.indexOf(id);
const names={cut:'Cut',spell:'Seal',guard:'Guard',focus:'Focus',call:'Call',tonic:'Tonic',relic:'Relic'};
const moveIcon={cut:'sword',spell:'star',guard:'shield',focus:'focus',tonic:'jar',relic:'seal',call:'call'};
const wareNames={weapon:storyData.wares[0],armour:storyData.wares[1],charm:storyData.wares[2],
  tonic:'Rain tonic',material:'Lacquer',coat:'Guide Coat',mirror:'Mirror Clasp',
  special:storyData.special.name,commission:storyData.commission.name};
const wareCopy={weapon:'+2 to every cut',armour:'+8 maximum life',charm:'+2 to every seal',tonic:'Heal 25. Carry up to two into battle.',
  material:'Workshop supply',coat:'+4 life · +1 starting vigour',mirror:'Read the next beat of this phase.',
  special:'Reveals a paw print in era I.',commission:'Seal after guarding for +5 once. Find two clues to reach +11.'};

const clanLabel=i=>i===null?'Unbound':storyData.clans[i].name;
const itemTier=x=>x?'+'+x.level+(x.branch??''):'Plain';
const badge=(v)=>'<span class="pill">'+v+'</span>';
const replies=[
  'Your sleeve is caught, Ayame. Let me.',
  'Hold the page under water. There. See the road?',
  'I have a letter for you. It can wait until we get home.',
  'Press harder. Someone below us needs the copy.',
  'Mind the sixth plank. I was never happy with it.',
  'There is still tea in the pot.',
  'Keep your wrist loose. My fault, I made it too heavy.',
  'Take the longer road. I will meet you where they join.'
];
const family=()=>[...run.state.history,living(run.state,storyData)];

function banner(s){
  return '<header><div class="brand"><span class="sigil">'+I('star')+'</span>RID</div>'+
    '<div class="wallet">'+coins(s)+btn('help',I('info'),'bare',false,'aria-label="Field guide and save"')+'</div></header>';
}
function tabs(){
  return '<nav aria-label="Campaign">'+['Lineage','Map','Market','Journal'].map(t=>
    btn('tab:'+t,I(t)+t,t===tab?'chosen':'',false,t===tab?'aria-current="page"':'')).join('')+'</nav>';
}
function titleScene(s){
  const titles={Lineage:'Rain on Tuesday',Map:'The five towns',Market:storyData.cities[s.line.town-1],Journal:'Margins in the rain'};
  const l=s.line;
  return '<section class="vista">'+banner(s)+'<div class="caption">'+sub('Japan &ensp; / &ensp; The Bridge')+
    '<h1>'+titles[tab]+'</h1><div class="chapter">Cycle '+l.cycle+'<i></i> Act '+rn(l.keeper)+
    '<i></i>'+storyData.acts[l.keeper-1].title+'</div></div></section>';
}
function buttonsForMember(p,s){
  const now=p.id===s.history.length+1, prof=FORM[p.role], father=s.history.find(h=>h.id===p.lesson);
  const title=now?'Keeper on watch':'Remembered · '+rn(p.act);
  let html='<div class="identity">'+imageTile(p.portrait,'portrait')+'<div>'+sub(title)+'<h2>'+p.name+
    '</h2><div class="quiet">'+prof.title+' · Generation '+p.id+'</div></div></div>';
  if(now){
    if(s.history.length===1&&!s.firstCall)html+='<div class="newcall">'+I('call')+' New move · Call Kenji in battle</div>';
    html+='<p class="quote">'+(p.detail??(p.id>5?keeperPage(storyData,p.id)?.bio:null)??lines.op[s.line.keeper-1][1])+'</p>';
    if(s.lesson) html+=btn('members',I('call')+'Learned from '+s.history[s.lesson-1].name+
      ' · '+ECHO[s.history[s.lesson-1].role].passive,'slim');
    html+='<div class="pair">'+btn('clan',I('link')+clanLabel(s.alliance),'slim')+
      btn('blade',I('sword')+(s.history.length>=6?'Legendary':'Blade')+' · '+itemTier(s.line.inventory.weapon),'slim')+'</div>';
    html+=btn('challenge',I('sword')+'Face '+nameOf(storyData.acts[s.line.keeper-1].boss)+I('arrow'),'primary');
    html+=note('Victory ends this life. Your heir keeps the blade, supplies and memories.');
  }else{
    html+='<p>'+p.ending+'</p>'+line('Cause',p.cause)+line('Opponent',nameOf(p.boss))+
      line('Alliance',clanLabel(p.clan))+line('Learned from',father?.name??'Founder')+
      '<div class="tags">'+p.deeds.map(badge).join('')+'</div>'+
      '<p>'+I('call')+' '+ECHO[p.role].name+' · '+ECHO[p.role].passive+'</p>'+
      btn('teach:'+p.id,s.lesson===p.id?'Your current teacher':'Learn this gift','slim',s.lesson===p.id)+
      btn('memory:'+p.id,'Return to the last fight '+I('arrow'),'primary');
  }
  const hp=keeperPage(storyData,p.id);
  if(hp)html+=btn('personal:'+p.id,I('leaf')+hp.quest.name+' · '+(now?'Personal quest':'Family record'),'slim');
  if(p.home?.branch)html+=line('Branch heir',p.home.branch.name);
  if(p.home?.partner)html+=line('Partner',p.home.partner.name);
  return html;
}
function lineage(s){
  const group=family(),p=group.find(x=>x.id===selected)??group.at(-1);
  const start=Math.max(0,p.id-1-(p.id-1)%5);
  const nodes=Array.from({length:5},(_,index)=>{
    const id=start+index+1,who=group[id-1];
    const locked=!who;
    const icon=locked?'<span class="unborn">'+rn(index+1)+'</span>':imageTile(who.portrait);
    return btn('member:'+id,icon+'<span>'+(who?.name??'Heir')+'</span>',
      'node '+(id===p.id?'selected ':'')+(who?.cause?'past ':''),locked,
      'aria-label="'+(who?.name??'Unwritten heir')+', generation '+id+'"');
  }).join('');
  return '<section class="page"><div class="sectionhead">'+sub('Family tree')+
    btn('members','All keepers · '+group.length+' '+I('arrow'),'bare')+'</div>'+
    '<div class="tree">'+nodes+'</div><div class="profile">'+buttonsForMember(p,s)+'</div>'+
    '<div class="pair">'+btn('details:'+p.id,'Keeper record','link')+
    btn('blade','Blade history','link')+'</div></section>';
}

function board(s){
  const l=s.line,coords=[[12,65],[31,22],[54,52],[83,20],[87,78]];
  const tracks=roads.map(([a,b])=>'<line x1="'+coords[a-1][0]+'" y1="'+coords[a-1][1]+
    '" x2="'+coords[b-1][0]+'" y2="'+coords[b-1][1]+'"/>').join('');
  const pins=coords.map(([x,y],i)=>btn('town:'+(i+1),rn(i+1),'pin '+(l.town===i+1?'here':''),false,
    'style="left:'+x+'%;top:'+y+'%" aria-label="Go to '+storyData.cities[i]+'"')).join('');
  return '<section class="page">'+sub('Choose an era')+'<div class="era">'+ROMAN.map((r,i)=>
    btn('era:'+(i+1),r,l.era===i+1?'selected':'')).join('')+'</div><div class="map">'+
    '<svg viewBox="0 0 100 100" preserveAspectRatio="none">'+tracks+'</svg>'+pins+'</div>'+
    '<h2>'+rn(l.town)+' · '+storyData.cities[l.town-1]+'</h2><p>'+(changedTown(s)??storyData.landmarks[l.town-1])+'</p>'+
    btn('street','People and road journal','slim')+
    btn('tab:Market','Visit '+vendors[l.town-1]+' '+I('arrow'),'slim')+
    btn('visit:'+l.era,encounterLabel(l)+' '+I('arrow'),'primary')+
    note('Tap a town to travel by road. Visitor duels never spend supplies or change your heir.')+'</section>';
}
function encounterLabel(l){
  return ({watch:'Face ',memory:'Remember ',preview:'Scout '})[destination(l,l.era)]+nameOf(storyData.acts[l.era-1].boss);
}
const vendors=['the bazaar','the smith','rare goods','the refitter','restoration'];
const upgrades={
  weapon:['+3 cut','+4 cut','A · +6 cut','B · +4 cut / +6 first counter'],
  armour:['+12 life','+16 life','A · +22 life','B · +16 life / block first 8'],
  charm:['+3 seal','+4 seal','A · +6 seal','B · +4 seal / first costs 2'],
  coat:['+8 life','+12 life']
};
function goods(l){
  return SALE.filter(key=>shop[key][0]===l.town).map(key=>{
    const item=l.inventory[key], owned=item?.level!==undefined,price=shop[key][1];
    return '<div class="goods"><div><h3>'+wareNames[key]+'</h3>'+note(wareCopy[key])+'</div>'+
      btn('buy:'+key,owned?'Owned':currency(price),'shopbtn',owned||price>l.money,
        'aria-label="Buy '+wareNames[key]+' for '+price+'"')+'</div>';
  }).join('');
}
function improvements(l){
  const body=[];
  for(const [key,data] of Object.entries(l.inventory)){
    if(!upgrades[key])continue;
    const n=data.level,top=n>=(key==='coat'?2:3);
    if(l.town===2){
      let bodyText='<h3>'+wareNames[key]+' '+itemTier(data)+'</h3>';
      if(!top){
        const cost=[18,32,55][n], pricey=l.money<cost||l.materials<n+1||(n===2&&l.seals<1);
        bodyText+=note('Cost · '+cost+' silver · '+(n+1)+' lacquer'+(n===2?' · 1 seal':''));
        for(const branch of n===2?['A','B']:['']){
          bodyText+=btn('upgrade:'+key+':'+branch,upgrades[key][n+Number(branch==='B')],'slim',pricey);
        }
      }
      bodyText+=btn('recycle:'+key,'Sell or salvage','link');
      body.push(bodyText);
    }
    if(l.town===4&&n===3)body.push(btn('refit:'+key,wareNames[key]+' → '+upgrades[key][data.branch==='A'?3:2]+
      ' · 20','slim',l.money<20));
  }
  return body.join('');
}
function market(s){
  const l=s.line,inv=l.inventory;
  let html='<section class="page">'+sub('Trade in silver')+'<div class="markets">'+
    vendors.map((v,i)=>btn('town:'+(i+1),rn(i+1)+' '+v.replace('the ',''),i+1===l.town?'selected':'')).join('')+
    '</div>'+line('House chest',l.materials+' lacquer · '+l.seals+' seals')+
    '<p class="quiet">Tonics in stock · '+(inv.tonic??0)+'</p>'+goods(l)+improvements(l);
  if(l.town===2&&!Object.keys(inv).some(k=>upgrades[k])) html+=note('Equipment can be improved here after purchase.');
  if(l.town===4&&!Object.values(inv).some(v=>v.level===3)) html+=note('Change the branch on +3 equipment here for 20 silver.');
  if(l.town===5){
    html+=note('Restore a relic for a city lead. Each costs 24 silver and two lacquer.');
    if(!l.relics.length) html+=note('Your first threshold victory earns the Fox Print.');
    for(const key of l.relics) html+=l.restored?.includes(key)?'<p>'+storyData.bossStories[storyData.roster.indexOf(key)-6][3]+'</p>':
      btn('restore:'+key,'Restore '+relicInfo(key)[0],'slim',l.money<24||l.materials<2);
  }
  html+=btn('pack','Change equipment '+I('arrow'),'primary')+btn('trace','Investigate the Shadow Receipt','slim');
  return html+'</section>';
}
function journal(s){
  const l=s.line,era=l.era,possible=available(l,lines);
  let html='<section class="page">'+sub('Era '+rn(era)+' · Witness')+'<h2>Kudan</h2><p>'+lines.wt[era-1][1]+'</p>'+
    '<h3>Along the road</h3>';
  html+=possible.map(e=>btn('quest:'+e.i,e.n[1]+I('arrow'),'slim')).join('')||note('No open errands here. Try another era.');
  html+=btn('trace','Shadow Receipt '+I('arrow'),'slim')+'<h3>Saved decisions</h3>';
  html+=(s.journal.slice().reverse().map(j=>line(lines.ev.find(e=>e.i===j.id).n[1],j.text)).join('')||
    note('Your choices will appear here.'))+'<h3>Margin notes</h3>';
  html+=Object.entries(s.records).map(([id,text])=>'<p>'+rn(+id)+' · '+text+'</p>').join('')||
    note('Revisit a fallen keeper’s last fight to read the other side.');
  html+=btn('members','Revisit an ancestor · '+s.badges.length+'/15 oaths','slim');
  if(s.records[1] && s.dedication==null)html+=btn('ferry','The last fare · visit the ferryman','primary');
  if(s.dedication!=null)html+=btn('viewtown','See the changed port','slim');
  if(s.history.length>=5) html+=btn('ending','What Kudan knew','slim');
  return html+'</section>';
}
function moveButton(b,key,who=null){
  const ok=canAct(b,key,who),next=ok?advance(b,key,who):null;
  const hit=next?.lastEvent.hit??0, hp=(next?.hp??b.hp)-b.hp;
  const forecast=ok?('Deal '+hit+' · '+(hp>0?'+':'')+hp+' life'+(next.status==='lost'?' · fatal':'')):
    ({spell:'Need '+costOfSpell(b)+' vigour',tonic:'Unavailable',call:'Spent',relic:'Unavailable'})[key];
  let title=key==='call'?run.state.history[who-1].name:key==='relic'?relicInfo(b.relic)[0]:names[key];
  return btn('play:'+key+(who?':'+who:''),I(moveIcon[key])+'<span>'+title+
    '<em>'+forecast+'</em></span>'+(ok?'<b aria-label="Vigour after">◆ '+next.energy+'</b>':''),
    'move '+(next?.status==='lost'?'lethal':''),!ok);
}
let opponentPlate,roadTry;
function drawOpponent(){
  const c=document.querySelector('#opponent-pose');
  if(!c||typeof Image==='undefined'||!c.getContext('2d'))return;
  if(!opponentPlate){
    opponentPlate=new Image();opponentPlate.onload=drawOpponent;opponentPlate.src=foeSheet;
    return;
  }
  if(!opponentPlate.complete||!opponentPlate.naturalWidth)return;
  const slot=Number(c.dataset.slot),angles={};
  if(slot<6?roadTry?.step===2:run.state.fight?.phase===2){
    foeRig.figures[slot].layers.slice(1).forEach((p,i)=>{angles[p.name]=i%2?-1.25:1.25;});
  }
  paintLayers(c.getContext('2d'),opponentPlate,foeRig,slot,{angles});
  c.parentElement.classList.add('ready');
}
function faceOf(slot){
  return '<span aria-hidden="true" class="tile creature" style="background-position:'+slot%3*50+'% '+Math.floor(slot/3)*50+'%"></span>';
}
function opponentFrame(slot){
  return '<div class="paper">'+faceOf(slot)+'<canvas aria-hidden="true" width="480" height="480" id="opponent-pose" data-slot="'+slot+'"></canvas></div>';
}
function practiseRoad(id,key=null){
  const i=storyData.roster.indexOf(id),entry=storyData.house.enemies[i],notePage=foeLines[id];
  if(!entry||entry.town!==run.state.line.town||run.state.fight)throw Error('Unknown road');
  if(key!==null&&roadTry?.id!==id)throw Error('Road changed');
  roadTry=key===null?{...beginRoad(storyData.tells[i]),id}:takeRoad(roadTry,key);
  const b=roadTry;
  let html='<div class="roadArt">'+opponentFrame(i)+'</div>'+sub('Rehearsal · '+entry.tell[0]+' · Turn '+Math.min(10,b.turn)+'/10')+
    line('Life '+b.hp+' · Vigour '+b.energy,'Resolve '+b.foe);
  if(b.status==='playing'){
    html+=note(notePage.gesture)+(b.step===2?'<p class="quote">“'+notePage.voice+'”</p>':
      note((b.step?'Counter now with ':'Guard first, then use ')+names[roadReply(b)]+'.'));
    if(b.step===2)html+=btn('answer:'+id+':peace',notePage.peace,'primary')+note('Or attack for 12.');
    html+='<div class="roadActions">'+['guard','cut','spell'].map(k=>
      btn('answer:'+id+':'+k,names[k],'slim',!roadMoves(b).includes(k))).join('')+'</div>';
  }else{
    html+=b.status==='peace'?'<h3>'+notePage.keepsake+'</h3>'+note(entry.returnScene):
      note(b.status==='won'?'You can pass. Try for a keepsake next time.':'The road closes. You can try again.');
    html+=btn('rehearse:'+id,'Try again','slim');
  }
  showDialog(entry.name,html+note('Practice uses no supplies and changes no campaign records.')+btn('street','Back to the road journal','slim'));
  drawOpponent();
}

let plate;
function showKeeper(){
  const canvas=document.querySelector('#keeper-pose');
  if(!canvas||typeof Image==='undefined')return;
  const ctx=canvas.getContext('2d');
  if(!ctx)return;
  if(!plate){
    plate=new Image();
    plate.onload=showKeeper;
    plate.src=duelSheet;
    return;
  }
  if(!plate.complete||!plate.naturalWidth)return;
  const poses={cut:{chest:1,armR:-2,sleeveR:-1},spell:{armL:2,handL:-2},
    guard:{head:2,armL:-2,armR:2},focus:{head:2},call:{head:-2,handR:-1}};
  paintLayers(ctx,plate,duelRig,Number(canvas.dataset.slot),{angles:poses[run.state.fight?.last]});
  canvas.parentElement.classList.add('ready');
}
function actor(tile,name,hp,max,cl){
  const art=tile===null?'<span class="proxy">'+I('leaf')+'</span>':cl==='hero'?
    '<div class="paper">'+imageTile(tile)+'<canvas aria-hidden="true" width="362" height="543" id="keeper-pose" data-slot="'+tile+'"></canvas></div>':opponentFrame(tile);
  return '<div class="actor '+cl+'">'+art+'<div class="actorname">'+name+'</div>'+
    '<div class="health"><span style="width:'+hp/max*100+'%"></span></div><b>'+hp+' / '+max+'</b></div>';
}
function battle(s){
  const b=s.fight,foe=nameOf(b.boss),p=living(s,storyData),m=intent(b),e=b.lastEvent;
  const info=b.knot?'Knot · '+answer(b).map(v=>names[v]).join(' → ')+' or '+b.knot+' more hits':
    b.open?'Opening · hit now for ×1.6':DUELS[b.boss][0];
  const answerLine=e?.key==='call'?(replies[s.history[e.who-1].portrait]??'You left a light for us. Here I am.'):null;
  const phaseLine=s.mode!=='preview'&&e?.notes.includes('Phase II')?(b.act===3||b.act===4?foeLines[b.boss].rematch:foeLines[b.boss].phase):null;
  const event=phaseLine?'“'+phaseLine+'”':e?[names[e.key]+' dealt '+e.hit,(e.delta>0?'+':'')+e.delta+' life',...e.notes].join(' · '):
    (s.mode==='watch'?lines.boss[b.boss].before[1]:'Visitor duel · No cost or succession');
  let html='<section class="duel"><div class="arena"><div class="fightbar">'+
    btn('exit','Retreat','bare')+sub(s.mode+' · '+rn(b.act)+' · '+b.turn+'/'+LIMIT)+btn('rules','Rules','bare')+'</div>'+
    '<div class="fighters">'+actor(b.steward?null:p.portrait,b.steward?.name??p.name,b.hp,b.max,'hero')+'<div class="vs">'+I('sword')+'</div>'+
    actor(bossPic(b.boss),foe,b.foe,b.total,'foe')+'</div>'+
    '<div class="turnlog" role="status">'+(answerLine?'<div class="callreply">“'+(e.who===1&&p.id!==2?'Your sleeve is caught. Let me.':answerLine)+'”</div>':'')+event+'</div></div><section class="actions">'+
    '<div class="omen">'+sub('Phase '+rn(b.phase)+' · '+info)+'<h2>'+m.name+' <b>−'+m.damage+'</b></h2>'+
    '<div>'+m.hint+'</div>'+(b.kit.mirror||s.boon.sight?'<div class="quiet">Then · '+intent(b,1).name+' if phase holds</div>':'')+
    '</div><div class="resource">'+sub('Vigour &nbsp; '+b.energy+'/6')+
    '<span class="dots">'+'◆'.repeat(b.energy)+'<b>'+'◇'.repeat(6-b.energy)+'</b></span></div>'+
    '<div class="moves">'+['cut','spell','guard','focus'].map(k=>moveButton(b,k)).join('')+'</div>';
  if(s.history.length||b.stock||b.relic){
    html+='<div class="extras">';
    if(s.history.length)html+=btn('call',I('call')+'Call', 'slim',!b.calls.some(c=>canAct(b,'call',c.id)));
    if(b.stock)html+=btn('play:tonic','Tonic ×'+(b.stock-b.drinks),'slim',!canAct(b,'tonic'));
    if(b.relic)html+=btn('play:relic',relicInfo(b.relic)[0],'slim',!canAct(b,'relic'));
    html+='</div>';
  }
  if(b.training) html+=note(b.training.name+' · '+(b.practised?'Used':b.training.trigger+' → '+b.training.benefit));
  return html+note('Numbers show this turn’s result. ◆ is vigour left after the move.')+'</section></section>';
}
function succession(s){
  const last=s.history.at(-1),next=living(s,storyData),l=s.line;
  const end=last.act===5,others=claimants(s);
  return '<section class="duel"><div class="arena succession">'+sub(end?'A cycle closes':'Victory · Act '+rn(last.act))+
    '<h1>'+last.name+'’s last watch</h1><div class="passing">'+imageTile(last.portrait,'departed')+I('arrow')+
    imageTile(next.portrait)+'</div><p>'+foeLines[last.boss].exit+'</p><p>'+last.ending+'</p><p class="quote">'+last.after+'</p></div>'+
    '<section class="actions">'+sub('Generation '+next.id)+'<h2>'+next.name+(others.length?' or a branch heir':' inherits')+'</h2>'+
    line('Family steel',itemTier(l.inventory.weapon))+line('Silver','+'+s.result.silver+' · '+l.money+' held')+
    (last.prize?line('Relic',relicInfo(last.prize)[0]):line('Record',nameOf(last.boss)))+
    line('House honour',last.deeds[0])+
    (last.home?'<p class="quote">'+(others.length?'The heir':next.name)+' · “'+last.home.scene[0]+'”<br>'+last.name+' · “'+last.home.scene[1]+'”</p>':'')+
    (others.length?'<h3>Call a pledged line</h3>'+note('Choose a new keeper. The last keeper teaches first. You can change teachers later.')+
      others.map(b=>btn('branch:'+b.branchOrigin,b.name+' · '+FORM[b.role].title,'slim')).join('')+
      '<h3>Or keep '+next.name+' and choose a teacher</h3>':'<h3>Choose one teacher</h3>')+s.history.slice().reverse().map(h=>btn('inherit:'+h.id,
    h.name+' · '+ECHO[h.role].passive+I('arrow'),h===last?'primary':'slim')).join('')+
    note('You can now call a fallen keeper into the next fight. Change teachers in the tree for free.')+'</section></section>';
}
function message(text){
  const field=document.querySelector('#status');
  field.textContent=text;clearTimeout(toastTimer);
  toastTimer=setTimeout(()=>field.textContent='',3200);
}
function showDialog(title,contents){
  if(!sheet.open)focusBack=document.activeElement;
  sheet.innerHTML='<div class="sectionhead"><h2 id="sheet-title">'+title+'</h2>'+
    btn('close',I('close'),'bare',false,'aria-label="Close"')+'</div>'+contents;
  if(!sheet.open)sheet.showModal();
  sheet.scrollTop=0;
}
function hideDialog(){
  if(sheet.open)sheet.close();
  if(focusBack?.isConnected)focusBack.focus();
}
function draw(){
  const s=run.state;
  let main=s.fight?battle(s):s.pending?succession(s):'<div class="home">'+titleScene(s)+
    '<div class="panel">'+({Lineage:lineage,Market:market,Map:board,Journal:journal})[tab](s)+tabs()+'</div></div>';
  app.innerHTML='<main>'+main+'</main>'+(run.warning?'<div class="warning">'+run.warning+'</div>':'');
  if(s.fight){showKeeper();drawOpponent();}
  if(!s.pending&&s.result){
    const r=s.result;
    if(r.type==='lost') showDialog('The inn is still lit','<p>'+r.turns+' turns. No heir was lost. All supplies restored.</p>'+
      note('Guard a heavy blow. When the knot forms, follow the two moves above the enemy’s intent.')+
      btn('dismiss','Return to town','primary'));
    else showDialog(r.type==='memory'?'In the margin':'A possible future','<p>'+r.text+'</p>'+
      (r.scar!=null?note(SCARS[r.scar][0]+' · Oath recorded'):'')+btn('dismiss','Close the record','primary'));
  }
}
function act(type,extra={}){
  return run.run({type,...extra,rev:run.state.rev});
}
function journey(target){
  const paths=[[run.state.line.town]];
  for(const route of paths){
    const from=route.at(-1);
    if(from===target) {
      for(const town of route.slice(1))act('travel',{town});
      return;
    }
    for(const e of roads)if(e.includes(from)){
      const next=e.find(t=>t!==from);
      if(!route.includes(next))paths.push([...route,next]);
    }
  }
  throw Error('Unknown town');
}
function familyChapter(s,id) {
  const h=keeperPage(storyData,id), actor=family().find(a=>a.id===id);
  if(!h||!actor)throw Error('Unknown story');
  const q=h.quest,dead=!!actor.cause,r=s.personal??{},result=dead?actor.home?.choice:r.choice;
  let html=sub('Generation '+id+' · '+h.name)+'<p>'+h.birth+'</p>'+note(h.persona)+'<p>'+h.turningPoint+'</p>';
  const personal=dead?actor.home:rememberHome(h,r);
  if(dead||r.begun)html+='<h3>Confession</h3><p>'+h.secret+'</p>';
  html+='<h3>'+q.name+'</h3>'+note(q.task);
  if(result!=null)html+='<p>'+q.choices[result].label+' → '+q.choices[result].change+'</p>';
  if(dead){
    if(result==null)html+=note('Left unfinished at succession.');
    html+=note(h.lastBeat)+'<p>'+h.death+'</p>'+sub('At the handover')+
      '<p class="quote">“'+h.scene[0]+'”<br>“'+h.scene[1]+'”</p>'+
      line('Partner',personal?.partner?.name??'—')+line('Branch',personal?.branch?.name??'—')+
      line('Art',personal?.skill?.name??'—');
    return showDialog(h.name,html);
  }
  if(result==null){
    const target=r.begun?q.finish:q.start;
    html+=btn('htravel:'+target,'Visit '+storyData.cities[target-1]+' · '+rn(h.act),'slim');
    if(s.line.town===target&&s.line.era===h.act){
      if(!r.begun)html+=btn('invest','Examine the first clue','primary');
      else html+=note('Choose once. Both paths unlock training.')+
        q.choices.map((c,i)=>btn('resolve:'+i,c.label,'slim')).join('');
    }
    return showDialog('Personal story',html);
  }
  html+='<h3>Training</h3>'+note('One art per fight. Change freely outside combat. Each unused point of healing or vigour from an art grants 1 or 2 shield respectively against the next hit.');
  h.branches.forEach((br,a)=>{
    html+=sub(br.name)+note(br.trigger);
    html+=br.leaves.map((v,b)=>btn('train:'+a+':'+b,v.benefit,'slim '+(a===r.path&&b===r.leaf?'selected':''))).join('');
  });
  html+='<h3>Household</h3><p>'+h.partner.name+', '+h.partner.detail+'</p>';
  if(!h.partner.fixed)html+=r.married?btn('promise:no','Release the pledge','slim'):
    s.alliance===h.partner.house?btn('promise:yes','Agree to these terms together','slim'):
    btn('clan','Meet through '+clanLabel(h.partner.house),'slim');
  html+=note('Optional. No extra stats for a marriage. The oath goes to '+h.successor+'.')+
    '<h3>'+h.ward.name+'</h3><p>'+h.ward.detail+' · '+FORM[h.ward.role].title+'</p>'+
    note('Choose an adult branch heir to revisit this life’s final duel. After eight lives this line can take the oath.')+
    ['child','student','none'].map(k=>btn('pledge:'+k,
      ({child:'Name as adult child',student:'Take a sworn student',none:'Leave the branch open'})[k],
      'slim '+((r.link??'none')===k?'selected':''))).join('');
  showDialog('Personal story',html+btn('close','Back to the tree','primary'));
}

function streetSheet(s) {
  const world=storyData.house, t=s.line.town;
  const n=world.npcs[t-1],same=keeperPage(storyData,s.history.length+1)?.id===n.id;
  let h=sub(n.role)+'<h3>'+n.name+'</h3><p class="quote">“'+n.line+'”</p>'+note(n.meeting);
  if(same)h+=note('Your own entry in the guild ledger. The counter is staffed by a deputy.');
  const known=s.history.length>=5?5:Math.min(s.history.length+1,s.line.era);
  for(const e of world.enemies.filter(a=>a.town===t)) {
    h+='<div class="roadEntry">'+faceOf(bossPic(e.id))+'<h3>'+e.name+'</h3></div><p>'+e.appearance+'</p>'+
      note(e.tell[1]+' · '+e.tell[3])+btn('rehearse:'+e.id,'Practise this encounter','slim');
    if(known>=2)h+='<p>'+e.origin+'</p>';
    if(known>=3)h+=note(e.reason);
    if(known>=4)h+='<details><summary>Return note</summary><p>'+e.returnScene+'</p></details>';
  }
  for(const entry of s.history) {
    const q=keeperPage(storyData,entry.id)?.quest;
    if(entry.home?.change&&q?.finish===t)h+=hd(q.name)+note(entry.name+' · '+entry.home.change);
  }
  if(s.personal?.choice!=null){
    const q=keeperPage(storyData,s.history.length+1).quest;
    if(q.finish===t)h+=hd(q.name)+note(q.choices[s.personal.choice].change);
  }
  showDialog(storyData.cities[t-1],h+note('Road journal. More pages become readable as the family advances.'));
}

function openSheet(action,id,s){
  const l=s.line,actorNow=living(s,storyData);
  switch(action){
    case 'personal':return familyChapter(s,+id);
    case 'street':return streetSheet(s);
    case 'rehearse':return practiseRoad(id);
    case 'members':return showDialog('The house',family().reverse().map(p=>btn('member:'+p.id,
      imageTile(p.portrait,'tiny')+p.id+' · '+p.name+' · '+(p.cause?ECHO[p.role].name:'Living'),'slim')).join(''));
    case 'details':{
      const p=family().find(a=>a.id===+id),form=FORM[p.role],e=ECHO[p.role];
      return showDialog(p.name,'<p>'+(p.detail??storyData.cast[p.portrait].bio)+'</p>'+line('Class',form.title)+note(form.cost)+
        line('Marriage alliance',clanLabel(p.cause?p.clan:s.alliance))+
        line('Gift',e.passive)+line('Call',e.name)+note('Deal '+e.damage+
          (e.block?', block '+e.block:'')+(e.expose?', expose a weakness':'')+
          (e.vigour?', gain '+e.vigour+' vigour':'')+(e.heal?', heal '+e.heal:'')+(e.cost?', pay '+e.cost+' life':'')+'.')+
        (p.cause?line('Turns',p.turns)+line('Answered',p.called.map(i=>s.history[i-1].name).join(', ')||'None'):'')+
        '<p>'+storyData.gift+'</p>'+note(storyData.curse[0]+' · '+storyData.curse[1]));
    }
    case 'blade':{
      const blade=heirloom(s,storyData);
      return showDialog(blade.name,'<div class="identity">'+imageTile(11,'portrait')+
        '<div>'+sub(blade.legendary?'Legendary':'House steel')+'<h3>'+blade.owners.length+' keepers</h3></div></div>'+
        note('The hilt follows the family. Buy or salvage its edge at the smith. Seven keepers earn a permanent title.')+
        blade.owners.map(p=>line(p.id+' · '+p.name,(p.mark?nameOf(p.mark):'Living')+' · '+(p.level===null?'plain':'+'+p.level))).join('')+
        btn('smith','Visit the smith','primary'));
    }
    case 'clan':return showDialog('House alliances',note(s.personal?.married?
      'Release the pledge in your personal story before changing houses.':
      'Choose one household gift. A marriage is a separate decision in your personal story.')+
      storyData.clans.map((c,i)=>btn('ally:'+i,c.name+' · '+c.gift,'slim '+(s.alliance===i?'selected':''),s.personal?.married&&s.alliance!==i)+
        note(lines.clans[i].habit[1]+' '+lines.clans[i].person[1])).join('')+btn('ally:none','Remain unbound','link',s.personal?.married));
    case 'help':return showDialog('The first watch','<p>Every threshold victory costs one life. Call a fallen keeper during your next fight. Their lesson stays with you.</p>'+
      note('In Map, pick a town and era separately. A guest can scout or read a memory. Only a victory in the current act passes the watch.')+
      note('In Market, tap a vendor to travel. Before your first duel, 48 silver buys a new edge. Shopping is optional.')+
      note('The Journal holds decisions and optional family oaths. This offline edition covers Japan. No payments or remote tracking.')+
      note(run.warning||'Saved on this browser after each action. Use the same browser and file location to continue.')+
      btn('export','Export decision log','slim'));
    case 'rules':return showDialog('Reading the duel',
      '<p>Cut gains 1 vigour. Seal spends '+costOfSpell(s.fight)+'. Guard blocks three quarters except on a feint. Focus restores 4 and shields 5.</p>'+
      note('After a heavy guard, choose a ×1.7 counter cut or seal for a second opening. Missing the guard costs 3 extra life.')+
      note('At half life a knot halves damage. Break it with the indicated pair or wear it through in three hits.')+
      note('Win within 26 turns. Pay life costs before healing. A call replaces your move. A loss or retreat restores supplies.')+
      line('Keeper',FORM[actorNow.role].title)+note(FORM[actorNow.role].cost)+
      line('Feat',SIGNS.jap[0])+note(SIGNS.jap.slice(1).join(' '))+
      (s.fight.relic?note(relicInfo(s.fight.relic)[1]):''));
    case 'call':return showDialog('Who answers?',s.history.slice().reverse().map(p=>
      moveButton(s.fight,'call',p.id)+note(ECHO[p.role].name)).join(''));
    case 'exit':return showDialog('Leave this duel?',note('Only the current attempt ends. Supplies return to the house.')+btn('retreat','Return to the inn','primary'));
    case 'memory':return showDialog('Last watch · '+s.history[+id-1].name,
      note('Recover a margin note or take a harder oath. Your heir and purse stay safe.')+
      btn('replay:'+id,'Read the memory','primary')+
      (s.history[+id-1].home?.branch?btn('steward:'+id,'Replay as '+s.history[+id-1].home.branch.name+' · '+s.history[+id-1].home.branch.className,'slim'):'')+SCARS.map(([n,x],i)=>
      btn('replay:'+id+':'+i,n+(s.badges.includes(s.history[+id-1].act+'/'+i)?' · recorded':''),'slim')+note(x)).join(''));
    case 'quest':{
      const q=available(l,lines).find(a=>a.i===id);
      const desc={heal:'tonic',br:'tonic',know:'foresight',str:'cut',sp:'seal',anc:'call',xp:'experience',max:'life',mx:'reserve'};
      return showDialog(q.n[1],'<p>'+q.x[1]+'</p>'+q.c.map(([a,,fx],i)=>{
        const gains=Object.keys(fx).filter(k=>k!=='fl').map(k=>desc[k]||'record').join(' · ');
        return btn('choose:'+id+':'+i,a[1]+' · '+gains,'slim');
      }).join('')+note('Choices are permanent. Combat gifts last for this generation.'));
    }
    case 'trace':{
      const lev=l.inventory.commission?.level??0,hasBoth=l.inventory.special&&l.inventory.commission;
      const clue=storyData.commission.trail[lev];
      return showDialog('Shadow Receipt','<p>'+storyData.commission.pitch+'</p>'+
        line('Rain Paper',l.inventory.special?'Owned':'Town III · 22')+line('Receipt',l.inventory.commission?'+'+lev:'Town IV · 38')+
        storyData.commission.trail.slice(0,lev).map(t=>'<p>'+t.scene+'</p>').join('')+
        (hasBoth&&clue?btn('trail','Search '+storyData.cities[clue.town-1]+' · Era '+rn(clue.era),'primary'):
          note(lev===2?'The charm is complete.':'Bring both pieces. The first trace lies in Lantern Town.')));
    }
    case 'recycle':return showDialog('Return '+wareNames[id]+'?',note('You lose its upgrades. Only salvage returns an artisan seal. The hilt stays with the family.')+
      btn('discard:'+id+':sell','Sell for '+Math.floor(shop[id][1]/2),'slim')+
      btn('discard:'+id+':salvage','Salvage · '+Math.floor([0,1,3,6][l.inventory[id].level]/2)+' lacquer'+
        (l.inventory[id].level===3?' + 1 seal':''),'slim',l.inventory[id].level<2));
    case 'pack':{
      const slots=Object.values(l.slots),keys=['armour','coat','charm','mirror','commission'].filter(k=>l.inventory[k]);
      return showDialog('House chest',line('Weapon',itemTier(l.inventory.weapon))+
        note('One coat, one charm and one relic. The current weapon edge is fitted automatically.')+
        [...keys,...l.relics].map(k=>{
          const info=wareNames[k]?[wareNames[k],wareCopy[k]]:relicInfo(k);
          return btn('wear:'+k,info[0]+' · '+(slots.includes(k)?'Equipped':'Wear'),'slim',slots.includes(k))+
            note(info[1]);
        }).join('')+note('Tonics · '+(l.inventory.tonic??0)));
    }
    case 'ferry':return showDialog(AFTERMATH.jap.title,'<p>'+AFTERMATH.jap.hook+'</p>'+
      AFTERMATH.jap.choices.map(([name],i)=>btn('dedicate:'+i,name,'slim')).join('')+
      note('Return to the first era to leave this keepsake. This choice is permanent.'));
    case 'ending':return showDialog('The next morning','<p>'+storyData.reveal+'</p>'+
      note('Another generation is on watch. Keep your relics and play a harder cycle, or visit old fights to take oaths.'));
    default:return false;
  }
}
function respond(code){
  const [op,id,arg]=code.split(':'),s=run.state;
  if(op==='close')return hideDialog();
  if(op==='answer')return practiseRoad(id,arg);
  if(openSheet(op,id,s)!==false)return;
  hideDialog();
  switch(op){
    case 'branch':act('inherit',{id:s.history.length,origin:+id});tab='Lineage';selected=s.history.length+1;break;
    case 'steward':act('seek',{memory:+id,steward:s.history[+id-1].home.branch.id});break;
    case 'htravel':
    case 'invest':case 'resolve':case 'train':case 'promise':case 'pledge':{
      const h=keeperPage(storyData,s.history.length+1);
      if(op==='htravel'){journey(+id);act('travel',{town:+id,era:h.act});}
      else {
        const payload={id:h.id};
        if(op==='resolve')payload.choice=+id;
        if(op==='train'){payload.path=+id;payload.leaf=+arg;}
        if(op==='promise'){payload.accept=id==='yes';payload.agreed=payload.accept;}
        if(op==='pledge')payload.link=id==='none'?null:id;
        act(op,payload);
      }
      draw();familyChapter(run.state,h.generation);
      if(op==='train'||op==='pledge')sheet.querySelector?.('.selected')?.scrollIntoView?.({block:'center'});
      return;
    }
    case 'export':{
      const a=document.createElement('a');
      a.href=URL.createObjectURL(new Blob([run.snapshot()],{type:'application/json'}));
      a.download='RID-watch-'+s.rev+'.json'; a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000);return;
    }
    case 'tab':tab=id;selected=s.history.length+1;break;
    case 'member':tab='Lineage';selected=+id;break;
    case 'town':journey(+id);break;
    case 'era':act('travel',{town:s.line.town,era:+id});break;
    case 'challenge':
    case 'visit':{
      const to=op==='challenge'?s.line.keeper:+id;
      journey(to);
      if(run.state.line.era!==to)act('travel',{town:to,era:to});
      act('seek');break;
    }
    case 'replay':act('seek',{memory:+id,scar:arg==null?null:+arg});break;
    case 'inherit':
    case 'teach': act(op,{id:+id});tab='Lineage';selected=run.state.history.length+1;break;
    case 'play':act('play',{key:id,who:arg==null?null:+arg});break;
    case 'choose':act('choose',{id,option:+arg});break;
    case 'ally':act('ally',{index:id==='none'?null:+id});break;
    case 'dedicate':journey(1);act('travel',{town:1,era:1});act('dedicate',{option:+id});break;
    case 'viewtown':journey(3);act('travel',{town:3,era:3});tab='Map';break;
    case 'trail':{
      const step=storyData.commission.trail[s.line.inventory.commission.level];
      journey(step.town);act('travel',{town:step.town,era:step.era});act('trail');break;
    }
    case 'smith':journey(2);tab='Market';break;
    case 'discard':act('recycle',{key:id,method:arg});break;
    case 'buy':case 'wear':case 'upgrade':case 'refit':case 'restore':act(op,{key:id,branch:arg});break;
    case 'dismiss':case 'retreat':act(op);break;
    default:throw Error('Unknown action');
  }
  draw();
  if(run.state.report && ['trail','choose','dedicate'].includes(op))showDialog(op==='trail'?'A new trace':'Your choice',
    '<p>'+run.state.report+'</p>'+btn('close','Continue','primary'));
  else if(['wear','buy','upgrade','refit','discard','teach','ally','restore'].includes(op))message('House record updated');
  if(['tab','challenge','visit','inherit','replay','member','town','smith'].includes(op)||s.fight&&!run.state.fight) window.scrollTo(0,0);
}
document.addEventListener('click',e=>{
  const b=e.target.closest('button[data-do]');
  if(!b||b.disabled||!b.isConnected)return;
  try {respond(b.dataset.do);}
  catch(err){draw();message(err.message);}
});
draw();
