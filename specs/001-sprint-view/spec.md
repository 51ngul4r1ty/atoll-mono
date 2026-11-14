# Feature Specification: Sprint View

**Feature Branch**: `001-sprint-view`

**Created**: 2026-11-14

**Status**: Draft

**Input**: User description: "Sprint View: view details for a specific sprint (`/project/{project}/sprint/{sprint-id}`), current in-progress sprint (`/project/{project}/sprint/--curr--`), and coming sprint for planning (`/project/{project}/sprint/--next--`) without redirecting so users can bookmark these URLs. Accompanied by the Sprint View standup board design."

## User Scenarios & Testing *(mandatory)*

### User Story 1 - View a Specific Sprint by Identifier (Priority: P1)

A team member navigates directly to a sprint's dedicated URL (for example, `/project/halo/sprint/sprint-26`) to inspect that sprint's details, schedule, planned backlog items, and task progress.

**Why this priority**: Viewing a specific sprint by its identifier is the core capability of Sprint View and provides the foundation for inspecting sprint scope, status, and daily work.

**Independent Test**: Can be fully tested by opening a specific sprint URL for an existing project and sprint, verifying that the browser address remains on that exact URL and displays the sprint's header, date range, planned backlog items, and associated tasks.

**Acceptance Scenarios**:

1. **Given** a project `halo` with an existing sprint `sprint-26`, **When** a user opens `/project/halo/sprint/sprint-26`, **Then** the Sprint View displays the details for `sprint-26` (sprint name, date range, timeline progress, planned backlog items, and tasks) and the URL remains `/project/halo/sprint/sprint-26` without redirecting.
2. **Given** a sprint with planned stories and tasks in various workflow stages, **When** the user views the Sprint View, **Then** each planned backlog item is shown with its identifier, title, story points, and its tasks organized under their corresponding workflow status columns (`Not Started`, `In Progress`, `Code Review`, `Testing`, `Accept`, `Ready to Release`, `Released`).
3. **Given** a user is viewing a specific sprint, **When** the user selects another sprint from the sprint selector in the Sprint View header, **Then** the view updates to display the selected sprint's details.

---

### User Story 2 - Bookmarkable Current In-Progress Sprint (`--curr--`) (Priority: P1)

A team member navigates to or bookmarks `/project/{project}/sprint/--curr--` (for example, `/project/halo/sprint/--curr--`) so that opening the bookmark always displays whichever sprint is currently in progress for that project without needing to update the bookmark each sprint.

**Why this priority**: Teams check the active sprint daily (including during standup). A stable, non-redirecting URL for the current sprint ensures bookmarks and shared team links always open the active sprint.

**Independent Test**: Can be fully tested by opening `/project/{project}/sprint/--curr--` when a sprint is currently in progress, verifying that the active sprint's details are shown and the browser URL remains `/project/{project}/sprint/--curr--` (no redirect).

**Acceptance Scenarios**:

1. **Given** a project `halo` has a sprint whose start and finish dates encompass the current date (in-progress), **When** a user visits `/project/halo/sprint/--curr--`, **Then** the Sprint View displays the details for that current in-progress sprint.
2. **Given** a user visits `/project/halo/sprint/--curr--`, **When** the page finishes loading, **Then** the browser URL remains `/project/halo/sprint/--curr--` and does not redirect to a specific sprint's URL (such as `/project/halo/sprint/sprint-26`), preserving bookmarkability.
3. **Given** a user bookmarked `/project/halo/sprint/--curr--` during Sprint 26 and later opens that bookmark after Sprint 27 has started, **When** the page loads, **Then** the Sprint View displays Sprint 27's details while keeping the URL at `/project/halo/sprint/--curr--`.

---

### User Story 3 - Bookmarkable Coming Sprint for Planning (`--next--`) (Priority: P2)

A product owner or team member navigates to or bookmarks `/project/{project}/sprint/--next--` (for example, `/project/halo/sprint/--next--`) to view and plan the upcoming sprint without updating the link every sprint cycle.

