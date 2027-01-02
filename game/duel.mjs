import { practise } from './house.mjs';
import { KNOTS, DUELS, FORM, ECHO, MARRIAGE, MOVES, INTENTS, MAX_VIGOUR, LIMIT, SCARS } from './rules.mjs';

const inRange = (v,max) => Math.max(0,Math.min(max,v));
const has = (obj,k) => Object.hasOwn(obj,k);
const powered = (last,key) => (last==='cut' && key==='spell') || (last==='spell' && key==='cut');
const attack = k => k==='spell'||k==='cut';

// Calculate from ownership and the equipped slots. No bonus is written back into base stats.
export function kitFor(inventory={},slots={}) {
  const blade=inventory.weapon, armour=inventory[slots.body], charm=inventory[slots.sign];
  const edge=blade?.branch==='B', shell=armour?.branch==='B', rune=charm?.branch==='B';
  return {
    hit:blade ? [2,3,4,edge?4:6][blade.level] : 0, edge,
    hp:!armour ? 0 : slots.body==='coat' ? 4+4*armour.level : [8,12,16,shell?16:22][armour.level],
    vigour:Number(!!armour && slots.body==='coat'), shell,
    spell:charm && slots.sign==='charm' ? [2,3,4,rune?4:6][charm.level] : 0,
    rune, mirror:!!charm && slots.sign==='mirror',
    custom:slots.sign==='commission' ? charm?.level : undefined
  };
}
export function startDuel(story,options={}) {
  const {act=1,cycle=1,role=0,teacher=null,ally=null,calls=[],scar=null,
    inventory={},slots={},boon={}}=options;
  const w=story.id, profile=FORM[role], pact=MARRIAGE[w]?.[ally]??{};
  if(!Number.isInteger(act)||act<1||act>5||!Number.isSafeInteger(cycle)||cycle<1||
    !has(MARRIAGE,w)||!Number.isInteger(role)||!profile||
    (teacher!==null&&(!Number.isInteger(teacher)||!ECHO[teacher]))||
    (ally!==null&&(!Number.isInteger(ally)||!MARRIAGE[w][ally]))||
    (scar!==null&&(!Number.isInteger(scar)||!SCARS[scar]))) throw Error('Unknown encounter');
  const kit=kitFor(inventory,slots);
  const max=story.base+profile.hp+(pact.hp??0)+kit.hp+6*(teacher===0)+(boon.hp??0);
  const vigour=(role===7?3:4)+(pact.vigour??0)+kit.vigour+Number(teacher===4)-2*(scar===1);
  const boss=story.acts[act-1].boss;
  const scale=Math.min(cycle-1,3);
  const total=Math.round([112,143,171,201,242][act-1]*(1+0.12*scale));
  const light=Math.round((7+2*act)*(1+0.07*scale));
  const heavy=Math.round((20+act*4)*(1+0.07*scale))+6*(scar===2);
  const relic=slots.relic??null;
  return {
    w,role,act,cycle,boss,teacher,ally,kit,scar,light,heavy,training:options.training??null,practised:false,turn:1,phase:1,beat:0,knot:0,
    hp:max,max,energy:inRange(vigour,MAX_VIGOUR),foe:total,total,
    hit:18+(profile.hit??0)+(pact.hit??0)+kit.hit+2*(teacher===1)+(boon.hit??0),
    spell:24+(profile.spell??0)+(pact.spell??0)+kit.spell+2*(teacher===2)+(boon.spell??0),
    custom:story.commission.values[kit.custom]??0,def:pact.def??0,mend:pact.mend??0,
    ancestorBonus:boon.call??0, calls:calls.map(({id,role})=>({id,role})), used:[],
    free:w==='gre', shield:0,guarded:false,usedEdge:false,usedRune:false,usedShell:false,
    signed:false,firstGuard:true,hasMark:false,open:false,last:'',prev:'',chain:0,
    stock:Math.min(2,inventory.tonic??0), drinks:0,
    flasks:Math.min(2,inventory.stimulant??0),boosts:0,ward:!!inventory.ward,wardUsed:false,relic,relicUsed:false,cup:false,
    lastEvent:null,status:'playing'
  };
}
export function intent(b,offset=0) {
  let sequence=(b.guardian?.pattern??DUELS[b.boss])[b.phase];
  // Same opponent, new behaviour. Rematches bring the binding forward.
  if(b.act===3) sequence='E'+sequence.slice(1)+'B';
  if(b.act===4) sequence='B'+sequence.slice(1)+'F';
  if(!b.guardian&&b.cycle>4) sequence+=[ 'EF','BV','HE' ][(b.cycle+b.act)%3];
  const code=sequence[(b.beat+offset)%sequence.length];
  const value=code==='H'?b.heavy:b.light+({F:6,B:-3,E:2,L:0,V:3}[code]??0);
  return {code,damage:value,name:INTENTS[code][0],hint:INTENTS[code][1]};
}
export function answer(b) {
  if(b.guardian)return b.guardian.break;
  const [lead,finish]=KNOTS[b.boss];
  if(b.act===3||b.act===4) return [lead==='guard'?'focus':'guard',finish==='cut'?'spell':'cut'];
  return [lead,finish];
}
export function costOfSpell(b) { return b.free?0:b.kit.rune&&!b.usedRune?2:3; }
export function canAct(b,key,who=null) {
  if(b.status!=='playing'||!MOVES.includes(key)) return false;
  if(key==='spell') return b.energy>=costOfSpell(b);
  if(key==='stimulant')return b.drinks+b.boosts<2&&b.boosts<b.flasks&&b.energy<MAX_VIGOUR&&!b.cup;
  if(key==='tonic') return b.drinks+b.boosts<2&&b.drinks<b.stock && b.hp<b.max && !b.cup;
  if(key==='call') return b.used.length<(b.w==='sla'?2:1) && !b.used.includes(who) &&
    b.calls.some(a=>a.id===who);
  if(key==='relic') return !b.relicUsed && (
    (b.relic==='kit'&&b.energy>=1) || b.relic==='gas' ||
    (b.relic==='oro'&&b.hp<b.max&&b.drinks+b.boosts<2&&b.drinks<b.stock));
  return true;
}
function signFor(b,m,k) {
  switch (b.w) {
    case 'sla':return b.guarded && k==='cut';
    case 'nor':return b.turn%4===0 && b.hp*2<b.max && attack(k);
    case 'gre':return m==='V' && b.free && k==='spell';
    case 'egy':return b.open && k==='spell';
    case 'jap':return b.guarded && k==='spell';
    case 'cel':return b.turn%2===0 && b.hp<b.max && k==='guard';
    case 'azt':return powered(b.prev,b.last)&&powered(b.last,k);
    case 'chi':return b.prev==='cut' && b.last==='spell' && k==='cut';
  }
}
function charmTriggers(b,k,wounded) {
  return ({
    sla:k==='call', nor:wounded&&k==='cut',gre:k==='spell'&&!b.free,
    egy:b.open&&attack(k),jap:b.last==='guard'&&k==='spell',
    cel:b.turn%2===0&&k!=='guard',azt:b.last==='spell'&&k==='cut',
    chi:b.last==='cut'&&k==='spell'
  })[b.w];
}
function delivered(b,n,k,raw,opening,notes) {
  const a=k==='cut',wounded=b.hp*2<b.max;
  if(b.role===3 && b.turn===1) raw+=17;
  if(b.teacher===3 && b.turn===1) raw+=7;
  if(b.role===4 && b.last==='guard' && b.chain===1) raw+=6;
  if(wounded) raw+=4*(b.role===7)+3*(b.teacher===7);
  if(a && b.last==='guard' && b.kit.edge && !b.usedEdge) {raw+=6; n.usedEdge=true;}
  if(b.w==='nor'&&wounded&&a) raw*=1.5;
  if(b.w==='jap'&&b.last==='guard'&&a) raw*=1.7;
  if(b.w==='chi'&&powered(b.last,k)) {raw*=1.4; n.energy--; notes.push('Split signature');}
  if(opening) {raw=raw*(b.w==='egy'?2:1.6)+9*(b.role===6)+4*(b.teacher===6);notes.push('Opening');}
  return Math.round(raw);
}

