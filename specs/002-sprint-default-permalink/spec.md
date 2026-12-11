# Feature Specification: Default Sprint Route and Copy Permalink

**Feature Branch**: `002-sprint-default-permalink`

**Created**: 2026-12-10

**Status**: Draft

**Input**: User description: "This URL http://localhost:8500/sprint should default to the current selected project and the current sprint; the http://localhost:8500/plan view already uses the currently selected project so similar logic to that can be used (it may be in the BFF code) and the http://localhost:8500/project/{project-name}/sprint/--curr-- view retrieves the current sprint in the same way that http://localhost:8500/sprint does. While doing this a \"copy permalink\" capability should be added that will provide a URL like this to be copied in a dialog: http://localhost:8500/project/halo/sprint/sprint-27"

## Clarifications

### Session 2026-12-11

- Q: Should navigating to `/sprint` keep `/sprint` in the browser address bar or redirect to a project-scoped sprint URL? → A: Keep `/sprint` in the browser address bar without redirecting (like `/plan` and `--curr--`).
- Q: Where should the "Copy Permalink" action be located in the Sprint View? → A: In the Sprint View header bar (button/icon near the sprint title or selector).

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Default Sprint View for Selected Project (`/sprint`) (Priority: P1)

A team member navigates to `/sprint` (for example, `http://localhost:8500/sprint`) and immediately sees the Sprint View for their currently selected project's current in-progress sprint, without needing to know or type the project name or sprint identifier in the URL.

**Why this priority**: `/sprint` is the primary top-level entry point for the Sprint View. Making it default to the user's currently selected project and current sprint gives users an immediate, zero-configuration view of their active sprint, matching how `/plan` already defaults to the currently selected project.

**Independent Test**: Can be fully tested by setting a user's selected project that has an active in-progress sprint, navigating to `/sprint`, and verifying that the Sprint View displays that project's active sprint details.

**Acceptance Scenarios**:

1. **Given** a user has a currently selected project (e.g., `halo`) with an active in-progress sprint (e.g., `Sprint 27`), **When** the user navigates to `/sprint`, **Then** the Sprint View displays the details for `halo`'s current in-progress sprint (`Sprint 27`).
2. **Given** a user visits `/sprint` and `/project/halo/sprint/--curr--` for the same selected project `halo`, **When** both views load, **Then** both views resolve and display the exact same current sprint using consistent resolution rules.
3. **Given** a user switches their currently selected project to another project that has an active sprint, **When** the user navigates to `/sprint`, **Then** the Sprint View displays the newly selected project's current sprint.

---

### User Story 2 - Copy Sprint Permalink via Dialog (Priority: P2)

While viewing a sprint (whether opened via `/sprint`, `/project/{project}/sprint/--curr--`, `/project/{project}/sprint/--next--`, or `/project/{project}/sprint/{sprint-id}`), a team member triggers a "Copy Permalink" action to open a dialog containing the canonical permanent URL for that specific project and sprint (for example, `http://localhost:8500/project/halo/sprint/sprint-27`) so they can copy and share it with teammates.

**Why this priority**: Because `/sprint` and `--curr--` are dynamic views whose displayed sprint changes over time, users need an easy way to obtain a stable, shareable link that always points to the specific sprint they are currently looking at.

**Independent Test**: Can be fully tested by opening a sprint in the Sprint View, triggering the "Copy Permalink" action, verifying that a dialog opens with the full permalink URL in the form `{origin}/project/{project-slug}/sprint/{sprint-slug}`, and copying the URL from the dialog.

**Acceptance Scenarios**:

1. **Given** a user is viewing Sprint 27 of project `halo` (even when accessed via `/sprint` or `/project/halo/sprint/--curr--`), **When** the user activates the "Copy Permalink" action, **Then** a dialog opens displaying the specific permalink URL `{origin}/project/halo/sprint/sprint-27` (for example, `http://localhost:8500/project/halo/sprint/sprint-27`).
2. **Given** the "Copy Permalink" dialog is open, **When** the user clicks the copy action in the dialog, **Then** the permalink URL is copied to the clipboard and the dialog indicates that the link was copied.
3. **Given** the "Copy Permalink" dialog is open, **When** the user closes or dismisses the dialog, **Then** the dialog closes and the user returns to the Sprint View without losing their place.

