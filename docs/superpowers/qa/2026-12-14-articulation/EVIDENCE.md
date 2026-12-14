# Evidence: articulation exercises (spec 006)

**Date:** 2026-12-14
**Change:** per-letter "Как говорить" screen (`#/sound/<буква>`) and articulation warm-up screen (`#/exercises`).
**Spec:** `specs/006-articulation-exercises.md` (DG-09 accepted 2026-12-14).

## What was tested

- Unit tests: `npx vitest run` (articulation data, router routes, plus existing suites).
- Type safety: `npm run typecheck` (`tsc --noEmit`).
- Production build: `npm run build` (`tsc --noEmit && vite build`).
- Live UI: `docs/superpowers/qa/articulation-qa.cjs` drives the running dev server (http://localhost:5180) with Playwright at 393x852 and 360x800. It powers the phone on, opens a letter view, opens the sound screen, advances to the next letter, opens a soft-sign sound screen, and opens/expands the warm-up screen.

## What was observed

- Unit tests: 7 files, 63 tests passed (articulation: 8, router: 8, content: 25, others: 22).
- Typecheck: no errors.
- Build: success, 50 modules transformed, JS 202.60 kB (gzip 63.49 kB).
- Live UI at 393x852 and 360x800:
  - Home shows the "Разминка для язычка" button.
  - Letter view shows the "Как говорить" button.
  - Sound screen for `а`: heading `Звук [а]` present; "Предыдущая буква" disabled (first letter), "Следующая буква" enabled.
  - Sound screen for `б` reached via next: heading `Звук [б] / [б']` present.
  - Sound screen for `ь`: heading `Звук без звука` present (no crash for silent sign).
  - Warm-up screen: "Лошадка" card expands, movement text "Пощёлкай кончиком языка..." present.
  - Horizontal overflow: false at both widths.
  - Console errors: none.
- Screenshots saved in this folder: `{393x852,360x800}-0{1..7}-*.png`.

## Why it is enough

- The data module is pinned by tests: 33 unique letter records, 2-4 steps each, no em/en dash or emoji, ь/ъ marked "без звука", >= 10 warm-ups with unique ids and a dose (hold or repeats).
- Router tests prove `#/sound/<буква>` and `#/exercises` parse, round-trip, and reject an unknown letter as `notFound`.
- The live run proves the real screens render and navigate, that the first-letter prev is disabled, and that layouts do not overflow at the two target phone widths.
- Remaining regression risk: the mouth illustration is a single static 2D SVG (no per-letter animation), which matches spec C-16 (no 3D/lip-sync). Visual pixel review was done from saved screenshots, not by the agent model (it cannot ingest images); a human should spot-check the PNGs.

## What was omitted

- No secrets, tokens or environment dumps were involved. No real device data is persisted by these screens (C-08).

## Added QA pass: 375x812, reduced motion, audio overlap

Script: `docs/superpowers/qa/articulation-qa-gaps.cjs` (same dev server, Playwright, installed chromium).

Observed (`pass: true`):

- 375x812: home, letter view, sound `а`, expanded warm-up all render; horizontal overflow `false`; no console errors.
- Reduced motion (`reducedMotion: "reduce"`) on sound `ш`: `document.getAnimations().length === 0` (mouth is a static SVG, no decorative animation), overflow `false`.
- Audio spy on sound `а` with two replay taps: 2 `play`, 1 `pause` between them, `peakActive === 1` (no overlap), created URLs `/audio/letter-а.wav` twice (existing asset reused).
- Screenshots: `375x812-0{1..4}-*.png`, `393x852-reduced-motion-sound-sh.png`.

This covers AC AE-03 (audio spy), AE-11 (reduced motion), AE-12 (375 width added). AE-10 (offline E2E) remains open.

## Offline E2E (AE-10)

Script: `docs/superpowers/qa/articulation-qa-offline.cjs`. It serves `dist/` from an in-process static server, loads the production build, waits for the service worker to install and control the page, then closes the server (a real "origin disappeared" offline, not CDP network emulation which breaks module-script loads), and reloads.

Observed (`pass: true`, `jsErrors: []`):

- `swActive: true`, `controlled: true`.
- Precache contents: `/`, `/index.html`, `/manifest.webmanifest`, `/icons/icon.svg`, hashed JS + CSS.
- After the server was closed and the page reloaded: the SW served `index.html` (1750 chars of HTML) from cache with no origin reachable.
- `powerButton: true` → app booted offline; "Включить" visible and clickable.
- `offlineHome: true` → power on lands on home with the "Разминка для язычка" button.
- `offlineSoundScreen: true` → `#/sound/а` renders "Звук [а]"; screenshot `offline-sound-a.png`.
- `offlineExercisesScreen: true` → `#/exercises` renders the "Лошадка" card; screenshot `offline-exercises.png`.
- `mediaWarningCount: 33` → `/images/generated/thumbs/set-1/*.webp` thumbnails request-failed offline. These assets exist on disk but were never fetched while online, so the SW (which precaches only the app shell) never cached them. Same for audio not yet played online.

Verdict: AE-10 passes at the surface level. Both new screens boot, render, and navigate with no network and no JS errors. Caveat recorded in ACCEPTANCE.md: media not previously fetched while online (some set-1 thumbnails, unplayed audio) is unavailable offline because the SW does not precache media.

## Full media precache (download everything)

- `script/gen-sw-media.mjs` scans `public/images/**` and `public/audio/**` at build time and writes `public/sw-media.json` (264 paths: 33 letter SVGs, 132 webp = 33 thumbs + 33 full for each of set-1/set-2, 99 wavs). Wired into `npm run build` (`node script/gen-sw-media.mjs && tsc --noEmit && vite build`), so the list always matches the real filenames (no hand-maintained names).
- `public/sw.js` bumped to `kidsphone-azbuka-v8`; `install` fetches `sw-media.json` and best-effort caches every listed path. Missing file = skipped, not a fatal install error.
- Offline re-run of `articulation-qa-offline.cjs` against the v8 build (server killed, reload): `pass: true`, `powerButton/home/sound/exercises` all true, `jsErrors: []`, and **`mediaWarningCount: 0`** (previously 33 / 23). Cache holds the shell + all 264 media paths.
- Result: one online visit (after SW activation) stores all shipped media; offline no longer depends on prior image/audio fetches.

## Warm-up speech benefit and pronunciation index (follow-up request)

Change: each warm-up card gained a collapsible "Что даёт для речи" block (`benefit` field on `WarmupExercise`); a new pronunciation index screen `#/sounds` lists all 33 letters and opens the existing per-letter screen, reachable from a new home button "Как произносить буквы".

What was tested:

- `npx vitest run src/domain/router.test.ts src/domain/articulation.test.ts` and full `npx vitest run`.
- `npm run typecheck`, `npm run build`.
- Headless Playwright smoke against the dev server at 360 and 393 widths (`/tmp/smoke-new-screens.cjs`, `/tmp/layout-check.cjs`): power on, open `#/sounds`, count letters, open a letter's sound screen, open `#/exercises`, expand the first card and its benefit block.

What was observed:

- Unit tests: 7 files, 63 tests passed; router test now also covers `#/sounds` parse and round-trip; articulation 8/8.
- Typecheck clean; build success (JS 205.67 kB, gzip 64.15 kB).
- `#/sounds`: exactly 33 letter buttons in a 4-column grid, no horizontal overflow at 360 and 393; tapping "а" opens the sound screen showing "Звук [а]"; console errors: none.
- `#/exercises`: first card expands; "Что даёт для речи" `details` has `open=true` and visible text "Растягивает губы и готовит их к звукам [и], [э], [с], [з]."; no horizontal overflow at 360 and 393; console errors: none.
- Screenshots: `home-new-buttons.png`, `sounds-index.png`, `sound-screen.png`, `warmup-benefit.png` in this folder.

Why it is enough: the router test pins the new route; the Playwright run proves the real index grid and the collapsible benefit render and navigate on the target widths; all 10 warm-ups carry a `benefit` string (type-enforced). Remaining risk: benefit copy is functional/educational text a speech therapist may want to review; no new media.

What was omitted: no secrets or environment data; screens persist no device state (C-08). Text avoids em/en dash and emoji (C-22).

## Back-navigation QA (sound screen return target)

Script: `docs/superpowers/qa/2026-12-14-articulation/navigation-qa.cjs` (dev server, Playwright at 393x852). Proves the `soundReturn` state machine: back from `#/sound/<буква>` returns to the screen the user came from.

Observed (`pass: true`, `consoleErrors: []`):

- From index: `#/sounds` -> tap "Как произносить букву а" -> `#/sound/а` (heading "Звук [а]") -> "Назад к букве" -> `#/sounds` (list visible again).
- From letter view: `#/view/а` -> tap "Как говорить букву а" -> `#/sound/а` -> "Назад к букве" -> `#/view/а`.
- Hashes are percent-encoded in the address bar (`%D0%B0` = `а`); the assertions decode before comparing. Both entry paths return to the correct origin screen.

## Home layout rework (two-view home, FR-27 / AE-17)

Change: the powered-on home screen split into two sub-views. Default is "letters": a full-phone keypad of all 33 letters with no device header, a small mode chip, and a "← Назад" button. The "← Назад" button opens "settings", which keeps the set selector, mode indicator, "Наборы слов", "Поддержать проект", "Разминка для язычка", "Как произносить буквы", and a "Показать буквы" button back to letters. Implemented via `homeView` state in `src/App.tsx`, `showHeader` prop on `PhoneShell.tsx`, a `fill` prop on `Keypad.tsx` (larger tiles, always 4 columns), and a `.phone-screen` min-height rule in `src/index.css`.

What was tested:

- `npx tsc --noEmit` (typecheck).
- `npm run build` (production build, regenerates SW media).
- `node docs/superpowers/qa/2026-12-14-articulation/home-layout-qa.cjs` (Playwright at 360x800, 375x812, 393x852): power on, measure letters view, open settings, return to letters.
- `node docs/superpowers/qa/articulation-qa-offline.cjs` (offline E2E against `dist/`, server killed).

What was observed (`home-layout-qa.cjs`, `pass: true`, `consoleErrors: []`):

- Letters view on all three widths: exactly 33 letter buttons, first tile 80x67 / 84x68 / 88x72 px (width/height) after the edge-to-edge pass. Tile style is variant 3 tuned: the thumbnail fills the tile with a small inset and `object-contain` (~55-60 px tall, slightly smaller than the tile), and the letter sits in a 36 px corner badge at 20 px font (larger than the first draft). Device header hidden (`hasTitle: false`), horizontal overflow 0, vertical overflow 0.
- Back to settings on all widths: "Показать буквы", "Разминка для язычка", "Как произносить буквы" visible, header title visible again, overflow 0.
- "Показать буквы" returns to the keypad on all widths.
- Screenshots: `home-letters-{360,375,393}.png`, `home-settings-{360,375,393}.png`.

What was observed (`articulation-qa-offline.cjs`, `pass: true`, `jsErrors: []`):

- `offlineHome: true` now means the full-screen keypad renders offline (`[aria-label="Кнопки букв"]`).
- `offlineSettings: true` means "Назад в настройки" opens settings and "Разминка для язычка" is present offline.
- `offlineSoundScreen` and `offlineExercisesScreen` still true; `mediaWarningCount: 0`.

Why it is enough: the layout QA pins the real geometry (33 tiles, tiles 80-88 px wide x 67-72 px tall, ≥32 px thumbnails, no overflow) and the two-way navigation. The letters view is edge-to-edge: `fullBleed` zeroes the outer side padding and the card horizontal padding, so tiles fill the phone width up to the safe area; on wider screens the card still caps at 393 px and centers. The offline E2E proves both sub-views boot without network. Remaining risk: the letters view intentionally drops the power button and title, so power-off is reached via "← Назад" -> settings; this is a deliberate child-first choice (DG-11). Remaining risk: very short screens (below 800 px height) were not separately tuned; 360x800 is the smallest target and shows no overflow.

What was omitted: no secrets or environment data; no device state persisted (C-08); copy avoids em/en dash and emoji (C-22).




