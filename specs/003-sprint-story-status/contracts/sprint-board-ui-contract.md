# UI Component Contract: SprintBoard Story Status Block

**Feature**: `003-sprint-story-status`  
**Component**: `packages/shared/src/components/organisms/SprintBoard.tsx`

## Props Contract
`SprintBoardProps` remains unchanged:
- `backlogItems: SprintViewBacklogItem[]`
- `triageItems?: SprintViewTriageItem[]`
- `teamMembers?: SprintViewTeamMember[]`

## Rendering Contract

1. **Row Header**: Always renders rank badge, `friendlyId`, formatted title, and `estimate` points badge regardless of task count.
2. **Taskless Backlog Item (`(item.tasks || []).length === 0`)**:
   - Evaluates `storyColumnKey = resolveStoryColumnKey(item.status)`.
   - If `storyColumnKey !== null`, renders one blank story status block (`<div className={styles.storyStatusBlock} data-testid={`sprint-story-status-${item.friendlyId || item.id}`} />`) inside the `.statusCell` whose `col.key === storyColumnKey`.
   - The blank story status block MUST NOT contain a header bar, identifier text, title text, or click/interactive handlers.
   - If `storyColumnKey === null`, all 7 `.statusCell` containers in that row render empty.
3. **Backlog Item With Tasks (`(item.tasks || []).length > 0`)**:
   - Renders `SprintTaskCard` for each task in the column matching `resolveColumnKey(task.status)`.
   - MUST NOT render a blank story status block in any column.
