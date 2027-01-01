<a id="shop"></a>

# Shops and workshops

[The playable world map](world-map.md) describes the current road, potion, ink, restoration and combat rules. The table below also includes planned effects.

All prices use silver marks as a common display unit. Merchants handle local currency or barter. Inventories stay in their own worlds.

Town one holds the market, two the equipment shop, three the rare dealer, four the refitter and five the relic restorer. Every shop is reachable from the first act. Stock follows place, regardless of visit order.

| Item | Price | Use | Location |
| --- | --- | --- | --- |
| Ration | 8 | Restore 12 health outside combat or bait a wolf. | Market and inns |
| Tonic | 16 | Restore 25 health. Uses a turn. | Market |
| Stimulant | 12 | +2 vigour up to cap. Uses a turn. | Market |
| Ward | 28 | Cancel the next hostile status once. Family costs still apply. | Market |
| Local material | 9 | One unit for an upgrade in this world. | Artisan |
| Family weapon | 48 | +2 strike. | Artisan |
| Family armour | 42 | +8 maximum health. Equipping does not heal. | Artisan |
| Family charm | 36 | +2 spell damage. | Artisan |
| World special | 22 | One travel tool use per outing. Its local story unlocks a second property at no cost. | Rare dealer |
| Guide Coat | 58 | Replaces armour. +4 health and +1 starting vigour. Caps at +2. | Rare dealer |
| Mirror Clasp | 64 | Replaces charm. See one enemy move one turn earlier per fight. Fixed tier. | Rare dealer |
| Memory Ink | 18 | Replay a discovered scene in town. Walking there is free. | Rare dealer |
| Named charm | 38 | Replaces the standard charm. Investigate its history across two generations for two upgrades. | Town IV |
| Refit | 20 | Change the +3 branch without losing levels. One branch at a time. | Town IV |
| Relic restoration | 24 and 2 materials | Reveals a hint for the city story. The quest is always available. | Town V |

## At the Workshop

Four slots hold one weapon, armour, charm and relic. Bring two consumables per fight. Both are single use. Plain starting gear is free and has no bonuses. Swap out of combat.

| Tier | Step price | Total weapon | Total armour | Total charm |
| --- | --- | --- | --- | --- |
| +0 | Purchase | +2 strike | +8 health | +2 spell |
| +1 | 18 and 1 material | +3 | +12 | +3 |
| +2 | 32 and 2 materials | +4 | +16 | +4 |
| +3 A | 55 and 3 materials plus 1 artisan seal | +6 | +22 | +6 |
| +3 B | Same price | +4 and +6 on the first post-guard strike | +16 and −8 to first incoming hit | +4 and first paid spell costs 1 less |

Guide Coat gains 4 health at each of its two upgrades. Selling refunds half the base price, rounded down. Salvaging instead returns half the materials rounded down and the seal. Only the weapon, armour, coat and regular charm can be sold or salvaged. Relics, the named charm, the travel tool and Mirror Clasp stay in the family.

## A charm with a past

The fourth town sells a named charm for 38. Its first effect works immediately. Instead of a constant spell bonus it triggers once per battle under a specific condition. Curse costs still apply. The charm shares a slot with the standard charm and Mirror Clasp.

Buy the local travel tool for 22 in town three. Buy the two pieces in either order. Bring both to the first town in era I. Investigate the clue for +1, then visit the fourth town in era IV for +2 and the explanation. Visiting as a guest counts. Each value replaces the previous one. Both items together cost 60, with no materials or seals. The family keeps the discoveries.

In Japan the upgraded receipt adds 11 damage to one spell after a guard. Three spells with a regular +2 charm add 12 in total. The receipt rewards a single well-timed attack. Frequent casters favour the regular charm. If you always follow guard with a blade the receipt may never trigger.

## One cycle of trade

Start with 50. Five wins pay 80, 105, 135, 165 and 205, for a total of 740. The wins give 1, 2, 2, 2 and 3 materials. First wins in III, IV and V give one artisan seal each. Payments go to the house chest before succession.

