# Data Model: Sprint View

**Feature**: `001-sprint-view` | **Date**: 2026-11-14

## Core Entities & Relationships

### 1. Project
- **Source**: `ProjectDataModel` / `ApiProject`
- **Key Fields**:
  - `id`: string (UUID/32-char ID)
  - `name`: string (used for case-insensitive `projectDisplayId` matching, e.g., `"halo"`)
- **Relationships**: Owns many `Sprint` records and `BacklogItem` records.

### 2. Sprint
- **Source**: `SprintDataModel` / `SprintResourceItem`
- **Key Fields**:
  - `id`: string
  - `projectId`: string
  - `name`: string (e.g., `"Sprint 26"`, `"Sprint 192"`)
  - `startdate`: string (ISO `YYYY-MM-DD`)
  - `finishdate`: string (ISO `YYYY-MM-DD`)
  - `plannedPoints`, `acceptedPoints`, `velocityPoints`, `totalPoints`: number
  - `archived`: boolean / string
- **Derived Fields**:
  - `friendlyId` / slug: Derived from `name` (e.g., `"Sprint 26"` -> `"sprint-26"`) for URL matching alongside `id` fallback.
  - `status`: `SprintStatus` (`NotStarted` | `InProgress` | `Completed`), computed via `determineSprintStatus(startdate, finishdate)` against current date.
- **Resolution Rules**:
  - `--curr--`: First non-archived sprint in the project where `status === SprintStatus.InProgress` (ordered by `startdate` ascending).
  - `--next--`: First non-archived sprint in the project where `status === SprintStatus.NotStarted` (ordered by `startdate` ascending).
  - `{sprintDisplayId}`: Sprint in the project whose slugified `name` matches `{sprintDisplayId}` (case-insensitive) or whose `id` equals `{sprintDisplayId}`.

### 3. Sprint Backlog Item (Row on Sprint Board)
- **Source**: `SprintBacklogResourceItem` / `BacklogItemPartDataModel` + `BacklogItemDataModel`
- **Key Fields**:
  - `id`: string (backlog item ID)
  - `backlogItemPartId`: string
  - `friendlyId`: string (e.g., `"S-531"`, `"S-530"`, `"S-529"`)
  - `type`: `"story"` | `"issue"`
  - `rolePhrase`, `storyPhrase`, `reasonPhrase`: string (story title components)
  - `estimate`: number | null (story points)
  - `displayindex`: number (row rank/order in sprint: `1`, `2`, `3`, ...)
  - `status`: string

### 4. Task (Card in Workflow Column)
- **Source**: `BacklogItemTaskDataModel` / `BacklogItemPartTaskDataModel`
- **Key Fields**:
  - `id`: string
  - `backlogItemPartId`: string
  - `friendlyId`: string (e.g., `"T-529.01"`, `"T-529.02"`)
  - `title`: string
  - `estimate`: string / number (e.g., `"1 HR"`, `"15 MINS"`)
  - `elapsedTime`: string / number (e.g., `"15 mins"`, `"9 mins"`, `"1d"`, `"2d"`)
  - `status`: Workflow column enum:
    1. `NotStarted` (`NOT STARTED`)
    2. `InProgress` (`IN PROGRESS`)
    3. `CodeReview` (`CODE REVIEW`)
    4. `Testing` (`TESTING`)
    5. `Accept` (`ACCEPT`)
    6. `ReadyToRelease` (`READY TO RELEASE`)
    7. `Released` (`RELEASED`)
  - `assigneeId`: string | null (links to Team Member avatar/info)

### 5. Triage Item (Left Triage Column)
- **Source**: Project backlog items in triage state (e.g., issues like `I-91` with points, category, title, and age).

### 6. Team Member (Standup Roster)
- **Key Fields**:
  - `id`: string
  - `displayName`: string
  - `avatarUrl`: string
- **UI State**:
  - `focusedMemberId`: string | null (controls the green focus indicator in standup/scrum mode).
