# RID · Production design 0.2

**Design promise** — Win the fight, lose the keeper, and make a decision as their heir while you still remember how they fought.

**Status key** — Live means present in the offline Japanese build. Rules means exercised through the shared engine. Proposed means a production ticket with an acceptance condition. Targets are design hypotheses. No player cohort has been measured.

| Player risk | Intervention in this build | Release evidence still needed |
| --- | --- | --- |
| Battles collapse to one button | Visible consequences, six intentions, two phases, knots, role costs, optional house feats | Watch uncoached players explain a turn and beat a rematch with a different tactic |
| Eight interchangeable campaigns | Eight house rules and scars, 24 move sets, eight aftermaths, one illustrated client | Validate two distinct exploration verbs from the table below with text and palette hidden |
| Victory feels like losing everything | A death warning, a receipt, one selected lesson, the inherited blade and the fallen keeper’s voice | Measure voluntary play as heir and the first call |
| Art feels assembled from unrelated packs | Shared woodcut direction, illustrated Japanese sheet, named asset worklist | Review all crops and historical cues at actual size for each new culture |
| Reading interrupts turns | One intent and a forecast. Optional keeper record, journal and field guide | Test with large text, screen reader and a small display |
| Late play is only bigger numbers | Oaths, permanent changes to a past town, cycle cap, seven-owner blade | Test oath variety and the eight-house circle in a multi-world client |
| Grind becomes the only way forward | Free retreat, no repeated prize, set payments and ten-keeper test routes | Confirm normal players can recover from poor purchases |
| Sales interrupt grief | No checkout in the build. Separate cosmetic ownership model | Validate the optional shop, offline ownership, revocation and accessibility in a sandbox |

## The first evening

Use a moving example in usability sessions. Do not read a tutorial to the participant. These are intended beats and time budgets, not observed timings.

| Time | Player action | Visible consequence |
| --- | --- | --- |
| 0–20 s | See Kenji and four blank places. Read the warning about the cost of victory. | The family already has a future. No name form, store or account blocks the fight. |
| 20–90 s | Face the Fox. Compare a cut with a seal. | Both buttons quote enemy damage, net life change and remaining vigour. The Fox’s next intention changes those values. |
| 90–180 s | Break the second phase. | On the first visit a guard followed by a seal cuts the Fox’s knot. The third damaging hit frays it anyway. |
| 180–210 s | See Kenji fall and tap his lesson. | Ayame receives the chest, sword, Fox Print and the right to call him. Kenji’s passive adds two damage to each cut. |
| 210–300 s | Call him in the next fight. | His first words to Ayame concern her caught sleeve. The call takes a turn, absorbs five and deals 31 before encounter modifiers. |
| Next visit | Select Kenji, replay I, read the margin, then visit the ferryman from the Journal. | Two different lights can appear in the port. Neither can undo his death. |

If people stop at the handover, first compare explicitly showing the next portrait and the inherited ability before the winning blow against the current receipt. Do not add a payment offer, a compulsory grind or another explanatory page.

## A turn the player can reason about

Live. Life, vigour, enemy life, next intention, current phase and break condition stay visible. In a duel, **seal** is the UI name for a spell. An artisan seal is a workshop item. A fast turn calls the same pure function as its forecast. There is no critical roll or dodge roll.

| Action | What it buys | Opportunity cost |
| --- | --- | --- |
| Cut | 18 base damage, +1 vigour, interrupts a false retreat | A veil reduces a cut to a third. Repeating a cut into imitation is costly. |
| Seal | 24 base, +6 into a veil and halves that incoming strike | Costs three vigour by default. A guard-to-seal may give up a strong physical counter. |
| Guard | Restore three, take one quarter rounded up, open after heavy | False retreat bypasses it. Several profiles punish consecutive guards. |
| Focus | Restore four, add five protection against a hit. Undo a binding and create an opening. | Gives up the attack and ordinarily takes most incoming damage. |
| Call | A distinct recorded ancestor acts for you. | Costs the turn. One call per fight, or two different ancestors in Ukraine. |
| Tonic | Restore 25, yield the turn | At most two in the battle pouch. Only committed victories consume them. |
| Relic | Once per encounter. Print absorbs nine for one vigour, Slip exposes, Cup uses a tonic for up to 40 and closes the pouch. | Each takes a turn. Only these three Japanese relics have active battle code. |

