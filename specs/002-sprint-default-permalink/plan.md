# Implementation Plan: Default Sprint Route and Copy Permalink

**Branch**: `002-sprint-default-permalink` | **Date**: 2026-12-11 | **Spec**: [spec.md](file:///Users/kevinberry/Source/Open/atoll-mono/specs/002-sprint-default-permalink/spec.md)

**Input**: Feature specification from `/specs/002-sprint-default-permalink/spec.md`

## Summary

Enable `/sprint` (`http://localhost:8500/sprint`) to default to the user's currently selected project (via user preferences, matching `/plan`) and its current in-progress sprint without redirecting the browser URL, using the exact same current-sprint resolution logic as `/project/{project-name}/sprint/--curr--`. In addition, add a "Copy Permalink" button in the Sprint View header that opens a dialog displaying the canonical permanent URL (`{origin}/project/{project-slug}/sprint/{sprint-slug}`, e.g., `http://localhost:8500/project/halo/sprint/sprint-27`) with one-click clipboard copy and confirmation feedback.

## Technical Context

**Language/Version**: TypeScript (Node.js >= 16.14.0, React 16.13.1)

**Primary Dependencies**: Express 4.17, Sequelize 6.23, React Router 5.1.2, Redux 4.0.5 / React-Redux 7.2, Reselect 4.0

**Storage**: PostgreSQL (via existing Sequelize models; no schema changes required)

**Testing**: Jest 29 (`npm run test-pkg:shared`, `npm run test-pkg:web-app`)

**Target Platform**: Web application (SSR + client SPA on `http://localhost:8500`) and shared UI package

**Project Type**: Monorepo web application (`packages/api-types`, `packages/shared`, `packages/web-app`)

**Performance Goals**: Single-round-trip BFF aggregation for `/sprint`, matching `/plan` and `/project/:project/sprint/:sprint`

**Constraints**: No HTTP or client-side URL redirects on `/sprint`; `/sprint` and `--curr--` must share identical current-sprint resolution logic

**Scale/Scope**: Affects 1 BFF handler module, 1 API route registration, shared view/header/dialog components, and route initializer

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

- `.specify/memory/constitution.md` contains unconfigured template placeholders; no project-specific constitution gates restrict this design.
- **Post-Design Re-Check**: Design reuses existing monorepo packages (`@atoll/api-types`, `@atoll/shared`, `@atoll/web-app`), existing BFF conventions (`planViewBff.ts` user preference lookup + `sprintViewBff.ts` sprint resolution), and existing Jest unit test patterns. No unjustified complexity introduced.

## Project Structure

### Documentation (this feature)

```text
specs/002-sprint-default-permalink/
├── plan.md              # This file (/speckit-plan command output)
├── research.md          # Phase 0 output (/speckit-plan command)
├── data-model.md        # Phase 1 output (/speckit-plan command)
├── quickstart.md        # Phase 1 output (/speckit-plan command)
├── contracts/           # Phase 1 output (/speckit-plan command)
│   └── sprint-view-bff.md
└── tasks.md             # Phase 2 output (/speckit-tasks command - NOT created by /speckit-plan)
```

### Source Code (repository root)

```text
packages/api-types/
└── src/types/
    └── sprints.ts                                      # Add "NO_SELECTED_PROJECT" to SprintViewEmptyReason

packages/web-app/
└── src/server/api/
    ├── routes.ts                                       # Register GET /bff/views/sprint
    └── handlers/views/
        ├── sprintViewBff.ts                            # Extract shared helper + add defaultSprintViewBffGetHandler
        └── __tests__/
            └── sprintViewBff.test.ts                   # Unit tests for defaultSprintViewBffGetHandler & --curr-- parity

packages/shared/
└── src/
    ├── actions/
    │   └── apiBffViewsSprint.ts                        # Add apiBffViewsDefaultSprint() action creator
    ├── utils/
    │   └── initializer.ts                              # Return apiBffViewsDefaultSprint() for SPRINT_VIEW_ROUTE
    ├── components/molecules/
    │   ├── SprintViewHeader.tsx                        # Add "Copy Permalink" button in header bar
    │   ├── SprintViewHeader.module.css                 # Header button styling
    │   ├── SprintPermalinkDialog.tsx                   # Dialog displaying canonical URL with Copy & Close
    │   └── SprintPermalinkDialog.module.css            # Dialog styling
    └── views/
        ├── SprintView.tsx                              # Support default /sprint loading, NO_SELECTED_PROJECT, permalink dialog state
        └── SprintViewContainer.ts                      # Connect default /sprint loading & project-slug fallback for sprint switching
```

**Structure Decision**: Existing monorepo structure (`@atoll/api-types`, `@atoll/shared`, `@atoll/web-app`) is preserved with minimal, focused additions to the Sprint View BFF and shared UI components.

## Complexity Tracking

No constitution violations or extra structural complexity introduced.
