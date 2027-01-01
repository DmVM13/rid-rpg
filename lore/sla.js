// RID | The Ford | Ukraine
// The game reads two text slots. Serve the English master in both until another locale ships.
{
  const en = text => [text, text];

  LORE_NEW.sla = {
    op: [
      en('Your mother Motria comes home with two loaves under each arm, her crooked little finger white with flour. She knocks twice with her elbow. You let her in. That evening something in a dead man’s coat knocks twice at the ford and you draw your sabre.'),
      en('You inherit a sabre and six inches of a dream. That’s how far the stone above your face will let you sit up. At the ford a mavka takes your sword hand, turns it palm up and picks out a splinter with her teeth.'),
      en('A drowned man points back over his shoulder. On the far bank an apron is taking bread out of an oven. You ask at every house whose apron it is. Everybody knows the price of a loaf.'),
      en('When the church bell starts to swing, you’re about to sit down to supper. By the time it swings back, the bowls are washed and the stars are out. You hear no bell. Four verses have gone out of the watch song.'),
      en('You put your cheek to the middle stone. Between knocks, someone underneath shifts the weight of the whole ford from one hand to the other. You know that little grunt. Everyone in your family makes it at the door.')
    ],

    wt: [
      en('Your uncle Yarema, the blind lirnyk, plays on the church steps for a copper. “What would it cost to get you to stop?” you ask. “A good deal more.” At the second knock he cranks the wheel faster.'),
      en('Yarema asks you to mind the crank while he cuts an apple. Your hand knows exactly where to slow down. “Same place the last hand used to catch,” he says. He cuts the apple into three. One piece sits on the step till dark.'),
      en('“Uncle, how many sisters do you have?” Yarema says he’s an only child. He breaks a loaf, saves the bigger half and sits waiting for somebody to object.'),
      en('The wheel turns. For the first time you can hear Yarema’s sleeve brush his knee. He knocks twice on your palm. “There was a woman who always knew what to do about that.”'),
      en('“I built this ford and promised to take over at dawn,” says Yarema. “Then I thought, who’ll come for me?” He sets his hurdy-gurdy down. “Five of you have stood my watch.”')
    ],

    tn: [
      en('“Take the drone out of the tune. You can hear Motria calling down between the stones, asking which end she should lift.”'),
      en('“Look up through the gap in the dream. The scabbard with the splinter missing hangs at your dead parent’s hip. You’re the one they’re standing on.”'),
      en('“Watch the apron strings. They’re tied at the front, in two loops a stiff little finger can manage. Go back to the first page. Look at your mother’s hand.”'),
      en('“The bell rings all through the missing hours. You spend them teaching your grown child the song. Where a woman’s voice sings lift, you sing draw.”')
    ],

    cr: {
      blud: {
        x: en('A light that leads you past the same leaning willow three times.'),
        why: en('On the fourth turn there’s no willow. It circles your lamp to keep one bend in the road.')
      },
      zly: {
        x: en('Three little beggars under the stove. One eats. Two keep count.'),
        why: en('Their last stove still gives off heat. They can put a hand right through the house around it.')
      },
      pot: {
        x: en('He wrings out his cap. The water runs back up his sleeve.'),
        why: en('He knows the riverbed by touch. Last night his feet found the underside of the sky.')
      },
      mav: {
        x: en('A girl with a long braid. Through the gap in her back you can see the rushes.'),
        why: en('Something is taking the rushes one by one. She needs someone to stand with their back against hers.')
      },
      bol: {
        x: en('A patch of hungry mud. It keeps a pair of boots for special occasions.'),
        why: en('The bog is going dry behind it. It carries the last frog in one boot, with a little water.')
      },
      vov: {
        x: en('A wolf that wipes its feet on the mat and waits to be asked in.'),
        why: en('His wife used to know him in either skin. Today she sets out a bowl and asks whose dog he is.')
      },
      upy: {
        x: en('A dead sotnyk in a buttoned zhupan. They buried him with a sabre and no prayer.'),
        why: en('At each muster he has fewer men. The coats still stand in line until he calls the roll.')
      },
      lis: {
        x: en('He counts his deer with a hazel switch. The wolves count as dogs.'),
        why: en('He moves his herd at dusk. Every morning the trees end a little closer to his bed.')
      },
      pid: {
        x: en('One eye in the shallows. The lid has a cart rut worn across it.'),
        why: en('It can’t move until another pair of hands takes the weight. The cold has reached its last warm finger.')
      }
    },

    boss: {
      upy: {
        before: en('“When I lift my sabre, count the men behind me.”'),
        after: en('“Keep your boots on. You’ve fingers enough.”')
      },
      lis: {
        before: en('“Put that fire out. I’ve a blind doe coming through.”'),
        after: en('“She’s across, then? Good. You can have the wood back.”')
      },
      pid: {
        before: en('“Your word. Your kin promised to relieve me.”'),
        after: en('“We never attacked.”')
      }
    },

    clans: [
      {
        habit: en('At a wedding the Herbalists tuck a sprig from a family grave into each cuff. By supper they know which wrist needs tending first.'),
        secret: en('They have a salve that keeps the white line at the wrist open till morning. They have never kept it open a moment longer.'),
        person: en('Paraska: a herb seller who writes down every cure that fails. She’s saving the good paper for the one that works.')
      },
      {
        habit: en('The Smiths make both halves of a wedding hinge at one heat. The couple must hang a door together before they can go to bed.'),
        secret: en('Their first smith forged a handle for each face of the middle stone. The payment for taking the upper one off is still in the till.'),
        person: en('Hnat: a smith who can tell his grandfather’s work by touch. He wants to give the money back. Nobody will take it.')
      },
      {
        habit: en('The Forest Kin leave a gap in every wedding dance. A guest on four feet needs room to turn.'),
        secret: en('They can carry a human voice in a wolf’s throat for one winter. Come spring, the wolf keeps a word of its choosing.'),
        person: en('Vekla: a charcoal burner who lends her voice to the pack. She can whistle six dogs to heel but must write the word home.')
      }
    ],

    ev: [
      {
        w: 'sla', i: 'sla_9', mg: 1,
        n: en('One Hot Brick'),
        x: en('Paraska wraps the last hot brick in a rag for your watch. Three pairs of bare feet stick out from under her stove. “If the little beggars stay,” she says, “I’ll be feeding them all winter.”'),
        c: [
          [en('Take it to the ford'), en('Your feet stay warm till dawn. Three small bundles move into the straw of a passing cart.'), { heal: 22, fl: 'sla_cart' }],
          [en('Slide it under the stove'), en('Three hands pass you a knot of red thread. Paraska chalks another sack of rye against your name.'), { br: 1, fl: 'sla_stove' }]
        ]
      },
      {
        w: 'sla', i: 'sla_10', mg: 1,
        n: en('Enough Iron for One'),
        x: en('Hnat has one sound bar. The bakehouse needs a latch to keep the wind off the dough. Old Teklia needs a rail to get down to the water without calling her sons.'),
        c: [
          [en('Hang the latch'), en('The first batch rises. You carry Teklia’s water. She keeps finding larger buckets.'), { str: 1, fl: 'sla_latch' }],
          [en('Set the rail'), en('Teklia shows you a foothold below the waterline. The village eats flat bread till spring.'), { know: 2, xp: 5, fl: 'sla_rail' }]
        ]
      },
      {
        w: 'sla', i: 'sla_11', mg: 2,
        n: en('A Word for Winter'),
        x: en('Vekla can teach the pack one word in your voice. The woodcutters want a warning when the bog gives way. The charcoal burners want a call their strays will follow. By spring the word will belong to the wolves.'),
        c: [
          [en('Give them “back”'), en('A whole cart stops short of the mire. Your tongue has to find another way to call the dog.'), { xp: 11, fl: 'sla_back' }],
          [en('Give them “here”'), en('Seven goats turn up at your door. So does a voice you last heard at a funeral.'), { anc: 6, fl: 'sla_here' }]
        ]
      },
      {
        w: 'sla', i: 'sla_12', mg: 2,
        n: en('Room in the Hem'),
        x: en('Darka mends the sotnyk’s burial coat. The last sound strip of linen in the hem will take one short prayer for its owner or the initials of every man in his company. Her needle is already threaded.'),
        c: [
          [en('Stitch the prayer'), en('He takes his hat off. For the length of the prayer, the ford lets you catch your breath.'), { heal: 25, fl: 'sla_prayer' }],
          [en('Stitch the initials'), en('Darka calls each pair of letters. A wet boot stamps in answer. You learn which foot the sotnyk favours.'), { know: 'boss', fl: 'sla_roll' }]
        ]
      },
      {
        w: 'sla', i: 'sla_13', mg: 3,
        q: f => !!(f.sla_cart || f.sla_stove),
        n: en('Three Small Tenants'),
        x: en('Paraska’s granddaughter finds three Zlydni on the doorstep with their bundles packed. They offer to warn a household before its flour runs out. Their fee is the last handful in every sack.'),
        c: [
          [en('Make room at your hearth'), en('You never go hungry by surprise again. Winter comes a fortnight early to your pantry.'), { max: 5, fl: 'sla_pantry' }],
          [en('Put it to the village'), en('The village votes to take turns. The three warn you of the first lean day by turning up for supper with spoons.'), { sp: 1, fl: 'sla_spoons' }]
        ]
      },
      {
        w: 'sla', i: 'sla_14', mg: 3,
        q: f => !!(f.sla_latch || f.sla_rail),
        n: en('The Maker’s Mark'),
        x: en('Hnat’s granddaughter Yivha finds two square holes in the middle stone. The ends of the old bar fit exactly. A winter flood is coming. She can bend the iron into a handhold or use it to brace the bank.'),
        c: [
          [en('Restore the handhold'), en('You feel another grip through the iron. The flood takes the path to the ovens.'), { anc: 7, fl: 'sla_grip' }],
          [en('Brace the bank'), en('The bread carts keep running. Yivha gives you a wooden pattern of the missing handle.'), { br: 1, fl: 'sla_pattern' }]
        ]
      },
      {
        w: 'sla', i: 'sla_15', mg: 4,
        q: f => !!(f.sla_back || f.sla_here),
        n: en('The Last Word in the Wood'),
        x: en('The church bell swings without a sound. One old wolf still has a word in a human voice. Vekla’s kin can coax it into the bell for one night. By morning the wolf will have to lead the pack by scent.'),
        c: [
          [en('Give the village one night'), en('The bell speaks once. Every shutter opens. At the tree line the pack scatters to find the trail.'), { sp: 1, xp: 4, fl: 'sla_bell' }],
          [en('Leave it with the pack'), en('One word brings the wolves to heel. You spend the night walking door to door, knocking until your knuckles ache.'), { hp: -4, mx: 1, fl: 'sla_pack' }]
        ]
      },
      {
        w: 'sla', i: 'sla_16', mg: 5,
        q: f => !!(f.sla_prayer || f.sla_roll),
        n: en('The Last Muster'),
        x: en('The sotnyk hangs his coat on the watch post. The empty sleeves take turns saluting. Darka’s great-grandson brings his shears. “One more night on duty,” he says, “or shall I cut them loose?”'),
        c: [
          [en('Ask for one last watch'), en('Wet boots fall in beside you. Across the river, a row of kitchen lamps burns down to the wick.'), { anc: 8, fl: 'sla_duty' }],
          [en('Cut the stitching'), en('One by one, the sleeves go slack. Someone lays a dry coat round your shoulders on the way home.'), { heal: 30, fl: 'sla_leave' }]
        ]
      }
    ]
  };
}

/*
Folklore and invention | Full references and regional limits in docs/sources.md
1. Volodymyr Hnatiuk, Ethnographic Collection, vol. 15 (1904). Blud, the drowned dead, upyri and wolf changers.
2. Yuliia Buiskykh, Encyclopedia of the History of Ukraine (2018). Zlydni, the open-backed mavka and the forest herdsman.
3. D. Bazyk, Great Ukrainian Encyclopedia, entries on Blud and Bolotianyk. A misleading light and animate mire.
4. O. Bohdanova (2009) and M. Hrymych (2021), Encyclopedia of the History of Ukraine. Wheel lyre and Cossack wonder tales.
5. Written for RID. The keeper, the family, both knocks, the white line, the three marriage customs, the encounters and every spoken line.
*/
