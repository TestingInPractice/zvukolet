# Articulation Exercises Implementation Plan

> **For agentic workers:** Steps use checkbox (`- [ ]`) syntax for tracking. Implement task-by-task.

**Goal:** Add two offline screens to KidsPhoneAzbuka: per-letter "how to pronounce" (`#/sound/<буква>`) and articulation warm-up (`#/exercises`).

**Architecture:** New static, typed domain module `src/domain/articulation.ts` holds 33 letter articulation records and 10 warm-up exercises. Two presentational components render them. Two hash routes are added and wired in `App.tsx`. The old single-letter `pronunciation.ts` module is removed and its inline card replaced by a button.

**Tech Stack:** React 18, TypeScript, Vite 5, Tailwind, Vitest (node env).

**Spec:** `specs/006-articulation-exercises.md`. Source material: `../../Analyses/azbuka-articulation-per-letter.md`, `../../Analyses/azbuka-warmup-exercises.md`, `../../Analyses/azbuka-sources.md`.

## Global Constraints

- Exactly 3 modes preserved (C-05); new screens are separate routes, not a mode.
- 33 letters unchanged (C-03, C-04).
- No em dash, en dash, emoji in any UI text (C-22).
- Child never sees technical JSON/errors on these screens (C-11).
- 2D only, no new dependencies, no external requests, no new audio assets (reuse `audio/letter-<буква>.wav`).
- Tap targets >= 56 px; buttons have text or aria-label.

## Review Focus

- Unknown letter in `#/sound/zz` -> notFound, no crash.
- Letter with no sound (`ь`, `ъ`) renders "без звука" without breaking badges.
- First/last letter prev/next disabled.
- Audio replay does not overlap and stops on unmount.
- Warm-up accordion allows only one open card.

---

### Task 1: Domain module `src/domain/articulation.ts`

**Files:** Create `src/domain/articulation.ts`. Test `src/domain/articulation.test.ts`.

**Interfaces (Produces):**
- `SoundType = "гласный" | "согласный" | "без звука"`.
- `Voicing = "звонкий" | "глухой" | "не применимо"`.
- `Hardness = "твёрдый" | "мягкий" | "оба" | "не применимо"`.
- `LetterArticulation { letterId, sound, soundType, voicing, hardness, mouthHint, steps: readonly string[], syllables?: readonly string[], tip?: string }`.
- `WarmupExercise { id, title, goal, movement, holdSeconds?, repeats? }`.
- `getLetterArticulation(letterId: LetterId): LetterArticulation`.
- `getWarmupExercise(id: string): WarmupExercise | undefined`.
- `WARMUP_EXERCISES: readonly WarmupExercise[]`.

- [ ] Write failing test asserting 33 unique records, steps 2-4, forbidden chars absent, 10 warmups.
- [ ] Implement the module with records derived from the analysis files.
- [ ] Run `npm test`, expect PASS.

### Task 2: Routes

**Files:** Modify `src/domain/router.ts`, `src/domain/router.test.ts`.

**Interfaces (Produces):** `Route` gains `{ name: "sound"; letterId: LetterId }` and `{ name: "exercises" }`.

- [ ] Add parse for `#/sound/<letter>` and `#/exercises`; add `routeToHash` cases.
- [ ] Add tests for parse, roundtrip, and unknown letter -> notFound.
- [ ] Run `npm test`, expect PASS.

### Task 3: `SoundBoard` component

**Files:** Create `src/components/SoundBoard.tsx`. Consumes Task 1 `getLetterArticulation`, `audioRepo`, `getAdjacentLetterId`.

- [ ] Render large letter, sound, applicable badges, static 2D mouth, numbered steps, syllable chips, replay button (`audio/letter-<id>.wav`), prev/next, back. Stop audio on unmount.

### Task 4: `WarmupExercises` component

**Files:** Create `src/components/WarmupExercises.tsx`. Consumes `WARMUP_EXERCISES`.

- [ ] Render one-open-at-a-time accordion cards with goal + movement + hold/repeats.

### Task 5: Wire into App + ContentPanel

**Files:** Modify `src/components/ContentPanel.tsx`, `src/App.tsx`. Delete `src/domain/pronunciation.ts` + test.

- [ ] ContentPanel: remove inline pronunciation card; add "Как говорить" button via `onOpenSound`.
- [ ] App: render new routes, home button "Разминка для язычка", sound prev/next handler, pass `onOpenSound`.
- [ ] Delete replaced module; verify no imports remain.

### Task 6: Verify

- [ ] `npm run typecheck` and `npm test` green; `npm run build` succeeds.
- [ ] Dev-server visual QA at 393x852 and 360x800; record evidence.

## Self-Review

- Spec FR-19..FR-24 mapped: Task 1 (data), Task 3 (letter screen), Task 4 (warm-up), Task 5 (entry points + routes), Task 6 (QA). AC AE-01..AE-14 covered by Task 1 tests (01,14), Task 3 (02,03,04,07,11), Task 4 (05), Task 5 (06,09), Task 6 (08,10,12,13).