**Exact order** — validate move and resources → determine house and profile costs → award feat or charm if due → pay life before healing → resolve attack, intent interaction and knot → cap damage at remaining enemy life → heal → surviving opponent acts → clamp vigour to 0–6 → phase transition → victory, defeat or turn cap. The last legal turn can win. The scar resolves only after a victory is committed to the current keeper.

**Two distinct uses of a guard.** A heavy block unlocks a ×1.6 opening. Japan grants a ×1.7 cut after a guard. Using a seal instead can grant a second opening through Second Bow. One path spikes now. The other prepares another turn or breaks a knot. Egypt replaces ×1.6 with ×2. Numbers round once at the attack stage before intent and knot reductions.

| Tell | Consequence if ignored | Response |
| --- | --- | --- |
| Quick cut | Normal pressure | Build vigour or spend it |
| Heavy | Large blow and a local curse in Japan | Guard now, choose how to use the opening |
| Veil | Physical damage falls | Cast through it |
| Binding | Lose two vigour | Focus and seize an opening |
| False retreat | Guard fails | Cut to cancel the hit |
| Imitation | Repeated attack is halved and takes 13 extra incoming | Alternate attacks for +5 and no incoming hit, or guard |

**On the road.** In the Japanese town journal, choose a rehearsal and guard the first gesture. Answer with the indicated attack and choose whether to make peace. The standalone [bestiary](bestiary/README.md) runs all 48 exercises and 40 boss fights. Keep encounters isolated from succession and the economy until a persistent road design has been tested.

**At half enemy life** the next phase starts. A knot halves damage for up to three damaging hits. Finish the indicated pair to bypass the knot, add eight and regain one vigour. The first step can be the move that changed phase. III and IV change both the rhythm and the answer. The full per-boss source is [rules](../game/rules.mjs). The first version’s general advice to guard is superseded when the action forecast or knot asks for a different response.

## A family you can use

Live. The main screen is the family line. The five marks are the current page of the tree. All keepers opens every generation. A portrait leads to the record or fight. An heir has one parent pointer, an optional alliance, a selectable teacher and an item history. A keeper can learn from one ancestor and call a different one. Changing teachers is free. A founder has no call. A living person cannot answer their own call.

| Teacher | Passive | Once called |
| --- | --- | --- |
| Warden | +6 maximum life | 14 damage, 24 protection |
| Duelist | +2 cut | 31 damage, five protection |
| Invoker | +2 seal | 25 damage and two vigour |
| Scout | +7 to a turn-one attack | 21 damage and an opening |
| Singer | +1 starting vigour | 16 damage, three vigour, ten protection |
| Healer | +4 life on first guard | 12 damage and 19 life |
| Hunter | +4 on openings | 24 damage and an opening |
| Daredevil | +3 damage below half | 35 damage at the cost of four life |

The portrait stores its generation, cause, last opponent, named action, alliance, inherited ability, calls made, deeds and blade tier. A death cannot be purchased away. The family hilt always passes on. Only the replaceable edge is sold. The seventh holder changes the blade’s title and leaves combat math intact. After eight portraits the reference reuses an illustration and appends a generation. The numeric owner ID remains unique.

**Households in the reference build.** Each of the first eight lives has a [two-town personal quest](households.md). Its choice persists in the town journal. Either ending unlocks two training branches with two techniques apiece. One technique may fire once per duel. Named partners have their own terms. There are two pre-existing marriages across the eight houses. The other 62 relationships are optional, require mutual consent and give no extra combat stats.