// Single authority for forecasts and committed actions. No random calls, clocks or mutation.
export function advance(b,k,who=null) {
  if(!canAct(b,k,who)) throw Error('Action unavailable');
  const {code:m,damage}=intent(b), n={...b,turn:b.turn+1,last:k,prev:b.last,beat:b.beat+1,
    chain:b.last===k?b.chain+1:1,open:false,guarded:false};
  const notes=[], repeat=attack(k)&&k===b.last, blocking=k==='guard', wounded=b.hp*2<b.max;
  let loss=0,heal=0,hit=0,incoming=damage,bonus=0;
  if(b.w==='cel' && (b.turn%2===1||blocking)) heal+=2;
  if(b.w==='nor' && b.turn%4===0 && !blocking) loss+=2;
  if(b.w==='jap' && m==='H' && !blocking) loss+=3;
  if(b.w==='sla' && repeat) loss+=7;
  if(b.w==='egy' && repeat && !b.open) n.energy--;
  if(b.w==='azt' && repeat) loss+=4;
  if(b.scar===0 && repeat) loss+=4;
  if(b.role===6 && b.open && !attack(k)) n.energy--;
  if(b.role===1 && k==='cut' && n.chain>=3) loss+=3;
  if(b.role===2 && k==='spell' && repeat) loss+=4;
  if(b.w==='sla' && !b.used.length && k!=='call') incoming-=3;
  if(k==='cut') n.energy++;
  if(k==='spell'){
    n.energy-=costOfSpell(b);
    if(b.free) loss+=5;
    else if(b.kit.rune) n.usedRune=true;
    n.free=false;
  }
  if(blocking) {
    if(b.role!==0||b.last!=='guard') n.energy+=3;
    if(b.role===5 && b.last!=='guard') heal+=6;
    if(b.teacher===5 && b.firstGuard) heal+=4;
    if(b.mend && b.firstGuard) heal+=b.mend;
    n.firstGuard=false;
    if(m==='H') n.open=n.guarded=true;
  }
  if(k==='focus') {n.energy+=4; n.shield+=5;}
  if(k==='call'){
    const echo=ECHO[b.calls.find(a=>a.id===who).role];
    n.used=[...b.used,who]; hit=echo.damage+b.ancestorBonus; n.shield+=echo.block??0;
    n.open=!!echo.expose; n.energy+=echo.vigour??0; heal+=echo.heal??0; loss+=echo.cost??0;
    notes.push(echo.name);
  }
  if(k==='stimulant'){n.boosts++;n.energy+=2;}
  if(k==='tonic'||(k==='relic'&&b.relic==='oro')){
    n.drinks++; heal+=k==='tonic'?25:40;
    if(k==='relic') n.cup=true;
  }
  if(k==='relic'){
    n.relicUsed=true;
    if(b.relic==='kit') {n.energy--; n.shield+=9; hit=0;}
    if(b.relic==='gas') n.open=true;
  }
  if(b.custom&&!b.signed&&charmTriggers(b,k,wounded)) {
    n.signed=true;
    if(['sla','egy','cel','chi'].includes(b.w)) n.shield+=b.custom;
    else bonus+=b.custom;
    notes.push('Named charm');
  }
  if(!b.hasMark&&signFor(b,m,k)) {
    n.hasMark=true; notes.push('House feat');
    if(['sla','azt'].includes(b.w)) n.shield+=12;
    if(b.w==='nor') heal+=12;
    if(b.w==='gre') heal+=8;
    if(b.w==='cel') heal+=9;
    if(['egy','chi'].includes(b.w)) n.energy+=3;
    if(b.w==='jap') n.open=true;
  }
  // Costs can be fatal. A kill, heal or ancestral intervention cannot evade them.
  n.hp=Math.max(0,b.hp-loss);
  if(n.hp>0) {
    const beforeEnergy=n.energy;
    const trainedHeal=practise(b,n,k,m,notes),trainedVigour=n.energy-beforeEnergy;
    heal+=trainedHeal;
    if(attack(k)) hit=delivered(b,n,k,k==='cut'?b.hit:b.spell,b.open,notes)+bonus;
    if(m==='V' && k==='cut') hit=Math.floor(hit/3);
    if(m==='V' && k==='spell') {hit+=6;incoming=Math.floor(incoming/2);}
    if(m==='F' && k==='cut') {hit+=4;incoming=0;}
    if(m==='B' && k!=='focus'){
      if(b.ward&&!b.wardUsed){n.wardUsed=true;notes.push('Ward');}
      else n.energy-=2;
    }
    if(m==='B' && k==='focus') {n.open=true;incoming=0;}
    if(m==='E' && repeat) {incoming+=13;hit=Math.floor(hit/2);}
    if(m==='E' && powered(b.last,k)) {incoming=0;hit+=5;}
    if(b.knot>0 && hit>0) {
      const [lead,finish]=answer(b);
      if(b.last===lead&&k===finish){
        n.knot=0; n.energy++; hit+=8; notes.push('Knot cut');
      } else {
        n.knot--; hit=Math.ceil(hit*0.5); notes.push(n.knot?'Half damage':'Knot frayed');
      }
    }
    hit=Math.min(b.foe,hit);
    if(b.w==='azt' && attack(k)&&!repeat) heal+=Math.floor(hit/5);
    n.foe-=hit;
    n.hp=inRange(n.hp+heal,b.max);
    if(n.foe>0) {
      incoming=Math.max(0,incoming-b.def);
      if(blocking && m!=='F') incoming=Math.ceil(incoming/4);
      if(incoming>0 && b.kit.shell && !b.usedShell) {incoming=Math.max(0,incoming-8);n.usedShell=true;}
      // Preserve a turn-one recovery choice even when the keeper starts at full health.
      // Only a personal art can turn its own excess recovery into a temporary shield.
      const spill=Math.min(trainedHeal,Math.max(0,b.hp-loss+heal-b.max))+
        2*Math.min(trainedVigour,Math.max(0,n.energy-MAX_VIGOUR));
      if(spill){n.shield+=spill;notes.push('Overflow shield +'+spill);}
      if(incoming>0) {incoming=Math.max(0,incoming-n.shield);n.shield=0;}
      n.hp=Math.max(0,n.hp-incoming);
      if(b.phase===1&&n.foe*2<=b.total) {n.phase=2;n.beat=0;n.knot=3;notes.push('Phase II');}
    } else incoming=0;
  } else {incoming=0;hit=0;notes.push('Life cost');}
  n.energy=inRange(n.energy,MAX_VIGOUR);
  n.status=n.hp===0?'lost':n.foe===0?'won':b.turn>=LIMIT?'lost':'playing';
  n.lastEvent={key:k,who,hit,loss,incoming,delta:n.hp-b.hp,notes};
  return n;
}
