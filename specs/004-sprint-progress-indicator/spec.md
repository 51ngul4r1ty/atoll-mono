# Feature Specification: Sprint Progress Indicator Styling & Windowing

**Feature Branch**: `004-sprint-progress-indicator`

**Created**: 2026-12-11

**Status**: Draft

**Input**: User description: "the style of the project progress (showing dots for sprints and identifying the current sprint with a circle) in the Sprint view could do with some improvement- make it look more like the screenshot provided: when there are more than 10 sprints (it currently only shows 5): It should use abbreviation dotted lines as is shown at the leftmost side of the component in the screenshot; It should show sprints dots and lines before the indicator in a darker gray than ones after the current sprint indicator; it should keep at least 3 before and 3 after sprint dots and lines visible; it should not have dots after the current sprint if there are no sprints in the database; it should have dots on the right side to indicate more are available when they can't all be shown with the max of 10 items; also, the styling should be the exact colors and match as closely as possible and make use of theme tokens as appropriate - make sure light and dark themes work as expected - this is showing the light theme"

## Clarifications

### Session 2026-12-11

- Q: When more than 10 sprints exist and enough sprints exist on both sides to require both left and right abbreviation lines, how should the 9 remaining dot slots around the current sprint be distributed? → A: Centered: 4 dots before, current sprint, 5 dots after.
- Q: Should individual sprint dots in the progress indicator support hover tooltips or click navigation, or remain purely visual? → A: Clickable dots to switch sprints (plus hover tooltip).

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Accurate Project Sprint Progress Visualization (Priority: P1)

A team member viewing any sprint in the Sprint View sees a horizontal project progress indicator in the header that reflects the actual sprints in the project rather than a fixed placeholder. Past sprints (before the viewed sprint) appear as darker-gray dots connected by darker-gray lines, the currently viewed sprint appears as a prominent ringed circle indicator, and future sprints (after the viewed sprint) appear as lighter-gray dots connected by lighter-gray lines.

**Why this priority**: The progress indicator currently displays a static 5-dot placeholder regardless of how many sprints exist or which sprint is selected. Making it reflect real sprint data with clear past/current/future visual distinction is the core user value.

**Independent Test**: Can be fully tested by opening the Sprint View for projects with varying numbers of sprints (e.g., 1, 5, 10) and selecting sprints at the beginning, middle, and end of the list, verifying that the number of dots, their positions, and their past/current/future styling match the actual sprint sequence.

**Acceptance Scenarios**:

1. **Given** a project with 6 sprints where Sprint 3 is currently viewed, **When** the user views the Sprint View header, **Then** the progress indicator displays 2 darker-gray dots and connecting lines before the current sprint indicator, 1 ringed circle indicator for Sprint 3, and 3 lighter-gray dots and connecting lines after it.
2. **Given** a project where the currently viewed sprint is the last sprint in the project (no subsequent sprints exist in the database), **When** the user views the Sprint View header, **Then** no sprint dots or connecting lines appear after the current sprint indicator.
3. **Given** a project where the currently viewed sprint is the first sprint in the project (no prior sprints exist in the database), **When** the user views the Sprint View header, **Then** no sprint dots or connecting lines appear before the current sprint indicator.
4. **Given** a project with multiple sprints, **When** the user hovers over a sprint dot, **Then** a tooltip displays that sprint's name, and **When** the user clicks a non-current sprint dot, **Then** the Sprint View switches to that sprint.

---

### User Story 2 - Windowed Display with Abbreviation Dots for Large Sprint Counts (Priority: P2)

A team member working in a long-running project with more than 10 sprints sees a clean, bounded progress indicator displaying at most 10 sprint items at once, with dotted abbreviation lines on the left and/or right edges whenever earlier or later sprints are omitted from the visible window. At least 3 prior sprints and 3 subsequent sprints remain visible around the current sprint whenever those sprints exist.

