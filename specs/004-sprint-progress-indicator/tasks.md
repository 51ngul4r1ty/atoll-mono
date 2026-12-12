---

description: "Task list for Sprint Progress Indicator Styling & Windowing"
---

# Tasks: Sprint Progress Indicator Styling & Windowing

**Input**: Design documents from `/specs/004-sprint-progress-indicator/`  
**Prerequisites**: [plan.md](file:///Users/kevinberry/Source/Open/atoll-mono/specs/004-sprint-progress-indicator/plan.md), [spec.md](file:///Users/kevinberry/Source/Open/atoll-mono/specs/004-sprint-progress-indicator/spec.md), [research.md](file:///Users/kevinberry/Source/Open/atoll-mono/specs/004-sprint-progress-indicator/research.md), [data-model.md](file:///Users/kevinberry/Source/Open/atoll-mono/specs/004-sprint-progress-indicator/data-model.md), [sprint-progress-indicator.md](file:///Users/kevinberry/Source/Open/atoll-mono/specs/004-sprint-progress-indicator/contracts/sprint-progress-indicator.md)

**Organization**: Tasks are grouped by user story to enable independent implementation and testing of each story.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., US1, US2, US3)
- Include exact file paths in descriptions

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Verify baseline build and test health in `@atoll/shared`

- [X] T001 Verify baseline TypeScript check and Jest unit tests pass in `packages/shared/package.json` (`npm --workspace=@atoll/shared run test`)

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Shared theme tokens and core windowing types/sorting needed across all user stories

**⚠️ CRITICAL**: No user story work can begin until this phase is complete

- [X] T002 Add `--sprint-progress-past-color`, `--sprint-progress-current-color`, `--sprint-progress-current-gap-color`, and `--sprint-progress-future-color` to `Theme`, `defaultTheme`, and `darkTheme` in `packages/shared/src/themes/all.ts`
- [X] T003 [P] Create `SprintProgressItem`, `SprintProgressWindow`, and base chronological `startdate` sorting in `packages/shared/src/utils/sprintProgressUtils.ts`

**Checkpoint**: Theme tokens and windowing module skeleton ready — user story implementation can begin

---

## Phase 3: User Story 1 - Accurate Project Sprint Progress Visualization (Priority: P1) 🎯 MVP

**Goal**: Dynamically render sprint dots and connecting lines reflecting the project's actual sprints (with past, current, and future styling, no trailing dots after the final sprint, hover tooltips, and click-to-switch-sprint).

**Independent Test**: Render `SprintViewHeader` with 1, 5, and 10 sprints (at first, middle, and final positions) and verify dot counts, `data-state` attributes, connecting lines, hover tooltips, and `onSelectSprint` invocations.

### Tests for User Story 1

- [X] T004 [P] [US1] Add unit tests for `buildSprintProgressWindow` (empty/unmatched sprint, single sprint, <=10 sprints, chronological ordering) in `packages/shared/src/utils/__tests__/sprintProgressUtils.test.ts`
- [X] T005 [P] [US1] Add component tests for `SprintViewHeader` (dynamic dot count, zero trailing dots on final sprint, hover tooltip `title`/`aria-label`, click-to-switch-sprint) in `packages/shared/src/components/molecules/__tests__/SprintViewHeader.test.tsx`

### Implementation for User Story 1

- [X] T006 [US1] Implement `buildSprintProgressWindow` core logic for <=10 sprints and `past`/`current`/`future` state assignment in `packages/shared/src/utils/sprintProgressUtils.ts`
- [X] T007 [US1] Update `SprintViewHeader` to render dynamic interactive sprint dot buttons (`title`, `aria-label`, `aria-current`, `onClick`) and connecting horizontal lines in `packages/shared/src/components/molecules/SprintViewHeader.tsx`
- [X] T008 [US1] Update dot, current sprint ringed circle + center dot, and connecting bar styles in `packages/shared/src/components/molecules/SprintViewHeader.module.css`

**Checkpoint**: User Story 1 is independently functional and testable (MVP complete)

---

## Phase 4: User Story 2 - Windowed Display with Abbreviation Dots for Large Sprint Counts (Priority: P2)

**Goal**: Cap visible sprint items at 10, center at 4 before / current / 5 after when both sides have enough sprints, keep at least 3 before and 3 after whenever available, and render 3-square abbreviation lines on left/right edges when sprints are omitted.

**Independent Test**: Test `buildSprintProgressWindow` and `SprintViewHeader` with 11, 15, and 20 sprints at start, near-start, middle, near-end, and final positions, verifying the 10-item cap and left/right ellipsis rendering.

