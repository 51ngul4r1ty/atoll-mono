# Research Findings: Backlog Milestone Markers

**Feature**: `001-backlog-milestone-markers`
**Date**: 2026-12-19

## 1. Drag-and-Drop Architecture in `ProductPlanningPanel`

### Decision
Extend the existing custom pointer/touch drag-and-drop engine in `packages/shared/src/components/organisms/panels/productPlanning/ProductPlanningPanel.tsx` and `productPlanningPanelUtils.ts` to support a second draggable entity type (`milestone-marker`) alongside `backlogitem`, with Escape-key cancellation and boundary-clamped drop-zone validation.

### Rationale
- `ProductPlanningPanel` already implements a custom mouse + touch drag-and-drop flow (`onMouseDown`, `onMouseMove`, `onMouseUp`, window `touchstart`/`touchmove`/`touchend`, edge auto-scroll via `useRecursiveTimeout`, DOM measurement via `getBoundingClientRect`, and floating drag overlay via `offsetTop` + `width`).
- Adding a third-party DnD library (such as `react-beautiful-dnd` or `@dnd-kit`) would introduce React 16.13 compatibility constraints, conflict with the existing custom mouse/touch listeners on the same container, and increase bundle size unnecessarily.
- Distinguishing drag targets via `data-class="milestone-marker"` (with `data-milestone-id` and `data-class="drag-button"` on both left and right grip handles) lets both backlog items and milestone markers share the exact same auto-scroll, viewport measurement, and touch/mouse lifecycle while branching cleanly on drop computation and visual placeholder rendering.
- Adding a `keydown` listener for `Escape` while dragging (and handling drops outside valid bounds) cleanly satisfies FR-011 (drag cancellation).

### Alternatives Considered
- **Introduce `@dnd-kit/core` or `react-beautiful-dnd`**: Rejected because `packages/shared` runs on React 16.13.1, already has working custom DnD for backlog items in the exact same list, and mixing two DnD systems inside one list container causes event contention.
- **Native HTML5 Drag and Drop API**: Rejected because HTML5 DnD has inconsistent touch support on mobile/tablet and does not match the smooth floating-card UX already used by `ProductPlanningPanel`.

---

## 2. Multi-Item Milestone Persistence on Marker Drop

### Decision
Add a single atomic bulk endpoint `PUT /api/v1/backlog-items/milestones/bulk` in `packages/web-app/src/server/api/handlers/milestones.ts` (registered in `routes.ts`), backed by one `SERIALIZABLE` Sequelize transaction, and call it from a new Redux action flow (`packages/shared/src/actionFlows/moveMilestoneMarkerActionFlow.ts` wired through `apiOrchestrationMiddleware.ts`).

### Rationale
- The existing single-item endpoint `PUT /api/v1/backlog-items/:backlogItemId/milestones` (`backlogItemMilestonesPutHandler`) opens a `SERIALIZABLE` PostgreSQL transaction per call. Firing N parallel requests when a user drags a milestone marker across 5–20 items risks PostgreSQL serialization conflicts (`40001`), network chatter, and partial-write states if one item fails mid-batch.
- A single bulk endpoint accepts an ordered array of `{ backlogItemId, milestoneIds }` updates and applies all insertions/deletions to `BacklogItemMilestoneDataModel` inside a single `SERIALIZABLE` transaction (with full rollback on error).
- This follows the existing bulk-route precedent in `packages/web-app/src/server/api/routes.ts` (`POST /backlog-items/:backlogItemId/tasks/bulk`) and keeps failure recovery clean: optimistic Redux updates can snapshot prior milestone assignments and roll back cleanly on API failure while displaying an error notification.

### Alternatives Considered
- **Fan out N calls to existing `PUT /api/v1/backlog-items/:backlogItemId/milestones`**: Rejected due to PostgreSQL `SERIALIZABLE` contention under parallel requests, slow sequential latency for large drags, and messy partial-failure recovery.
- **Milestone-centric endpoint (`PUT /api/v1/milestones/:milestoneId/backlog-items`)**: Considered, but a bulk backlog-item-milestones payload (`{ updates: [{ backlogItemId, milestoneIds }] }`) is more general, directly mirrors the existing single-item contract, and supports both clearing and assigning in one request (including the upward-drag anchoring case).

---

## 3. Milestone Marker Derivation & Drag Range Calculation

### Decision
Implement pure, framework-agnostic helper functions in `packages/shared/src/components/organisms/panels/productPlanning/milestoneMarkerUtils.ts` for:
1. **Marker Derivation** (`computeMilestoneMarkers(items)`): Scans ordered product backlog items (`Source.Added` / `Source.Loaded`) and maps each distinct `milestoneId` to the index/ID of the **last** item carrying that `milestoneId`.
2. **Valid Drop Range Computation** (`computeValidMarkerDropRange(items, milestoneId)`): Computes `[minSlotIndex, maxSlotIndex]` where:
   - Slot `k` represents the boundary immediately **after** item index `k` (`0 <= k < items.length`).
   - Dropping above item `0` (top of backlog) is never a valid slot (FR-005a).
   - Scanning upward from the marker's current slot stops before crossing any item with `item.milestoneId && item.milestoneId !== milestoneId` (FR-005b).
   - Scanning downward from the marker's current slot stops before crossing any item with `item.milestoneId && item.milestoneId !== milestoneId` (FR-005b).
