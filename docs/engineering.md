# RID · Engineering handover and release checks

## Reference environment

Node 20 or later, local file output and no runtime dependencies. Tested with Node 24. The reference client uses ordinary buttons, native dialogs and local storage. The build combines reviewed source modules in an explicit order, inlines three WebP files and emits a single HTML. The offline build makes no requests. A native application, platform saves, purchase service, production analytics, accessibility audit and store listing are future work.

| Entry | Contract |
| --- | --- |
| `tools/load.mjs` | Load trusted, checked-in scripts and JSON. Never run downloaded scripts or player uploads as lore. |
| `story/<world>.json` | Stable local identifiers, casts, cities, original turn tells, named items and act outcomes |
| `lore/<world>.js` | Story entries, encounter text, choices and flag predicates. Both old language slots currently contain English. |
| `game/rules.mjs` | Eight profiles, eight calls, 24 clan bonuses, 24 boss rows and knots, eight feat conditions |
| `game/house.mjs` | [Households](households.md), personal training, memory stewards and branch succession |
| `game/road.mjs` and `game/practice.mjs` | Short road actions, peaceful choices and isolated rehearsal loadouts |
| `tools/foes.mjs` and `tools/bestiary.mjs` | Join roster, town lore, voice and art. Compile the standalone offline bestiary. |
| `game/duel.mjs` | `startDuel`, `intent`, `answer`, `canAct`, `advance`. Forecast and commit use the same pure resolver. |
| `reader/route.mjs` and `reader/market.mjs` | Lower-level helpers. They do not enforce an active battle lock. Client writes pass through `command`. |
| `game/campaign.mjs` | One reducer validates revision, world, pending receipt, live battle and reward boundaries |
| `game/archive.mjs` | Eight two-outcome memorials and the cross-house ring. Only the Japanese memorial has a client. |
| `game/session.mjs` | Replayable local action ledger, backup slots, export and stale-tab detection |
| `game/supporter.mjs` | Isolated offer guard and ownership reducer. No real adapter, SKU registration or money. |
| `client/screen.mjs` | Japanese presentation. Expects an injected story, lines and art. Running this file alone is unsupported. |
| `balance/check.mjs` | Current regression matrix, forecast policy and reproducible inventory progression |
| `balance/simulate.py` | Prior encounter study. Keep its findings separate from new boss measurements. |

## Six-turn smoke test

From a clean Japanese save with no shopping or alliance, fight the Fox. Use Cut → Guard → Seal → Focus → Guard → Seal. The receipt should name Ayame, contain the Fox Print and show 130 silver. Choose Kenji as teacher, enter the Bone Giant duel and call him. If the numbers differ, compare the exported log with the engine version before changing the expected result. Use `node tools/inspect.mjs path/to/export.json` to inspect a local replay without modifying it. The inspector reads a decision log, not a trusted payment record.

## State machine

```mermaid
flowchart TD
  A[Family tree] --> B[Travel and trade]
  B --> A
  A --> C[Current duel]
  B --> D[Other era]
  D --> E[Preview or memory]
  E --> B
  C --> F[Defeat or retreat]
  F --> A
  C --> G[Commit one victory]
  G --> H[Pending inheritance]
  H --> I[Select one teacher]
  I --> A
```

The committed victory changes the line and awards the chest before the receipt is rendered. Force-closing on that screen returns to the same receipt. A pending receipt accepts only `inherit`. When a keeper finishes V, the stored next act is I in the next cycle. The portrait history retains the completed V. Calling a previous V through its portrait reads a memory. Traveling to an uncompleted V in a new cycle is a preview.

```js
import {load} from './tools/load.mjs';
import {createGame, command} from './game/campaign.mjs';
const data = load('jap');
let s = createGame(data);
s = command(s, data, {type:'seek', rev:s.rev});
s = command(s, data, {type:'play', key:'cut', rev:s.rev});
```

