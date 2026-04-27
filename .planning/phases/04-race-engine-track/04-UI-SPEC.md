---
phase: 4
slug: race-engine-track
status: draft
shadcn_initialized: false
preset: none
created: 2026-04-24
---

# Phase 4 — UI Design Contract

> Visual and interaction contract for **Race Engine & Track**. Locks the centrepiece of the submission: the 10-lane animated track that replaces `<TrackPlaceholder>`, the requestAnimationFrame loop, the explicit Start/Pause/Resume FSM presentation, and the inter-round transition. Every value Phase 2's locked tokens did not already cover is declared here. Phases 5–6 inherit the FSM display table and the animation contract unchanged.

Source pre-population:
- Phase 2 UI-SPEC (`02-UI-SPEC.md`) → all design tokens (`$color-*`, `$space-*`, `$font-*`, `$radius-*`, `$z-*`, `$row-height`, `$col-min-center`, `$header-height`, `@mixin respect-reduced-motion`), the Phase 4 button-state label table (Downstream Contracts), the FINISH-line accent allowance, the `1st Lap — 1200m` em-dash format
- Phase 2 plan 02-04 (`02-04-SUMMARY.md`) → `<TrackPlaceholder>` is the file Phase 4 deletes; centre column is `region-track` with `min-width: $col-min-center` (640px), `display: flex`, expanding to fill the centre `1fr` track region of `<AppLayout>`
- Phase 2 plan 02-02 (`02-02-SUMMARY.md`) → `<AppButton>` API (`variant`, `disabled`, `type`, default slot, typed `click` emit) is stable and consumed via `@toggle-race`; AppHeader currently renders `<AppButton variant="primary">Start</AppButton>` with a hard-coded label that this phase replaces
- Phase 2 plan 02-03 (`02-03-SUMMARY.md`) → `<HorseSwatch>` accepts `color`, `size`, `label`; track horses reuse it as the lane runner without modification (sized 24)
- Phase 3 plan 03-03 (`03-03-SUMMARY.md`) → PROG-04 second half is owned by this phase (`AppHeader` gains `:generate-disabled`; bound to `raceState === 'running'`)
- `src/types/index.ts` → `RaceStatus` enum (`'idle' | 'ready' | 'running' | 'paused' | 'finished'`), `Horse`, `Round`, `RunnerPosition` already shipped Phase 1
- `src/features/race/store/types.ts` + `useRace.ts` → `RaceState { status, currentRoundIndex, positions }`; composable currently exposes `{ status, currentRoundIndex, positions }` and Phase 4 extends it with dispatchers
- CLAUDE.md → "Race status is a finite-state enum … Animation via requestAnimationFrame with delta-time — no animation libraries, no CSS-transition-driven race"
- REQUIREMENTS.md → RACE-01..08, STATE-04, TEST-02, plus PROG-04 disabled-while-running half

---

## Design System

| Property | Value |
|----------|-------|
| Tool | none (hand-rolled SCSS tokens; same system Phase 2 established) |
| Preset | not applicable — shadcn is React-only; project is Vue 3 + scoped SCSS |
| Component library | none (bespoke components; no external UI kit) |
| Icon library | none — Phase 4 introduces zero icons. Pause indicator is text only. The FINISH line uses a coloured bar + accessible label, not an icon. If a later phase needs icons, use inline SVG in `src/components/icons/`. |
| Font | System font stack (inherited from Phase 2 `$font-sans`) — no new webfont downloads |

**Token file:** `src/assets/styles/_tokens.scss` (Phase 2). Phase 4 **extends** this file with race-specific tokens (see `New tokens this phase adds`); does **not** rename, replace, or duplicate any Phase 2 token.

**New tokens this phase adds** (all to be appended at the end of `_tokens.scss` with a `// Race / Phase 4` comment fence so Phase 5/6 reviewers can find them):

