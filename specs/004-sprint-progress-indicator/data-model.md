# Data Model: Sprint Progress Indicator

**Feature**: `004-sprint-progress-indicator`  
**Date**: 2026-12-11

## Entities

### 1. `SprintViewSummaryItem` (Existing — `@atoll/api-types`)
Represents a single sprint in the project's sprint list passed to `SprintViewHeader`.
- `id: string` — Unique sprint identifier
- `name: string` — Display name (used for hover tooltip and `aria-label`)
- `slug: string` — URL slug (passed to `onSelectSprint` when clicked)
- `startdate: string` — ISO date string (`YYYY-MM-DD`) used for chronological ordering
- `finishdate: string` — ISO date string (`YYYY-MM-DD`)
- `status: string` — Sprint status string

### 2. `SprintProgressItem` (Derived View Model)
Represents a single rendered node inside the progress window.
- `sprint: SprintViewSummaryItem` — Underlying sprint summary
- `positionState: "past" | "current" | "future"` — Visual state relative to the currently viewed sprint index (`index < currentIndex` → `"past"`, `index === currentIndex` → `"current"`, `index > currentIndex` → `"future"`)

### 3. `SprintProgressWindow` (Derived View Model)
Represents the complete windowed state computed for the progress indicator.
- `items: SprintProgressItem[]` — Contiguous ordered slice of 0 to 10 sprint items
- `showLeftEllipsis: boolean` — `true` when 1 or more sprints precede `items[0]`
- `showRightEllipsis: boolean` — `true` when 1 or more sprints follow `items[items.length - 1]`

## Validation & State Rules

- **Empty / Unmatched Sprint**: If `sprints` is empty or `currentSprintId` is not found in `sprints`, `items` is `[]`, `showLeftEllipsis` is `false`, and `showRightEllipsis` is `false`.
- **Maximum Capacity**: `items.length <= 10`.
- **Boundary Truncation**:
  - `showLeftEllipsis` MUST be `false` when `items[0]` is the earliest sprint in the project.
  - `showRightEllipsis` MUST be `false` when `items[items.length - 1]` is the latest sprint in the project (including when the current sprint is the final sprint).
- **Minimum Context Guarantee**: When `sprints.length > 10`:
  - At least `min(3, currentIndex)` items appear with `positionState === "past"`.
  - At least `min(3, sprints.length - 1 - currentIndex)` items appear with `positionState === "future"`.
  - When `currentIndex >= 4` and `sprints.length - 1 - currentIndex >= 5`, `items` contains exactly 4 `"past"`, 1 `"current"`, and 5 `"future"` items.
