# RID · Economy, launch and fair commerce

This is a production proposal with prototype evidence. Prices, targets, budgets and audience choices are hypotheses. No store account, advertisement, player tracking or payment is active.

## Who will care

Primary audience — people who enjoy turn-based encounters, difficult family decisions and uncovering hidden stories in short sessions. Secondary audience — collectors who want a history for their favourite item. The first acquisition test should distinguish interest in inheritance from interest in folklore.

**Store name to test** — RID · Eight Thresholds

**Short line** — Win the duel. Pass the blade. Call the hero you lost.

**Short description** — A turn-based family saga. Win as one keeper, then play the heir who carries their blade. Revisit the fight through another pair of eyes. Learn why an old enemy offered you a place to hide.

**Current demo qualifier** — Play the five generations of Japan’s Bridge. The larger saga follows eight families. Footage and listings must say which build is available.

### Three cuts for a first creative test

| Cut | 0–3 seconds | 3–9 seconds | 9–15 seconds | Test |
| --- | --- | --- | --- | --- |
| A · The hand | Kenji’s winning cut, his life bar still full | Receipt, Ayame selects Kenji, the parent’s portrait takes its place in the tree | Call. “Your sleeve is caught, Ayame. Let me.” End on both names. | Will the next keeper matter after a win? |
| B · The blade | A seven-owner blade history scrolls to the first hand | The same blade in two fights, two keepers choosing different moves | A seventh name appears. End on the complete history. | Does permanent ownership earn better second-session play? |
| C · The receipt | Buy a receipt for your own shadow | Use paper in the first age and show the paw mark | Return to the court, +5 becomes +11. End before the payer is revealed. | Does discovery bring players back for a real clue? |

Record actual build actions. Use the same storefront, language, duration, platform and audience per comparison. Keep spend and placement comparable. Use original art, legible captions and a silent cut. No simulated loot screens. Never imply that all eight illustrated campaigns are live. Never upload a player’s family names or portrait history into a creative without their explicit choice.

**Screenshot sequence** — family line and cost of victory → Fox’s intention and forecast → handover receipt → a call by name → a port changed by memory. Use 2–5 words per panel. Keep caption text away from live labels. Store art, footage and review still require production.

## Funding progression

The silver ledger is local to the house. A real-money purchase cannot modify it. [Base prices](economy.md) remain the reference. The live client offers an edge, armour, charm, lacquer, tonic, guide coat, clasp, paper and receipt, plus rework and restoration. Rations, wards, stimulants, ink, couriers and random roads are still design data. For this build, road healing and ward rewards become one tonic, experience grants half its number rounded down as temporary life, knowledge shows the next beat, and an ancestor reward strengthens a call. Gifts reset on succession. Persistent flags never reset on era travel.

**One reproducible route.** The table records purchases before that keeper’s fight. No optional income, no potions and no mandatory repeat. From keeper seven onwards the blade has its title.

| Keeper | Orders | Spent | Silver after victory |
| --- | --- | ---: | ---: |
| 1 | Edge | 48 | 82 |
| 2 | Armour and edge +1 | 60 | 127 |
| 3 | Edge +2 and charm | 68 | 194 |
| 4 | One lacquer and edge +3 A | 64 | 295 |
| 5 | One lacquer, armour +1 and +2 | 59 | 441 |
| 6 | Charm +1 and +2 | 50 | 471 |
| 7 | Two lacquer and armour +3 A | 73 | 503 |
| 8 | One lacquer and charm +3 A | 64 | 574 |
| 9 | None | 0 | 739 |
| 10 | None | 0 | 944 |

The old example of 227 remaining after V assumes buying the entire +3 set immediately. The tested route waits for free materials. Both calculations work. No loss, retreat or guest duel consumes a tonic. A +3 sale loses the invested seal. Salvaging returns the seal and three materials. A refit preserves the tier and costs 20. The irreplaceable family hilt cannot be sold.

**Observed surplus.** A player has little reason to spend after generation eight. Do not inflate repair bills. Proposed optional silver projects are a painted lantern for 60, a framed rubbing of the family blade for 100 and a port mural remembering one rescued household for 160. Show the art preview and the exact location before purchase. Each is one purchase per world. These sinks leave 624 on the example route after two cycles. Test which projects people choose without a task reminder. Cut unused ones.

**Catch-up design.** Allow a free undo on an unmodified purchase before changing towns or entering combat. For a mistaken tier-three sale, ask explicitly whether to salvage instead. Keep an always-available stock loadout. Give a tactical hint after two defeats against the same phase. After four, offer an optional practice board with the knot already revealed. Never charge for attempts. Only the free stock setup and no-cost retries currently ship.

## Commerce boundary

**Recommendation for a first test** — the entire core saga can be completed for free. Sell only permanent, direct cosmetic choices. Model willingness to pay before commissioning extra art. If the model does not cover costs, test a separately priced complete edition with a free prologue. Keep the advertised free content available to existing owners. Avoid gacha, paid revives, timed stamina, paid spouses, skip fees, paid clues, interstitials and attendance penalties.

| Prototype product | Illustrative USD | Visible item | Permanent free counterpart |
| --- | ---: | --- | --- |
| `rid.ink.copper` | 1.99 | Copper journal title | Ink title |
| `rid.frame.indigo` | 2.99 | Indigo portrait frame | Brass frame |
| `rid.folio.night` | 4.99 | A night-sky endpaper | Illustrated base page |

