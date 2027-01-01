# RID · The lives behind the portraits

[Read the eight family books](cast/README.md) · [Campaign map](../README.md) · [Development order](../CLAUDE.md) · [QA](engineering.md)

## Play one life

Start `dist/RID-Playtest.html` on a fresh local save. Select Kenji’s **Personal quest**, examine the first clue, then travel to Lower Baths. Kenji has made a career of perfect bows. The apprentice he blamed for his mistake has had to live with it. The height of the wick proves which of them missed the bow.

Choose between a public apology and returning the badge. Visit the town journal there to see who now lights the lamps or opens a school. Train *Hundred wicks* and pick the spell bonus. A cut just after a guard improves the following spell. Meet Nao through the Swordsmiths, return to Kenji’s page and accept their household terms, or decline. Take Itsuki as an adult child or a sworn student.

Win the Fox duel, hear Ayame’s question, choose a teacher and open Kenji’s record again. Itsuki can fight his last battle. Inspect the purse and hilt before and afterwards. Ayame still holds both. After eight victories that same branch can send a keeper to carry the blade in the main story.

## What is playable

| Surface | Coverage |
| --- | --- |
| `dist/RID-Playtest.html` | Japanese mobile web reference. Personal stories, training, household agreements, inheritance, town notes and layered player figures. Branch claimants use an emblem. |
| `dist/RID-Atlas.html` | Offline review of all eight regions, 64 illustrated lives, town residents and every regular enemy. Contains spoilers. Change the world, select a face, inspect one layer and turn the joint slider. |
| `game/` + `story/` | Deterministic rules for every house. Tests run all 128 personal quest endings and both routes to succession. |
| Further work | Seven regional campaign interfaces, street encounters as playable events, environmental changes for the new choices, portraits for additional kin, production animation, localisation and device validation. |

Run `npm run check` from the root with Node 20 or later. Rebuild the atlas alone with `node tools/gallery.mjs`. The two HTML files work independently. The atlas reads the writer copy and has no access to the game save.

## Narrative contract

`tools/load.mjs` joins the original acts and `story/houses/<world>.json` as `book.story.house`. Edit those files together with the English [books](cast/README.md). Keep the writer copies off the player-facing map until their reveal conditions hold.

- The first five lives close one cycle. The other three belong to acts I–III of the next. `generation` never wraps. `act` wraps every five watches. Portraits follow the cast order. A ninth keeper with a familiar face has a new identity and no recycled personal confession.
- `birth`, `bio`, `persona`, `secret` and `turningPoint` carry the arc into `quest`. `watch`, `lastBeat` and `death` close it. The first line of `scene` belongs to the next keeper. The dead speak second. On a contested handover, use “The heir” until a choice is confirmed.
- Surface a confession on the first clue or in the memorial. Reserve the final words for succession. Before shipping the Greek and Irish interfaces, mask Melita’s and Ethne’s names in household notes until the relevant third victory. Hold each house’s complete explanation for the fifth victory. Never unlock the eight-house answer by scouting.
- `partner.id` identifies a person. `partner.house` identifies the group that introduces them. Nestor and Melita, Danylo and Palazhka are already married in the story. All other agreements need two willing adults. Joining a clan changes support. Marriage adds no combat multiplier. A child or student can take a pledge independently of marriage.
- `ward.id` persists the chosen branch. The champion in an older memory can use the ward’s class. Only the main watch writes a death record and transfers the weapon. A historical keeper’s `parent` is the previous bearer of the oath. Use `branchOrigin` for family provenance.
- Each town has a merchant, smith, ruler, companion or resident role. A few are earlier or later lives of a keeper. Match by ID. A deputy keeps the counter when the active keeper owns the entry. Preserve the earlier words as a guild record.
- Each of the six ordinary enemies per region has a visible tell, a history, a motive and a return scene. In the Japanese journal, origin opens at II, motive at III and the return note at IV, limited by progress and visited era until the cycle is complete. The return text is a scene brief for future road combat. The original three boss identities per world remain separate.

## Commands and persistence

Always call `command(state, book, {type, rev: state.rev, ...fields})`. Household actions target a string such as `jap.keeper.1`. Teacher and memory selectors use a one-based numeric generation. Start, finish, town and era are one-based. Choice, path, leaf and alliance index are zero-based.

