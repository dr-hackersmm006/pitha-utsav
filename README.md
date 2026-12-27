# পিঠা উৎসব · Pitha Utsav

A 2D cooking and stall-survival game about the Bengali winter pitha festival.
Built for the SRM University-AP Unstop Igniters Club Festival-Based Game Development Challenge (December 2026).

**▶ Play:** `https://YOUR-USERNAME.github.io/pitha-utsav/`

![A busy evening at the stall](docs/screenshots/16-busy-evening.png)

## Overview

You run a bamboo pitha stall at a Bengali winter fair. Customers queue up, order rice-based sweets and lose patience. You prepare, cook and serve every order yourself, then pay rent and bills each night. The stall survives only while it stays solvent.

## Objectives

- Keep the business out of bankruptcy for as many festival years as you can.
- Earn good reviews to draw bigger crowds.
- Introduce players who are new to Bengal to its food, words and festival culture.

## Festival theme

*Pitha* are traditional Bengali delicacies, mostly made from new winter rice, with *gur* (jaggery), *narkel* (coconut) and *dudh* (milk). *Pitha Utsav* is the festival that celebrates them. The game has one festival only, returning every year.

## How to play

1. **Prepare:** choose a recipe, tap or drag ingredients into the bowl, then tap the bowl to mix.
2. **Cook:** tap the ready batch. Act when the timing ring turns green. Early means soft, late means crisp, far too late means burnt.
3. **Serve:** drag a pitha onto a customer's ticket, or tap the ticket. Some ask for a nolen gur drizzle: select the pitha and press *Drizzle* first.
4. **Manage:** buy ingredients, set prices, buy upgrades and read the account book.
5. **Survive:** bills are charged nightly, plus a stall permit at the end of each festival year.

Controls work with mouse or touch. `Esc` pauses.

## Features

- Six recipes: Patishapta, Chitoi Pitha and Bhapa Pitha from the start; Dudh Puli, Gokul Pitha and Malpua unlock as you serve customers.
- Eight customer personalities, including a food critic, a tourist and a VIP guest.
- Patience, tips, star ratings and written reviews.
- Ingredient stock, overnight spoilage, burnt and stale food, low-stock warnings.
- Player-set prices, rent, fuel, maintenance and a financial dashboard.
- Seven upgrade types: extra burners, brass cookware, clay cooler, decoration, longer counter, waiting bench.
- 1-day or 7-day festival editions; progress carries into the next year.
- Animated cook (a green saree with a red border) and customers, festival scenery.
- Original synthesised folk-style music and effects, optional spoken customer lines, volume controls.
- Installable Progressive Web App that works offline after the first visit.
- Progress saved in the browser at the start of each day. No account or server.

## Screenshots

| | |
|---|---|
| ![Main menu](docs/screenshots/01-main-menu.png) | ![Cooking](docs/screenshots/09-cooking.png) |
| ![Recipe book](docs/screenshots/05-recipes.png) | ![Market](docs/screenshots/06-market.png) |
| ![Account book](docs/screenshots/12-accounts.png) | ![Game over](docs/screenshots/17-game-over.png) |

## Technology stack

Phaser 3 (stage and animation) · TypeScript · HTML/CSS (interface) · Web Audio and Web Speech APIs · LocalStorage · service worker and web manifest · Vite · Vitest · Playwright (browser checks).

## Architecture

Rules are plain TypeScript with no DOM or Phaser code, so they can be unit-tested. `game.ts` connects them to the stage, the interface and the audio. See [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md).

```
src/
  main.ts          startup, screen scaling, service worker
  game.ts          day loop and player actions
  data/            recipes, ingredients, customers, upgrades, tuning
  systems/         state and saving, economy, kitchen, customers
  scene/           Phaser stall scene and animation
  art/             code-drawn SVG characters, food and scenery
  audio/           music, effects and voices
  ui/              HUD, stations, menus and panels
tests/             rule tests
tools/             browser play-through checks, icon renderer
public/            manifest, icons, font licence
docs/              architecture and screenshots
.github/workflows/ GitHub Pages deployment
```

## Install, develop, build and run

Requires Node.js 22 or newer.

```bash
npm ci              # install
npm run dev         # development server
npm test            # rule tests
npm run build       # type-check and build into dist/
npm run preview     # run the production build locally
```

Browser checks need Python with Playwright:

```bash
python3 tools/smoke.py http://localhost:4173/                         # with preview running
python3 tools/flows.py http://localhost:5173/ http://localhost:4173/  # with dev and preview running
```

## Deployment

**GitHub Pages:** push to `main`, then choose **Settings → Pages → Source: GitHub Actions**. The workflow tests, builds and publishes.

**Netlify or Vercel:** build command `npm run build`, output folder `dist`.

The build uses relative paths, so it also works from a sub-folder. It must be served over HTTPS (or localhost) to be installable.

**Install as an app:** in Chrome or Edge use *Install app*; on iPhone use *Share → Add to Home Screen*. Play in landscape.

## Credits and licence

See [CREDITS.md](CREDITS.md). Code and original assets are released under the [MIT License](LICENSE).
