# RID · Eight Thresholds

“After I die, only call me if you’re in trouble.”

You keep that promise for twenty years.

When the night finally comes, you shout your mother’s name. For a moment, nothing happens. Then a familiar hand turns your face towards the light.

“You’ve gone grey,” she says.

“You haven’t.”

She smiles. “Well. I’ve had less to worry about.”

---

[Read the prologue](docs/prologue.md) · [Meet all 64 keepers](docs/cast/README.md) · [Meet the 72 opponents](docs/bestiary/README.md) · [Browse shops and balance](docs/economy.md) · [Read the ending — spoilers](docs/finale.md)

## Walk the world

Build with `node tools/travel.mjs --open` and launch `dist/RID-Open-World.html` offline. Walk around buildings, leave a trail, cross a bridge, look for supplies and meet a local keeper. Touch a destination or drag to steer. Desktop controls include WASD, the arrow keys, E for interaction and M for the map. [Open-world controls and implementation](docs/open-world.md)

Each of the 40 towns has a marked house. Visit its host to take supplies now or save twice as much for the next heir. In the first town of each land, walk north to investigate a hidden guardian or south to cross into a neighbouring world. [Explore the eight dungeons and their rewards](docs/depths.md)

Open **Battle gallery** on the world chooser to view all 40 battle paintings, eight transparent guardian illustrations and full-body duels without affecting the campaign. [Battle gallery and artwork layout](docs/battle-art.md)

## Explore all eight worlds

Build with `node tools/travel.mjs` and open `dist/RID-World-Map.html` offline. Each region has five freely accessible towns, five eras, hosts, supplies, equipment, quests, road encounters and a separate family record. Turn on **Hosts** or **Roads** for an overlay. [How to play and use the data](docs/world-map.md)

[![Ukraine](client/art/maps/sla.webp)](docs/sla.md)

[Scandinavia](client/art/maps/nor.webp) · [Greece](client/art/maps/gre.webp) · [Egypt](client/art/maps/egy.webp) · [Japan](client/art/maps/jap.webp) · [Ireland](client/art/maps/cel.webp) · [Mexico](client/art/maps/azt.webp) · [China](client/art/maps/chi.webp)

[Start here for implementation](CLAUDE.md) · [Game design](docs/production.md) · [Engineering and QA](docs/engineering.md) · [Launch and monetisation](docs/launch.md)

[Environment art for eight worlds](art-direction/environment/README.md) · [Japan · Buildings A](client/art/environment/jap/01-buildings-a.png) · [Japan · Buildings B](client/art/environment/jap/02-buildings-b.png)

## Play the reference chapter

With Node 20 or newer, run `npm run check` at the repository root. No dependency installation, account or secret is required. Open `dist/RID-Playtest.html` in a modern browser. Reopen the same file in the same browser to resume if local storage is enabled. The decision log can be exported under the information icon.

Choose **Face Nine-Tailed Fox**. Watch the forecast under each move. Guard the heavy strike, then decide whether to cut or cast a seal. After victory choose a teacher. Call the keeper you just lost into the next fight. To return to the first fight, select Kenji’s portrait and **Return to the last fight**.

Open `dist/RID-Atlas.html` for the separate, spoiler-rich art and story viewer. Browse all eight families, inspect the eleven layers of a figure, switch to town records or read a creature’s story. Rebuild with `node tools/gallery.mjs`. For the state model and PNG export see [Households and figures](docs/households.md).

Open `dist/RID-Bestiary.html` for 48 road encounters, 24 guardians and 40 boss rehearsals. Try to end a road encounter peacefully. Look inside a layered figure or switch between the first fight and the rematch. In Japan, go to **Map → People and road journal** to practise the encounters in the current town. [Read the illustrated bestiary and art guide](docs/bestiary/README.md).

The illustrated chapter is the Japanese campaign, including all five watches, two rematches, the first succession into another cycle, family calls, shop purchases and memories. The shared headless rules cover all eight houses. [Balance checks](balance/check.mjs) run the same turn resolver. The art worklist builds to `dist/art-manifest.json`.

