# Feature Specification: Backlog Milestone Markers

**Feature Branch**: `001-backlog-milestone-markers`

**Created**: 2026-12-19

**Status**: Draft

**Input**: User description: "the current milestone UI elements were a stopgap measure- they were intended to work as follows: the last item in the product backlog with that specific milestone would end up having a delineating milestone marker between it and the next backlog item; in addition, that milestone marker could be dragged up or down and that would result in updating the backlog items after the milestone was dropped into position: backlog items below the milestone marker would have their milestone cleared if it matched the dragged marker and items above the marker would have that milestone associated with them; only the backlog items in the range of the drag operation would have their backlog item milestones updated. See the screenshots attached for styling of UI elements: first shows how it is today; second shows how it should look."

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Delineating Milestone Markers Replace Row Badges (Priority: P1)

As a product planner viewing the product backlog in the Plan view, I want milestones to be represented as a single full-width delineating marker placed immediately after the last backlog item belonging to that milestone—rather than repeated pill badges on every individual backlog item row—so that I can visually scan release boundaries at a glance without row clutter.

**Why this priority**: This is the foundational visual representation of milestones in the product backlog. It replaces the stopgap per-row milestone badges with the intended boundary-marker model and establishes the visual element that users will later drag.

**Independent Test**: Can be tested independently by loading a product backlog where multiple items have a milestone assigned and verifying that individual rows no longer show milestone pills, the item edit form still shows the milestone selector, and a single styled milestone marker bar appears immediately below the last backlog item with that milestone.

**Acceptance Scenarios**:

1. **Given** a product backlog where items 1 through 7 have the "Release Candidate" milestone and items 8 through 10 have no milestone, **When** the user views the Plan backlog, **Then** no inline milestone pill badges appear on any backlog item rows, and a single delineating milestone marker labeled `MILESTONE: RELEASE CANDIDATE` appears between item 7 and item 8.
2. **Given** a product backlog with an item expanded in edit mode, **When** the user inspects the edit form, **Then** the milestone dropdown selector remains available and displays the item's assigned milestone (e.g., "Release Candidate").
3. **Given** a product backlog with non-contiguous items sharing the same milestone (e.g., item 2 and item 6 both have "Release Candidate", while items 3–5 do not), **When** the user views the Plan backlog, **Then** a single delineating marker for "Release Candidate" appears immediately after item 6 (the last item in the backlog with that milestone).
4. **Given** a product backlog with multiple distinct milestones assigned across items (e.g., "Beta" ending at item 3 and "Release Candidate" ending at item 7), **When** the user views the Plan backlog, **Then** each milestone renders its own delineating marker immediately after the last backlog item carrying that respective milestone.
5. **Given** a product backlog where the last item in the entire backlog has a milestone assigned, **When** the user views the Plan backlog, **Then** the delineating milestone marker appears immediately below that final backlog item.
6. **Given** a user changes a backlog item's milestone via the item edit form and saves, **When** the update completes, **Then** the affected milestone marker(s) automatically reposition to sit after the new last item for each milestone (appearing if a milestone is newly assigned, or disappearing if no items remain with that milestone).

---

### User Story 2 - Drag Milestone Marker Down to Include More Items (Priority: P1)

As a product planner adjusting scope for a milestone, I want to drag a milestone marker downward across subsequent backlog items and drop it into a new position so that all backlog items swept into the range above the marker's new position are automatically associated with that milestone.

**Why this priority**: Interactive scope expansion by dragging the boundary downward is one half of the core drag-to-assign workflow that makes milestone markers actionable rather than purely decorative.

**Independent Test**: Can be tested independently by dragging a milestone marker down past 2 unassigned backlog items, dropping it, and verifying that only those 2 crossed items now have the milestone persisted and the marker remains at the new position.

**Acceptance Scenarios**:

1. **Given** a backlog where items 1–4 have "Release Candidate" (with the marker between items 4 and 5) and items 5–8 have no milestone, **When** the user drags the "Release Candidate" marker down and drops it between items 6 and 7, **Then** items 5 and 6 are updated to have the "Release Candidate" milestone, items 1–4 and 7–8 are not modified, and the marker rests between items 6 and 7.
2. **Given** a backlog where items 1–4 have "Release Candidate", item 2 has no milestone (a gap above the marker), and items 5–6 have no milestone, **When** the user drags the "Release Candidate" marker down from below item 4 to below item 6, **Then** only items 5 and 6 (the items in the drag range) are updated to "Release Candidate"; item 2 (outside the drag range) remains unchanged with no milestone.
3. **Given** a backlog where the user drags a milestone marker downward to the very bottom of the backlog (below the last item), **When** the user drops the marker, **Then** all items between the marker's original position and the bottom of the backlog are associated with that milestone, and the marker rests below the last item.

