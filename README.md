# Idioms, Literally / 成语成真

A daily browser mini-game. Each round is a Chinese idiom you act out literally in about four seconds, like fishing a needle out of the sea. Then you see how English, French and Spanish say the same thing.

Play: https://idioms-literally.vercel.app/en/ · 中文版 https://idioms-literally.vercel.app/zh/

- 24 microgames, one per idiom
- Daily run of 10 rounds, the same for everyone, with a daily twist: mirror or fast
- Endless mode with a friend score link, an album, and an emoji share grid
- English, 中文, français, español

## How it is built

One TypeScript codebase, no framework, drawn on a single canvas.

- `src/core/` is pure logic with no DOM: seeded RNG, run state machine, the 24 microgames, idiom data in four languages, i18n, share grid, progress.
- `src/render/` draws everything with Canvas 2D.
- `src/platform/` is the only place that touches the host. `web.ts` for browsers, `minigame.ts` for both WeChat and Douyin mini-games.
- `src/shells/` has the two entry points.

```bash
npm install
npm run dev          # http://localhost:5193
npm test             # unit tests, including a bot that must win and lose every microgame
npm run build        # web build plus localized pages, sitemap, robots, privacy
npm run e2e          # Playwright against the build
npm run smoke:mini   # builds build/wechat and build/douyin and runs both in a fake mini-game API
```

Ad and analytics IDs live in `src/config.ts`. They are empty placeholders, so no ad code ships until they are filled in.

Colors come from Radix Colors. Mini-game submission steps are in `docs/minigame-submission.md`.

## License

MIT
