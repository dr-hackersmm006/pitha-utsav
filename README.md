# পিঠা উৎসব · Pitha Utsav

**Cook Bengali winter sweets, and keep your festival stall solvent.** A 2D cooking and
stall-survival browser game built around Poush Parbon, Bengal's winter harvest festival.

Made for the SRM University-AP Unstop Igniters Club Festival-Based Game Development Challenge
(December 2026).

![Gameplay: an order is prepared, cooked and served](docs/demo.gif)

## Contents

[Overview](#overview) · [Objectives](#objectives) · [Festival concept](#festival-concept) ·
[What makes it different](#what-makes-it-different) · [How to play](#how-to-play) ·
[Features](#features) · [Screenshots](#screenshots) · [Technology](#technology-stack) ·
[Architecture](#architecture) · [Installation](#installation-and-setup) ·
[Testing](#testing) · [Deployment](#deployment) · [Limitations](#known-limitations) ·
[Credits](#credits-and-licence)

## Overview

You are the only cook at a bamboo pitha stall in a Bengali winter fair. Guests queue, order
rice sweets and slowly lose patience. You mix, cook and serve each order yourself. At night the
stall pays rent, fuel and upkeep, and unused milk and coconut start to spoil. The game ends only
when the money runs out, so every festival year is harder than the last.

| | |
|---|---|
| Genre | Cooking and small-business survival |
| Players | One |
| Platform | Desktop and mobile browsers (landscape), installable as a PWA |
| Session | A 1-day festival year takes about 3 minutes, a 7-day year about 20 |
| Controls | Mouse or touch; `Esc` pauses |

## Objectives

- **Player:** stay out of bankruptcy for as many festival years as possible.
- **Player:** earn good reviews, which bring guests sooner.
- **Project:** introduce people who are new to Bengal to its winter food, words and customs.

## Festival concept

*Pitha* are Bengali sweets and snacks built on rice. They are central to **Poush Parbon**, held
at the end of the Bengali month of Poush (mid-January), when new rice and date palm jaggery
(*nolen gur*) are in season. *Pitha Utsav* means "pitha festival".

The tradition shapes the rules, not just the artwork:

| Tradition | Where it appears in the game |
|---|---|
| Rice, coconut, jaggery and milk are the core of pitha | They are the market's ingredients |
| Nolen gur is a prized winter jaggery | Costs the most; guests ask for it as a drizzle |
| Each pitha has its own method | Six recipes with their own mixes, vessels and cooking stages |
| Fresh food is shared hot | Pithas turn cold, then stale |
| Fairs are busy and seasonal | Lunch and evening rushes; the festival returns each year |
| Elders, neighbours and visitors gather | Grandmother, regular, child, student, tourist and more |

[docs/FESTIVAL.md](docs/FESTIVAL.md) describes each dish, the Bengali words used and the sources.

## What makes it different

Timed cooking and queues are familiar from other cooking games. Pitha Utsav adds:

- **A business that can fail.** No level goals or star gates: cash flow decides how long you last.
- **Your own prices.** Charging more earns more per plate but lowers ratings and turns guests away.
- **Perishable stock.** Milk and coconut spoil overnight, so buying too much loses money.
- **Hand-made recipes.** Each pitha is prepared in its real stages, such as crepe batter and
  filling for patishapta, or dough, dumplings and sweet milk for dudh puli.
- **An original look and sound.** Art is SVG written in code, and music is synthesised live.

Design choices and balance numbers are explained in [docs/DESIGN.md](docs/DESIGN.md).

## How to play

1. **Prepare:** choose a recipe, tap or drag ingredients into the bowl, then tap the bowl to mix.
2. **Cook:** tap the ready batch. Act when the timing ring turns green. Early means soft, late
   means crisp, far too late means burnt.
3. **Serve:** drag a pitha onto a guest's ticket, or tap the ticket. For a nolen gur drizzle,
   select the pitha and press **Drizzle** first.
4. **Manage:** between days (or from the top bar) buy ingredients, set prices, buy upgrades and
   read the account book.
5. **Survive:** bills are charged nightly, plus a stall permit at the end of each festival year.

## Features

- Six recipes: Patishapta, Chitoi Pitha and Bhapa Pitha from the start; Dudh Puli, Gokul Pitha
  and Malpua unlock after 8, 30 and 60 served guests.
- Eight guest personalities, including a food critic, a tourist and a VIP.
- Patience, tips, star ratings and written reviews.
- Ingredient stock, spoilage, wasted food and low-stock warnings.
- Rent, fuel, maintenance, inflation and a financial dashboard.
- Seven upgrades: second tawa, second steamer, brass cookware, clay cooler, decoration,
  long counter and waiting bench.
- 1-day or 7-day festival years, with progress carried forward.
- Animated cook and guests, original music and effects, optional spoken lines.
- Works offline after the first visit. Saves in the browser; no account or server.

## Screenshots

| Main menu | Preparing |
|---|---|
| ![Main menu](docs/screenshots/01-main-menu.png) | ![Preparing a batch](docs/screenshots/08-preparing.png) |
| **Cooking** | **Ready to serve** |
| ![Cooking with the timing ring](docs/screenshots/09-cooking.png) | ![Finished pithas on the counter](docs/screenshots/10-ready-to-serve.png) |
| **Recipe book and prices** | **Market** |
| ![Recipe book](docs/screenshots/05-recipes.png) | ![Ingredient market](docs/screenshots/06-market.png) |
| **Upgrades** | **Account book** |
| ![Upgrade shop](docs/screenshots/07-upgrades.png) | ![Account book](docs/screenshots/12-accounts.png) |
| **Busy evening** | **Game over** |
| ![Busy evening with upgrades](docs/screenshots/15-busy-evening.png) | ![Game over summary](docs/screenshots/16-game-over.png) |

More: [name entry](docs/screenshots/02-name.png), [festival length](docs/screenshots/03-duration.png),
[morning plan](docs/screenshots/04-morning.png), [after serving](docs/screenshots/11-served.png),
[pause](docs/screenshots/13-pause.png), [phone layout](docs/screenshots/14-mobile.png).

## Technology stack

| Part | Used for |
|---|---|
| TypeScript | All game code |
| Phaser 3 | Stage, characters and animation |
| HTML and CSS | Tickets, stations, menus and panels |
| Web Audio and Web Speech APIs | Music, effects and guest voices |
| LocalStorage | Saved game and sound settings |
| Service worker and web manifest | Offline play and installation |
| Vite, Vitest, Biome | Build, tests, lint and format |
| Playwright (Python) | Browser play-through, screenshots and demo recording |

## Architecture

Game rules are plain TypeScript with no DOM or Phaser code, so tests can run them directly.
`game.ts` runs the day loop and `actions.ts` turns player input into moves.

```mermaid
flowchart LR
  input[Taps and drags] --> actions[actions.ts]
  actions --> systems[systems: rules and state]
  game[game.ts: day loop] --> systems
  data[data: recipes, guests, tuning] --> systems
  game --> scene[scene: Phaser stage]
  game --> ui[ui: HUD and panels]
  game --> audio[audio]
  art[art: SVG in code] --> scene
  art --> ui
```

```
src/
  main.ts        startup, screen scaling, service worker
  game.ts        day loop, menus flow, end of day
  actions.ts     player moves on the play screen
  data/          recipes, ingredients, guests, upgrades, tuning
  systems/       state and saving, economy, kitchen, guests
  scene/         Phaser stall scene and animation
  art/           code-drawn characters, food and scenery
  audio/         music, effects and voices
  ui/            HUD, stations and full-screen panels (ui/screens/)
tests/           rule tests, one file per system
tools/           browser checks, demo recorder, icon renderer
public/          manifest, icons, font licence
docs/            architecture, design, festival notes, screenshots
.github/         GitHub Pages workflow
```

Module responsibilities, data flow and design decisions are in
[docs/ARCHITECTURE.md](docs/ARCHITECTURE.md).

## Installation and setup

**Prerequisites:** [Node.js](https://nodejs.org) 22 or newer (includes npm), Git and a modern
browser. There are no API keys, environment variables or other configuration.

```bash
git clone <repository-url> pitha-utsav   # or download and unzip the source
cd pitha-utsav
npm ci                                   # install exact locked versions
npm run dev                              # open the printed address, usually http://localhost:5173
```

| Command | Does |
|---|---|
| `npm run dev` | Development server with live reload |
| `npm run build` | Type-check and build into `dist/` |
| `npm run preview` | Serve the production build, usually http://localhost:4173 |
| `npm test` | Rule tests |
| `npm run lint` | Lint and format check |
| `npm run format` | Apply formatting and safe fixes |
| `npm run check` | Lint, test and build |

**Troubleshooting**

- *Blank page after opening `dist/index.html` from disk:* serve it with `npm run preview`.
- *No sound:* browsers start audio only after the first click or tap; also check **Settings**.
- *"Please turn your phone sideways":* the game is landscape only on small screens.
- *Old version still showing:* reload twice so the service worker picks up the new build.

## Testing

`npm test` covers the kitchen, guests, economy and saving.

The optional browser checks need Python 3, Playwright and (for the recorder) Pillow:

```bash
pip install playwright pillow && playwright install chromium
python3 tools/smoke.py http://localhost:4173/                         # preview running
python3 tools/flows.py http://localhost:5173/ http://localhost:4173/  # dev and preview running
python3 tools/record_demo.py http://localhost:4173/                   # preview running
```

`smoke.py` and `flows.py` overwrite the images in `docs/screenshots/`.

## Deployment

- **GitHub Pages:** push to `main`, then choose **Settings → Pages → Source: GitHub Actions**.
  The workflow lints, tests, builds and publishes.
- **Netlify or Vercel:** build command `npm run build`, output folder `dist`.

Paths are relative, so a sub-folder works. Installing as an app needs HTTPS or localhost: use
*Install app* in Chrome or Edge, or *Share → Add to Home Screen* on iPhone.

## Known limitations

- The interface is in English with some Bengali words; there is no full Bengali translation.
- Food in progress is not saved; a resumed game starts at that day's morning.
- Saves stay in one browser.
- Spoken guest lines depend on the voices installed on the device.
- Play is designed for pointer and touch; keyboard support is partial.

## Credits and licence

Fonts, libraries and tools are listed in [CREDITS.md](CREDITS.md). Code and original assets are
released under the [MIT License](LICENSE). The game was developed with the help of the Claude AI
assistant.
