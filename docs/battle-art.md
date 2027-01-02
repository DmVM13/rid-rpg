# Battle paintings

Open **Battle gallery** from the world chooser in the [on-foot build](open-world.md). Select **Scenery** to inspect a painting, **Guardian** to check the edges of the cutout on a checkerboard, or **Duel** to see the local keeper and guardian on a chosen stage. All eight lands are available before starting a family. The gallery reads no progression gates and sends no campaign commands.

## Which scene appears in play?

A road encounter uses the town attached to the creature in `house.enemies`. A story duel takes its site from the fight's act, including a recalled fight. Each of the [eight optional guardians](depths.md#the-eight-guardians) occupies the first site's stage in its own region. In a gallery duel the guardian can stand on any of the five paintings. In a campaign these creatures stay in their own chambers. The first stage doubles as the local town I battlefield.

The regional order is `sla`, `nor`, `gre`, `egy`, `jap`, `cel`, `azt` and `chi`. Sheet coordinates use a top-left origin, in pixels.

| Stage | Left | Top | Width | Height |
| --- | ---: | ---: | ---: | ---: |
| I and guardian | 0 | 0 | 1536 | 1024 |
| II | 0 | 1024 | 768 | 512 |
| III | 768 | 1024 | 768 | 512 |
| IV | 0 | 1536 | 768 | 512 |
| V | 768 | 1536 | 768 | 512 |

## Art files

- `client/art/battles/<region>.webp` holds one opaque 1536 × 2048 sheet per land. Each first painting was generated individually at 1536 × 1024. Paintings II through V come from four 768 × 512 panels per region. The separate owner PNG set exports all five at 1536 × 1024 and records both sizes in its manifest.
- `client/art/depths/guardians.webp` contains eight stationary left-facing illustrations. Each 512 × 512 cell uses alpha. The sheet has four columns and two rows in regional order. The separate owner PNGs use 1024 × 1024 cells and a foot anchor at (512, 972). Apply contact shading only in the composition.
- `client/art/battles/<region>-figures.webp` holds the 3 × 3 local roster at 324 × 324 per cell. Six road creatures precede three story bosses. Both patrols and battles sample the same sheet. Keepers use the house rigs.
- `client/battle.mjs` selects the scene and renders the figures on a logical 1200 × 800 canvas. Keep the bottom edge fixed when cropping. Give the top of the painting room for the life bars and reserve the floor for foot contact. `client/battle.css` places actions beside the painting in landscape and below it in portrait.

## Verification

Run `node tools/travel.mjs --open`, then open `dist/RID-Open-World.html`. Run `node --test test/battle.test.mjs test/overland.test.mjs` to check sheet metadata, framing, site selection, gallery isolation and campaign navigation. Run `npm run check` for the complete offline build.

Before shipping, verify a cold start, a resumed battle and rotation on Android and iOS. Inspect memory pressure on a low-memory handset. The standalone build embeds every compressed sheet, while scene decoding is requested for the active region.
