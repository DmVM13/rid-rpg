// RID | China | The Wall
// English master. The two legacy locale slots both fall back to English.
{
  const en = text => [text, text];
  LORE_NEW.chi = {
    op: [
      en("Three hundred lights burn. A shadow asks for a second entry. Gratefully it pushes away the extra rice."),
      en("A stranger’s hand writes through yours in dreams. A hopping corpse wedges a folded address under the desk. It stops rocking at last."),
      en("A fox points back along a paved road. Six tea chests came that way yesterday. Today nobody knows why anyone paved a field."),
      en("Strokes fall out of signs by noon. Firecrackers go mute. Your mother’s proverb loses its last word."),
      en("Hundun fills the breach. There’s no face to paint. You sit at an empty desk and put two brushes on it.")
    ],
    wt: [
      en("Meng Po offers the ladle and snatches it back. “Too soon. You’re still angry with your mother.”"),
      en("“Forgetting is served warm. People say thank you. Now they arrive cold.”"),
      en("Meng Po sets six bowls out. “A village sat here. Today there’s nothing even to clear away.”"),
      en("Meng Po counts flavours. Four. Four again. A wedding ring sits on the fifth finger."),
      en("Meng Po empties the pot. “Nobody forgets today. Dictate.” Her writing matches your left hand exactly.")
    ],
    tn: [
      en("“The shadow points to the mark by your name. It’s warning you how your shift ends.”"),
      en("“The address is yours. A shadow occupies your line in the household register.”"),
      en("“Each chest names the fox differently. For five centuries she was your second clerk.”"),
      en("“The surviving stroke on the page starts at the other chair.”")
    ],
    cr: {
      egu: { x: en("A throat like a needle."), why: en("Rice loses flavour.") },
      jia: { x: en("Rigid knees force a hop."), why: en("The graveyard draws near.") },
      shu: { x: en("Catches sleeves."), why: en("The well gave up its last glint.") },
      hul: { x: en("Changes hands more often than skins."), why: en("She’s running out of addresses.") },
      bai: { x: en("Three faces for sale."), why: en("She lost her own fourth face.") },
      niu: { x: en("Presents a pass to the underworld."), why: en("Seal and office have vanished.") },
      nia: { x: en("Appears twice in one year."), why: en("No days remain between feasts.") },
      xia: { x: en("Nine heads spoil the water."), why: en("Poison proves a river remains.") },
      hun: { x: en("Faceless and soft as cloud."), why: en("Shelters the last patch of open space.") },
    },
    boss: {
      nia: { before: en("“What year is this?”"), after: en("“I’ve eaten this date before.”") },
      xia: { before: en("“Which river do you drink from?”"), after: en("“Taste it again tomorrow.”") },
      hun: { before: en("“Will you give me eyes too?”"), after: en("“It cannot bite a name someone else keeps safe.”") },
    },
    clans: [
      { habit: en("Weigh twice."), secret: en("A drawer cures grief by forgetting."), person: en("Lan keeps the key in tea.") },
      { habit: en("Sign bricks."), secret: en("Ancestors hold the wall."), person: en("Hao knows which brick to leave.") },
      { habit: en("Train both hands."), secret: en("The left has its own family tree."), person: en("Yue writes to herself.") },
    ],
    ev: [
      { w: "chi", i: "chi_9", mg: 1,
        n: en("Bitter Key"), x: en("Lan asks you to dry tea."), c: [
          [en("Save leaves"), en("Weaken the dose."), {"sp": 1, "fl": "chi_one"}],
          [en("Boil dry"), en("Recover the key."), {"heal": 24}],
        ] },
      { w: "chi", i: "chi_10", mg: 1,
        n: en("Scaffold"), x: en("Wood for one platform."), c: [
          [en("Masons"), en("Guard below."), {"know": 2, "fl": "chi_two"}],
          [en("Guards"), en("Repairs wait."), {"str": 1, "xp": 4}],
        ] },
      { w: "chi", i: "chi_11", mg: 2,
        n: en("Sleeve"), x: en("Yue writes left-handed on cloth."), c: [
          [en("Keep"), en("Get an address."), {"xp": 8, "fl": "chi_three"}],
          [en("Wash"), en("Avoid suspicion."), {"anc": 6}],
        ] },
      { w: "chi", i: "chi_12", mg: 2,
        n: en("Ladle"), x: en("A bowl is short."), c: [
          [en("Lend yours"), en("Miss supper."), {"heal": 15, "fl": "chi_four"}],
          [en("Queue"), en("Everyone eats late."), {"br": 1}],
        ] },
      { w: "chi", i: "chi_13", mg: 3, q: f => !!(f.chi_one),
        n: en("Leaves"), x: en("A patient’s name underneath."), c: [
          [en("Read"), en("Find a diagnosis."), {"anc": 6}],
          [en("Steep"), en("Keep confidence."), {"xp": 11}],
        ] },
      { w: "chi", i: "chi_14", mg: 3, q: f => !!(f.chi_two),
        n: en("High Signature"), x: en("A letter to heaven."), c: [
          [en("Leave"), en("Clouds bring rain."), {"max": 5}],
          [en("Remove"), en("Save ink."), {"br": 1}],
        ] },
      { w: "chi", i: "chi_15", mg: 4, q: f => !!(f.chi_three),
        n: en("Recipient"), x: en("An older Yue lives there."), c: [
          [en("Deliver"), en("She learns her future."), {"mx": 1}],
          [en("Return"), en("Youth keeps a choice."), {"anc": 7}],
        ] },
      { w: "chi", i: "chi_16", mg: 5, q: f => !!(f.chi_four),
        n: en("Bowl"), x: en("The fifth flavour is written inside."), c: [
          [en("Give Meng Po"), en("She recalls the cook."), {"anc": 8}],
          [en("Keep"), en("An heir can make soup."), {"heal": 32}],
        ] },
    ]
  };
}
// Sources and inventions: [Zhuangzi, chapter 7](https://wuecampus2.uni-wuerzburg.de/moodle/pluginfile.php/2555505/mod_resource/content/1/Zhuangzi%20Excerps.pdf) for Hundun. Classic of Mountains and Seas for Xiangliu. Journey to the West, chapter 27, for White Bone. Meng Po and Nian come from other popular traditions. The second clerk and Meng Po’s marriage are original.
// All dialogue, family rules and individual encounters were written for RID.
