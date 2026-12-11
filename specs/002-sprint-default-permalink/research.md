# Research: Default Sprint Route and Copy Permalink

**Feature**: `002-sprint-default-permalink` | **Date**: 2026-12-11

## Decision 1: Default `/sprint` BFF Endpoint & Shared Resolution Logic

- **Decision**: Add a dedicated BFF route `GET /api/v1/bff/views/sprint` (matching `/api/v1/bff/views/plan`) handled by a new handler (e.g., `defaultSprintViewBffGetHandler`) in `packages/web-app/src/server/api/handlers/views/sprintViewBff.ts` that shares the exact same sprint resolution and payload-building helper as `sprintViewBffGetHandler` (`/bff/views/project/:projectDisplayId/sprint/:sprintDisplayId`).
- **Rationale**:
  - `planViewBffGetHandler` in `packages/web-app/src/server/api/handlers/views/planViewBff.ts` already resolves the user's currently selected project via `getUserPreferences("--self--", () => getLoggedInAppUserId(req))` and `fetchProject(selectedProjectId)`.
  - Extracting a shared `buildSprintViewResponseForProject(project, "--curr--", res)` helper inside `sprintViewBff.ts` guarantees that `/sprint` and `/project/{project-name}/sprint/--curr--` execute the exact same `resolveSprintByDisplayId(sprints, "--curr--")` logic, sprint backlog/task aggregation, and `NO_CURRENT_SPRINT` empty-state handling.
  - Adding `GET /api/v1/bff/views/sprint` also keeps SSR initialization (`buildViewInitializationAction(SPRINT_VIEW_ROUTE)` in `packages/shared/src/utils/initializer.ts`) and client-side loading (`apiBffViewsDefaultSprint()` / `apiBffViewsSprint()`) symmetrical with `/plan`.
- **Alternatives considered**:
  - *Client-side two-step fetch (fetch user preferences/plan, then fetch `/bff/views/project/:project/sprint/--curr--`)*: Rejected because it adds an extra client-server round trip, breaks SSR single-action view initialization in `initializer.ts`, and duplicates preference lookup logic on the client.
  - *Server-side HTTP redirect from `/sprint` to `/project/{project}/sprint/--curr--`*: Rejected per clarified requirement (`FR-001`) that `/sprint` must remain in the browser address bar without redirecting.

## Decision 2: Handling Missing Selected Project on `/sprint`

- **Decision**: Extend `SprintViewEmptyReason` in `@atoll/api-types` with `"NO_SELECTED_PROJECT"` (or handle missing `selectedProject` in `defaultSprintViewBffGetHandler`) so when a user has no `selectedProject` in preferences (or the project no longer exists), the BFF returns a clean `200` `SprintViewBffData` empty state (`sprint: null`, `emptyReason: "NO_SELECTED_PROJECT"`) rather than an unhandled 500 error.
- **Rationale**: `planViewBff.ts` assumes `selectedProject` is always populated; if a new user or cleared preference lacks `selectedProject`, returning a structured empty state lets `SprintView` render a helpful message guiding the user to select a project.
- **Alternatives considered**:
  - *Returning HTTP 404/400*: Rejected because `/sprint` is a user-context view and an empty state in the UI is more helpful than a generic error banner.

## Decision 3: Canonical Permalink Construction & Project Slug

- **Decision**: Construct the canonical permalink URL as `${origin}/project/${encodeForUrl(projectSlug)}/sprint/${encodeForUrl(sprintSlug)}`, where `origin` is `window.location.origin` in the browser (e.g., `http://localhost:8500`), `projectSlug` is derived from `sprintViewData.project.name` (lowercased/URL-encoded, matching `projectByDisplayIdFetcher`'s case-insensitive `name` lookup, or `projectDisplayId` when present), and `sprintSlug` is the resolved sprint's `slug` from `sprintViewData.sprints` (falling back to `slugifySprintName(sprint.name) || sprint.id`).
- **Rationale**:
  - `projectByDisplayIdFetcher` looks up projects by `name` with `Op.iLike`, and `sprintViewBff.ts` already computes `slug: slugifySprintName(sprint.name) || sprint.id` for every item in `sprints`.
  - Using `sprintViewData.project.name.toLowerCase()` (or an explicit `slug` field on `SprintViewBffData.project`) ensures the permalink works identically whether the user arrived via `/sprint`, `/project/halo/sprint/--curr--`, `/project/halo/sprint/--next--`, or `/project/halo/sprint/sprint-27`.
- **Alternatives considered**:
  - *Using `window.location.href` directly*: Rejected because on `/sprint` or `--curr--` that would copy the dynamic alias URL instead of the permanent `/project/halo/sprint/sprint-27` URL.

## Decision 4: Copy Permalink Dialog & Clipboard UX

- **Decision**: Add a "Copy Permalink" button in `SprintViewHeader` (near the sprint selector/date range) that opens a lightweight modal dialog (`SprintPermalinkDialog` or reusable dialog component) displaying the full permalink URL in a read-only selectable input, a "Copy" button using `navigator.clipboard.writeText(...)` with a "Copied!" confirmation state, and a "Close" button (plus Escape/backdrop dismiss).
- **Rationale**:
  - Matches the clarified requirement (`FR-005`–`FR-007`) and provides a graceful manual-copy fallback if `navigator.clipboard` is unavailable in an insecure or restricted browser context.
  - Because `SprintViewHeader` is only rendered when `resolvedSprint` is non-null (`SprintView.tsx` lines 104–124), the "Copy Permalink" button is naturally absent when no sprint is resolved (`FR-008`).
- **Alternatives considered**:
  - *Silent one-click copy with toast only*: Rejected because the user explicitly requested a dialog where the permalink URL (e.g., `http://localhost:8500/project/halo/sprint/sprint-27`) can be viewed and copied.
