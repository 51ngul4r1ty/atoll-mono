---

description: "Task list for Default Sprint Route and Copy Permalink"
---

# Tasks: Default Sprint Route and Copy Permalink

**Input**: Design documents from `/specs/002-sprint-default-permalink/`

**Prerequisites**: `plan.md`, `spec.md`, `research.md`, `data-model.md`, `contracts/sprint-view-bff.md`, `quickstart.md`

**Organization**: Tasks are grouped by user story to enable independent implementation and testing of each story.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., US1, US2)
- Include exact file paths in descriptions

---

## Phase 1: Setup (Shared Types)

**Purpose**: Extend shared API types needed across backend and frontend

- [X] T001 Extend `SprintViewEmptyReason` with `"NO_SELECTED_PROJECT"` in `packages/api-types/src/types/sprints.ts`

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Shared BFF resolution helper and client action creator required by user stories

**⚠️ CRITICAL**: No user story work can begin until this phase is complete

- [X] T002 Extract shared sprint resolution and response-building helper (`buildSprintViewResponseForProject`) from `sprintViewBffGetHandler` in `packages/web-app/src/server/api/handlers/views/sprintViewBff.ts`
- [X] T003 [P] Add `apiBffViewsDefaultSprint` action creator targeting `GET /api/v1/bff/views/sprint` in `packages/shared/src/actions/apiBffViewsSprint.ts`

**Checkpoint**: Foundation ready — user story implementation can now begin

---

## Phase 3: User Story 1 - Default Sprint View for Selected Project (`/sprint`) (Priority: P1) 🎯 MVP

**Goal**: Navigating to `/sprint` defaults to the user's currently selected project and its current in-progress sprint without redirecting the browser URL, using the exact same current-sprint resolution logic as `/project/{project-name}/sprint/--curr--`.

**Independent Test**: Set a user's `selectedProject` with an active in-progress sprint, navigate to `/sprint`, and verify the active sprint renders while the URL stays `/sprint` and matches `/project/{project}/sprint/--curr--`.

### Implementation for User Story 1

- [X] T004 [US1] Implement `defaultSprintViewBffGetHandler` (resolving `selectedProject` via `getUserPreferences` + `fetchProject`, handling `NO_SELECTED_PROJECT` and delegating current-sprint resolution to the shared helper) in `packages/web-app/src/server/api/handlers/views/sprintViewBff.ts`
- [X] T005 [US1] Register `GET /bff/views/sprint` route to `defaultSprintViewBffGetHandler` in `packages/web-app/src/server/api/routes.ts`
- [X] T006 [P] [US1] Update `buildViewInitializationAction` for `SPRINT_VIEW_ROUTE` to return `apiBffViewsDefaultSprint()` in `packages/shared/src/utils/initializer.ts`
- [X] T007 [P] [US1] Update `SprintViewContainer` to dispatch `apiBffViewsDefaultSprint()` for `/sprint` and derive the project slug fallback from `sprintViewData.project.name` when switching sprints in `packages/shared/src/views/SprintViewContainer.ts`
- [X] T008 [US1] Update `SprintView` to load the default sprint when route params are absent and render the `NO_SELECTED_PROJECT` empty state in `packages/shared/src/views/SprintView.tsx`
- [X] T009 [P] [US1] Add unit tests for `defaultSprintViewBffGetHandler` (selected project resolution, `--curr--` parity, `NO_SELECTED_PROJECT`, and `NO_CURRENT_SPRINT`) in `packages/web-app/src/server/api/handlers/views/__tests__/sprintViewBff.test.ts`
- [X] T009b [P] [US1] Add unit tests for `buildViewInitializationAction` (`/sprint` route) and `SprintView` default loading / `NO_SELECTED_PROJECT` empty state in `packages/shared/src/views/__tests__/SprintView.test.tsx`

**Checkpoint**: User Story 1 (`/sprint` default project & current sprint) is fully functional and testable independently

---

## Phase 4: User Story 2 - Copy Sprint Permalink via Dialog (Priority: P2)

**Goal**: Provide a "Copy Permalink" button in the Sprint View header bar that opens a dialog displaying the canonical sprint URL (e.g., `http://localhost:8500/project/halo/sprint/sprint-27`) with clipboard copy and confirmation feedback.

