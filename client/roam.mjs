// The playfield owns motion and nearby interactions. The campaign owns every reward.
let trek=null,fieldPane='',fieldTarget=null,fieldRAF=0;
const checkpoints=new Map();
const fieldCanvas=()=>document.createElement('canvas');
const $field=name=>document.getElementById('land-'+name);
const landButton=(title,type,data={},cls='')=>actBtn(title,type,data,cls);
function fieldGuide(){
  return '<section class="guide">'+H(tr('Free exploration'))+[
    'Tap the ground or hold and drag to walk. Use WASD or the arrow keys on desktop. Press E to interact.',
    'Touch a chest, portrait, sign or creature to approach it. Choose a destination on the map to follow a route on foot.',
    'Look for a bridge to cross water. The green point on the map shows your position. The gold diamonds are towns you have visited.',
    'A red mark means a possible fight. You can walk around it. Guard and use the indicated move to offer peace.',
    'Change eras on the map without moving. Only victory on the current watch takes a life. After succession, return to the stone at the battle site.',
    'In town I look for the blue world gate and the stairs north of the square. Enter a house at the gold arrows.',
    'Your browser keeps two local saves per world. Use the same file and browser to continue.'
  ].map(key=>P(tr(key))).join('')+actBtn('Close','help')+'</section>';
}
function fieldImage(src){
  const img=new Image();
  return new Promise((ok,fail)=>{img.onload=()=>ok(img);img.onerror=()=>fail(Error('Missing image'));img.src=src;});
}
function saveFeet(g){
  const a={x:g.p.x,y:g.p.y,rev:g.state.rev,inside:g.state.inside?.kind??null,visits:g.visits,zoom:g.zoom,weather:g.weather};
  checkpoints.set(g.id,a);
  try{localStorage.setItem(storePrefix+'position.'+g.id,JSON.stringify(a));}catch{}
}
function newLand(){
  const id=w.id,f=makeLand(region,grid.towns[id]),home=f.towns[l.town-1];
  let old=checkpoints.get(id);
  try{old??=JSON.parse(localStorage.getItem(storePrefix+'position.'+id));}catch{}
  // During a resumed duel, position checkpoints can be older than the latest battle action.
  const saved=(old?.rev===s.rev||s.inside&&old?.rev>=s.inside.entered&&old.rev<s.rev)&&
    (old.inside??null)===(s.inside?.kind??null);
  const g={world:f,f,id,index:region,state:s,visits:[...new Set([l.town,...(Array.isArray(old?.visits)?old.visits.filter(v=>f.towns[v-1]):[])])],
    p:{x:saved?old.x:home.x,y:saved?old.y:home.y+54,facing:1,walking:false,stride:0},
    weather:old?.weather??true,zoom:[.78,1,1.26].includes(old?.zoom)?old.zoom:1,
    route:[],target:null,keys:new Set(),axis:null,ready:false,near:null,place:'',dirty:true};
  if(arrivingByGate===region&&!s.inside){
    const dest=fieldLandmarks(f).find(a=>a.kind==='portal');
    g.p.x=dest.x-55;g.p.y=dest.y+30;
    if(!passable(f,g.p.x,g.p.y)){g.p.x=dest.x;g.p.y=dest.y;}
    if(l.town!==1)arriveTown(g,1);
    saveFeet(g);
  }else useRoom(g,s,null,saved);
  const rig=fieldRigs[id];
  g.art={rig,pose:fieldCanvas()};g.art.pose.width=rig.cell[0];g.art.pose.height=rig.cell[1];
  g.loaded=Promise.all(Object.entries({parts:fieldArt[id],wild:fieldArt.wild,creatures:fieldArt.creatures,
    rooms:fieldArt[region<4?'rooms1':'rooms2'],relics:fieldArt.relics,guardians:sheets.guardians,
    village:fieldArt.village,hosts:sheets['merchants'+(region<4?1:2)]}).map(async([k,v])=>{g.art[k]=await fieldImage(v);}))
    .then(()=>{
      if(g!==trek)return;
      g.terrain=makeTerrain(f,fieldCanvas());
      if(g.f.kind)g.roomFloor=interiorGround(g.f,g.art);
      g.ready=true;g.dirty=true;
    }).catch(()=>{g.failed=true;statusLine(tr('Could not load the landscape. Open this file in a browser.'));});
  return g;
}
function fieldPoints(g){
  if(g.f.kind)return interiorMarkers(g);
  const points=worldMarkers(g);
  for(const a of g.f.sites){
    const {kind,town,slot}=a;
    let enemy,caption,done=false;
    if(kind==='shop')caption=w.house.npcs[town-1].name+' · '+tag(town);
    if(kind==='board')caption=tr('Orders');
    if(kind==='foe'){
      enemy=slot;done=!!s.sightings?.[w.roster[slot]];
      caption=(done?'✓ ':'')+w.house.enemies[slot].name;
    }
    if(kind==='gate'){
      const past=s.history.filter(h=>h.act===town).at(-1);
      if(past)points.push({...a,x:a.x-83,y:a.y+50,kind:'echo',id:'echo-'+past.id,memory:past.id,caption:past.name});
      if(town!==l.era)continue;
      const key=w.acts[slot].boss;
      enemy=w.roster.indexOf(key);caption=w.creatures[key];done=l.victories.includes(town);
    }
    if(kind==='cache'){
      if(s.hoards?.includes(slot))continue;
      caption=tr('Chest');
    }
    points.push({...a,caption,enemy,done});
  }
  return points;
}
function fieldStop(g){
  if(!g)return;
  g.route=[];g.target=null;g.keys.clear();g.axis=null;g.pointer=null;g.p.walking=false;
  if($field('stick'))$field('stick').style.transform='';
}
function leaveLandscape(){
  if(fieldRAF)cancelAnimationFrame(fieldRAF);
  fieldRAF=0;
  if(trek){
    saveFeet(trek);
    if(region!==trek.index){trek=null;fieldPane='';fieldTarget=null;}
  }
  document.body.classList.remove('on-land');
}
function arriveTown(g,town){
  if(!g.visits.includes(town)){g.visits.push(town);statusLine(tr('Discovered')+' · '+city(town));}
  if(l.town===town)return;
  s=runs[region].run({type:'walk',town,rev:s.rev});l=s.line;g.state=s;
  saveFeet(g);
}
function positionUpdate(g,force=false){
  const nearTown=g.f.towns.find(t=>rangeTo(t,g.p)<293);
  if(nearTown&&(!g.visits.includes(nearTown.town)||nearTown.town!==l.town))arriveTown(g,nearTown.town);
  const location=g.f.kind?roomLabel():nearTown?city(nearTown.town):Math.abs(riverAt(g.f,g.p.y)-g.p.x)<155?tr('River crossing'):w.area;
  const near=g.points.reduce((best,q)=>rangeTo(q,g.p)<(best?rangeTo(best,g.p):84)?q:best,null);
  if(force||g.near!==near){
    g.near=near;
    const b=$field('interact');
    if(b){
      b.disabled=!near;
      b.textContent=near?'✦ '+near.caption:tr('Interact');
    }
  }
  if(force||g.place!==location){
    g.place=location;
    const el=$field('place');if(el)el.textContent=location;
  }
  const info=$field('objective');
  if(info){
    const dest=g.target?.site??g.route.at(-1);
    const target=dest?((dest.caption??tr('Waypoint'))+' · '+Math.ceil(rangeTo(dest,g.p)/10)+' '+tr('m')):
      g.f.kind?nextRoomPoint(g).caption:(s.contract?tr('Parcel')+' → '+city(s.contract.to):tr('Act')+' '+rank(l.era)+' · '+city(l.era));
    if(info.textContent!==target)info.textContent=target;
  }
}
function plot(g,target,site=null,panel=''){
  fieldStop(g);
  const route=findWalk(g.f,g.p,target);
  if(site&&route.length){
    // Approach the object from the current side. Never stand on the host's feet.
    while(route.length>1&&rangeTo(route.at(-2),site)<55)route.pop();
    const last=route.at(-1),before=route.at(-2)??g.p;
    const d=rangeTo(last,before);
    if(rangeTo(last,site)<25&&d>50){
      route[route.length-1]={x:last.x+(before.x-last.x)*48/d,y:last.y+(before.y-last.y)*48/d};
    }
  }
  if(site&&rangeTo(route.at(-1)??g.p,site)>80){statusLine(tr('Path blocked'));return;}
  g.route=route;g.target=site?{site,panel}:null;
  fieldPane='';
  showFieldPane();
  if(!route.length&&site)interact(site,panel);
}
function approach(which,town,slot,panel=''){
  const a=trek.points.find(v=>v.kind===which&&v.town===town&&(slot==null||v.slot===slot));
  if(!a)return statusLine(tr('Change to this act first.'));
  if(rangeTo(a,trek.p)<=84)return interact(a,panel);
  plot(trek,a,a,panel);
}
function interact(a,panel=''){
  const g=trek;
  if(!a||rangeTo(a,g.p)>84||!g.points.some(v=>v.id===a.id))return;
  fieldStop(g);fieldTarget=a;
  if(roomInteraction(g,a))return;
  if(a.kind==='cache'){
    execute({type:'unearth',slot:a.slot});return;
  }
  if(a.kind==='foe')g.ignored.add(a.id);
  arriveTown(g,a.town);
  fieldPane=panel||({shop:'shop',board:'orders',foe:'foe',gate:'act',echo:'echo'})[a.kind];
  showFieldPane();
}
function campOrders(){
  const orders=s.contract
   ?P(tr('Finish a road encounter here')+' → '+city(s.contract.to))+
     actBtn('Find encounter','trackFoe',{town:s.contract.to},'accent')+actBtn('Cancel parcel','cancelDelivery')
   :P(tr('Clear a road encounter at the destination to earn 6 silver.'))+
     join(w.cities,(v,i)=>routeTo(l.town,i+1).length>=3?btn(esc(v)+' · +6',{type:'contract',town:i+1}):'');
  return K(city(l.town))+H(tr('Orders'))+P(w.landmarks[l.town-1])+memorial()+H(tr('Parcel'))+orders+
    H(tr('On the road'))+join(w.house.enemies,(e,slot)=>e.town===l.town?
      row(foe(w.roster[slot]),P(e.name),actBtn('Locate','trackFoe',{town:l.town,slot})):'' )+
    actBtn('Approach the boss','trackGate',{},'warm');
}
function trailFoe(){
  const {slot}=fieldTarget,e=w.house.enemies[slot],id=w.roster[slot],m=w.notes[id];
  return K(tr('On the road')+' · '+city(e.town))+row(foe(id),H(e.name))+P(s.sightings?.[id]?e.returnScene:e.appearance)+P(m.voice)+P(m.gesture)+
    (s.sightings?.[id]?'':P(tr('First visit · +8 silver')))+actBtn('Meet','scout',{slot},'warm')+
    (l.inventory.ration?actBtn('Use a ration · +12 life','scout',{slot,meal:true}):'')+
    block(tr('Tracks'),P(e.origin)+P(e.reason))+
    block(tr('Peace'),P(tr('Guard and use the indicated move to offer peace.')));
}
function atStone(){
  const a=s.history.find(v=>v.id===fieldTarget.memory);
  return K(tr('Ancestral stone'))+row(head(a),H(a.name))+P(a.ending)+P(a.home?.change)+
    actBtn('Revisit','seek',{memory:a.id},'accent')+actBtn('Learn','teach',{id:a.id});
}
function landscapeMap(){
  if(s.inside)return interiorMap();
  return K(w.area+' · '+tr('Visited')+' '+trek.visits.length+'/5')+H(tr('Choose where to walk'))+
    '<canvas id="land-chart" width="840" height="630"></canvas>'+
    actBtn('Hidden chamber','toSite',{kind:'vault',town:1},'accent')+
    actBtn('World gate','toSite',{kind:'portal',town:1})+
    actBtn('Enter the house','toSite',{kind:'door',town:l.town})+
    (s.depths?.option!=null?actBtn('Family bequest','toSite',{kind:'legacy',town:1}):'')+
    '<div class="land-acts">'+join(w.acts,(a,i)=>actBtn(rank(i+1)+(l.keeper===i+1?' ◆':''),'epoch',{era:i+1},l.era===i+1?'selected':''))+'</div>'+
    P(tr('Change era in place. Pick a town to walk there.'))+
    actBtn('Approach the boss','trackGate',{},'warm')+
    actBtn('Find encounter','trackFoe',{town:s.contract?.to??l.town})+
    join(w.cities,(v,i)=>'<div class="row"><div class="grow"><strong>'+rank(i+1)+' · '+esc(v)+'</strong><small> '+(trek.visits.includes(i+1)?'✓':'')+'</small>'+P(tag(i+1))+'</div>'+
      actBtn('Walk','walk',{town:i+1,panel:'shop'},'accent')+actBtn('Orders','walk',{town:i+1,panel:'orders'})+'</div>')+
    H(tr('Exploration'))+P(tr('Chests')+' · '+(s.hoards?.length??0)+'/8　'+tr('On the road')+' · '+Object.keys(s.sightings??{}).length+'/6')+
    actBtn('Weather','weather',{},trek.weather?'selected':'')+actBtn('Guide','help')+actBtn('Worlds','world',{i:-1});
}
function showFieldPane(){
  const box=$field('overlay');if(!box)return;
  const views={...roomPanes,outside:()=>P(tr('Return outside first.'))+actBtn('Return outside','outside',{},'warm'),orders:campOrders,foe:trailFoe,echo:atStone,shop:shopPanel,bag,quests:journal,family:familyPanel,
    atlas:landscapeMap,act:actPanel,help:fieldGuide,result:()=>resultMessage()};
  if(!fieldPane){fieldTarget=null;box.hidden=true;box.innerHTML='';trek.dirty=true;return;}
  if(!views[fieldPane])fieldPane='atlas';
  fieldStop(trek);box.hidden=false;
  box.innerHTML='<section class="land-card" role="dialog" aria-modal="true"><div class="land-top">'+
    '<span>'+esc(hero.name)+' · '+l.money+' ◉</span><span>'+l.materials+' ◇ '+l.seals+' ✦</span>'+
    actBtn('Close','backField',{},'quiet')+'</div><div class="panel">'+
    (fieldPane==='result'?'':resultMessage())+views[fieldPane]()+'</div></section>';
  const c=$field('chart');
  if(c){
    chart(c,trek,true);
    c.addEventListener('click',e=>{
      const r=c.getBoundingClientRect(),x=(e.clientX-r.left)*LAND_W/r.width,y=(e.clientY-r.top)*LAND_H/r.height;
      if(trek.f.kind){
        const bounds=trek.f.bounds,point={x:bounds.x+x*bounds.w/LAND_W,y:bounds.y+y*bounds.h/LAND_H};
        const obj=trek.points.find(q=>rangeTo(q,point)<bounds.w*.05);
        if(obj)approach(obj.kind,obj.town,obj.slot);else plot(trek,point);
        return;
      }
      const marker=trek.points.find(q=>['portal','vault','legacy'].includes(q.kind)&&rangeTo(q,{x,y})<117);
      if(marker){approach(marker.kind,marker.town,marker.slot);return;}
      const t=trek.f.towns.find(v=>rangeTo(v,{x,y})<178);
      if(t)approach('shop',t.town);
      else plot(trek,{x,y});
    });
  }
}

