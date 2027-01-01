// After a replay of the first watch, take its relic to the original town.
// Each pair is a decision in I and a visible permanent change to town III in era III or later.
export const AFTERMATH = {
  sla:{title:'The empty coat',hook:'Darka knows the stitch. Where should the soldier’s coat hang?',
    choices:[['Under his own eaves','Rain stops short of the coat. His family leaves the door unlatched.'],
      ['Beside the ferry bell','Every time the sleeves rise, a new pair of hands relieves the ferryman.']]},
  nor:{title:'An oar for the living',hook:'The ribbon names a port. The dead offer you room for one cargo.',
    choices:[['Bring tar ashore','The hall smells of pine again. Every roof stays dry except the prince’s.'],
      ['Take the broken benches','On the prow, a dead man moves over to give a living woman his seat.']]},
  gre:{title:'The other side of the vote',hook:'A stone finger follows your mirror. Where do you turn it?',
    choices:[['Towards the bench','The judge now sits among the witnesses. Nobody sells his old seat.'],
      ['Towards the audience','The audience sees itself voting. The actors go home before the verdict.']]},
  egy:{title:'Two palms',hook:'The feather trembles on the pan. Whose testimony should be weighed again?',
    choices:[['The clerk’s','An innocent clerk signs the first receipt for a clay worker’s day off.'],
      ['The potter’s','A freed potter teaches a clay worker to sign. The first letter is a thumbprint.']]},
  jap:{title:'The last fare',hook:'A boatman recognises the fox print. He has one lamp and two empty landings.',
    choices:[['Light the ferry steps','A fox curls around the last lamp. The boatman counts her as a paying guest.'],
      ['Light the postbox','Letters arrive before the boat. Someone has addressed one to your shadow.']]},
  cel:{title:'Who serves whom',hook:'A cook puts the buckle on a chair. Who should have the first seat?',
    choices:[['The kitchen hands','The cooks sit down together. The first guest through the door washes up.'],
      ['The guest who waited','A traveller waits on the cooks. His place is kept warm for the next hundred years.']]},
  azt:{title:'Four little steps',hook:'The print opens a back workshop. Which soles should the cobbler mark?',
    choices:[['A carrier’s','Every new painting gives the carrier a road home as wide as the road in.'],
      ['A dog’s','On the underside of a painted step, four gold pads lead to a house with no door.']]},
  chi:{title:'One lost market day',hook:'The red scrap restores a date. One stall can open before the ink dries.',
    choices:[['The rice seller','The shadows queue first. The rice seller keeps a second pot for the people behind them.'],
      ['The stamp cutter','The stall opens on a day with no number. Receipts carry both buyers’ names.']]}
};
export function dedicate(s,choice) {
  const l=s.line;
  if(!s.records[1]||!s.history[0]||!l.relics.includes(s.history[0].boss)||
    l.town!==1||l.era!==1||s.dedication!=null||![0,1].includes(choice))throw Error('No dedication here');
  return {...s,dedication:choice,report:'Return to town III in era III or later.'};
}
export function changedTown(s){
  if(s.dedication==null||s.line.town!==3||s.line.era<3)return null;
  return AFTERMATH[s.line.world].choices[s.dedication][1];
}
// Spoilers from eight completed lines only. No shared currency, heritage or equipment writes.
export const ORDER=['sla','nor','gre','egy','jap','cel','azt','chi'];
export function circle(games,books,first,recipient) {
  if(first===recipient||!ORDER.includes(first)||!ORDER.includes(recipient))throw Error('Choose a different witness');
  const ring=[first,recipient,...ORDER.filter(w=>w!==first&&w!==recipient)];
  const voices=ORDER.map(w=>{
    const s=games[w], story=books[w]?.story;
    if(story?.id!==w||s?.line?.world!==w||s.history.length<5||
      !story.acts.every((a,i)=>s.history[i]?.boss===a.boss && s.history[i]?.act===i+1 &&
        s.history[i]?.cycle===1 && s.history[i]?.id===i+1))throw Error('Incomplete family');
    return story.truth;
  });
  return {voices,witnesses:ring.map((w,i)=>({from:w,keeper:games[w].history[0].name,
    entrustedTo:ring[(i+1)%ring.length]}))};
}
