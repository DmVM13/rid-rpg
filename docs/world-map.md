# RID · The eight roads

Run `node tools/travel.mjs` for `dist/RID-World-Map.html` and `node tools/atlas-data.mjs` for `dist/world-map.json`. Both run under Node 20+ with no packages or remote services. The English build is the default. Each command accepts an output path and an optional translation JSON as the second argument. Only use project-maintained translation files. The HTML contains the region artwork and the game code.

The [open-world client](open-world.md) uses the same towns and campaigns with free movement and a separate save history. The controls described below apply to the original atlas.

## One playable route

1. Pick a family and open **Hosts** or **Roads**. Tap a pin for a new town while keeping the current era. The act strip brings you to that act's home town and chooses the corresponding era. A road between two pins shows the logical connection. The trails painted into a backdrop are decorative.
2. Pick up a parcel in town I, visit IV, meet the local opponent and follow **Guard**, the indicated reply and **Peace**. Your purse now holds 64 silver. Try the same encounter again. A cleared encounter pays its eight silver only once. Delivery pays six on completing a road encounter at the destination, even on a return visit.
3. Travel to II, buy the weapon for 48 silver and collect a healing potion for 16 at I. Open **Family** to complete the keeper's personal quest before the boss, then **Act** to fight. The bars and move forecasts use the same turn resolver. The two-drink limit covers both tonic and stimulant. A ward passively stops the first binding drain. A ration adds 12 life to one road encounter. Supplies settle only on a successful encounter and never in a rehearsal.
4. Choose a teacher on the inheritance screen. Select **Family** to replay the first watch. Make a dedication in I during era I, then read the changed account in III during era III or later. Ink can reveal the text of an unread past scene. The memorial still requires a replay.
5. Buy the local tool in III and the named charm in IV. **Pack** links to the clues in I/I and IV/IV. Upgrade gear in II, switch a tier-three branch in IV, or restore a recovered relic in V. The first five victories start a new cycle. After the eight founding campaigns, return to **Worlds** to close the ring of names.

## Implementation and art

- `client/art/maps/layout.json` stores five pin centres per region with top-left origin, in percent of the full 1536 by 1024 painting. Road edges and towns are one-based. IDs stay stable across both languages.
- The 5 by 4 host sheets follow town number, column first. The 6 by 4 item sheets contain the weapon, armour, charm, material, local tool and commissioned charm. The first four rows are Ukraine, Scandinavia, Greece and Egypt. The second set covers Japan, Ireland, Mexico and China. `goods.webp` is a 3 by 2 shared grid. Memory ink uses an inline vector. Each sprite in the manifest has a zero-based column and row.
- `game/atlas.mjs` adds movement, delivery, ink and road encounters to the existing reducer. The atlas uses its own local storage namespace, `rid.map.1.`, and two replay-checked slots per family. Switching regions during a fight leaves that fight suspended. The ending keeps a separate pair of IDs. No synchronisation with the Japanese vertical slice, account or cloud.
- `test/travel.test.mjs` exercises the compiled HTML with a minimal DOM stand-in and the real campaign commands. This covers visible control presence, shop and road flows, the forty successions, visits to past and future acts, town memorials, the ring and reload. It does not exercise native touch targets, browser CSS or device lifecycle events.

## Scope

This atlas is an offline navigation and combat prototype. Travel is node-based. The eight illustrated maps are flattened scenes with clickable markers. The 96 independent environment sheets remain a separate art queue. The Japanese relics have duel actions, while the other seven regions currently use relics for memories and restoration. Local items are wired into the two-clue trail. Bespoke traversal systems, animated fights in this view, native packaging, cross-device saves and real handset QA remain open. The portable build embeds every image at once. Profile and load artwork by region for native delivery.
