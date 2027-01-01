// RID | Scandinavia | The Fjord
// English master. The two legacy locale slots both fall back to English.
{
  const en = text => [text, text];
  LORE_NEW.nor = {
    op: [
      en("You brace the mound door with an oar. A bolt drops on the inside too. The dead use good timber."),
      en("You dream of holding a door shut. A night mare sits on your chest. She lays an ear against it and nods."),
      en("A draug points back at the sledge tracks to your brother’s house. The house is gone. The song says your mother bore twins and gives one name."),
      en("Waves break soundlessly. You sing the passenger list. The sail fills only in the gap."),
      en("The Serpent lets go of its tail. Its back rises across the fjord. Sledge tracks cross the scales.")
    ],
    wt: [
      en("“Don’t ask about the end. Or the weather. Same answer at present.”"),
      en("“Forty berths and forty-one oars. Your father would work through his own wake.”"),
      en("The seer asks you to tell the future for once. “Will you find him?”"),
      en("“Don’t put me back. The earth no longer grits between my teeth.”"),
      en("“I saw this ship go down so often. It never occurred to me to count the people who made land.”")
    ],
    tn: [
      en("“Forty dead stand shoulder to shoulder inside. You could take the oar away.”"),
      en("“The mare is listening for knocks beyond the door. Your heart answers in time.”"),
      en("“Your height is scored on the oar. Beside it another set runs a finger higher.”"),
      en("“When your voice breaks, forty mouths under the ice say your uncle’s name.”")
    ],
    cr: {
      drau: { x: en("A corpse pays gold for a seat by the stove."), why: en("The cold has started charging him fingers.") },
      nis: { x: en("Angry house guests demand butter."), why: en("The whole farm now fits in their empty bowl.") },
      mar: { x: en("Her weight steals your breath."), why: en("She needs a heartbeat that still answers.") },
      var: { x: en("A wolf saddled for the dead."), why: en("Its rider weighs less at every bend.") },
      tro: { x: en("Dawn will turn him to stone."), why: en("He wants a rocky shore while there still is one.") },
      jot: { x: en("His breath freezes the sea."), why: en("Even the ice disappears behind him.") },
      hau: { x: en("His crown carries other people’s names."), why: en("He’s running out of hands at the door.") },
      hel: { x: en("It howls at empty dishes."), why: en("Even its belly has stopped growling.") },
      jor: { x: en("Its tail closes the horizon."), why: en("It turns to take the blow on its back.") },
    },
    boss: {
      hau: { before: en("“Put your shoulder to it.”"), after: en("“You can let go. I’ve got it a while longer.”") },
      hel: { before: en("“How many mouths aboard?”"), after: en("“Did you count the ones that don’t eat?”") },
      jor: { before: en("“Look where the tracks begin.”"), after: en("“We were running away.”") },
    },
    clans: [
      { habit: en("They break an oar over a new cradle."), secret: en("Half goes into a bench for the dead."), person: en("Signe builds a bottomless boat.") },
      { habit: en("They eat outside."), secret: en("The first bite goes to the pursuer."), person: en("Ulf fears sleeping without a collar.") },
      { habit: en("They split each dream in two."), secret: en("Nobody is trusted with both halves."), person: en("Ingrid seeks the end of her own dream.") },
    ],
    ev: [
      { w: "nor", i: "nor_9", mg: 1,
        n: en("Pine"), x: en("Signe has the last dry pine."), c: [
          [en("Cut an oar"), en("A cold night ahead."), {"sp": 1, "fl": "nor_one"}],
          [en("Burn it"), en("The rigging dries."), {"heal": 24}],
        ] },
      { w: "nor", i: "nor_10", mg: 1,
        n: en("Dog Bowl"), x: en("Ulf shares his ration with a warg."), c: [
          [en("Feed it"), en("It takes your scent."), {"know": 2, "fl": "nor_two"}],
          [en("Feed the crew"), en("They row longer."), {"str": 1, "xp": 4}],
        ] },
      { w: "nor", i: "nor_11", mg: 2,
        n: en("Blue Yarn"), x: en("Ingrid offers half a storm dream."), c: [
          [en("Weave it into the sail"), en("The cloth grows heavy."), {"xp": 8, "fl": "nor_three"}],
          [en("Give it to fishers"), en("They avoid the storm."), {"anc": 6}],
        ] },
      { w: "nor", i: "nor_12", mg: 2,
        n: en("Copper Ring"), x: en("The anchor needs a link."), c: [
          [en("Use a wedding ring"), en("A vow sinks."), {"heal": 15, "fl": "nor_four"}],
          [en("Shorten the chain"), en("You ground at night."), {"br": 1}],
        ] },
      { w: "nor", i: "nor_13", mg: 3, q: f => !!(f.nor_one),
        n: en("Empty Rowlock"), x: en("The spare oar rows upstream."), c: [
          [en("Let it steer"), en("An old berth appears."), {"anc": 6}],
          [en("Chain it"), en("You keep course but lose speed."), {"xp": 11}],
        ] },
      { w: "nor", i: "nor_14", mg: 3, q: f => !!(f.nor_two),
        n: en("Two Trails"), x: en("The warg tracks both twins."), c: [
          [en("Follow the taller"), en("You recover Halfdan’s belt."), {"max": 5}],
          [en("The shorter"), en("You find the way back."), {"br": 1}],
        ] },
      { w: "nor", i: "nor_15", mg: 4, q: f => !!(f.nor_three),
        n: en("Patch"), x: en("The sail dreams the rest and refuses to leave."), c: [
          [en("Unpick it"), en("Lose a fair wind."), {"mx": 1}],
          [en("Wait"), en("Save rope at the cost of food."), {"anc": 7}],
        ] },
      { w: "nor", i: "nor_16", mg: 5, q: f => !!(f.nor_four),
        n: en("Vow"), x: en("Someone below pulls on the ring."), c: [
          [en("Haul it up"), en("A stranger’s chest surfaces."), {"anc": 8}],
          [en("Pay it out"), en("Someone gains an anchor."), {"heal": 32}],
        ] },
    ]
  };
}
// Sources and inventions: [Baldr’s Dreams](https://wevikings.com/library/baldrs-draumar/standard/) supplies a dead seeress. Gylfaginning supplies the great winters and encircling serpent. Nisse come from later tradition. The ship, clock and wolf lineage are inventions.
// All dialogue, family rules and individual encounters were written for RID.
