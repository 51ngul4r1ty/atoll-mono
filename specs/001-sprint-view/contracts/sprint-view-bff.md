# Contracts: Sprint View

**Feature**: `001-sprint-view` | **Date**: 2026-11-14

## 1. Client Application Routes

All routes render `SprintViewContainer` without issuing HTTP redirects or `history.replace` URL mutations.

| Route Pattern | Example URL | Resolution Behavior |
|---|---|---|
| `/project/:projectDisplayId/sprint/--curr--` | `/project/halo/sprint/--curr--` | Resolves to project's active `InProgress` sprint; URL stays `--curr--` |
| `/project/:projectDisplayId/sprint/--next--` | `/project/halo/sprint/--next--` | Resolves to project's soonest `NotStarted` sprint; URL stays `--next--` |
| `/project/:projectDisplayId/sprint/:sprintDisplayId` | `/project/halo/sprint/sprint-26` | Resolves to matching sprint by slugified name or ID; URL stays `:sprintDisplayId` |
| `/sprint` (existing tab route) | `/sprint` | Continues to work as top-level Sprint tab entry point |

## 2. BFF View Endpoint Contract

### `GET /bff/views/project/:projectDisplayId/sprint/:sprintDisplayId`

Aggregates all data needed to render the Sprint View for a project and sprint token (`--curr--`, `--next--`, or specific sprint slug/ID).

**Path Parameters**:
- `projectDisplayId` (string, required): Case-insensitive project name/slug (e.g., `halo`).
- `sprintDisplayId` (string, required): `--curr--`, `--next--`, or sprint slug/ID (e.g., `sprint-26`).

**Success Response (`200 OK`)**:
```json
{
  "status": 200,
  "data": {
    "project": {
      "id": "...",
      "name": "Halo"
    },
    "sprint": {
      "id": "...",
      "name": "Sprint 26",
      "startdate": "2019-05-30",
      "finishdate": "2019-06-12",
      "status": "InProgress"
    },
    "sprints": [
      { "id": "...", "name": "Sprint 26", "slug": "sprint-26", "startdate": "2019-05-30", "finishdate": "2019-06-12", "status": "InProgress" }
    ],
    "sprintBacklogItems": [
      {
        "id": "...",
        "backlogItemPartId": "...",
        "friendlyId": "S-531",
        "title": "AS A DEVELOPER, USE THE V3 API TO GET/UPDATE CURRENT USER DATA",
        "estimate": 3,
        "displayindex": 1,
        "tasks": []
      }
    ],
    "triageItems": [],
    "teamMembers": []
  }
}
```

**Empty Sprint Match (`200 OK` with `sprint: null` and `emptyReason`)**:
- When project exists, but `--curr--` has no `InProgress` sprint or `--next--` has no `NotStarted` sprint:
  - Returns `status: 200`, `sprint: null`, `emptyReason: "NO_CURRENT_SPRINT" | "NO_NEXT_SPRINT"`, along with `project` and `sprints` so the UI can render a helpful empty state and sprint selector without redirecting.

**Not Found (`404 Not Found`)**:
- Returned when `projectDisplayId` does not match any project, or a specific `sprintDisplayId` (not `--curr--`/`--next--`) does not match any sprint in the project.
- Client renders an inline not-found state while preserving the requested browser URL.
