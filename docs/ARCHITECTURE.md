# Architecture

## Layers

```mermaid
flowchart TB
  subgraph Control
    main[main.ts] --> game[game.ts]
    game --> actions[actions.ts]
  end
  subgraph Rules["Rules: no DOM, no Phaser"]
    kitchen[systems/kitchen] --> economy[systems/economy]
    customers[systems/customers] --> economy
    economy --> state[systems/state]
  end
  subgraph Presentation
    scene[scene/StallScene]
    ui[ui]
    audio[audio]
    art[art]
  end
  data[(data)]
  Control --> Rules
  Control --> Presentation
  data --> Rules
  art --> scene
  art --> ui
```

The rule layer is the one to protect: it can be tested without a browser. It reads `data/` and
changes a `GameState`; it never draws or plays anything. It reports what happened through return
values, and `game.ts` or `actions.ts` chooses the sound and animation.

The presentation layer also reads a few helpers from the rules (prices, bills) to display them,
and `ui/play.ts` uses the stage's slot positions to line tickets up with guests.

## Modules

| Module | Responsibility | Key exports |
|---|---|---|
| `main.ts` | Load fonts, scale the stage, start Phaser, register the service worker | |
| `game.ts` | Menus flow, day loop, end of day, game over, pause | `Game` |
| `actions.ts` | Turn taps and drags into moves with feedback | `PlayerActions`, `ActionHost` |
| `systems/state` | Shape of a saved game; create, save, load, validate | `GameState`, `newGame` |
| `systems/economy` | Prices, buying, upgrades, bills, spoilage, closing a day | `buy`, `closeDay` |
| `systems/kitchen` | Bowl, ready tray, burners, finished plates, timing | `Kitchen` |
| `systems/customers` | Arrivals, patience, orders, scoring, payment, reviews | `CustomerDesk` |
| `data/` | Recipes, ingredients, guests, upgrades, tuning | `CONFIG`, `RECIPES` |
| `scene/StallScene` | Stage, cook and guest animation | `StallScene` |
| `art/` | SVG strings for characters, food and scenery | |
| `audio/audio` | Synthesised music and effects, speech | `audio` |
| `ui/play` | HUD, tickets, three work stations, hints | `PlayUI` |
| `ui/screens/` | Full-screen panels: menu, new game, shop, books, day | |
| `ui/dom`, `ui/modal`, `ui/icons` | Small DOM helpers, dialog, cached icons | |

`actions.ts` depends on the `ActionHost` interface rather than on the `Game` class, so the two
files do not import each other.

## One frame

```mermaid
sequenceDiagram
  participant G as game.ts
  participant K as Kitchen
  participant C as CustomerDesk
  participant P as Stage, UI, audio
  G->>K: tick(dt)
  K-->>G: ready, burnt, stale
  G->>C: tick(dt, day fraction)
  C-->>G: arrived, departed
  G->>P: sounds, animation, moods
  G->>P: render current state
```

Time stops while any dialog is open. Leaving the browser tab pauses the day.

## One day

1. **Morning:** the state is saved; the player may shop, upgrade and set prices.
2. **Open:** the frame loop above runs for 150 seconds, then up to 40 seconds more to finish
   waiting orders.
3. **Close:** `closeDay` charges bills, applies spoilage, records the ledger and advances the
   calendar. Negative money ends the game.

## State

One serialisable `GameState` object holds money, stock, prices, upgrades, reputation, totals,
30 days of history and 20 reviews. `load()` checks its version and main fields and ignores a
damaged save. Food in progress lives in `Kitchen` and guests in `CustomerDesk`; neither is saved.

## Design decisions

| Decision | Reason | Trade-off |
|---|---|---|
| Phaser for the stage, HTML for controls | Sharp text and reliable touch targets over an animated scene | Two rendering systems to line up |
| Fixed 1280×720 stage, scaled to fit | One layout for every screen | Letterboxing; portrait is not supported |
| SVG art written in code | No external assets; easy to recolour and animate | Art files are long |
| Audio synthesised at runtime | No recordings to license or download | Simple timbres |
| `data/` separate from rules | Add a recipe or guest without touching logic | New vessels still need code |
| Repaint a panel only when its HTML changes | Buttons stay stable under a finger | Builds strings every frame |
| Random source injected into `CustomerDesk` | Tests are repeatable | |
| Service worker generated at build time | The offline file list cannot go stale | Production builds only |

## Extending the game

- **New recipe:** add it to `data/recipes.ts` (and `RecipeId`), draw its icon in `art/food.ts`,
  and give it a starting price through its `price` field.
- **New guest:** add an entry to `data/customers.ts` with a `look` style from `art/people.ts`.
- **New upgrade:** add it to `data/upgrades.ts`, to the defaults in `systems/state.ts`, and apply
  its effect in the relevant system.
- **Balance:** day length, rushes, bills, inflation, arrivals and cooking windows are in
  `data/config.ts`.
