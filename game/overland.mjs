// Distances are world pixels at the middle zoom level. A town label marks its square.
import {roads} from '../reader/route.mjs';

export const LAND_W=4224,LAND_H=3168,CELL=16;
const NX=LAND_W/CELL,NY=LAND_H/CELL;
export const rangeTo=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
export const within=(n,lo,hi)=>Math.max(lo,Math.min(hi,n));
export function sequence(seed){
  let x=seed;
  return ()=>{x=(Math.imul(1664525,x)+1013904223)>>>0;return x/4294967296;};
}
export function riverAt(field,y){
  const phase=field.index*1.71;
  const amplitude=[1,.29,1,1,1,.68,1,.45][field.index];
  return field.bank+amplitude*(Math.sin(y/298+phase)*108+Math.sin(y/120-phase)*32);
}
export function wet(field,x,y){
  return Math.abs(x-riverAt(field,y))<88 &&
    !field.bridges.some(b=>Math.abs(b.y-y)<35&&Math.abs(x-b.x)<154);
}
function distEdge(p,a,b){
  const x=b.x-a.x,y=b.y-a.y;
  const t=within(((p.x-a.x)*x+(p.y-a.y)*y)/(x*x+y*y||1),0,1);
  return Math.hypot(p.x-a.x-t*x,p.y-a.y-t*y);
}
function makeRoad(a,b,rand){
  const vx=b.x-a.x,vy=b.y-a.y,d=Math.hypot(vx,vy)||1;
  const bend=(rand()-.5)*Math.min(d*.4,340),turn=(rand()-.5)*88;
  const path=[a];
  for(let i=1;i<12;i++){
    const t=i/12,off=Math.sin(t*Math.PI)*bend+Math.sin(2*Math.PI*t)*turn;
    path.push({x:a.x+t*vx-vy/d*off,y:a.y+t*vy+vx/d*off});
  }
  return [...path,b];
}
export function makeLand(index,pins){
  const rand=sequence(6001+index*1297),towns=pins.map(([u,v],i)=>({
    x:Math.round(u*LAND_W/100),y:Math.round(v*LAND_H/100),town:i+1
  }));
  const f={index,towns,bank:[1440,2715,1490,2702,1470,2770,1430,2700][index],
    bridges:[],routes:[],objects:[],sites:[],solid:new Uint8Array(NX*NY)};
  for(const y of [820+index*21,1610+90*Math.sin(2*index),2450-index*14])
    f.bridges.push({x:riverAt(f,y),y});
  for(const [p,q] of roads){
    let a=towns[p-1],b=towns[q-1];
    if((a.x-f.bank)*(b.x-f.bank)<0){
      if(a.x>b.x)[a,b]=[b,a];
      const y=a.y+(b.y-a.y)*(f.bank-a.x)/(b.x-a.x);
      const c=f.bridges.reduce((l,r)=>Math.abs(l.y-y)<Math.abs(r.y-y)?l:r);
      f.routes.push([...makeRoad(a,{x:c.x-160,y:c.y},rand),...makeRoad({x:c.x+160,y:c.y},b,rand)]);
    }else f.routes.push(makeRoad(a,b,rand));
  }
  const lines=f.routes.flatMap(path=>path.slice(1).map((b,i)=>[path[i],b]));
  const byRoad=p=>lines.some(([a,b])=>distEdge(p,a,b)<57);
  function place(kind,slot,x,y,width,rx=0,ry=0){
    f.objects.push({kind,slot,x,y,width,rx,ry});
  }
  function site(kind,town,x,y,slot=town-1){
    f.sites.push({kind,town,x,y,slot,id:kind+'-'+slot});
  }
  const trees=[[4,4,11,5],[6,6,5],[8,8,4],[9,9,9,8],[5,7,7,5],[4,4,11],[10,10,9],[5,11,7]][index];
  const rock=[0,1,3,2,0,0,3,3][index];
  for(const {x,y,town:t} of towns){
    // Leave the square and both through lanes open even after adding houses.
    place('house',[0,1,2,3,2][t-1],x-50,y-62,202,86,46);
    place('house',t%2?1:0,x+201,y-82,176,73,42);
    place('house',t%2?0:3,x-287,y-96,173,72,40);
    place('house',t===3?3:0,x+313,y+144,154,66,38);
    place('prop',10,x-141,y-41,55,25,16);
    place('prop',7,x+42,y-40,36,9,10);
    place('prop',7,x-195,y+41,31,8,8);
    place('prop',6,x+123,y+45,49,14,10);
    place('prop',9,x-254,y+122,69,29,16);
    for(const [dx,dy] of [[-186,-90],[76,-156],[282,-60],[-273,63],[360,50],[-355,145]])place('tree',trees[Math.floor(rand()*trees.length)],x+dx,y+dy,113+rand()*50,15,10);
    site('shop',t,x-49,y-19);
    site('board',t,x+114,y+66);
    site('foe',t,x-340,y+(t===1?-296:t%2?279:-269));
    if(t===3)site('foe',t,x+376,y-250,5);
    site('gate',t,x+315,y+326);
    const dx=t===1?-127:t%2?140:-140,dy=t===1?134:-350;
    site('cache',t,x+dx,y+dy);
    place('prop',4,x+315,y+317,124,0,0);
  }
  // Every crossing has a small refuge and a path to an unmarked cache.
  for(const [i,b] of f.bridges.entries()){
    const dir=i===1?1:-1;
    place('prop',11,b.x+dir*217,b.y-107,60,18,9);
    place('prop',5,b.x+dir*248,b.y-160,95,23,10);
    site('cache',i+1,b.x+dir*211,b.y-91,5+i);
  }
  const noTree=p=>f.towns.some(q=>rangeTo(p,q)<366)||
    f.sites.some(q=>rangeTo(q,p)<105)||Math.abs(p.x-riverAt(f,p.y))<128||
    f.bridges.some(q=>rangeTo(p,q)<290)||byRoad(p);
  const visited=new Set();
  for(let i=0;i<490;i++){
    const cx=rand()*LAND_W,cy=rand()*LAND_H;
    for(let j=0;j<9;j++){
      const p={x:cx+(rand()-.5)*420,y:cy+(rand()-.5)*305};
      const k=Math.round(p.x/83)+':'+Math.round(p.y/66);
      if(visited.has(k)||noTree(p))continue;
      visited.add(k);
      if(rand()<([3,2].includes(index)?.52:.19))
        place('prop',rock,p.x,p.y,52+rand()*82,28,15);
      else place('tree',trees[Math.floor(rand()*trees.length)],p.x,p.y,
        (index===3?92:114)+rand()*74,13,10);
    }
  }
  for(let row=0;row<NY;row++)for(let col=0;col<NX;col++){
    const x=(col+.5)*CELL,y=(row+.5)*CELL;
    if(x<36||y<36||x>LAND_W-36||y>LAND_H-36||wet(f,x,y))f.solid[row*NX+col]=1;
  }
  for(const ob of f.objects){
    if(!ob.rx)continue;
    const x=ob.x,y=ob.y-ob.ry*.73,rx=ob.rx+9,ry=ob.ry+7;
    for(let i=Math.max(0,Math.floor((x-rx)/CELL));i<=Math.min(NX-1,(x+rx)/CELL);i++)
      for(let j=Math.max(0,Math.floor((y-ry)/CELL));j<=Math.min(NY-1,(y+ry)/CELL);j++){
        const a=((i+.5)*CELL-x)/rx,b=((j+.5)*CELL-y)/ry;
        if(ob.kind==='house'||a*a+b*b<=1)f.solid[j*NX+i]=1;
      }
  }
  for(const m of f.sites){
    if(passable(f,m.x,m.y))continue;
    // Settle a prop just outside the bank if the river shifted under its nominal anchor.
    let closest=null,d=Infinity;
    for(let dx=-8;dx<=8;dx++)for(let dy=-8;dy<=8;dy++){
      const pt=center(cellFor(m.x+dx*CELL,m.y+dy*CELL));
      if(rangeTo(m,pt)<d&&passable(f,pt.x,pt.y)){
        closest=pt;d=rangeTo(pt,m);
      }
    }
    if(!closest)throw Error('Unreachable site '+m.id);
    Object.assign(m,closest);
  }
  f.objects.sort((a,b)=>a.y-b.y);
  return f;
}
function cellFor(x,y){return Math.floor(y/CELL)*NX+Math.floor(x/CELL);}
function center(i){return {x:(i%NX+.5)*CELL,y:(Math.floor(i/NX)+.5)*CELL};}
export function passable(f,x,y){
  return Number.isFinite(x)&&Number.isFinite(y)&&x>=0&&y>=0&&x<LAND_W&&y<LAND_H&&!f.solid[cellFor(x,y)];
}
export function slide(f,p,dx,dy){
  const n=Math.ceil(Math.hypot(dx,dy)/5);
  for(let i=0;i<n;i++){
    if(passable(f,p.x+dx/n,p.y))p.x+=dx/n;
    if(passable(f,p.x,p.y+dy/n))p.y+=dy/n;
  }
}
function clearRun(f,a,b){
  const n=Math.ceil(rangeTo(a,b)/4);
  for(let k=1;k<=n;k++)if(!passable(f,a.x+(b.x-a.x)*k/n,a.y+(b.y-a.y)*k/n))return false;
  return true;
}
// One flood per new destination, never per frame. Slide gestures ignore this path.
export function findWalk(f,p,target){
  if(!passable(f,p.x,p.y)||!Number.isFinite(target?.x)||!Number.isFinite(target?.y))return [];
  if(clearRun(f,p,target))return [target];
  const start=cellFor(p.x,p.y),q=new Int32Array(NX*NY),prev=new Int32Array(q.length);
  q[0]=start;prev[start]=-1;
  let best=start,d=rangeTo(p,target);
  for(let head=0,tail=1;head<tail;head++){
    const a=q[head],pt=center(a),dist=rangeTo(pt,target);
    if(dist<d){d=dist;best=a;}
    if(dist<=11.32)break;
    for(const step of [-1,1,-NX,NX,-NX-1,-NX+1,NX-1,NX+1]){
      const i=a+step;
      if(prev[i]||f.solid[i])continue;
      if(Math.abs(step)>1&&Math.abs(step)!==NX){
        const v=Math.sign(step)*NX;
        if(f.solid[a+v]||f.solid[i-v])continue;
      }
      q[tail++]=i;prev[i]=a;
    }
  }
  const path=[];
  for(let i=best;i!==start;i=prev[i])path.push(center(i));
  const out=[];
  while(path.length){
    const a=out.at(-1)??p;
    let j=0;
    while(j<path.length-1&&!clearRun(f,a,path[j]))j++;
    out.push(path[j]);path.length=j;
  }
  if(rangeTo(out.at(-1)??p,target)<20&&passable(f,target.x,target.y)&&clearRun(f,out.at(-1)??p,target))out.push(target);
  return out;
}
