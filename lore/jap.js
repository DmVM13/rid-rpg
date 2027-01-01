// RID | Japan | The Bridge
// English master. The two legacy locale slots both fall back to English.
{
  const en = text => [text, text];
  LORE_NEW.jap = {
    op: [
      en("A hundred lanterns bow. One more goes out. The bridge grows."),
      en("You dream of carrying your shadow on a pole. A kappa offers to swap. From his end you see both banks."),
      en("Ninety lights tonight. A tengu points back to ten jetties. The town insists there have never been boats."),
      en("The bell is struck 108 times. You hear 107. Tuesday vanishes from the page."),
      en("Rain reveals eight roads. Eight heads bend over them. One more strip of paper leads nowhere.")
    ],
    wt: [
      en("“Rain on Tuesday.” Kudan watches you write the last word."),
      en("“On Tuesday rain will fall upwards.” You hold paper beneath the bridge."),
      en("“Asked how many there were yesterday, you’ll give a smaller number.” You hurry to record it."),
      en("Kudan waits for privacy. “Tomorrow you’ll read what I didn’t say.”"),
      en("“My last prophecy is that you will remember me.” Kudan waits to die. For once it wants breakfast.")
    ],
    tn: [
      en("“No hand held the dark lantern. Its shadow is yours.”"),
      en("“The shadow bows to someone under water.”"),
      en("“The smaller number is already underneath in your hand.”"),
      en("“Stack the blank sheets. Brush pressure has left an unfinished road on the bottom one.”")
    ],
    cr: {
      hit: { x: en("A flame the size of a persimmon."), why: en("Its own window is gone.") },
      kap: { x: en("Bows carefully to save its water."), why: en("The river loses the sky.") },
      yur: { x: en("Opens an unaddressed letter."), why: en("The post survives the street.") },
      ten: { x: en("A sword master sweeps with one wing."), why: en("Hides the pupils’ trail.") },
      tsu: { x: en("Weaves dreams."), why: en("The thread shrinks at dawn.") },
      oni: { x: en("Carries a pouch of beans."), why: en("Wants a house still willing to drive him out.") },
      kit: { x: en("An address under every tail."), why: en("No gate looks familiar.") },
      gas: { x: en("Built from unburied bones."), why: en("Roads home quarrel inside it.") },
      oro: { x: en("Eight heads, all awake."), why: en("Eight pairs of eyes seek a shore.") },
    },
    boss: {
      kit: { before: en("“Who got my second bow?”"), after: en("“Count the shadows.”") },
      gas: { before: en("“Are we all here?”"), after: en("“Check every address.”") },
      oro: { before: en("“Who stood beside us?”"), after: en("“There were nine thresholds.”") },
    },
    clans: [
      { habit: en("Quench in rain."), secret: en("Water leaves a bridge plan."), person: en("Ren forges a sword without a point.") },
      { habit: en("Warm a spare cup."), secret: en("Steam shows the guest."), person: en("Sakiko looks away.") },
      { habit: en("Own two pairs of shoes."), secret: en("One walks alone."), person: en("Midori sells other people’s routes.") },
    ],
    ev: [
      { w: "jap", i: "jap_9", mg: 1,
        n: en("Blunt Sword"), x: en("Ren needs a tester."), c: [
          [en("Lend a name"), en("Steel keeps it."), {"sp": 1, "fl": "jap_one"}],
          [en("Pay"), en("The sword stays nameless."), {"heal": 24}],
        ] },
      { w: "jap", i: "jap_10", mg: 1,
        n: en("Cup"), x: en("Sakiko expects a stranger."), c: [
          [en("Heat water"), en("Use the coal."), {"know": 2, "fl": "jap_two"}],
          [en("Leave"), en("Keep the heat."), {"str": 1, "xp": 4}],
        ] },
      { w: "jap", i: "jap_11", mg: 2,
        n: en("Shoes"), x: en("Empty sandals seek a street."), c: [
          [en("Let them pass"), en("Gain tracks."), {"xp": 8, "fl": "jap_three"}],
          [en("Stop them"), en("Gain dry shoes."), {"anc": 6}],
        ] },
      { w: "jap", i: "jap_12", mg: 2,
        n: en("Blank Letter"), x: en("The ghost wants a made-up reply."), c: [
          [en("Write"), en("She knows the hand."), {"heal": 15, "fl": "jap_four"}],
          [en("Decline"), en("Keep the seal."), {"br": 1}],
        ] },
      { w: "jap", i: "jap_13", mg: 3, q: f => !!(f.jap_one),
        n: en("Signature"), x: en("The blade signs passes."), c: [
          [en("Admit boatmen"), en("Gate stays open longer."), {"anc": 6}],
          [en("Erase"), en("Reclaim the name."), {"xp": 11}],
        ] },
      { w: "jap", i: "jap_14", mg: 3, q: f => !!(f.jap_two),
        n: en("Steam"), x: en("A fox in the steam."), c: [
          [en("Invite"), en("Neighbours leave."), {"max": 5}],
          [en("Pour it out"), en("Lose a route."), {"br": 1}],
        ] },
      { w: "jap", i: "jap_15", mg: 4, q: f => !!(f.jap_three),
        n: en("Tracks"), x: en("A trail enters water."), c: [
          [en("Wade"), en("Find a pier."), {"mx": 1}],
          [en("Salt it"), en("Warn others."), {"anc": 7}],
        ] },
      { w: "jap", i: "jap_16", mg: 5, q: f => !!(f.jap_four),
        n: en("Post"), x: en("The ghost delivers replies."), c: [
          [en("Give the map"), en("Letters arrive."), {"anc": 8}],
          [en("Keep it"), en("Lead people out."), {"heal": 32}],
        ] },
    ]
  };
}
// Sources and inventions: Kojiki and [Kokugakuin](https://www2.kokugakuin.ac.jp/ijcc/wp/glossary/def_Y.html) for Orochi. The [night parade](https://www.ndl.go.jp/en/imagebank/theme/100yagyoemaki) and [Kudan](https://www.jstage.jst.go.jp/article/nihonbungaku/54/11/54_KJ00009683185/_article/-char/en) belong to distinct traditions. The bridge and forecast are fictional.
// All dialogue, family rules and individual encounters were written for RID.
