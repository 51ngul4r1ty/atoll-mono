# Implementation Plan: Sprint Story Status Display

**Branch**: `003-sprint-story-status` | **Date**: 2026-12-11 | **Spec**: [spec.md](file:///Users/kevinberry/Source/Open/atoll-mono/specs/003-sprint-story-status/spec.md)

**Input**: Feature specification from `/specs/003-sprint-story-status/spec.md`

## Summary

Display a read-only blank status block in the Sprint View board for any planned backlog item (story or issue) that has zero tasks, placed in the workflow status column matching the item's own `status`. Because the Sprint View BFF (`sprintViewBff.ts`) and `@atoll/api-types` (`SprintViewBacklogItem`) already supply `status` and `tasks` for every backlog item, this feature is a focused UI and test update in `packages/shared` (`SprintBoard.tsx`, `SprintBoard.module.css`, and a new `SprintBoard.test.tsx`).

## Technical Context

**Language/Version**: TypeScript (Node.js >= 16.14.0, React)  
**Primary Dependencies**: React, CSS Modules, `@atoll/api-types`, `@atoll/shared`  
**Storage**: N/A (data already fetched by existing Sprint View BFF endpoint)  
**Testing**: Jest + `@testing-library/react` (`npm run test-pkg:shared`)  
**Target Platform**: Web browser (and Electron client sharing `packages/shared`)  
**Project Type**: Monorepo (`packages/shared`, `packages/web-app`, `packages/api-types`)  
**Performance Goals**: Instant client-side render with zero additional network requests  
**Constraints**: Read-only visual indicator; missing/unmapped story statuses must leave all 7 columns empty  
**Scale/Scope**: Single organism component (`SprintBoard`) + CSS module + unit tests  

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

- `.specify/memory/constitution.md` is currently an unratified template (`[PROJECT_NAME] Constitution`).
- **Pre-Phase 0 & Post-Phase 1 Check**: No constitution violations. The design reuses existing `@atoll/api-types` and BFF contracts, introduces no new packages or dependencies, and includes Jest + React Testing Library unit test coverage.

## Project Structure

### Documentation (this feature)

```text
specs/003-sprint-story-status/
├── plan.md              # This file (/speckit-plan command output)
├── research.md          # Phase 0 output (/speckit-plan command)
├── data-model.md        # Phase 1 output (/speckit-plan command)
├── quickstart.md        # Phase 1 output (/speckit-plan command)
├── contracts/
│   └── sprint-board-ui-contract.md
└── tasks.md             # Phase 2 output (/speckit-tasks command - NOT created by /speckit-plan)
```

### Source Code (repository root)

```text
packages/shared/src/
└── components/
    └── organisms/
        ├── SprintBoard.tsx                # Add story-level status block rendering for taskless items
        ├── SprintBoard.module.css         # Add .storyStatusBlock styling (blank white card)
        └── __tests__/
            └── SprintBoard.test.tsx       # Unit tests for taskless stories/issues, unmapped status, and task rows
```

**Structure Decision**: All changes are localized to `packages/shared/src/components/organisms/` because `SprintViewBacklogItem.status` is already populated by `packages/web-app/src/server/api/handlers/views/sprintViewBff.ts` and typed in `packages/api-types/src/types/sprints.ts`.
