# Feature Specification: Sprint Story Status Display

**Feature Branch**: `003-sprint-story-status`

**Created**: 2026-12-11

**Status**: Draft

**Input**: User description: "the current view only shows tasks in the various columns indicating status, but a story itself without tasks also has a status. To solve this, this view should just show the story in the same way it shows the task today. It should differentiate stories from tasks by leaving the block blank (see mockup screenshot- second one provided here). I've pointed to the two types of backlog item representations in the screenshot with light blue arrows."

## Clarifications

### Session 2026-12-11

- Q: How should the Sprint View handle a taskless story or issue whose status is missing or does not match any of the seven board columns? → A: Show no blank block (leave all seven columns empty for that row).
- Q: What should happen when a user clicks on a blank story-level status block in the Sprint View? → A: Read-only visual status indicator (no click action).

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Display Story Status on Sprint Board When Story Has No Tasks (Priority: P1)

A team member opens the Sprint View to check sprint progress during daily standup or sprint tracking. When a planned story or issue in the sprint has no tasks broken out under it, the team member still sees where that story stands in the workflow because a block appears in the status column matching the story's own current status (for example, `Not Started`, `In Progress`, `Code Review`, `Testing`, `Accept`, `Ready to Release`, or `Released`).

**Why this priority**: Without this capability, any story or issue that is worked directly without subtasks appears completely empty across all workflow columns, making it impossible to see its progress on the Sprint View board.

**Independent Test**: Can be fully tested by viewing a sprint that contains a story (or issue) with zero tasks and a known workflow status (such as `In Progress` or `Accept`), and verifying that a block appears in the column corresponding to that story's status.

**Acceptance Scenarios**:

1. **Given** a sprint contains a story (or issue) with no tasks and its status is `Accept`, **When** a user views the Sprint View board, **Then** a block representing that story appears in the `Accept` column of that story's row, while the other status columns in that row remain empty.
2. **Given** a sprint contains multiple taskless stories in different workflow statuses (such as `Not Started`, `Testing`, and `Released`), **When** a user views the Sprint View board, **Then** each story's block appears in the column matching its respective status.

---

### User Story 2 - Visually Differentiate Story Blocks from Task Cards (Priority: P1)

A team member scanning the Sprint View board needs to tell at a glance whether a card in a status column represents a task or a taskless story's own status. Task cards continue to display their task header (identifier and estimate), task title, and footer details, whereas a story-level status block is rendered as a blank block without a task header or title text.

**Why this priority**: Visual differentiation prevents confusion between granular task work and whole-story tracking, ensuring the board communicates both levels of work clearly at a glance.

**Independent Test**: Can be fully tested by viewing a sprint that contains both a story without tasks and a story with at least one task, and verifying that the taskless story renders a blank block in its status column while the task renders a populated card with its identifier and title.

**Acceptance Scenarios**:

1. **Given** a sprint has a story without tasks in status `Testing` and another story with a task in status `In Progress`, **When** a user views the Sprint View board, **Then** the taskless story's block in `Testing` is blank (no dark header bar, identifier, or title text), while the task card in `In Progress` displays its identifier, title, and task details.
2. **Given** a taskless story block is displayed in a status column, **When** a user inspects the row, **Then** the story's identifier, title, and story points remain visible in the row header as before, and the blank block clearly occupies the story's current status column.

---

### User Story 3 - Automatic Switch Between Story Block and Task Cards (Priority: P2)

During a sprint, a team may start tracking a story directly and later break it into tasks (or remove tasks from a story). The Sprint View automatically displays the blank story-level block when the story has zero tasks, and displays only the task cards (without a blank story block) whenever one or more tasks exist for that story.

**Why this priority**: Keeps the board accurate throughout the sprint lifecycle without requiring manual display toggles or causing duplicate representations of the same story's work.

**Independent Test**: Can be fully tested by viewing a taskless story (observing the blank block), adding a task to that story and refreshing/viewing the board (observing only the task card), and then removing all tasks from that story (observing the blank block return).

