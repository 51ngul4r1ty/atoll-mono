# Research: Sprint Progress Indicator Styling & Windowing

**Feature**: `004-sprint-progress-indicator`  
**Date**: 2026-12-11

## 1. Existing Sprint View Header & Theme Architecture

- **Decision**: Implement the progress indicator windowing logic as a pure helper function in `packages/shared/src/utils/` and update `SprintViewHeader` (`packages/shared/src/components/molecules/SprintViewHeader.tsx` and `SprintViewHeader.module.css`) alongside theme tokens in `packages/shared/src/themes/all.ts`.
- **Rationale**: `SprintViewHeader` already renders the static 5-dot placeholder (`styles.timeline`) and receives `sprint: SprintResourceItem`, `sprints: SprintViewSummaryItem[]`, and `onSelectSprint: (sprintSlug: string) => void`. Extracting the windowing calculation into a pure function makes all boundary cases (0, 1, <=10, >10, start/middle/end) trivially unit-testable without DOM overhead, while `SprintViewHeader` tests verify rendering, tooltips, click navigation, and accessibility.
- **Alternatives considered**:
  - Computing windowing in the BFF (`sprintViewBff.ts`): Rejected because windowing is a purely presentational concern and `SprintViewHeader` already receives the full `sprints` array for the `<select>` dropdown.

## 2. Theme Token Integration (Light & Dark Themes)

- **Decision**: Add dedicated sprint-progress CSS custom properties to the `Theme` interface in `packages/shared/src/themes/all.ts` for both `defaultTheme` (light) and `darkTheme` (dark), with CSS fallbacks in `SprintViewHeader.module.css` matching the light theme.
- **Rationale**: `ThemeHelper` (`packages/shared/src/utils/themeHelper.ts`) dynamically applies all keys of `Theme` onto `document.body.style` as CSS custom properties (`theme-default` / `theme-dark`). Existing tokens like `--normal-component-page-color` (`#ccc` light / `#333` dark) are too generic to capture the three-tier visual hierarchy (past slate-gray, current dark navy ring+dot, future light cool-gray). Adding explicit tokens guarantees exact light-mode colors matching the reference screenshot and proper high-contrast dark-mode colors.
- **Light Theme Reference Colors (from screenshot)**:
  - Past dots, past connecting lines, and abbreviation squares: `#8492a6` (medium slate-gray)
  - Current sprint outer ring & center dot: `#0f2942` (deep navy)
  - Current sprint inner ring gap: `#ffffff` (or `--normal-page-color`, matching the header surface)
  - Future dots and future connecting lines: `#dce2e8` (light cool-gray)
- **Dark Theme Counterparts**:
  - Past dots, past connecting lines, and abbreviation squares: `#7d8fa3` (visible medium-slate against dark `#000`/`#111` header)
  - Current sprint outer ring & center dot: `#e2ecf5` (crisp light-ice ring & center dot on dark header)
  - Current sprint inner ring gap: `#000000` (matching `--normal-page-color` in `darkTheme`)
  - Future dots and future connecting lines: `#36414d` (muted cool-slate, clearly distinct from both past and background)
- **Alternatives considered**:
  - Reusing existing generic `--normal-*` tokens only: Rejected because they lack distinct slate/cool-gray/navy tiers and would not match the reference screenshot's exact palette.

## 3. Windowing Algorithm (Max 10 Items, Min 3 Before & 3 After, Centered 4/1/5)

- **Decision**: Sort a copy of `sprints` chronologically by `startdate` ascending (preserving original order for ties), locate the index `currentIdx` of `sprint.id`, and compute a contiguous slice `[startIdx, endIdx]` of at most 10 items:
  - If `total <= 10`: `startIdx = 0`, `endIdx = total - 1` (`showLeftEllipsis = false`, `showRightEllipsis = false`).
  - If `total > 10`:
    - Target `beforeCount = 4` and `afterCount = 5` (total `4 + 1 + 5 = 10`).
    - If `currentIdx < 4` (fewer than 4 before): `startIdx = 0`, `endIdx = 9`.
    - Else if `total - 1 - currentIdx < 5` (fewer than 5 after): `endIdx = total - 1`, `startIdx = total - 10`.
    - Else (both sides have enough): `startIdx = currentIdx - 4`, `endIdx = currentIdx + 5`.
    - `showLeftEllipsis = startIdx > 0`
    - `showRightEllipsis = endIdx < total - 1`
- **Rationale**: This guarantees:
  1. Never more than 10 sprint items.
  2. At least 3 before and 3 after whenever at least 3 exist on that side (in fact, when both sides have >= 4 and >= 5 respectively, it gives 4 before + current + 5 after).
  3. If there are fewer than 4 before (e.g. 0, 1, 2, 3), all of them are shown and the remaining slots up to 10 go to after; symmetrically if fewer than 5 after (e.g. 0, 1, 2, 3, 4), all of them are shown and the remaining slots go to before.
  4. `showLeftEllipsis` is true iff earlier sprints are omitted; `showRightEllipsis` is true iff later sprints are omitted.
  5. When viewing the final sprint (`currentIdx === total - 1`), `endIdx === total - 1`, so zero dots/lines appear after the current sprint and `showRightEllipsis === false`.

## 4. Interactivity & Accessibility

- **Decision**: Render each visible sprint dot as a `<button type="button">` with `title={item.name}` (native hover tooltip), `aria-label={item.name}`, `aria-current={isCurrent ? "step" : undefined}`, and `onClick={() => !isCurrent && onSelectSprint(item.slug)}`.
- **Rationale**: Matches `FR-011` (hover tooltip with sprint name + click to switch sprints using the existing `onSelectSprint(slug)` callback) while remaining keyboard-focusable and screen-reader accessible. Connecting lines and 3-square abbreviation indicators are decorative (`aria-hidden="true"`).
