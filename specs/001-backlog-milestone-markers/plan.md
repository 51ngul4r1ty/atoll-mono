# Implementation Plan: Backlog Milestone Markers

**Branch**: `001-backlog-milestone-markers` | **Date**: 2026-12-19 | **Spec**: [spec.md](spec.md)

**Input**: Feature specification from `/specs/001-backlog-milestone-markers/spec.md`

## Summary

Replace the stopgap per-row milestone pill badges in the Plan view's product backlog with full-width, styled delineating milestone markers positioned immediately after the last backlog item carrying each milestone. Extend `ProductPlanningPanel`'s existing pointer/touch drag-and-drop engine so users can drag milestone markers vertically (within valid boundaries that prevent dropping above the top item or across another milestone's items), compute exact range-scoped backlog item milestone updates on drop (including upward-drag anchoring when dropped above the first item of that milestone), and persist all affected items atomically via a new bulk REST endpoint (`PUT /api/v1/backlog-items/milestones/bulk`) with optimistic Redux updates and failure rollback.

## Technical Context

**Language/Version**: TypeScript 4.6.4 (Node >= 16.14.0, npm >= 8.3.1)

**Primary Dependencies**:
- Frontend (`@atoll/shared`): React 16.13.1, Redux 4.0.5, React-Redux 7.2.0, Immer 9.0.6, CSS Modules, Axios 0.21.2
- Backend (`@atoll/web-app`): Express 4.17.3, Sequelize 6.23.0, `pg` 8.7.3

**Storage**: PostgreSQL (via Sequelize ORM; existing `milestones`, `backlogitems`, and `backlogitemmilestones` tables — no schema migrations required)

**Testing**: Jest 29.0.3 (`ts-jest`, `jest-environment-jsdom`, `@testing-library/react` 10.0.4) + TypeScript type-checking (`tsc --noEmit`)

**Target Platform**: Modern web browsers (desktop & mobile/touch viewports) served by `@atoll/web-app` (and Electron desktop client consuming `@atoll/shared`)

**Project Type**: Monorepo web application (`packages/shared` UI library + `packages/web-app` Express/SSR server)

**Performance Goals**: Smooth 60 fps pointer/touch dragging with zero mid-drag API calls; single atomic HTTP request on drop completing in < 500 ms for typical drag ranges (1–25 items)

**Constraints**: Must work cleanly with React 16.13.1 and existing custom pointer/touch drag-and-drop in `ProductPlanningPanel`; must not break existing backlog item drag-and-drop reordering or expanded edit form state; must maintain atomic persistence under PostgreSQL `SERIALIZABLE` transactions

**Scale/Scope**: Product backlogs typically containing 10–300 items and 1–10 active milestones per project; changes scoped to `@atoll/shared` (UI components, drag utilities, Redux actions/reducers/middleware) and `@atoll/web-app` (1 bulk API endpoint + unit tests)

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

- `.specify/memory/constitution.md` currently contains the default unfilled template with no project-specific ratified constraints.
- **Pre-Phase 0 Gate**: Passed (no ratified constitution rules to violate; design adheres to existing monorepo conventions: Atomic Design in `packages/shared`, Redux + `apiOrchestrationMiddleware` action flows, Sequelize `SERIALIZABLE` transactions in `packages/web-app`, and Jest unit test coverage).
- **Post-Phase 1 Gate**: Passed (no new external dependencies, no database migrations, pure utility modules for deterministic unit testing, single atomic bulk endpoint following existing `/bulk` route convention).

## Project Structure

### Documentation (this feature)

```text
specs/001-backlog-milestone-markers/
├── plan.md                                      # This file (/speckit-plan output)
├── research.md                                  # Phase 0 output
├── data-model.md                                # Phase 1 output
├── quickstart.md                                # Phase 1 output
├── contracts/
│   └── bulk-backlog-item-milestones-api.md      # Phase 1 API & Redux/UI contracts
└── tasks.md                                     # Phase 2 output (/speckit-tasks - not created here)
```

### Source Code (repository root)

```text
packages/shared/src/
├── actions/
│   ├── actionTypes.ts                           # Add MOVE_MILESTONE_MARKER + bulk API action types
│   ├── apiActionNames.ts                        # Add PUT_BACKLOG_ITEMS_MILESTONES_BULK
│   ├── apiBacklogItems.ts                       # Add apiPutBacklogItemsMilestonesBulk action creator
│   └── backlogItemActions.ts                    # Add moveMilestoneMarker action creator
├── actionFlows/
│   └── moveMilestoneMarkerActionFlow.ts         # NEW: orchestrates bulk API call + error notification
├── components/
│   ├── atoms/
│   │   └── icons/
│   │       ├── MilestonePinIcon.tsx             # NEW: outline map-pin SVG icon for marker label
│   │       └── index.ts                         # Export MilestonePinIcon
│   ├── molecules/
│   │   ├── cards/
│   │   │   ├── BacklogItemCard.tsx              # Remove inline milestone pill rendering
│   │   │   └── BacklogItemCard.module.css       # Remove unused .milestonePill style
│   │   └── dividers/
│   │       ├── MilestoneMarker.tsx              # NEW: styled ribbon marker with pin icons & left/right drag handles
│   │       ├── MilestoneMarker.module.css       # NEW: tapered dark-theme marker styling
│   │       └── __tests__/
│   │           └── MilestoneMarker.test.tsx     # NEW: component unit tests
│   └── organisms/
│       ├── combo/
│       │   └── BacklogItemPlanningItem.tsx      # Stop passing milestonePillText to BacklogItemCard
│       └── panels/
│           ├── __tests__/
│           │   └── ProductPlanningPanel.test.tsx # Update snapshots + add marker rendering & drag tests
│           └── productPlanning/
│               ├── milestoneMarkerUtils.ts      # NEW: pure marker derivation, drop-range & delta utils
│               ├── __tests__/
│               │   └── milestoneMarkerUtils.test.ts # NEW: exhaustive unit tests for all drag/edge rules
│               ├── ProductPlanningPanel.tsx     # Render derived markers; support marker drag & Escape cancel
│               ├── productPlanningPanelTypes.ts # Add OnMoveMilestoneMarker & drag-type interfaces
│               └── productPlanningPanelUtils.ts # Extend DOM target helpers for milestone-marker elements
├── middleware/
│   └── apiOrchestrationMiddleware.ts            # Wire MOVE_MILESTONE_MARKER + bulk failure handling
├── reducers/
│   └── backlogItems/
│       ├── backlogItemsReducer.ts               # Handle optimistic MOVE_MILESTONE_MARKER + failure rollback
│       └── helpers/
│           └── backlogItemsReducerHelper.ts     # Helper to batch-apply milestone updates/rollbacks
└── views/
    ├── PlanView.tsx                             # Thread onMoveMilestoneMarker prop to ProductPlanningPanel
    └── PlanViewContainer.ts                     # Dispatch moveMilestoneMarker in mapDispatchToProps

packages/web-app/src/server/api/
├── routes.ts                                    # Register PUT /backlog-items/milestones/bulk
└── handlers/
    ├── milestones.ts                            # Add backlogItemMilestonesBulkPutHandler (SERIALIZABLE txn)
    └── __tests__/
        └── milestones.test.ts                   # NEW: unit tests for bulk handler (success, 400, 404, rollback)
```

**Structure Decision**: Reuse the existing monorepo split where all React UI, drag-and-drop logic, and Redux state management live in `packages/shared`, and the Express/Sequelize REST endpoint lives in `packages/web-app`. No new workspace packages or database migrations are needed.

## Complexity Tracking

No constitution violations — section not applicable.