**Why this priority**: Sprint planning relies on inspecting the next upcoming sprint's planned scope before it starts; a stable, non-redirecting URL makes planning links and bookmarks evergreen.

**Independent Test**: Can be fully tested by opening `/project/{project}/sprint/--next--` when an upcoming sprint exists, verifying that the next chronological not-started sprint is displayed and the URL remains `/project/{project}/sprint/--next--`.

**Acceptance Scenarios**:

1. **Given** a project `halo` has one or more upcoming sprints that have not yet started, **When** a user visits `/project/halo/sprint/--next--`, **Then** the Sprint View displays the details for the soonest upcoming sprint.
2. **Given** a user visits `/project/halo/sprint/--next--`, **When** the page finishes loading, **Then** the browser URL remains `/project/halo/sprint/--next--` and does not redirect to a specific sprint's URL, preserving bookmarkability.
3. **Given** a user bookmarked `/project/halo/sprint/--next--` while Sprint 26 was active (when Sprint 27 was next) and opens the bookmark after Sprint 27 becomes active (when Sprint 28 is next), **When** the page loads, **Then** the Sprint View displays Sprint 28's details while keeping the URL at `/project/halo/sprint/--next--`.

---

### User Story 4 - Sprint Board & Standup Visibility (Priority: P3)

During daily standup or sprint tracking, a team member views the Sprint View board to see team member assignments, task estimates and elapsed time, triage items, and person-focused standup status across the sprint.

**Why this priority**: Enhances daily team coordination on top of the core sprint routing and display, matching the Sprint View board layout.

**Independent Test**: Can be fully tested by viewing a populated sprint and verifying that team avatars, triage items, task cards (with identifier, estimate, title, elapsed time, and assignee), and row/column summaries render clearly.

**Acceptance Scenarios**:

1. **Given** a sprint has tasks with estimates, elapsed time, and assignees, **When** a user views the Sprint View board, **Then** task cards display their friendly identifier, estimate, title, elapsed time, and assignee avatar in the appropriate workflow column, alongside row-level elapsed totals.
2. **Given** a project has triage items relevant to the sprint view, **When** a user views the Sprint View, **Then** triage items are visible in the `Triage` column with their identifier, points, category, title, and age.
3. **Given** a team is conducting standup in the Sprint View, **When** a team member is focused from the team roster in the header, **Then** that team member's focus indicator is highlighted so the team can review their active items.

---

### Edge Cases

