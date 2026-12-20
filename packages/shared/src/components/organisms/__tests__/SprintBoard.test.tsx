// externals
import * as React from "react";
import "jest";
import { fireEvent, render } from "@testing-library/react";

// interfaces/types
import type { SprintViewBacklogItem } from "@atoll/api-types";
import { BacklogItemStatus } from "../../../types/backlogItemEnums";

// code under test
import { SprintBoard, resolveStoryColumnKey } from "../SprintBoard";

const makeBacklogItem = (overrides: Partial<SprintViewBacklogItem> = {}): SprintViewBacklogItem => ({
    id: "item-1",
    backlogItemPartId: "part-1",
    friendlyId: "S-531",
    type: "story",
    rolePhrase: "As a developer",
    storyPhrase: "use the API",
    reasonPhrase: "so that data updates",
    estimate: 3,
    displayindex: 0,
    status: "Accept",
    tasks: [],
    ...overrides
});

describe("resolveStoryColumnKey", () => {
    it("maps all 7 workflow statuses to their column keys", () => {
        expect(resolveStoryColumnKey("Not Started")).toBe("not_started");
        expect(resolveStoryColumnKey("N")).toBe("not_started");
        expect(resolveStoryColumnKey("Todo")).toBe("not_started");
        expect(resolveStoryColumnKey("In Progress")).toBe("in_progress");
        expect(resolveStoryColumnKey("P")).toBe("in_progress");
        expect(resolveStoryColumnKey("Busy")).toBe("in_progress");
        expect(resolveStoryColumnKey("Code Review")).toBe("code_review");
        expect(resolveStoryColumnKey("D")).toBe("code_review");
        expect(resolveStoryColumnKey("Done")).toBe("code_review");
        expect(resolveStoryColumnKey("Testing")).toBe("testing");
        expect(resolveStoryColumnKey("C")).toBe("testing");
        expect(resolveStoryColumnKey("Code Reviewed")).toBe("testing");
        expect(resolveStoryColumnKey("Accept")).toBe("accept");
        expect(resolveStoryColumnKey("T")).toBe("accept");
        expect(resolveStoryColumnKey("Tested")).toBe("accept");
        expect(resolveStoryColumnKey("Ready to Release")).toBe("ready_to_release");
        expect(resolveStoryColumnKey("A")).toBe("ready_to_release");
        expect(resolveStoryColumnKey("Accepted")).toBe("ready_to_release");
        expect(resolveStoryColumnKey("Released")).toBe("released");
        expect(resolveStoryColumnKey("R")).toBe("released");
    });

    it("returns null for missing, empty, or unrecognized statuses", () => {
        expect(resolveStoryColumnKey(null)).toBeNull();
        expect(resolveStoryColumnKey(undefined)).toBeNull();
        expect(resolveStoryColumnKey("")).toBeNull();
        expect(resolveStoryColumnKey("   ")).toBeNull();
        expect(resolveStoryColumnKey("Backlog")).toBeNull();
        expect(resolveStoryColumnKey("Unknown Status")).toBeNull();
    });
});

