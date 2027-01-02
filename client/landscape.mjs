// Art is in world units until the camera is applied. Paint the terrain once per region.
import {sequence,riverAt,LAND_W,LAND_H,within,rangeTo} from '../game/overland.mjs';
import {paintLayers} from './rig.mjs';

const landColors=[
  ['#314740','#52634c','#222f30','#82654d','#bb966a','#a8a568'],
  ['#697d87','#b3c6c7','#233b4b','#735e52','#aca798','#d5edee'],
  ['#4d5542','#928157','#303f3e','#937952','#d2b474','#b4a378'],
  ['#806142','#c48c4b','#4c4234','#8c6240','#d9a76a','#dfb372'],
  ['#243e40','#446256','#142e35','#645247','#b28565','#e89294'],
  ['#2d4239','#50694b','#182e32','#67523f','#ae8860','#abc779'],
  ['#1b4441','#466456','#102d34','#725343','#c38651','#eb8d54'],
  ['#273d41','#4a6254','#142732','#58483b','#b49464','#e38e67']
];
function patch(g,x,y,rx,ry,c){
  g.fillStyle=c;g.beginPath();g.ellipse(x,y,rx,ry,0,0,Math.PI*2);g.fill();
}
function halo(g,x,y,r,color){
  const fade=g.createRadialGradient(x,y,0,x,y,r);
  fade.addColorStop(0,color);fade.addColorStop(1,color.slice(0,7)+'00');
  g.fillStyle=fade;g.fillRect(x-r,y-r,r*2,r*2);
}
function pen(g,points,c,width,close=false){
  g.strokeStyle=c;g.lineWidth=width;g.beginPath();g.moveTo(points[0].x,points[0].y);
  for(let i=1;i<points.length;i++)g.lineTo(points[i].x,points[i].y);
  if(close)g.closePath();g.stroke();
}
function timber(g,b){
  const {x,y}=b;
  g.fillStyle='#06161ed9';g.fillRect(x-156,y-49,312,111);
  for(let j=-155;j<155;j+=10){
    const v=Math.sin(j*37)*1.4;
    g.fillStyle=v>0?'#6d503f':'#815e42';g.fillRect(x+j,y-42+v,9,86);
    g.fillStyle='#d8ac737a';g.fillRect(x+j,y-42+v,1,86);
    g.fillStyle='#362722';g.fillRect(x+j+4,y-34,2,2);g.fillRect(x+j+4,y+34,2,2);
  }
  for(const sign of [-1,1]){
    const h=y+43*sign;
    g.fillStyle='#281c19';g.fillRect(x-154,h-20,308,8);
    g.fillStyle='#916440';g.fillRect(x-154,h-20,308,2);
    for(let k=-150;k<=151;k+=50){
      g.fillStyle='#1d1616';g.fillRect(x+k-5,h-26,10,31);
      g.fillStyle='#bd8d52';g.fillRect(x+k-4,h-26,8,4);
    }
  }
}
export function makeTerrain(f,canvas){
  const rand=sequence(2179+112*f.index),c=landColors[f.index],g=canvas.getContext('2d');
  canvas.width=LAND_W*2/3;canvas.height=LAND_H*2/3;g.scale(2/3,2/3);
  g.lineJoin='round';g.lineCap='round';g.fillStyle=c[0];g.fillRect(0,0,LAND_W,LAND_H);
  for(let i=0;i<920;i++)halo(g,rand()*LAND_W,rand()*LAND_H,75+rand()*324,(rand()<.52?c[1]:c[2])+'9b');
  for(let i=0;i<17400;i++){
    const x=rand()*LAND_W,y=rand()*LAND_H;
    patch(g,x,y,5+rand()*35,3+rand()*13,rand()>.5?c[2]+'31':c[1]+'33');
    if(i%3!==0){
      const color=rand()<.12?c[5]+'a9':rand()<.56?c[1]+'cf':'#132328ae';
      g.fillStyle=color;g.beginPath();
      for(let j=0;j<7;j++){
        const a=x+rand()*22,h=y+rand()*9;
        g.moveTo(a-1,h);g.lineTo(a+rand()*11-5,h-4-rand()*8);g.lineTo(a+2,h);
      }
      g.fill();
    }
  }
  for(const line of f.routes){
    for(const [col,width] of [[c[2]+'7f',88],[c[3]+'b0',75],[c[3],60],[c[4]+'35',52]])pen(g,line,col,width);
    for(let j=1;j<line.length;j++){
      const a=line[j-1],b=line[j],d=rangeTo(a,b);
      for(let i=0;i<d;i+=2.1){
        const q=i/d,x=a.x+(b.x-a.x)*q,y=a.y+(b.y-a.y)*q;
        const o=(rand()-.5)*70,X=x-o*(b.y-a.y)/d,Y=y+o*(b.x-a.x)/d;
        patch(g,X,Y,2+rand()*6,1+rand()*2,rand()>.54?c[4]+'50':c[2]+'55');
        if(i%5<1.5){
          const sign=rand()>.5?1:-1;
          patch(g,x-39*sign*(b.y-a.y)/d,y+39*sign*(b.x-a.x)/d,rand()*8+2,rand()*6+2,c[0]+'95');
        }
      }
    }
  }
  for(const {x,y} of f.towns){
    g.save();g.translate(x,y);g.scale(1,.63);halo(g,0,0,376,c[3]+'ef');g.restore();
    for(let i=0;i<670;i++){
      const a=rand()*Math.PI*2,r=rand()*154+156;
      patch(g,x+Math.cos(a)*r,y+Math.sin(a)*r*.6,2+rand()*8,1+rand()*4,rand()>.5?c[3]+'80':c[2]+'57');
    }
    for(let j=-10;j<=10;j++)for(let i=-14;i<=14;i++){
      if((i/14)**2+(j/10)**2>.85+rand()*.21)continue;
      const xx=x+i*20+(j%2)*10,yy=y+j*14+rand()*1.3;
      const w=18+rand()*2,h=12+rand();
      g.fillStyle='#121d20dc';g.beginPath();g.roundRect(xx,yy+1,w,h,3);g.fill();
      g.fillStyle=[c[3],c[1],c[4]][rand()<.7?0:rand()>.55?1:2]+'92';
      g.beginPath();g.roundRect(xx,yy,w,h-1,2.8);g.fill();
      g.fillStyle='#ffe4ae73';g.fillRect(xx+2,yy,rand()*(w-5),1.3);
      g.fillStyle='#111b1c76';g.fillRect(xx+4,yy+rand()*7+4,rand()*9,1.1);
    }
    halo(g,x,y,303,'#ffbb602a');
  }
  const river=[];
  for(let y=-80;y<=LAND_H+80;y+=8)river.push({x:riverAt(f,y),y});
  for(const [col,width] of [['#1a2e2c',214],['#887754',199],['#182b2d',187],['#4d8c89',176],['#174753',161],['#0d3444',140],['#112d40',89]])pen(g,river,col,width);
  for(let i=0;i<4300;i++){
    const y=rand()*LAND_H,q=(rand()*2-1)*108,x=riverAt(f,y)+q;
    if(Math.abs(q)>85)patch(g,x,y,2+rand()*7,1+rand()*4,rand()>.57?'#354a40':'#1f3131');
    else{
      g.fillStyle=rand()<.5?'#84bdb849':'#0c262c99';
      g.fillRect(x,y,rand()*14+2,1.4);
    }
  }
  for(const b of f.bridges)timber(g,b);
  const pixels=g.getImageData(0,0,canvas.width,canvas.height);
  for(let i=0;i<pixels.data.length;i+=4){
    const n=rand()*36-18;
    for(let k=0;k<3;k++)pixels.data[i+k]+=n;
  }
  g.resetTransform();g.putImageData(pixels,0,0);
  return canvas;
}
function scenery(g,art,kind,slot,x,y,w,opacity=1,mirror=false){
  const ref=fieldFrames[kind][slot],[left,top,width,height]=ref,h=w*height/width;
  g.save();g.globalAlpha*=opacity;g.translate(x,y);if(mirror)g.scale(-1,1);
  g.drawImage(art[kind],left,top,width,height,-w/2,-h,w,h);
  g.restore();return h;
}
function drawCreature(g,art,index,slot,x,y,n){
  const col=index%4*3+slot%3,row=Math.floor(index/4)*3+Math.floor(slot/3);
  g.drawImage(art.creatures,176*col,176*row,176,176,x-n/2,y-n,n,n);
}
function lifeFigure(g,a,player,feet,slot,t){
  const run=player.walking,beat=run?Math.sin(player.stride):0;
  const angles={coat:beat*1.3,legL:beat*8,legR:-beat*8,armL:-beat*6,armR:beat*6,chest:Math.sin(t*2)*.55,head:-beat*1.3};
  paintLayers(a.pose.getContext('2d'),a.parts,a.rig,slot,{angles});
  const x=feet.x,y=feet.y;
  const jump=run?Math.abs(beat)*3:Math.sin(t*2)*.6;
  patch(g,x,y+1,23,7,'#050f16bf');
  g.strokeStyle='#ffce80';g.lineWidth=1.4;g.beginPath();g.ellipse(x,y,23,7,0,0,Math.PI*2);g.stroke();
  g.save();g.translate(x,y);if(player.facing<0)g.scale(-1,1);
  g.drawImage(a.pose,-27,-78-jump,54,81);g.restore();
}
export function worldCamera(f,hero,width,height,zoom){
  if(f.kind)return roomCamera(f,hero,width,height,zoom);
  const scale=within(Math.min(width/470,height/515),.63,1.4)*zoom;
  const w=width/scale,h=height/scale;
  return {left:within(hero.x-w/2,0,Math.max(0,LAND_W-w)),top:within(hero.y-h*.52,0,Math.max(0,LAND_H-h)),scale,w,h};
}
export function drawLand(ctx,game,now){
  const {f,p,art,terrain,view:v,slot,points,route}=game;
  const {left,top,w,h}=v;
  ctx.save();ctx.scale(v.scale,v.scale);ctx.translate(-left,-top);
  ctx.fillStyle='#0d2023';ctx.fillRect(left,top,w,h);
  ctx.imageSmoothingQuality='medium';
  if(f.kind)paintRoom(ctx,game,now);
  else ctx.drawImage(terrain,0,0,LAND_W,LAND_H);
  const frame=(a,margin=195)=>a.x>=left-margin&&a.x<=left+w+margin&&a.y>=top-28&&a.y<=top+h+margin;
  if(!f.kind&&left<f.bank+280&&left+w>f.bank-280){
    for(let j=0;j<70;j++){
      const y=top+(j*83+now*17)%h;
      if(f.bridges.some(b=>Math.abs(b.y-y)<55))continue;
      const x=riverAt(f,y)+Math.sin(j*3.71)*78;
      ctx.fillStyle='#a6d9d94a';ctx.fillRect(x,y,5+Math.sin(j+now)*4,1.3);
    }
  }
  if(route.length){
    ctx.save();ctx.setLineDash([3,9]);ctx.lineCap='round';ctx.lineDashOffset=-now*28;
    pen(ctx,[p,...route],'#fff0adce',2.8);
    ctx.setLineDash([]);const last=route.at(-1);
    ctx.beginPath();ctx.ellipse(last.x,last.y,15+Math.sin(now*5)*2,7,0,0,Math.PI*2);
    ctx.strokeStyle='#f5ce86';ctx.stroke();ctx.restore();
  }
  const list=f.objects.filter(q=>frame(q)),visible=points.filter(q=>frame(q));
  for(const q of list){
    const house=q.kind==='house',tree=q.kind==='tree';
    patch(ctx,q.x+q.width*.07,q.y-4,q.width*.54,house?24:tree?18:q.width*.15,'#02131674');
    if(house||q.kind==='prop'&&[7,11].includes(q.slot))halo(ctx,q.x,q.y,house?114:69,'#e993365b');
  }
  for(const q of visible)if(q.kind!=='board')list.push(q);
  list.push({kind:'player',x:p.x,y:p.y});
  // Interactable art can be wider than the approach radius. Keep the player visible near it.
  const layer=a=>depthOffsets[a.kind]&&rangeTo(a,p)<89?Math.min(a.y,p.y-1):a.y;
  list.sort((a,b)=>layer(a)-layer(b));
  for(const q of list){
    const {x,y,kind,slot:n,width}=q;
    const fade=y>p.y&&y-p.y<218&&Math.abs(x-p.x)<width*.46;
    if(depthOffsets[kind])paintLandmark(ctx,game,q,now);
    if(kind==='player')lifeFigure(ctx,art,p,p,slot,now);
    if(kind==='house')scenery(ctx,art,'village',f.index*4+n,x,y,width,fade?.42:1);
    if(kind==='tree'||kind==='prop'){
      const id=kind==='tree'?8+n:n;
      scenery(ctx,art,'wild',id,x,y,width,fade&&kind==='tree'?.31:1,kind==='tree'&&Math.sin(x*10)>0);
      if(id===7||id===11)halo(ctx,x-(id===7?8:0),y-(id===7?34:24),49+2*Math.sin(now*6+x),'#ff9b3763');
    }
    if(kind==='shop'){
      if(f.kind)depthArt(ctx,art,8,x,y+34,117);
      patch(ctx,x,y+1,16,6,'#050d18b8');
      const i=f.index%4,k=q.town-1;
      ctx.save();ctx.beginPath();ctx.arc(x,y-24,22,0,2*Math.PI);ctx.clip();
      const a=art.hosts;ctx.drawImage(a,a.width*k/5,a.height*i/4,a.width/5,a.height/4,x-22,y-46,44,44);ctx.restore();
      ctx.lineWidth=2;ctx.strokeStyle='#e8bd77';ctx.beginPath();ctx.arc(x,y-24,22,0,Math.PI*2);ctx.stroke();
    }
    if(kind==='foe'||kind==='gate'){
      const size=kind==='gate'?115:82;
      halo(ctx,x,y-29,size*.7,q.done?'#60c2b434':'#e461415c');
      patch(ctx,x,y,32,9,'#03111ba6');
      drawCreature(ctx,art,f.index,q.enemy,x,y+Math.sin(now*2+x)*1.5,size);
    }
    if(kind==='cache'){
      halo(ctx,x,y-10,48,'#f3a94255');scenery(ctx,art,'wild',8,x,y,44);
      for(let j=0;j<5;j++)patch(ctx,x+Math.sin(j*7)*25,y-8-((now*16+j*13)%50),1.4,1.4,'#ffd98b');
    }
    if(kind==='echo'){
      halo(ctx,x,y-22,68,'#92e0ff71');scenery(ctx,art,'wild',5,x,y,72,.86);
    }
  }
  for(const a of visible){
    const distance=rangeTo(a,p);
    if(a.kind==='cache'&&distance>220)continue;
    const label=a.caption,y=a.y-({foe:93,gate:140,shop:62,cache:56,board:86,echo:82}[a.kind]??depthOffsets[a.kind]);
    const color=a.done?'#9ddac6':a.kind==='foe'||a.kind==='gate'?'#ffb698':'#ffdaa2';
    ctx.font='600 15px Arial,sans-serif';
    const r=Math.min(f.kind==='house'?w*.37:232,ctx.measureText(label).width+22,232);
    ctx.fillStyle='#08171ce8';ctx.strokeStyle=color;ctx.lineWidth=1;
    ctx.beginPath();ctx.roundRect(a.x-r/2,y-17,r,25,5);ctx.fill();ctx.stroke();
    ctx.textAlign='center';ctx.fillStyle=color;ctx.fillText(label,a.x,y+1,r-15);
  }
  ctx.restore();
  const W=w*v.scale,H=h*v.scale;
  const vgn=ctx.createRadialGradient(W/2,H/2,0,W/2,H/2,Math.hypot(W,H)*.56);
  vgn.addColorStop(0,'#04151e00');vgn.addColorStop(.55,'#02172913');vgn.addColorStop(1,'#031021b8');
  ctx.fillStyle=vgn;ctx.fillRect(0,0,W,H);
  if(game.weather&&!f.kind){
    const snow=f.index===1,leaf=f.index===4||f.index===3||f.index===2;
    ctx.fillStyle=snow?'#ecf4ffb9':f.index===4?'#ffb5b4b0':'#ffd38881';
    ctx.strokeStyle='#b6d7e846';ctx.beginPath();
    for(let j=0;j<Math.min(200,W*H/3750);j++){
      const speed=(snow||leaf?27:370)+j%17;
      const y=(j*717.47+now*speed)%(H+34)-16,x=((j*247.27+2*W-now*speed*.15+Math.sin(now+j)*4)%(W+22)+W+22)%(W+22)-11;
      if(snow||leaf)patch(ctx,x,y,snow?1.4:2.6,1.2,ctx.fillStyle);
      else{ctx.moveTo(x,y);ctx.lineTo(x-2,y+12);}
    }
    ctx.stroke();
  }
}
