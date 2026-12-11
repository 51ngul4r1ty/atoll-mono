# Quickstart Validation Guide: Sprint Progress Indicator

**Feature**: `004-sprint-progress-indicator`  
**Date**: 2026-12-11

## Prerequisites

- Node dependencies installed at repo root (`npm install`).
- Working directory: `/Users/kevinberry/Source/Open/atoll-mono`.

## Automated Validation

1. **Run TypeScript type-check and unit tests in `@atoll/shared`**:
   ```bash
   npm --workspace=@atoll/shared run test:tsc
   npm --workspace=@atoll/shared run test:unit
   ```
   - **Expected**: All TypeScript checks pass with 0 errors, and all Jest unit tests (including progress windowing tests and `SprintViewHeader` component tests) pass.

2. **Build `@atoll/shared` to verify CSS Modules & bundle compilation**:
   ```bash
   npm --workspace=@atoll/shared run build
   ```
   - **Expected**: Rollup build succeeds cleanly.

## Manual / Visual Validation (Light & Dark Themes)

1. Start the web app in development mode and open Sprint View (`/project/{project}/sprint/--curr--`).
2. **Verify <= 10 sprints**: Check that all sprints render as dots, past dots/lines are darker slate-gray, current sprint has the outer ring + gap + center dot, future dots/lines are lighter cool-gray, and no abbreviation dots appear.
3. **Verify final sprint**: Select the last sprint in the project and confirm zero dots or lines appear after the current sprint indicator.
4. **Verify > 10 sprints**: In a project with > 10 sprints, select a middle sprint and confirm 10 dots total (4 before, current, 5 after) with 3-square abbreviation lines on both left and right edges.
5. **Verify hover & click**: Hover over a dot to confirm the sprint name tooltip appears; click a non-current dot to confirm the view switches to that sprint.
6. **Verify Dark Theme**: Switch to dark theme (`theme-dark`) and confirm all past, current, future, and abbreviation elements remain clearly distinguishable with accessible contrast.
