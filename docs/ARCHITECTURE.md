# Architecture

```
          data/  (recipes, customers, upgrades, tuning)
            |
   systems/ state <- economy <- kitchen, customers     pure rules
            |
         game.ts                                       day loop, input
       /     |      \
  scene/    ui/     audio/                             presentation
    |        |
   art/  <---+                                         generated SVG
```

## Flow of a day
1. **Morning:** the state is saved; the player may shop, upgrade and set prices.
2. **Open:** every frame `Kitchen.tick` advances cooking and freshness, and `CustomerDesk.tick` spawns customers and drains patience.
3. **Serve:** `CustomerDesk.serve` matches a plate to an order. A finished order is scored from food quality, waiting time, temperature, drizzle and price.
4. **Close:** `closeDay` charges bills, applies spoilage, records the ledger and advances the calendar. Negative money ends the game.

## Rendering
The stage is a fixed 1280×720 area scaled to fit any landscape screen. Phaser draws the world. Tickets, stations and menus are HTML on top, so text stays readable and touch targets behave consistently. Panels are repainted only when their content changes.

## State
One serialisable `GameState` object holds money, stock, prices, upgrades, reputation, totals and history. It is stored in LocalStorage and checked on load. Food in progress is not saved; a resumed game starts at that day's morning.

## Tuning
Day length, rush hours, bills and inflation are in `src/data/config.ts`.
