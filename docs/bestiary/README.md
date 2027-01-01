# RID · The other side of the road

> “Easy with the hand. The postman’s in there.”

In Act II the Bone Giant cannot fit across the bridge. The dead have crowded together for so long that the crossing counts them as one traveller. In Act IV a single rib moves out of time with the rest. There is a living man behind it, trying to finish his round.

There are 72 distinct opponents. Six on each road, two recurring bosses per world and a third at the last threshold. Each row opens the illustrated production book for one family. These books contain spoilers.

| World | I and III | II and IV | V |
| --- | --- | --- | --- |
| [Ukraine](sla.md) | Karpo Ocheret | Forest Herdsman | One Beneath the Ford |
| [Scandinavia](nor.md) | Prince of the Mound | Hunger’s Wolf | Midgard Serpent |
| [Greece](gre.md) | Medusa’s Sister | Hydra | Typhon |
| [Egypt](egy.md) | Devourer of Hearts | Nameless Pharaoh | Apep |
| [Japan](jap.md) | Nine-Tailed Fox | Bone Giant | Yamata no Orochi |
| [Ireland](cel.md) | Dullahan | Thorn King | Balor |
| [Mexico](azt.md) | Lord of Mictlan | Obsidian Butterfly | Cipactli |
| [China](chi.md) | Nian | Xiangliu | Hundun |

## Play and review

Run `node tools/bestiary.mjs` at the repository root. Open `dist/RID-Bestiary.html` offline. Choose a world and a character. **Story** shows the motive, dialogue, upcoming gesture and consequences of returning. **Rehearse** starts a local attempt. **Layers** shows the drawing order, pieces, origins and joints. The keepsake ledger and the 40 first-circle victories are session counters. Reloading clears both.

In `dist/RID-Playtest.html` open **Map → People and road journal → Practise this encounter**. Travel between the five towns to find all six encounters. Two share Tengu Port. Boss battles in Japan use the new layer plates. The campaign log and save format stay unchanged. No starting supplies, heirlooms or personal quests are spent in practice.

## Reading the road

Each creature has a motive, a readable action, a line heard by the family, a specific way to offer help and a keepsake. The voice can be a memory. Animators need no lip sync for a wolf or a flame. In story scenes let the gesture precede the caption. On the first visit hold back the explanation until the player intervenes. The full story viewer exposes the writer’s notes.

Start with 22 life and two vigour, up to four. A guard restores two. A cut gives one and deals six. A spell costs two and deals nine. After a guard, answer the tell exactly. That response stops the attack without reducing resolve. On the next turn choose the creature’s peace action or deal twelve damage without retaliation. At turn ten a lingering encounter ends in retreat.

| Tell | Resolve | Incoming | Reply after guard | Pressure |
| --- | ---: | ---: | --- | --- |
| Lunge | 14 | 8 | Cut | Punishes a missed block |
| Glamour | 15 | 5 | Spell | Ordinary cuts deal two |
| Grasp | 16 | 7 | Spell | Drains one vigour on a hit |
| Call | 13 | 6 | Spell | Drains two vigour on a hit |
| Shell | 20 | 6 | Cut | Ordinary cuts deal two |
| Mimic | 16 | 5 | Change attack | Repeating deals two and adds three incoming. The opening copy is a cut |

This is a six-pattern prototype. The 48 personal resolutions have distinct dialogue and actions. A keepsake records the encounter and carries no numerical bonus. Keep these exercises free of farmable material, income and relationship rewards.

## Directing a return

A town selects a road. A generation selects the stakes. Read the first motive before revealing the rematch. At half health the defender speaks a new line and ties a knot. The first two guardians return with altered openings, knots and dialogue. In Act V the extra beat is a visual reveal. Show it after survival is decided. Always show the current answer from `answer(b)`. The encounter prose describes the scene and can outlive a rules change.

The rehearsal uses the same `startDuel` and `advance` as the campaign. The default keeper equips A-branch level-three gear and carries two tonics. From Act II the previous generation teaches and can answer a call. The scene ends at the result. Story relics appear in the book. Active relic commands in the campaign are currently Japanese. Test harder cases separately in `balance/check.mjs`. A successful rehearsal demonstrates a path through the encounter, with no inference about retention or human difficulty.

## Data and art contract

- `story/<id>.json` fixes roster order, town names, acts, boss reasons, rematches and relics. `story/houses/<id>.json` holds the 48 road histories. `story/foes/<id>.json` holds gestures and lines. `tools/foes.mjs` joins the records. The short English lines also come from `lore/<id>.js`.
- Each world has two independent WebP plates under `client/art/foes/`. Portraits form a 3 × 3 sheet of 418-pixel squares. Index 0–5 is a road encounter, 6–8 a guardian. The second plate packs transparent crops. Read its rectangle table from `<id>.json`. The 72 figures use 534 pieces, five to twelve per figure.
- Stable IDs are `<world>.enemy.<code>` or `<world>.boss.<code>`. The short key alone is used in the combat table. A roster slot is zero-based, a town and an act are one-based. The new portrait tile is independent of the legacy Japanese family sheet.
- The shared painter in `client/rig.mjs` reads each figure’s draw order. Draw rectangles at `origin` on a 480 × 480 canvas. Compute a joint as `origin + pivot`. Positive angles rotate clockwise in canvas coordinates. The pose button moves a few joints for review. Use separate clips for production. In `jap.boss.oro`, check all eight neck crops.
- For PNG export run `node tools/split-foes.mjs dist/foe-layers` with ImageMagick 7. The output is one folder per actor, containing a portrait, a bind pose, rig JSON and the individual PNGs. WebP colour may differ from the precompression source archive.
- The portraits and bodies are separate concept paintings. Check visible head count, ornament and silhouette on the same character before final art approval. The crop masks have limited overlap and a single view. Repaint hidden limbs, resolve seams and design action keys before building animation. These original fantasy encounters reinterpret motifs from different traditions. Review the material with regional readers before shipping.

## Regression checks

`node --test test/opponents.test.mjs test/bundle.test.mjs` exercises joins, draw order, overlap, clipping bounds, every peaceful action, the 40 winning rehearsals and the six Japanese exercises. Use `npm run check` for the full suite. The tests run the offline scripts with simulated controls. Review scrolling, decoding cost, visual alignment and touch targets on real devices separately.
