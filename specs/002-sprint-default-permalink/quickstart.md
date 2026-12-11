# Quickstart Validation: Default Sprint Route and Copy Permalink

**Feature**: `002-sprint-default-permalink` | **Date**: 2026-12-11

## Prerequisites

- Monorepo dependencies installed (`npm install`)
- Database running with at least one project (e.g., `Halo`) having an active in-progress sprint (e.g., `Sprint 27`) and user preferences configured with `selectedProject` set to that project.

## Automated Verification

Run TypeScript type-checking and Jest unit tests for the affected packages:

```bash
npm run test-pkg:shared
npm run test-pkg:web-app
```

Expected: All unit tests in `packages/shared` (including `initializer`, `SprintView`, `SprintViewHeader`, and permalink dialog tests) and `packages/web-app` (including `sprintViewBff` tests for `defaultSprintViewBffGetHandler` and `--curr--` parity) pass.

## End-to-End Manual Validation

1. **Default `/sprint` route**:
   - Start the web app (`http://localhost:8500`).
   - Ensure your selected project in `/plan` is `Halo` and `Sprint 27` is currently in progress.
   - Navigate to `http://localhost:8500/sprint`.
   - **Verify**: The Sprint View loads `Halo` / `Sprint 27` and the browser address bar remains `http://localhost:8500/sprint` (no redirect).

2. **Parity with `--curr--`**:
   - Navigate to `http://localhost:8500/project/halo/sprint/--curr--`.
   - **Verify**: The exact same sprint (`Sprint 27`) and board contents are displayed as on `/sprint`.

3. **Copy Permalink dialog**:
   - On `/sprint` (or `/project/halo/sprint/--curr--`), click **Copy Permalink** in the Sprint View header.
   - **Verify**: A dialog opens displaying `http://localhost:8500/project/halo/sprint/sprint-27`.
   - Click **Copy** in the dialog.
   - **Verify**: The dialog shows a copied confirmation, and pasting into a new browser tab navigates directly to `http://localhost:8500/project/halo/sprint/sprint-27`.
   - Close the dialog and verify you remain on the Sprint View.

4. **Empty state & disabled permalink**:
   - Switch to a project with no active in-progress sprint and visit `http://localhost:8500/sprint`.
   - **Verify**: The "No sprint is currently in progress for this project." empty state is shown and no "Copy Permalink" button is available.
