# Data Model: Default Sprint Route and Copy Permalink

**Feature**: `002-sprint-default-permalink` | **Date**: 2026-12-11

This feature introduces no new database tables or Sequelize migrations. It reuses existing `Project`, `Sprint`, and `UserPreferences` entities and extends the Sprint View BFF contract types in `@atoll/api-types`.

## Entities & View Models

### 1. `SprintViewEmptyReason` (`packages/api-types/src/types/sprints.ts`)

Extends the existing empty-state union to cover a missing selected project on `/sprint`:

```typescript
export type SprintViewEmptyReason =
    | "NO_CURRENT_SPRINT"
    | "NO_NEXT_SPRINT"
    | "NO_SELECTED_PROJECT"
    | null;
```

### 2. `SprintViewBffData.project` (`packages/api-types/src/types/sprints.ts`)

Existing shape:
- `id`: `string` — Project UUID.
- `name`: `string` — Project display name (e.g., `"Halo"`).

When `emptyReason === "NO_SELECTED_PROJECT"`, `project` may be `{ id: "", name: "" }` (or `project` remains populated when a project is selected and `emptyReason === "NO_CURRENT_SPRINT"`).

### 3. `SprintPermalink` (Client View Model)

Derived in `SprintView` / `SprintViewHeader` from `SprintViewBffData`:
- **Origin**: `window.location.origin` (e.g., `http://localhost:8500`)
- **Project Segment**: `encodeForUrl(project.name.toLowerCase())` (e.g., `halo`)
- **Sprint Segment**: `encodeForUrl(selectedSummary?.slug || slugifySprintName(sprint.name) || sprint.id)` (e.g., `sprint-27`)
- **Full Permalink URL**: `${origin}/project/${projectSegment}/sprint/${sprintSegment}`

## Validation & State Rules

- **Current Sprint Resolution**: `/sprint` and `/project/{project}/sprint/--curr--` both call the same `resolveSprintByDisplayId(sprints, "--curr--")` helper, filtering out archived sprints and matching `SprintStatus.InProgress`.
- **No Selected Project**: If `userPreferences.settings.selectedProject` is missing/empty or `fetchProject` finds no project, `SprintViewBffData` returns `sprint: null`, `sprints: []`, `sprintBacklogItems: []`, `emptyReason: "NO_SELECTED_PROJECT"`.
- **Permalink Availability**: The "Copy Permalink" trigger is only rendered when `resolvedSprint` is non-null.