---

### User Story 3 - Drag Milestone Marker Up to Exclude Items (Priority: P1)

As a product planner cutting scope from a milestone, I want to drag a milestone marker upward past backlog items and drop it into a higher position so that backlog items left below the marker within the drag range have that milestone cleared, while items belonging to other milestones are preserved.

**Why this priority**: Interactive scope reduction by dragging the boundary upward completes the bidirectional drag-to-manage milestone workflow.

**Independent Test**: Can be tested independently by dragging a milestone marker up past 3 items (2 matching the dragged milestone and 1 with a different milestone), dropping it, and verifying that only the 2 matching items in the drag range have their milestone cleared while the different-milestone item and items outside the range are untouched.

**Acceptance Scenarios**:

1. **Given** a backlog where items 1–5 have "Release Candidate" (marker below item 5), **When** the user drags the "Release Candidate" marker up and drops it between items 3 and 4, **Then** items 4 and 5 have their milestone cleared, items 1–3 remain unchanged with "Release Candidate", and the marker rests between items 3 and 4.
2. **Given** a backlog where items 1–2 have "Release Candidate", item 3 has "Beta", and items 4–5 have "Release Candidate" (marker below item 5), **When** the user drags the "Release Candidate" marker up and drops it between items 2 and 3, **Then** items 4 and 5 (which matched "Release Candidate") have their milestone cleared, while item 3 (which had "Beta", not matching the dragged marker) retains its "Beta" milestone.
3. **Given** a backlog where items 1–3 have "Release Candidate" (marker below item 3) and the user drags the marker up above item 1 (top of the backlog), **When** the user drops the marker, **Then** items 1–3 have their "Release Candidate" milestone cleared, and because no backlog items remain with that milestone, the "Release Candidate" marker is no longer displayed in the backlog.

---

### User Story 4 - Drag Cancellation & No-Op Drops (Priority: P2)

As a product planner interacting with milestone markers, I want accidental or cancelled drags—and drops back to the marker's starting position—to leave all backlog item milestones untouched so that I never trigger unintended data changes.

**Why this priority**: Prevents accidental bulk milestone mutations during everyday backlog navigation and ensures predictable drag-and-drop ergonomics.

**Independent Test**: Can be tested independently by starting a drag on a milestone marker and either pressing Escape or dropping it back at its original slot, then verifying no backlog items are updated.

**Acceptance Scenarios**:

1. **Given** a milestone marker positioned between items 4 and 5, **When** the user drags the marker and drops it back between items 4 and 5 (no net movement), **Then** no backlog item milestones are modified and no update operations are triggered.
2. **Given** a user is mid-drag on a milestone marker, **When** the user cancels the drag (e.g., presses Escape or drops outside a valid drop area), **Then** the marker returns to its original position and no backlog item milestones are modified.

---

### Edge Cases

- **No items have a milestone**: If no backlog items have any milestone assigned, no milestone markers are rendered in the backlog.
- **Multiple markers at the same boundary**: If two distinct milestones happen to end at different items, each marker appears immediately after its own last item. (Because each backlog item holds at most one milestone, two different milestones cannot share the same last item.)
- **Dragging one milestone marker past another milestone marker**:
  - When dragging Milestone A **upward** past Milestone B's items, only items in the drag range whose milestone matches Milestone A are cleared; Milestone B's items and marker are unaffected.
  - When dragging Milestone A **downward** past items that currently have Milestone B, those items in the drag range are reassigned to Milestone A. If all items previously belonging to Milestone B were overwritten, Milestone B's marker disappears; if earlier items still have Milestone B, Milestone B's marker repositions to its remaining last item.