### Tests for User Story 2

- [X] T009 [P] [US2] Add unit tests for `buildSprintProgressWindow` (>10 sprints at start, near-start, centered 4/1/5 middle, near-end, and final positions, plus `showLeftEllipsis`/`showRightEllipsis`) in `packages/shared/src/utils/__tests__/sprintProgressUtils.test.ts`
- [X] T010 [P] [US2] Add component tests for `SprintViewHeader` verifying 10-dot cap and `sprint-timeline-left-ellipsis` / `sprint-timeline-right-ellipsis` rendering in `packages/shared/src/components/molecules/__tests__/SprintViewHeader.test.tsx`

### Implementation for User Story 2

- [X] T011 [US2] Implement >10 sprint windowing (4-before/5-after centering, boundary clamping, and `showLeftEllipsis`/`showRightEllipsis` flags) in `packages/shared/src/utils/sprintProgressUtils.ts`
- [X] T012 [US2] Render left and right 3-square abbreviation indicators when `showLeftEllipsis` / `showRightEllipsis` are true in `packages/shared/src/components/molecules/SprintViewHeader.tsx`
- [X] T013 [US2] Add CSS styles for the 3-square abbreviation dotted lines in `packages/shared/src/components/molecules/SprintViewHeader.module.css`

**Checkpoint**: User Stories 1 and 2 both work independently

---

## Phase 5: User Story 3 - Theme-Consistent Light and Dark Mode Styling (Priority: P3)

**Goal**: Ensure all progress indicator elements use theme tokens cleanly so light mode matches the reference visual and dark mode renders with accessible, high-contrast colors.

**Independent Test**: Verify `defaultTheme` and `darkTheme` define all sprint progress tokens and `SprintViewHeader.module.css` uses those tokens with light-theme fallbacks.

### Tests for User Story 3

- [X] T014 [P] [US3] Add unit test verifying `defaultTheme` and `darkTheme` both define all `--sprint-progress-*` tokens with distinct contrast values in `packages/shared/src/themes/__tests__/all.test.ts`

### Implementation for User Story 3

- [X] T015 [US3] Audit and refine `packages/shared/src/components/molecules/SprintViewHeader.module.css` so all progress indicator colors, focus rings, and header borders/backgrounds use `--sprint-progress-*` and `--normal-*` theme tokens

**Checkpoint**: All user stories (US1, US2, US3) are independently functional and theme-consistent

---

## Phase 6: Polish & Cross-Cutting Concerns

**Purpose**: Final verification across type-checking, unit tests, and bundle build

- [X] T016 Run full `@atoll/shared` type-check, unit tests, and Rollup build (`npm --workspace=@atoll/shared run test && npm --workspace=@atoll/shared run build`) and verify steps in `specs/004-sprint-progress-indicator/quickstart.md`

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies — starts immediately.
- **Foundational (Phase 2)**: Depends on Phase 1 — blocks all user stories.
- **User Story 1 (Phase 3)**: Depends on Phase 2 (`T002`, `T003`).
- **User Story 2 (Phase 4)**: Depends on Phase 3 (`T006`, `T007`, `T008`).
- **User Story 3 (Phase 5)**: Depends on Phase 2 (`T002`) and Phase 4 (`T013`).
- **Polish (Phase 6)**: Depends on all desired user stories being complete.

### Parallel Opportunities

- Within Phase 2: `T002` (`themes/all.ts`) and `T003` (`sprintProgressUtils.ts`) can run in parallel.
- Within Phase 3: `T004` and `T005` (test files) can run in parallel before `T006`–`T008`.
- Within Phase 4: `T009` and `T010` (test files) can run in parallel before `T011`–`T013`.
- Within Phase 5: `T014` (`themes/__tests__/all.test.ts`) can run in parallel with `T015` (`SprintViewHeader.module.css`).

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Complete Phase 1 (Setup) and Phase 2 (Foundational).
2. Complete Phase 3 (User Story 1).
3. **STOP and VALIDATE**: Run unit/component tests for `sprintProgressUtils` and `SprintViewHeader`.

### Incremental Delivery

1. Setup + Foundational → Theme tokens and helper skeleton ready.
2. User Story 1 → Dynamic past/current/future dots + tooltips + click navigation (MVP).
3. User Story 2 → 10-item windowing + 4/1/5 centering + left/right 3-square abbreviation lines.
4. User Story 3 → Full light/dark theme token audit and verification.
5. Polish → Full `@atoll/shared` test + build validation.