3. **Drop Update Computation** (`computeMilestoneMarkerDropUpdates(items, milestoneId, fromSlotIndex, toSlotIndex)`):
   - If `toSlotIndex === fromSlotIndex` or `toSlotIndex` is outside `[minSlotIndex, maxSlotIndex]`: returns empty list (no-op).
   - If `toSlotIndex > fromSlotIndex` (dragged **down**): updates items at indices `(fromSlotIndex + 1) .. toSlotIndex` to `milestoneId`.
   - If `toSlotIndex < fromSlotIndex` (dragged **up**): clears milestone (`null`) on items at indices `(toSlotIndex + 1) .. fromSlotIndex` **only if** `item.milestoneId === milestoneId`. Then checks if any item in `0 .. toSlotIndex` still has `milestoneId`; if none do (meaning the marker was dragged above the first item that previously carried that milestone), also sets `items[toSlotIndex]` to `milestoneId` (FR-008 anchoring rule).

### Rationale
- Pure functions make every edge case (gaps, multi-milestone boundaries, top-of-backlog prevention, upward anchoring, no-op drops) trivially unit-testable in Jest with 100% branch coverage before touching DOM event handlers.
- Using slot index `k` ("immediately after item `k`") eliminates off-by-one ambiguity and naturally encodes the rule that slot `-1` (above item `0`) is invalid.

### Alternatives Considered
- **Computing updates inline inside `ProductPlanningPanel` event handlers**: Rejected because coupling pure business rules to DOM coordinates makes edge-case testing brittle and hard to maintain.

---

## 4. Visual Component & Iconography

### Decision
Create:
- A new SVG icon atom `MilestonePinIcon` (`packages/shared/src/components/atoms/icons/MilestonePinIcon.tsx`) matching the outline map-pin icon shown in the target mockup.
- A new molecule `MilestoneMarker` (`packages/shared/src/components/molecules/dividers/MilestoneMarker.tsx` + `MilestoneMarker.module.css`) rendering:
  - Full-width medium-gray horizontal ribbon with tapered/angled left and right ends (via CSS `clip-path: polygon(...)` or SVG/border geometry matching the dark theme).
  - Left and right drag handle buttons (`data-class="drag-button"`) reusing the existing `DragIcon` atom (`≡`) when `isDraggable` (Edit mode) is active.
  - Centered uppercase label `MILESTONE: <MILESTONE NAME>` flanked on both sides by `MilestonePinIcon`.
  - Support for floating drag-overlay positioning (`offsetTop`, `width`) and placeholder/ghost rendering, matching `BacklogItemCard`.
- Remove the inline `<Pill className={css.milestonePill}>` rendering from `BacklogItemCard.tsx` and stop passing `milestonePillText` from `ProductPlanningPanel.tsx` and `BacklogItemPlanningItem.tsx`.

### Rationale
- Follows the existing Atomic Design hierarchy (`atoms/icons` -> `molecules/dividers` -> `organisms/panels`) and CSS Modules conventions in `packages/shared`.
- Reusing `DragIcon` and `data-class="drag-button"` maintains visual and behavioral consistency with backlog item drag handles.
- CSS `clip-path: polygon(...)` produces crisp, responsive tapered ribbon ends at any viewport width without fixed-size image assets.

### Alternatives Considered
- **Repurpose `SimpleDivider`**: Rejected because `SimpleDivider` is a minimal non-interactive layout spacer used throughout the app; a dedicated `MilestoneMarker` molecule keeps responsibilities clean.

---

## 5. Edit Form Synchronization & Error Notification

### Decision
- When a marker drag updates backlog items in Redux (`MOVE_MILESTONE_MARKER` optimistic update), update `milestoneId` and `milestoneText` on `draft.allItems`, `draft.items`, and `draft.addedItems` (mirroring `backlogItemsReducerHelper.ts` lines 155–170). Any expanded `BacklogItemDetailForm` reads `selectedMilestoneId={item.milestoneId}` from Redux props, so it automatically reflects the updated milestone.
- On `API_PUT_BACKLOG_ITEMS_MILESTONES_BULK_FAILURE`, roll back the affected items' `milestoneId` and `milestoneText` from the action's `previousAssignments` snapshot and dispatch the existing app error notification / message mechanism so the user is informed and the UI matches persisted state.

### Rationale
- Ensures zero stale state in expanded edit forms and guarantees UI-to-database consistency on persistence failure (Edge Cases in spec).

### Alternatives Considered
- **Refetch entire Plan View BFF on every marker drop**: Rejected for the happy path because it causes unnecessary visual flicker and latency; rolling back on failure (or refetching only on failure) keeps drags instant while preserving consistency.
