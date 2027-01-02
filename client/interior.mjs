// All positions are in the same world units as the keeper rig.
function roomCamera(f,p,width,height,zoom){
  const scale=f.kind==='house'?
    (width<height?within(width/472,.65,1.32):within(Math.min(width/795,height/518),.7,1.38))*zoom:
    within(Math.min(width/435,height/503),.62,1.45)*zoom;
  const w=width/scale,h=height/scale;
  const left=f.kind==='house'?2112-w/2+within(p.x-2112,Math.min(0,w/2-384),Math.max(0,384-w/2)):p.x-w/2;
  const follow=width>height?.53+.13*within((1460-p.y)/250,0,1):.53;
  const top=f.kind==='house'?1568-h/2+within(p.y-1568,0,Math.max(0,256-h/2)):p.y-h*follow;
  return {left,top,w,h,scale};
}
function depthArt(ctx,art,index,x,y,width){
  const picture=art.relics,W=picture.width/4,H=picture.height/3,h=width*H/W;
  ctx.drawImage(picture,W*(index%4)+2,H*Math.floor(index/4)+3,W-4,H-6,x-width/2,y-h,width,h);
}
function guardianArt(ctx,art,index,x,y,height){
  const image=art.guardians,w=image.width/4,h=image.height/2,width=height*w/h;
  ctx.drawImage(image,index%4*w+2,Math.floor(index/4)*h+2,w-4,h-4,x-width/2,y-height,width,height);
}
function baseRoom(ctx,art,f,x,y,width,height){
  const image=art.rooms,w=image.width/2,h=image.height/2;
  ctx.drawImage(image,f.index%2*w+3,(f.index%4>>1)*h+3,w-6,h-6,x,y,width,height);
}
function interiorGround(f,art){
  const canvas=fieldCanvas(),{x,y,w,h}=f.bounds;
  canvas.width=w;canvas.height=h;
  const ctx=canvas.getContext('2d');ctx.translate(-x,-y);
  if(f.kind==='house'){
    baseRoom(ctx,art,f,x,y,w,h);
    const shade=ctx.createLinearGradient(0,y+h-58,0,y+h);
    shade.addColorStop(0,'#05141b00');shade.addColorStop(1,'#030d12ed');
    ctx.fillStyle=shade;ctx.fillRect(x,y+h-58,w,58);
    return canvas;
  }
  const rng=sequence(50878+f.index),c=landColors[f.index];
  ctx.fillStyle='#08171b';ctx.fillRect(x,y,w,h);
  for(let j=0;j<2300;j++){
    const px=x+rng()*w,py=y+rng()*h;
    ctx.fillStyle=rng()>.25?'#17343b':'#112729';
    ctx.fillRect(px,py,3+rng()*32,1);
  }
  // Draw the masonry outside the same rectangles used for the pathfinder.
  for(const [margin,color,drop] of [[16,'#030c10',14],[14,'#51412d',4],[12,'#262728',0],[5,'#a88250',0],[3,'#141e22',0]]){
    ctx.fillStyle=color;
    for(const tile of f.tiles)ctx.fillRect(tile.x-margin,tile.y-margin+drop,tile.w+margin*2,tile.h+margin*2);
  }
  ctx.save();ctx.beginPath();
  for(const tile of f.tiles)ctx.rect(tile.x,tile.y,tile.w,tile.h);
  ctx.clip();
  ctx.fillStyle='#121e22';ctx.fillRect(x,y,w,h);
  for(let j=0;j<h/25;j++){
    for(let i=-1;i<w/49;i++){
      const X=x+i*49+(j%2)*24,Y=y+j*25;
      ctx.fillStyle=[c[3],c[2],c[0]][Math.floor(rng()*3)]+'95';
      ctx.beginPath();ctx.roundRect(X,Y,48,24,2);ctx.fill();
      ctx.fillStyle='#e6c59354';ctx.fillRect(X+2,Y,12+rng()*29,.8);
      for(let k=0;k<5;k++){
        ctx.fillStyle=k%2?'#000d115e':'#e2d29517';ctx.fillRect(X+3+rng()*32,Y+2+rng()*19,rng()*10+2,1);
      }
    }
  }
  // Blend the material of the regional workshop into its underground floor.
  const source=art.rooms,sw=source.width/2,sh=source.height/2;
  ctx.save();ctx.globalAlpha=.38;ctx.globalCompositeOperation='soft-light';
  for(let cy=y;cy<y+h;cy+=150)for(let cx=x;cx<x+w;cx+=520){
    ctx.drawImage(source,f.index%2*sw+47,(f.index%4>>1)*sh+sh*.59,sw-94,sh*.39,cx,cy,520,150);
  }
  ctx.restore();
  for(const r of f.rooms){
    if(r.locked)continue;
    ctx.save();ctx.translate(r.x,r.y);ctx.scale(1,.65);
    for(const n of [48,82,91,113]){
      ctx.strokeStyle=n===91?'#eac68891':'#cda76866';ctx.lineWidth=n===82?5:1.5;
      ctx.beginPath();ctx.arc(0,0,n,0,Math.PI*2);ctx.stroke();
    }
    for(let i=0;i<16;i++){ctx.rotate(Math.PI/8);ctx.fillStyle='#e4bf7688';ctx.fillRect(94,-2,i%2?8:14,4);}
    ctx.restore();
    halo(ctx,r.x,r.y,215,c[4]+'48');
  }
  ctx.restore();
  for(const r of f.rooms){
    const {x:cx,y:cy,w:rw,h:rh}=r;
    if(r.locked){
      ctx.fillStyle='#070f13';ctx.fillRect(cx-rw/2,cy-rh/2,rw,rh);
      depthArt(ctx,art,0,cx,cy+90,172);continue;
    }
    for(const sign of [-1,1]){
      const ax=cx+sign*(rw/2-37),ay=cy-rh/2+52;
      halo(ctx,ax,ay,125,'#f088327a');depthArt(ctx,art,5,ax,ay,54);
    }
    if(r.i===2||r.i===3)depthArt(ctx,art,r.i===2?2:6,cx+113,cy+78,73);
    if(r.i===0)depthArt(ctx,art,6,cx-110,cy-19,63);
    if(r.i===1&&!f.sites.some(a=>a.kind==='guardian'))depthArt(ctx,art,0,cx,cy-102,90);
    if(r.i===6){
      const v=ctx.createLinearGradient(0,cy-213,0,cy-86);
      ctx.save();
      ctx.beginPath();ctx.roundRect(cx-222,cy-220,444,136,[18,18,0,0]);ctx.clip();
      baseRoom(ctx,art,f,cx-222,cy-220,444,284);
      v.addColorStop(0,'#09161b77');v.addColorStop(.64,'#09161b26');v.addColorStop(1,'#09161bd7');
      ctx.fillStyle=v;ctx.fillRect(cx-222,cy-220,444,136);ctx.restore();
      ctx.fillStyle='#141713';ctx.fillRect(cx-218,cy-86,436,8);
      ctx.fillStyle='#9e754a';ctx.fillRect(cx-218,cy-85,436,1.6);
      for(const sign of [-1,1])depthArt(ctx,art,5,cx+sign*181,cy-62,72);
    }
  }
  return canvas;
}
function paintRoom(ctx,game,now){
  const {f,view:v,p}=game,{x,y,w,h}=f.bounds;
  ctx.fillStyle='#071416';ctx.fillRect(v.left,v.top,v.w,v.h);
  if(f.kind==='house')halo(ctx,2112,1568,630,'#b27d3e5a');
  else halo(ctx,p.x,p.y,800,'#1d394b77');
  ctx.drawImage(game.roomFloor,x,y,w,h);
  if(f.kind==='vault'){
    for(const r of f.rooms)if(!r.locked){
      for(const sign of [-1,1])halo(ctx,r.x+sign*(r.w/2-37),r.y-r.h/2+15,74+Math.sin(now*5+r.i)*6,'#ff943568');
    }
    halo(ctx,p.x,p.y-24,206,'#ffe0a531');
  }else{
    halo(ctx,1919,1612,118,'#eb983321');halo(ctx,2304,1606,121,'#eb983321');
  }
  for(let j=0;j<45;j++){
    const px=v.left+v.w*(.5+Math.sin(j*67)*.49)+Math.sin(j+now*.6)*10;
    const py=v.top+v.h-((now*14+j*149)%v.h);
    patch(ctx,px,py,1.1,1.1,'#eed7a866');
  }
}
const depthOffsets={door:48,portal:137,vault:119,exit:46,stone:108,bell:117,guardian:182,witness:108,record:87,legacy:103};
function paintLandmark(ctx,game,q,now){
  const {x,y,kind}=q,{art,f}=game;
  switch(kind){
    case 'door':case 'exit':{
      patch(ctx,x,y-4,34,9,'#101719c5');
      const dir=kind==='exit'?1:-1;
      for(let j=0;j<=1;j++){
        const py=y-17+j*dir*9+Math.sin(now*3)*2;
        pen(ctx,[{x:x-12,y:py},{x,y:py+dir*6},{x:x+12,y:py}],'#ffda8a',3.5);
      }
      break;
    }
    case 'portal':case 'vault':
      depthArt(ctx,art,kind==='portal'?1:0,x,y,kind==='portal'?143:126);
      halo(ctx,x,y-54,72+Math.sin(now*3)*4,kind==='portal'?'#27f5ff59':'#dd72363b');break;
    case 'legacy':
      if(game.state.depths.option===0){
        for(const [dx,dy] of [[-32,-15],[37,-12],[0,8]])scenery(ctx,art,'wild',15,x+dx,y+dy,91);
      }else for(const [dx,dy] of [[-37,-9],[35,-7],[0,4]]){
        depthArt(ctx,art,5,x+dx,y+dy,68);halo(ctx,x+dx,y-49,76,'#ffb4516f');
      }
      break;
    case 'guardian':
      halo(ctx,x,y-53,137,q.done?'#7fecd35a':'#dd5a404d');
      patch(ctx,x,y+2,47,13,'#011018c1');
      if(q.done)depthArt(ctx,art,7,x,y,145);
      else guardianArt(ctx,art,f.index,x,y+9+2*Math.sin(now*2.5),176);break;
    case 'stone':case 'bell':case 'record':
      halo(ctx,x,y-28,100,q.done?'#f6ce7742':'#5edeff5d');
      depthArt(ctx,art,{stone:4,bell:3,record:11}[kind],x,y,kind==='record'?89:114);break;
    case 'witness':depthArt(ctx,art,[10,9,6,8,11][q.town-1],x,y,111);break;
  }
}
function roomChart(canvas,g,large){
  const ctx=canvas.getContext('2d'),f=g.f,b=f.bounds;
  ctx.save();ctx.fillStyle='#071416';ctx.fillRect(0,0,canvas.width,canvas.height);
  ctx.scale(canvas.width/b.w,canvas.height/b.h);ctx.translate(-b.x,-b.y);
  ctx.fillStyle='#8d7858';
  for(const t of f.tiles)ctx.fillRect(t.x,t.y,t.w,t.h);
  const n=(f.kind==='house'?10:25)*(large?1:1.52);
  if(g.route.length)pen(ctx,[g.p,...g.route],'#fff1ae',n*.42);
  for(const a of g.points){
    const color=a.done?'#86b593':a.kind==='guardian'?'#fc6143':a.kind==='stone'?'#58dbea':'#ffdfa0';
    patch(ctx,a.x,a.y,n*1.22,n*1.22,'#101a1e');patch(ctx,a.x,a.y,n,n,color);
  }
  patch(ctx,g.p.x,g.p.y,n*1.38,n*1.38,'#071b21');patch(ctx,g.p.x,g.p.y,n,n,'#91ffce');
  ctx.restore();
}
// The room anchor is part of the campaign log. Moving within it only updates the checkpoint.
let arrivingByGate=-1;
function useRoom(g,state,back=null,restore=false){
  const inside=state.inside;
  g.f=inside?makeInterior(g.index,inside,state.depths?.solved):g.world;
  const home=g.world.towns[state.line.town-1];
  const entry=inside?g.f.spawn:back??{x:home.x,y:home.y+54};
  if(!restore||!passable(g.f,g.p.x,g.p.y)){
    const safe=passable(g.f,entry.x,entry.y)?entry:{x:home.x,y:home.y+54};
    g.p.x=safe.x;g.p.y=safe.y;
  }
  g.p.walking=false;g.near=null;g.place='';g.dirty=true;
  if(g.ready)g.roomFloor=inside?interiorGround(g.f,g.art):null;
}
function guardianPortrait(){
  return sprite('guardians',region%4,Math.floor(region/4),'guardian',[4,2],1);
}
const roomLabel=()=>s.inside?.kind==='house'?tag(l.town)+' · '+city(l.town):chambers[w.id].place;
const clueLabel=i=>tr('Clue')+' '+rank(i+1);
const bequestLabel=o=>tr(o?'Night lights':'Grove');
function worldMarkers(g){
  return fieldLandmarks(g.f,s.depths?.option).map(a=>({...a,
    caption:({door:tr('Enter')+' · '+tag(a.town),portal:tr('World gate'),vault:chambers[w.id].place,legacy:bequestLabel(s.depths?.option)})[a.kind],
    done:a.kind==='vault'?!!s.depths?.cleared:a.kind==='door'&&s.witnesses?.includes(a.town)}));
}
function interiorMarkers(g){
  const d=s.depths??{},t=chambers[w.id],npc=w.house.npcs[l.town-1];
  return g.f.sites.map(a=>{
    const done=({witness:s.witnesses?.includes(a.town),stone:d.clues?.includes(a.slot),bell:d.solved,guardian:!!d.cleared})[a.kind];
    const caption=({exit:tr('Exit'),shop:npc.name,witness:tr('Host’s table'),bell:tr('Bell'),
      record:tr('Old account'),stone:clueLabel(a.slot),guardian:d.cleared?tr('Family bequest'):t.boss})[a.kind];
    return {...a,done,caption};
  });
}
function nextRoomPoint(g){
  if(g.f.kind==='house')return g.points.find(p=>p.kind==='witness'&&!p.done)??g.points.find(p=>p.kind==='shop');
  return g.points.find(p=>p.kind==='stone'&&!p.done)??g.points.find(p=>p.kind==='bell'&&!p.done)??
    g.points.find(p=>p.kind==='guardian'&&s.depths?.option==null)??g.points.find(p=>p.kind==='exit');
}
function walkButton(a,cls=''){
  return btn((a.done?'✓ ':'')+esc(a.caption),{type:'toSite',kind:a.kind,town:a.town,slot:a.slot},cls);
}
function civicReward(t,count=1){
  return '+'+(t===4?count*4:count)+' '+[tr('Travel ration'),'◇',tr('Vigour potion'),'◉',tr('Memory ink')][t-1];
}
function wrappedGifts(owner,label){
  const packages=Object.keys(s.parcels??{}).filter(k=>s.parcels[k]===owner);
  return packages.length?K(tr(label))+join(packages,n=>P(city(Number(n))+' · '+civicReward(Number(n),2))):'';
}
function civicPanel(){
  const npc=w.house.npcs[l.town-1],done=s.witnesses?.includes(l.town);
  const wrapped=s.parcels?.[l.town],waiting=wrapped===hero.id;
  return K(tag(l.town)+' · '+city(l.town))+row(host(l.town-1),H(npc.name))+P(npc.line)+
    (done?P(wrapped?(tr(waiting?'Waiting for the next heir':'Received by the next heir')+' · '+civicReward(l.town,2)):'✓ '+civicReward(l.town))+
      P(waiting?npc.meeting:chambers[w.id].returns[l.town-1]):
    P(npc.meeting)+btn(textOf('Accept the gift')+' · '+esc(civicReward(l.town)),{type:'witness'},'accent')+
      btn(textOf('Leave twice as much for the next heir')+' · '+esc(civicReward(l.town,2)),{type:'witness',defer:true}))+
    P(w.landmarks[l.town-1])+actBtn('Visit the counter','toSite',{kind:'shop',town:l.town});
}
function vaultBrief(){
  const t=chambers[w.id];
  return K(city(1)+' · '+tr('Hidden chamber'))+H(t.place)+P(t.casefile)+
    P(tr('Find two clues. Answer the bell to open the north passage.'))+
    P(tr('Clues')+' · '+(s.depths?.clues.length??0)+'/2')+
    actBtn('Descend','goInside',{kind:'vault'},'warm');
}
function cluePanel(){
  const i=fieldTarget.slot,t=chambers[w.id],d=s.depths;
  return K(t.place)+H(clueLabel(i))+P(t.clues[i])+
    (d?.clues.includes(i)?P('✓ '+tr('Entered in the journal')):actBtn('Keep this clue','inscription',{slot:i},'accent'))+
    (d?.clues.length===2?actBtn('Walk to the bell','toSite',{kind:'bell',town:1}):'');
}
function evidence(){
  return join(s.depths?.clues??[],i=>K(clueLabel(i))+P(chambers[w.id].clues[i]));
}
function bellPanel(){
  const t=chambers[w.id],d=s.depths;
  return K(t.place)+H(tr('Bell'))+evidence()+
    (d?.solved?P(tr('The northern hall is open.'))+actBtn('North hall','toSite',{kind:'guardian',town:1},'warm'):
    d?.clues.length===2?H(t.ask)+(d.wrong?P(tr('A dull sound. Read both clues and try again.')):'')+
      join(t.options,(choice,option)=>btn(esc(choice),{type:'ringBell',option},'accent')):
    P(tr('Find two clues. Answer the bell to open the north passage.'))+actBtn('Map','fieldPanel',{panel:'atlas'}));
}
function legacyText(){
  const d=s.depths;
  if(d?.option==null)return '';
  const founder=s.history.find(a=>a.id===d.founder)??hero;
  return K(tr('Family bequest')+' · '+bequestLabel(d.option))+row(head(founder),H(founder.name)+P(tr('Generation')+' '+d.founder))+
    P(chambers[w.id].legacy[d.option])+P(tr('At each succession')+' · +1 '+tr(d.option?'Binding ward':'Travel ration'))+
    (founder.id!==hero.id?P(tr('The name on the plaque is familiar. Your own is still missing.')):'');
}
function guardianPanel(){
  const t=chambers[w.id],d=s.depths;
  const choice=d.option!=null?legacyText():P(tr('Choose a permanent gift for the town. Each new heir will receive one provision.'))+
    join(t.legacy,(line,option)=>'<div class="inset">'+P(line)+btn(esc(bequestLabel(option))+' · +1 '+textOf(option?'Binding ward':'Travel ration'),{type:'bequest',option},'accent')+'</div>');
  return K(t.place)+row(guardianPortrait(),H(t.boss))+
    (d.cleared?(s.result?.type==='vault'?'':P(t.release))+choice+actBtn('Return outside','outside'):
    P(t.casefile)+P(tr('This duel spares the current keeper. Only victory spends supplies.'))+P('+12 ◉ · +1 ◇')+
    actBtn('Fight','challenge',{},'warm'));
}
function gatePanel(){
  return K(w.area)+H(tr('World gate'))+P(tr('The local heir takes over at the next gate. Each family keeps its own pack and quest record.'))+
    join([(region+7)%8,(region+1)%8],i=>{
      const a=runs[i].state,t=stories[i],busy=a.inside||a.fight||a.pending||a.road;
      return btn(esc(t.area)+' · '+esc(living(a,t).name)+'<small>'+textOf(busy?'Continue saved scene':'Arrive at the gate')+'</small>',{type:'crossGate',i},'accent');
    });
}
function depthJournal(){
  const t=chambers[w.id],d=s.depths;
  return block(t.place+' · '+(d?.cleared?'✓':(d?.clues.length??0)+'/2'),P(t.casefile)+evidence()+
    (d?.cleared?P(t.release)+legacyText():P(tr('Find two clues. Answer the bell to open the north passage.')))+
    (!s.inside?actBtn('Hidden chamber','toSite',{kind:'vault',town:1}):actBtn('Map','fieldPanel',{panel:'atlas'})))+
    P(tr('Host gifts')+' · '+(s.witnesses?.length??0)+'/5')+wrappedGifts(hero.id,'Left for the next generation');
}
function interiorMap(){
  const target=nextRoomPoint(trek);
  return K(w.area)+H(roomLabel())+'<canvas id="land-chart" width="840" height="630"></canvas>'+
    (s.inside.kind==='vault'?P(tr('Clues')+' · '+(s.depths?.clues.length??0)+'/2'):'')+
    join(trek.points.filter(a=>a.kind!=='exit'),a=>walkButton(a,a.id===target?.id?'accent':''))+
    walkButton(trek.points.find(a=>a.kind==='exit'))+actBtn('Return outside','outside',{},'warm')+actBtn('Worlds','world',{i:-1});
}
const roomPanes={vault:vaultBrief,portal:gatePanel,stone:cluePanel,witness:civicPanel,bell:bellPanel,
  guardian:guardianPanel,record:()=>H(chambers[w.id].place)+P(chambers[w.id].casefile)+evidence(),legacy:legacyText};
