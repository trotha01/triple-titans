# Triple Titans

A one-thumb rhythm game prototype — tap the three lanes in time with the beat
to win demons over to your side and keep the crowd hyped. Built with React,
TypeScript, and Tailwind CSS (Vite), with a fully synthesized Web Audio
soundtrack.

## Development

```bash
npm install
npm run dev
```

## Build

```bash
npm run build
npm run preview
```

## Deploying to Netlify

This repo includes a `netlify.toml` with the build command (`npm run build`)
and publish directory (`dist`) already configured, plus an SPA redirect.
Connect the repo in Netlify and it will build and deploy automatically.

## Project structure

- `src/game/monster.ts` — parametric SVG monster/titan generator
- `src/game/audio.ts` — synthesized Web Audio engine (drums, bass, chords, lead)
- `src/game/song.ts` — song structure, chord/melody data, note charts
- `src/game/engine.ts` — the game loop: input judging, scoring, mix mechanic
- `src/game/*.tsx` — React screens (title, gameplay, results)

The original static-HTML prototype is kept for reference at
`reference/triple-titans.html`.
