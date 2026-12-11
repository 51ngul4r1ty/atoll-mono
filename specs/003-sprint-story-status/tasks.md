---

description: "Task list for Sprint Story Status Display implementation"
---

# Tasks: Sprint Story Status Display

**Input**: Design documents from `/specs/003-sprint-story-status/`  
**Prerequisites**: [plan.md](file:///Users/kevinberry/Source/Open/atoll-mono/specs/003-sprint-story-status/plan.md), [spec.md](file:///Users/kevinberry/Source/Open/atoll-mono/specs/003-sprint-story-status/spec.md), [research.md](file:///Users/kevinberry/Source/Open/atoll-mono/specs/003-sprint-story-status/research.md), [data-model.md](file:///Users/kevinberry/Source/Open/atoll-mono/specs/003-sprint-story-status/data-model.md), [sprint-board-ui-contract.md](file:///Users/kevinberry/Source/Open/atoll-mono/specs/003-sprint-story-status/contracts/sprint-board-ui-contract.md)

**Organization**: Tasks are grouped by user story to enable independent implementation and testing of each story.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., US1, US2, US3)
- Exact file paths are included in every task description.

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Verify existing test runner and workspace setup before modifying SprintBoard

- [X] T001 Verify existing Sprint View tests pass by running `npm run test-pkg:shared -- --testPathPattern=SprintView` from repo root

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Core status-to-column resolution logic required by all user stories

**⚠️ CRITICAL**: No user story work can begin until this phase is complete

- [X] T002 Implement `resolveStoryColumnKey(status: string | null | undefined): string | null` in `packages/shared/src/components/organisms/SprintBoard.tsx` so valid workflow statuses map to their column key and missing, empty (`""`), or unrecognized statuses return `null`

**Checkpoint**: Story status column resolution is ready — user story implementation can now begin

---

## Phase 3: User Story 1 - Display Story Status on Sprint Board When Story Has No Tasks (Priority: P1) 🎯 MVP

**Goal**: Show a status block in the matching workflow column for any planned backlog item (story or issue) that has zero tasks, and leave all 7 columns empty when its status is missing or unmapped.

**Independent Test**: Render `SprintBoard` with taskless stories/issues across multiple statuses (including an unmapped status) and verify each block appears only in its matching column (or no column when unmapped).

### Implementation & Tests for User Story 1

- [X] T003 [US1] Update row column rendering in `packages/shared/src/components/organisms/SprintBoard.tsx` to render a status block in the matching `.statusCell` when `(item.tasks || []).length === 0` and `resolveStoryColumnKey(item.status) === col.key`
- [X] T004 [P] [US1] Create `packages/shared/src/components/organisms/__tests__/SprintBoard.test.tsx` with tests covering taskless stories and issues across workflow columns and empty columns for missing/unmapped statuses

**Checkpoint**: User Story 1 is functional and independently testable

---

## Phase 4: User Story 2 - Visually Differentiate Story Blocks from Task Cards (Priority: P1)

**Goal**: Render taskless story status blocks as read-only blank white cards (no dark header bar, identifier, title text, or click handler) to visually distinguish them from `SprintTaskCard` items.

**Independent Test**: Render `SprintBoard` with both a taskless story and a tasked story, verifying the story block is blank and non-interactive while the task card displays its header and title.

### Implementation & Tests for User Story 2

- [X] T005 [P] [US2] Add `.storyStatusBlock` styling (white background `#ffffff`, `1px solid #d0d7de`, `border-radius: 2px`, `flex: 1`, `min-height: 4.5rem`) in `packages/shared/src/components/organisms/SprintBoard.module.css`
- [X] T006 [US2] Apply `styles.storyStatusBlock` and `data-testid={`sprint-story-status-${item.friendlyId || item.id}`}` to the taskless story block in `packages/shared/src/components/organisms/SprintBoard.tsx` with no child content and no click handler
- [X] T007 [US2] Add unit tests in `packages/shared/src/components/organisms/__tests__/SprintBoard.test.tsx` verifying the blank story block renders empty text, no header bar, and no click action while task cards still render their identifier and title

**Checkpoint**: User Stories 1 and 2 are both complete and independently testable

---

## Phase 5: User Story 3 - Automatic Switch Between Story Block and Task Cards (Priority: P2)

**Goal**: Ensure stories with one or more tasks render only `SprintTaskCard` elements and never render a blank story block, switching automatically when tasks are added or removed.

**Independent Test**: Render `SprintBoard` with a taskless story, re-render with a task added, and re-render with tasks removed, verifying the blank block is suppressed whenever `tasks.length > 0`.

### Implementation & Tests for User Story 3

- [X] T008 [US3] Verify in `packages/shared/src/components/organisms/SprintBoard.tsx` that `(item.tasks || []).length > 0` strictly suppresses rendering `.storyStatusBlock` and renders only `SprintTaskCard` items
- [X] T009 [US3] Add unit tests in `packages/shared/src/components/organisms/__tests__/SprintBoard.test.tsx` covering transitions between 0 tasks (blank story block rendered) and >=1 tasks (only task cards rendered, no blank story block)

**Checkpoint**: All user stories are complete and independently functional

---

## Phase 6: Polish & Cross-Cutting Concerns

**Purpose**: Full test and build validation across affected packages

- [X] T010 Run full `packages/shared` unit test suite via `npm run test-pkg:shared`
- [X] T011 Run monorepo web-app build via `npm run build-pkgs:web-app` to validate TypeScript types and CSS modules per `specs/003-sprint-story-status/quickstart.md`

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies — start immediately
- **Foundational (Phase 2)**: Depends on Phase 1 — blocks US1, US2, US3
- **User Story 1 (Phase 3, P1)**: Depends on Phase 2
- **User Story 2 (Phase 4, P1)**: T005 (`SprintBoard.module.css`) can run in parallel with Phase 3; T006/T007 depend on T003 and T005
- **User Story 3 (Phase 5, P2)**: Depends on T003 and T006
- **Polish (Phase 6)**: Depends on all user stories being complete

### Parallel Opportunities

- `T004` (`SprintBoard.test.tsx`) and `T005` (`SprintBoard.module.css`) touch different files and can be implemented in parallel once `T002`/`T003` are in place.

---

## Implementation Strategy

### MVP First (User Story 1 + User Story 2)

1. Complete Phase 1 (Setup) and Phase 2 (`resolveStoryColumnKey`)
2. Complete Phase 3 (US1: blank block placement) and Phase 4 (US2: blank card styling & read-only behavior)
3. Validate with `SprintBoard.test.tsx`
4. Complete Phase 5 (US3: transition tests) and Phase 6 (full `packages/shared` tests + `build-pkgs:web-app`)