**Acceptance Scenarios**:

1. **Given** a story has one or more tasks, **When** a user views the Sprint View board, **Then** only the task cards are shown in their respective status columns and no blank story block is rendered for that story.
2. **Given** a story previously had no tasks (showing a blank block) and now has a task added, **When** a user views the Sprint View board, **Then** the blank story block is no longer shown and the new task card appears in its status column.

---

### Edge Cases

- **Issues and other backlog item types without tasks**: Backlog items other than stories (such as issues, e.g., `I-108`) that do not have tasks also have a status and follow the exact same rule—displaying a blank block in their current status column.
- **Story with a status not matching any displayed column**: If a taskless story has a missing status or a status that does not match one of the 7 Sprint View workflow columns (`Not Started`, `In Progress`, `Code Review`, `Testing`, `Accept`, `Ready to Release`, `Released`), no blank block is displayed (all 7 columns remain empty for that row) and no invalid column is created.
- **Newly created or unstarted story without tasks**: A newly added story without tasks whose status is `Not Started` displays a blank block in the `Not Started` column rather than leaving the entire row empty.
- **Story with multiple tasks across different columns**: The presence of tasks in any status suppresses the blank story block; only task cards are displayed.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: System MUST display a status block in the Sprint View board for any planned sprint backlog item (story or issue) that has zero tasks, placed in the workflow column corresponding to that backlog item's current status.
- **FR-002**: System MUST support placing a taskless backlog item's status block in any of the Sprint View workflow status columns (`Not Started`, `In Progress`, `Code Review`, `Testing`, `Accept`, `Ready to Release`, `Released`) that matches the item's status, and MUST leave all seven columns empty if the item's status is missing or does not match any of those columns.
- **FR-003**: System MUST visually differentiate a taskless backlog item's status block from a task card by rendering the story/backlog item block as blank (omitting the task header bar, task identifier, and task title text).
- **FR-004**: System MUST continue to display task cards with their existing task details (identifier, title, and task metadata) for backlog items that have one or more tasks.
- **FR-005**: System MUST NOT display a blank story-level status block when a backlog item has one or more tasks; only its task cards MUST be shown.
- **FR-006**: System MUST preserve the existing backlog item row header (rank/order, friendly identifier, title, and story points) regardless of whether the row displays a blank story block or task cards.
- **FR-007**: The blank story-level status block MUST be a read-only visual status indicator with no click action.

### Key Entities *(include if feature involves data)*

- **Sprint Backlog Item**: A story or issue planned into a sprint, having a friendly identifier (e.g., `S-531`, `I-108`), title, story points, and its own workflow status.
- **Task**: A unit of work belonging to a sprint backlog item, having its own friendly identifier (e.g., `T-529.02`), title, and workflow status.
- **Workflow Status Column**: One of the ordered columns on the Sprint View board (`Not Started`, `In Progress`, `Code Review`, `Testing`, `Accept`, `Ready to Release`, `Released`) representing the stage of work.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: 100% of planned backlog items without tasks whose status maps to a Sprint View column display a blank status block in the matching column, eliminating completely empty rows for active taskless items.
- **SC-002**: Users can visually distinguish between a story-level status block and a task card within 2 seconds of viewing the Sprint View board, without needing tooltips or secondary views.
- **SC-003**: Backlog items with one or more tasks continue to display 100% of their task cards in the correct status columns with zero duplicate story-level blocks.

## Assumptions

- Both stories (`S-...`) and issues (`I-...`) that appear as rows in the Sprint View are treated uniformly as sprint backlog items when they have no tasks.
- The blank story block uses the same card footprint/positioning within the status column cell as a task card, differing by leaving the card content blank (no dark header bar or task text).
- The blank story block is a read-only visual indicator; interactive behaviors (such as click navigation, drag-and-drop status changes, or historical dimmed status blocks from earlier mockup iterations) are out of scope for this specification.
