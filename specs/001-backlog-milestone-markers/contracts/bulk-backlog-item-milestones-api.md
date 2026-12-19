# Interface Contracts: Backlog Milestone Markers

**Feature**: `001-backlog-milestone-markers`
**Date**: 2026-12-19

## 1. Backend REST API Contract (`@atoll/web-app`)

### Bulk Update Backlog Item Milestones

Updates milestone associations for one or more backlog items atomically inside a single `SERIALIZABLE` database transaction.

- **Method & Path**: `PUT /api/v1/backlog-items/milestones/bulk`
- **Authentication**: Same `auth` middleware as `PUT /api/v1/backlog-items/:backlogItemId/milestones`
- **Headers**:
  - `Content-Type: application/json`
  - `Accept: application/json`

#### Request Body
```json
{
  "updates": [
    {
      "backlogItemId": "11111111-1111-1111-1111-111111111111",
      "milestoneIds": ["aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa"]
    },
    {
      "backlogItemId": "22222222-2222-2222-2222-222222222222",
      "milestoneIds": []
    }
  ]
}
```

#### Validation Rules
- `updates` MUST be a non-empty array.
- Each entry MUST include a non-empty string `backlogItemId` and an array `milestoneIds` of strings.
- Every referenced `backlogItemId` MUST exist in `BacklogItemDataModel`; if any is missing, the transaction MUST roll back and return `404 Not Found`.

#### Responses

**`200 OK`**
```json
{
  "status": 200,
  "data": {
    "items": [
      {
        "backlogItemId": "11111111-1111-1111-1111-111111111111",
        "milestoneIds": ["aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa"]
      },
      {
        "backlogItemId": "22222222-2222-2222-2222-222222222222",
        "milestoneIds": []
      }
    ]
  }
}
```

**`400 Bad Request`** (invalid payload shape or empty `updates`)
```json
{
  "status": 400,
  "message": "updates array is required and must contain at least one item"
}
```

**`404 Not Found`** (one or more `backlogItemId` values do not exist; transaction rolled back)
```json
{
  "status": 404,
  "message": "Unable to find backlog item(s) to update: <missingIds>"
}
```

**`500 Internal Server Error`** (database/transaction error; transaction rolled back)
```json
{
  "status": 500,
  "message": "<error message>"
}
```

---

## 2. Frontend UI & Redux Contracts (`@atoll/shared`)

### `MilestoneMarker` Component Props
Path: `packages/shared/src/components/molecules/dividers/MilestoneMarker.tsx`

```ts
export interface MilestoneMarkerProps {
    milestoneId: string;
    milestoneName: string;
    isDraggable: boolean;
    hidden?: boolean;
    isPlaceholder?: boolean;
    offsetTop?: number | null;
    width?: number | null;
    className?: string;
}
```

- Renders root `div` with `data-class="milestone-marker"` and `data-milestone-id={milestoneId}`.
- When `isDraggable` is true, renders left and right drag grip buttons (`data-class="drag-button"`) using `DragIcon`.
- Center content renders: `<MilestonePinIcon /> MILESTONE: {milestoneName.toUpperCase()} <MilestonePinIcon />`.
- When `offsetTop != null` and `width != null`, renders as an absolutely positioned floating overlay matching `BacklogItemCard`'s drag overlay behavior.

### `ProductPlanningPanel` Callback Prop
Path: `packages/shared/src/components/organisms/panels/productPlanning/productPlanningPanelTypes.ts`

```ts
export interface BacklogItemMilestoneUpdate {
    backlogItemId: string;
    previousMilestoneId: string | null;
    previousMilestoneName: string | null;
    nextMilestoneId: string | null;
    nextMilestoneName: string | null;
}

export type OnMoveMilestoneMarker = (
    milestoneId: string,
    updates: BacklogItemMilestoneUpdate[]
) => void;
```

Wired from `ProductPlanningPanel` → `PlanView` → `PlanViewContainer` → Redux action `moveMilestoneMarker(milestoneId, updates)`.

### Redux Action Flow
1. **`MOVE_MILESTONE_MARKER`**:
   - Optimistically updates `milestoneId` and `milestoneText` on all matching backlog items in `backlogItemsReducer` (`allItems`, `items`, `addedItems`).
   - Intercepted by `apiOrchestrationMiddleware` → `handleMoveMilestoneMarker` dispatches `apiPutBacklogItemsMilestonesBulk`.
2. **`API_PUT_BACKLOG_ITEMS_MILESTONES_BULK_SUCCESS`**:
   - Confirms persisted state (no extra mutation needed).
3. **`API_PUT_BACKLOG_ITEMS_MILESTONES_BULK_FAILURE`**:
   - Reverts affected items in `backlogItemsReducer` using `previousMilestoneId` / `previousMilestoneName` from action metadata (`passthroughData`).
   - Surfaces a user-visible error message via existing app error handling.
