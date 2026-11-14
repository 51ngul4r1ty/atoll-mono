# Quickstart Validation Guide: Sprint View

**Feature**: `001-sprint-view` | **Date**: 2026-11-14

## Prerequisites

- Node.js >= 16.14.0 and npm >= 8.3.1
- PostgreSQL database configured and seeded with a project (e.g., `halo`) containing:
  - At least one past/completed sprint
  - One current in-progress sprint (`startdate <= today <= finishdate`)
  - One upcoming sprint (`startdate > today`)
  - Backlog items and tasks across multiple workflow statuses
- Dependencies installed (`npm install` at repo root)

## Build & Test Commands

```bash
# Type-check and run unit tests for shared package
npm run test-pkg:shared

# Type-check and run unit tests for web-app package
npm run test-pkg:web-app

# Build and start the web app locally (serves on http://localhost:8500)
npm run dev
```

## End-to-End Validation Scenarios

1. **Specific Sprint URL (US1)**:
   - Open `http://localhost:8500/project/halo/sprint/sprint-26` (using an existing sprint's slug).
   - Verify the Sprint View displays that sprint's header, date range, timeline, backlog items, and tasks across status columns.
   - Verify the browser address bar remains `http://localhost:8500/project/halo/sprint/sprint-26` (no redirect).

2. **Bookmarkable Current Sprint `--curr--` (US2)**:
   - Open `http://localhost:8500/project/halo/sprint/--curr--`.
   - Verify the currently active in-progress sprint is displayed.
   - Verify the browser address bar remains `http://localhost:8500/project/halo/sprint/--curr--` (no redirect).
   - Refresh the page and verify the same active sprint loads with the URL unchanged.

3. **Bookmarkable Next Sprint `--next--` (US3)**:
   - Open `http://localhost:8500/project/halo/sprint/--next--`.
   - Verify the soonest upcoming sprint (`NotStarted`) is displayed.
   - Verify the browser address bar remains `http://localhost:8500/project/halo/sprint/--next--` (no redirect).

4. **Empty / Not-Found States**:
   - Visit `http://localhost:8500/project/halo/sprint/non-existent-sprint` and verify a non-redirecting not-found state is shown with the URL intact.
   - When no sprint is in progress or scheduled next, verify `--curr--` / `--next--` displays an informative empty state with the URL intact.

5. **Sprint Board & Standup Visibility (US4)**:
   - Verify task cards appear in their corresponding columns (`Not Started` through `Released`), triage items appear in `Triage` when present, and clicking a team member avatar in the header toggles the standup focus indicator.