describe("SprintBoard", () => {
    it("renders a blank status block in the matching column for a taskless story", () => {
        const story = makeBacklogItem({
            id: "story-531",
            friendlyId: "S-531",
            status: "Accept",
            tasks: []
        });

        const { getByTestId } = render(<SprintBoard backlogItems={[story]} />);

        const storyBlock = getByTestId("sprint-story-status-S-531");
        expect(storyBlock).toBeTruthy();
        expect(storyBlock.textContent).toBe("");
        expect(storyBlock.children.length).toBe(0);
        expect(storyBlock.onclick).toBeNull();

        const rowColumns = storyBlock.parentElement?.parentElement;
        expect(rowColumns?.children.length).toBe(7);
        // "Accept" is the 5th column (index 4)
        expect(rowColumns?.children[4].contains(storyBlock)).toBe(true);
        [0, 1, 2, 3, 5, 6].forEach((colIdx) => {
            expect(rowColumns?.children[colIdx].children.length).toBe(0);
        });
    });

    it("renders a blank status block for a taskless issue in its matching column", () => {
        const issue = makeBacklogItem({
            id: "issue-108",
            friendlyId: "I-108",
            type: "issue",
            status: "Testing",
            tasks: []
        });

        const { getByTestId } = render(<SprintBoard backlogItems={[issue]} />);
        const issueBlock = getByTestId("sprint-story-status-I-108");
        const rowColumns = issueBlock.parentElement?.parentElement;
        // "Testing" is the 4th column (index 3)
        expect(rowColumns?.children[3].contains(issueBlock)).toBe(true);
    });

    it("leaves all 7 columns empty when a taskless item has a missing or unmapped status", () => {
        const missingStatusItem = makeBacklogItem({
            id: "item-missing",
            backlogItemPartId: "part-missing",
            friendlyId: "I-200",
            status: "",
            tasks: []
        });
        const unmappedStatusItem = makeBacklogItem({
            id: "item-unmapped",
            backlogItemPartId: "part-unmapped",
            friendlyId: "S-201",
            status: "Icebox",
            tasks: []
        });

        const { queryByTestId } = render(<SprintBoard backlogItems={[missingStatusItem, unmappedStatusItem]} />);
        expect(queryByTestId("sprint-story-status-I-200")).toBeNull();
        expect(queryByTestId("sprint-story-status-S-201")).toBeNull();
    });

    it("differentiates blank story blocks from populated task cards and suppresses story block when tasks exist", () => {
        const tasklessStory = makeBacklogItem({
            id: "story-531",
            backlogItemPartId: "part-531",
            friendlyId: "S-531",
            status: "Accept",
            tasks: []
        });
        const taskedStory = makeBacklogItem({
            id: "story-529",
            backlogItemPartId: "part-529",
            friendlyId: "S-529",
            status: "In Progress",
            tasks: [
                {
                    id: "task-1",
                    backlogItemPartId: "part-529",
                    friendlyId: "T-529.02",
                    title: "add endpoint to POST labels",
                    status: "In Progress",
                    hours: 1,
                    startedAt: null,
                    finishedAt: null,
                    createdAt: "2026-12-01T00:00:00Z",
                    updatedAt: "2026-12-01T00:00:00Z"
                }
            ]
        });

        const { getByTestId, queryByTestId } = render(<SprintBoard backlogItems={[tasklessStory, taskedStory]} />);

        const storyBlock = getByTestId("sprint-story-status-S-531");
        expect(storyBlock.textContent).toBe("");

        const taskCard = getByTestId("sprint-task-T-529.02");
        expect(taskCard.textContent).toContain("T-529.02");
        expect(taskCard.textContent).toContain("add endpoint to POST labels");
        expect(queryByTestId("sprint-story-status-S-529")).toBeNull();
    });

    it("switches between blank story block and task cards when tasks are added or removed", () => {
        const baseStory = makeBacklogItem({
            id: "story-173",
            friendlyId: "S-173",
            status: "In Progress",
            tasks: []
        });

        const { rerender, queryByTestId } = render(<SprintBoard backlogItems={[baseStory]} />);
        expect(queryByTestId("sprint-story-status-S-173")).toBeTruthy();
        expect(queryByTestId("sprint-task-S-173.01")).toBeNull();

        const storyWithTask = makeBacklogItem({
            ...baseStory,
            tasks: [
                {
                    id: "task-173-1",
                    backlogItemPartId: "part-1",
                    friendlyId: "S-173.01",
                    title: "Implement view",
                    status: "Released",
                    hours: 0.5,
                    startedAt: null,
                    finishedAt: null,
                    createdAt: "2026-12-01T00:00:00Z",
                    updatedAt: "2026-12-01T00:00:00Z"
                }
            ]
        });

        rerender(<SprintBoard backlogItems={[storyWithTask]} />);
        expect(queryByTestId("sprint-story-status-S-173")).toBeNull();
        expect(queryByTestId("sprint-task-S-173.01")).toBeTruthy();

        rerender(<SprintBoard backlogItems={[baseStory]} />);
        expect(queryByTestId("sprint-story-status-S-173")).toBeTruthy();
        expect(queryByTestId("sprint-task-S-173.01")).toBeNull();
    });

    it("allows dragging a taskless story status block to supported swimlanes in its own row", () => {
        const onStoryStatusChange = jest.fn();
        const story = makeBacklogItem({
            id: "story-1",
            backlogItemPartId: "part-1",
            friendlyId: "S-1",
            status: "N",
            tasks: []
        });

        const { getByTestId } = render(<SprintBoard backlogItems={[story]} onStoryStatusChange={onStoryStatusChange} />);
        const storyBlock = getByTestId("sprint-story-status-S-1");
        expect(storyBlock.getAttribute("draggable")).toBe("true");

        const targetTransitions: Array<{ colKey: string; expectedStatus: BacklogItemStatus }> = [
            { colKey: "in_progress", expectedStatus: BacklogItemStatus.InProgress },
            { colKey: "code_review", expectedStatus: BacklogItemStatus.Done },
            { colKey: "testing", expectedStatus: BacklogItemStatus.CodeReviewed },
            { colKey: "accept", expectedStatus: BacklogItemStatus.Tested },
            { colKey: "ready_to_release", expectedStatus: BacklogItemStatus.Accepted },
            { colKey: "released", expectedStatus: BacklogItemStatus.Released }
        ];

        targetTransitions.forEach(({ colKey, expectedStatus }) => {
            fireEvent.dragStart(storyBlock);
            const targetCell = getByTestId(`sprint-cell-part-1-${colKey}`);
            fireEvent.dragOver(targetCell);
            fireEvent.drop(targetCell);
            expect(onStoryStatusChange).toHaveBeenLastCalledWith("part-1", expectedStatus);
        });
        expect(onStoryStatusChange).toHaveBeenCalledTimes(6);
    });

    it("ignores drops onto the same column or onto another story's row", () => {
        const onStoryStatusChange = jest.fn();
        const story1 = makeBacklogItem({
            id: "story-1",
            backlogItemPartId: "part-1",
            friendlyId: "S-1",
            status: "N",
            tasks: []
        });
        const story2 = makeBacklogItem({
            id: "story-2",
            backlogItemPartId: "part-2",
            friendlyId: "S-2",
            status: "P",
            tasks: []
        });

        const { getByTestId } = render(<SprintBoard backlogItems={[story1, story2]} onStoryStatusChange={onStoryStatusChange} />);
        const story1Block = getByTestId("sprint-story-status-S-1");

        // Same column drop
        fireEvent.dragStart(story1Block);
        fireEvent.dragOver(getByTestId("sprint-cell-part-1-not_started"));
        fireEvent.drop(getByTestId("sprint-cell-part-1-not_started"));
        expect(onStoryStatusChange).not.toHaveBeenCalled();

        // Cross-row drop
        fireEvent.dragStart(story1Block);
        fireEvent.dragOver(getByTestId("sprint-cell-part-2-in_progress"));
        fireEvent.drop(getByTestId("sprint-cell-part-2-in_progress"));
        expect(onStoryStatusChange).not.toHaveBeenCalled();
    });

    it("keeps all 7 workflow swimlane headers and cells enabled during drag", () => {
        const onStoryStatusChange = jest.fn();
        const story = makeBacklogItem({
            id: "story-1",
            backlogItemPartId: "part-1",
            friendlyId: "S-1",
            status: "N",
            tasks: []
        });

        const { getByTestId } = render(<SprintBoard backlogItems={[story]} onStoryStatusChange={onStoryStatusChange} />);
        const storyBlock = getByTestId("sprint-story-status-S-1");
        const codeReviewHeader = getByTestId("sprint-column-header-code_review");
        const testingHeader = getByTestId("sprint-column-header-testing");
        const testingCell = getByTestId("sprint-cell-part-1-testing");
        const inProgressHeader = getByTestId("sprint-column-header-in_progress");

        fireEvent.dragStart(storyBlock);

        expect(testingHeader.getAttribute("aria-disabled")).toBeNull();
        expect(testingCell.getAttribute("aria-disabled")).toBeNull();
        expect(codeReviewHeader.getAttribute("aria-disabled")).toBeNull();
        expect(inProgressHeader.getAttribute("aria-disabled")).toBeNull();

        fireEvent.dragEnd(storyBlock);
        expect(testingCell.getAttribute("aria-disabled")).toBeNull();
    });

    it("keeps task cards non-draggable and does not trigger swimlane dimming", () => {
        const onStoryStatusChange = jest.fn();
        const taskedStory = makeBacklogItem({
            id: "story-529",
            backlogItemPartId: "part-529",
            friendlyId: "S-529",
            status: "P",
            tasks: [
                {
                    id: "task-1",
                    backlogItemPartId: "part-529",
                    friendlyId: "T-529.02",
                    title: "add endpoint to POST labels",
                    status: "P",
                    hours: 1,
                    startedAt: null,
                    finishedAt: null,
                    createdAt: "2026-12-01T00:00:00Z",
                    updatedAt: "2026-12-01T00:00:00Z"
                }
            ]
        });

        const { getByTestId } = render(<SprintBoard backlogItems={[taskedStory]} onStoryStatusChange={onStoryStatusChange} />);
        const taskCard = getByTestId("sprint-task-T-529.02");
        expect(taskCard.getAttribute("draggable")).toBeNull();

        fireEvent.dragStart(taskCard);
        expect(getByTestId("sprint-column-header-code_review").getAttribute("aria-disabled")).toBeNull();
        expect(onStoryStatusChange).not.toHaveBeenCalled();
    });

    it("renders numbered bullets outside the backlog item header bar and aligns column headers with a gutter spacer", () => {
        const story1 = makeBacklogItem({
            id: "story-1",
            backlogItemPartId: "part-1",
            friendlyId: "S-531",
            status: "Accept",
            tasks: []
        });
        const story2 = makeBacklogItem({
            id: "story-2",
            backlogItemPartId: "part-2",
            friendlyId: "S-530",
            status: "Testing",
            tasks: []
        });

        const { getByTestId } = render(<SprintBoard backlogItems={[story1, story2]} />);

        expect(getByTestId("sprint-column-header-gutter")).toBeTruthy();

        const badge1 = getByTestId("sprint-rank-badge-part-1");
        const header1 = getByTestId("sprint-backlog-header-part-1");
        const row1 = getByTestId("sprint-backlog-row-part-1");
        expect(badge1.textContent).toBe("1");
        expect(row1.contains(badge1)).toBe(true);
        expect(header1.contains(badge1)).toBe(false);

        const badge2 = getByTestId("sprint-rank-badge-part-2");
        const header2 = getByTestId("sprint-backlog-header-part-2");
        expect(badge2.textContent).toBe("2");
        expect(header2.contains(badge2)).toBe(false);
    });

    it("expands items with tasks by default, toggles to a draggable story box when collapsed, and isolates sibling rows", () => {
        const onStoryStatusChange = jest.fn();
        const taskedStory1 = makeBacklogItem({
            id: "story-529",
            backlogItemPartId: "part-529",
            friendlyId: "S-529",
            status: "In Progress",
            tasks: [
                {
                    id: "task-529-1",
                    backlogItemPartId: "part-529",
                    friendlyId: "T-529.01",
                    title: "create toggle",
                    status: "Released",
                    hours: 0.25,
                    startedAt: null,
                    finishedAt: null,
                    createdAt: "2026-12-01T00:00:00Z",
                    updatedAt: "2026-12-01T00:00:00Z"
                },
                {
                    id: "task-529-2",
                    backlogItemPartId: "part-529",
                    friendlyId: "T-529.02",
                    title: "add endpoint",
                    status: "In Progress",
                    hours: 1,
                    startedAt: null,
                    finishedAt: null,
                    createdAt: "2026-12-01T00:00:00Z",
                    updatedAt: "2026-12-01T00:00:00Z"
                }
            ]
        });
        const singleTaskStory = makeBacklogItem({
            id: "story-530",
            backlogItemPartId: "part-530",
            friendlyId: "S-530",
            status: "Accept",
            tasks: [
                {
                    id: "task-530-1",
                    backlogItemPartId: "part-530",
                    friendlyId: "T-530.01",
                    title: "single task",
                    status: "Testing",
                    hours: 1,
                    startedAt: null,
                    finishedAt: null,
                    createdAt: "2026-12-01T00:00:00Z",
                    updatedAt: "2026-12-01T00:00:00Z"
                }
            ]
        });

        const { getByTestId, queryByTestId } = render(
            <SprintBoard
                backlogItems={[taskedStory1, singleTaskStory]}
                teamMembers={[{ id: "member-1", displayName: "Alex Dev", initials: "AD", avatarUrl: null }]}
                onStoryStatusChange={onStoryStatusChange}
            />
        );

        const toggle1 = getByTestId("sprint-expand-toggle-part-529") as HTMLButtonElement;
        const toggle2 = getByTestId("sprint-expand-toggle-part-530") as HTMLButtonElement;

        // Default expanded state with native button semantics and inward arrows + minus icon
        expect(toggle1.tagName).toBe("BUTTON");
        expect(toggle1.type).toBe("button");
        expect(toggle1.getAttribute("aria-expanded")).toBe("true");
        expect(toggle1.getAttribute("data-state")).toBe("expanded");
        expect(toggle1.querySelector('[data-icon="minus"]')).toBeTruthy();
        expect(toggle1.querySelector('[data-icon="plus"]')).toBeNull();
        const expandedArrows = Array.from(toggle1.querySelectorAll("[data-arrow]")).map((el) => el.getAttribute("data-arrow"));
        expect(expandedArrows).toEqual(["down", "up"]);

        expect(queryByTestId("sprint-task-T-529.01")).toBeTruthy();
        expect(queryByTestId("sprint-task-T-529.02")).toBeTruthy();
        expect(queryByTestId("sprint-story-status-S-529")).toBeNull();
        expect(queryByTestId("sprint-task-T-530.01")).toBeTruthy();

        // Collapse first story: task cards hidden, story box shown, outward arrows + plus icon
        fireEvent.click(toggle1);
        expect(toggle1.getAttribute("aria-expanded")).toBe("false");
        expect(toggle1.getAttribute("data-state")).toBe("collapsed");
        expect(toggle1.querySelector('[data-icon="plus"]')).toBeTruthy();
        expect(toggle1.querySelector('[data-icon="minus"]')).toBeNull();
        const collapsedArrows = Array.from(toggle1.querySelectorAll("[data-arrow]")).map((el) => el.getAttribute("data-arrow"));
        expect(collapsedArrows).toEqual(["up", "down"]);

        expect(queryByTestId("sprint-task-T-529.01")).toBeNull();
        expect(queryByTestId("sprint-task-T-529.02")).toBeNull();
        const collapsedStoryBox = getByTestId("sprint-story-status-S-529");
        expect(collapsedStoryBox.getAttribute("draggable")).toBe("true");

        // Sibling single-task story remains expanded
        expect(toggle2.getAttribute("aria-expanded")).toBe("true");
        expect(queryByTestId("sprint-task-T-530.01")).toBeTruthy();
        expect(queryByTestId("sprint-story-status-S-530")).toBeNull();

        // Dragging collapsed story box updates status via onStoryStatusChange (including dragLeave cleanup)
        fireEvent.dragStart(collapsedStoryBox);
        const testingCell = getByTestId("sprint-cell-part-529-testing");
        fireEvent.dragOver(testingCell);
        fireEvent.dragLeave(testingCell);
        const acceptCell = getByTestId("sprint-cell-part-529-accept");
        fireEvent.dragOver(acceptCell);
        fireEvent.drop(acceptCell);
        expect(onStoryStatusChange).toHaveBeenCalledWith("part-529", BacklogItemStatus.Tested);

        // Re-expand first story (including keyboard-focusable native button activation)
        toggle1.focus();
        expect(document.activeElement).toBe(toggle1);
        fireEvent.click(toggle1);
        expect(toggle1.getAttribute("aria-expanded")).toBe("true");
        expect(queryByTestId("sprint-story-status-S-529")).toBeNull();
        expect(queryByTestId("sprint-task-T-529.01")).toBeTruthy();
        expect(queryByTestId("sprint-task-T-529.02")).toBeTruthy();
    });

    it("renders a non-interactive gray dashed line without arrows or toggle button for taskless items and transitions when tasks change", () => {
        const tasklessStory = makeBacklogItem({
            id: "story-531",
            backlogItemPartId: "part-531",
            friendlyId: "S-531",
            status: "Accept",
            tasks: []
        });

        const { getByTestId, queryByTestId, rerender } = render(<SprintBoard backlogItems={[tasklessStory]} />);

        expect(queryByTestId("sprint-expand-toggle-part-531")).toBeNull();
        const disabledLine = getByTestId("sprint-dashed-line-disabled-part-531");
        expect(disabledLine.getAttribute("aria-hidden")).toBe("true");
        expect(disabledLine.querySelector("[data-arrow]")).toBeNull();
        expect(disabledLine.querySelector("[data-icon]")).toBeNull();

        // Clicking the gray dashed line does nothing
        fireEvent.click(disabledLine);
        expect(queryByTestId("sprint-story-status-S-531")).toBeTruthy();

        // Adding a task transitions to the active expand/collapse toggle in expanded state
        const withTask = makeBacklogItem({
            ...tasklessStory,
            tasks: [
                {
                    id: "task-531-1",
                    backlogItemPartId: "part-531",
                    friendlyId: "T-531.01",
                    title: "new task",
                    status: "In Progress",
                    hours: 1,
                    startedAt: null,
                    finishedAt: null,
                    createdAt: "2026-12-01T00:00:00Z",
                    updatedAt: "2026-12-01T00:00:00Z"
                }
            ]
        });
        rerender(<SprintBoard backlogItems={[withTask]} />);
        expect(queryByTestId("sprint-dashed-line-disabled-part-531")).toBeNull();
        expect(getByTestId("sprint-expand-toggle-part-531").getAttribute("aria-expanded")).toBe("true");

        // Removing tasks transitions back to the disabled gray dashed line
        rerender(<SprintBoard backlogItems={[tasklessStory]} />);
        expect(queryByTestId("sprint-expand-toggle-part-531")).toBeNull();
        expect(getByTestId("sprint-dashed-line-disabled-part-531")).toBeTruthy();
    });

    it("renders StoryIcon/IssueIcon and role phrase in backlog headers and TaskIcon in task card headers", () => {
        const story = makeBacklogItem({
            id: "story-529",
            backlogItemPartId: "part-529",
            friendlyId: "S-529",
            type: "story",
            rolePhrase: "As a developer",
            storyPhrase: "use the v3 API",
            reasonPhrase: "",
            status: "In Progress",
            tasks: [
                {
                    id: "task-529-1",
                    backlogItemPartId: "part-529",
                    friendlyId: "T-529.01",
                    title: "create a toggle",
                    status: "Released",
                    hours: 0.25,
                    startedAt: null,
                    finishedAt: null,
                    createdAt: "2026-12-01T00:00:00Z",
                    updatedAt: "2026-12-01T00:00:00Z"
                }
            ]
        });
        const issue = makeBacklogItem({
            id: "issue-76",
            backlogItemPartId: "part-76",
            friendlyId: "I-76",
            type: "issue",
            rolePhrase: null,
            storyPhrase: "fix post-processing workflow",
            reasonPhrase: "",
            status: "Released",
            tasks: []
        });

        const { getByTestId, queryByTestId } = render(<SprintBoard backlogItems={[story, issue]} />);

        const storyIcon = getByTestId("sprint-item-icon-part-529");
        expect(storyIcon.getAttribute("data-item-type")).toBe("story");
        expect(storyIcon.querySelector("svg")).toBeTruthy();

        const rolePhrase = getByTestId("sprint-role-phrase-part-529");
        expect(rolePhrase.textContent).toBe("As a developer, ");
        expect(queryByTestId("sprint-reason-phrase-part-529")).toBeNull();

        const issueIcon = getByTestId("sprint-item-icon-part-76");
        expect(issueIcon.getAttribute("data-item-type")).toBe("issue");
        expect(issueIcon.querySelector("svg")).toBeTruthy();
        expect(queryByTestId("sprint-role-phrase-part-76")).toBeNull();
        expect(queryByTestId("sprint-reason-phrase-part-76")).toBeNull();

        const taskCard = getByTestId("sprint-task-T-529.01");
        const taskIcon = taskCard.querySelector('[data-testid="sprint-task-icon"]');
        expect(taskIcon?.querySelector("svg")).toBeTruthy();
        expect(taskCard.textContent).toContain("15 MINS");
    });

    it("renders reason phrase separated with a comma using the same style class as role phrase", () => {
        const story = makeBacklogItem({
            id: "story-177",
            backlogItemPartId: "part-177",
            friendlyId: "S-177",
            type: "story",
            rolePhrase: "As a user",
            storyPhrase: "I can see milestones as delineating markers in the backlog",
            reasonPhrase: "so that there's less visual clutter",
            status: "In Progress",
            tasks: []
        });

        const { getByTestId } = render(<SprintBoard backlogItems={[story]} />);

        const rolePhrase = getByTestId("sprint-role-phrase-part-177");
        const reasonPhrase = getByTestId("sprint-reason-phrase-part-177");
        expect(rolePhrase.textContent).toBe("As a user, ");
        expect(reasonPhrase.textContent).toBe(", so that there's less visual clutter");
        expect(reasonPhrase.className).toBe(rolePhrase.className);
    });
});
