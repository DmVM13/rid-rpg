// Offline client. Volumes and the interface language are supplied by the compiler.
import {canAct,advance,answer,intent} from '../game/duel.mjs';
import {INTENTS,LIMIT} from '../game/rules.mjs';
import {takeRoad,roadReply,roadMoves} from '../game/road.mjs';
import {rehearsal} from '../game/practice.mjs';
import {paintLayers} from './rig.mjs';
const el=q=>document.querySelector(q);
const esc=v=>String(v).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const numerals=['','I','II','III','IV','V','VI','VII','VIII'];
let region=0,slot=0,visit=0,screen=0,portrait=false,layer='',spread=false,pose=false,bout,texture;
const collected=new Set(),victories=new Set();
const world=()=>volumes[region],subject=()=>world().figures[slot];
const option=(i,name,current)=>'<option value="'+i+'"'+(current===i?' selected':'')+'>'+esc(name)+'</option>';
const btn=(cmd,title,toggled=null,cl='',locked=false)=>'<button type="button" data-nav="'+cmd+'" class="'+cl+'"'+
  (cmd==='prev'||cmd==='next'?' aria-label="'+esc(ui[cmd])+'"':'')+
  (toggled!==null?' aria-pressed="'+toggled+'"':'')+(locked?' disabled':'')+'>'+title+'</button>';