function chart(canvas,g,large=false){
  if(g.f.kind)return roomChart(canvas,g,large);
  const ctx=canvas.getContext('2d'),f=g.f;
  ctx.save();ctx.fillStyle='#112d32';ctx.fillRect(0,0,canvas.width,canvas.height);
  ctx.scale(canvas.width/LAND_W,canvas.height/LAND_H);
  if(large&&g.terrain){ctx.globalAlpha=.57;ctx.drawImage(g.terrain,0,0,LAND_W,LAND_H);ctx.globalAlpha=1;}
  const edge=[];
  for(let y=0;y<=LAND_H+50;y+=25)edge.push({x:riverAt(f,y),y});
  pen(ctx,edge,'#347a91',163);
  for(const line of f.routes)pen(ctx,line,large?'#dcb373':'#8c916f',large?18:38);
  for(const b of f.bridges)pen(ctx,[{x:b.x-135,y:b.y},{x:b.x+135,y:b.y}],'#ffe1a4',62);
  if(g.route.length)pen(ctx,[g.p,...g.route],'#e4ffff',large?18:56);
  for(const v of f.towns){
    ctx.save();ctx.translate(v.x,v.y);ctx.rotate(Math.PI/4);ctx.fillStyle=g.visits.includes(v.town)?'#f4bc60':'#bdaf93';
    ctx.fillRect(-79,-79,158,158);ctx.restore();
    if(large){ctx.textAlign='center';ctx.fillStyle='#071519';ctx.font='bold 93px serif';ctx.fillText(rank(v.town),v.x,v.y+28);}
  }
  for(const m of g.points)if(m.kind==='gate'||(large&&m.kind==='foe'))patch(ctx,m.x,m.y,large?49:78,large?49:78,m.done?'#8ea197':'#f47955');
  for(const m of g.points)if(['vault','portal','legacy'].includes(m.kind)){
    const radius=large?54:68;patch(ctx,m.x,m.y,radius,radius,{vault:'#d192ed',portal:'#44d7ff',legacy:'#f1cd79'}[m.kind]);
  }
  const rad=large?56:100;
  patch(ctx,g.p.x,g.p.y,rad*1.4,rad*1.4,'#062126');
  patch(ctx,g.p.x,g.p.y,rad,rad,'#8bffe2');
  ctx.restore();
}
function startMotion(g,x,y){
  g.p.walking=!!(x||y);
  if(!g.p.walking)return;
  if(Math.abs(x)>.2)g.p.facing=Math.sign(x);
  g.p.stride+=Math.hypot(x,y)*.096;
}
function travelTick(g,dt){
  const pos=g.p,prevX=pos.x,prevY=pos.y,d=dt*216;
  const k=g.keys,key=code=>Number(k.has(code));
  const ax=g.axis?.x??(key('KeyD')+key('ArrowRight')-key('KeyA')-key('ArrowLeft'));
  const ay=g.axis?.y??(key('KeyS')+key('ArrowDown')-key('KeyW')-key('ArrowUp'));
  const norm=Math.max(1,Math.hypot(ax,ay));
  if(ax||ay)slide(g.f,pos,d*ax/norm,d*ay/norm);
  else if(g.route.length){
    let left=d;
    while(left>0&&g.route.length){
      const q=g.route[0],dist=rangeTo(pos,q);
      if(left>=dist){pos.x=q.x;pos.y=q.y;left-=dist;g.route.shift();}
      else{pos.x+=(q.x-pos.x)*left/dist;pos.y+=(q.y-pos.y)*left/dist;left=0;}
    }
  }
  startMotion(g,pos.x-prevX,pos.y-prevY);
  positionUpdate(g);
  if(!g.route.length&&g.target){
    const {site,panel}=g.target;g.target=null;saveFeet(g);
    interact(site,panel);return true;
  }
  if(g.p.walking){
    const ambush=g.points.find(m=>m.kind==='foe'&&!m.done&&rangeTo(pos,m)<49&&!g.ignored.has(m.id));
    if(ambush){g.ignored.add(ambush.id);interact(ambush);return true;}
    for(const id of g.ignored){
      const q=g.points.find(v=>v.id===id);
      if(!q||rangeTo(q,pos)>136)g.ignored.delete(id);
    }
  }
  return false;
}
function fieldFrame(ts){
  const g=trek,canvas=$field('scene');if(!g||!canvas||!g.ready)return;
  const dt=within((ts-(g.last??ts))/1000,0,.05);g.last=ts;
  if(!fieldPane&&!document.hidden){
    for(const q of g.points)if(q.kind==='foe'&&q!==g.target?.site&&rangeTo(q,g.p)>105)patrol(g.f,q,ts/1000);
    const was=g.p.walking;
    if(travelTick(g,dt)){
      if(canvas!==$field('scene'))return;
      g.dirty=true;
    }
    if(was&&!g.p.walking||g.p.walking&&ts-(g.remember??0)>1000){g.remember=ts;saveFeet(g);}
  }
  if(!fieldPane||g.dirty){
    const width=canvas.clientWidth,height=canvas.clientHeight,dpr=Math.min(window.devicePixelRatio||1,1.75);
    if(width&&height){
      const W=Math.round(width*dpr),H=Math.round(height*dpr);
      if(canvas.width!==W||canvas.height!==H){canvas.width=W;canvas.height=H;}
      g.view=worldCamera(g.f,g.p,width,height,g.zoom);
      const ctx=canvas.getContext('2d');ctx.setTransform(dpr,0,0,dpr,0,0);
      drawLand(ctx,g,ts/1000);
      if(g.dirty||ts-(g.mini??0)>100){chart($field('mini'),g);g.mini=ts;}
      g.dirty=false;
    }
  }
  fieldRAF=requestAnimationFrame(fieldFrame);
}
function connectLandControls(g){
  const canvas=$field('scene'),pad=$field('pad'),stick=$field('stick');
  const update=(x,y)=>{
    const n=Math.max(36,Math.hypot(x,y));
    g.axis={x:x/n,y:y/n};stick.style.transform='translate('+(36*x/n)+'px,'+(36*y/n)+'px)';
  };
  const touch=(e,onPad)=>{
    if(fieldPane||!g.ready||!g.view||g.pointer||e.button!==0)return;
    e.preventDefault();fieldStop(g);
    const el=onPad?pad:canvas,r=el.getBoundingClientRect();
    g.pointer={id:e.pointerId,x:onPad?r.left+r.width/2:e.clientX,y:onPad?r.top+r.height/2:e.clientY,onPad,dragging:onPad};
    el.setPointerCapture(e.pointerId);
    if(onPad)update(e.clientX-g.pointer.x,e.clientY-g.pointer.y);
  };
  const drag=e=>{
    const p=g.pointer;if(!p||p.id!==e.pointerId)return;
    const x=e.clientX-p.x,y=e.clientY-p.y;
    if(Math.hypot(x,y)>10)p.dragging=true;
    if(p.dragging)update(x,y);
  };
  function release(e){
    const p=g.pointer;if(!p||p.id!==e.pointerId)return;
    g.pointer=null;g.axis=null;stick.style.transform='';
    if(e.type!=='pointerup'||p.dragging)return;
    const r=canvas.getBoundingClientRect(),v=g.view;
    const target={x:v.left+(e.clientX-r.left)/v.scale,y:v.top+(e.clientY-r.top)/v.scale};
    const hit=g.points.find(a=>{
      const h=({gate:145,foe:105,shop:88,cache:69,board:100,echo:102})[a.kind]??depthOffsets[a.kind];
      return target.y>a.y-h-12&&target.y<a.y+24&&Math.abs(a.x-target.x)<(target.y<a.y-h+32?Math.min(115,10+a.caption.length*4.4):47);
    });
    if(hit)return approach(hit.kind,hit.town,hit.slot);
    plot(g,target);
  }
  for(const el of [canvas,pad]){
    el.addEventListener('pointerdown',e=>touch(e,el===pad));
    el.addEventListener('pointermove',drag);
    for(const name of ['pointerup','pointercancel','lostpointercapture'])el.addEventListener(name,release);
  }
}
function renderLandscape(){
  document.body.classList.add('on-land');
  if(!trek||trek.id!==w.id)trek=newLand();
  const g=trek;g.state=s;g.slot=hero.portrait??0;g.points=fieldPoints(g);g.ignored??=new Set();g.dirty=true;
  const mode=destination(l,l.era);
  root.innerHTML=`<main class="land-stage">
    <canvas id="land-scene" aria-label="${textOf('Free exploration')}"></canvas>
    <div id="land-loading">${symbol}${esc(w.area)}</div>
    <button class="land-id" data-c="${esc(JSON.stringify({type:'fieldPanel',panel:'family'}))}">${head(hero)}
      <span><strong>${esc(hero.name)}</strong><small>${rank(l.era)} · ${textOf(mode)}　${l.money} ◉</small></span></button>
    <button id="land-minibtn" data-c="${esc(JSON.stringify({type:'fieldPanel',panel:'atlas'}))}"><canvas width="204" height="153" id="land-mini"></canvas>
      <span>${textOf('Map')}</span></button>
    <div class="land-center"><b id="land-place">${esc(city(l.town))}</b>
      <button id="land-objective" data-c="${esc(JSON.stringify({type:'goal'}))}"></button></div>
    <div class="land-tools">${actBtn('−','zoom',{change:-1})}${actBtn('+','zoom',{change:1})}${actBtn('?','help')}</div>
    <div id="land-pad" aria-label="${textOf('Move')}"><div id="land-stick"></div></div>
    <button id="land-interact" data-c="${esc(JSON.stringify({type:'interact'}))}">${textOf('Interact')}</button>
    <div class="land-nav">${join([['atlas','Map'],['quests','Quests'],['bag','Pack'],['family','Family']],([panel,v])=>landButton(v,'fieldPanel',{panel}))}</div>
    <div id="land-overlay" hidden></div></main>`;
  const mounted=$field('scene');
  positionUpdate(g,true);connectLandControls(g);showFieldPane();
  g.loaded.then(()=>{
    if(g!==trek||mounted!==$field('scene'))return;
    if(g.failed){$field('loading').textContent=tr('Could not load the landscape. Open this file in a browser.');return;}
    $field('loading').hidden=true;
    g.last=null;fieldRAF=requestAnimationFrame(fieldFrame);
    if(!g.introduced){
      g.introduced=true;
      statusLine(tr(runs[region].warning?'Local saving is unavailable or a backup is damaged. Keep this page open.':'Tap a destination or drag to walk.'));
    }
  });
}
function epochHere(era){
  if(era===l.era)return;
  s=runs[region].run({type:'walk',town:l.town,era,rev:s.rev});
  l=s.line;trek.state=s;trek.points=fieldPoints(trek);trek.dirty=true;saveFeet(trek);
}
function fieldDispatch(c){
  const g=trek;
  if(!g||region<0||!$field('scene'))return false;
  if(c.type==='world'){fieldStop(g);return false;}
  if(roomDispatch(g,c))return true;
  if(c.type==='help'||c.type==='backField'||c.type==='fieldPanel'||c.type==='panel'){
    fieldPane=c.type==='help'?(fieldPane==='help'?'':'help'):c.type==='backField'?'':c.panel;
    if(fieldPane==='shop'&&(!fieldTarget||fieldTarget.kind!=='shop'||rangeTo(fieldTarget,g.p)>84)){
      approach('shop',l.town);return true;
    }
    if(fieldPane==='act'){approach('gate',l.era);return true;}
    showFieldPane();return true;
  }
  if(c.type==='interact'){interact(g.near);return true;}
  if(c.type==='goal'&&s.contract){approach('foe',s.contract.to);return true;}
  if(c.type==='goal'||c.type==='trackGate'){approach('gate',l.era);return true;}
  if(c.type==='trackFoe'){approach('foe',c.town,c.slot);return true;}
  if(c.type==='zoom'){g.zoom=[.78,1,1.26][within([.78,1,1.26].indexOf(g.zoom)+c.change,0,2)];g.dirty=true;saveFeet(g);return true;}
  if(c.type==='weather'){g.weather=!g.weather;g.dirty=true;saveFeet(g);showFieldPane();return true;}
  if(c.type==='epoch'){epochHere(c.era);render();return true;}
  if(c.type==='walk'){
    if(c.era!=null&&c.era!==l.era){epochHere(c.era);render();}
    const kind=c.panel==='act'?'gate':c.panel==='shop'?'shop':'board';
    approach(kind,c.town,null,c.panel==='town'?'orders':c.panel);
    return true;
  }
  const location={
    buy:'shop',recycle:'shop',upgrade:'shop',refit:'shop',restore:'shop',
    contract:'board',invest:'board',resolve:'board',trail:'board',dedicate:'board',
    scout:'foe',seek:c.memory==null?'gate':null
  }[c.type];
  if(location&&!g.points.some(a=>a.kind===location&&a.town===l.town&&
     (location!=='foe'||a.slot===c.slot)&&rangeTo(a,g.p)<=84)){
    approach(location,l.town,c.slot,location==='board'?fieldPane:'');return true;
  }
  return false;
}
function fieldResult(c,old){
  if(region<0)return;
  const next=runs[region].state,g=trek;
  if(!g||region!==g.index){
    if(old?.fight?.guardian&&c.type==='play'&&next.result)fieldPane=next.result.type==='vault'?'guardian':'result';
    return;
  }
  if(c.type==='world')return;
  g.state=next;
  if(c.type==='enter'||c.type==='outside'||c.type==='ringBell'&&next.depths.solved){
    fieldStop(g);useRoom(g,next,c.type==='outside'?old.inside:null,c.type==='ringBell');
    if(c.type!=='ringBell'){fieldPane='';fieldTarget=null;}
  }
  if(c.type==='unearth'){
    fieldPane='';statusLine(tr('Chest')+' · '+['+5 ◉','+1 ◇','+1 '+tr('Healing potion')][c.slot%3]);
  }
  if(c.type==='contract')fieldPane='orders';
  if(c.type==='dismiss'&&fieldPane==='result')fieldPane='';
  if(next.road||next.fight||next.pending){fieldStop(g);fieldPane='';}
  else if(old?.road||old?.fight)fieldPane=next.result?'result':'';
  if(next.result?.type==='vault'&&old?.fight)fieldPane='guardian';
  if(c.type==='inherit'){
    const a=g.f.towns[next.line.town-1];g.p.x=a.x;g.p.y=a.y+54;
    if(!g.visits.includes(a.town))g.visits.push(a.town);
    fieldPane='';fieldTarget=null;
  }
  saveFeet(g);
}
function fieldKeys(e){
  if(!trek||!$field('scene')||e.altKey||e.ctrlKey||e.metaKey)return;
  const g=trek;
  if(e.type==='keyup'){g.keys.delete(e.code);return;}
  if(e.code==='Escape'){
    if(fieldPane){fieldPane='';showFieldPane();}else fieldStop(g);
    return;
  }
  if(fieldPane||!g.ready)return;
  if(['KeyA','KeyS','KeyW','KeyD','ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.code)){
    e.preventDefault();g.target=null;g.route=[];g.keys.add(e.code);
  }
  if(e.repeat)return;
  if(e.code==='KeyE')interact(g.near);
  if(e.code==='KeyM')execute({type:'fieldPanel',panel:'atlas'});
}
for(const type of ['keydown','keyup'])window.addEventListener(type,fieldKeys);
for(const type of ['blur','pagehide'])window.addEventListener(type,()=>{if(trek){fieldStop(trek);saveFeet(trek);}});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&trek){fieldStop(trek);saveFeet(trek);}});