**Why this priority**: Projects accumulate dozens of sprints over time. Without windowing and truncation cues, the header indicator would either overflow the layout or hide how many sprints exist outside the visible range.

**Independent Test**: Can be fully tested by viewing sprints at different positions (near the start, middle, and end) in a project with more than 10 sprints (e.g., 15 or 20 sprints) and verifying the 10-item cap, the minimum 3-before/3-after guarantee, and the presence of left/right abbreviation dotted lines.

**Acceptance Scenarios**:

1. **Given** a project with 15 sprints where Sprint 9 is currently viewed (8 before, 6 after), **When** the user views the Sprint View header, **Then** at most 10 sprint items are displayed, at least 3 prior sprint dots and at least 3 subsequent sprint dots are visible around Sprint 9, and a 3-square dotted abbreviation line appears on the left edge to indicate omitted earlier sprints.
2. **Given** a project with 20 sprints where Sprint 10 is currently viewed (9 before, 10 after), **When** the user views the Sprint View header, **Then** 10 sprint items are displayed (including at least 3 before and 3 after Sprint 10), a dotted abbreviation line appears on the left edge for omitted earlier sprints, and a dotted abbreviation line appears on the right edge for omitted later sprints.
3. **Given** a project with 15 sprints where Sprint 2 is currently viewed (1 before, 13 after), **When** the user views the Sprint View header, **Then** 10 sprint items are displayed (1 before, current, 8 after), no left abbreviation line appears because all prior sprints are shown, and a dotted abbreviation line appears on the right edge for omitted later sprints.
4. **Given** a project with 10 or fewer sprints, **When** the user views the Sprint View header, **Then** all sprints are displayed and neither left nor right abbreviation lines appear.

---

### User Story 3 - Theme-Consistent Light and Dark Mode Styling (Priority: P3)

A team member using either light theme or dark theme sees the sprint progress indicator rendered with crisp, high-contrast colors derived from the application's theme tokens, matching the reference visual proportions in light mode and adapting cleanly to dark backgrounds in dark mode.

**Why this priority**: Ensuring theme-token compliance prevents visual regressions or illegible contrast for users in dark mode while keeping light mode faithful to the reference design.

**Independent Test**: Can be fully tested by toggling between light and dark themes in the Sprint View and verifying that past dots/lines, the current sprint ring-and-center indicator, future dots/lines, and abbreviation dotted lines remain clearly distinguishable and visually balanced in both themes.

**Acceptance Scenarios**:

1. **Given** the application is in light theme, **When** the user views the Sprint View header, **Then** past sprint dots, connecting lines, and abbreviation dots render in medium slate-gray; the current sprint indicator renders as a dark navy outer ring with a light inner gap and a solid dark navy center dot; and future sprint dots and connecting lines render in light cool gray matching the reference visual.
2. **Given** the application is in dark theme, **When** the user views the Sprint View header, **Then** all indicator elements (past dots/lines, current sprint ring-and-dot, future dots/lines, and abbreviation dots) use theme-appropriate tokens with clear contrast against the dark header background and preserve the visual distinction between past, current, and future sprints.

---

### Edge Cases

