# Tasks: Backlog Milestone Markers

**Input**: Design documents from `/specs/001-backlog-milestone-markers/`
**Prerequisites**: [plan.md](plan.md), [spec.md](spec.md), [research.md](research.md), [data-model.md](data-model.md), [contracts/bulk-backlog-item-milestones-api.md](contracts/bulk-backlog-item-milestones-api.md), [quickstart.md](quickstart.md)

**Tests**: Unit tests are included alongside implementation to cover all pure drag/range/anchoring rules, UI rendering, and atomic bulk API behavior defined in `plan.md` and `quickstart.md`.

**Organization**: Tasks are grouped by user story to enable independent implementation and testing of each story.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., `US1`, `US2`, `US3`, `US4`)
- Include exact file paths in descriptions

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Verify baseline workspace health before making changes

- [X] T001 Verify existing typecheck and unit tests pass in `packages/shared` and `packages/web-app` via `npm run test-pkg:shared` and `npm run test-pkg:web-app`

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Shared atomic bulk persistence API and Redux action/reducer/middleware plumbing required by milestone marker drag-and-drop stories (US2, US3)

**⚠️ CRITICAL**: Complete before starting drag-to-persist user stories (US2–US4); US1 has zero Phase 2 dependencies and may proceed independently in parallel

- [X] T002 Implement `backlogItemMilestonesBulkPutHandler` (validating `updates`, checking all `backlogItemId`s exist, and applying all `BacklogItemMilestoneDataModel` creates/destroys inside a single `SERIALIZABLE` Sequelize transaction with full rollback on error) in `packages/web-app/src/server/api/handlers/milestones.ts`
- [X] T003 Register `PUT /${BACKLOG_ITEMS}/${MILESTONES}/bulk` route with `auth` middleware pointing to `backlogItemMilestonesBulkPutHandler` (placed before parameterized `:itemId` / `:backlogItemId` routes for clarity and safety) in `packages/web-app/src/server/api/routes.ts`
- [X] T004 [P] Add unit tests for `backlogItemMilestonesBulkPutHandler` (200 atomic update, 400 validation failure, 404 missing item rollback, 500 transaction rollback) in `packages/web-app/src/server/api/handlers/__tests__/milestones.test.ts`
- [X] T005 [P] Add `PUT_BACKLOG_ITEMS_MILESTONES_BULK` API action name in `packages/shared/src/actions/apiActionNames.ts` and corresponding `MOVE_MILESTONE_MARKER` + `API_PUT_BACKLOG_ITEMS_MILESTONES_BULK_{REQUEST,SUCCESS,FAILURE}` constants in `packages/shared/src/actions/actionTypes.ts`
- [X] T006 [P] Add `BacklogItemMilestoneUpdate` and `OnMoveMilestoneMarker` types in `packages/shared/src/components/organisms/panels/productPlanning/productPlanningPanelTypes.ts`
- [X] T007 Add `apiPutBacklogItemsMilestonesBulk` action creator (targeting `PUT api/v1/backlog-items/milestones/bulk` with rollback `passthroughData`) in `packages/shared/src/actions/apiBacklogItems.ts` and `moveMilestoneMarker` action creator in `packages/shared/src/actions/backlogItemActions.ts`
- [X] T008 Add batch milestone update and rollback helper functions in `packages/shared/src/reducers/backlogItems/helpers/backlogItemsReducerHelper.ts` and handle `MOVE_MILESTONE_MARKER` (optimistic update across `allItems`, `items`, `addedItems`) and `API_PUT_BACKLOG_ITEMS_MILESTONES_BULK_FAILURE` (rollback from `previousMilestoneId`/`previousMilestoneName`) in `packages/shared/src/reducers/backlogItems/backlogItemsReducer.ts`
- [X] T009 Create `handleMoveMilestoneMarker` and failure error-notification handler in `packages/shared/src/actionFlows/moveMilestoneMarkerActionFlow.ts` and wire them in `packages/shared/src/middleware/apiOrchestrationMiddleware.ts`

**Checkpoint**: Atomic bulk persistence endpoint and Redux optimistic-update/rollback pipeline are ready

---

## Phase 3: User Story 1 - Delineating Milestone Markers Replace Row Badges (Priority: P1) 🎯 MVP