**Independent Test**: Open any active Sprint View (including `/sprint` or `--curr--`), click "Copy Permalink" in the header, verify the dialog displays `{origin}/project/{project-slug}/sprint/{sprint-slug}`, and verify copying updates the confirmation state.

### Implementation for User Story 2

- [X] T010 [P] [US2] Create `SprintPermalinkDialog` component and styles (read-only selectable URL input, Copy button with copied confirmation and manual fallback, Close/Escape/backdrop dismiss) in `packages/shared/src/components/molecules/SprintPermalinkDialog.tsx` and `packages/shared/src/components/molecules/SprintPermalinkDialog.module.css`
- [X] T011 [P] [US2] Add "Copy Permalink" button and styles to `SprintViewHeader` in `packages/shared/src/components/molecules/SprintViewHeader.tsx` and `packages/shared/src/components/molecules/SprintViewHeader.module.css`
- [X] T012 [US2] Compute canonical permalink URL (`${origin}/project/${projectSlug}/sprint/${sprintSlug}`) and wire `SprintPermalinkDialog` state in `packages/shared/src/views/SprintView.tsx`
- [X] T013 [P] [US2] Add unit tests for `SprintPermalinkDialog`, `SprintViewHeader` "Copy Permalink" action, and `SprintView` permalink URL dialog integration in `packages/shared/src/components/molecules/__tests__/SprintPermalinkDialog.test.tsx`

**Checkpoint**: Both User Story 1 and User Story 2 work independently and together

---

## Phase 5: Polish & Cross-Cutting Concerns

**Purpose**: Final validation across packages

- [X] T014 Run `npm run test-pkg:shared` and `npm run test-pkg:web-app` and verify all scenarios in `specs/002-sprint-default-permalink/quickstart.md`

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies — start immediately (`T001`)
- **Foundational (Phase 2)**: Depends on `T001` — `T002` and `T003` can run in parallel
- **User Story 1 (Phase 3)**: Depends on Phase 2 (`T002`, `T003`)
  - `T004` → `T005` (sequential in `web-app`)
  - `T006`, `T007` can run in parallel with `T004`–`T005`, followed by `T008`
  - `T009` can run after `T004`
- **User Story 2 (Phase 4)**: Can start after Phase 2 (independent of US1 backend, integrates into `SprintView.tsx` after `T008` if done sequentially)
  - `T010` and `T011` can run in parallel
  - `T012` depends on `T010`, `T011` (and `T008` to avoid `SprintView.tsx` conflicts)
  - `T013` can run in parallel after `T010` and `T011`
- **Polish (Phase 5)**: Depends on all desired user stories (`T014`)

### Parallel Example: User Story 1

```bash
# After T002 & T003 complete:
Task: "T004 [US1] Implement defaultSprintViewBffGetHandler in packages/web-app/src/server/api/handlers/views/sprintViewBff.ts"
Task: "T006 [P] [US1] Update buildViewInitializationAction in packages/shared/src/utils/initializer.ts"
Task: "T007 [P] [US1] Update SprintViewContainer in packages/shared/src/views/SprintViewContainer.ts"
```

### Parallel Example: User Story 2

```bash
# Component creation in parallel:
Task: "T010 [P] [US2] Create SprintPermalinkDialog in packages/shared/src/components/molecules/SprintPermalinkDialog.tsx"
Task: "T011 [P] [US2] Add Copy Permalink button to SprintViewHeader in packages/shared/src/components/molecules/SprintViewHeader.tsx"
```

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Complete Phase 1 (`T001`) and Phase 2 (`T002`–`T003`).
2. Complete Phase 3 (`T004`–`T009`).
3. **STOP and VALIDATE**: Verify `/sprint` loads the selected project's current sprint and matches `--curr--`.

### Incremental Delivery

1. Deliver MVP (`/sprint` defaulting to selected project + current sprint).
2. Add Phase 4 (`T010`–`T013`) for the "Copy Permalink" dialog in `SprintViewHeader`.
3. Run Phase 5 (`T014`) full test verification.
