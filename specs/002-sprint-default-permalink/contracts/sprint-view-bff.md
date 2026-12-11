# Contract: Default Sprint View BFF & Permalink UI

**Feature**: `002-sprint-default-permalink` | **Date**: 2026-12-11

## 1. BFF Endpoint: `GET /api/v1/bff/views/sprint`

Resolves the authenticated user's currently selected project from user preferences (`--self--`) and returns the `SprintViewBffData` payload for its current in-progress sprint (`--curr--`), using the identical sprint resolution and aggregation logic as `GET /api/v1/bff/views/project/:projectDisplayId/sprint/:sprintDisplayId`.

### Request
- **Method**: `GET`
- **Path**: `/api/v1/bff/views/sprint`
- **Auth**: Uses the same request user context as `GET /api/v1/bff/views/plan` (`getLoggedInAppUserId(req)`).

### Responses

#### `200 OK` — Current sprint resolved
Returns `{ status: 200, data: SprintViewBffData }` where:
- `project`: `{ id, name }` for the user's `selectedProject`
- `sprint`: the active `InProgress` non-archived sprint
- `sprints`: `SprintViewSummaryItem[]` (including `slug`)
- `sprintBacklogItems`: `SprintViewBacklogItem[]` with nested `tasks`
- `triageItems`: `SprintViewTriageItem[]`
- `teamMembers`: `SprintViewTeamMember[]`
- `emptyReason`: `null`

#### `200 OK` — No current sprint in selected project
Returns `{ status: 200, data: SprintViewBffData }` where:
- `project`: `{ id, name }` for the user's `selectedProject`
- `sprint`: `null`
- `sprints`: `SprintViewSummaryItem[]`
- `sprintBacklogItems`: `[]`
- `emptyReason`: `"NO_CURRENT_SPRINT"`

#### `200 OK` — No selected project in user preferences
Returns `{ status: 200, data: SprintViewBffData }` where:
- `project`: `{ id: "", name: "" }`
- `sprint`: `null`
- `sprints`: `[]`
- `sprintBacklogItems`: `[]`
- `emptyReason`: `"NO_SELECTED_PROJECT"`

#### `4xx / 5xx` — Upstream error
Forwards upstream error status/message when fetching user preferences, project, sprints, or sprint backlog items fails.

## 2. Client Route & Initialization Contract

- **Route**: `/sprint` (`SPRINT_VIEW_ROUTE`)
  - Renders `SprintViewContainer` without redirecting or rewriting the browser URL.
  - `buildViewInitializationAction("/sprint")` returns `apiBffViewsDefaultSprint()` (calling `GET /api/v1/bff/views/sprint`) so SSR and client navigation both load the default sprint view.
  - Selecting another sprint from the Sprint View header on `/sprint` navigates to `/project/{projectSlug}/sprint/{sprintSlug}` using `sprintViewData.project.name` when `match.params.projectDisplayId` is absent.

## 3. UI Contract: Copy Permalink Dialog

- **Trigger**: Button in `SprintViewHeader` (visible only when a sprint is resolved).
- **Dialog**:
  - Displays the canonical URL: `{window.location.origin}/project/{projectSlug}/sprint/{sprintSlug}` (e.g., `http://localhost:8500/project/halo/sprint/sprint-27`).
  - Read-only text input containing the URL (auto-selectable for manual copy fallback).
  - "Copy" button that writes the URL to `navigator.clipboard` and updates button/status text to indicate "Copied!" (or shows a manual-copy hint if clipboard access fails).
  - "Close" button (and Escape key / backdrop click) to dismiss the dialog.
