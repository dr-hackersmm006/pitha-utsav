# Contributing

1. Install with `npm ci` and start with `npm run dev`.
2. Keep rules in `src/systems/` free of DOM and Phaser code, and add a test for new rules.
3. Put balance numbers in `src/data/`, not in logic.
4. Run `npm run format`, then `npm run check`, before committing.
5. Only add assets you made or may redistribute, and record them in `CREDITS.md`.

Files use `camelCase.ts`; classes and their scene files use `PascalCase`. Functions and
variables are `camelCase`, types are `PascalCase` and fixed lists are `UPPER_CASE`.
