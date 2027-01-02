# The rooms below town I

A miller has been grinding the same handful of grain for years. A clerk cannot close a page because one traveller had two names. A silent runner is missing from a victory procession. In each of RID’s eight regions a family can settle a small, unfinished piece of local history.

## How to play

Run `node tools/travel.mjs --open`. Choose a family and open **Map**. **Enter the house** routes to the right-hand door at the current settlement. The counter opens the usual market and the host’s table offers a single decision for the entire family. The street portrait remains available for fast trade. The five shops in a region reuse one illustrated room with different props and hosts. Only the marked building has an interior.

Take the host’s gift now or entrust twice the amount to the next heir. The gift is paid on the next successful watch, even if a side branch inherits. A retreat, optional victory or ordinary defeat cannot release it. The journal records waiting gifts. Return to the host’s table to read the local aftermath.

| Town | Take now | Next heir |
| --- | --- | --- |
| I | 1 travel ration | 2 travel rations |
| II | 1 material | 2 materials |
| III | 1 vigour potion | 2 vigour potions |
| IV | 4 silver | 8 silver |
| V | 1 memory ink | 2 memory inks |

The purple map point north of the first town is a descent. Select **Hidden chamber**, approach the arch and descend. Every layout has seven rooms including two side galleries, a witness account, a central bell and a sealed north hall. Follow the blue points, keep both clues, then answer the bell. A wrong answer costs nothing. The rooms can be left and revisited between clues. The map includes a direct exit in addition to the entrance stairs. Both return to the outdoor position where the player went in.

The blue gate south of the first square leads to either adjacent region on a two-way ring. Ukraine, Scandinavia, Greece, Egypt, Japan, Ireland, Mexico and China connect in that order. This is a playable transition between local campaigns. Each land keeps its own family, act, pack and history. A region with a room, battle or succession in progress resumes that scene. The world picker still offers direct access to all eight saves.

## The eight guardians

The eight guardians are original characters for this game. These encounters are separate from the 24 main bosses and their 40 story fights. They leave the current generation alive.

| Region | Place | Guardian | Phase I | Phase II | Break the knot |
| --- | --- | --- | --- | --- | --- |
| Ukraine | The Mill Below the Steps | The Straw Miller | HLEFB | BEHF | Guard → Cut |
| Scandinavia | The Dry Anchorage | Skardi, Last on the Rope | LHVBE | HFEV | Focus → Spell |
| Greece | The Empty Orchestra | The Third Mask | VFLHB | EHBV | Guard → Spell |
| Egypt | The Weigh House | The Weigher of Hours | BHFLV | VHBE | Focus → Cut |
| Japan | The Rain Archive | The Unwritten Messenger | FHBEV | HEVF | Guard → Spell |
| Ireland | The Hollow Table | The Stag of the Last Verse | ELVHB | BFHE | Focus → Cut |
| Mexico | The House of Soles | The Mirror Carrier | VBELH | FEHV | Guard → Cut |
| China | The Office of Returns | The Porcelain Registrar | BEVHF | HVBH | Focus → Spell |

L means quick cut, H heavy blow, V veil, B binding thread, F false retreat and E imitation. Each guardian has 146 life, a base light attack of 11 and a heavy attack of 29. At half life the move sequence restarts in phase II and three charges of the binding appear. The forecast and committed turn use the same combat function. Each duel inherits the active keeper’s equipment, training, bonds and available ancestors.

The first and only victory pays 12 silver and one material. Only that victory spends used supplies. The guardian’s chest then offers a permanent civic choice. Planting a grove provides a travel ration at each subsequent succession. Keeping night lights provides a binding ward instead. The founder is recorded by absolute generation. Visit the new landmark west of the first town square or read the family page to see the result.

## Implementation and checks

- `story/depths.json` supplies names, evidence, options, fight cues, two legacy outcomes and five return scenes per region. Translations can replace the same fields through `locale.chambers`. The answer indices and combat patterns are controlled by `game/depths.mjs`.
- `game/rooms.mjs` carves cell-aligned floors, updates patrol movement and adds outdoor landmarks. The pathfinder uses the same collision grid indoors and out. Unresolved road foes patrol a bounded stretch of walkable ground. Patrols pause near the keeper and while targeted.
- `game/campaign.mjs` validates room actions and grants supplies. `client/roam.mjs` and `client/interior.mjs` check physical distance, handle interaction and render the scene. As with the outdoor client, the local replay log is for offline continuity. Online economy enforcement would require an authoritative server.
- In the `rid.roam.1.` namespace, `inside` stores the outside anchor and entry revision. A coordinate checkpoint is valid during a resumed fight only within that visit. The alternating campaign logs preserve the puzzle, rewards, founder and host decisions even when coordinates are unavailable. Browser file origins differ. Moving or renaming an offline HTML file can change which local saves are visible.
- `client/art/depths` contains two 2 × 2 room sheets, one 4 × 2 guardian sheet and one 4 × 3 prop sheet. The guardians use full-body poses on transparent square cells. See [Battle paintings](battle-art.md) for stage selection, cell sizes and anchors. The eight keepers per family use the existing joint rigs. The older atlas and the standalone Japanese reference omit the new scenes.
- Run `node --test test/depths.test.mjs test/overland.test.mjs test/travel.test.mjs` for movement, first visits, reward limits, recovery and inheritance. Run `npm run check` on the full repository before merging any changes. Verify touch targets, rendering time, memory use, rotation, backgrounding and local saves on real Android and iOS hardware before distribution.
