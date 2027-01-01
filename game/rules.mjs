// Authored rules. The strings can be localised without changing the combat math.
export const FORM = [
  { title:'Warden', hp:16, hit:-2, spell:-2, cost:'Repeated guards give no vigour.' },
  { title:'Duelist', hp:-7, hit:4, cost:'Third and later cuts in a row cost 3 life.' },
  { title:'Invoker', hp:-10, spell:6, cost:'Repeated spells cost 4 life.' },
  { title:'Scout', hp:-8, cost:'Open with an attack for +17. Any other opener forfeits it.' },
  { title:'Singer', hp:0, hit:-1, spell:-1, cost:'Attack after exactly one guard for +6.' },
  { title:'Healer', hp:0, hit:-2, cost:'First guard of a chain heals 6.' },
  { title:'Hunter', hp:-7, cost:'Openings give +9. Skipping one loses 1 vigour.' },
  { title:'Daredevil', hp:-7, cost:'Start with 3 vigour. Below half life gain +4 damage.' }
];

// The passive is inherited from one teacher. A call is a separate one-turn move.
export const ECHO = [
  { name:'Hold fast', passive:'+6 max life', damage:14, block:24 },
  { name:'Second edge', passive:'+2 per cut', damage:31, block:5 },
  { name:'Blue flame', passive:'+2 per spell', damage:25, vigour:2 },
  { name:'First light', passive:'+7 on the first turn’s attack', damage:21, expose:true },
  { name:'Refrain', passive:'+1 starting vigour', damage:16, vigour:3, block:10 },
  { name:'Warm hands', passive:'+4 on the first guard', damage:12, heal:19 },
  { name:'Find the gap', passive:'+4 on opening hits', damage:24, expose:true },
  { name:'Last word', passive:'+3 damage below half life', damage:35, cost:4 }
];
export const MARRIAGE = {
  sla:[{mend:3},{hit:3},{spell:2,vigour:1,hp:-5}],
  nor:[{hp:10},{hit:4,hp:-4},{spell:2}],
  gre:[{vigour:2},{def:4},{spell:3,hp:-6}],
  egy:[{mend:3},{hp:12,hit:-1},{spell:2}],
  jap:[{hit:3},{vigour:2},{spell:2,vigour:1,hp:-5}],
  cel:[{hp:10},{spell:1,vigour:1},{def:4}],
  azt:[{hit:3},{vigour:2},{mend:3}],
  chi:[{mend:3},{hp:8,def:2},{spell:2}]
};
export const INTENTS = {
  L:['Quick cut','Strike to build vigour or gather your breath.'],
  H:['Heavy blow','Guard against the blow to create an opening.'],
  V:['Veil','A spell pierces it. A cut glances off.'],
  B:['Binding thread','Focus to untie it or lose 2 vigour.'],
  F:['False retreat','Cut to interrupt. Guarding leaves you exposed.'],
  E:['Imitation','Change your attack or guard against the copy.']
};
// Row order is the three canonical boss slots, never the act number.
// Reading stops at the current phase boundary. No forecasts across a phase change.
export const DUELS = {
  upy:['Second cuff','LHFL','EHBL'], lis:['Thorn ring','VBHL','BHVF'], pid:['The lifting stone','BHLVF','EHFBH'],
  hau:['Hinge of ice','FHLB','VHLF'], hel:['The listening ear','ELHV','FHEB'], jor:['Lost horizon','VHLBE','HVFHE'],
  med:['Closed eyes','VHFL','EBHV'], hyd:['One dry throat','BLVH','BHEV'], tyf:['The held breath','ELHBF','VHEHF'],
  amm:['Empty pan','BHVL','FHLV'], phr:['The second seal','EVHL','EFHB'], apo:['Sunless water','FVBHL','BHFVH'],
  kit:['Borrowed shadow','LHVF','BHVE'], gas:['Houses of bone','FBHL','EHVB'], oro:['The eighth bow','VBHEF','FHBHV'],
  dul:['Iron buckle','FLHB','HVEB'], wic:['The root knot','BVHL','EFBH'], bal:['Fourth ring','BEHFL','HEVHB'],
  mic:['Reversed tracks','EHFL','BHVF'], iti:['Folded wings','VFLH','EVHF'], cip:['The lighter stone','FBHVE','BHFEH'],
  nia:['First ember','FHVL','BEHF'], xia:['Blue tongues','BVHF','FHEV'], hun:['The blank eye','EBHVL','EHBHF']
};
export const SIGNS = {
  sla:['Shelter','Guard a heavy blow, then cut the opening.','An ally intercepts the next 12 damage.'],
  nor:['Keel','Attack below half life on a fourth turn.','Recover 12 life after paying the frost.'],
  gre:['Verdict','Spend your free spell on a veil.','The court returns 8 life.'],
  egy:['Right weight','Hit an opening with a spell.','Recover 3 vigour.'],
  jap:['Second bow','Guard a heavy blow, then seal the opening with a spell.','Expose the next action too.'],
  cel:['Spare chair','Guard an even turn while wounded.','Share a meal and regain 9 life.'],
  azt:['Two steps','Alternate cuts and spells across three turns.','Block 12 damage from the next hit.'],
  chi:['Two hands','Follow an empowered spell with a cut.','Restore 3 vigour.']
};
export const MOVES = ['cut','spell','guard','focus','call','tonic','relic','stimulant'];
export const LIMIT = 26;
export const MAX_VIGOUR = 6;
export const SCARS = [
  ['Still water','Twice in a row with the same attack costs 4 extra life.'],
  ['Short wick','Start with 2 less vigour.'],
  ['Long shadow','Heavy blows gain 6 damage.']
];

// Phase two knots. First two pairs are reversed on the return visit.
// The third damaging hit also breaks the knot, even if a build cannot afford its answer.
export const KNOTS = {
  upy:['guard','cut'], lis:['guard','spell'], pid:['focus','cut'],
  hau:['guard','cut'], hel:['spell','cut'], jor:['guard','spell'],
  med:['focus','cut'], hyd:['cut','spell'], tyf:['guard','spell'],
  amm:['focus','spell'], phr:['guard','cut'], apo:['guard','spell'],
  kit:['guard','spell'], gas:['focus','cut'], oro:['guard','cut'],
  dul:['spell','cut'], wic:['cut','spell'], bal:['guard','cut'],
  mic:['guard','cut'], iti:['cut','spell'], cip:['spell','cut'],
  nia:['focus','spell'], xia:['spell','cut'], hun:['cut','spell']
};
