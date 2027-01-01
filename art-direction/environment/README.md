# Environment art · eight worlds

The first two of the 96 planned sheets are complete. Both are 1536 × 1024 RGBA files with six centred 512 × 512 cells each. The minimum transparent margin is 44 pixels.

- [Japan · Buildings A](../../client/art/environment/jap/01-buildings-a.png) includes a house, a merchant’s hall, an inn, a bathhouse, a forge and a warehouse.
- [Japan · Buildings B](../../client/art/environment/jap/02-buildings-b.png) includes the temple hall, the paper-screen archive, the ferryman’s hut, the noodle stall, the red torii and the wooden watchtower.

## Sheet order

Each region has two sets of buildings, one plant and rock sheet, one props sheet, four continuous ground materials and four battle stages. The second through fifth towns supply the four landmarks. The first town establishes the look of the houses. The grille, paint and weathering change by region while the carving and scale stay consistent.

| World | Architectural detail | Towns II through V |
| --- | --- | --- |
| Japan | Cedar slats, indigo shop curtains, wet tile | Lower Baths, Tengu Port, Seal Court, Six Planks |
| Ukraine | Oak, white clay, paired bread ovens | Pitch Town, Fordmarket, Bellmakers, Pile Island |
| Scandinavia | Tarred beams and frost on turf | White Yards, Prince’s Hall, Windless Bay, Ice Edge |
| Greece | Terracotta and chipped limestone | Nine Wells, Spring Theatre, High Court, Underpeak |
| Egypt | Bundled reeds, mud brick, alabaster | Reed Court, Potters’ Town, City of Scales, East Gate |
| Ireland | Hazel wattle, thatch, thorn arches | Thorn Gate, Town of Mourners, Bards’ Village, High Table |
| Mexico | Lake piers, volcanic rock, lime plaster | Water Garden, House of Paint, Ember Square, High Terrace |
| China | Grey brick, bracket sets and cinnabar | Well Town, Tea Pass, Five Flavours, Upper Wall |

## Working with the catalogue

Run `node art-direction/environment/export.mjs` from the repository root to produce 96 English prompt files under `dist/briefs`. The reviewer can supply a style reference and a separate blockout for the map. The first pass used the existing [lantern painting](../../client/art/lanterns.webp) and a new grey scale guide derived from the specified map camera. The original two named references were unavailable. Use the blockout only for map sprites. The terrain and side-on battles require different projections.

Run `node art-direction/environment/split.mjs jap 01-buildings-a.png` with ImageMagick 7 installed to extract six transparent 512-pixel sprites and their placement data. For the second set use `node art-direction/environment/split.mjs jap 02-buildings-b.png`. The optional third argument is the destination directory. An optional fourth argument selects a candidate source file. The script refuses out-of-bounds art, narrow clearances, nearly empty cells and off-centre sprites. The JSON includes an initial anchor at the centre of the lower edge of the opaque bounds, measured relative to the cell. Adjust that anchor to the structural footings in the map editor if required.

The job index and runtime asset availability are separate. A filename in [plan.json](plan.json) is an art direction. Reference a PNG from a running game only after checking it exists. Map sprites have no ground or cast shadow. Test terrain with nine adjoining copies. Keep the bottom 154 pixels of battle stages free for the dark timber floor and retain the landmark after cropping both sides to a phone viewport.

Run `node --test test/environment.test.mjs` for the plan, town links and shipped PNG header. The alpha margin audit runs during extraction.