| Command family | Payload beyond type and rev | Invariant |
| --- | --- | --- |
| `travel` | town 1–5, optional era 1–5 | Adjacent road or same town. The client follows a shortest path on a long journey. |
| `seek` | Optional recorded memory ID and optional scar index | Physical watch needs its own town. Oaths apply only to memories. |
| `play` | key, optional who | Legal resource checks, no duplicate ancestor, at most 26 turns |
| `retreat` / `dismiss` | None | A retreat does not charge the purse. Dismiss never clears inheritance. |
| `inherit` / `teach` | recorded numeric person ID | Only a previous keeper. Never trust a supplied profile. |
| `ally` | index 0–2 or null | One optional clan affects the present keeper only |
| `buy` / `wear` / `upgrade` / `refit` / `recycle` / `restore` | key, branch A or B when required, method sell or salvage | Price and prerequisites come from the domain. No caller-supplied rewards. |
| `choose` / `trail` / `dedicate` | quest id and option, no payload for trail, option for dedication | Conditions and location verified before applying a permanent effect |

### Saves and migration

A local slot holds `{edition,world,rev,steps}`. The revision equals the number of accepted actions. Each step includes the expected prior revision. The serializer alternates two local keys. Replay rejects an unknown edition, invalid index or missing prerequisites. A stale tab is refused before overwriting newer data in ordinary sequential use. This is an offline convenience. It does not guarantee transaction isolation across simultaneous writers.

- Before changing rules, keep a golden replay from every phase, every act and a seven-holder weapon. Replay on the previous resolver and compare a canonical result, then migrate a copy to the new state format. Keep the previous version readable.
- The local reference caps one save at 30,000 actions or four million characters. It has a log export with no import UI. Add small checkpoint snapshots, append-only deltas, explicit load and recovery UX and a visible storage indicator before a public pilot. Never silently discard a character when opening a newer save.
- In a production store use a transaction per action with campaign ID, expected revision, request ID and rule version. Settlement has a unique key for the campaign, world, cycle and act. Atomically write the victory, old keeper, wallet delta, heir and pending receipt. Return the previous result on a repeated request. Require an explicit conflict choice for divergent offline campaigns. Never add the balances together.
- Character IDs are per world. Any global key needs the save ID and world ID too. Keep purchase history separate. No client decision transcript constitutes payment proof.
- Build the next client from data that can be validated before loading. Move the predicates to declarative flag expressions before accepting third-party content. Extract UI strings to keyed catalogues with typed placeholders and native review. An English fallback is not a completed translation. Check length and right-to-left mirroring before enabling a new language.

## Reproducible evidence

`npm run balance` exhaustively enumerates 8 worlds × 8 roles × 5 acts × 3 fixed policies. This is a deterministic comparison across authored scenarios. No randomness, player samples or confidence intervals are implied.

| Play style | Victories | Trials | Mean turns, including losses |
| --- | ---: | ---: | ---: |
| Only cut | 13 | 320 | 6.37 |
| Guard heavy, otherwise cast or cut | 159 | 320 | 8.16 |
| Score legal moves from the visible turn | 308 | 320 | 10.07 |

These unaided trials begin with no teacher, equipment, partner, calls or tonics. The forecasting rule scores damage, net health, energy, openings, preparation and protection. It can still lose. All twelve forecast losses fall in V, six in Greece. This flags concentration in one finale and high early success, not evidence of a fun difficulty curve. The separate inventory script buys from normal income, calls ancestors, takes the last keeper’s lesson and tries an alliance in the second cycle. Regression tests cover ten keepers per house.

### Device test sheet