## Forty founding lives

In **RID**, a turn-based mobile RPG, you play a family across five generations. In the first act you make a promise. In the second you live with what it cost. By the fifth you may be the only person left who knows what the promise meant.

The five founding lives lead into three more written lives in each house. A keeper can choose a spouse, name an adult child or student and leave behind a personal decision that the next generation can read in town. After eight lives a pledged branch may take the watch.

Each victory at a threshold ends the keeper’s life. The heir starts again with the family’s gifts, its curse and its dead. Call an ancestor into battle, or step into the fight that killed them. From the other side of the field you can see what they missed.

Eight families keep different watches. None knows the others exist. Each has a piece of the same story.

## Where the night begins

| World | Family | Threshold | The first sign |
| --- | --- | --- | --- |
| [Egypt](docs/egy.md) | Scribes of the Duat | The Gate | Twelve hours to bring the sun home. Tonight the ferryman asks you to count them twice. |
| [Scandinavia](docs/nor.md) | Heirs of the Skald | The Fjord | In the third year of winter, someone bars the burial mound from inside. |
| [Japan](docs/jap.md) | House of the Onmyōji | The Bridge | A hundred spirits bow. One lantern stays upright. |
| [Greece](docs/gre.md) | Demigods of the Pass | The Pass | The gods quarrel over who left the Underworld open. A mortal family gets the key. |
| [Ukraine](docs/sla.md) | Cossack Sorcerers | The Ford | As the river climbs the church steps, the priest asks how to spell your name in the burial book. |
| [Ireland](docs/cel.md) | Children of the Mistletoe | The Hill | On Samhain your oath of hospitality brings a headless rider to your door. |
| [Mexico](docs/azt.md) | Eagles and Jaguars | The Steps | The fifth sun weakens. Each time the fire sinks, something climbs another step. |
| [China](docs/chi.md) | Keepers of the Wall | The Wall | A shadow already on the register asks to be written down again. |

## Family memory

A carver cuts another line into a doorpost. A scribe tilts a blank sheet towards the sun. A singer leaves a space for a verse that nobody can finish. The record changes with the family. What you find in its margins can change the way you fight.

After the fifth keeper falls, another generation takes the watch. The next cycle is harder. This time you know whom to call.

## The open map

Each world has five towns and five eras. A town is a place. An act is a generation. Walk the roads in both directions and change era in any town. Meeting a future boss lets you study it. Meeting a defeated one can open a different account of the battle. Only the current keeper’s decisive victory passes the watch to an heir.

## The price of a shadow

A receipt for your own shadow sells for 38 silver marks in Seal Court. Back in Lantern Town, in the first generation, press a sheet of Rain Paper against the receipt. A paw print appears in place of a signature. By the fourth generation the court has found the other copy.

The receipt is a charm. Each discovery improves the first spell you cast after guarding. The whole investigation costs 60 marks, including the paper. Each of the eight worlds has its own item with a past.

## Working with the story

- Each world link above opens a campaign book with its towns, cast, five watches, boss histories, relics, marriage alliances, side stories and sources.
- `lore/` contains the eight gameplay scripts. Supply an empty `LORE_NEW` before loading them. Both text slots currently use English.
- `story/` contains the cast, households, alternate heirs, towns, boss encounters, travel rules and relics. `balance/` holds the numerical prototype.
- [Market and workshop](reader/market.mjs) models purchases, upgrades, refits, relic restoration, recycling and eight charm investigations across time.
- [Travel and succession](reader/route.mjs) implements the story state transitions. [Campaign](game/campaign.mjs) validates transitions and settles outcomes from [duels](game/duel.mjs).
- From the project root run `node --test` with Node 20 or newer. Run `python3 balance/simulate.py` with Python 3.10 or newer to reproduce the earlier 2,880 standard encounters. Those are a historical baseline, separate from the current boss checks.

This is a playable development build. The other seven illustrated clients, native store releases, external payments, player analytics and device certification are still open.
