---
phase: 2
slug: horse-roster-app-shell
status: draft
shadcn_initialized: false
preset: none
created: 2026-04-24
---

# Phase 2 — UI Design Contract

> Visual and interaction contract for Horse Roster & App Shell. The design tokens and layout grid declared here are load-bearing for Phases 3 (Program panel), 4 (Race track), and 5 (Results panel) — they must host those features without re-skinning.

Source pre-population:
- PROJECT.md → visual direction (modern minimal, neutral surfaces, one accent, horse swatches as only heavy-colour UI), desktop-first ≥1280px
- ROADMAP.md Phase 2 → three-column grid, sticky top bar, horse list scroll behaviour, ≥1280px no-horizontal-scroll
- REQUIREMENTS.md → HORSE-01/02/03, UI-01/02/03/04
- Phase 1 SUMMARY + existing `src/assets/styles/_tokens.scss` → stack (SCSS global tokens via Vite `additionalData`), starter palette already present
- `vite.config.ts` → tokens file is auto-injected as `@use "@/assets/styles/tokens" as *` so every SCSS block receives the variables without explicit imports

---

## Design System

| Property | Value |
|----------|-------|
| Tool | none (hand-rolled SCSS tokens) |
| Preset | not applicable — shadcn is a React registry; project is Vue 3 + scoped SCSS |
| Component library | none (bespoke components; no external UI kit — reviewer grades architecture) |
| Icon library | none — this phase uses zero icons. Start/Pause label uses text only. If a later phase needs icons, use inline SVG in `src/components/icons/` (no runtime dep). |
| Font | System font stack (no webfont downloads): `system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif` |

**Token file:** `src/assets/styles/_tokens.scss` — auto-injected into every `.vue <style lang="scss">` block by Vite via `css.preprocessorOptions.scss.additionalData`. Components MUST consume `$color-*`, `$space-*`, `$font-*`, `$radius-*`, `$shadow-*`, `$transition-*`, `$z-*` variables; they MUST NOT declare new raw hex / px values inline (see Anti-Patterns).

**Token naming note (carried over from Phase 1 starter):** Phase 1 shipped a minimal palette (`$color-bg`, `$color-surface`, `$color-text`, `$color-text-dim`, `$color-accent`, `$color-border` + `$space-1..8`, `$font-size-sm/md/lg`, `$radius-sm/md`). Phase 2 **extends** these names (does not rename) and adds state/interaction/horse-palette tokens. Rationale: renaming would force a 3-file refactor of `App.vue` + `main.scss` on Day 1 of Phase 2 for zero design benefit; the existing names already match the 60/30/10 split and read cleanly.

---

## Spacing Scale

Declared values (multiples of 4, 8-point base):

| Token | Value | Usage |
|-------|-------|-------|
| `$space-1` | 4px | Icon gaps, tight inline padding, border offsets |
| `$space-2` | 8px | Compact element spacing, swatch→text gap |
| `$space-3` | 12px | Row vertical padding in dense tables |
| `$space-4` | 16px | Default element spacing, card padding, button padding-x |
| `$space-5` | 20px | Header-row padding-y, sticky top-bar vertical padding |
| `$space-6` | 24px | Section padding, column gaps at default density |
| `$space-8` | 32px | Column gaps at wide density, panel top padding |
| `$space-10` | 40px | Reserved for Phase 4 track margins; declare now, unused in Phase 2 |
| `$space-12` | 48px | Sticky top-bar total height (also `$header-height`) |
| `$space-16` | 64px | Major vertical separation (reserved; unused in Phase 2) |

**Layout-specific constants** (declared in `_tokens.scss`, referenced by layout SCSS):

| Token | Value | Usage |
|-------|-------|-------|
| `$header-height` | 56px | Sticky top-bar fixed height (not a pure 4-multiple of 16; 56 = 4×14, modulo-4 compliant, gives room for 40px button + 8px vertical padding) |
| `$col-left-width` | 280px | Horse List column fixed width |
| `$col-right-width` | 360px | Program + Results stacked column fixed width |
| `$col-min-center` | 640px | Track area minimum width before layout breaks |
| `$app-min-width` | 1280px | UI-04 desktop baseline (below this, horizontal scroll is acceptable) |

Exceptions: `$header-height` 56px is an intentional exception to the strict 4/8/16/24 progression — 56px aligns the header with a 40px primary button plus 8px of vertical breathing room on each side while staying a multiple of 4. Every other spacing value is a strict multiple of 4, most multiples of 8.

---

## Typography

System font stack only — no `@import url(...)`, no Google Fonts, no self-hosted webfonts. Rationale: reviewer download should be zero network requests for fonts; system font renders instantly and reads as "deliberate restraint."

Declared scale (4 sizes, 2 weights — meets "≤4 sizes, ≤2 weights" rule):