const pos=i=>(i%3)*50+'% '+Math.floor(i/3)*50+'%';
const paragraph=t=>'<p>'+esc(t)+'</p>';
const section=(heading,text)=>'<h3>'+esc(heading)+'</h3>'+paragraph(text);
const quote=t=>'<blockquote>'+esc(t)+'</blockquote>';
const tag=t=>'<div class="kicker">'+esc(t)+'</div>';
const fine=t=>'<div class="fine">'+esc(t)+'</div>';
const pair=(p,j)=>answer({boss:p.key,act:p.acts[j]}).map(k=>ui.moves[k]).join(' → ');
function resetEncounter(){
  bout=rehearsal(world(),slot,visit);layer='';spread=pose=false;
}
function chooseRegion(i){
  region=i;slot=0;visit=0;portrait=false;resetEncounter();
  document.documentElement.style.setProperty('--faces','url("'+world().faces+'")');
  const image=new Image();
  texture=image;
  image.onload=()=>{if(image===texture)drawPlate();};
  image.src=world().sheet;
  display();
}
function chooseSubject(i){
  slot=(i+9)%9;visit=0;resetEncounter();display();window.scrollTo(0,0);
}
function shelves(){
  const w=world();
  el('#world').value=region;
  el('#pick').innerHTML=w.figures.map((p,i)=>option(i,(p.acts?ui.gate:ui.road)+' · '+p.name,slot)).join('');
  function shelf(a,b){
    return '<div class="shelf">'+w.figures.slice(a,b).map((p,i)=>btn('pick.'+(a+i),
      '<i style="background-position:'+pos(a+i)+'"></i>'+esc(p.name)+(collected.has(p.key)?' ✓':''),a+i===slot,'card')).join('')+'</div>';
  }
  const entries=volumes.flatMap(v=>v.figures.filter(p=>collected.has(p.key)).map(p=>paragraph(p.name+' · '+p.keepsake)));
  const details='<details><summary>'+esc(ui.prize)+' · '+collected.size+' / 48</summary>'+entries.join('')+'</details>';
  el('aside').innerHTML=tag(ui.road)+shelf(0,6)+tag(ui.gate)+shelf(6,9)+
    '<div class="ledger">'+details+fine(ui.progress+' · '+victories.size+' / 40')+'</div>';
}
function historyPage(w,p){
  let out='<p class="lead">'+esc(p.appearance)+'</p>'+paragraph(p.origin)+paragraph(p.reason);
  if(!p.acts)return out+quote(p.voice)+section(ui.tell,p.gesture)+fine(p.tell.join(' · '))+
    section(ui.mercy,p.peace)+fine(ui.record+' · '+p.keepsake)+section(ui.returnScene,p.returnScene);
  out+=section(ui.tell,p.gesture)+quote(p.before);
  if(p.climax)out+=section(ui.early,p.first);
  for(const [j,act] of p.acts.entries()){
    const a=w.acts[act-1];
    out+=section(numerals[act]+' · '+a.name+' · '+a.city,j||p.climax?p.second:p.first)+
      quote(j?p.rematch:p.phase)+fine(ui.knot+' · '+pair(p,j));
  }
  return out+(p.climax?paragraph(p.climax):'')+section(ui.after,p.exit)+quote(p.after)+
    section(ui.relic+' · '+p.relic[0],p.relic.slice(1).join(' '))+section(ui.returnScene,p.returnScene);
}
function drawPlate(){
  const c=el('#sprite');
  if(!c||!texture?.complete||!texture.naturalWidth)return;
  const rig=world().rig,parts=rig.figures[slot].layers;
  const angles={};
  if((screen===2&&pose)||(screen===1&&(bout.phase===2||bout.step===2))){
    for(const [i,p] of parts.entries())if(i>0)angles[p.name]=i%2?1.35:-1.35;
  }
  const apart=screen===2&&spread;
  if(apart){
    const ctx=c.getContext('2d');ctx.clearRect(0,0,480,480);
    for(const p of parts){
      if(layer&&p.name!==layer)continue;
      const [x,y,a,b]=p.rect,[u,v]=p.origin,s=.7;
      ctx.drawImage(texture,x,y,a,b,240+(u+a/2-240)*.98-s*a/2,240+(v+b/2-240)*.98-s*b/2,s*a,s*b);
    }
  }else paintLayers(c.getContext('2d'),texture,rig,slot,{angles,only:screen===2&&layer?layer:null});
}
function artPage(w){
  const f=w.rig.figures[slot],part=f.layers.find(p=>p.name===layer);
  return tag(ui.parts+' · '+f.layers.length)+'<h3>'+esc(f.id)+'</h3>'+
    '<div class="actions">'+btn('layer',ui.all,!layer)+f.layers.map(p=>btn('layer.'+p.name,p.name,layer===p.name,'ghost')).join('')+'</div>'+
    '<div class="actions">'+btn('spread',ui.spread,spread)+btn('pose',ui.pose,pose)+btn('reset',ui.reset,null,'ghost')+'</div>'+
    (part?'<code>'+esc(part.file)+'<br>XY '+part.origin.join(' / ')+' · Pivot '+part.pivot.join(' / ')+'<br>'+part.rect.slice(2).join(' × ')+' px</code>':'')+
    '<div class="rule">'+fine(ui.art)+'</div>';
}
function bar(label,a,z){
  return '<div><div class="meterlabels"><span>'+esc(label)+'</span><b>'+a+'/'+z+'</b></div><div class="rail"><div style="width:'+(100*a/z)+'%"></div></div></div>';
}
function moveFor(b,k,isBoss){
  const id=k==='call'?b.act-1:null;
  const ok=isBoss?canAct(b,k,id):roadMoves(b).includes(k);
  const n=ok?(isBoss?advance(b,k,id):takeRoad(b,k)):null;
  const title=ui.moves[k]+(k==='tonic'?' ×'+(b.stock-b.drinks):k==='call'?' · '+world().acts[b.act-2].name:'');
  const line=!n?'—':n.status==='lost'?ui.fatal:'⚔ '+(b.foe-n.foe)+'  ·  ♥ '+(n.hp-b.hp>0?'+':'')+(n.hp-b.hp)+'  ·  ◆ '+n.energy;
  return btn('play.'+k,esc(title)+'<small>'+line+'</small>',null,n?.status==='lost'?'fred':'',!ok);
}
function boutPage(w,p){
  const b=bout,isBoss=!!p.acts,limit=isBoss?LIMIT:10;
  let top=tag(ui.combat);
  if(isBoss)top+='<div class="actions">'+p.acts.map((act,j)=>btn('visit.'+j,numerals[act]+' · '+esc(w.acts[act-1].name),j===visit)).join('')+'</div>';
  top+=fine(ui.turn+' '+Math.min(limit,b.turn)+' / '+limit+' · ◆ '+ui.energy+' '+b.energy+(isBoss?' · '+ui.phase+' '+numerals[b.phase]:''));
  top+='<div class="bars">'+bar(ui.hp,b.hp,b.max)+bar(ui.grit,b.foe,b.total)+'</div>';
  let text='',kit='';
  if(b.status!=='playing'){
    text='<h3>'+ui[b.status]+'</h3>';
    if(b.status==='lost')text+=paragraph(ui.again);
    else if(isBoss)text+=paragraph(p.after)+(p.climax?paragraph(p.climax):'')+paragraph(p.exit);
    else if(b.status==='peace')text+=paragraph(p.peace)+fine(ui.record+' · '+p.keepsake)+paragraph(p.returnScene);
    else text+=paragraph(ui.finish);
  }else if(isBoss){
    const m=intent(b),[name,hint]=(ui.intents??INTENTS)[m.code];
    text='<h3>'+esc(name)+' · −'+m.damage+'</h3>'+fine(hint);
    if(b.knot)text+=paragraph(ui.knot+' · '+pair(p,visit)+' '+ui.or+' '+b.knot+' '+ui.hits);
    const voice=b.phase===1?p.before:visit?p.rematch:p.phase;
    text+='<p class="line">'+esc(voice)+'</p>';
    const moves=['cut','spell','guard','focus','tonic',...(b.calls.length?['call']:[])];
    kit=moves.map(k=>moveFor(b,k,true)).join('');
  }else{
    text='<h3>'+esc(p.tell[0])+'</h3>'+fine(p.gesture)+paragraph(b.step===2?ui.open:
      (b.step===1?ui.now:ui.reply)+' · '+ui.moves[roadReply(b)]);
    if(b.step===2)text+='<p class="line">'+esc(p.voice)+'</p>';
    kit=(b.step===2?btn('play.peace',esc(ui.mercy+' · '+p.peace),null,'primary'):'')+['guard','cut','spell'].map(k=>moveFor(b,k,false)).join('');
  }
  return top+'<div class="status" aria-live="polite">'+text+'</div><div class="kit">'+kit+'</div>'+
    (b.status==='playing'?fine(ui.legend):'')+'<div class="actions">'+btn('retry',ui.restart)+btn('next',ui.next+' →',null,'ghost')+'</div>'+fine((isBoss?ui.deck+' ':'')+ui.practice);
}
function display(){
  const w=world(),p=subject();shelves();
  const here=p.acts?w.gate+' · '+ui.act+' '+p.acts.map(i=>numerals[i]).join(' / '):w.cities[p.town-1]+' · '+ui.road;
  const tabs=ui.tabs.map((t,i)=>btn('screen.'+i,t,screen===i)).join('');
  const body=screen!==0||!portrait;
  const art=body?'<canvas id="sprite" width="480" height="480" aria-label="'+esc(p.name)+'"></canvas>':
    '<div class="face" role="img" aria-label="'+esc(p.name)+'" style="background-position:'+pos(slot)+'"></div>';
  const controls=screen===0?btn('portrait',portrait?ui.body:ui.portrait):'';
  const page=screen===0?historyPage(w,p):screen===1?boutPage(w,p):artPage(w);
  el('article').innerHTML='<div class="pager">'+tag(here)+'<div>'+btn('prev','←',null,'ghost')+btn('next','→',null,'ghost')+'</div></div>'+
    '<h2>'+esc(p.name)+'</h2><div class="tabs">'+tabs+'</div><div class="split '+(screen===1?'training':'')+'">'+
    '<div class="stage"><div class="frame">'+art+'</div><div id="artButtons">'+controls+'</div></div><div class="text">'+page+'</div></div>';
  drawPlate();
}
function navigate(code){
  const [op,arg]=code.split('.');
  if(op==='next'||op==='prev'||op==='pick')return chooseSubject(op==='pick'?+arg:slot+(op==='prev'?-1:1));
  if(op==='screen')screen=+arg;
  if(op==='portrait')portrait=!portrait;
  if(op==='visit'&&visit!==+arg){visit=+arg;resetEncounter();}
  if(op==='retry')resetEncounter();
  if(op==='layer')layer=arg??'';
  if(op==='spread'){spread=!spread;pose=false;}
  if(op==='pose'){pose=!pose;spread=false;}
  if(op==='reset'){pose=spread=false;layer='';}
  if(op==='play'){
    const p=subject();
    bout=p.acts?advance(bout,arg,arg==='call'?bout.act-1:null):takeRoad(bout,arg);
    if(bout.status==='peace')collected.add(p.key);
    if(p.acts&&bout.status==='won')victories.add(world().id+':'+bout.act);
  }
  display();
}
el('h1').innerHTML='<span>'+esc(ui.brand)+'</span>'+esc(ui.title);
el('#world').setAttribute('aria-label',ui.world);
el('#pick').setAttribute('aria-label',ui.map);
el('#world').innerHTML=volumes.map((v,i)=>option(i,numerals[i+1]+' · '+v.area,region)).join('');
el('#world').onchange=e=>chooseRegion(+e.target.value);
el('#pick').onchange=e=>chooseSubject(+e.target.value);
document.addEventListener('click',e=>{
  const control=e.target.closest('[data-nav]');
  if(!control||control.disabled)return;
  const code=control.dataset.nav;
  navigate(code);
  const next=document.querySelector('button[data-nav="'+code+'"]:not([disabled])');
  next?.focus({preventScroll:true});
});
chooseRegion(0);