- **No current in-progress sprint for `--curr--`**: When a user visits `/project/{project}/sprint/--curr--` and no sprint is currently in progress (e.g., between sprints or before the first sprint starts), the view keeps the `--curr--` URL without redirecting and displays a clear empty state explaining that no sprint is currently in progress (and offers navigation to available sprints or planning).
- **No upcoming sprint for `--next--`**: When a user visits `/project/{project}/sprint/--next--` and no future sprint has been created yet, the view keeps the `--next--` URL without redirecting and displays a clear empty state explaining that no upcoming sprint is scheduled.
- **Multiple overlapping in-progress sprints**: If sprint date ranges overlap so more than one sprint is in progress, `--curr--` consistently resolves to a single deterministic sprint (such as the one with the earliest start date, or most recently started).
- **Unknown sprint identifier or project slug**: When a user visits `/project/{project}/sprint/{unknown-id}` or an unrecognized project slug, the view keeps the requested URL without redirecting and displays a clear not-found message.
- **Empty sprint (no backlog items or tasks)**: When the resolved sprint has no planned backlog items yet, the Sprint View displays the sprint header (name, date range, timeline) and an empty board state rather than failing.
- **Refreshing or sharing a bookmarked URL**: Reloading the browser on `--curr--`, `--next--`, or a specific sprint URL resolves the appropriate sprint fresh without changing the URL.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: System MUST support viewing a specific sprint at `/project/{projectSlug}/sprint/{sprintFriendlyId}` (for example, `/project/halo/sprint/sprint-26`).
- **FR-002**: System MUST support viewing the current in-progress sprint at `/project/{projectSlug}/sprint/--curr--` (for example, `/project/halo/sprint/--curr--`).
- **FR-003**: System MUST support viewing the next upcoming sprint for planning at `/project/{projectSlug}/sprint/--next--` (for example, `/project/halo/sprint/--next--`).
- **FR-004**: System MUST NOT redirect or rewrite the browser URL for `/project/{projectSlug}/sprint/{sprintFriendlyId}`, `--curr--`, or `--next--`, keeping the exact requested URL in the address bar so that users can bookmark and revisit it.
- **FR-005**: System MUST resolve `--curr--` to the project's sprint whose schedule encompasses the current date (in-progress).
- **FR-006**: System MUST resolve `--next--` to the project's soonest upcoming sprint whose start date is after the current date.
- **FR-007**: System MUST display the resolved sprint's header information, including the sprint name/selector, start and end date range, and sprint timeline progress indicator.
- **FR-008**: System MUST display the planned backlog items (stories/issues) for the resolved sprint, including their rank/order, friendly identifier, title, and story points.
- **FR-009**: System MUST display tasks associated with each planned backlog item organized across the sprint workflow status columns (`Not Started`, `In Progress`, `Code Review`, `Testing`, `Accept`, `Ready to Release`, `Released`), along with a `Triage` column when triage items are present.
- **FR-010**: System MUST display task details on each task card, including friendly identifier, time estimate, title, elapsed time, and assignee avatar.
- **FR-011**: System MUST display clear, non-redirecting empty or not-found states when `--curr--` has no active sprint, `--next--` has no upcoming sprint, or the project/sprint identifier does not exist.
- **FR-012**: System MUST support switching to another sprint from the Sprint View header and toggling standup/team-member focus in the Sprint View.

### Key Entities *(include if feature involves data)*

- **Project**: The top-level workspace identified by a URL-friendly slug (e.g., `halo`) that owns sprints, backlog items, and team members.
- **Sprint**: A time-boxed iteration within a project, identified by a friendly identifier (e.g., `sprint-26`) and defined by a name, start date, finish date, and derived status (`Not Started`, `In Progress`, or `Completed`).
- **Sprint Backlog Item**: A story or issue planned into a sprint, carrying a friendly identifier (e.g., `S-531`, `I-91`), title, story points, and display order.
- **Task**: A unit of work belonging to a sprint backlog item, carrying a friendly identifier (e.g., `T-529.01`), title, time estimate, elapsed time, assignee, and workflow status (`Not Started`, `In Progress`, `Code Review`, `Testing`, `Accept`, `Ready to Release`, `Released`).
- **Team Member**: A project participant whose avatar appears on assigned tasks and in the Sprint View header for standup focus.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Users can navigate directly to `/project/{project}/sprint/{sprintId}`, `--curr--`, and `--next--` and view the corresponding sprint details within 2 seconds under normal network conditions.
- **SC-002**: 100% of visits to `--curr--`, `--next--`, and specific sprint URLs preserve the exact requested path in the browser address bar with zero redirects, enabling reliable bookmarking across sprint transitions.
- **SC-003**: Users bookmarking `--curr--` or `--next--` automatically see the newly active or newly upcoming sprint on their next visit after a sprint boundary passes, without editing their bookmark.
- **SC-004**: Team members can identify every planned backlog item, its current tasks across all 7 workflow columns, and assigned team members at a glance on the Sprint View board.

## Assumptions

- Project slugs and sprint friendly identifiers are case-insensitive or matched consistently with existing project/sprint URL conventions in the application.
- A sprint is considered "in-progress" when the current date falls on or between its start date and finish date, and "upcoming" when its start date is in the future relative to the current date.
- `--curr--` and `--next--` are reserved special path tokens that will not collide with user-created sprint friendly identifiers.
- Users accessing a project's Sprint View already have permission to view that project's sprints and backlog items.
- The Sprint View is accessible from the main top navigation (`Sprint` tab) as well as via direct URL navigation and bookmarks.
