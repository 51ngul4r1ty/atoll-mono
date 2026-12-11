# Tasks: Sprint View

**Input**: Design documents from `/specs/001-sprint-view/`

**Prerequisites**: `plan.md` (required), `spec.md` (required for user stories), `research.md`, `data-model.md`, `contracts/sprint-view-bff.md`, `quickstart.md`

**Organization**: Tasks are grouped by user story to enable independent implementation and testing of each story.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., US1, US2, US3, US4)
- Include exact file paths in descriptions

## Path Conventions

- **API Types**: `packages/api-types/src/`
- **Shared UI, Routing & State**: `packages/shared/src/`
- **Web App Server & Route Builder**: `packages/web-app/src/`

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Define shared types and route constants needed across packages

- [X] T001 Define Sprint View BFF response and view item types in `packages/api-types/src/types/sprints.ts`
- [X] T002 [P] Add `PROJECT_SPRINT_VIEW_ROUTE = "/project/:projectDisplayId/sprint/:sprintDisplayId"` and include it in `ALL_ROUTES` in `packages/shared/src/constants/routes.ts`
- [X] T003 [P] Add sprint slug normalization helper (e.g., `"Sprint 26"` to `"sprint-26"`) in `packages/shared/src/utils/sprintSlugUtils.ts`

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Core routing, BFF endpoint wiring, and Redux state scaffolding that all Sprint View user stories depend on

**⚠️ CRITICAL**: No user story work can begin until this phase is complete

- [X] T004 Register `PROJECT_SPRINT_VIEW_ROUTE` with `SprintViewContainer` (without redirects or URL replacement) in `packages/web-app/src/common/routeBuilder.tsx`
- [X] T005 [P] Update `buildViewInitializationAction` and route parameter extraction for `PROJECT_SPRINT_VIEW_ROUTE` in `packages/shared/src/utils/initializer.ts` and `packages/shared/src/utils/routeUtils.ts`
- [X] T006 [P] Create `apiBffViewsSprint` action creator and middleware handler for `GET /bff/views/project/:projectDisplayId/sprint/:sprintDisplayId` in `packages/shared/src/actions/apiBffViewsSprint.ts`
- [X] T007 [P] Add Sprint View state slice (resolved sprint, project sprints list, backlog items with tasks, triage items, team members, empty/error state) and selectors in `packages/shared/src/reducers/sprints/sprintsReducer.ts` and `packages/shared/src/selectors/sprintSelectors.ts`
- [X] T008 Register `/bff/views/project/:projectDisplayId/sprint/:sprintDisplayId` route in `packages/web-app/src/server/api/routes.ts`

**Checkpoint**: Foundation ready — user story implementation can now begin

---

## Phase 3: User Story 1 - View a Specific Sprint by Identifier (Priority: P1) 🎯 MVP

**Goal**: Allow users to open `/project/{projectDisplayId}/sprint/{sprintDisplayId}` (e.g., `/project/halo/sprint/sprint-26`) without redirecting and view the sprint's header, planned backlog items, and tasks across workflow status columns.

**Independent Test**: Navigate to `/project/halo/sprint/sprint-26` for an existing project and sprint; verify the browser URL stays `/project/halo/sprint/sprint-26` and the Sprint View renders the sprint header, date range, timeline, planned backlog items, and tasks in their status columns.

### Implementation for User Story 1

