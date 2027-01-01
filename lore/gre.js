// RID | Greece | The Pass
// English master. The two legacy locale slots both fall back to English.
{
  const en = text => [text, text];
  LORE_NEW.gre = {
    op: [
      en("People call to their dead. The mountain answers in familiar voices. It speaks your name before you can."),
      en("You dream of nine throats sharing one thirst. Lamia offers you a cup. She drinks first to prove it safe."),
      en("A satyr points back at an empty theatre. The playbill gives your wife a part. No one remembers a wedding or a play."),
      en("The gorge falls mute. A woman’s lips move on the cliff. The court grants her an hour. The sundial skips it."),
      en("Typhon rises beneath the mountain. A hundred throats make one rasp. You ask what he hears when he stops.")
    ],
    wt: [
      en("“I predict they’ll call me a liar. A popular prophecy for once.”"),
      en("“Lethe takes memories after a sip. These people forget on the bank.”"),
      en("Tiresias asks for the wedding scene. At the second line he flinches. “That’s the voice I passed sentence on.”"),
      en("“We sentenced her to repeat the last word. All these years she’s been trying to say the first.”"),
      en("Tiresias puts the voting stone under his tongue. “I’ve answered for the witnesses long enough.”")
    ],
    tn: [
      en("“Fingernail marks scar the back of the slab. The voice came through rock.”"),
      en("“Nine throats drank for a tenth. The cup never emptied.”"),
      en("“In stone your wife plays Echo. She repeats each word a moment before you speak.”"),
      en("“Your mother’s lips form your childhood nickname. It never reaches your ears.”")
    ],
    cr: {
      ker: { x: en("She circles those about to fall."), why: en("She can’t see where she will land.") },
      sat: { x: en("Twelve share a cup."), why: en("Laughter dies beyond the vines.") },
      lam: { x: en("A former queen with a travel cup."), why: en("Voices have dried up in her palace.") },
      har: { x: en("Steals bread on the wing."), why: en("She must reach a mouth she could still recall yesterday.") },
      cyc: { x: en("Knows his sheep by touch."), why: en("Wool comes away with nothing underneath.") },
      min: { x: en("Walks straight on a winding road."), why: en("The maze lost its dead ends and every hiding place.") },
      med: { x: en("An immortal carries a wedding in her eyes."), why: en("Her sister’s face is fading even in stone.") },
      hyd: { x: en("Her heads interrupt each other."), why: en("The silent ones never grow back.") },
      tyf: { x: en("A storm breathes beneath the mountain."), why: en("He catches the last draught beneath the door.") },
    },
    boss: {
      med: { before: en("“Can you bear what I saw?”"), after: en("“Hold the shield steady. She’s still dancing.”") },
      hyd: { before: en("“Which of us is speaking?”"), after: en("“The one you never count.”") },
      tyf: { before: en("“Ask while you have breath.”"), after: en("“The Silence follows us.”") },
    },
    clans: [
      { habit: en("Dowries come in salt."), secret: en("They know a harbour underground."), person: en("Philon sells undated tickets.") },
      { habit: en("Two polish one shield."), secret: en("The second face is always older."), person: en("Xanthe dreads a third look.") },
      { habit: en("They whisper vows asleep."), secret: en("One dream a year lies."), person: en("Doris hunts for that night.") },
    ],
    ev: [
      { w: "gre", i: "gre_9", mg: 1,
        n: en("Two Coins"), x: en("Philon asks for passage money."), c: [
          [en("Pay for the chorus"), en("Less for armour."), {"sp": 1, "fl": "gre_one"}],
          [en("Buy bronze"), en("The chorus walks."), {"heal": 24}],
        ] },
      { w: "gre", i: "gre_10", mg: 1,
        n: en("Shield Back"), x: en("Xanthe wants to erase the face."), c: [
          [en("Wax it over"), en("The wax dulls."), {"know": 2, "fl": "gre_two"}],
          [en("Allow it"), en("The bronze shines."), {"str": 1, "xp": 4}],
        ] },
      { w: "gre", i: "gre_11", mg: 2,
        n: en("Doris’ Oath"), x: en("One trail will collapse."), c: [
          [en("Trust the dream"), en("Bar the sheep."), {"xp": 8, "fl": "gre_three"}],
          [en("Avoid both"), en("Lose a day."), {"anc": 6}],
        ] },
      { w: "gre", i: "gre_12", mg: 2,
        n: en("First Climb"), x: en("Echo offers the urn of the first two ascents."), c: [
          [en("Carry it alone"), en("You recognise two gaits."), {"heal": 15, "fl": "gre_four"}],
          [en("Hire porters"), en("Split the pay."), {"br": 1}],
        ] },
      { w: "gre", i: "gre_13", mg: 3, q: f => !!(f.gre_one),
        n: en("Chorus Ferry"), x: en("Twelve tickets. A thirteenth sings."), c: [
          [en("Yield a seat"), en("Cross the rocks."), {"anc": 6}],
          [en("Land the choir"), en("Hear the solo."), {"xp": 11}],
        ] },
      { w: "gre", i: "gre_14", mg: 3, q: f => !!(f.gre_two),
        n: en("Wax"), x: en("Heat leaves a face on your fingers."), c: [
          [en("Press it in clay"), en("The city gains a witness."), {"max": 5}],
          [en("Take it home"), en("The court loses proof."), {"br": 1}],
        ] },
      { w: "gre", i: "gre_15", mg: 4, q: f => !!(f.gre_three),
        n: en("The Surviving Path"), x: en("Sheep trample a sacred road."), c: [
          [en("Defend the shepherd"), en("Pay his fine."), {"mx": 1}],
          [en("Defend the shrine"), en("Lose your guide."), {"anc": 7}],
        ] },
      { w: "gre", i: "gre_16", mg: 5, q: f => !!(f.gre_four),
        n: en("Remaining Climbs"), x: en("Seven sets of footsteps echo in the urn."), c: [
          [en("Carry them"), en("Borrow their strength."), {"anc": 8}],
          [en("Release them"), en("The mountain finishes counting."), {"heal": 32}],
        ] },
    ]
  };
}
// Sources and inventions: [Odyssey XI](https://beta.perseus.tufts.edu/urn%3Acts%3AgreekLit%3Atlg0012.tlg002.pope1726watson1858-eng2/book%3A11/) for Tiresias. [Hesiod’s Theogony](https://www.theoi.com/Text/HesiodTheogony.html) for the Gorgons, Hydra and Typhon. Melita’s case is original.
// All dialogue, family rules and individual encounters were written for RID.