function roomInteraction(g,a){
  if(a.kind==='exit'){execute({type:'outside'});return true;}
  if(a.kind==='door'){
    arriveTown(g,a.town);execute({type:'goInside',kind:'house'});return true;
  }
  if(!roomPanes[a.kind])return false;
  if(!s.inside)arriveTown(g,a.town);
  fieldPane=a.kind;showFieldPane();return true;
}
function roomDispatch(g,c){
  const adjacent=(kind,slot)=>g.points.some(p=>p.kind===kind&&(slot==null||slot===p.slot)&&rangeTo(p,g.p)<=84);
  if(c.type==='crossGate'){
    if(adjacent('portal')&&[(region+7)%8,(region+1)%8].includes(c.i)){
      arrivingByGate=c.i;execute({type:'world',i:c.i});arrivingByGate=-1;
    }
    return true;
  }
  if(c.type==='goInside'){
    if(adjacent(c.kind==='house'?'door':'vault'))
      execute({type:'enter',kind:c.kind,town:l.town,x:g.p.x,y:g.p.y});
    return true;
  }
  if(c.type==='toSite'){approach(c.kind,c.town,c.slot);return true;}
  const required={enter:c.kind==='house'?'door':'vault',challenge:'guardian',bequest:'guardian',
    ringBell:'bell',inscription:'stone',witness:'witness'}[c.type];
  if(required&&!adjacent(required,c.slot)){statusLine(tr('Move closer'));return true;}
  if(!s.inside)return false;
  if(c.type==='goal'){
    const q=nextRoomPoint(g);approach(q.kind,q.town,q.slot);return true;
  }
  if(['walk','trackGate','trackFoe','epoch','seek','contract','invest','resolve','trail','dedicate','scout'].includes(c.type)||
      c.type==='panel'&&['act','town'].includes(c.panel)){
    fieldPane='outside';showFieldPane();return true;
  }
  return false;
}
