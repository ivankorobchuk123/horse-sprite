# Deferred Items — Phase 06

Out-of-scope discoveries logged during plan execution. These are NOT bugs created by current work — they are pre-existing issues that fall outside the current task's scope per the Scope Boundary rule.

## Discovered during Plan 06-02 execution

### ROADMAP.md Phase 4 plan list contains Phase 2 plan stubs (pre-existing typo)

**File:** `.planning/ROADMAP.md` lines 81–84
**Issue:** The "Phase 4: Race Engine & Track" `**Plans**: 4 plans` list erroneously contains four bullets that name Phase 2 plans (`02-01-PLAN.md`, `02-02-PLAN.md`, `02-03-PLAN.md`, `02-04-PLAN.md`) with `[x]` and `[ ]` markers, instead of `04-01-PLAN.md` … `04-04-PLAN.md`. The Phase 4 progress row (line 124) correctly reads `4/4 Complete    | 2026-04-27`, so this is a content typo in the per-phase plan listing only — the high-level state is right.
**Why deferred:** Pre-existed Plan 06-02. Not caused by current work, not blocking TEST-04, not part of any 06-02 acceptance gate. Fixing it would be a documentation hygiene pass, not a 06-02 deliverable.
**Recommended fix:** Replace the four `02-XX-PLAN.md` lines under "Phase 4: Race Engine & Track" with the actual Phase 4 plans from `.planning/phases/04-race-engine-track/` (04-01 through 04-04). One-line task for a future doc-hygiene plan or for the milestone-close audit.
