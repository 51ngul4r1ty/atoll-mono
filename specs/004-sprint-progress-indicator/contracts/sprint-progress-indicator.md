# UI & Helper Contract: Sprint Progress Indicator

**Feature**: `004-sprint-progress-indicator`  
**Date**: 2026-12-11

## 1. Windowing Helper Contract

**Function**: `buildSprintProgressWindow(sprints: SprintViewSummaryItem[], currentSprintId: string, maxItems?: number): SprintProgressWindow`

- **Inputs**:
  - `sprints`: Array of `SprintViewSummaryItem` for the project.
  - `currentSprintId`: The `id` of the currently viewed `SprintResourceItem`.
  - `maxItems`: Optional cap (defaults to `10`).
- **Behavior**:
  - Returns `{ items: [], showLeftEllipsis: false, showRightEllipsis: false }` if `sprints` is empty or `currentSprintId` is not present.
  - Sorts a shallow copy of `sprints` by `startdate` ascending (preserving relative order on equal/missing dates).
  - Computes the contiguous window of up to `maxItems` items centered around `currentSprintId` (`4` before, `1` current, `5` after when both sides have enough items), shifting the window to use full `maxItems` capacity when near the start or end.
  - Marks each item's `positionState` as `"past"`, `"current"`, or `"future"`.

## 2. `SprintViewHeader` Progress Indicator Contract

**Component**: `SprintViewHeader` (`packages/shared/src/components/molecules/SprintViewHeader.tsx`)

- **Container**: `<div className={styles.timeline} aria-label="Sprint timeline">` (omit or render empty if `items.length === 0`).
- **Left Abbreviation**: Rendered when `showLeftEllipsis` is `true` — 3 small square dots (`aria-hidden="true"`, `data-testid="sprint-timeline-left-ellipsis"`).
- **Sprint Items & Connectors**:
  - Each `SprintProgressItem` renders as a `<button type="button">` with:
    - `title={item.sprint.name}` (hover tooltip)
    - `aria-label={item.sprint.name}`
    - `aria-current={item.positionState === "current" ? "step" : undefined}`
    - `data-testid={`sprint-timeline-dot-${item.sprint.id}`}`
    - `data-state={item.positionState}`
    - `onClick={() => item.positionState !== "current" && onSelectSprint(item.sprint.slug)}`
  - Between consecutive items `i` and `i + 1`, a connecting horizontal bar (`aria-hidden="true"`) is rendered:
    - Uses past color if `items[i + 1].positionState !== "future"` (i.e., connecting past→past or past→current).
    - Uses future color if `items[i + 1].positionState === "future"` (i.e., connecting current→future or future→future).
- **Right Abbreviation**: Rendered when `showRightEllipsis` is `true` — 3 small square dots (`aria-hidden="true"`, `data-testid="sprint-timeline-right-ellipsis"`).

## 3. Theme Tokens Contract (`packages/shared/src/themes/all.ts`)

| Token | Light (`defaultTheme`) | Dark (`darkTheme`) | Purpose |
|---|---|---|---|
| `--sprint-progress-past-color` | `#8492a6` | `#7d8fa3` | Past dots, past lines, left/right abbreviation squares |
| `--sprint-progress-current-color` | `#0f2942` | `#e2ecf5` | Current sprint outer ring & solid center dot |
| `--sprint-progress-current-gap-color` | `#ffffff` | `#000000` | Contrasting ring gap between outer ring and center dot |
| `--sprint-progress-future-color` | `#dce2e8` | `#36414d` | Future dots and future connecting lines |
