# grzk-website

Viktor's playful, informal personal page — games played, shows watched, books read, and a toy
box of floating things you can push around and pop. Separate from the professional site; this
one is not a resume.

Single-page static site: no backend, no CMS, no routing. Built with [Vite](https://vitejs.dev/) +
TypeScript, physics via [Matter.js](https://brm.io/matter-js/), fonts via Google Fonts. Deploys
to Netlify from this repo.

## Local setup

```bash
npm install
npm run dev
```

Opens a local dev server with hot reload.

## Building

```bash
npm run build
```

Outputs the static site to `dist/`. Preview the production build locally with `npm run preview`.

## Testing

```bash
npm test
```

Runs, in order: a TypeScript typecheck, the production build, an HTML validity check
([html-validate](https://html-validate.org/)) against the built output, an automated
accessibility pass ([pa11y](https://pa11y.org/), WCAG2AA) against the built output, and a Vitest
sanity check that the build produced the expected sections and hashed assets.

Individual checks: `npm run typecheck`, `npm run test:html`, `npm run test:a11y`,
`npm run test:sanity`.

## Linting / formatting

```bash
npm run lint      # ESLint + Prettier check
npm run format     # Prettier --write
```

## Dropping in the fuller content lists

Viktor is supplying fuller games/books/shows lists separately. Each list is a plain data array —
add entries and the corresponding section's grid picks them up automatically, no template changes
needed:

- Games — [src/content/games.ts](src/content/games.ts) (marked `GAMES_LIST`)
- Shows/films — [src/content/shows.ts](src/content/shows.ts) (marked `SHOWS_LIST`)
- Books — [src/content/books.ts](src/content/books.ts) (marked `BOOKS_LIST`, currently empty —
  the books section shows a "list incoming" placeholder until entries are added)

Each entry is `{ title, tag?, note? }`. `tag` renders as a small pill badge (e.g. "most hyped"),
`note` as a dim caption line.

## The floating toy box

`src/floating/floatingObjects.ts` spawns a small set of DOM elements (controller / book / VHS
tape / d20 icons from `src/assets/icons/`) and drives them with a zero-gravity Matter.js world:

- they drift on their own (small continuous random force + air friction to settle the motion)
- a gentle sideways force keeps them out of the main reading column so they live in the page
  margins rather than on top of text
- drag pushes them around (Matter's `MouseConstraint`, works with touch too)
- 4 taps/clicks on one triggers a small "pop" + particle burst, then it respawns at a new edge
  position

When `prefers-reduced-motion: reduce` is set, none of the above runs — the objects render once in
a static row above the page instead, and repeated interaction with them is just an instant visual
acknowledgement rather than an animation.

## Deployment

`netlify.toml` at the repo root points Netlify at `npm run build` / `dist`. Connect the repo in
Netlify and it builds on every push; no separate config needed. Pointing a custom domain at the
site is a manual step outside this repo.

## Repo layout

```
index.html                   entry HTML — sections + content-injection markers
src/
  main.ts                    wires content rendering + floating objects together
  style.css                  all styles (palette, type, layout, floating-object states)
  content/
    games.ts, shows.ts, books.ts   content data arrays
    render.ts                 renders the data arrays into the page
  floating/
    floatingObjects.ts        Matter.js toy-box behavior
  assets/icons/                inline SVG icons used by the floating objects
tests/
  build-sanity.test.ts        Vitest check on the built dist/ output
docs/
  AGENT_TASK_PLAYFUL.md       original build brief
```