| ID | Reproduce | Pass condition |
| --- | --- | --- |
| UI-01 | Run 320×568, 360×800, 390×844, 430×932, a tablet and landscape. Repeat at enlarged text and with reduced motion. | No horizontal clipping or overlap. All controls reachable above system insets. |
| UI-02 | Use TalkBack, VoiceOver and keyboard. Open and dismiss every dialog. | Name and purpose, exact forecast, current life and vigour are spoken. Focus returns to a usable control. Colour alone never determines the correct move. |
| UI-03 | Open at first launch with a poor connection, then offline. Lose storage permission. | No network dependency. Storage warning stays legible. Progress export is accessible. |
| COM-01 | Compare displayed and actual cut, seal, focus, guard, tonic, call and relic effects before and after a phase change. | Previews match the committed state, including a fatal self-cost. |
| FAM-01 | Quit during a winning turn, on the receipt, after teaching and during a memory. Reopen each time. | One ancestor, one payout, one legitimate next action. No false death or duplicated relic. |
| MAP-01 | Enter V from I, return to I, later replay I from the tree. | Preview never pays. Memory opens the margin. First watch remains settled. |
| ECO-01 | Buy the receipt and paper in either order. Visit I then IV. Sell or reforge equipment. | No double charges, no stacking, artifact history stays intact. |
| END-01 | Complete V, visit a previous keeper and replay an oath twice. | One stamp per act and oath. The living keeper belongs to the new cycle. |
| REL-01 | Load all eight finished save fixtures in shuffled order. Omit one, then restore it. | Missing completion blocks the ring. A completed ring routes each voice to one other house. |

The automated renderer is a Node harness with stubbed elements. It proves that controls and commands agree. It cannot certify layout, screen-reader output, tap behaviour, frame rate, app lifecycle or the browser’s file-storage policy. The device table remains open until observed.

## Art pipeline

Open `dist/RID-Atlas.html` for the full illustrated cast and layer controls. Run `node tools/cutouts.mjs --split dist/layers` with ImageMagick 7 to unpack 704 PNGs. See [rig import and review](households.md#art-and-rig-handoff).

Build `dist/art-manifest.json`. A queue entry has a stable ID, region, label, brief, status, reference path and zero-based tile. There are 192 requests covering 64 keeper portraits, 48 road encounters, 24 bosses, 40 city scenes, eight weapons and eight panoramas. The 138 prototype entries cover the keepers, all opponents, the Japanese blade and the Japanese panorama. Each keeper has 11 pieces. Opponents share 534 pieces across 72 rigs. See the [opponent art contract](bestiary/README.md#data-and-art-contract). A separate line item is needed for every additional partner, alternate outfit, animation and commercial asset. The current illustrations are AI-generated concept art for an original project. Review anatomy, setting, cultural details and source rights before a commercial release.

- **Shared direction.** Carved contours, visible paper tooth, warm highlights, silhouettes readable on a dim display. Keep titles, buttons, stat labels and idioms in the client. Preserve the same material and value hierarchy across worlds.
- **Japanese sheet.** Four columns by three rows. Tiles 0–7 follow the cast array, 8–10 the older boss references and 11 the blade. The current opponent plates use three columns in each world. Check each face at 44, 72 and 160 pixels. Keep the eyes inside the inner 60% and ornaments outside the gesture targets. Replace one illustration without changing the character ID.
- **Colour and motion.** Ink #09151C, paper #F6EAD3, gold #EFC482, supporting teal #90C9C4 and red #C44426. Always pair a state with a word, shape or icon. A future handover uses a 200 ms fade on the old portrait and a 350 ms tracing of the new edge. Reduced motion substitutes a direct state change.
- **Distinct material cues.** Ukrainian willow and worked brass, Norse sail stitching, Greek voting shards, Egyptian reed and scale, Japanese damp paper, Irish carved yew, central Mexican painted steps and Chinese paired brush marks. Commission and review each set on its own terms.
- **Production budget proposals.** Keep an input response under 100 ms at the 95th percentile, combat feedback within one frame under normal load, and a cold playable screen under three seconds on the selected mid-range test phone. Decode only current art in a native build. Profile peak memory after ten successions. These are targets, not measured results.
