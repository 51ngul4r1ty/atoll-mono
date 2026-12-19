# Data Model: Backlog Milestone Markers

**Feature**: `001-backlog-milestone-markers`
**Date**: 2026-12-19

## Persistent Entities (Existing — No Schema Migrations Required)

No database schema migrations are needed. Existing PostgreSQL tables and Sequelize models already support backlog item milestone associations:

### `MilestoneDataModel` (`milestones` table)
| Field | Type | Notes |
|-------|------|-------|
| `id` | `string` (UUID) | Primary key |
| `projectId` | `string` (UUID) | Owning project |
| `name` | `string` | Display name (rendered uppercase in marker: `MILESTONE: <NAME>`) |

### `BacklogItemDataModel` (`backlogitems` table)
| Field | Type | Notes |
|-------|------|-------|
| `id` | `string` (UUID) | Primary key |
| `projectId` | `string` (UUID) | Owning project |
| `friendlyId` | `string` | Short display ID (e.g., `s-71`, `i-38`) |
| `storyPhrase` / `rolePhrase` / `reasonPhrase` | `string` | Item text |

### `BacklogItemMilestoneDataModel` (`backlogitemmilestones` join table)
| Field | Type | Notes |
|-------|------|-------|
| `id` | `string` (UUID) | Primary key |
| `backlogitemId` | `string` (UUID) | Foreign key to `BacklogItemDataModel` |
| `milestoneId` | `string` (UUID) | Foreign key to `MilestoneDataModel` |

> **Domain Constraint**: Although the join table supports M:N at the schema level, the product backlog Plan view enforces at most **one** milestone per backlog item (`milestoneIds` is `[]` or `[milestoneId]`).

---

## Derived / Client-Side View Models (`@atoll/shared`)

### `ProductBacklogItem` (existing `SaveableProductBacklogItem` in Redux `backlogItems` state)
| Field | Type | Notes |
|-------|------|-------|
| `id` | `string` | Backlog item UUID |
| `source` | `Source` (`Added` \| `Loaded` \| `Pushed`) | Only `Added` and `Loaded` items are rendered in the draggable product backlog list |
| `milestoneId` | `string \| null \| undefined` | Currently assigned milestone UUID (or `null`/empty if unassigned) |
| `milestoneText` | `string \| null \| undefined` | Display name of the assigned milestone |

### `DerivedMilestoneMarker` (computed, never persisted)
Derived from the ordered array of rendered product backlog items (`visibleItems`):

| Field | Type | Derivation Rule |
|-------|------|-----------------|
| `milestoneId` | `string` | Distinct non-empty `milestoneId` present on at least one item in `visibleItems` |
| `milestoneName` | `string` | Resolved from `milestones` catalog by `milestoneId`, falling back to `item.milestoneText` |
| `afterItemIndex` | `number` | Highest index `k` (`0 <= k < visibleItems.length`) where `visibleItems[k].milestoneId === milestoneId` |
| `afterItemId` | `string` | `visibleItems[afterItemIndex].id` |

### `MarkerDropRange` (computed on drag start)
| Field | Type | Validation Rule |
|-------|------|-----------------|
| `milestoneId` | `string` | Milestone being dragged |
| `fromSlotIndex` | `number` | Starting slot index (`afterItemIndex`), representing boundary immediately after `visibleItems[fromSlotIndex]` |
| `minSlotIndex` | `number` | Lowest valid slot index (`>= 0`, never above item `0`, and never crossing an item with a different non-null `milestoneId`) |
| `maxSlotIndex` | `number` | Highest valid slot index (`<= visibleItems.length - 1`, never crossing an item with a different non-null `milestoneId`) |

### `BacklogItemMilestoneDelta` (computed on valid drop)
| Field | Type | Notes |
|-------|------|-------|
| `backlogItemId` | `string` | Target backlog item UUID |
| `previousMilestoneId` | `string \| null` | Prior `milestoneId` (used for rollback on persistence failure) |
| `previousMilestoneName` | `string \| null` | Prior `milestoneText` (used for rollback on persistence failure) |
| `nextMilestoneId` | `string \| null` | New `milestoneId` (`milestoneId` on assign/anchor, `null` on clear) |
| `nextMilestoneName` | `string \| null` | New `milestoneText` (`milestoneName` on assign/anchor, `null` on clear) |

---

## State Transitions (Marker Drag Lifecycle)

```text
Idle
  │ pointerdown on MilestoneMarker drag handle (in EditMode.Edit)
  ▼
DragPending (threshold: |deltaY| > 5px)
  │ pointermove > 5px
  ▼
DraggingMilestoneMarker
  │ - Valid drop range [minSlotIndex, maxSlotIndex] computed once from current items
  │ - pointermove updates floating marker offsetTop & clamped targetSlotIndex
  │ - Escape key OR pointerup outside valid range / on same slot ──► Idle (no-op, zero updates)
  │
  │ pointerup on valid slot != fromSlotIndex
  ▼
PersistingBulkUpdate (Optimistic Redux state applied)
  │ - Compute deltas via computeMilestoneMarkerDropUpdates(...)
  │ - Dispatch MOVE_MILESTONE_MARKER (updates Redux items immediately, snapshots previous assignments)
  │ - Middleware dispatches PUT /api/v1/backlog-items/milestones/bulk
  │
  ├──► Success: keep updated Redux state ──► Idle
  └──► Failure: roll back affected items from snapshot + show error notification ──► Idle
```
