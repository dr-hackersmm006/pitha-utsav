# Game design

## Core loop

```mermaid
flowchart LR
  buy[Buy stock and set prices] --> serve[Cook and serve]
  serve --> earn[Money, tips, reviews]
  earn --> bills[Night: bills and spoilage]
  bills --> upgrade[Upgrade]
  upgrade --> buy
```

## Decisions the player makes

| Decision | Upside | Risk |
|---|---|---|
| Buy more milk and coconut | No running out in a rush | Spoils overnight |
| Raise a price | More money per piece | Lower ratings, guests walk away |
| Buy an upgrade | More capacity or better timing | Cash gone and higher nightly maintenance |
| Cook ahead | Faster service | Food turns cold, then stale |
| Start a harder recipe | Higher price | Longer preparation while others wait |

## How a rating is calculated

Stars start at 1. Cooking quality adds up to 2.4 and remaining patience up to 1.6. Cold food
and a missing drizzle each take up to 1.2. Prices above the fair price take more. The critic
deducts 0.8 for anything short of near-perfect. The result is rounded to 1–5 stars, and tips
are paid at 4 stars or more.

Cooking quality per stage is 1 for perfect timing, 0.65 for late and 0.5 for early.

## Difficulty over time

- Guests arrive sooner as days pass and reputation rises.
- Orders grow to several pieces and two dishes.
- Patience bonuses for new players fade.
- Ingredient prices, rent and other bills rise each year.
- Critic and festival visitors appear from day 2, the VIP from day 3.

## Unlocks

| Recipe | Guests served | Vessel |
|---|---|---|
| Patishapta, Chitoi Pitha | 0 | Tawa (griddle) |
| Bhapa Pitha | 0 | Steamer |
| Dudh Puli | 8 | Milk pot |
| Gokul Pitha | 30 | Tawa |
| Malpua | 60 | Tawa |

Exact values are in `src/data/`.
