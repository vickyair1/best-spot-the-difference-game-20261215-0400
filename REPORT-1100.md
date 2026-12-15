# REPORT-1100 — Twinlight Atelier (fresh post-open build)

Bounty: best-spot-the-difference-game-20261215-0400 · $100 · top 50 paid ·
opened 11:00 WIB 15 Dec 2026 · deadline 11:00 WIB 16 Dec 2026 · target TOP 3.
Built fresh in this post-open session from the kit rules + spec only;
`../build-1000/` was never read, opened or run.

## Game

**Twinlight Atelier — Spot the Shift.** Two code-painted pictures side by
side (ORIGINAL vs SHIFTED TWIN), click either panel to ring a difference on
both. Huge `N LEFT` counter pill in the HUD.

- 4 scenes × 10 authored shifts: Harbor Dawn, Night Market, Alpine Cabin,
  Coral Reef (colour changes, vanished/added objects, darkened windows,
  count changes — ordered gentle → subtle per scene).
- Modes: Campaign (4 paintings, timer ramp, star track), Remix (seeded
  shuffled shift sets), Blitz 90, Zen. Difficulties: Cozy 7 / Classic 9 /
  Expert 10 shifts, miss −0/5/8s, hit radius 46/40/34.
- Feel: found rings + check badges mirrored on both panels, particle bursts,
  floating points, combo multiplier with rising pentatonic chimes, miss
  shake + red X + clock bite, hint ripple (blue, both panels, labelled,
  points at ground farthest from found markers), magnifier lens (M),
  keyboard reticle (arrows/WASD + Enter, Tab swaps panel), pause, synth
  audio (find/miss/hint/tick/win/lose), star grading, win reveal list,
  lose reveal with pulsing red rings, localStorage stars.
- Source split by job: `game/src/{config,engine,scenes,render,input,audio,
  shots,main}.js` + `game/index.html` + `game/style.css`. No URLs anywhere
  under `game/` (fully offline static).
- `main.ts` (root) copies `game/` + `screenshots/` to `MAKEFUN_OUTPUT_DIR`
  or `/output` and writes `dossier.json` via `buildDossier` from
  `vendor/makefun-game.ts` (kit copy, byte-identical, sha256
  dc67187521b24025ff952f8c231485a6eb92d6d71d29edd2a08154ffb4376129).
- README carries the 3 make.fun badges + bounty link; MIT LICENSE with
  SPDX-License-Identifier. Badge owner/repo assumed
  `vickyair1/best-spot-the-difference-game-20261215-0400` — adjust if the
  mirrored repo name differs.

## Screenshots (real headless-Chrome renders, 1280×800, ≤256 KiB)

1. `screenshots/1-cover.jpg` (131,388 B) — Harbor mid-hunt: 3 ringed finds
   on both panels, 6 LEFT counter, hint ripple on the cat, combo ×3,
   +150 floater, several unfound shifts visible (roof, windows, gull,
   buoy, barrels).
2. `screenshots/2-night-market.jpg` (177,076 B) — 4 finds, 5 LEFT, hint
   ripple on fruit, keyboard reticle on the vanished cat's crate.
3. `screenshots/3-alpine-expert.jpg` (141,152 B) — Expert, 5/10 found,
   5 LEFT, timer 0:24 in red with near-empty bar, miss X, 2 misses.
4. `screenshots/4-menu-scenes.jpg` (145,107 B) — menu: 4 scene cards with
   stars, 3 difficulties, 4 modes, how-to, Start.

Staged deterministically via `?shot=cover|market|alpine|menu`
(`game/src/shots.js`, frozen clock/fx).

## Verification (all local; VM egress down — no mirror/bundle/submit)

- `node --check` on every `game/src/*.js` + `tools/engine-test.mjs`: OK.
- `node tools/engine-test.mjs`: ALL PASS — 4 scenes × 10 unique in-bounds
  shifts, pairwise separation > 62px, campaign/remix selection, hit-test,
  combo/points, star grading, hint choice, clock format.
- Screenshots rendered headless (google-chrome, local http server) and
  visually inspected; two polish rounds applied (HUD one row, menu fit,
  awning canopy, smoke drift, frozen-fx staging).
- `node main.ts` twice into separate output dirs: byte-identical trees,
  dossier.json 876,511 B (≤ 1.5 MiB), sha256
  c55c8dd55e1d69c689e7a38c3be62fd219f7cae3f5bb3cc2d04262b60451615e.
- Kit CLI `makefun.mjs check --repo . --json` (this bounty's kit):
  PASS competition_open, snapshot, license_osi, entrypoint,
  screenshot_caps, dossier_size, entry_vendor.
  Only FAIL: transcripts_present (bundle step — parent, needs egress +
  session bundle). Submission-stage items pending mirror: repo_public,
  repo_owner, repo_created_after_open, commit_in_repo, duplicate_snapshot,
  repo_readme (no remote yet).

## Git

- Game commit: `dd13bf9f2a23d7ae25312cd7f7f0494ceb4bd1e4`
  ("Twinlight Atelier: spot-the-difference game, 4 code-painted scenes",
  20 files). This report is committed on top; mirror the final HEAD.

## Gate verdict vs TOP 3

Credible top-3 contender, not a lock. Criterion 1 is maxed on the cover
(twin panels, mirrored rings, unfound shifts, giant counter all readable
at contact-sheet size) and repeated in shots 2–3. Criterion 2: 4 scenes ×
10 shifts with authored difficulty order, campaign ramp, remix/blitz/zen,
3 difficulties — depth is visible in shot 4 and the outline. Criterion 3:
combo chimes, bursts, hint ripple, red low-timer + miss penalty are all
shown in-frame; magnifier exists but is not in a screenshot (kept off the
cover for clarity). Criterion 4: original flat-poster style, consistent
across scenes; art is clean vector shapes rather than richly textured —
the main risk against a top entry with denser illustration. Criterion 5:
8 single-job source files with descriptive names.
Remaining to submit: GitHub mirror (public, created after open, About
website + makefun topic, verify badge repo name), transcript bundle from
this post-open session, signed submit before 11:00 WIB 16 Dec.
