# Implementation Plan: Sprint Progress Indicator Styling & Windowing

**Branch**: `004-sprint-progress-indicator` | **Date**: 2026-12-11 | **Spec**: [spec.md](file:///Users/kevinberry/Source/Open/atoll-mono/specs/004-sprint-progress-indicator/spec.md)

**Input**: Feature specification from `/specs/004-sprint-progress-indicator/spec.md`

## Summary

Replace the static 5-dot placeholder timeline in `SprintViewHeader` with a dynamic, interactive, theme-aware sprint progress indicator. A pure windowing utility will slice the project's chronological sprint list to at most 10 items centered around the currently viewed sprint (4 before, current, 5 after when both sides have sufficient sprints, and keeping at least 3 before/3 after whenever available), with 3-square abbreviation dotted lines on the left and/or right when earlier or later sprints are omitted. Styling will use dedicated CSS custom properties in `packages/shared/src/themes/all.ts` for both light (`defaultTheme`) and dark (`darkTheme`) modes, matching the reference visual proportions and colors in light mode and supporting hover tooltips plus click-to-switch-sprint navigation.

## Technical Context

**Language/Version**: TypeScript (via `@atoll/shared` `tsconfig.json`), React 16.13.1  
**Primary Dependencies**: React, CSS Modules (`SprintViewHeader.module.css`), `@atoll/api-types` (`SprintResourceItem`, `SprintViewSummaryItem`)  
**Storage**: N/A (consumes `sprints` and `sprint` already passed to `SprintViewHeader` from `SprintView` / BFF)  
**Testing**: Jest (`--env=jsdom`) with `@testing-library/react`, plus `tsc --noEmit`  
**Target Platform**: Web browser (`@atoll/web-app`) and Electron desktop client (`@atoll/desktop-app`) consuming `@atoll/shared`  
**Project Type**: Monorepo shared UI library (`packages/shared`)  
**Performance Goals**: Pure O(n log n) / O(n) synchronous computation on typically tens of sprints (<1ms per render)  
**Constraints**: Must support both `theme-default` (light) and `theme-dark` (dark) via `ThemeHelper` CSS custom properties; max 10 visible sprint items; keyboard and screen-reader accessible dot buttons  
**Scale/Scope**: 1 shared component (`SprintViewHeader`), 1 theme definitions file (`themes/all.ts`), 1 new pure helper module (`utils/sprintProgressUtils.ts`), and unit/component tests

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

- `.specify/memory/constitution.md` currently contains the project constitution template without project-specific principles ratified yet.
- Standard codebase quality gates apply: TypeScript strict compilation (`test:tsc`), unit & component test coverage (`test:unit`), clean CSS Module + theme-token usage without breaking existing `SprintViewHeader` or `SprintView` tests.
- **Post-Design Check**: Passed. Pure helper + small component update + explicit theme tokens keep complexity minimal and fully testable.

## Project Structure

### Documentation (this feature)

```text
specs/004-sprint-progress-indicator/
├── plan.md                                 # This file
├── research.md                             # Phase 0 output
├── data-model.md                           # Phase 1 output
├── quickstart.md                           # Phase 1 output
├── contracts/
│   └── sprint-progress-indicator.md        # Phase 1 output
└── tasks.md                                # Phase 2 output (/speckit-tasks)
```

### Source Code (repository root)

```text
packages/shared/src/
├── themes/
│   ├── all.ts                                              # Add sprint-progress theme tokens to Theme, defaultTheme, darkTheme
│   └── __tests__/
│       └── all.test.ts                                     # Verify sprint-progress tokens exist in defaultTheme and darkTheme
├── utils/
│   ├── sprintProgressUtils.ts                              # New pure windowing helper (buildSprintProgressWindow)
│   └── __tests__/
│       └── sprintProgressUtils.test.ts                     # Unit tests for all windowing & boundary cases
└── components/
    └── molecules/
        ├── SprintViewHeader.tsx                            # Dynamic progress indicator with tooltips & click navigation
        ├── SprintViewHeader.module.css                     # Reference-matched styling & theme token usage
        └── __tests__/
            └── SprintViewHeader.test.tsx                   # Component tests for rendering, windowing, click & tooltips
```

**Structure Decision**: All changes live in `packages/shared/src` because `SprintViewHeader` and the theme engine (`Theme`, `ThemeHelper`) are shared across both the web app and desktop app.

## Complexity Tracking

No constitution violations or extra architectural layers required.
