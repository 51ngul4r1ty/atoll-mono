// externals
import * as React from "react";
import "jest";
import { fireEvent, render, waitFor } from "@testing-library/react";

// code under test
import { SprintPermalinkDialog } from "../SprintPermalinkDialog";
import { SprintViewHeader } from "../SprintViewHeader";
import { SprintView } from "../../../views/SprintView";
import { EditMode } from "../../common/componentEnums";

jest.mock("../../../containers/TopMenuPanelContainer", () => ({
    TopMenuPanelContainer: () => <div data-testid="top-menu-panel" />
}));

jest.mock("../../organisms/SprintBoard", () => ({
    SprintBoard: () => <div data-testid="sprint-board" />
}));

describe("SprintPermalinkDialog", () => {
    it("does not render when closed", () => {
        const { queryByTestId } = render(
            <SprintPermalinkDialog
                isOpen={false}
                permalinkUrl="http://localhost:8500/project/halo/sprint/sprint-27"
                onClose={jest.fn()}
            />
        );
        expect(queryByTestId("sprint-permalink-dialog")).toBeNull();
    });

    it("renders canonical URL and copies to clipboard on Copy click", async () => {
        const writeTextMock = jest.fn().mockResolvedValue(undefined);
        Object.assign(navigator, {
            clipboard: {
                writeText: writeTextMock
            }
        });

        const { getByTestId } = render(
            <SprintPermalinkDialog
                isOpen={true}
                permalinkUrl="http://localhost:8500/project/halo/sprint/sprint-27"
                onClose={jest.fn()}
            />
        );

        const input = getByTestId("sprint-permalink-input") as HTMLInputElement;
        expect(input.value).toBe("http://localhost:8500/project/halo/sprint/sprint-27");
        expect(input.readOnly).toBe(true);

        fireEvent.click(getByTestId("sprint-permalink-copy"));

        await waitFor(() => {
            expect(writeTextMock).toHaveBeenCalledWith("http://localhost:8500/project/halo/sprint/sprint-27");
            expect(getByTestId("sprint-permalink-copy").textContent).toBe("Copied!");
        });
    });

    it("shows manual fallback hint when clipboard fails", async () => {
        Object.assign(navigator, {
            clipboard: {
                writeText: jest.fn().mockRejectedValue(new Error("Denied"))
            }
        });

        const { getByTestId } = render(
            <SprintPermalinkDialog
                isOpen={true}
                permalinkUrl="http://localhost:8500/project/halo/sprint/sprint-27"
                onClose={jest.fn()}
            />
        );

        fireEvent.click(getByTestId("sprint-permalink-copy"));

        await waitFor(() => {
            expect(getByTestId("sprint-permalink-status").textContent).toContain("Clipboard unavailable");
        });
    });

    it("calls onClose on Close button, Escape key, and backdrop click", () => {
        const onClose = jest.fn();
        const { getByTestId } = render(
            <SprintPermalinkDialog
                isOpen={true}
                permalinkUrl="http://localhost:8500/project/halo/sprint/sprint-27"
                onClose={onClose}
            />
        );

        fireEvent.click(getByTestId("sprint-permalink-close"));
        expect(onClose).toHaveBeenCalledTimes(1);

        fireEvent.keyDown(document, { key: "Escape" });
        expect(onClose).toHaveBeenCalledTimes(2);

        fireEvent.click(getByTestId("sprint-permalink-backdrop"));
        expect(onClose).toHaveBeenCalledTimes(3);
    });
});

describe("SprintViewHeader & SprintView permalink integration", () => {
    const sampleSprint = {
        id: "sprint-27-id",
        projectId: "proj-1",
        name: "Sprint 27",
        startdate: "2026-12-01",
        finishdate: "2026-12-14",
        plannedPoints: 10,
        acceptedPoints: 5,
        velocityPoints: 10,
        usedSplitPoints: 0,
        remainingSplitPoints: 0,
        totalPoints: 10,
        archived: false as const,
        createdAt: "2026-12-01",
        updatedAt: "2026-12-01",
        version: 1,
        description: "",
        links: []
    };

    const sampleSprints = [
        {
            id: "sprint-27-id",
            name: "Sprint 27",
            slug: "sprint-27",
            startdate: "2026-12-01",
            finishdate: "2026-12-14",
            status: "InProgress"
        }
    ];

    it("renders Copy Permalink button in SprintViewHeader when handler is provided", () => {
        const onOpenPermalinkDialog = jest.fn();
        const { getByTestId } = render(
            <SprintViewHeader
                projectName="Halo"
                sprint={sampleSprint}
                sprints={sampleSprints}
                onSelectSprint={jest.fn()}
                onOpenPermalinkDialog={onOpenPermalinkDialog}
            />
        );

        fireEvent.click(getByTestId("copy-permalink-button"));
        expect(onOpenPermalinkDialog).toHaveBeenCalledTimes(1);
    });

    it("opens SprintPermalinkDialog with canonical URL from SprintView on /sprint", () => {
        const { getByTestId, queryByTestId } = render(
            <SprintView
                editMode={EditMode.View}
                electronClient={false}
                showWindowTitleBar={true}
                projectDisplayId={null}
                sprintDisplayId={null}
                loading={false}
                error={null}
                sprintViewData={{
                    project: { id: "proj-1", name: "Halo" },
                    sprint: sampleSprint,
                    sprints: sampleSprints,
                    sprintBacklogItems: [],
                    emptyReason: null
                }}
                focusedMemberId={null}
                onLoaded={jest.fn()}
                onLoadDefaultSprint={jest.fn()}
                onSelectSprint={jest.fn()}
                onToggleStandupFocus={jest.fn()}
            />
        );

        expect(queryByTestId("sprint-permalink-dialog")).toBeNull();
        fireEvent.click(getByTestId("copy-permalink-button"));

        const input = getByTestId("sprint-permalink-input") as HTMLInputElement;
        expect(input.value).toBe(`${window.location.origin}/project/halo/sprint/sprint-27`);
    });
});
