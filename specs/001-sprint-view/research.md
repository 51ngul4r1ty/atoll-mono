# Research: Sprint View

**Feature**: `001-sprint-view` | **Date**: 2026-11-14

## Decisions & Findings

### 1. Client & Server Routing Pattern (No-Redirect Bookmarkable URLs)

- **Decision**: Add `PROJECT_SPRINT_VIEW_ROUTE = "/project/:projectDisplayId/sprint/:sprintDisplayId"` in `packages/shared/src/constants/routes.ts` (and `ALL_ROUTES`), wire it to `SprintViewContainer` in `packages/web-app/src/common/routeBuilder.tsx`, and handle it in `packages/shared/src/utils/initializer.ts` without issuing HTTP redirects or `history.replace` calls.
- **Rationale**: Existing project-scoped view routing uses the exact same pattern (`BACKLOGITEM_VIEW_ROUTE = "/project/:projectDisplayId/backlog-item/:backlogItemDisplayId"`). Keeping the route parameter `:sprintDisplayId` untouched in React Router / browser history guarantees that `/project/halo/sprint/--curr--`, `/project/halo/sprint/--next--`, and `/project/halo/sprint/sprint-26` remain bookmarkable in the address bar.
- **Alternatives considered**:
  - Redirecting `--curr--` or `--next--` to `/sprint/<resolved-id>` via HTTP 302 or `history.replace`: Rejected because `spec.md` FR-004 explicitly forbids redirects/URL rewrites so bookmarks always resolve dynamically.

### 2. Resolving `projectDisplayId` and `sprintDisplayId` (`--curr--`, `--next--`, and friendly sprint IDs)

- **Decision**:
  - Resolve `projectDisplayId` using the existing `projectByDisplayIdFetcher` (`Op.iLike` against `project.name`).
  - Resolve `sprintDisplayId` on the server:
    - `--curr--`: Filter project sprints where `determineSprintStatus(startdate, finishdate) === SprintStatus.InProgress`. If multiple overlap, select deterministically (earliest `startdate` / first ordered sprint).
    - `--next--`: Filter project sprints where `determineSprintStatus(startdate, finishdate) === SprintStatus.NotStarted` ordered chronologically by `startdate` ascending, selecting the first match.
    - Specific sprint identifier (e.g., `sprint-26`): Match by slugified sprint name (e.g., `"Sprint 26"` -> `"sprint-26"`, case-insensitive) or direct `sprint.id` fallback so both friendly slugs and internal IDs work.
- **Rationale**: `packages/web-app/src/server/api/handlers/sprints.ts` (`projectSprintGetHandler`) already implements `--curr--` and `--next--` using `determineSprintStatus`, and `projectFetcher.ts` already exposes `related:sprint/current` and `related:sprint/next` links. `SprintDataModel` has `name` (e.g., `"Sprint 26"`) without a separate `friendlyId` column, so normalizing `name` to a URL slug (lowercase, spaces/non-alphanumerics collapsed to `-`) enables `/project/halo/sprint/sprint-26` without requiring a breaking DB schema migration.
- **Alternatives considered**:
  - Adding a new `friendlyId` column to the `sprint` table: Rejected as unnecessary for MVP when `name` slugification is deterministic and backwards-compatible; can be added later if custom sprint slugs distinct from `name` are needed.

### 3. BFF (Backend-for-Frontend) Data Aggregation for Sprint View

- **Decision**: Add a dedicated BFF endpoint `GET /bff/views/project/:projectDisplayId/sprint/:sprintDisplayId` in `packages/web-app/src/server/api/routes.ts` backed by `sprintViewBff.ts` in `packages/web-app/src/server/api/handlers/views/`.
- **Rationale**: Both `PlanView` (`planViewBff.ts`) and `BacklogItemView` (`backlogItemViewBff.ts`) use dedicated BFF endpoints to fetch the project, target entity, and related child items in a single round-trip. For Sprint View, the BFF can return:
  - Resolved `project` metadata and project `sprints` list (for the header sprint selector dropdown)
  - Resolved target `sprint` (or `null` with a clear status/reason when `--curr--` / `--next--` has no match)
  - `sprintBacklogItems` (ordered stories/issues in the sprint) with their `tasks`
  - `triageItems` (if applicable) and team member roster/assignees
- **Alternatives considered**:
  - Chaining multiple client-side REST calls (`project` -> `sprints` -> `sprint-backlog-items` -> `tasks` per item): Rejected because it causes waterfall latency and complicates SSR/initial load; BFF aggregation matches the codebase's established pattern and supports the <2s load goal (SC-001).

### 4. Sprint View UI & Standup Board Architecture

- **Decision**: Implement the Sprint View UI in `packages/shared/src/views/SprintView.tsx` (currently a stub with `TopMenuPanelContainer`) and `SprintViewContainer.ts`, composed from modular components in `packages/shared/src/components/`:
  - Sprint Header Bar: Sprint selector dropdown (`Sprint 192 v`), date range, timeline progress dots, team member avatar roster with standup focus indicator, and `END SCRUM` / `VIEW` controls.
  - Sprint Board: Optional left `TRIAGE` column + 7 task workflow status columns (`NOT STARTED`, `IN PROGRESS`, `CODE REVIEW`, `TESTING`, `ACCEPT`, `READY TO RELEASE`, `RELEASED`), with rows per planned `SprintBacklogItem` showing rank, friendly ID, title, story points, row elapsed total, and task cards positioned in their status column.
- **Rationale**: Follows the Atomic Design component hierarchy in `packages/shared/src/components/` (`atoms`, `molecules`, `organisms`) and matches the uploaded `views-sprint-standup-wide-screen` design mockup.
- **Alternatives considered**:
  - Embedding Sprint View directly inside `PlanView`: Rejected because `SprintView` is a distinct top-level tab (`activeTabId="sprint"`) with its own route and standup board layout.
