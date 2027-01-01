// RID | Ireland | The Hill
// English master. The two legacy locale slots both fall back to English.
{
  const en = text => [text, text];
  LORE_NEW.cel = {
    op: [
      en("A headless rider delivers a complaint. The guests demand breakfast. Supper was nine hundred years ago."),
      en("You dream nobody can rise from supper. Three redcaps hide below the bench. One slips dry hay under your feet."),
      en("A banshee points back to the chair your sister used. The household wonders why you address the furniture."),
      en("A life between boar and bird falls out of Tuan’s song. Your wrist stops hurting. The curve stays."),
      en("Four lift Balor’s lid. His pupil reflects your family at supper. Every hand grips the same place on the wrist.")
    ],
    wt: [
      en("“I witnessed the promise. Ate some of it. I was a stag.”"),
      en("“Seven years of rule. They promised his years would start in the morning.”"),
      en("Tuan recalls her laughing at a spilled cup. Then he asks why there are two."),
      en("“Tell me what I was like. Especially the parts where you disliked me.”"),
      en("“A stag knows the wolf’s tracks. Once in your life look at the tracks on the stag.”")
    ],
    tn: [
      en("“A handprint under the table. The claim came from those who served supper.”"),
      en("“Hay covers your tracks. Something sniffs through the floor.”"),
      en("“Your sister is crying. The banshee lends her a mouth.”"),
      en("“Finish the story and the pain returns. Only then can you close your hand.”")
    ],
    cr: {
      wis: { x: en("Jack carries a coal."), why: en("Windows go out behind him.") },
      red: { x: en("Dye their caps as they walk."), why: en("Colour goes first, then cloth.") },
      ban: { x: en("Arrives before mourning."), why: en("Fears missing the last relative.") },
      cus: { x: en("Barks three times."), why: en("No third echo comes.") },
      kel: { x: en("Its mane smells of river."), why: en("The water forgot its course.") },
      fom: { x: en("One eye sees far."), why: en("The horizon draws near.") },
      dul: { x: en("The head under his arm reads names."), why: en("The list shrinks in his hand.") },
      wic: { x: en("Roots pierce his throne."), why: en("The throne takes root in emptiness.") },
      bal: { x: en("Four rings on the lid."), why: en("He alone still sees the hill’s edge.") },
    },
    boss: {
      dul: { before: en("“Whose kin shall I call?”"), after: en("“Hold my head level. I’ll finish.”") },
      wic: { before: en("“How old is my crown?”"), after: en("“Then lift it for a night.”") },
      bal: { before: en("“What did you inherit?”"), after: en("“Your curse did not come from us. Those are her teeth marks.”") },
    },
    clans: [
      { habit: en("Milk in silence."), secret: en("First milk feeds another’s hunger."), person: en("Morna feeds an empty chair.") },
      { habit: en("Sing ancestry backwards."), secret: en("The last line passes sentence."), person: en("Lorcan swallows endings.") },
      { habit: en("Eat off a shield."), secret: en("It stores blows."), person: en("Deirdre listens before battle.") },
    ],
    ev: [
      { w: "cel", i: "cel_9", mg: 1,
        n: en("Jug"), x: en("Milk for one house."), c: [
          [en("Serve guests"), en("Kin eat thin oats."), {"sp": 1, "fl": "cel_one"}],
          [en("Serve kin"), en("Guests wait."), {"heal": 24}],
        ] },
      { w: "cel", i: "cel_10", mg: 1,
        n: en("Rhyme"), x: en("A cruel verse about a judge."), c: [
          [en("Buy"), en("He yields."), {"know": 2, "fl": "cel_two"}],
          [en("Forbid"), en("The trial continues."), {"str": 1, "xp": 4}],
        ] },
      { w: "cel", i: "cel_11", mg: 2,
        n: en("Table"), x: en("A shield hums under a knife."), c: [
          [en("Listen"), en("Miss supper."), {"xp": 8, "fl": "cel_three"}],
          [en("Cover"), en("Guests sit."), {"anc": 6}],
        ] },
      { w: "cel", i: "cel_12", mg: 2,
        n: en("Lodging"), x: en("The wisp wants the stable."), c: [
          [en("Admit"), en("Watch the hay."), {"heal": 15, "fl": "cel_four"}],
          [en("Lend a lamp"), en("Go dark."), {"br": 1}],
        ] },
      { w: "cel", i: "cel_13", mg: 3, q: f => !!(f.cel_one),
        n: en("Pail"), x: en("Guests return a jug of summer."), c: [
          [en("Open"), en("Rye ripens."), {"anc": 6}],
          [en("Save"), en("Keep winter warmth."), {"xp": 11}],
        ] },
      { w: "cel", i: "cel_14", mg: 3, q: f => !!(f.cel_two),
        n: en("Reply"), x: en("The judge leaves a verse about you."), c: [
          [en("Sing"), en("Laughter wins trust."), {"max": 5}],
          [en("Change"), en("Keep dignity."), {"br": 1}],
        ] },
      { w: "cel", i: "cel_15", mg: 4, q: f => !!(f.cel_three),
        n: en("Blow"), x: en("The shield knows a last blow."), c: [
          [en("Return"), en("Break a gate."), {"mx": 1}],
          [en("Keep"), en("Learn defence."), {"anc": 7}],
        ] },
      { w: "cel", i: "cel_16", mg: 5, q: f => !!(f.cel_four),
        n: en("Hot Salt"), x: en("The guest leaves heat in salt."), c: [
          [en("Scatter"), en("Snow melts."), {"anc": 8}],
          [en("Season"), en("Breakfast stays warm."), {"heal": 32}],
        ] },
    ]
  };
}
// Sources and inventions: [Tuan’s story](https://ancienttexts.org/library/celtic/ctexts/tuan.html) gives a hawk in this version. [Second Battle of Mag Tuired](https://celt.ucc.ie/published/T300010.html) gives Balor’s lid. Kelpie, fairy hound and redcaps are overseas visitors from Scottish or Border traditions. The suit and court are fictional.
// All dialogue, family rules and individual encounters were written for RID.
