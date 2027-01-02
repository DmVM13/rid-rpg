# RID · On foot

Run `node tools/travel.mjs --open` from the project root with Node 20+. Open `dist/RID-Open-World.html` in a current browser with JavaScript enabled. The file works offline. The original point-to-point atlas remains available through `node tools/travel.mjs` and uses separate storage.

## First walk

Select Ukraine. Drag in the world, hold the stick, tap a destination, or move with WASD or the arrow keys. Walk to the chest left of the starting square. Approach Khrystia's portrait and inspect the provisions. Read the sign to accept a delivery. Open the map with **M** or the small chart and select a forge in town II. Watch the keeper walk around buildings. Use the controls to take a different route halfway through. The map plots a walking path even for undiscovered settlements. The diamonds turn gold on arrival.

Press **E** when someone or something is in reach. Tap a visible chest, host, sign, foe or arch to approach and interact. Entering an uncleared creature's immediate space opens its encounter. Players can back away or use the peaceful route. Turn-based combat, trading, personal stories and succession use the same simulation as the [atlas](world-map.md).

The five numerals in the full map choose an era without changing the keeper's position. A boss waits beside the arch at the corresponding settlement. A victory on the current watch starts the next keeper at their home square. The previous keeper's stone appears near the arch. Return to it to read the last account or step back into that battle. The stone shows the most recent keeper of that watch. **Family** still has all older portraits. After a replay of watch I, visit the notice board in town I in era I to make a dedication.

## Implementation

- `game/overland.mjs` builds eight deterministic 4224 × 3168 regions. Settlement coordinates use `client/art/maps/layout.json`. A 16-unit collision grid covers buildings, tree trunks, rocks, water and the outer boundary. Both manual movement and destination selection use that grid. A breadth-first search handles distant targets, followed by line-of-sight simplification. Only a new destination triggers a search.
- `client/landscape.mjs` draws terrain once per region. It sorts the visible actors and scenery by depth, fades foreground obstructions, and animates the existing keeper joints. The palette, vegetation, host portraits, architecture, enemies, equipment, story and weather vary by region. The general street layout and interaction rules are shared. Merchants are represented by portraits. Art for individual buildings and scenery comes from the texture sheets in `client/art/field`.
- `client/roam.mjs` manages the camera, input, proximity, discovery, map and modal panels. Field coordinates are stored separately from the replay log, keyed by world and revision. A missing, invalid or stale coordinate falls back to the home square of the recorded town. Only actions that change campaign state enter the command history. Cache rewards can be claimed once per world and site across the entire family line. The field client has its own `rid.roam.1.` namespace.
- The field has five markets, five boards, six encounter sites, five boss sites, eight one-time chests and three bridges per region. There is one active boss site in a selected era. [Doors, world gates and optional guardians](depths.md) add a house in every town and one seven-room dungeon per region. The gate connects the eight maps in a ring. Travelling changes the active family and the region keeps its own pack and history.

## Verification

`node --test test/overland.test.mjs test/depths.test.mjs` checks routes, barriers and bridge decks, one-time rewards, the storage split, walking to shops, changing era, a boss victory and the first ancestral stone in each region. The input harness simulates page controls without an installed browser. Run `npm run check` for the full suite and balance checks. Native device performance, browser memory limits and physical touch accuracy still need measurement. The standalone file embeds all regions, so a native build should stream assets by region.