- **Single sprint in project**: When a project has only 1 sprint, the progress indicator displays only the current sprint ring-and-dot indicator with no leading or trailing dots, connecting lines, or abbreviation lines.
- **Fewer than 3 sprints before or after current**: When a project has more than 10 sprints and the current sprint is near the start (e.g., 1 or 2 sprints before) or near the end (e.g., 1 or 2 sprints after), the indicator shows all available sprints on that side (0, 1, or 2) without padding fake dots, and allocates remaining capacity up to 10 items to the other side.
- **Viewed sprint not found in sprint list**: If the active sprint record cannot be matched within the project's sprint list, the progress indicator degrades gracefully (e.g., renders empty or omits the indicator) without crashing the Sprint View header.
- **Chronological ordering**: Sprints are ordered chronologically (matching the project's sprint sequence) so that "before" always represents earlier sprints and "after" always represents later sprints.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: System MUST render the project progress indicator in the Sprint View header dynamically from the project's actual sprints rather than a static placeholder.
- **FR-002**: System MUST display at most 10 sprint items (dots/indicator) in the progress indicator at any time.
- **FR-003**: System MUST always include the currently viewed sprint as a ringed circle indicator (outer ring, contrasting inner gap, and solid center dot) within the visible window.
- **FR-004**: System MUST display sprint dots and connecting horizontal lines for sprints *before* the current sprint in a darker gray tone than the sprint dots and connecting horizontal lines *after* the current sprint.
- **FR-005**: System MUST NOT display any sprint dots or connecting lines after the current sprint indicator when no subsequent sprints exist in the project's database, and MUST NOT display any sprint dots or connecting lines before the current sprint indicator when no prior sprints exist.
- **FR-006**: When more than 10 sprints exist, System MUST keep at least 3 prior sprint dots (with connecting lines) and at least 3 subsequent sprint dots (with connecting lines) visible around the current sprint, subject to how many prior or subsequent sprints actually exist in the project. When both sides have sufficient sprints to exceed the 10-item cap, the window MUST center the current sprint with 4 prior sprints, the current sprint, and 5 subsequent sprints.
- **FR-007**: When earlier sprints exist before the visible 10-item window, System MUST display a dotted abbreviation line (three small horizontal dashes/squares) on the leftmost side of the progress indicator.
- **FR-008**: When later sprints exist after the visible 10-item window, System MUST display a dotted abbreviation line (three small horizontal dashes/squares) on the rightmost side of the progress indicator.
- **FR-009**: System MUST style the progress indicator using theme tokens so that light theme closely matches the reference visual (medium slate-gray past dots/lines and left/right abbreviation dots, dark navy outer ring + contrasting inner gap + solid dark navy center dot for the current sprint, and light cool-gray future dots/lines) and dark theme automatically adapts with clear visual distinction and accessible non-text contrast (at least 3:1 for active/past indicators against the header background) between past, current, and future states.
- **FR-010**: System MUST connect adjacent visible sprint dots (and the current sprint indicator) with horizontal bar segments matching the state color of the corresponding side (darker gray on the past/left side of the current sprint, lighter gray on the future/right side of the current sprint).
- **FR-011**: Each sprint dot (including the current sprint indicator) MUST display a hover tooltip with the sprint's name, and clicking a non-current sprint dot MUST switch the Sprint View to that sprint using the same sprint selection behavior as the header sprint selector.

### Key Entities

- **Sprint Sequence**: The ordered collection of sprints belonging to a project, used to determine each sprint's position relative to the currently viewed sprint.
- **Progress Window**: The contiguous subset of up to 10 sprints around the currently viewed sprint, along with boolean indicators for whether earlier sprints (left truncation) or later sprints (right truncation) exist outside the window.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: For any project with 1 to 10 sprints, 100% of sprints are represented in the progress indicator with zero truncation dots and accurate past/current/future styling.
- **SC-002**: For any project with more than 10 sprints, the progress indicator displays exactly 10 sprint items, preserves at least 3 prior and 3 subsequent sprints whenever available, and shows left and/or right abbreviation dotted lines in 100% of cases where sprints are omitted on that side.
- **SC-003**: Visual inspection in both light and dark themes confirms distinct contrast between past sprint elements, the current sprint ring-and-dot indicator, future sprint elements, and header background.
- **SC-004**: When viewing the final sprint in a project, zero dots or lines render after the current sprint indicator.

## Assumptions

- The Sprint View header already receives the project's full ordered list of sprints and the currently viewed sprint identifier; this feature focuses on how that data is windowed, styled, and interacted with in the progress indicator.
- Clicking a sprint dot triggers the existing sprint-switching flow used by the header sprint selector.