| Token | Value | Usage |
|-------|-------|-------|
| `$track-lane-height` | 44px (`$row-height`) | One lane row — reuses the table-row height for visual cohesion with HorseList / ProgramRoundTable. Declared as its own token, **not** inlined `$row-height`, so a future Phase 4 tweak (e.g. 48px lanes) does not collide with the table-row height. Initial value mirrors `$row-height`. |
| `$track-lane-gap` | 4px (`$space-1`) | Vertical gap between adjacent lanes — keeps the lane stripe pattern legible without adding chrome. |
| `$track-lane-number-width` | 40px | Left gutter rendering lane numbers (1..10). |
| `$track-finish-line-width` | 4px | Vertical accent strip on the right edge marking FINISH. |
| `$track-finish-line-padding` | 8px (`$space-2`) | Inset between the right-most horse position and the FINISH bar (so the swatch visually overlaps the line at completion). |
| `$track-distance-label-height` | 32px | Height of the bottom strip rendering the `Nth Lap — Xm` label. |
| `$track-padding` | 16px (`$space-4`) | Outer padding inside the track surface (between the panel border and the lane stack). |
| `$track-horse-size` | 24px | Diameter of the `<HorseSwatch>` rendered as a runner — slightly larger than the 20px list swatch so it reads as a moving puck on the track. |
| `$track-horse-elevation` | `$shadow-sm` | Tiny drop shadow on the runner so it lifts off the lane fill. |
| `$z-track-runner` | 6 | Stacking layer for runners inside their lane. Above lane chrome (`$z-base`), below sticky-row contexts and the header. |
| `$color-track-surface` | `$color-surface` | Track outer panel background — same white as Phase 2 panels so the centre column does not become a colour island. |
| `$color-track-lane` | `$color-surface-alt` | Lane stripe fill (#fbfbfd) — barely-there contrast against the panel, just enough to communicate "lane". |
| `$color-track-lane-divider` | `$color-border` | 1px line separating lanes (only when `$track-lane-gap` is 0; with gap >0, the gap itself shows the panel surface). Kept for the no-gap variant in case the human-verify checkpoint asks for tighter lanes. |
| `$color-track-lane-number` | `$color-text-dim` | Lane number text colour. |
| `$color-track-distance-label` | `$color-text` | Distance label text colour (one tier brighter than the lane number — the label is the round identifier, primary chrome). |

**Tokens explicitly NOT introduced (see Anti-Pattern #4-NEW):**

- No `$transition-race` / `$track-easing` / `$animation-*` — the rAF loop is the source of truth for runner position; CSS transitions on `transform` are forbidden because they would fight the per-frame `translateX` writes.
- No new accent colour for the runner — runners are tinted by the per-horse `$horse-palette` entry already locked in Phase 2.

---

## Spacing Scale

Inherits Phase 2 in full. No new spacing tokens beyond `$track-*` (which are layout constants, not generic spacing). Every Phase 2 spacing token is in scope.

Exceptions: the `$track-finish-line-width` (4px) and `$track-padding` (16px) are on-scale; the only spacing that is new and not a multiple of 4 is **none** (all `$track-*` values above are multiples of 4). `$track-horse-size` 24px is `$space-6`; `$track-distance-label-height` 32px is `$space-8`; `$track-lane-number-width` 40px is `$space-10`. Strict 4-multiple compliance.

---

## Typography

Inherits Phase 2 scale (4 sizes × 2 weights). New surfaces consume:

| Role | Token | Used in |
|------|-------|---------|
| Lane number | `$font-size-xs` (12px) / `$font-weight-semibold` / line-height 1 / `letter-spacing: 0.04em` / `@extend %tabular-nums` / `text-align: center` / `color: $color-track-lane-number` | `<LaneNumber>` cell on the left of each lane. Tabular numerals so 1..10 column-align. |
| Distance label | `$font-size-md` (16px) / `$font-weight-semibold` / line-height 1.2 / `color: $color-track-distance-label` | `<RaceDistanceLabel>` strip at the bottom of the track. Format inherited from Phase 2: `1st Lap — 1200m` (em-dash U+2014, lowercase ordinal, no space before m). |
| Round-complete suffix | same as distance label, with `· Complete` appended in `$color-text-dim` | When all 10 runners have crossed FINISH and the engine is between rounds. See "Round completion flow" below. |
| Series-complete label | `$font-size-md` / `$font-weight-semibold` / `color: $color-text-dim` | After round 6: distance label changes to `Series complete — Generate Program to run again`. Phase 5 will likely refine when Results panel surfaces a winner. |
| Runner name overlay | NONE — runners are colour-only on the track. Reasoning: 10 horses × name labels at 24px swatch size become text noise during fast motion. The Program panel and Results panel are the canonical name-by-position surfaces. Accessibility provides names via `aria-label`. |

No new `$font-size-*` tokens. No new font weight.

---

## Color

Inherits Phase 2 palette in full. The 60/30/10 split holds because the track introduces no new accent surfaces — the runners are tinted from `$horse-palette` (data, not chrome, exempt per Phase 2 UI-03 carve-out), and the FINISH line is the **single** non-CTA permitted use of `$color-accent` already pre-declared in Phase 2 UI-SPEC.

**Accent reserved for (carried over from Phase 2, repeated here for traceability — Phase 4 introduces the FINISH-line entry that Phase 2 reserved):**

- Primary CTA button fill (`Generate Program`, and now `Start` / `Pause` / `Resume` — same `<AppButton variant="primary">` instance, label-driven by FSM)
- Focus ring on any keyboard-focused interactive element
- **FINISH line vertical strip on the track** — `$track-finish-line-width` (4px) wide, `$color-accent` fill, full height of the lane stack. This is the single accent splash inside the centre column. NOT used for: lane numbers, distance label, lane stripes, runner outline, "round complete" indicator (uses `$color-text-dim` instead).

**60 / 30 / 10 verification at scene level (Phase 4 with a running race):**

- 60% dominant `$color-bg` (#f7f8fa): page background, gaps between panels — unchanged
- 30% secondary `$color-surface` (#ffffff): top bar, Horse List panel, ProgramPanel, ResultsPanel, **track outer panel** (`$color-track-surface`) — adds the track but it is the same white surface as the existing panels so the share is preserved, not enlarged
- 10% accent `$color-accent` (#0f766e): primary CTA + FINISH line strip (≤4px wide × ~480px tall ≈ 0.15% of viewport area) + focus rings — the FINISH bar is visually weighty but pixel-light, the budget holds
- Horse swatches (data, not chrome) — exempt per Phase 2 UI-03

**Destructive / success:** unchanged from Phase 2 — neither colour is consumed by Phase 4.

**Token additions (already enumerated above):** `$color-track-surface`, `$color-track-lane`, `$color-track-lane-divider`, `$color-track-lane-number`, `$color-track-distance-label` — all are aliases of existing Phase 2 colour tokens (`$color-surface`, `$color-surface-alt`, `$color-border`, `$color-text-dim`, `$color-text`). They are declared as **named aliases** so a future Phase 4 visual tweak can change the track palette without touching the rest of the app's chrome.

---

## Race FSM Display Contract

The single source of truth for what the user sees on the two top-bar buttons across all five race states. Phase 2 pre-declared this table; Phase 4 implements it.

| `raceState` | `Generate Program` button | `Start/Pause/Resume` button | Distance label content |
|-------------|--------------------------|----------------------------|-----------------------|
| `idle` (no Program exists) | `Generate Program` — **enabled** | `Start` — **disabled** | empty (no label rendered — see "Track empty state" below) |
| `ready` (Program exists, no race started) | `Generate Program` — **enabled** | `Start` — **enabled** | `1st Lap — 1200m` (round 1 distance label, no progress) |
| `running` (round in flight) | `Generate Program` — **disabled** (PROG-04 disabled-while-running half) | `Pause` — **enabled** | `{Nth} Lap — {distance}m` for the active round |
| `paused` (round frozen mid-flight) | `Generate Program` — **disabled** (still considered in-flight) | `Resume` — **enabled** | `{Nth} Lap — {distance}m · Paused` (suffix in `$color-text-dim`) |
| `finished` (round 6 has crossed) | `Generate Program` — **enabled** | `Start` — **disabled** | `Series complete — Generate Program to run again` |

**Implementation contract:**

- `<AppHeader>` gains TWO new optional props:
  - `raceLabel?: string` (default `'Start'`) — pass-through label for the second button. Phase 4's `App.vue` computes this from `useRace().status` via a `computed`.
  - `generateDisabled?: boolean` (default `false`) — bound to `raceState === 'running' || raceState === 'paused'` (PROG-04). NB: disable while *paused* too — re-generating mid-pause would orphan an active runner state. The race must reach `idle`/`ready`/`finished` before Generate is enabled again.
- The second `<AppButton>` in `<AppHeader>` becomes:
  ```html
  <AppButton
    variant="primary"
    :disabled="raceDisabled"
    @click="$emit('toggle-race')"
  >{{ raceLabel ?? 'Start' }}</AppButton>
  ```
  A third optional prop `raceDisabled?: boolean` (default `false`) drives `:disabled` on the toggle button.
- `<AppHeader>` keeps its existing `generate` and `toggle-race` emits unchanged. The label/disabled state is **derived in `App.vue`** from `useRace().status`; AppHeader stays presentational.
- The button label change happens via the default slot (current pattern), driven by `raceLabel`. No `:label` *prop* is added — using the slot keeps the contract identical to Phase 2 + 3 callers (which pass `Generate Program` / `Start` as text content).

**Computed values in `App.vue` (executor will add):**

```ts
const { status: raceStatus } = useRace()
const raceLabel = computed<'Start' | 'Pause' | 'Resume'>(() => {
  switch (raceStatus.value) {
    case 'running': return 'Pause'
    case 'paused':  return 'Resume'
    default:        return 'Start' // idle, ready, finished
  }
})
const raceDisabled = computed<boolean>(() => raceStatus.value === 'idle' || raceStatus.value === 'finished')
const generateDisabled = computed<boolean>(() => raceStatus.value === 'running' || raceStatus.value === 'paused')
```

**Anti-pattern check:** the label list is exactly `'Start' | 'Pause' | 'Resume'` — three literal strings, type-narrowed at the computed boundary. No i18n, no template strings.

---

## Race FSM — Transition Table (STATE-04)

The race module enforces this transition graph in mutations. Any other transition is a no-op (mutation early-returns; no throw, no commit).

| From → To | `idle` | `ready` | `running` | `paused` | `finished` |
|-----------|--------|---------|-----------|----------|------------|
| `idle` (boot) | — | ✓ when `program/setRounds` lands a 6-round Program | ✗ | ✗ | ✗ |
| `ready` | ✓ when `program/clear` empties Program | — | ✓ on `race/start` action | ✗ | ✗ |
| `running` | ✗ | ✗ | — | ✓ on `race/pause` | ✓ when round 6 finishes |
| `paused` | ✗ | ✗ | ✓ on `race/resume` | — | ✗ (cannot finish from paused — must resume first) |
| `finished` | ✓ when `program/clear` runs | ✓ when a fresh `program/setRounds` lands a new Program | ✗ | ✗ | — |

**Initial state on boot:** `idle`. The Phase 4 race-store population MUST keep the Phase 1 default `status: 'idle'`, `currentRoundIndex: -1`, `positions: []`. The transition `idle → ready` is triggered by **the program module's `setRounds` mutation reaching across** — implemented as either (a) a root-level `program/setRounds` subscription in `main.ts`/`store/index.ts` that dispatches `race/markReady`, or (b) the existing `program/generate` action additionally dispatching `race/markReady` after committing rounds. Executor picks one; (b) is simpler and keeps cross-module coupling explicit.

**Re-entry after finished:** when user clicks `Generate Program` again, the chain is:
1. `program/generate` commits new rounds + dispatches `results/clear`
2. `race/reset` (new mutation, Phase 4) sets `status: 'ready'`, `currentRoundIndex: -1`, `positions: []`
3. UI re-renders: distance label flips to `1st Lap — 1200m`, all 10 lanes redraw with their new runners at x=0

Phase 5 may need `race/reset` to also re-fire on `program/clear`; that is a Phase 5 concern.

**No "stop" / "abort" mid-race:** the only way to leave `running` without finishing is `pause` → `resume` → finish, OR pressing `Generate Program` once `paused` (which is currently disabled per the FSM display table). There is intentionally no Cancel button in this submission.

---

## Layout — Track Region

Replaces `<TrackPlaceholder>` inside `<AppLayout>`'s `region-track`. The grid cell already provides:
- `min-width: $col-min-center` (640px)
- `display: flex` (`region-track` rule in `AppLayout.vue`)
- The cell expands to fill the centre column's `1fr` width and the body row's height

`<RaceTrack>` is the new component. Its outer panel mirrors the visual language of HorseList and ProgramPanel (white surface, 1px border, 8px radius) so the centre column does not look like a foreign element.

**Outer panel:**

```scss
.race-track {
  display: flex;
  flex-direction: column;
  flex: 1 1 auto;          // fill the region-track flex cell
  min-width: $col-min-center;
  max-height: calc(100vh - #{$header-height} - 2 * #{$space-4});
  background: $color-track-surface;
  border: 1px solid $color-border;
  border-radius: $radius-md;
  overflow: hidden;        // clip the FINISH line + lane fills to the rounded corners
  padding: $track-padding;
}
```

**Inner structure (top-to-bottom):**

```
┌─────────────────────────────────────────────────────────────┐ outer panel ($color-track-surface, 1px $color-border, $radius-md)
│  ┌──────────────────────────────────────────────────────┐  │ track surface (.race-track__surface — relative positioning, holds lanes + FINISH line)
│  │ #1  ████ horse                                       │█ │ lane 1   ($track-lane-height = 44px, $color-track-lane fill)
│  │ #2  █ horse                                          │█ │ lane 2
│  │ ...                                                  │█ │ ...
│  │ #10 ████████████ horse                               │█ │ lane 10
│  └──────────────────────────────────────────────────────┘  │ ← right edge = FINISH line ($track-finish-line-width = 4px, $color-accent)
│                                                             │
│  1st Lap — 1200m                                            │ ← distance label strip ($track-distance-label-height = 32px)
└─────────────────────────────────────────────────────────────┘
```

**Track surface (`.race-track__surface`):**

- `position: relative` — anchor for the FINISH line (`position: absolute; right: 0; top: 0; bottom: 0;`) and lane stack
- `flex: 1 1 auto` so it expands vertically to fill the panel minus distance label
- Renders 10 `<RaceLane>` children stacked with `display: flex; flex-direction: column; gap: $track-lane-gap;`
- Width is the parent's content width minus 0 padding (`$track-padding` is on the outer panel, not the surface — the FINISH line then sits flush with the surface's right edge)

**FINISH line element:**

```scss
.race-track__finish-line {
  position: absolute;
  top: 0;
  bottom: 0;
  right: 0;
  width: $track-finish-line-width;   // 4px
  background: $color-accent;
  // Optional: a subtle striping pattern using a CSS gradient is permitted IF
  // the executor wants the iconic black-and-white finish look. Skipping it for
  // Phase 4 keeps the modern-minimal direction. Add as a later refinement.
}
```

The FINISH line spans the full lane stack height; runners cross it visually when their `translateX` value reaches the surface's content width minus `$track-finish-line-padding` (8px) minus `$track-horse-size / 2` (12px). See "Animation contract" for the geometry.

**Distance label strip (`<RaceDistanceLabel>`):**

- `height: $track-distance-label-height` (32px), `display: flex; align-items: center; justify-content: center;`
- `border-top: 1px solid $color-border` separating it from the lane stack
- `background: $color-track-surface` (same white as the panel — quiet)
- Phase 4 placement: **bottom of the track** per RACE-04 ("the active round's distance label appears at the bottom of the track"). This deviates slightly from the reference mockup which shows it freer-floating; the bottom-strip placement is the locked choice because (a) it does not overlap any lane, (b) it does not require z-index gymnastics, (c) it gives the round identifier a stable anchor across all five FSM states.

**Track empty state (`raceState === 'idle'`):**

When no Program exists, the track renders 10 empty lanes (lane numbers 1..10 visible, no runner swatches) and the distance label strip shows neutral muted-text copy:

> `Generate a program to ready the track.`

Copy in `$color-text-dim`, same font specs as the distance label. Lane chrome stays visible so the user has a sense of "this is where the race will run." No empty-state illustration, no dashed outline.

**Track ready state (`raceState === 'ready'`):**

The 10 runners for round 1 are drawn at lane start (x=0), distance label shows `1st Lap — 1200m`. Nothing animates; the runners are visually parked at the start line waiting for `Start`.

---

## RaceLane Contract

Component: `<RaceLane>` (in `src/features/race/components/RaceLane.vue`).

**Props:**

```ts
interface Props {
  laneIndex: number          // 1..10 — the visible lane number
  horse: Horse               // the runner assigned to this lane this round (id, name, color, condition)
  /** Pixel x-offset of the runner from the lane's start line. Driven by
   *  the rAF tick in <RaceTrack>; <RaceLane> only consumes it. */
  runnerX: number
}
```

**Visual structure:**

```
┌────┬─────────────────────────────────────────────────────────┐
│ #1 │  ●━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ │ lane 1
└────┴─────────────────────────────────────────────────────────┘
  ↑   ↑                                                       ↑
  Lane Lane track surface                                     FINISH overlap
  number                                                      (FINISH line is rendered by parent, not lane)
  cell ($track-lane-number-width = 40px)
```

**Layout:**

```scss
.race-lane {
  display: grid;
  grid-template-columns: $track-lane-number-width 1fr;
  align-items: center;
  height: $track-lane-height;            // 44px
  background: $color-track-lane;         // very light grey
  border-radius: $radius-sm;
  overflow: hidden;                      // clip the runner if it overshoots due to a frame glitch

  &__number {
    display: flex; align-items: center; justify-content: center;
    height: 100%;
    color: $color-track-lane-number;
    font-size: $font-size-xs;
    font-weight: $font-weight-semibold;
    @extend %tabular-nums;
  }

  &__track {
    position: relative;                  // anchor for the runner's absolute positioning
    height: 100%;
  }

  &__runner {
    position: absolute;
    top: 50%;
    left: 0;
    transform: translate3d(var(--runner-x, 0px), -50%, 0);
    z-index: $z-track-runner;
    // The transform is what moves the horse; written by parent every rAF frame
    // via a CSS variable. NO transition declared — see Anti-Pattern #4-NEW.
    box-shadow: $track-horse-elevation;
    border-radius: $radius-full;          // ensures the swatch reads as a puck
  }
}
```

**Runner element:** a `<HorseSwatch :color="horse.color" :size="24" :label="`${horse.name} — lane ${laneIndex}`" />` wrapped in a positioning `<div class="race-lane__runner">` whose inline `style="--runner-x: {runnerX}px"` is updated each frame by the parent. The CSS variable indirection means the per-frame DOM write is a single `style` property update on a single `<div>` per lane (10 writes per frame), not a Vue reactive prop pass-through that would re-render the swatch component tree.

**Why CSS variable + transform3d, not `style="transform: translateX(...)"`:**
- A reactive computed `transform` recomputes the entire string every tick, triggering Vue's diff for the inline-style binding even when the swatch internals are unchanged.
- Writing to a CSS custom property (`--runner-x`) bypasses the inline-style diff path: the parent calls `el.style.setProperty('--runner-x', \`${x}px\`)` directly via a `ref` to the runner div. The swatch never re-renders.
- `translate3d` (vs `translateX`) hints the compositor to promote the runner to its own layer — GPU-accelerated, no layout thrash.

**No CSS transition on `transform`.** Locked. Animation IS the rAF loop; CSS transitions would interpolate and conflict with the next-frame jump, producing the dreaded "snap" on resume.

---

## Horse Runner Styling (on track)

Reuses `<HorseSwatch>` from Phase 2 unchanged. The swatch primitive accepts `color`, `size`, `label` — all that's needed.

| Attribute | Value | Reason |
|-----------|-------|--------|
| Component | `<HorseSwatch>` | Reuse — Phase 2 plan 02-03 explicitly anticipated Phase 4 reuse |
| Size | 24px (`$track-horse-size`) | Larger than the 20px list swatch so the runner reads as a puck during motion. Still inside the 44px lane height with comfortable padding. |
| Shape | Circle (inherited from swatch primitive — `$radius-full`) | Matches the data identifier in the Horse List, no new shape language |
| Border | 1px translucent dark ring (`$color-swatch-ring`, inherited) | Keeps darker swatches legible against the lane fill |
| Box-shadow | `$shadow-sm` via `$track-horse-elevation` | Subtle lift; communicates "this thing is moving" |
| Position | `position: absolute; top: 50%; left: 0; transform: translate3d(var(--runner-x), -50%, 0);` | See RaceLane Contract |
| Z-index | `$z-track-runner` (6) | Above lane fill (`$z-base`), below sticky-row contexts and the header |
| Name label | NONE on the track itself | The Horse List is the canonical name surface; adding a name pill on each runner adds 10 reflow-prone text labels per round. Name available via `aria-label` on the swatch wrapper. |

**Optional refinement (NOT required for Phase 4 GREEN):** lane-leader highlight — the front-running horse gets a 2px outline in `$color-accent-ring`. Defer to a Phase 6 polish pass; Phase 4 ships without leader highlight to keep the loop clean.

---

## Animation Contract (the rAF loop)

The centrepiece. All numerics here are the locked baseline; the executor may tune `BASE_SPEED_MPS` and `NOISE_RANGE` during the human-verify checkpoint within ±20% if races feel too fast/slow, but the SHAPE of the formulas is locked.

### Geometry — pixels per metre

The track surface's content width changes with viewport width. The pixels-per-metre conversion is computed once per round on race start, NOT once per frame:

```ts
// In useRaceEngine.ts
const surfaceEl = ref<HTMLElement | null>(null) // the .race-track__surface
let pxPerMeter = 0

function startRound(round: Round) {
  const rect = surfaceEl.value!.getBoundingClientRect()
  const usableWidth = rect.width
    - $track-finish-line-padding      // 8px
    - $track-horse-size / 2           // 12px (so the swatch CENTRE crosses FINISH, not its trailing edge)
  pxPerMeter = usableWidth / round.distance
}
```

**Resize handling:** if the user resizes the viewport mid-race, `pxPerMeter` becomes stale and runners drift visually but their `distance` (in metres) keeps progressing correctly. **Locked decision:** ignore mid-race resize. Document in executor notes; Phase 6 can add a `ResizeObserver` if it turns into a complaint. No work in Phase 4 for this edge.

### Speed function

Per-frame, per-runner speed in metres per second:

```ts
const BASE_SPEED_MPS = 16    // tuneable; ~5x typical reference mph for visible pace at 1200m
const CONDITION_FLOOR = 0.5  // condition=1 → 0.505 multiplier
const CONDITION_CEIL = 1.0   // condition=100 → 1.0 multiplier
const NOISE_RANGE = 0.25     // ±25% per-frame jitter — produces visible overtakes

// speedMps = BASE * (CONDITION_FLOOR + (condition / 100) * (CONDITION_CEIL - CONDITION_FLOOR)) * (1 + noise)
//   where noise = (rng() - 0.5) * 2 * NOISE_RANGE   // ∈ [-0.25, +0.25]
```

Effective speed range: `BASE * 0.505 * 0.75 ≈ 6.06 m/s` (worst-condition unlucky frame) → `BASE * 1.0 * 1.25 = 20 m/s` (best-condition lucky frame). At 1200m, that's ~60s for the worst horse and ~60s for the best horse — too long. **Adjusted lock:** `BASE_SPEED_MPS = 60`, giving:
- Round 1 (1200m): `1200 / (60 * 0.5)` = 40s worst-case, `1200 / (60 * 1.0)` = 20s best-case → **~20–40s per round**, **~2–4 minutes for the full 6-round series**.
- Round 6 (2200m): `2200 / 30` = 73s worst-case, `2200 / 60` = 37s best-case.

The series should run in roughly 3–5 minutes; that's the reviewer-watchability target. `BASE_SPEED_MPS = 60` is the locked value (executor may nudge ±20% during checkpoint).

### Per-frame loop

```ts
let lastTimestamp = 0
let rafId = 0

function tick(timestamp: number) {
  if (lastTimestamp === 0) {
    lastTimestamp = timestamp
    rafId = requestAnimationFrame(tick)
    return
  }
  const dtSec = (timestamp - lastTimestamp) / 1000   // delta time in seconds
  lastTimestamp = timestamp

  // Update each runner's distance in pure JS (NOT in Vue reactive land).
  // Build the next-frame positions array, then commit ONCE to the store.
  const next = positionsRef.value.map(p => {
    if (p.distance >= round.distance) return p          // already finished
    const speed = computeSpeed(horsesById.get(p.horseId)!, rng)  // m/s
    const advance = speed * dtSec                                // metres this frame
    return { ...p, distance: Math.min(round.distance, p.distance + advance) }
  })

  // Write CSS variables directly to the lane DOM refs — NO Vue diff per frame.
  for (let i = 0; i < next.length; i++) {
    const x = next[i].distance * pxPerMeter
    laneRunnerRefs[i].style.setProperty('--runner-x', `${x}px`)
  }

  // Has the round finished? (every runner.distance >= round.distance)
  const allFinished = next.every(p => p.distance >= round.distance)
  if (allFinished) {
    finishRound(next)   // commit final positions + advance to next round
    return              // no requestAnimationFrame — loop ends here for this round
  }

  // ONE store commit per frame, batching all 10 runner updates.
  // The committed payload is what Vue reactivity sees; the DOM writes above
  // are an optimisation for visual smoothness.
  commitPositions(next)

  rafId = requestAnimationFrame(tick)
}
```

**Critical pattern:** the per-frame DOM writes happen via `el.style.setProperty('--runner-x', ...)`, not via Vue prop bindings. Vue receives ONE position commit per frame (batched), used for any non-runtime-critical reads (e.g. round-finished detection in template). The runner's visual position is GPU-driven through the CSS variable.

**Pause:**

```ts
function pause() {
  if (rafId !== 0) cancelAnimationFrame(rafId)
  rafId = 0
  lastTimestamp = 0   // ← critical: zero this so the next resume's first tick treats itself as t=0
                      //   and doesn't add the paused interval to dt
  commitStatus('paused')
}
```

**Resume:**

```ts
function resume() {
  commitStatus('running')
  rafId = requestAnimationFrame(tick)   // first tick will re-seed lastTimestamp
}
```

The `lastTimestamp = 0` reset is the ENTIRE pause-without-snap mechanism. On the first frame after resume, `lastTimestamp === 0`, so `tick` reseeds it and returns without advancing — `dtSec` is 0 for that frame. The next frame uses a normal delta. No snap.

**FPS target:** 60fps where the browser permits; the loop is delta-time-based so any framerate produces correct distance progression. RACE-07 explicitly demands framerate-independence.

**Determinism in tests (TEST-02):** `computeSpeed` accepts an injected `rng: () => number` (defaults to `Math.random`). Vitest passes a mulberry32 seeded PRNG (the same one Phase 3 plan 03-01 uses) to assert exact tick-by-tick outcomes.

---

## Round Completion Flow

When the last runner crosses FINISH (`allFinished === true` in the rAF loop):

1. **Frame N:** rAF tick detects `allFinished`. Commits final positions to the store. Calls `finishRound(positions)`.
2. **`finishRound`:**
   - Dispatches `results/append` (Phase 5 will populate this — Phase 4 stubs it: the dispatch goes through, the results module ignores or writes to a placeholder until Phase 5 fills it. Phase 4 commits the round's order to a local closure for handoff.)
   - Updates `currentRoundIndex += 1`
   - **If `currentRoundIndex < 6`:** Commits the new round's runners (zip lane 1..10 to the new round's `runners` ids), resets each `RunnerPosition.distance` to 0, recomputes `pxPerMeter` for the new distance, sets distance label to the new round's `Nth Lap — Xm`, and after **800ms** calls `tick(performance.now())` to start the next round.
   - **If `currentRoundIndex === 6` (round 6 complete):** Commits `status: 'finished'`. Distance label changes to `Series complete — Generate Program to run again`. Top-bar Start button becomes disabled (per FSM table); Generate Program becomes enabled (per FSM table — race is no longer running/paused).

3. **Inter-round transition (lock):** **Hard cut**, no fade. The 800ms pause between rounds is just dead time on the rAF loop (no animation runs); the visual change is instantaneous when the new round commits. Reasoning:
   - A fade requires a CSS transition or a tween, which adds another animation primitive to the codebase
   - Hard cut + 800ms breath gives the reviewer's eye time to register "round N done" before round N+1 starts
   - Phase 5 (Results panel) will use the same 800ms gap to slot in the new results table without flicker

   The 800ms is tuneable at human-verify; locked for the contract.

4. **Round-complete suffix (during the 800ms):** distance label shows `{Nth} Lap — {distance}m · Complete` with `· Complete` in `$color-text-dim`. Then it flips to the next round's label.

5. **No "round number" badge in the corner.** The distance label IS the round indicator. Adding a separate badge duplicates the information surface for no signal gain.

---

## Component Inventory (Phase 4 executor scope)

| Component | Path | Phase 4 API | Notes |
|-----------|------|-------------|-------|
| `<RaceTrack>` | `src/features/race/components/RaceTrack.vue` | Props: none. Reads via `useRace()`, `useProgram()`, `useHorses()`. Mounts `<RaceLane>` × 10 + `<FinishLine>` + `<RaceDistanceLabel>`. Owns the rAF loop via `useRaceEngine()`. | **Replaces `<TrackPlaceholder>`.** Delete `TrackPlaceholder.vue` in the same commit. Update `AppLayout.vue`'s import. |
| `<RaceLane>` | `src/features/race/components/RaceLane.vue` | Props: `laneIndex: number`, `horse: Horse`, `runnerX: number`. Renders the lane number cell + the runner positioning element. | The runner element holds an exposed ref so the parent can write `--runner-x` directly per frame. |
| `<FinishLine>` | `src/features/race/components/FinishLine.vue` | Props: none. | Pure visual — 4px `$color-accent` strip absolute-positioned to the right of the surface. Tiny but its own SFC so the planner can iterate (e.g. add stripes) without touching `<RaceTrack>`. |
| `<RaceDistanceLabel>` | `src/features/race/components/RaceDistanceLabel.vue` | Props: `text: string` (the full label, e.g. `1st Lap — 1200m` or `1st Lap — 1200m · Paused` or `Series complete — Generate Program to run again`). | Pure presentational — keeps copy variations centralized in the engine composable. |
| `useRaceEngine()` | `src/features/race/composables/useRaceEngine.ts` | Returns `{ start(), pause(), resume(), surfaceRef, laneRunnerRefs }`. Owns the rAF loop, `lastTimestamp`, `pxPerMeter`, the per-frame DOM writes, and the round-completion / round-advance / series-complete flow. Internally dispatches `race/setStatus`, `race/setCurrentRoundIndex`, `race/setPositions` mutations. | NEW composable — separate from `useRace()` (which is the read-only state slice). The engine is the *driver*, the composable is the *reader*. |
| `useRace()` | `src/features/race/composables/useRace.ts` (extend, do not replace) | Extended return: `{ status, currentRoundIndex, positions, start: () => void, pause: () => void, resume: () => void, toggle: () => void }`. Adds three dispatchers + a convenience `toggle()` that picks `start`/`pause`/`resume` based on current `status`. | Same composable Phase 1 shipped; Phase 4 extends in place. |
| `<AppHeader>` | `src/components/AppHeader.vue` (extend, do not replace) | NEW props: `raceLabel?: string` (default `'Start'`), `raceDisabled?: boolean` (default `false`), `generateDisabled?: boolean` (default `false`). The two AppButtons consume these. Emits unchanged. | Stays presentational — the `App.vue` parent computes the values from `useRace().status`. |
| `<AppLayout>` | `src/components/AppLayout.vue` (modify) | Replace the `import TrackPlaceholder` line with `import RaceTrack` and the `<TrackPlaceholder />` use with `<RaceTrack />`. No grid changes. | Single-line swap. |

**Files DELETED in Phase 4:**
- `src/features/race/components/TrackPlaceholder.vue` — Phase 2 component this phase replaces

**Files NOT touched in Phase 4:**
- `<HorseList>`, `<HorseListRow>`, `<HorseSwatch>` — reused as-is
- `<ProgramPanel>`, `<ProgramRoundTable>` — Phase 3 components, unchanged (they read the same Program; nothing about Phase 4 changes Program shape)
- `<SidePanelsPlaceholder>`, `<ResultsPanel>` (which doesn't exist yet) — Phase 5 territory

---

## Race Module Store Surface (Phase 4 populates)

For the planner — the race module's state, mutations, and actions Phase 4 must add. Pre-declared so the planner does not relitigate during plan creation.

**Existing `RaceState`** (Phase 1, unchanged):
```ts
interface RaceState {
  status: RaceStatus           // 'idle' | 'ready' | 'running' | 'paused' | 'finished'
  currentRoundIndex: number    // -1 idle, 0..5 active, 5 final-finished
  positions: ReadonlyArray<RunnerPosition>  // per-runner state for the active round
}
```

**New mutations:**
- `setStatus(state, status: RaceStatus)` — guarded by the FSM transition table; no-op if invalid transition
- `setCurrentRoundIndex(state, index: number)` — accepts -1..5; no further guard
- `setPositions(state, positions: ReadonlyArray<RunnerPosition>)` — replaces array (immutable update)
- `reset(state)` — sets `status: 'ready'`, `currentRoundIndex: -1`, `positions: []` (called when a fresh program lands)

**New actions:**
- `markReady({ commit })` — commits `setStatus('ready')` if current status is `idle` or `finished`. Called by `program/generate` after `setRounds` lands.
- `start({ commit, dispatch, rootState })` — only fires from `ready`; commits `setStatus('running')`, `setCurrentRoundIndex(0)`, builds initial `RunnerPosition[]` from `rootState.program.rounds[0].runners` (lane = i+1, distance = 0), commits `setPositions(...)`, then the engine composable starts the rAF loop
- `pause({ commit })` — only fires from `running`; commits `setStatus('paused')`. The engine composable handles `cancelAnimationFrame`.
- `resume({ commit })` — only fires from `paused`; commits `setStatus('running')`. The engine composable resumes the loop.
- `finishRound({ commit, dispatch, state })` — commits the result for the current round (Phase 5 will fill in the `results/append` payload; Phase 4 dispatches it as a placeholder), advances `currentRoundIndex`, builds new positions for the next round (or commits `setStatus('finished')` if round 6 just completed)

**`useRace()` extended return:**
```ts
interface UseRace {
  status: ComputedRef<RaceStatus>
  currentRoundIndex: ComputedRef<number>
  positions: ComputedRef<ReadonlyArray<RunnerPosition>>
  start: () => void
  pause: () => void
  resume: () => void
  /** Convenience: dispatches start | pause | resume based on current status. */
  toggle: () => void
}
```

**`App.vue` wiring:**
```html
<AppHeader
  :race-label="raceLabel"
  :race-disabled="raceDisabled"
  :generate-disabled="generateDisabled"
  @generate="generate"
  @toggle-race="toggle"
/>
```

---

## Reduced-Motion Contract

Phase 2 declared `@mixin respect-reduced-motion` for hover/transition micro-motion. **The race animation itself MUST run regardless of `prefers-reduced-motion`** — it is the product, not chrome. Disabling motion would break the demo.

**What reduced-motion suppresses in Phase 4:**
- The 120ms button background transitions (already wrapped via the mixin in `<AppButton>`)
- The runner's `box-shadow` transitions (none declared, so n/a)
- Any future inter-round fade (none declared, so n/a)

**What reduced-motion does NOT suppress:**
- The rAF loop and `transform` updates on the runner — RACE-05/06/07 contract
- The visual progression of horses across the track

**Documented compromise:** users with `prefers-reduced-motion: reduce` still see the full race because the race IS the application. We do not ship a "skip animation, show results table only" alternative — that would split the codebase between two flows for a non-target audience (the reviewer is grading the animation). If a real-world user needed this, V2-04 mobile-first or a v2 a11y mode would handle it.

This compromise is documented in code via a comment in `useRaceEngine.ts` and noted in the Phase 4 SUMMARY for transparency.

---

## Copywriting Contract

Inherits Phase 2 + Phase 3 vocabulary in full. New strings introduced in Phase 4:

| Element | Copy | Location |
|---------|------|----------|
| Toggle button label — `idle` / `ready` / `finished` | `Start` | `<AppHeader>` second AppButton (slot content) |
| Toggle button label — `running` | `Pause` | `<AppHeader>` second AppButton (slot content) |
| Toggle button label — `paused` | `Resume` | `<AppHeader>` second AppButton (slot content) |
| Distance label — base format | `{Nth} Lap — {distance}m` (e.g. `1st Lap — 1200m`) | `<RaceDistanceLabel>` — inherited from Phase 2/3, em-dash U+2014 mandatory |
| Distance label — paused suffix | `{Nth} Lap — {distance}m · Paused` (centre-dot U+00B7 then `Paused` in `$color-text-dim`) | `<RaceDistanceLabel>` while `status === 'paused'` |
| Distance label — round-complete interstitial | `{Nth} Lap — {distance}m · Complete` (centre-dot then `Complete` in `$color-text-dim`) | `<RaceDistanceLabel>` during the 800ms inter-round gap |
| Track empty state | `Generate a program to ready the track.` | `<RaceDistanceLabel>` while `status === 'idle'` (no Program) |
| Series complete | `Series complete — Generate Program to run again` | `<RaceDistanceLabel>` while `status === 'finished'` (em-dash U+2014) |
| Lane swatch aria-label | `{horse.name} — lane {laneIndex}` (e.g. `Thunder — lane 3`, em-dash U+2014) | `<HorseSwatch :label>` inside `<RaceLane>` |
| Track region aria-label | `Race track — round {N} of 6, {distance}m` | `<RaceTrack>` root `aria-label` (changes per round) |
| FINISH line aria-label | `Finish line` (sentence-case; the visible bar has no text, the aria provides a name to the absolute-positioned strip) | `<FinishLine>` root |

**Tone:** consistent with Phase 2/3 — concise, active-voice, no marketing copy, no exclamation marks. `Pause` / `Resume` / `Start` are bare verbs, no objects (the action's object is implicit — the race).

**Empty / error states:** the only state that genuinely lacks data is `idle` (no Program). The "ready the track" copy is the empty state for the centre column. There is no error state in Phase 4 — the rAF loop cannot fail in a user-visible way; if `requestAnimationFrame` is missing (impossible in a modern browser), the app fails before reaching this surface.

**Destructive confirmations:** none — Phase 4 introduces no destructive actions. Generate Program while a race is `running` or `paused` is prevented at the button level (disabled), so no confirmation flow is needed.

---

## Layout Grid (inherited from Phase 2)

No grid changes. Centre column is `1fr` between `$col-left-width` (280px) and `$col-right-width` (360px), with `min-width: $col-min-center` (640px). At 1280px viewport: 280 + 16 + 640 (min) + 16 + 360 = 1312 → 32px overflow → triggers the documented horizontal scroll. At 1440px: 280 + 24 + 760 (centre flexes) + 24 + 360 = 1448 → fits with 8px margin.

The race track expands to fill the centre flex cell. At common reviewer viewport widths (1440, 1680, 1920), the surface width is ample for visible motion at all 6 round distances.

---

## Z-Index Discipline (extends Phase 2)

| Token | Value | Usage |
|-------|-------|-------|
| `$z-base` | 0 | Lane fill, lane number cell |
| `$z-sticky-row` | 5 | (Phase 2/3 sticky table headers — unchanged) |
| `$z-track-runner` | 6 | NEW — runner inside its lane |
| `$z-header` | 10 | (Phase 2 sticky top bar — unchanged) |
| `$z-overlay` | 50 | Reserved |
| `$z-modal` | 100 | Reserved |

The runner's z-index of 6 sits above lane chrome but below sticky-row contexts and the header — which are in disjoint scroll containers anyway, so the comparison is academic. Lane stacking among the 10 lanes is handled by source order in the DOM (`v-for` lane 1..10), not z-index.

---

## Interaction Specs (extends Phase 2)

**Transitions in Phase 4:**

- **None on the runner** (locked anti-pattern below)
- The toggle button keeps Phase 2's `120ms ease-out` background transition (`$transition-fast`) — wrapped in `@include respect-reduced-motion`
- The distance label text change is instantaneous — no fade; `Vue v-if`/`v-else` swaps the rendered string on the next reactivity tick

**Cursors:**
- Toggle button: `pointer` when enabled, `not-allowed` when disabled (inherited from `<AppButton>`)
- Track surface: `default` cursor everywhere — no part of the track is interactive in Phase 4 (no click-a-horse, no drag-the-runner)
- Runner: `default` cursor — visual element only

**Hover states:**
- None on lanes, runners, or FINISH line — these are not interactive elements

**Focus states:**
- The track region is not focusable by default (no `tabindex`)
- Phase 4 keyboard navigation: Tab cycles through the two header buttons. The race progresses without keyboard input. There is no Phase 4 keyboard shortcut for Pause/Resume — adding one would be polish for V2.

---

## Registry Safety

| Registry | Blocks Used | Safety Gate |
|----------|-------------|-------------|
| shadcn official | none | not applicable — Vue 3 project; shadcn is React-only |
| (no third-party registries) | — | — |

No external component registries. All Phase 4 components hand-authored under `src/features/race/`. No runtime deps added (Phase 4 stays at `vue` + `vuex`, identical to Phases 1–3). `requestAnimationFrame` is browser-native; no animation library needed and none introduced.

---

## Anti-Patterns (Phase 4 extensions on top of Phase 2's 12)

Phase 2's 12 anti-patterns are still in force. Phase 4 adds:

13. **No CSS transition on the runner's `transform`.** The rAF loop is the source of truth for runner position. A CSS transition would interpolate between frames, conflicting with the next-frame `translateX` write and producing the snap-on-resume bug Phase 4 explicitly forbids (RACE-03). Grep enforcement: `grep -n 'transition.*transform' src/features/race/**/*.vue` returns zero.

14. **No `setInterval` race loop.** `setInterval` drifts under tab throttling, doesn't pause when the tab backgrounds, and ignores frame timing. Animation MUST use `requestAnimationFrame`. CLAUDE.md explicitly. Grep enforcement: `grep -n 'setInterval\|setTimeout(.*tick' src/features/race/**/*.ts` returns zero (the 800ms inter-round gap is allowed via `setTimeout` — it is NOT a race loop, it is a one-shot delay between rounds; this anti-pattern targets per-frame loops only).

15. **No animation libraries.** GSAP, Anime.js, motion-one, framer-motion-equivalent, popmotion — banned. Phase 4 uses raw rAF + raw `transform` writes. Verifier checks `package.json` dependencies for any of: `gsap`, `animejs`, `motion`, `popmotion`, `@motionone/*`, `framer-motion`. Zero matches.

16. **No reading reactive state inside the rAF tick to compute the next position.** Vue's reactivity has overhead per access (proxy traps, dep tracking). At 60fps × 10 runners that's 600 proxy reads per second per runner = 6000 trap calls per second just to compute speeds. Pattern: snapshot the round + horses ONCE on `start`, capture them in a closure, compute pure JS. Commit a single snapshot to the store at the end of each frame for any non-runtime-critical readers.

17. **No per-runner `style="transform: translateX(...)"` reactive binding.** Use the CSS variable + direct DOM ref pattern documented under "RaceLane Contract". Reactive style bindings re-run the diff on every frame even though the swatch internals are unchanged. Grep enforcement: `grep -n ':style="{[^}]*transform' src/features/race/**/*.vue` returns zero.

18. **No new accent colour.** Runners are tinted from `$horse-palette`. The FINISH line is `$color-accent`. The toggle button is `$color-accent`. That is the entire accent budget for the centre column. New colours require a UI-SPEC update, not a one-off hex.

19. **No mid-race FSM short-circuits.** Mutations enforce the transition table. If `race/start` is dispatched while `status !== 'ready'`, the action is a no-op (no commit, no error). Same for `pause` from non-`running`, `resume` from non-`paused`. This makes the FSM the single source of truth and guards against double-clicks during transitions.

20. **No coupling RaceTrack to the FSM display.** `<RaceTrack>` reads `useRace()` for runner positions and round info. The button label/disabled logic lives in `App.vue`'s computed properties (which read the same `useRace()` `.status`). The button DOES NOT reach into `<RaceTrack>` and `<RaceTrack>` does not own button state. Single-direction data flow: store → composables → templates.

---

## Downstream Contracts (Phases 5 – 6)

| Consumer phase | What it inherits from Phase 4 | What it adds |
|----------------|-------------------------------|--------------|
| Phase 5 (Results panel) | The `race/finishRound` action's payload contains the finishing order — Phase 5 writes the `results/append` mutation payload that Phase 4 stub-dispatches. The 800ms inter-round gap gives Results panel time to slot in a new table without flicker. | `<ResultsPanel>` replacing the SidePanelsPlaceholder bottom half. Same sticky-chain pattern as ProgramPanel. |
| Phase 6 (E2E + CI) | Stable selectors: `.race-track`, `.race-lane`, `.race-lane__runner`, `.race-track__finish-line`, `.race-track__distance-label`. The toggle button keeps `data-testid` discoverable via slot text + variant class. | Playwright assertions on lane count, FINISH line visibility, distance label content per round, toggle button label per state, position-snap-on-resume check (records `--runner-x` per lane before pause, after 100ms hold, after resume — asserts monotonic non-decreasing progression). |

**Dimensions later phases must not change without updating this spec:**
- `$track-lane-height` 44px (Results panel may share the same row height for visual cohesion — currently uses `$row-height` which equals 44px)
- `$track-finish-line-width` 4px (Phase 6 E2E asserts visibility; changing the width breaks the selector if it's targeted by computed style)
- 10 lanes — fixed by the brief (PROG-02: each round selects 10 horses)

**Tokens later phases may extend:**
- `$color-success` (already declared Phase 2) — Phase 5 may use it for a "round complete" badge in Results
- A `$color-leader-highlight` if Phase 6 polish wants a leader outline on the track — would alias `$color-accent-ring`

---

## Checker Sign-Off

- [ ] Dimension 1 Copywriting: PASS (FSM button labels, distance label variants for all 5 states, lane/track aria-labels, all in one table)
- [ ] Dimension 2 Visuals: PASS (component inventory with paths + APIs, layout structure ASCII, z-index scale extension, anti-pattern list extended to 20)
- [ ] Dimension 3 Color: PASS (no new accent introduced; FINISH line accent allowance pre-declared by Phase 2; runner tints from data palette; explicit 60/30/10 verification)
- [ ] Dimension 4 Typography: PASS (lane number, distance label, suffix variants — all sized from existing Phase 2 4-size scale, no new sizes)
- [ ] Dimension 5 Spacing: PASS (every new `$track-*` token is a 4-multiple; explicit traceability to existing `$space-*`)
- [ ] Dimension 6 Registry Safety: PASS (no third-party registries; no runtime deps added; animation library ban codified as anti-pattern #15)

**Approval:** pending