- [X] T009 [US1] Implement `sprintByDisplayIdFetcher` to resolve a sprint by slugified name or `id` within a project in `packages/web-app/src/server/api/handlers/fetchers/sprintFetcher.ts`
- [X] T010 [US1] Implement `sprintViewBffGetHandler` to resolve project via `projectByDisplayIdFetcher`, resolve the target sprint, and aggregate sprint backlog items and tasks in `packages/web-app/src/server/api/handlers/views/sprintViewBff.ts`
- [X] T011 [US1] Handle not-found project or sprint responses (preserving requested URL without redirecting) in `packages/web-app/src/server/api/handlers/views/sprintViewBff.ts`
- [X] T012 [P] [US1] Create Sprint View header component (sprint selector dropdown, date range, and timeline progress indicator) in `packages/shared/src/components/molecules/SprintViewHeader.tsx`
- [X] T013 [P] [US1] Create Sprint View board component (workflow status columns `Not Started` through `Released` and planned backlog item rows) in `packages/shared/src/components/organisms/SprintBoard.tsx`
- [X] T014 [US1] Wire `SprintViewContainer` to route params (`projectDisplayId`, `sprintDisplayId`) and render `SprintView` with header, board, and not-found state in `packages/shared/src/views/SprintViewContainer.ts` and `packages/shared/src/views/SprintView.tsx`
- [X] T015 [US1] Support switching sprints from the header sprint selector dropdown in `packages/shared/src/views/SprintView.tsx`

**Checkpoint**: User Story 1 is functional and independently testable — MVP complete

---

## Phase 4: User Story 2 - Bookmarkable Current In-Progress Sprint (`--curr--`) (Priority: P1)

**Goal**: Allow users to navigate to or bookmark `/project/{projectDisplayId}/sprint/--curr--` so it always resolves to the project's current in-progress sprint without redirecting or rewriting the URL.

**Independent Test**: Navigate to `/project/halo/sprint/--curr--` when an active sprint exists; verify the active sprint is rendered, the URL remains `/project/halo/sprint/--curr--`, and refreshing the page resolves the active sprint again.

### Implementation for User Story 2

- [X] T016 [US2] Support `--curr--` resolution in `sprintByDisplayIdFetcher` using `determineSprintStatus` (`SprintStatus.InProgress`) with deterministic ordering when multiple sprints overlap in `packages/web-app/src/server/api/handlers/fetchers/sprintFetcher.ts`
- [X] T017 [US2] Return `200 OK` with `sprint: null` and `emptyReason: "NO_CURRENT_SPRINT"` (plus project sprints list) when `--curr--` has no active sprint in `packages/web-app/src/server/api/handlers/views/sprintViewBff.ts`
- [X] T018 [US2] Render non-redirecting empty state for `NO_CURRENT_SPRINT` with navigation to available sprints in `packages/shared/src/views/SprintView.tsx`

**Checkpoint**: User Story 2 is functional and independently testable

---

## Phase 5: User Story 3 - Bookmarkable Coming Sprint for Planning (`--next--`) (Priority: P2)

**Goal**: Allow users to navigate to or bookmark `/project/{projectDisplayId}/sprint/--next--` so it always resolves to the project's soonest upcoming sprint for planning without redirecting or rewriting the URL.

**Independent Test**: Navigate to `/project/halo/sprint/--next--` when an upcoming sprint exists; verify the soonest `NotStarted` sprint is rendered, the URL remains `/project/halo/sprint/--next--`, and refreshing resolves it cleanly.

### Implementation for User Story 3

- [X] T019 [US3] Support `--next--` resolution in `sprintByDisplayIdFetcher` selecting the soonest chronological `SprintStatus.NotStarted` sprint in `packages/web-app/src/server/api/handlers/fetchers/sprintFetcher.ts`
- [X] T020 [US3] Return `200 OK` with `sprint: null` and `emptyReason: "NO_NEXT_SPRINT"` when `--next--` has no upcoming sprint in `packages/web-app/src/server/api/handlers/views/sprintViewBff.ts`
- [X] T021 [US3] Render non-redirecting empty state for `NO_NEXT_SPRINT` in `packages/shared/src/views/SprintView.tsx`

**Checkpoint**: User Story 3 is functional and independently testable

---

## Phase 6: User Story 4 - Sprint Board & Standup Visibility (Priority: P3)

**Goal**: Display task card details (friendly ID, estimate, title, elapsed time, assignee avatar), row elapsed totals, the `Triage` column, and team roster standup focus controls.

