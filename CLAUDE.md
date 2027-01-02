# Start here · RID

You are continuing an original turn-based mobile RPG. The owner’s priority is a production implementation that preserves the family fantasy. Keep repository content and engineering notes in English. Owner-facing progress can be Ukrainian.

Start with [the 64 keepers](docs/cast/README.md), [the 72 opponents](docs/bestiary/README.md) and [household rules, regional spoilers and art handoff](docs/households.md). The eight primary people per house each have a personal quest and two training branches. Secondary heirs can steward memories and take the main oath from generation nine. Protect the distinction between a keeper’s numeric generation and their content ID.

## Free exploration

Use the [on-foot client](docs/open-world.md) for world movement and interaction. Run `node tools/travel.mjs --open`. Read the [interior, gate and guardian rules](docs/depths.md) before changing saves or combat. The eight optional guardians have independent turn patterns, one-time victories and permanent local decisions. The 40 host choices can defer a doubled gift to the next generation. Keep the older node atlas and the Japanese chapter as independently runnable references with separate saves. Run the traversal and campaign tests before changing collision data or the arrival rules.

See [Battle paintings](docs/battle-art.md) for the on-foot gallery, the region and site mapping, the two sprite grids and the combat canvas. Run `node --test test/battle.test.mjs test/overland.test.mjs` when replacing combat artwork.

## Eight-world atlas

Start with [the playable map](docs/world-map.md) for the cross-region client. Open `dist/RID-World-Map.html` after the check. Its map pins, 40 local hosts, 48 rewarding road encounters, five eras per family, memorial choices and ending ring use shared campaign rules. The Japanese animated reference, portrait viewer and bestiary remain independent. The tickets below describe the remaining production goals, including device validation and region-specific systems.

## First ten minutes

1. Inspect the working tree and recent changes. Preserve owner edits. Read [production design](docs/production.md), [engineering](docs/engineering.md), [fair commerce](docs/launch.md) and the [Japanese chapter](docs/jap.md).
2. From the root run `npm run check` with Node 20+. No install step, credentials or backend are needed. Keep the baseline output. Open `dist/RID-Playtest.html` alongside `dist/RID-Atlas.html` and `dist/RID-Bestiary.html`. Review the generated art worklist in `dist/art-manifest.json`.
3. Play a first victory, select Kenji’s lesson, call him as Ayame, replay I, leave a lamp and inspect the changed port. Reload once on the inheritance receipt. Repeat on a small touch viewport. The automated markup tests cannot confirm device behaviour.
4. Start with ticket P0.1 below unless the owner gives another priority. Edit the source under `client/` or `game/`, never just the generated bundle. Finish a working increment, its tests and an evidence note.

## Opponents

Use `tools/foes.mjs` to assemble a world. The [illustrated bestiary](docs/bestiary/README.md) documents the 48 peaceful actions and the 40 boss matches. Each of the 72 records has an independent portrait and a cutout. Keep their 534 parts separate from the 704 keeper parts. Export with `node tools/split-foes.mjs` if you need PNGs. The Japanese road exercises and the standalone bestiary are sandboxed. The map client has separate replay slots and tests for first clears, repeat visits and paid deliveries. Load the current region on demand in a native build.

## Preserve the game

- Eight equal mythologies. Ukraine is one campaign. The Japanese illustration set is a first playable reference. In the full client every family can be selected from the opening map.
- Five decisive victories per cycle. Even a full-health winner dies. A defeat, a future scout or a memory replay must never kill the keeper permanently, charge a retry or award a second inheritance.
- A city and a generation are independent. Preserve the five-town ring, shortcuts, freely revisitable eras, family choices and current-world inventory. Keep the paired bosses in I/III and II/IV. Preserve every fifth-act truth and the [canonical ending](docs/finale.md). Check the world’s source notes before adding mythological claims.
- The household keeps a history of unique people and one persistent weapon hilt. The player gets one teacher and one optional alliance, plus a limited call. Power cannot grow with the raw size of the tree.
- Show actual combat in promos. No paid power, fake urgency, forced ads or real store calls in the reference client. No purchase prompt at the death screen.
- Treat existing tests as behavioural examples. Keep all accepted changes explicit. Where a historical balance table and a live rule differ, the current reducer, the versioned tests and [engineering notes](docs/engineering.md) describe the playable build.

## Delivery queue

| Order | Implement | Evidence of completion |
| --- | --- | --- |
| P0.1 | Device and accessibility pass on the current chapter | Run UI-01 through UI-03, COM-01 and FAM-01 on actual available devices. Fix the viewport, focus, clipping, forecast or persistence defects you see. Record failed and untested cases accurately. |
| P0.2 | Safe checkpoint and recovery | Versioned fixtures, two-slot recovery, explicit validated import, crash and cross-device conflict tests. No duplicate victory or lost receipt. |
| P0.3 | Separate presentation from Japanese content | Move hard-coded words and voice lines into catalogues. Allow a campaign descriptor to select art, language and local interactions. Generic UI must not show Japanese facts in another world. |
| P0.4 | Second distinct campaign | Implement the Egyptian twelve-hour boat route and its three relic actions, test 25 town/era combinations and all five victories. Use only reviewed local art. Keep a labelled development fallback out of release. |
| P1.1 | Remaining six regions | For each, deliver the local exploration mechanic, three active relics, ordinary road encounters, era changes and the family memorial before considering it playable. |
| P1.2 | Branching tree and item ledger | Extend the existing household records with partner and branch art, visual kinship links and a separate item transfer ledger. Preserve past links through migration and reforge. |
| P1.3 | Wider endgame | Connect the eight-house ring to the client. Enable the 3/8/15-stamp cosmetic or story rewards and separate exhibition mode. No mandatory stamp gate. |
| P1.4 | Native delivery | Choose and document a runtime after profiling the reference. Set up reproducible Android and iOS development builds, lifecycle tests, localisation, crash reporting controls and content review. |
| P2 | Commercial experiment | Implement the approved business model only in a sandbox first. Measure actual retention and cost per heir. Verify restore, cancellation, revocation, offline use and isolation of gameplay. |

No native engine has been selected. Preserve the deterministic JavaScript model as a test oracle if porting. Never silently activate billing, publish a build or send telemetry. The code includes the eight-world atlas, the illustrated Japanese chapter, local transcripts, a separate cosmetic contract and the circle of names. It does not include a native storefront release, full regional art, a production backend or player validation.

## On each change

Use a versioned save migration when outcomes change. Add a regression before fixing a defect. Run `npm run check`, inspect the specific journeys touched and report changed files, commands, outcome, remaining risk and the next runnable action. Keep unverified performance, commercial assumptions and missing device evidence explicit.
