# Data Model: Sprint Story Status Display

**Feature**: `003-sprint-story-status`  
**Date**: 2026-12-11

## Existing Entities (No Schema Changes Required)

### `SprintViewBacklogItem` (`packages/api-types/src/types/sprints.ts`)
Represents a story or issue planned into a sprint.
- `id: string` — Backlog item ID
- `backlogItemPartId: string` — Part ID for this sprint allocation
- `friendlyId: string | null` — Display ID (e.g., `S-173`, `I-108`)
- `type: string` — Backlog item type (`Story`, `Issue`, etc.)
- `rolePhrase: string | null`
- `storyPhrase: string`
- `reasonPhrase: string`
- `estimate: number | null` — Story points
- `displayindex: number` — Row order
- `status: string` — Backlog item's own workflow status
- `tasks: SprintViewTaskItem[]` — Child tasks (empty array `[]` when taskless)

### `SprintViewTaskItem` (`packages/api-types/src/types/sprints.ts`)
Represents a task belonging to a `SprintViewBacklogItem`.
- `id: string`
- `friendlyId: string | null`
- `title: string`
- `status: string | null`
- `hours: number | null`
- `assignedToUserId?: string | null`
- `startedAt: string | null`
- `finishedAt: string | null`

## Derived View-Model Rules (UI Layer)

For each `SprintViewBacklogItem` row in `SprintBoard`:

| Condition | Column Resolution | Rendered Content in Matching Column | Other Columns |
|-----------|-------------------|-------------------------------------|---------------|
| `tasks.length === 0` and `status` matches one of the 7 workflow columns | `resolveStoryColumnKey(item.status)` returns column key (`not_started`, `in_progress`, `code_review`, `testing`, `accept`, `ready_to_release`, `released`) | Single read-only blank story block (`storyStatusBlock`) | Empty |
| `tasks.length === 0` and `status` is empty, `null`, `undefined`, or unrecognized | `resolveStoryColumnKey(item.status)` returns `null` | None | All 7 columns empty |
| `tasks.length > 0` | Per-task `resolveColumnKey(task.status)` | `SprintTaskCard` for each task in its resolved column (no blank story block) | Empty unless containing tasks |

### Workflow Column Status Matching (for Taskless Backlog Items)
- `not_started`: `"n"`, `"not started"`, `"not_started"`, `"todo"`, `"open"` (case-insensitive, trimmed; empty string `""` excluded)
- `in_progress`: `"i"`, `"p"`, `"in progress"`, `"in_progress"`, `"started"`
- `code_review`: `"cr"`, `"code review"`, `"code_review"`, `"review"`
- `testing`: `"t"`, `"testing"`, `"qa"`
- `accept`: `"a"`, `"accept"`, `"accepted"`
- `ready_to_release`: `"rr"`, `"ready to release"`, `"ready_to_release"`
- `released`: `"r"`, `"d"`, `"done"`, `"released"`, `"closed"`
