# Research: Sprint Story Status Display

**Feature**: `003-sprint-story-status`  
**Date**: 2026-12-11

## Findings & Decisions

### 1. BFF & API Data Availability
- **Decision**: No backend API or `@atoll/api-types` schema changes are required; the existing `SprintViewBacklogItem` type and `sprintViewBff` handler already include `status: string` and `tasks: SprintViewTaskItem[]`.
- **Rationale**: Inspected `packages/api-types/src/types/sprints.ts` (`SprintViewBacklogItem`) and `packages/web-app/src/server/api/handlers/views/sprintViewBff.ts` (lines 182–194). Each backlog item returned by the BFF already carries `status: item.status` and `tasks` (an array that is `[]` when the item has no tasks).
- **Alternatives considered**: Adding a dedicated `storyStatusColumn` field on the BFF payload. Rejected because status-to-column mapping already lives in `SprintBoard.tsx` (`WORKFLOW_COLUMNS`) for tasks, and keeping column resolution in one place avoids duplicating column definitions across server and client.

### 2. Story Status-to-Column Mapping (`FR-002`)
- **Decision**: Introduce a dedicated story-status column resolver (or parameterize `resolveColumnKey`) in `SprintBoard.tsx` that returns `string | null` and treats missing/empty (`null`, `undefined`, `""`) or unrecognized status values as `null` (no column matched), rather than falling back to `"not_started"`.
- **Rationale**: Currently, `resolveColumnKey` in `packages/shared/src/components/organisms/SprintBoard.tsx` includes `""` in `not_started.matches` and falls back to `"not_started"` when no column matches. Per `FR-002` (clarified in Session 2026-12-11), a taskless backlog item with a missing or unmapped status must leave all seven columns empty rather than defaulting to `Not Started`. Task status resolution can preserve its existing behavior so existing task rendering is unaffected.
- **Alternatives considered**: Changing `resolveColumnKey` globally for both tasks and stories. Rejected to avoid unintended regressions for existing tasks that rely on the current fallback.

### 3. Visual Representation of Blank Story Block (`FR-003`, `FR-007`)
- **Decision**: Render a read-only blank card element (e.g., `<div className={styles.storyStatusBlock} data-testid={...} />`) inside the matching `.statusCell` when `(item.tasks || []).length === 0` and `storyColumnKey === col.key`. Style it to match `.taskCard` (`background-color: #ffffff`, `border: 1px solid #d0d7de`, `border-radius: 2px`, filling the cell height with `flex: 1`) while omitting any header bar, identifier, title text, or click handler.
- **Rationale**: Matches the mockup screenshot (a solid white block in the active status column, visually distinct from task cards which have a dark blue `#183654` header bar and body text) and satisfies `FR-003` and `FR-007` with minimal CSS and component complexity.
- **Alternatives considered**: Reusing `SprintTaskCard` with a synthetic empty task object. Rejected because `SprintTaskCard` always renders `.taskCardHeader` with `"TASK"` fallback text, which would violate `FR-003` ("leaving the block blank").

### 4. Testing Strategy
- **Decision**: Add unit/component tests using Jest + `@testing-library/react` in `packages/shared` for `SprintBoard` covering:
  - Taskless story and taskless issue rendering a blank block in each matching workflow column
  - Taskless item with missing/empty or unrecognized status leaving all 7 columns empty
  - Story with tasks rendering only `SprintTaskCard` items and no blank story block
  - Read-only behavior (no click handler / non-interactive element)
- **Rationale**: `packages/shared` already uses Jest and `@testing-library/react` (see `packages/shared/src/views/__tests__/SprintView.test.tsx`).
- **Alternatives considered**: End-to-end browser tests only. Rejected because fast component-level Jest tests directly verify all column-mapping and edge-case rules in CI.