---

### Edge Cases

- **No active in-progress sprint for selected project**: When a user visits `/sprint` and their currently selected project has no sprint currently in progress, the view displays the same clear "no current sprint" empty state as `/project/{project}/sprint/--curr--`.
- **No project selected**: When a user visits `/sprint` and no selected project is configured in their preferences, the view displays a clear prompt or empty state guiding the user to select a project rather than failing with an unhandled error.
- **Copy Permalink when no sprint is resolved**: When the Sprint View is in an empty or not-found state (no sprint is currently displayed, such as when no current sprint exists), the "Copy Permalink" action is unavailable or disabled so users cannot copy a broken link.
- **Switching sprints within Sprint View**: If a user selects a different sprint from the sprint selector while on `/sprint` or a specific sprint route, "Copy Permalink" reflects the currently displayed sprint's project and sprint identifier.
- **Clipboard access unavailable**: If clipboard copy is blocked or unsupported by the user's browser environment, the permalink URL remains visible and selectable inside the dialog so the user can still copy it manually.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: System MUST support navigating to `/sprint` and defaulting to the user's currently selected project and that project's current in-progress sprint, keeping `/sprint` in the browser address bar without redirecting.
- **FR-002**: System MUST determine the user's currently selected project for `/sprint` using the user's stored preferences, consistent with `/plan`.
- **FR-003**: System MUST resolve the current in-progress sprint for `/sprint` and `/project/{project-name}/sprint/--curr--` using the same current-sprint resolution behavior.
- **FR-004**: System MUST handle missing current sprint or missing selected project states on `/sprint` gracefully with clear empty-state feedback.
- **FR-005**: System MUST provide a "Copy Permalink" action in the Sprint View header bar (near the sprint title or selector) when a sprint is displayed.
- **FR-006**: Activating "Copy Permalink" MUST open a dialog displaying the full permanent URL for the currently displayed sprint in the format `{origin}/project/{project-slug}/sprint/{sprint-slug}` (for example, `http://localhost:8500/project/halo/sprint/sprint-27`).
- **FR-007**: The permalink dialog MUST allow the user to copy the displayed URL to the clipboard with confirmation feedback, and allow dismissing the dialog.
- **FR-008**: System MUST disable or hide the "Copy Permalink" action when no sprint is currently resolved/displayed.

### Key Entities *(include if feature involves data)*

- **Selected Project Preference**: The user's currently active project selection used as the default context across views such as `/plan` and `/sprint`.
- **Sprint Permalink**: A canonical, shareable URL identifying a specific project and a specific sprint (`{origin}/project/{project-slug}/sprint/{sprint-slug}`), independent of whether the user arrived via `/sprint`, `--curr--`, `--next--`, or a direct sprint URL.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Users navigating directly to `/sprint` reach their currently selected project's active sprint in a single navigation step without manually entering a project or sprint identifier.
- **SC-002**: `/sprint` and `/project/{project-name}/sprint/--curr--` resolve to the identical sprint 100% of the time for the same selected project and date.
- **SC-003**: Users can open the "Copy Permalink" dialog and copy the canonical sprint URL in at most 2 clicks from any active Sprint View.
- **SC-004**: Opening a copied permalink URL navigates directly to that exact project and sprint, even after the sprint is no longer the current sprint.

## Assumptions

- The permalink URL uses the current application origin (scheme, host, and port, such as `http://localhost:8500`) combined with `/project/{project-slug}/sprint/{sprint-slug}`.
- Existing `/project/{project-name}/sprint/--curr--`, `/project/{project-name}/sprint/--next--`, and `/project/{project-name}/sprint/{sprint-id}` routes continue to function as specified in the Sprint View specification.
