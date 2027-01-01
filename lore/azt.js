// RID | Mexico | The Steps
// English master. The two legacy locale slots both fall back to English.
{
  const en = text => [text, text];
  LORE_NEW.azt = {
    op: [
      en("The fifth sun dims. A painted bat dives into the flame again and again. You cup a hand over the lamp."),
      en("You sew sandals in your sleep. A jaguar lets you rest your aching feet against his flank. At dawn thread clings to his whiskers."),
      en("Star beings sit on the steps and point back. A workshop-sized hole hangs in the sky. Nobody knows why the market keeps a stall vacant."),
      en("Hot wood. Stinging smoke. No fire, no rasp, no song to bring the carriers up."),
      en("Cipactli stirs. Something weightless steps onto its back. Among the carriers you find the eldest, a barefoot cobbler.")
    ],
    wt: [
      en("“Nine levels down and back. No scratches at this end either.”"),
      en("“That’s him. Four paws for the price of two.”"),
      en("The dog lies underneath. “I’ll wait. I’m good at it.”"),
      en("“Yesterday I could say his name.” Xolotl draws a reed with a paw. “Today I have this.”"),
      en("“Ask who made the first pair.” The dog that crossed the underworld fears going under the bench.")
    ],
    tn: [
      en("“Cover the flame and a bat spreads its wings across your palm.”"),
      en("“The shape changer draws your hands on the sole. He dreams it too.”"),
      en("“Xolotl brings breakfast for two each day. Somebody eats the second portion.”"),
      en("“The last line seems empty because the water carriers sing it below.”")
    ],
    cr: {
      cam: { x: en("Bat of the dark house."), why: en("Needs fire to see his shadow.") },
      cha: { x: en("Small keepers of a spring."), why: en("Water and path sink together.") },
      cih: { x: en("Escort the sun west."), why: en("Sunset draws closer daily.") },
      ahu: { x: en("A hand tips its tail."), why: en("Cannot find the lakeshore.") },
      nah: { x: en("Repairs sandals by day."), why: en("His hands look unfamiliar at work.") },
      tzi: { x: en("Stars sit on the lowest step."), why: en("Nothing to hold above.") },
      mic: { x: en("Hosts without end."), why: en("The dead stop arriving.") },
      iti: { x: en("Cuts straps cleanly."), why: en("Frees feet from weightless tracks.") },
      cip: { x: en("Earth rides its back."), why: en("Shakes at a weightless load.") },
    },
    boss: {
      mic: { before: en("“How many steps left?”"), after: en("“Count the one you can’t see.”") },
      iti: { before: en("“Remove your shoes.”"), after: en("“Read the soles.”") },
      cip: { before: en("“Who holds this weight?”"), after: en("“Only someone who is remembered can stop it.”") },
    },
    clans: [
      { habit: en("Release the first eagle."), secret: en("It carries a map."), person: en("Yaretzi waits.") },
      { habit: en("Sort in darkness."), secret: en("Fingers read pictures."), person: en("Nenetl remembers a lost book.") },
      { habit: en("Plant for guests."), secret: en("Sandals lie beneath."), person: en("Icnoyotl leaves the last ear.") },
    ],
    ev: [
      { w: "azt", i: "azt_9", mg: 1,
        n: en("Free Eagle"), x: en("Yaretzi has a letter."), c: [
          [en("Attach"), en("The bird flies low."), {"sp": 1, "fl": "azt_one"}],
          [en("Leave"), en("It beats the storm."), {"heal": 24}],
        ] },
      { w: "azt", i: "azt_10", mg: 1,
        n: en("Feather"), x: en("One turquoise plume."), c: [
          [en("Give Nenetl"), en("The map gains a lake."), {"know": 2, "fl": "azt_two"}],
          [en("Mark the shield"), en("Carriers spot you."), {"str": 1, "xp": 4}],
        ] },
      { w: "azt", i: "azt_11", mg: 2,
        n: en("Maize"), x: en("Guests go hungry."), c: [
          [en("Pick the last ear"), en("Feed all."), {"xp": 8, "fl": "azt_three"}],
          [en("Plant"), en("Assure harvest."), {"anc": 6}],
        ] },
      { w: "azt", i: "azt_12", mg: 2,
        n: en("Strap"), x: en("Xolotl limps."), c: [
          [en("Give yours"), en("Walk barefoot."), {"heal": 15, "fl": "azt_four"}],
          [en("Rest"), en("Lose time."), {"br": 1}],
        ] },
      { w: "azt", i: "azt_13", mg: 3, q: f => !!(f.azt_one),
        n: en("Return Post"), x: en("An empty ring arrives."), c: [
          [en("Wear"), en("See from above."), {"anc": 6}],
          [en("Melt"), en("Mend the awl."), {"xp": 11}],
        ] },
      { w: "azt", i: "azt_14", mg: 3, q: f => !!(f.azt_two),
        n: en("Lake"), x: en("Painted water is wet."), c: [
          [en("Water the dog"), en("The map dries."), {"max": 5}],
          [en("Preserve"), en("Find a boat."), {"br": 1}],
        ] },
      { w: "azt", i: "azt_15", mg: 4, q: f => !!(f.azt_three),
        n: en("Hearth Ash"), x: en("Kernels survive."), c: [
          [en("Sprout"), en("Restore seed."), {"mx": 1}],
          [en("Feed birds"), en("They point east."), {"anc": 7}],
        ] },
      { w: "azt", i: "azt_16", mg: 5, q: f => !!(f.azt_four),
        n: en("Four Paws"), x: en("The strap returns marked."), c: [
          [en("Bind the book"), en("Keep proof."), {"anc": 8}],
          [en("Wear"), en("The dog can find you anywhere."), {"heal": 32}],
        ] },
    ]
  };
}
// Sources and inventions: [Florentine Codex VII, 6v](https://florentinecodex.getty.edu/es/book/7/folio/6v) for Xolotl’s transformations. [UNAM](https://e1.portalacademico.cch.unam.mx/alumno/historiademexico1/unidad2/culturamexica/cosmovisionyreligion) for the Fifth Sun. Camazotz is from the K’iche’ Popol Vuh and appears as a picture from a visiting storyteller. Chaneque vary regionally. The books and cobbler are inventions.
// All dialogue, family rules and individual encounters were written for RID.
