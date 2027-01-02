// A region has a full-size view for town I and its guardian, then four half-size town views.
export function battleCrop(town){
  if(!Number.isInteger(town)||town<1||town>5)throw Error('Unknown arena');
  if(town===1)return [0,0,1536,1024];
  const k=town-2;
  return [k%2*768,1024+Math.floor(k/2)*512,768,512];
}
export function battleSite(story,b){
  if(b.guardian)return 1;
  return b.act??story.house.enemies[b.slot].town;
}
export function battleFrame(width,height,site){
  const [u,v,w,h]=battleCrop(site);
  // Preserve the floor and use horizontal centre crops on narrow screens.
  const scale=Math.max(width/w,height/h),sw=width/scale,sh=height/scale;
  const ground=height*.927;
  const size=Math.min(height*.706,width*.494);
  return {crop:[u+(w-sw)*.5,v+h-sh,sw,sh],ground,heroX:width*.251,enemyX:width*.731,size};
}
function inkFigure(ctx,x,ground,height,ratio,paint){
  const width=height*ratio;
  ctx.save();ctx.translate(x,ground);
  const blur=ctx.createRadialGradient(0,0,0,0,0,width*.44);
  blur.addColorStop(0,'#01070ad9');blur.addColorStop(.65,'#02101778');blur.addColorStop(1,'#01050900');
  ctx.save();ctx.scale(1,.16);ctx.fillStyle=blur;ctx.fillRect(-width*.5,-width*.5,width,width);ctx.restore();
  ctx.shadowColor='#000d12cd';ctx.shadowBlur=height*.025;ctx.shadowOffsetY=height*.009;
  paint(width,height);
  ctx.restore();
}
function battlePlate(ctx,art,spec){
  const {width:W,height:H}=ctx.canvas;
  const {crop,ground,heroX,enemyX,size}=battleFrame(W,H,spec.site);
  const i=spec.index;
  ctx.save();
  ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';
  if(spec.mode==='cutout'){
    ctx.clearRect(0,0,W,H);
    const n=Math.min(W,H)*.995;
    guardianArt(ctx,art,i,W/2,(H+n)*.5,n);
    ctx.restore();return;
  }
  ctx.drawImage(art.scene,...crop,0,0,W,H);
  if(spec.mode==='land'){ctx.restore();return;}
  const shade=ctx.createLinearGradient(0,0,0,H);
  shade.addColorStop(0,'#05141c21');shade.addColorStop(.32,'#08131c03');
  shade.addColorStop(.72,'#03162160');shade.addColorStop(.88,'#05101125');shade.addColorStop(1,'#05101177');
  ctx.fillStyle=shade;ctx.fillRect(0,0,W,H);
  const rig=art.rig;
  paintLayers(art.pose.getContext('2d'),art.parts,rig,spec.hero,{angles:{armL:3,armR:-4}});
  inkFigure(ctx,heroX,ground,size*.82,rig.cell[0]/rig.cell[1],(width,height)=>{
    ctx.drawImage(art.pose,-width/2,-height*.974,width,height);
  });
  if(spec.guardian){
    inkFigure(ctx,enemyX,ground,size,1,(_,height)=>guardianArt(ctx,art,i,0,height*.051,height));
  }else{
    inkFigure(ctx,enemyX,ground,size*(spec.road?.81:1),1,(_,height)=>{
      drawCreature(ctx,art,spec.enemy,0,height*.036,height);
    });
  }
  ctx.restore();
}
let battleCache=null,battleMount=0;
function battleResources(i){
  const id=stories[i].id;
  if(battleCache?.id===id)return battleCache.loaded;
  const rig=fieldRigs[id],pose=fieldCanvas();
  [pose.width,pose.height]=rig.cell;
  const field=trek?.id===id&&trek.ready?trek.art:null;
  const loaded=Promise.all([fieldImage(battleArt[id]),field?.parts??fieldImage(fieldArt[id]),
    field?.creatures??fieldImage(battleFigures[id]),field?.guardians??fieldImage(sheets.guardians)])
    .then(([scene,parts,creatures,guardians])=>({rig,pose,scene,parts,creatures,guardians}));
  battleCache={id,loaded};return loaded;
}
function mountBattle(spec){
  const canvas=document.getElementById('battle-art'),ticket=++battleMount;
  if(!canvas||typeof canvas.getContext!=='function')return;
  return battleResources(spec.index).then(art=>{
    if(ticket!==battleMount||canvas!==document.getElementById('battle-art'))return;
    battlePlate(canvas.getContext('2d'),art,spec);
    canvas.classList.add('painted');
  }).catch(()=>{
    if(ticket!==battleMount)return;
    battleCache=null;
    statusLine(tr('Could not load the landscape. Open this file in a browser.'));
  });
}
function stageCanvas(label,cutout=false){
  return '<canvas class="battle-picture'+(cutout?' checker':'')+'" id="battle-art" width="1200" height="800" aria-label="'+esc(label)+'" role="img"></canvas>';
}
function duelStage(b,hero,foeName){
  const where=b.guardian?chambers[w.id].place:city(battleSite(w,b));
  return '<div class="duel-view">'+
    '<div class="duel-life"><div><strong>'+esc(hero.name)+'</strong>'+bar(b.hp,b.max)+
    '<small>♥ '+b.hp+' / '+b.max+'　◆ '+b.energy+'</small></div>'+
    '<div><strong>'+esc(foeName)+'</strong>'+bar(b.foe,b.total,'red')+
    '<small>♥ '+b.foe+' / '+b.total+'</small></div></div>'+
    stageCanvas(where+' · '+hero.name+' / '+foeName)+'<div class="duel-place">'+esc(w.area)+'　✦　'+esc(where)+'</div></div>';
}
function battleSpec(){
  const b=s.fight??s.road;
  return {site:battleSite(w,b),index:region,hero:hero.portrait??0,road:!!s.road,
    guardian:!!b.guardian,enemy:s.road?b.slot:w.roster.indexOf(b.boss)};
}
// The lightbox lives outside the session. No arena preview appends to a family's history.
let folio={index:0,site:1,mode:'fight'};
function gallery(c){
  if(Number.isInteger(c.index)&&stories[c.index])folio.index=c.index;
  if(c.site>=1&&c.site<=5)folio.site=c.site;
  if(['fight','cutout','land'].includes(c.mode))folio.mode=c.mode;
  const {index,site,mode}=folio,story=stories[index],tale=chambers[story.id];
  const title=mode==='cutout'?tale.boss:site===1?tale.place:story.cities[site-1];
  const jump=(name,data,active)=>btn(esc(name),{type:'gallery',...data},active?'selected':'');
  root.innerHTML='<header>'+brand()+'<div class="grow"></div>'+actBtn('Worlds','world',{i:-1},'quiet')+'</header>'+
    '<main class="artbook"><div class="artboard">'+stageCanvas(title,mode==='cutout')+'</div>'+
    '<section>'+K(tr('Battle gallery'))+'<h2>'+esc(title)+'</h2>'+
    '<div class="art-modes">'+join([['fight','Duel'],['land','Scenery'],['cutout','Guardian']],([key,text])=>jump(tr(text),{mode:key},mode===key))+'</div>'+
    '<div class="art-worlds">'+join(stories,(v,j)=>jump(v.area,{index:j},j===index))+'</div>'+
    (mode==='cutout'?P(tale.casefile):'<div class="art-places">'+join(story.cities,(name,j)=>jump(rank(j+1)+' · '+(j?name:tale.place),{site:j+1},site===j+1))+'</div>')+
    '</section></main>';
  return mountBattle({index,site,mode,guardian:true,hero:story.cast.findIndex(x=>x.name===story.acts[site-1].name)});
}