Before the first battle buy a 48 weapon and keep 2, or buy armour and a ration for exactly 50. After I total income is 130. A +1 weapon, armour and a tonic cost 124 with the first free material. Keep 6.

After III total income is 370. A +3 weapon with the sixth material costs 162. Add armour and charm for 78 and two tonics for 32. Keep 98. The full +3 set costs 126 + 315 + 72 for eight extra materials = 513. After V that leaves 227 before healing, carried forward.

The first encounter won per road pays 8. A repeatable courier run between nonadjacent towns with one fight pays 6. Road income is excluded above. Crossing eras never resets a chest, vendor stock or boss reward. Inns restore you for free before setting out.

First victory grants that boss’s relic, usable once per battle. The city use remains available after combat. In III and IV the rematch awards an owner memory instead of a duplicate.

<a id="lab"></a>

# Balance check

> Historical standard-enemy study. [Current boss tests and limitations](engineering.md) use the live turn engine. See [the current purchasing route](launch.md) for prototype stock and prices.

These numbers are a prototype. Each of 64 keepers faces five acts, three heavy attack timings and three tactics for 2,880 deterministic runs. Rates measure scenarios won before the scripted death. They do not predict player success.

Strike deals 18 and restores 1 vigour. Spell deals 24 for 3. Start with 4 of 6. Guard blocks 75% and restores 3. The first heavy lands on turn 2, 3 or 4 and repeats every three turns. The next turn exposes a ×1.6 weakness. Cap 30 turns.

A keeper has a family curse and a technique cost. Strength adds to strikes and spirit to spells. Subtract defence before guarding. Apply marriage and equipment once. Marriage vigour raises the starting reserve up to 6. A normal ancestor call replaces an attack, resets the chain and borrows a recorded ancestor’s move once per fight. The Cossack family can do it twice. A founder with no recorded ancestor has nobody to call.

| Family | Base HP | Wins | Turns |
| --- | --- | --- | --- |
| Cossack Sorcerers | 100 | 81.9% | 7.3 |
| Heirs of the Skald | 102 | 80.0% | 7.0 |
| Demigods of the Pass | 108 | 79.2% | 6.9 |
| Scribes of the Duat | 100 | 81.1% | 6.7 |
| House of the Onmyōji | 104 | 79.7% | 6.8 |
| Children of the Mistletoe | 98 | 81.7% | 7.2 |
| Eagles and Jaguars | 94 | 81.1% | 7.3 |
| Keepers of the Wall | 97 | 80.6% | 6.7 |

| Profile | Wins | Turns |
| --- | --- | --- |
| Warden | 82.2% | 8.0 |
| Duelist | 79.7% | 6.8 |
| Invoker | 82.8% | 6.4 |
| Scout | 79.7% | 6.5 |
| Singer | 80.0% | 7.0 |
| Healer | 80.3% | 7.5 |
| Hunter | 79.4% | 6.7 |
| Daredevil | 81.1% | 7.0 |

| Act | HP | Strike | Heavy | Wins |
| --- | --- | --- | --- | --- |
| I | 108 | 9 | 24 | 100.0% |
| II | 128 | 10 | 27 | 100.0% |
| III | 148 | 11 | 30 | 85.9% |
| IV | 168 | 12 | 33 | 70.1% |
| V | 188 | 13 | 36 | 47.2% |

**Findings.** Tuning narrowed the family spread from 16.1 to 2.7 percentage points. Rush wins 53.9%, regular guard 93.5%, adaptive guard 94.6%. Standard encounters in the first two acts are forgiving. Check early engagement separately. Fewer than half of unaided scenarios win Act V.

**Playtest priorities.** Standard enemy only. Includes family traits, curse and profile costs. Excludes gear, marriages, calls, unique boss phases and later cycles. The Cossack defence lasts the whole test as no ancestor is called. Check double calls and defence, Mexican healing against groups, Chinese spells with gear and Egyptian weakness stacking with Hunter.

Gifts, combat values, fictional settlements, family characters, kinship, dialogue and all quests were created for the game. Traditional names and accounts vary by region.