**Goal**: Remove inline milestone pill badges from product backlog item rows, retain the edit-form milestone dropdown, and render a single styled full-width delineating milestone marker (`MILESTONE: <NAME>`) immediately after the last backlog item carrying each milestone.

**Independent Test**: Render `ProductPlanningPanel` with backlog items assigned to one or more milestones (including non-contiguous items, last-item milestone, and expanded edit form) and verify zero inline milestone pills appear on rows, the edit form dropdown still shows the milestone, and one styled `MilestoneMarker` appears after the last item for each milestone.

- [X] T010 [P] [US1] Create `MilestonePinIcon` SVG atom matching the target mockup's outline map-pin icon in `packages/shared/src/components/atoms/icons/MilestonePinIcon.tsx` and export it from `packages/shared/src/components/atoms/icons/index.ts`
- [X] T011 [P] [US1] Create `MilestoneMarker` molecule component (`data-class="milestone-marker"`, `data-milestone-id`, left/right `DragIcon` buttons with `data-class="drag-button"` when `isDraggable`, centered `MilestonePinIcon` + `MILESTONE: <UPPERCASE NAME>` + `MilestonePinIcon`, floating drag overlay & placeholder support) in `packages/shared/src/components/molecules/dividers/MilestoneMarker.tsx` and tapered dark-theme styles in `packages/shared/src/components/molecules/dividers/MilestoneMarker.module.css`
- [X] T012 [P] [US1] Create `computeMilestoneMarkers` pure utility (mapping each distinct assigned `milestoneId` to the last rendered product backlog item index/ID and resolved name) in `packages/shared/src/components/organisms/panels/productPlanning/milestoneMarkerUtils.ts`
- [X] T013 [P] [US1] Remove inline `<Pill className={css.milestonePill}>` rendering and `milestonePillText` usage from `packages/shared/src/components/molecules/cards/BacklogItemCard.tsx`, remove unused `.milestonePill` rule from `packages/shared/src/components/molecules/cards/BacklogItemCard.module.css`, and clean up any remaining `milestonePillText` references across `packages/shared` (including tests and Storybook stories)
- [X] T014 [P] [US1] Remove `milestonePillText` prop forwarding from `packages/shared/src/components/organisms/combo/BacklogItemPlanningItem.tsx` while keeping `milestones`, `selectedMilestoneId`, and `onMilestoneChanged` intact for `BacklogItemDetailForm`
- [X] T015 [US1] Update `packages/shared/src/components/organisms/panels/productPlanning/ProductPlanningPanel.tsx` to remove `milestonePillText` props on drag/spacer cards and render a derived `<MilestoneMarker>` immediately after each milestone's last backlog item (using `computeMilestoneMarkers`)
- [X] T016 [P] [US1] Add component unit tests for `MilestoneMarker` (uppercase label, pin icons, draggable vs view-only handles, overlay positioning) in `packages/shared/src/components/molecules/dividers/__tests__/MilestoneMarker.test.tsx`
- [X] T017 [P] [US1] Add unit tests for `computeMilestoneMarkers` (single milestone, multiple milestones, non-contiguous items, last item in backlog, no milestones) in `packages/shared/src/components/organisms/panels/productPlanning/__tests__/milestoneMarkerUtils.test.ts`

**Checkpoint**: User Story 1 (MVP) is complete and independently verifiable — inline pills are gone and delineating markers render in exact positions

---

## Phase 4: User Story 2 - Drag Milestone Marker Down to Include More Items (Priority: P1)

**Goal**: Enable dragging a milestone marker vertically downward across unassigned backlog items (preventing downward drops past items belonging to a different milestone) and persisting the milestone assignment to only the backlog items within the drag range on drop.

**Independent Test**: Drag a milestone marker downward past 2+ unassigned items and verify only those items receive the milestone and persist via `onMoveMilestoneMarker`; attempt to drag downward past an item belonging to a different milestone and verify the drop is prevented.