| Action | Accepted fields | Effect |
| --- | --- | --- |
| `invest` | `id` | Once at the first town in the keeper’s era. Opens the secret. |
| `resolve` | `id, choice` | At the second town in that same era. Locks one civic outcome and opens both training branches. |
| `train` | `id, path, leaf` | Select one of four combinations. Free to change between fights. |
| `ally` then `promise` | `index` then `id, accept: true, agreed: true` | Match the introducing house first. Release with `accept: false` before changing that alliance. |
| `pledge` | `id, link` | Use `child`, `student` or `null`. A single adult per household. |
| `seek` | `memory, steward` | The stored ward ID must match the fallen keeper. Uses the ward’s class without the living keeper’s personal technique. |
| `inherit` | `id` and optional `origin` | The teacher is `id`. For generation nine onward choose a previously pledged founder via `origin`. The most recent ward may take over directly. Older lines send adult descendants. Each founder can supply one main-line heir. |

The voluntary actions extend the `rid.watch.1` log. Old runs can continue with no personal training. No authoring data is accepted from an import as a substitute for legal actions. The active choices sit in `personal`. The decisive victory stores `history[i].home` with the outcome, partner, branch, selected technique and conversation. Skipped quests remain unfinished. Replays and losses preserve the household. The receipt must be settled before further play. A branch keeper can still change teacher after succession.

## Combat check

The class is the root. Each of the two named branches pairs one trigger with two possible benefits. The 64 trees have distinct combinations of eight shared triggers and eight shared effects. The 256 leaves are individually addressable. One can be active per fight and it can fire once. Pay fatal costs first. Excess healing and vigour from a personal art convert to shield at one and two points respectively. Class recovery, ordinary guard and other effects cannot generate this overflow. Shield lasts until incoming damage consumes the pool. Increased attack power starts with the next action. The dead teach their class lesson only.

`node balance/house.mjs` reproduces four variants of each of 64 fights. Keep the same teacher, equipment and alliance as the matching untrained journey. No side income. On this revision all 256 variants and controls won under the forecasting policy. It activated 226 choices directly. An alternative opening triggered each of the other 30 in a winning run. The command prints those moves. Fourteen variants finished faster and eight slower than their control under the original policy.

This checks reachability. It leaves a ceiling problem for tuning. Compare first-time players with the forecasting policy before increasing boss strength. Check how often players identify a trigger, whether they use it before a winning blow, and how often they change technique after losing. Include unaided and low-equipment attempts. See [engineering](engineering.md) for the separate 960-case drill.

## Art and rig handoff

Portrait sheets have four columns in reading order. The Japanese sheet also holds a third row for bosses and the hilt. Each `client/art/houses/<world>.json` describes a WebP texture, a 362 × 543 bind canvas, eight figures and the shared back-to-front draw indices. Every figure has a head, chest, coat, two legs, two upper arms, two forearms and two hands. Left and right follow the viewer. The coat is the root.

1. For individual transparent PNG layers run `node tools/cutouts.mjs --split dist/layers` with ImageMagick 7. Regular builds need no image tools. The atlas and playtest use the same `client/rig.mjs` renderer.
2. Read `rect` as x, y, width, height in texture pixels. Place its crop at `origin` on the canvas. Add the local `pivot` to that origin for the joint. Compose parents before children. Flip vertical coordinates once in bottom-left runtimes.
3. Compare the assembled rest pose with the gallery. The Japanese duel uses slight stance changes after actions. The portrait stays visible until the layer sheet decodes. Additional claimants have a family emblem.
4. Each cutout comes from one illustrated view. The overlap is small. Paint hidden anatomy, hems and the backs of sleeves, check weapons, tune pivots and make separate walk, strike, guard and impact clips before release. The slider exists to find seams. Check on a real phone at combat scale.

`test/house.test.mjs` checks identity, ordering, packing, choices, costs, memories, claimants and persistence. `test/gallery.test.mjs` exercises the gallery controls. `test/bundle.test.mjs` exercises the English chapter. The automated UI checks use stand-ins for the browser. They cannot measure touch response, text wrapping or device memory.
