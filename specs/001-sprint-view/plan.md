# Implementation Plan: Sprint View

**Branch**: `001-sprint-view` | **Date**: 2026-11-14 | **Spec**: [spec.md](file:///Users/kevinberry/Source/Open/atoll-mono/specs/001-sprint-view/spec.md)

**Input**: Feature specification from `/specs/001-sprint-view/spec.md`

## Summary

Implement the Sprint View so users can open `/project/{projectDisplayId}/sprint/{sprintDisplayId}` (including `/project/halo/sprint/sprint-26`, `/project/halo/sprint/--curr--`, and `/project/halo/sprint/--next--`) without any HTTP or client-side URL redirects, preserving bookmarkability. On the server, add a BFF view endpoint (`/bff/views/project/:projectDisplayId/sprint/:sprintDisplayId`) that resolves the project and target sprint (`--curr--`, `--next--`, or slugified sprint name/ID) and aggregates sprint backlog items, tasks, triage items, and team members. On the client, wire the new route in `@atoll/shared` and `@atoll/web-app` and build out `SprintView` / `SprintViewContainer` with the sprint header (selector, date range, timeline, team standup roster) and workflow status board.

## Technical Context

**Language/Version**: TypeScript (Node.js >= 16.14.0, React 16.13.1)

**Primary Dependencies**: Express 4.17, Sequelize 6.23, React Router 5.1.2, Redux 4.0.5 / React-Redux 7.2, Reselect 4.0

**Storage**: PostgreSQL (via Sequelize models in `packages/web-app/src/server/dataaccess/models/`)

**Testing**: Jest 29 (`npm run test-pkg:shared`, `npm run test-pkg:web-app`, `tsc --noEmit`)

**Target Platform**: Web application (SSR + client SPA on `http://localhost:8500`) and shared UI package

**Project Type**: Monorepo web application (`packages/web-app`, `packages/shared`, `packages/api-types`)

**Performance Goals**: Sprint View loads and renders within 2 seconds under normal network conditions via single-round-trip BFF aggregation

**Constraints**: Zero HTTP redirects and zero client-side URL rewrites for `--curr--`, `--next--`, and specific sprint URLs

**Scale/Scope**: Single-project sprint board view supporting ~10-50 backlog items and ~100 tasks per sprint

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

- `.specify/memory/constitution.md` contains the unconfigured template placeholders; no project-specific constitution gates restrict this design.
- **Post-Design Re-Check**: Design reuses existing monorepo packages (`@atoll/api-types`, `@atoll/shared`, `@atoll/web-app`), existing BFF view handler conventions (`planViewBff.ts`, `backlogItemViewBff.ts`), and existing Jest unit test patterns. No unjustified complexity introduced.

## Project Structure

### Documentation (this feature)

```text
specs/001-sprint-view/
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
    └── sprints.ts                          # Sprint BFF / resource types

packages/shared/
└── src/
    ├── constants/
    │   └── routes.ts                       # Add PROJECT_SPRINT_VIEW_ROUTE
    ├── utils/
    │   ├── initializer.ts                  # Dispatch sprint view BFF load on route init
    │   └── routeUtils.ts                   # Route template matching & param extraction
    ├── actions/
    │   └── apiBffViewsSprint.ts            # BFF fetch action for sprint view
    ├── reducers/
    │   └── sprints/                        # Store resolved sprint view state & standup focus
    ├── selectors/
    │   └── sprintSelectors.ts              # Selectors for sprint view data
    ├── components/
    │   ├── molecules/                      # Sprint header, task cards, triage cards
    │   └── organisms/                      # Sprint board columns & backlog item rows
    └── views/
        ├── SprintView.tsx                  # Full Sprint View UI
        └── SprintViewContainer.ts          # Redux container connected to route params

packages/web-app/
└── src/
    ├── common/
    │   └── routeBuilder.tsx                # Register PROJECT_SPRINT_VIEW_ROUTE
    └── server/api/
        ├── routes.ts                       # Register /bff/views/project/:projectDisplayId/sprint/:sprintDisplayId
        └── handlers/
            ├── fetchers/
            │   └── sprintFetcher.ts        # Add sprintByDisplayIdFetcher (--curr--, --next--, slug/ID)
            └── views/
                ├── sprintViewBff.ts        # BFF handler aggregating sprint view payload
                └── __tests__/
                    └── sprintViewBff.test.ts
```

**Structure Decision**: Follows the existing `atoll-mono` monorepo split: shared routing, Redux state, and React UI live in `packages/shared`; Express BFF endpoints, Sequelize fetchers, and SSR/client route wiring live in `packages/web-app`; shared API payload contracts live in `packages/api-types`.

## Complexity Tracking

No constitution violations; no extra complexity tracking entries required.
