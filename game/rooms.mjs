// Interior geometry uses the same routing grid as the open fields. Rectangles are cell aligned.
import {LAND_W,LAND_H,CELL,passable,rangeTo} from './overland.mjs';
export function fieldLandmarks(f,option){
  const first=f.towns[0];
  const landmarks=[];
  function mark(kind,t,dx,dy){
    const x=t.x+dx,y=t.y+dy,id=kind+'-'+t.town;
    for(let radius=0;radius<=144;radius+=CELL){
      for(let i=0;i<16;i++){
        const a=x+radius*Math.cos(i*Math.PI/8),b=y+radius*Math.sin(i*Math.PI/8);
        if(passable(f,a,b)){
          landmarks.push({kind,town:t.town,slot:t.town-1,x:a,y:b,id});return;
        }
      }
    }
    throw Error('Blocked entrance '+id);
  }
  for(const t of f.towns)mark('door',t,201,-43);
  mark('portal',first,32,260);
  mark('vault',first,58,-307);
  if(option!=null)mark('legacy',first,-316,14);
  return landmarks;
}
export function makeInterior(index,inside,solved=false){
  const town=inside.town,kind=inside.kind,vault=kind==='vault';
  const f={index,kind,towns:[],bridges:[],sites:[],tiles:[],rooms:[],objects:[],routes:[],
    solid:new Uint8Array(LAND_W*LAND_H/CELL/CELL).fill(1)};
  function floor(x,y,w,h){
    const l=x-w/2,t=y-h/2;
    f.tiles.push({x:l,y:t,w,h});
    for(let row=t/CELL;row<(t+h)/CELL;row++){
      const start=(row*LAND_W+l)/CELL;
      f.solid.fill(0,start,start+w/CELL);
    }
  }
  function site(kind,x,y,slot=town-1){
    f.sites.push({kind,x,y,town,slot,id:kind+'-'+slot});
  }
  if(!vault){
    f.bounds={x:1728,y:1312,w:768,h:512};
    floor(2112,1680,608,224);
    f.spawn={x:2112,y:1664};
    site('exit',2112,1768);
    site('shop',1972,1628);
    site('witness',2252,1628);
    return f;
  }
  // A bell at the crossing opens the northern hall. Galleries bend independently.
  const a=index&1?1:-1,b=index&2?1:-1,swap=index&4?1:0;
  const span=512+(index%3)*64;
  const cell=(col,row)=>({x:2112+col*span,y:1568+row*448});
  const spots=[cell(0,1),cell(0,0),cell(-1,0),cell(1,0),cell(-1,a),cell(1,b),cell(0,-1)];
  const gallery=(i,j)=>{
    const l=spots[i],r=spots[j];
    floor((l.x+r.x)/2,(l.y+r.y)/2,Math.abs(r.x-l.x)+96,Math.abs(r.y-l.y)+96);
  };
  for(const [i,j] of [[0,1],[1,2],[1,3],[2,4],[3,5]])gallery(i,j);
  if(a===1&&index!==3)gallery(0,4);
  if(b===1&&index!==6)gallery(0,5);
  if(solved)gallery(1,6);
  for(const [i,point] of spots.entries()){
    const {x,y}=point;
    const w=i===6?448:384,h=i===6?320:256;
    if(i!==6||solved)floor(x,y,w,h);
    f.rooms.push({...point,w,h,i,locked:i===6&&!solved});
  }
  const [entrance,bell,,,west,east,guardian]=spots;
  f.bounds={x:2112-span-272,y:880,w:span*2+544,h:1296};
  f.spawn={x:entrance.x,y:entrance.y-36};
  site('exit',entrance.x,entrance.y+72);
  site('bell',bell.x+105,bell.y+15);
  site('stone',west.x,west.y,swap);
  site('stone',east.x,east.y,1-swap);
  site('record',spots[2+swap].x-99,spots[2+swap].y+55);
  if(solved)site('guardian',guardian.x,guardian.y-16);
  return f;
}
export function patrol(field,foe,time){
  if(foe.done)return;
  const origin=foe.anchor??={x:foe.x,y:foe.y};
  const u=Math.sin(time*.74+foe.slot*1.73);
  const x=origin.x+u*(foe.slot%2?26:53),y=origin.y+u*(foe.slot%2?49:-13);
  const steps=Math.max(1,Math.ceil(rangeTo(origin,{x,y})/4));
  let last=origin;
  for(let i=1;i<=steps;i++){
    const px=origin.x+(x-origin.x)*i/steps,py=origin.y+(y-origin.y)*i/steps;
    if(!passable(field,px,py))break;
    last={x:px,y:py};
  }
  Object.assign(foe,last);
}
