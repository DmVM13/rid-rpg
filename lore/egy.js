// RID | Egypt | The Gate
// English master. The two legacy locale slots both fall back to English.
{
  const en = text => [text, text];
  LORE_NEW.egy = {
    op: [
      en("A heart is weighed once. Today the pan stays down even when empty. You record the weight of nothing."),
      en("You dream of clay hands. A shabti pulls beside you. When the rope bites he takes your place."),
      en("Apep turns from the sun and points back with his tail. A whole landing is gone. The crew split the pay one fewer way without complaint."),
      en("The papyrus counts eleven hours. A bird opens its beak without singing. Ink runs uphill out of your name."),
      en("You enter yourself last. Four scribes and before them the two who hauled the boat and washed the cloth. The sun catches in a serpent’s jaws.")
    ],
    wt: [
      en("“Face forward. They pay me to look back. They still owe me for the last trip.”"),
      en("“The crossing gets shorter. I was glad at first.”"),
      en("Herefhaf drops his oar. “There’s a wake from a boat that was never here.”"),
      en("“I named it once. By morning I had to ask why I’d knotted the oar.”"),
      en("The ferryman turns to you at last. “Nothing left to see back there.”")
    ],
    tn: [
      en("“Two palms beneath the pan help your heart pass judgement.”"),
      en("“The clay cracks. Your hand matches that of the person who taught Hori.”"),
      en("“Clean linen trails the last boat, tied in the knot your family uses for its own.”"),
      en("“Under the wing is Iset’s laundry mark. She wrapped the Pharaoh himself.”")
    ],
    cr: {
      sca: { x: en("Roll fist-sized balls."), why: en("The ground crumbles behind them.") },
      ush: { x: en("A clay servant waits for orders."), why: en("His master has lost every verb.") },
      mum: { x: en("Wears another name."), why: en("Her own is still called at the quay.") },
      cob: { x: en("Basks on a slab for millennia."), why: en("It no longer holds heat.") },
      sha: { x: en("Sniffs the embalmer’s tracks."), why: en("Scents end beyond the dune.") },
      sob: { x: en("Takes fish as toll."), why: en("The river offers empty scales.") },
      amm: { x: en("Waits by the scales."), why: en("She can’t feel her own heart’s weight.") },
      phr: { x: en("An empty cartouche gleams."), why: en("Seeks the last person who washed his clothes.") },
      apo: { x: en("Coils round the prow."), why: en("Swallows darkness astern while the sun can move.") },
    },
    boss: {
      amm: { before: en("“What outweighs your heart?”"), after: en("“Weigh that too.”") },
      phr: { before: en("“Address me by title.”"), after: en("“Now try without it.”") },
      apo: { before: en("“Name what came behind me.”"), after: en("“It has no name because it eats names.”") },
    },
    clans: [
      { habit: en("Measure linen by hand."), secret: en("A knot holds a last breath."), person: en("Maya fears untying her father’s.") },
      { habit: en("Cut an extra step."), secret: en("It leads to the lost landing."), person: en("Bek always counts down.") },
      { habit: en("Check every text in pairs."), secret: en("Read erased marks."), person: en("Nofret collects errors.") },
    ],
    ev: [
      { w: "egy", i: "egy_9", mg: 1,
        n: en("Knot"), x: en("Maya needs a draught."), c: [
          [en("Give the breath"), en("A torch wakes."), {"sp": 1, "fl": "egy_one"}],
          [en("Keep it"), en("Sail by touch."), {"heal": 24}],
        ] },
      { w: "egy", i: "egy_10", mg: 1,
        n: en("Step"), x: en("Bek has one stone."), c: [
          [en("Below water"), en("Boats come closer."), {"know": 2, "fl": "egy_two"}],
          [en("Above"), en("Porters stay dry."), {"str": 1, "xp": 4}],
        ] },
      { w: "egy", i: "egy_11", mg: 2,
        n: en("Blot"), x: en("Ink hides a tax."), c: [
          [en("Leave it"), en("A family eats."), {"xp": 8, "fl": "egy_three"}],
          [en("Correct it"), en("Rowers get paid."), {"anc": 6}],
        ] },
      { w: "egy", i: "egy_12", mg: 2,
        n: en("Reed"), x: en("Nofret collects first lessons."), c: [
          [en("Give yours"), en("A mistake survives."), {"heal": 15, "fl": "egy_four"}],
          [en("Burn it"), en("Spare the teacher."), {"br": 1}],
        ] },
      { w: "egy", i: "egy_13", mg: 3, q: f => !!(f.egy_one),
        n: en("Smoke"), x: en("Maya’s father speaks in flame."), c: [
          [en("Hear him out"), en("The pitch melts."), {"anc": 6}],
          [en("Douse it"), en("His voice stays in the wick."), {"xp": 11}],
        ] },
      { w: "egy", i: "egy_14", mg: 3, q: f => !!(f.egy_two),
        n: en("Quay"), x: en("A rope trails the sunken step."), c: [
          [en("Pull"), en("The toll ferry returns."), {"max": 5}],
          [en("Tie it"), en("Gain a safe berth."), {"br": 1}],
        ] },
      { w: "egy", i: "egy_15", mg: 4, q: f => !!(f.egy_three),
        n: en("Store"), x: en("Saved grain sprouts in a tomb."), c: [
          [en("Harvest"), en("Feed the quay."), {"mx": 1}],
          [en("Leave it"), en("Roots hold the roof."), {"anc": 7}],
        ] },
      { w: "egy", i: "egy_16", mg: 5, q: f => !!(f.egy_four),
        n: en("Letter"), x: en("Pupils copy the error."), c: [
          [en("Adopt it"), en("Scribes gain a secret sign."), {"anc": 8}],
          [en("Retrain"), en("Everyone can read the names."), {"heal": 32}],
        ] },
    ]
  };
}
// Sources and inventions: Book of the Dead, spell 125, for judgement. [Brooklyn Museum, Amduat](https://opencollection.brooklynmuseum.org/objects/118223) for the twelve-hour journey. The workers, decree and seven-name rule are original.
// All dialogue, family rules and individual encounters were written for RID.