- **Gaps after dragging upward**: Suppose items 1 and 5 have "Release Candidate" and items 2–4 have no milestone. If the user drags the "Release Candidate" marker upward from below item 5 to between items 3 and 4, item 5 (in the drag range) has its milestone cleared; since item 1 is now the last remaining item with "Release Candidate", the marker settles immediately below item 1.
- **Expanded edit form during drag**: If a backlog item is currently expanded in edit mode when a milestone marker is dragged across it and updates its milestone, the displayed milestone value reflects the updated assignment (or remains consistent without corrupting the edit state).
- **Persistence failure during drop**: If saving one or more backlog item milestone updates fails after a drop, the user is notified of the failure and the backlog UI reflects the actual persisted state rather than leaving stale marker positions.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: System MUST remove the inline milestone pill/badge elements from individual product backlog item rows in the Plan view.
- **FR-002**: System MUST retain the milestone selection control within the backlog item edit form so users can still view and edit an individual item's milestone directly.
- **FR-003**: For each distinct milestone assigned to at least one item in the product backlog, System MUST display a single full-width delineating milestone marker positioned immediately after the last backlog item in the list that has that milestone.
- **FR-004**: Each delineating milestone marker MUST visually match the target styling: a full-width horizontal ribbon/bar with tapered (angled) left and right ends, a centered uppercase label formatted as `MILESTONE: <MILESTONE NAME>` flanked on both sides by milestone pin icons, and drag-grip handle icons on both the left and right ends of the bar.
- **FR-005**: Users MUST be able to drag any delineating milestone marker vertically up or down within the product backlog list and drop it between any two backlog items, above the first backlog item, or below the last backlog item.
- **FR-006**: System MUST defer milestone updates until the dragged milestone marker is dropped into its target position (no partial updates while mid-drag).
- **FR-007**: When a milestone marker is dropped at a **lower** position than its starting position (dragged downward), System MUST associate the dragged marker's milestone with every backlog item within the drag range (i.e., items between the marker's original position and its new dropped position, now sitting above the marker).
- **FR-008**: When a milestone marker is dropped at a **higher** position than its starting position (dragged upward), System MUST clear the milestone on every backlog item within the drag range (i.e., items between the marker's new dropped position and its original position, now sitting below the marker) **only if** that item's current milestone matches the dragged marker's milestone.
- **FR-009**: During any milestone marker drag-and-drop operation, System MUST update **only** the backlog items strictly within the range between the marker's original position and its dropped position; backlog items outside that range MUST NOT have their milestones modified.
- **FR-010**: System MUST persist all resulting backlog item milestone changes after a drop so that reloading the Plan view displays the updated assignments and marker positions.
- **FR-011**: If a milestone marker is dropped back at its original position or the drag is cancelled, System MUST perform no milestone updates and leave all backlog items unchanged.
- **FR-012**: Whenever backlog item milestones change (whether via marker drag-and-drop, item edit form, or item reordering), System MUST derive each milestone marker's displayed position from the current last backlog item carrying that milestone, removing a marker if no backlog items carry that milestone.

### Key Entities

- **Backlog Item**: An ordered work item (story or issue) in the product backlog. May have zero or one associated Milestone.
- **Milestone**: A named target release or checkpoint (e.g., "Release Candidate") that can be associated with backlog items.
- **Milestone Marker**: A derived, interactive boundary divider displayed in the product backlog immediately after the last Backlog Item associated with a given Milestone. It is not stored as a separate backlog item; its position is computed from the ordered backlog items and their milestone assignments, and dragging it translates into targeted updates on the Backlog Items within the drag range.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: 100% of product backlog item rows display zero inline milestone pill badges, while every milestone with at least one assigned backlog item displays exactly one delineating marker immediately below its last assigned item.
- **SC-002**: Users can adjust a milestone's scope across a contiguous range of backlog items (expanding or reducing by 5+ items) in a single drag-and-drop gesture completing in under 5 seconds, compared to editing each item individually.
- **SC-003**: 100% of drag-and-drop operations modify only backlog items within the exact drag range according to the directional rules (associating on drag-down, clearing matching milestones on drag-up), with zero unintended modifications to out-of-range items or non-matching milestones on drag-up.
- **SC-004**: After any valid marker drop and subsequent page reload, 100% of updated backlog item milestones and derived marker positions remain consistent with the post-drop state.

## Assumptions

- Each backlog item can be associated with at most one milestone at a time (matching the existing single-select milestone dropdown in the item edit form).
- Milestones themselves are already defined and managed elsewhere in the system; this feature only governs how milestones are displayed and reassigned within the product backlog in the Plan view.
- Dragging an individual backlog item to reorder the backlog continues to work as before and does not implicitly change the dragged item's milestone; rather, any milestone marker simply repositions based on which item is now last for that milestone.
- When dragging a milestone marker downward across an item that already belongs to a different milestone, that item is reassigned to the dragged marker's milestone (consistent with "items above the marker would have that milestone associated with them; only the backlog items in the range of the drag operation would have their backlog item milestones updated").
- When dragging a milestone marker upward clears the last remaining item(s) of that milestone, the marker disappears from the backlog list (and can be re-introduced by assigning that milestone to any backlog item via the edit form).
- The visual styling of the milestone marker matches the provided target design mockup: dark-theme medium-gray bar with tapered ribbon ends, centered uppercase `MILESTONE: <NAME>` text flanked by pin icons, and left/right drag handles.