The test catalogue in [supporter](../game/supporter.mjs) is disconnected from combat, saves and the client. The example amounts are modelling inputs. Use the platform’s localised quote in a production checkout. No currency bundles. No price is loaded into the story data.

1. A player requests Customise after two handovers. Require an available adapter, no active duel, no pending transfer, no outcome dialog and no quiet-mode restriction. There is no prompt on death, login or defeat.
2. Show the exact cosmetic on the player’s own screen. Include the free appearance, a close action, local price and restore access. A missing quote disables purchasing.
3. Pending and cancelled purchases grant nothing. An interrupted confirmation goes back to pending. Do not charge again as a recovery strategy.
4. An authorised billing service validates the transaction against the platform, applies it once per platform transaction identity and account, then sends the complete owned set with a monotonically increasing revision. The shipped reducer models only this final view. Local saves never establish ownership.
5. Restore requests a new verified snapshot. Duplicate or older snapshots do nothing. Refund revokes the corresponding art and falls back to the free choice. Gear, archives, balances and heroes cannot change. Offline users retain the last valid appearance until reconciliation.
6. Prior to enabling anything, test cancellation, delayed settlement, approval after relaunch, duplicate delivery, refunds, chargebacks, second device, offline restore, account changes and price unavailability in sandbox builds. Review current store and regional requirements when implementing. No live billing is authorised by this brief.

### What would make it viable

Use observed net receipts and actual lifetime cohorts. Do not treat the three catalogue prices as monthly subscriptions.

- Lifetime gross per install = sum across products of purchase probability per install × price.
- Contribution per install = lifetime net receipts per install less acquisition and variable service costs.
- Break-even installs = fixed cost divided by positive contribution per install. Zero or negative contribution has no finite break-even point.

For illustration, if each SKU is purchased by 2%, 1% and 0.5% of installs respectively in the order above, gross revenue is **$0.09465 per install**. At 100,000 installs that is **$9,465 gross**, before platform deductions, refunds, marketing and operating costs. Even an assumed $0.10 paid install would exceed gross receipts at that mix. This scenario argues for testing organic interest, paid-edition demand and production cost before scaling acquisition. The earlier 3% paying $15 every month scenario does not describe this one-time catalogue.

## Measurement plan

The demo exports a local decision log. It sends no events. The following is the proposed analytics contract, subject to a data review before collection. No personal names, free text, payment credentials, ad ID, saved transcripts or device fingerprints. Use a resettable pseudonymous install key only when collection is permitted. Version event schemas, cap the queue and deduplicate by event ID before aggregation.

| Event | When to count once | Additional fields |
| --- | --- | --- |
| `first_open` | First eligible start | build, platform, locale, creative |
| `duel_started` | One attempt actually enters play | world, act, mode, attempt |
| `knot_resolved` | Knot clears | boss, exact pair or three hits, turn |
| `duel_closed` | End or retreat | outcome, turns, last phase, mode |
| `watch_settled` | Victory transaction committed | world, generation, boss, cycle |
| `heir_selected` | Receipt accepted | generation, teacher role |
| `ancestor_called` | First call in the attempt | role, act, mode |
| `margin_read` | First note for this house and act | act, world |
| `town_changed` | New town text first seen | world, option |
| `shop_choice` | Silver transaction committed | SKU, tier, silver before and after |
| `customise_opened` | Voluntary visit | generation, build |
| `ownership_changed` | Verified backend change | SKU, new or revoked, currency bucket |
| `day_active` | One qualifying session per cohort day | day since first open |

All events also carry a schema version, build, session key, ID, timestamp and experiment arm. A combat event never counts a preview as a watch. One account returning five times is still one return. A restored purchase is not new revenue.

### Release decisions

| Gate | Definition and provisional target | If weak |
| --- | --- | --- |
| First comprehension | At least 8 of 10 uncoached testers can explain death, inheritance and the next action | Change the winning turn and receipt before adding more story |
| First win | At least 65% of new players beat the first watch within 24 hours of first open | Inspect drop-off before, inside and after the knot |
| Handover | At least 70% of first winners start their own Act II duel within 24 hours of that win | Show exactly what survived and let the heir use it immediately |
| Call | At least 50% of Act II starters use a call by the end of that act | Make the next move and its effect clearer |
| D1 / D7 / D30 | 30% / 8% / 3% active on the exact calendar day after install, using UTC cohort days | Break down by platform, region, creative and first-keeper outcome |
| Safety | Zero duplicate handovers or lost archives in interruption tests. Any verified paid power or save-loss issue blocks release. | Disable the adapter or revert the build while preserving saves |
| Growth | Compare cost per Act II starter and D7 returner. Spend scales only after net contribution is positive within a declared horizon. | Change the offer, audience or scope before buying more installs |

Use the first 500–1,000 relevant users to discover problems. Use mature cohorts with equal observation windows, report numerator and denominator and include interval estimates. With 500 installs and 40 returns on day seven, the observed 8% has an approximate 95% Wilson interval of 5.9–10.7%. Small differences are inconclusive. Size the next experiment for a prespecified effect. Do not split that discovery group into many small variant cells.
