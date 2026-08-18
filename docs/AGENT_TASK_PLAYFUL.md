# Task: Build a playful personal landing page (single page, no third-party runtime dependencies)

This is a **separate, standalone site** from the professional landing page (own repo, own domain) — informal persona site, not a resume. Different visual language entirely; do not reuse the professional site's design system.

## Goal
A fun, informal one-page site built around games played, books read, and shows liked — with a playful physical/toy-box feel: floating objects (game controllers, books, VHS/DVD cases) drifting around the edges/background that the visitor can interact with (swipe/drag to push away, click repeatedly to trigger a payoff animation). Desktop and mobile friendly.

## Hard constraints
- **No dependency on third-party hosted platforms/subscriptions** — this is the actual constraint: don't build this on or route it through services like Linktree, Notion, Carrd, Framer, etc. The site is fully owned code, in its own repo, deployed to its own domain via Netlify. Using well-established open-source libraries is fine and encouraged where they fit — a physics/animation library (e.g. Matter.js, GSAP), a particle effects helper, Google Fonts, etc. Pick trusted, well-maintained libraries rather than hand-rolling everything from scratch, especially for the floating-object physics and the explosion payoff.
- **Single page.** No routing, no CMS, no backend.
- **Hosting:** static output deployable to Netlify via git-connected CI/CD. A custom domain will be pointed at it separately — no DNS work needed from the agent.
- **Build-time tooling is fine** (bundler, linter, test runner as `devDependencies`), as is any runtime library brought in via npm or CDN, as long as it's a reputable, actively maintained project.
- Respect `prefers-reduced-motion` — the floating objects should settle to a static, non-distracting layout rather than animating when this is set.
- Accessible: visible keyboard focus states, sufficient contrast, semantic HTML, and the floating decorative objects should not interfere with screen readers (decorative/`aria-hidden`) or keyboard navigation of the real content.

## Design direction
Informal, nostalgic-internet, playful — think early-2000s forum/gaming-culture warmth rather than a polished corporate "fun brand" look. The floating controller/book/VHS objects are the signature interactive element — lean into them as toys on a shelf/desk rather than decorative background noise. A physics/animation library is a good fit here for the drift, drag-to-push, and click-to-explode behaviors — no need to hand-roll collision math. Typography and copy should read like a person talking, not a portfolio. One strong point of view on the look (a specific palette, a specific type pairing) rather than generic pastel-gradient "fun site" defaults.

## Content data

**Intro (use verbatim as the opening/hero text):**

> Hello there 👋
> My name is Viktor K, I am using different names online - glukozavr since early 2000s, but also glukozavrius, glukozavrua and others when my original one is occupied. Glukozavr is a fancy word based from gluk, or "ґлюк" in Ukrainian, which can mean different things - from a dream to a hallucination, or a bug in software and games. Combined with a dinosaur to emphasize on the size or amount and to sound a bit cooler. It was in high school when I got called like that by a friend for the first time and I liked it (before that I used Shrek as a nickname, so that kind of an improvement).

**Sections to build (content lists below are a starting point — Viktor will supply fuller game/book/show profiles separately before the agent finalizes copy; leave clearly marked content-injection points, e.g. `<!-- GAMES_LIST -->`, structured as simple data arrays so long lists are easy to drop in):**

1. **Games** — currently playing / anticipating: Tyranny, Metaphor: ReFantazio, SAND: Raiders of Sophie, The Blood of Dawnwalker (highest anticipation). Fuller list to follow — build the section to hold a scannable grid/list of titles, not a fixed count of three or four.
2. **Shows / films** — starting reference points: The Witcher (books + games loved; Netflix show not), Lord of the Rings, Dark, Chernobyl, Blade Runner 2049, Silo, Foundation, The Boys, Severance, 3 Body Problem, The Prestige. Leans toward strong worldbuilding, clever/cunning plots, sci-fi with real ideas, and stories that stick the landing — not big action franchise spectacle. Fuller list to follow.
3. **Books** — placeholder section, list to be supplied separately.
4. **Tabletop / other nerd-adjacent interests (optional small mention, not a full section):** GMs Warhammer Fantasy Roleplay and Vaesen.

**Explicitly excluded from this page (this is the informal/media-taste site, not the professional one):**
- No job title, employer, certifications, or career framing
- No LinkedIn or professional contact — if a contact method is wanted at all, keep it informal (e.g. the "glukozavr" handle itself, or leave contact out entirely for this version)
- No Ukraine-support section or link unless Viktor asks for it here separately

## Repository & tooling requirements
- Deliver a **proper git repository**, not a loose HTML file, structured so it can be connected directly to Netlify for CI/CD.
- `package.json` with at minimum:
  - `dev` — runs a local dev/preview server for debugging
  - `build` — produces the static output ready for deploy (e.g. to `/dist` or `/public`)
  - `test` — runs an automated check suite (HTML validity, an accessibility pass, build-output sanity check)
  - `lint` — formatting/linting checks
- `netlify.toml` at the repo root specifying build command and publish directory.
- Optional but preferred: `.github/workflows/ci.yml` running lint + test + build on push/PR.
- `README.md` covering local setup, running tests, building, and where to drop in the fuller games/books/shows data once supplied.
- Reasonable `.gitignore`.

## Deliverable
- A complete, ready-to-launch git repository per the above — runs locally via `dev`, builds via `build`, testable via `test`.
- Clearly marked content-injection points for the fuller games/books/shows lists Viktor will provide next.