An adult child or sworn student can revisit the mentor’s last fight under their own class. After life eight, a pledged branch can supply an actual keeper once. A family emblem represents these additional claimants. The next interface pass should show partner and ward portraits with distinct links for vows, mentorship and the transfer of the hilt.

**Proposed heirloom turning points.** At owner three let the player name the blade or keep its maker’s name. At five engrave the first owner’s last move. At seven show a rubbing of all hands on the grip. Persist owner, wielder, date in generations, consequential encounter, previous branch and transferral reason in a separate item event stream. Reforging updates the edge without deleting the history. Item names stay local. The UI asks before discarding a tier with invested supplies.

## Eight local games on one map

Each house already has personal gifts, prices, a battle feat and a fork in the first memory. The two middle gameplay columns below are the production designs for the next exploration layer.

| World and live feat | Exploration rule to build | III / IV change and final dilemma | Signature test |
| --- | --- | --- | --- |
| Ukraine · Shelter | Move a ferry lamp between two banks. A lit bank admits travellers, the dark bank reveals prints. | A returning captain now drills replacements. In V choose whose hand takes the second grip. | One trip can identify a coat or guide the herd, revisiting can recover the other lead. |
| Scandinavia · Keel | Three berths carry people, cargo or names. A name has no weight but still takes a bench. | After the thaw a name left ashore becomes a voice guiding a wolf. In V decide what anchors the prow. | Both an empty and a full boat can reach the end, with different witnesses. |
| Greece · Verdict | Seat witnesses in an order. Each hears only the claim immediately before theirs. | In III reverse testimony through the shield. In V decide whose account becomes public. | Two orders expose different contradictions and neither can erase the trial. |
| Egypt · Right weight | Spend twelve boat-hours on crossings and weighings. A landing can surrender cargo for an hour. | The returning pharaoh claims an extra hour under a false name. In V lend the last hour to the birds or the crew. | Missing a landing restarts that leg for free and preserves known testimony. |
| Japan · Second bow | Match a lantern to a reflection. A blank address can be traced in another era. | The Fox returns with the missing addresses. In V decide which road the eighth head releases. | The live prototype already lets a lamp change the port and a receipt cross eras. Add spatial matching next. |
| Ireland · Spare chair | Offer food, shelter or a name to one of three guests. Accepting binds the host to one promise until dawn. | Guests become witnesses. In V the last place at the table belongs to a guest or a cook. | A broken promise opens a trial and never deletes the main quest. |
| Mexico · Two steps | Pass an ember between three bearers. Each leg changes how a route is drawn on the underside of a painting. | A returning bearer reveals a neglected garden. In V choose who draws the last step. | The route you illuminate changes the return procession. No clock charges for pausing. |
| China · Two hands | Stamp one of two ledgers. The other changes when a shadow checks in. | In IV the second writer stops copying. In V decide who keeps the empty chair. | A duplicate name can be protected without merging two people. |

These mechanics and decisions are invented for the game. Keep each culture’s art and vocabulary separate. No cross-world item transfers. Completing five watches exposes one truth. [The circle](../game/archive.mjs) validates eight completed houses and supports all 56 first-house and recipient combinations. Build the final interaction from [the canonical scene](finale.md).

## After the fifth keeper

Live. The next keeper begins immediately after the handover. Return to an ancestor from any earlier page. Try Still Water, Short Wick or Long Shadow on a memory. Each act and oath pair stamps one mark, so a house can earn 15. Repeating it never duplicates an item. Cycle two adds 12% of base enemy life and 7% of base damage. Scaling caps at +36% and +21%. Cycle five starts changing combinations. No daily expiry or attendance requirement.

**Proposed long-term goal.** At three stamps open a woodcut flourish, at eight a recorded conversation between two ancestors and at fifteen an illustrated page showing the saved household. Keep all pages permanently available. The global ending remains available without any stamps. Once the circle closes, allow one ancestor from a different house in a separate exhibition duel. The guest supplies an animation and a voice mapped to an existing call role, with the regular limit. No new statistical tier and no change to the original boss outcome.