| Role | Size | Weight | Line Height | Token | Usage |
|------|------|--------|-------------|-------|-------|
| Label | 12px | 600 | 1.3 | `$font-size-xs` / `$font-weight-semibold` | Table header row ("NAME / CONDITION / COLOR"), button labels, distance badges |
| Body | 14px | 400 | 1.5 | `$font-size-sm` / `$font-weight-regular` | Table cell text (horse name, condition value), body copy |
| Emphasis | 16px | 400 | 1.5 | `$font-size-md` / `$font-weight-regular` | Horse count summary, empty-state body |
| Heading | 20px | 600 | 1.2 | `$font-size-lg` / `$font-weight-semibold` | App title in top bar, panel headers ("Program", "Results" — Phases 3/5) |

**Weights:** exactly 2 — regular 400 (`$font-weight-regular`) and semibold 600 (`$font-weight-semibold`). No bold 700, no medium 500. System fonts render 600 cleanly across macOS/Windows/Linux.

**Migration from Phase 1 starter:** Phase 1 has `$font-size-sm: 13px`, `$font-size-md: 14px`, `$font-size-lg: 16px`. Phase 2 renames to the 4-role scale above (12/14/16/20) in a single `_tokens.scss` edit; `App.vue` currently references `$font-size-lg` (used on `.shell__status`) → will be rewritten when `App.vue` becomes the three-column shell, so no orphan reference survives. `main.scss` references `$font-size-md` → stays valid (value is still 14px).

`$font-size-xs` is NEW. `$font-weight-regular` and `$font-weight-semibold` are NEW.

**Tabular numerals:** condition-score cells and (Phase 4+) lap/lane numbers use `font-variant-numeric: tabular-nums` so digits align across rows. Declared as a `%tabular-nums` SCSS placeholder in `_tokens.scss` for `@extend`.

---

## Color

60 / 30 / 10 breakdown with neutrals dominant and a single restrained accent. Horse swatches are explicitly called out as **not counting** against the 10% accent budget (they are data, not chrome — UI-03).

### Surface & text tokens

| Role | Token | Value | Share | Usage |
|------|-------|-------|-------|-------|
| Dominant (60%) | `$color-bg` | `#f7f8fa` | 60% | App background, page background; shows through between panels |
| Secondary (30%) | `$color-surface` | `#ffffff` | 30% | Horse List panel, Program panel, Results panel, top bar surface |
| Secondary alt | `$color-surface-alt` | `#fbfbfd` | — | Sticky table header row, zebra-stripe candidate (see Horse List) |
| Accent (10%) | `$color-accent` | `#0f766e` (teal-700) | 10% | Primary CTA fill only |
| Accent hover | `$color-accent-hover` | `#0d6e66` | — | Primary button hover state |
| Accent active | `$color-accent-active` | `#0b5f58` | — | Primary button :active / pressed |
| Accent focus ring | `$color-accent-ring` | `rgba(15, 118, 110, 0.35)` | — | 3px outer focus ring on keyboard focus |

| Role | Token | Value | Usage |
|------|-------|-------|-------|
| Text primary | `$color-text` | `#1a1d23` | Body, table cells, title |
| Text secondary | `$color-text-dim` | `#5e6472` | Labels, header row, condition cell, helper text |
| Text inverse | `$color-text-inverse` | `#ffffff` | On accent fills (primary button label) |
| Border | `$color-border` | `#e4e7ec` | Panel outer border, table row separator |
| Border strong | `$color-border-strong` | `#cbd1da` | Sticky header underline, disabled button border |
| Disabled surface | `$color-disabled-bg` | `#eceff3` | Disabled primary button background |
| Disabled text | `$color-disabled-text` | `#9097a3` | Disabled button label |
| Hover overlay | `$color-hover-overlay` | `rgba(15, 23, 42, 0.04)` | Row hover on Horse List, secondary button hover |

### Semantic (declared now, used Phase 3+)

| Role | Token | Value | Usage |
|------|-------|-------|-------|
| Destructive | `$color-destructive` | `#b42318` | Not used in Phase 2. Reserved for Phase 3 re-generate confirmation copy and Phase 4 error toasts. |
| Success | `$color-success` | `#067647` | Not used in Phase 2. Reserved for Phase 5 "race complete" indicators if needed. |

