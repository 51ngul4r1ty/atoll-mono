# Quickstart Validation Guide: Backlog Milestone Markers

**Feature**: `001-backlog-milestone-markers`
**Spec**: [spec.md](spec.md) | **Data Model**: [data-model.md](data-model.md) | **Contracts**: [contracts/bulk-backlog-item-milestones-api.md](contracts/bulk-backlog-item-milestones-api.md)

## Prerequisites

- Node.js >= 16.14.0 and npm >= 8.3.1
- Dependencies installed (`npm install` at repo root)
- Local PostgreSQL running and initialized (`npm run setup-database`) for end-to-end manual verification

## Automated Verification Commands

Run TypeScript checks and unit tests for both affected packages:

```bash
# 1. Build shared package (required so web-app picks up updated @atoll/shared exports)
npm run build-pkg:shared

# 2. Run @atoll/shared typecheck and unit tests (milestoneMarkerUtils, MilestoneMarker, ProductPlanningPanel, reducer)
npm run test-pkg:shared

# 3. Run @atoll/web-app typecheck and unit tests (bulk milestone API handler)
npm run test-pkg:web-app
```

**Expected Outcome**: All TypeScript compilations succeed with zero errors and all Jest unit test suites pass.

## End-to-End Manual Validation (`localhost:8500/plan`)

Start the local development app:

```bash
npm run dev
```

Open `http://localhost:8500/plan` in a browser, enter Edit mode, and verify each scenario:

1. **Delineating Marker Display (US1)**:
   - Confirm no backlog item rows display green inline milestone pills.
   - Confirm each milestone assigned to one or more backlog items renders a single full-width tapered gray bar (`MILESTONE: <UPPERCASE NAME>` with pin icons and left/right drag handles) immediately after the **last** item with that milestone.
   - Expand a backlog item in edit mode and confirm the `MILESTONE` dropdown still displays and updates the item's milestone, repositioning the marker on save.

2. **Drag Marker Downward (US2)**:
   - Drag a milestone marker downward across 2+ unassigned items and drop it.
   - Verify only the crossed items are assigned that milestone, the marker stays at the dropped position, and reloading the page preserves the new assignments.
   - Attempt to drag a milestone marker downward past an item belonging to a **different** milestone; verify the drop is prevented and no items change.

3. **Drag Marker Upward & Anchoring (US3)**:
   - Drag a milestone marker upward past 2+ items carrying that milestone and drop it.
   - Verify only the matching items left below the marker in the drag range have their milestone cleared; reload to confirm persistence.
   - Attempt to drag a marker above the very first (top) item in the backlog; verify the drop is prevented.
   - Attempt to drag a marker upward past an item belonging to a different milestone; verify the drop is prevented.
   - With item 1 unassigned and items 2–4 carrying Milestone A, drag Milestone A's marker upward between item 1 and item 2; verify items 2–4 are cleared and item 1 is assigned Milestone A.

4. **Cancellation, No-Op Drops & Item Reordering (US4, FR-013)**:
   - Drag a marker and press `Escape` (or drop it back at its starting slot); verify zero network requests and zero milestone changes.
   - Drag an individual backlog item across a milestone marker; verify the item keeps its existing milestone and the marker repositions to whichever item is now last for that milestone.
