# RID · Eight Thresholds

“After I die, only call me if you’re in trouble.”

You keep that promise for twenty years.

When the night finally comes, you shout your mother’s name. For a moment, nothing happens. Then a familiar hand turns your face towards the light.

“You’ve gone grey,” she says.

“You haven’t.”

She smiles. “Well. I’ve had less to worry about.”

---

[Read the prologue](docs/prologue.md) · [Browse shops and balance](docs/economy.md) · [Read the ending — spoilers](docs/finale.md)

## Forty lives

In **RID**, a turn-based mobile RPG, you play a family across five generations. In the first act you make a promise. In the second you live with what it cost. By the fifth you may be the only person left who knows what the promise meant.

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
- `story/` contains the cast, room for alternate heirs, towns, boss encounters, travel rules and relics. `balance/` holds the numerical prototype.
- [Market and workshop](reader/market.mjs) models purchases, upgrades, refits, relic restoration, recycling and eight charm investigations across time.
- [Travel and succession](reader/route.mjs) implements the story state transitions. Combat outcomes come from the host game.
- From the project root run `node --test` with Node 20 or newer. Run `python3 balance/simulate.py` with Python 3.10 or newer to reproduce the 2,880 standard encounters.

This repository contains the story, game data and rule prototypes for the mobile RPG. Its artwork, client and production combat system are outside this edition.
