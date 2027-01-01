// Optional short encounters are independent of the campaign ledger.
// Read the tell, counter without wounding, then choose what to do with the opening.
export const ROAD_PATTERNS=[
  {key:'lunge', reply:'cut',   harm:8, grit:14},
  {key:'glamour',reply:'spell',harm:5, grit:15},
  {key:'grasp', reply:'spell', harm:7, grit:16},
  {key:'call', reply:'spell',  harm:6, grit:13},
  {key:'shell',reply:'cut',    harm:6, grit:20},
  {key:'mimic',reply:null,     harm:5, grit:16}
];
export function beginRoad(kind){
  if(!Number.isInteger(kind)||!ROAD_PATTERNS[kind])throw Error('Unknown tell');
  const total=ROAD_PATTERNS[kind].grit;
  return {kind,hp:22,max:22,foe:total,total,energy:2,lastAttack:'cut',step:0,turn:1,status:'playing'};
}
export function roadReply(b){
  return ROAD_PATTERNS[b.kind].reply??(b.lastAttack==='cut'?'spell':'cut');
}
export function roadMoves(b){
  return b.status!=='playing'?[]:[...(b.step===2?['peace']:[]),'cut',...(b.energy>=2?['spell']:[]),'guard'];
}
export function takeRoad(b,action){
  if(!roadMoves(b).includes(action))throw Error('Invalid road action');
  if(action==='peace')return {...b,status:'peace'};
  const {kind,step}=b,guard=action==='guard',cast=action==='spell';
  const n={...b,turn:b.turn+1,energy:Math.min(4,b.energy+(guard?2:cast?-2:1))};
  const counter=step===1 && action===roadReply(b);
  n.step=guard?1:counter?2:0;
  if(!guard)n.lastAttack=action;
  // A perfect reply leaves the choice to the player, even at one point of grit.
  if(!counter&&!guard){
    const glances=(kind===1&&!cast)||(kind===4&&!cast)||(kind===5&&action===b.lastAttack);
    n.foe=Math.max(0,b.foe-(step===2?12:glances?2:cast?9:6));
    if(n.foe>0&&step!==2){
      n.hp=Math.max(0,b.hp-ROAD_PATTERNS[kind].harm-(kind===5&&action===b.lastAttack?3:0));
      if(kind===2||kind===3)n.energy=Math.max(0,n.energy-(kind===2?1:2));
    }
  }
  n.status=n.foe===0?'won':n.hp===0||b.turn>=10?'lost':'playing';
  return n;
}