**Independent Test**: Open a populated sprint and verify task cards show ID, estimate, title, elapsed time, and assignee avatar in their status columns, triage items appear in `Triage`, and clicking a team member avatar toggles the standup focus indicator.

### Implementation for User Story 4

- [X] T022 [P] [US4] Extend `sprintViewBffGetHandler` to include `triageItems` and `teamMembers` roster in `packages/web-app/src/server/api/handlers/views/sprintViewBff.ts`
- [X] T023 [P] [US4] Create `SprintTaskCard` component displaying friendly ID, estimate, title, elapsed time, and assignee avatar in `packages/shared/src/components/molecules/SprintTaskCard.tsx`
- [X] T024 [P] [US4] Add `Triage` column rendering (friendly ID, points, category, title, age) to `packages/shared/src/components/organisms/SprintBoard.tsx`
- [X] T025 [US4] Add team member avatar roster and standup person-focus indicator state/toggle to `packages/shared/src/components/molecules/SprintViewHeader.tsx` and `packages/shared/src/reducers/sprints/sprintsReducer.ts`

**Checkpoint**: All user stories are functional and independently testable

---

## Phase 7: Polish & Cross-Cutting Concerns

**Purpose**: Automated unit tests, type checks, and end-to-end quickstart validation

- [X] T026 [P] Add unit tests for `sprintViewBffGetHandler` covering specific sprint slugs, `--curr--`, `--next--`, empty states, and not-found cases in `packages/web-app/src/server/api/handlers/views/__tests__/sprintViewBff.test.ts`
- [X] T027 [P] Add unit tests for `PROJECT_SPRINT_VIEW_ROUTE` matching and `sprintSlugUtils` in `packages/shared/src/utils/__tests__/routeUtils.test.ts`
- [X] T028 Run `npm run test-pkg:shared`, `npm run test-pkg:web-app`, and verify all scenarios in `specs/001-sprint-view/quickstart.md`

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies — can start immediately
- **Foundational (Phase 2)**: Depends on Phase 1 — BLOCKS all user stories
- **User Story 1 (Phase 3 - P1)**: Depends on Phase 2
- **User Story 2 (Phase 4 - P1)**: Depends on Phase 2 and `sprintByDisplayIdFetcher` / `sprintViewBffGetHandler` from Phase 3
- **User Story 3 (Phase 5 - P2)**: Depends on Phase 2 and `sprintByDisplayIdFetcher` / `sprintViewBffGetHandler` from Phase 3
- **User Story 4 (Phase 6 - P3)**: Depends on Phase 3 (`SprintViewHeader`, `SprintBoard`, `sprintViewBffGetHandler`)
- **Polish (Phase 7)**: Depends on all desired user stories being complete

### Parallel Opportunities

- **Phase 1**: T002 and T003 can run in parallel with T001
- **Phase 2**: T005, T006, and T007 can run in parallel once T001–T003 complete
- **Phase 3 (US1)**: T012 (`SprintViewHeader`) and T013 (`SprintBoard`) can run in parallel with server tasks T009–T011
- **Phase 4 & Phase 5**: `--curr--` (US2) and `--next--` (US3) can be implemented in parallel once US1's `sprintByDisplayIdFetcher` and `sprintViewBffGetHandler` exist
- **Phase 6 (US4)**: T022, T023, and T024 can run in parallel
- **Phase 7**: T026 and T027 can run in parallel

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Complete Phase 1: Setup (T001–T003)
2. Complete Phase 2: Foundational (T004–T008)
3. Complete Phase 3: User Story 1 (T009–T015)
4. **STOP and VALIDATE**: Verify `/project/halo/sprint/sprint-26` renders without redirecting

### Incremental Delivery

1. Add User Story 2 (`--curr--`) → Validate bookmarkable current sprint URL
2. Add User Story 3 (`--next--`) → Validate bookmarkable next sprint URL
3. Add User Story 4 (Standup board details, triage, person focus) → Validate full board UX
4. Complete Phase 7 (Tests & `quickstart.md` validation)