- [X] T018 [US2] Implement `computeValidMarkerDropRange` (enforcing boundary rules: never crossing another milestone's items downward or upward, and never above item index `0`) and downward-drag delta computation in `computeMilestoneMarkerDropUpdates` in `packages/shared/src/components/organisms/panels/productPlanning/milestoneMarkerUtils.ts`
- [X] T019 [US2] Extend DOM drag-target helpers (`getDragTargetType`, `getDragMilestoneId`, `getDragTargetWidth`, `getDragTargetDocumentTop`, `getDragTargetOffsetTop`, and slot-index hit testing) to support `data-class="milestone-marker"` alongside `data-class="backlogitem"` in `packages/shared/src/components/organisms/panels/productPlanning/productPlanningPanelUtils.ts`
- [X] T020 [US2] Extend `packages/shared/src/components/organisms/panels/productPlanning/ProductPlanningPanel.tsx` to track milestone-marker drag state, render the floating `<MilestoneMarker>` overlay and drop-slot placeholder, clamp/validate downward drop targets against `computeValidMarkerDropRange`, and invoke `props.onMoveMilestoneMarker(milestoneId, updates)` on valid downward drop
- [X] T021 [US2] Thread `onMoveMilestoneMarker` prop through `packages/shared/src/views/PlanView.tsx` and connect it to `dispatch(moveMilestoneMarker(milestoneId, updates))` in `packages/shared/src/views/PlanViewContainer.ts`
- [X] T022 [P] [US2] Add unit tests for `computeValidMarkerDropRange` and downward-drag `computeMilestoneMarkerDropUpdates` (contiguous range, gap above marker untouched, drop to bottom of backlog, downward cross-milestone boundary rejection) in `packages/shared/src/components/organisms/panels/productPlanning/__tests__/milestoneMarkerUtils.test.ts`

**Checkpoint**: User Story 2 is complete — downward milestone marker dragging expands scope and persists atomically

---

## Phase 5: User Story 3 - Drag Milestone Marker Up to Exclude Items (Priority: P1)

**Goal**: Enable dragging a milestone marker upward to clear matching milestones on items left below the marker in the drag range, prevent dropping above the top backlog item or past another milestone's items, and anchor the item immediately above the marker when dragged above the first item that previously carried that milestone.

**Independent Test**: Drag a milestone marker upward past matching items and verify only matching items in the drag range are cleared; attempt to drop above item 1 or past another milestone's item and verify prevention; drag above the first item carrying that milestone (below item 1) and verify items below are cleared while the item immediately above the marker is assigned that milestone.

- [X] T023 [US3] Implement upward-drag delta computation (clearing matching milestones in `(toSlotIndex + 1)..fromSlotIndex`, preserving unassigned gaps, and anchoring `items[toSlotIndex]` with `milestoneId` when no items in `0..toSlotIndex` carry `milestoneId`) in `computeMilestoneMarkerDropUpdates` in `packages/shared/src/components/organisms/panels/productPlanning/milestoneMarkerUtils.ts`
- [X] T024 [US3] Ensure `packages/shared/src/components/organisms/panels/productPlanning/ProductPlanningPanel.tsx` enforces upward drop boundaries (preventing drops above the top item and past items of another milestone) and dispatches upward-drag updates via `props.onMoveMilestoneMarker`
- [X] T025 [P] [US3] Add unit tests for upward-drag `computeMilestoneMarkerDropUpdates` (standard upward cut, gap settlement, top-of-backlog prevention, upward cross-milestone prevention, upward-past-first-item anchoring) in `packages/shared/src/components/organisms/panels/productPlanning/__tests__/milestoneMarkerUtils.test.ts`

**Checkpoint**: User Story 3 is complete — bidirectional milestone marker dragging with all boundary and anchoring rules works end-to-end

---

## Phase 6: User Story 4 - Drag Cancellation & No-Op Drops (Priority: P2)

**Goal**: Ensure pressing `Escape` mid-drag, dropping outside a valid drop area, or dropping back at the marker's starting slot cancels cleanly with zero milestone updates or API calls.

**Independent Test**: Start dragging a milestone marker and either press `Escape`, release outside valid bounds, or release on the starting slot, and verify the marker snaps back and `onMoveMilestoneMarker` is not called.

- [X] T026 [US4] Add `Escape` keydown cancellation listener during active drag and no-op / out-of-bounds drop guard in `packages/shared/src/components/organisms/panels/productPlanning/ProductPlanningPanel.tsx`
- [X] T027 [P] [US4] Add unit tests for no-op drops (`fromSlotIndex === toSlotIndex`) and out-of-range drops returning zero updates in `packages/shared/src/components/organisms/panels/productPlanning/__tests__/milestoneMarkerUtils.test.ts`

**Checkpoint**: User Story 4 is complete — accidental and cancelled drags never mutate data

---

## Phase 7: Polish & Cross-Cutting Concerns

**Purpose**: Panel integration tests, snapshot updates, full workspace build, and end-to-end verification

- [X] T028 Update existing snapshots and add integration tests in `packages/shared/src/components/organisms/panels/__tests__/ProductPlanningPanel.test.tsx` covering marker rendering, downward/upward marker drags, Escape cancellation, FR-013 individual item reordering across a marker (item milestone unchanged), and expanded edit form synchronization
- [X] T029 [P] Create unit tests for optimistic `MOVE_MILESTONE_MARKER` reducer update and `API_PUT_BACKLOG_ITEMS_MILESTONES_BULK_FAILURE` rollback in `packages/shared/src/reducers/backlogItems/__tests__/backlogItemsReducer.test.ts`
- [X] T030 Build `@atoll/shared` (`npm run build-pkg:shared`) and run full typechecks and unit test suites (`npm run test-pkg:shared` and `npm run test-pkg:web-app`)
- [ ] T031 Run manual end-to-end verification checklist from `specs/001-backlog-milestone-markers/quickstart.md`

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies — start immediately.
- **Foundational (Phase 2)**: Depends on Setup. Blocks US2, US3, and US4 (bulk persistence & Redux pipeline). Note: US1 (Phase 3) is purely UI/derived display and can start in parallel with Phase 2 once `T006` is done (or after Phase 2).
- **User Story 1 (Phase 3 — P1 MVP)**: Independent of US2–US4. Delivers full visual replacement of stopgap pills with delineating markers.
- **User Story 2 (Phase 4 — P1)**: Depends on Phase 2 + US1 (`MilestoneMarker` rendered in `ProductPlanningPanel`).
- **User Story 3 (Phase 5 — P1)**: Depends on US2's drag infrastructure in `ProductPlanningPanel.tsx` and `milestoneMarkerUtils.ts`.
- **User Story 4 (Phase 6 — P2)**: Depends on US2's drag infrastructure in `ProductPlanningPanel.tsx`.
- **Polish (Phase 7)**: Depends on all user stories (Phases 3–6) being complete.

### Parallel Opportunities

- **Phase 2**: `T004`, `T005`, `T006` can run in parallel once `T002` is underway; backend (`T002`–`T004`) and shared Redux (`T005`–`T009`) touch different packages and can run concurrently.
- **Phase 3 (US1)**: `T010` (`MilestonePinIcon`), `T011` (`MilestoneMarker`), `T012` (`milestoneMarkerUtils`), `T013` (`BacklogItemCard`), and `T014` (`BacklogItemPlanningItem`) all edit distinct files and can run in parallel before `T015` wires them into `ProductPlanningPanel.tsx`.
- **Phase 7**: `T028` and `T029` can run in parallel before final build/test (`T030`).

### Parallel Example: User Story 1

```bash
# Run independent US1 component/utility/cleanup tasks in parallel:
Task: "T010 [P] [US1] Create MilestonePinIcon in packages/shared/src/components/atoms/icons/MilestonePinIcon.tsx"
Task: "T011 [P] [US1] Create MilestoneMarker in packages/shared/src/components/molecules/dividers/MilestoneMarker.tsx"
Task: "T012 [P] [US1] Create computeMilestoneMarkers in packages/shared/src/components/organisms/panels/productPlanning/milestoneMarkerUtils.ts"
Task: "T013 [P] [US1] Remove inline milestone pill from packages/shared/src/components/molecules/cards/BacklogItemCard.tsx"
Task: "T014 [P] [US1] Remove milestonePillText forwarding from packages/shared/src/components/organisms/combo/BacklogItemPlanningItem.tsx"
```

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Complete Phase 1 (Setup).
2. Complete Phase 3 (User Story 1 — delineating markers replace row pills).
3. **STOP and VALIDATE**: Verify markers render after each milestone's last item and inline pills are removed while the edit-form dropdown still works.

### Full Incremental Delivery

1. Complete Phase 2 (Foundational bulk API + Redux pipeline).
2. Complete Phase 3 (US1 — MVP display).
3. Complete Phase 4 (US2 — drag down + boundary enforcement + persistence).
4. Complete Phase 5 (US3 — drag up + top-item/cross-milestone prevention + upward anchoring).
5. Complete Phase 6 (US4 — Escape cancel + no-op drops).
6. Complete Phase 7 (Polish — snapshots, reducer tests, full build/test, quickstart validation).