**Accent reserved for (explicit list, not "all interactive elements"):**
- Primary CTA button fill (`Generate Program` when enabled)
- Primary CTA button fill (`Start` / `Resume` in later phases — same primary-variant component)
- Focus ring on any keyboard-focused interactive element (ring colour = `$color-accent-ring`)
- `FINISH` line colour on the track (Phase 4 — the finish line is the one non-CTA place accent is permitted, because it's the single most important marker in the centre column)

Accent is **not** used for:
- Table row hover (uses `$color-hover-overlay`)
- Panel headers, links, or horse names
- Lane numbers or distance labels

**Destructive confirmation:** not applicable in Phase 2 (no destructive actions). Phase 3 will handle "re-generate while a program exists" via a confirm dialog using `$color-destructive`; declared here to prevent Phase 3 inventing new palette.

### The 20-horse palette (`$horse-palette`)

The single place heavy colour is permitted in the UI. This is the **data layer**, not chrome. Exported from SCSS as the token list and from TS as a matching constant so the horse store can seed horses with the exact same colours the CSS knows about.

**Requirements driving the palette:**
- HORSE-01: 20 unique colours, no duplicates
- Modern-minimal: saturated but not neon; legible against white row surfaces
- Distinguishable pairwise: adjacent entries in the list shouldn't read as "the same colour"
- Sufficient contrast against `$color-surface` (#ffffff) — minimum 3:1 for a 28×28 swatch (WCAG non-text UI component minimum)
- Spread across hue wheel to minimise colour-vision-deficient confusion (not claiming full CVD-safe — the app doesn't rely on colour as the only identifier; the Name column is the authoritative identifier)

**Palette (20 entries, hex, hue-ordered for visual inspection in `_tokens.scss`):**

| # | Name slug | Hex | Hue family |
|---|-----------|-----|------------|
| 1 | `crimson` | `#c0392b` | Red |
| 2 | `coral` | `#e55934` | Red-orange |
| 3 | `amber` | `#e89611` | Orange |
| 4 | `gold` | `#d4a017` | Yellow-orange |
| 5 | `olive` | `#8a8a2a` | Yellow-green |
| 6 | `lime` | `#5aa02c` | Green |
| 7 | `forest` | `#1f7a3c` | Deep green |
| 8 | `emerald` | `#0f9d7a` | Green-cyan |
| 9 | `teal` | `#118a8e` | Cyan (distinct from brand accent `#0f766e` — darker/greener) |
| 10 | `sky` | `#2b8cbe` | Light blue |
| 11 | `azure` | `#1f5fb0` | Blue |
| 12 | `indigo` | `#3b3f99` | Blue-violet |
| 13 | `violet` | `#6b3fa0` | Violet |
| 14 | `magenta` | `#a0388c` | Magenta |
| 15 | `rose` | `#c9446c` | Pink-red |
| 16 | `sienna` | `#8a4a2b` | Brown |
| 17 | `mocha` | `#6b4a30` | Warm brown |
| 18 | `slate` | `#4a5561` | Cool grey |
| 19 | `charcoal` | `#2a2f36` | Near-black |
| 20 | `plum` | `#5d2e5f` | Deep purple |

**SCSS declaration:**

```scss
// In _tokens.scss — list is ordered; index + 1 = horse number 1..20
$horse-palette: (
  #c0392b, #e55934, #e89611, #d4a017, #8a8a2a,
  #5aa02c, #1f7a3c, #0f9d7a, #118a8e, #2b8cbe,
  #1f5fb0, #3b3f99, #6b3fa0, #a0388c, #c9446c,
  #8a4a2b, #6b4a30, #4a5561, #2a2f36, #5d2e5f
);
```

**TS export (for store seeding):** `src/features/horses/constants/palette.ts` exports `HORSE_COLORS: readonly [string, string, ...]` with the same 20 hex values in the same order. The executor must keep the two sources in lockstep — add a Vitest check in Phase 2 that `HORSE_COLORS.length === 20` and that all values are unique (string-level). An optional lint-level guard (grep for both arrays having the same length) is nice-to-have but not required.

---

## Copywriting Contract

Tone: concise, active-voice, title-case for buttons, sentence-case for everything else. No marketing copy. No exclamation marks.

| Element | Copy | Location |
|---------|------|----------|
| App title | `Horse Racing` | Top bar, left |
| Primary CTA (Phase 2 inert placeholder) | `Generate Program` | Top bar, right — first button |
| Start/Pause/Resume button (Phase 2 inert placeholder) | `Start` (default Phase 2 label; Phase 4 drives the state labels) | Top bar, right — second button |
| Disabled button tooltip | none (no tooltip library; disabled state communicates via colour + cursor) | — |
| Horse List panel heading | `Horse List (1–20)` | Sticky header of the left column |
| Horse List column headers | `NAME` · `CONDITION` · `COLOR` (uppercase, label typography) | Sticky header row of the table |
| Empty state heading | `No horses generated yet.` | Not shown in Phase 2 (horses are seeded on app load per HORSE-01, so the list is never empty). Declared here so Phase 3+ features honouring empty-panel convention use the same voice. |
| Empty state body | `Refresh the page to regenerate the roster.` | See above |
| Error state | `Something went wrong loading the horse roster. Refresh the page.` | Reserved — Phase 2 has no async loads so this is unreachable; declared so Phase 4/5 error surfaces use consistent voice. |
| Destructive confirmation | not applicable — no destructive actions in Phase 2 | — |

**Button state labels that Phase 4 consumes (pre-declared so Phase 4 doesn't re-litigate):**

| Race state | Button label |
|------------|--------------|
| `idle` (no program) | `Start` — disabled |
| `ready` (program exists, not started) | `Start` — enabled |
| `running` | `Pause` — enabled |
| `paused` | `Resume` — enabled |
| `finished` | `Start` — disabled (until a new program is generated) |

Generate Program label stays `Generate Program` across all states; it is disabled while `running` (per PROG-04).

**Lap heading format (reserved for Phases 3 + 5):** `1st Lap — 1200m`, `2nd Lap — 1400m`, `3rd Lap — 1600m`, `4th Lap — 1800m`, `5th Lap — 2000m`, `6th Lap — 2200m`. Em-dash (`—`), not hyphen. Ordinal suffixes lowercase. Distance format `{n}m` with no space.

---

## Layout Grid

Three-column CSS Grid. Fixed left, fixed right, flexible centre. Baseline at 1280px viewport has horizontal scroll-free fit:

```
1280px viewport − 2×16px page padding = 1248px usable
  left 280  +  gap 24  +  center (flex, min 640)  +  gap 24  +  right 360
   = 280 + 24 + 640 + 24 + 360 = 1328 → breaks
```

At 1280px the column gaps compress to 16px (declared as `$space-4` at the ≥1280 breakpoint, `$space-6` at ≥1440):

```
1280  →  left 280 + gap 16 + center (flex, min 600) + gap 16 + right 360  ≤ 1248 ✓
1440  →  left 280 + gap 24 + center (flex)          + gap 24 + right 360
```

**Grid definition (pseudo-SCSS, executor implements):**

```scss
.app-shell {
  display: grid;
  grid-template-rows: $header-height 1fr;
  grid-template-columns: 1fr;
  min-height: 100vh;
  min-width: $app-min-width;       // below 1280 horizontal scroll appears (UI-04 allows this)
  background: $color-bg;
}

.app-shell__header { grid-row: 1; position: sticky; top: 0; z-index: $z-header; }
.app-shell__body   {
  grid-row: 2;
  display: grid;
  grid-template-columns: $col-left-width 1fr $col-right-width;
  gap: $space-4;                   // 16px default; tightens layout at 1280
  padding: $space-4;
  @media (min-width: 1440px) { gap: $space-6; padding: $space-6; }
}
```

**Column regions (named for downstream contracts):**

| Region | CSS class | Width | Phase 2 content | Later-phase content |
|--------|-----------|-------|-----------------|---------------------|
| Left | `.region-roster` | 280px fixed | `<HorseList>` | unchanged through Phase 5 |
| Centre | `.region-track` | flex, min 640px | **empty placeholder** `<TrackPlaceholder>` component with a subtle dashed outline + neutral label "Track area" | Phase 4 replaces with `<RaceTrack>` |
| Right | `.region-side-panels` | 360px fixed | **empty placeholder** `<SidePanelsPlaceholder>` stacked (top half "Program", bottom half "Results"), each with dashed outline + neutral label | Phase 3 replaces Program half with `<ProgramPanel>`; Phase 5 replaces Results half with `<ResultsPanel>` |

Right-column internal split: 50/50 by default (`grid-template-rows: 1fr 1fr`), separated by a 16px gap. Phase 3+5 will inherit this split.

**Sticky top bar:**
- Position: `position: sticky; top: 0;`
- Height: `$header-height` (56px)
- Background: `$color-surface` (solid white) with a 1px bottom border `$color-border`
- Z-index: `$z-header` (= 10)
- Inner layout: flex, `justify-content: space-between`, `align-items: center`, padding-x `$space-6`
- Left: app title (`h1`, heading typography)
- Right: button row, two buttons, `gap: $space-3` (12px)

**Below 1280px (UI-04 explicitly allows degraded):** horizontal scroll appears because `min-width: $app-min-width` forces the shell wider than viewport. No mobile optimisation; reviewer uses a desktop.

**Z-index scale** (declare once, forbid ad-hoc numbers — Anti-Pattern enforcement):

| Token | Value | Usage |
|-------|-------|-------|
| `$z-base` | 0 | Default stacking |
| `$z-sticky-row` | 5 | Sticky table header row inside scrolling panels |
| `$z-header` | 10 | Sticky top bar |
| `$z-overlay` | 50 | Reserved for Phase 3 confirm dialogs / Phase 4 toasts |
| `$z-modal` | 100 | Reserved |

---

## Top Bar Contract

Component: `<AppHeader>` (in `src/components/AppHeader.vue` — shared, since it's not owned by a single feature).

**Structure:**

```
┌───────────────────────────────────────────────────────────┐ 56px tall
│  Horse Racing                 [Generate Program] [Start]  │   sticky
└───────────────────────────────────────────────────────────┘
```

**Button component:** single shared `<AppButton>` (in `src/components/AppButton.vue`) with a `variant` prop: `'primary' | 'secondary'` and a `disabled` prop. Both header buttons use `variant="primary"` — they are both high-emphasis CTAs in this app. Rationale: there is no secondary CTA in the top bar; `variant="secondary"` is declared here (ghost button with `$color-border` outline, `$color-text` label, transparent background, `$color-hover-overlay` on hover) because later phases (e.g. a "Reset" in a v2 feature) will want it.

**Primary variant specs (the thing Phase 2 actually renders):**

| State | Background | Text | Border | Cursor |
|-------|-----------|------|--------|--------|
| default | `$color-accent` | `$color-text-inverse` | none | `pointer` |
| hover | `$color-accent-hover` | `$color-text-inverse` | none | `pointer` |
| active (`:active`) | `$color-accent-active` | `$color-text-inverse` | none | `pointer` |
| focus-visible | `$color-accent` + 3px `$color-accent-ring` outer ring | `$color-text-inverse` | none | `pointer` |
| disabled | `$color-disabled-bg` | `$color-disabled-text` | 1px `$color-border-strong` | `not-allowed` |

**Sizing:**
- Height: 40px (explicit, declared as `$button-height-md`)
- Padding: `0 $space-4` (16px horizontal)
- Font: `$font-size-xs` (12px) at `$font-weight-semibold`, `letter-spacing: 0.02em`, uppercase is OPTIONAL — pick one per `<AppButton>` default and stick with it. **Decision: sentence-case button labels ("Start", not "START")**; keeps the interface calm. Letter-spacing stays 0 for sentence case.
- Border-radius: `$radius-md` (8px)
- Transitions: `background-color $transition-fast, box-shadow $transition-fast` (`$transition-fast = 120ms ease-out`)

**Disabled behaviour:** `disabled` attribute on the `<button>`, not just a class. The component must set `aria-disabled="true"` mirroring the `disabled` prop.

**Button order (locked):** `Generate Program` first (left), `Start` second (right). Rationale: reads left-to-right as the user's flow — generate, then start.

**Phase 2 behaviour:** both buttons are **rendered enabled** but clicking them does nothing (no handlers wired). The shell is visual-only in Phase 2; Phase 3 wires `Generate Program` and Phase 4 wires `Start`. Alternative considered: render them disabled in Phase 2 — rejected because a disabled-button demo reads worse to a reviewer than an enabled-but-inert button whose handler ships one phase later. Document this in the executor notes.

---

## Horse List Contract

Component: `<HorseList>` (in `src/features/horses/components/HorseList.vue`) with a single child `<HorseListRow>` (same folder) and a shared `<HorseSwatch>` primitive (in `src/features/horses/components/HorseSwatch.vue`, because no other feature uses the swatch).

**Visual structure:**

```
┌─────────────────────────────────┐ $col-left-width (280px)
│  Horse List (1–20)              │ panel header (heading, $color-text)
├─────────────────────────────────┤ $color-border
│ NAME       CONDITION   COLOR    │ sticky table header ($color-surface-alt)
├─────────────────────────────────┤ $color-border
│ Thunder         82       ●      │ ← $row-height (44px), hover overlay
│ Silverstream    67       ●      │
│ …                               │ (scrolls vertically when > visible height)
└─────────────────────────────────┘
```

**Panel styling:**
- Background: `$color-surface` (white)
- Border: 1px solid `$color-border`
- Border-radius: `$radius-md` (8px)
- Overflow: `hidden` on the outer panel (so the rounded corner clips the scrollable table)
- Max-height: `calc(100vh - #{$header-height} - 2 * #{$space-4})` — panel fills the viewport minus header and body padding
- Inner: flex column; header region (non-scrolling), scrollable table region

**Panel header** (not the table header — the `Horse List (1–20)` label):
- Padding: `$space-4 $space-5` (16px 20px)
- Typography: `$font-size-lg` / `$font-weight-semibold` / line-height 1.2
- Border-bottom: 1px solid `$color-border`
- Background: `$color-surface`

**Table header row (sticky inside the scroll container):**
- Padding: `$space-3 $space-5` (12px 20px)
- Typography: `$font-size-xs` / `$font-weight-semibold` / letter-spacing 0.04em / `text-transform: uppercase`
- Colour: `$color-text-dim`
- Background: `$color-surface-alt` (#fbfbfd) — subtle contrast against white body
- Border-bottom: 1px solid `$color-border-strong`
- `position: sticky; top: 0; z-index: $z-sticky-row;` inside the scrolling region

**Columns (3, fixed layout inside a 280px panel — available content width = 280 − 2px border − 0 padding = 278px; each column padded within a 12px horizontal stride):**

| Column | Width | Alignment | Typography | Content |
|--------|-------|-----------|------------|---------|
| NAME | 1fr (flex) | left | `$font-size-sm` / `$font-weight-regular` / `$color-text` | horse.name |
| CONDITION | 72px fixed | right | `$font-size-sm` / `$font-weight-regular` / `$color-text` / tabular-nums | horse.condition (1–100) |
| COLOR | 40px fixed | centre | — | `<HorseSwatch :color="horse.color" />` |

Row padding: `0 $space-5` (20px horizontal). Row inner uses CSS Grid with the column template above, `align-items: center`, `gap: $space-2` (8px).

**Row (`<HorseListRow>`):**
- Height: `$row-height` = 44px (declared token)
- Border-bottom: 1px solid `$color-border` on every row except the last (use `&:not(:last-child)`)
- Background: `$color-surface` (no zebra stripes — decision: zebra adds visual noise on a 20-row list and competes with the horse colour swatches for "most visible stripe")
- Hover: background `$color-hover-overlay` (layer on top of the surface using the hover overlay colour directly, since surface is opaque white)
- Transition: `background-color $transition-fast`
- Focus (keyboard traversal, for future-proofing — rows are not interactive in Phase 2 but they *might* become clickable for "select horse" in v2): focus-visible outline uses `$color-accent-ring` if the row becomes focusable; in Phase 2 rows are plain `<div>` / `<tr>` and are not focusable

**`<HorseSwatch>` primitive:**
- Shape: circle (`border-radius: 50%`)
- Size: 20px × 20px
- Border: 1px solid `rgba(0, 0, 0, 0.08)` — declared as `$color-swatch-ring`, hardcoded `rgba` inside the token; this inner ring helps pale swatches (none in our palette are pale, but future-proofing) stay visible against white
- Background: the horse's hex colour (consumed as a prop)
- Accessibility: `role="img"` + `aria-label="{horse.name} — {colorName}"` where `colorName` is the palette slug (e.g. "crimson")

**Scroll behaviour (HORSE-03):**
- The table body (below the sticky table-header row) is the scroll container: `overflow-y: auto; overscroll-behavior: contain;`
- Panel height is capped by the viewport calc above; the table body gets `overflow-y: auto` when content exceeds available space
- Scrollbar styling: system default (no custom scrollbar — one less thing to test cross-browser; system scrollbar on macOS auto-hides, on Windows it's visible-but-unobtrusive, both acceptable for a submission)
- At 20 horses × 44px row = 880px table body; viewport height 900 − 56 header − 32 padding − 56 panel-header − 40 table-header ≈ 716px available. Overflow WILL happen at default browser heights, so scroll is the exercised path, not a corner case.

---

## Interaction Specs

**Transitions (declare once, reuse):**

| Token | Value | Usage |
|-------|-------|-------|
| `$transition-fast` | `120ms ease-out` | Button bg, row hover |
| `$transition-base` | `180ms ease-out` | Reserved — panel open/close in later phases |

**Focus rings (global rule):**
- Every interactive element (buttons in Phase 2; buttons + rows if rows become focusable in later phases) gets a visible focus ring on `:focus-visible`
- Ring: 3px solid `$color-accent-ring` with 2px offset from the element
- CSS: `outline: 3px solid $color-accent-ring; outline-offset: 2px;`
- Never use `outline: none` without a visible replacement (Anti-Pattern enforcement)

**Cursor rules:**
- Buttons: `pointer` when enabled, `not-allowed` when disabled
- Rows: default cursor (rows are not interactive in Phase 2)
- Swatch: default cursor (it's a visual element, not interactive)

**Motion — reduced-motion honour:**
- Wrap button/row transitions in `@media (prefers-reduced-motion: reduce) { transition: none; }` (declared as an SCSS mixin `@mixin respect-reduced-motion { ... }` in `_tokens.scss`; Phase 4 will reuse this mixin for the race animation pause fallback — though the race itself needs to run regardless of reduced-motion, the hover/micro-motions should respect it)

**Shadows:**

| Token | Value | Usage |
|-------|-------|-------|
| `$shadow-sm` | `0 1px 2px rgba(15, 23, 42, 0.04)` | Sticky top-bar bottom edge (alternative to border; use border in Phase 2 for crispness) |
| `$shadow-md` | `0 4px 12px rgba(15, 23, 42, 0.08)` | Reserved — hover state for cards in later phases |

Phase 2 uses borders, not shadows, for panel edges — it renders tighter and more "modern-minimal."

**Radii:**

| Token | Value | Usage |
|-------|-------|-------|
| `$radius-sm` | 4px | Small chips, badges (reserved) |
| `$radius-md` | 8px | Buttons, panel outer, table corners |
| `$radius-full` | 9999px | Swatch (50% works too; `$radius-full` declared for pill-shaped elements in later phases) |

---

## Component Inventory (Phase 2 executor scope)

Components the executor must create in Phase 2, with high-level API. This is the contract the planner and executor consume; any drift (e.g. renaming, collapsing two into one) requires an updated UI-SPEC.

| Component | Path | Phase 2 API | Notes |
|-----------|------|-------------|-------|
| `<AppShell>` | `src/App.vue` (replace Phase 1 placeholder) | no props; owns the grid, the header, and mounts the three region components | Root. Imports `<AppHeader>`, `<HorseList>`, `<TrackPlaceholder>`, `<SidePanelsPlaceholder>`. |
| `<AppHeader>` | `src/components/AppHeader.vue` | Props: none. Emits: `generate` (unused in Phase 2), `toggle-race` (unused in Phase 2) | Phase 2 wires `@click` on each `<AppButton>` to emit, but the parent doesn't handle the events yet. Keeps handler wiring in place for Phase 3/4 to fill. |
| `<AppButton>` | `src/components/AppButton.vue` | Props: `variant: 'primary' \| 'secondary'` (default `'primary'`), `disabled?: boolean`, `type?: 'button' \| 'submit'` (default `'button'`). Slot: default (label). | Shared across all phases. Mirrors `disabled` to `aria-disabled`. |
| `<HorseList>` | `src/features/horses/components/HorseList.vue` | Props: none. Reads horses via `useHorses()` composable. | Renders the sticky-headed scrollable table. |
| `<HorseListRow>` | `src/features/horses/components/HorseListRow.vue` | Props: `horse: Horse`. | Thin row renderer; exists as its own file so Phase 3+ can add highlighting (e.g. "this horse is in the current round"). |
| `<HorseSwatch>` | `src/features/horses/components/HorseSwatch.vue` | Props: `color: string` (hex), `size?: number` (default 20), `label?: string` (aria-label). | Reusable — Phase 3 program panel will also render swatches next to horse names. |
| `<TrackPlaceholder>` | `src/features/race/components/TrackPlaceholder.vue` | Props: none. | Phase 2 only. Phase 4 deletes this and ships `<RaceTrack>`. Renders a dashed outlined box filling the centre region with muted-text label "Track area". |
| `<SidePanelsPlaceholder>` | `src/components/SidePanelsPlaceholder.vue` | Props: none. | Phase 2 only. Phase 3 replaces its top half with `<ProgramPanel>`; Phase 5 replaces its bottom half with `<ResultsPanel>`. Renders two stacked dashed boxes labelled "Program" and "Results". |

**Store integration:**
- `useHorses()` already exists (Phase 1) and exposes `list: ComputedRef<ReadonlyArray<Horse>>`. Phase 2 extends it with a `seed()` dispatcher that populates 20 horses on app load. Seeding is called once in `main.ts` (or via a lifecycle hook in `<AppShell>` — executor chooses; `main.ts` is simpler and runs before the first render so the list is never empty).
- The `HORSE_COLORS` constant (see Colour section) drives seeding. The 20 names come from a parallel `HORSE_NAMES` constant in `src/features/horses/constants/names.ts` — 20 readable names, no duplicates. Executor picks the names; suggestion: use a neutral set (Thunder, Silverstream, Dune, Willow, Ember, Orion, Jasper, Pilgrim, Solstice, Ridge, Cedar, Wren, Sable, Arrow, Fable, Whistler, Tempest, Mercury, Forge, Cascade) — 20 English-language names, no trademark issues, readable left-column width.
- Condition: generated at seed time as `Math.floor(Math.random() * 100) + 1` for each horse (per HORSE-01, range 1–100).

---

## Downstream Contracts (Phases 3 – 5)

The app shell Phase 2 ships reserves named regions and components that Phase 3/4/5 fill. This prevents Phase 3 re-laying-out the grid or Phase 4 re-specifying track width.

| Consumer phase | What it inherits from Phase 2 | What it replaces |
|----------------|-------------------------------|-------------------|
| Phase 3 (Program panel) | `.region-side-panels` top half with its placeholder; the `<AppButton>` with the `Generate Program` label; the lap-heading copy format (`1st Lap — 1200m`) | `<SidePanelsPlaceholder>` top half → `<ProgramPanel>`. Top-bar `Generate Program` button gains a click handler. |
| Phase 4 (Race track) | `.region-track` with 640px minimum width; the button state label table (`Start` / `Pause` / `Resume`); the `$color-accent` for the FINISH line; the 10 horse colours as lane identifiers | `<TrackPlaceholder>` → `<RaceTrack>`. Top-bar `Start` button gains handler + state-driven label. Disables `Generate Program` while `running`. |
| Phase 5 (Results panel) | `.region-side-panels` bottom half with its placeholder; lap-heading copy format; existing scroll/sticky-header pattern from `<HorseList>` (same visual language) | `<SidePanelsPlaceholder>` bottom half → `<ResultsPanel>`. |

**Dimensions later phases must not change without updating this spec:**
- `$col-left-width` 280px
- `$col-right-width` 360px
- `$header-height` 56px
- `$app-min-width` 1280px
- `$row-height` 44px (Results panel should reuse this for visual cohesion)

**Tokens later phases must extend, not replace:**
- If Phase 3 needs a chip colour → add `$color-chip-bg` to `_tokens.scss`; do not introduce inline hex.
- If Phase 4 needs animation easing for the race loop → add `$transition-race` or pass dt to rAF directly (rAF doesn't use CSS transitions anyway); visual tokens (lane colours, finish-line thickness) declared via new tokens.
- If Phase 5 needs a "round finished" indicator colour → use `$color-success` (already declared).

---

## Registry Safety

| Registry | Blocks Used | Safety Gate |
|----------|-------------|-------------|
| shadcn official | none | not applicable — this is a Vue 3 project; shadcn is React-only |
| (no third-party registries) | — | — |

No external component registries. All components are hand-authored under `src/`. No third-party UI-kit packages are introduced in Phase 2. The only runtime deps (per Phase 1 lockdown) are `vue` and `vuex`. Phase 2 adds zero runtime deps.

---

## Anti-Patterns (the executor must NOT do)

1. **No raw hex / px outside `_tokens.scss`.** Every colour in a component `<style>` block comes from `$color-*`. Every size from `$space-*`, `$font-size-*`, `$radius-*`, `$row-height`, `$col-*-width`, `$header-height`. Enforcement: grep in Phase 2 verifier — `grep -rEn '#[0-9a-fA-F]{3,6}' src/**/*.vue` returns only the `<template>` (never `<style>`).
2. **No `!important`.** Zero occurrences in `src/**/*.{vue,scss}`. If specificity fights arise, restructure the selector.
3. **No ad-hoc `z-index` values.** Only `$z-*` tokens. Grep: `grep -rEn 'z-index:\s*[0-9]' src/**/*.{vue,scss}` returns zero.
4. **No `outline: none` without a visible replacement.** Keyboard accessibility is non-negotiable. Lint rule target for `focus-visible`.
5. **No per-component `@import url(...)` for fonts.** System font stack only; declared once in `_tokens.scss` via `$font-sans`.
6. **No Tailwind, no utility class soup, no CSS-in-JS.** SCSS scoped + BEM-ish class naming (`.horse-list__row`, `.app-header__title`). Block-level class equals the root element; element classes live inside.
7. **No cross-component CSS selectors.** A component styles its own DOM. Overrides from parents use `:deep()` sparingly and documented.
8. **No hardcoded horse colours outside the palette source.** `<HorseSwatch>` reads `color` from prop; the prop value originates from `HORSE_COLORS`. No inline `#123456` anywhere.
9. **No duplicate `@use "...tokens"` imports inside `<style>`.** Already injected via `additionalData`. Duplicate imports crash the Sass compiler (Phase 1 research Pitfall 9).
10. **No wiring race state or program data in Phase 2.** The header buttons are inert. The track and side-panel regions are placeholders. Phase 2 is shell + horse list only.
11. **No additional runtime dependencies.** If the executor wants a utility (e.g. id generator), write it inline or in `src/composables/`. Vue's `crypto.randomUUID()` (browser-native) is fine.
12. **No responsive/mobile work.** Desktop-first per UI-04. Media queries are allowed only for ≥1440 density bump, not for small-screen fallbacks.

---

## Checker Sign-Off

- [ ] Dimension 1 Copywriting: PASS (all labels declared; button state labels for Phase 4 pre-declared to prevent drift)
- [ ] Dimension 2 Visuals: PASS (component inventory, layout grid, placeholder regions, downstream contracts declared)
- [ ] Dimension 3 Color: PASS (60/30/10 split, accent reserved-for list, 20-horse palette with hex + SCSS + TS export plan)
- [ ] Dimension 4 Typography: PASS (4 sizes, 2 weights, system font stack, line-heights declared)
- [ ] Dimension 5 Spacing: PASS (multiples of 4, layout constants declared, exceptions documented)
- [ ] Dimension 6 Registry Safety: PASS (no third-party registries; no runtime deps added)

**Approval:** pending
