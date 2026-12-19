// externals
import * as React from "react";
import "jest";
import { render } from "@testing-library/react";

// code under test
import { SprintView } from "../SprintView";
import { buildViewInitializationAction } from "../../utils/initializer";
import { apiBffViewsDefaultSprint } from "../../actions/apiBffViewsSprint";
import { EditMode } from "../../components/common/componentEnums";

jest.mock("../../containers/TopMenuPanelContainer", () => ({
    TopMenuPanelContainer: () => <div data-testid="top-menu-panel" />
}));

jest.mock("../../components/organisms/SprintBoard", () => ({
    SprintBoard: () => <div data-testid="sprint-board" />
}));

describe("buildViewInitializationAction", () => {
    it("returns apiBffViewsDefaultSprint for /sprint route", () => {
        const action = buildViewInitializationAction("/sprint");
        expect(action).toEqual(apiBffViewsDefaultSprint());
    });
});

describe("SprintView", () => {
    const baseProps = {
        editMode: EditMode.View,
        electronClient: false,
        showWindowTitleBar: true,
        projectDisplayId: null,
        sprintDisplayId: null,
        loading: false,
        error: null,
        sprintViewData: null,
        focusedMemberId: null,
        onLoaded: jest.fn(),
        onLoadDefaultSprint: jest.fn(),
        onSelectSprint: jest.fn(),
        onToggleStandupFocus: jest.fn()
    };

    beforeEach(() => {
        jest.clearAllMocks();
    });

    it("calls onLoadDefaultSprint when route params are absent (/sprint)", () => {
        render(<SprintView {...baseProps} />);
        expect(baseProps.onLoadDefaultSprint).toHaveBeenCalledTimes(1);
        expect(baseProps.onLoaded).not.toHaveBeenCalled();
    });

    it("renders NO_SELECTED_PROJECT empty state when no project is selected", () => {
        const { getByTestId } = render(
            <SprintView
                {...baseProps}
                sprintViewData={{
                    project: { id: "", name: "" },
                    sprint: null,
                    sprints: [],
                    sprintBacklogItems: [],
                    emptyReason: "NO_SELECTED_PROJECT"
                }}
            />
        );
        expect(getByTestId("sprint-view-empty").textContent).toContain("No project is currently selected");
    });

    it("renders NO_CURRENT_SPRINT empty state when selected project has no active sprint", () => {
        const { getByTestId } = render(
            <SprintView
                {...baseProps}
                sprintViewData={{
                    project: { id: "proj-1", name: "Halo" },
                    sprint: null,
                    sprints: [],
                    sprintBacklogItems: [],
                    emptyReason: "NO_CURRENT_SPRINT"
                }}
            />
        );
        expect(getByTestId("sprint-view-empty").textContent).toContain("No sprint is currently in progress");
    });

    it("renders statusUpdateError alert banner when a story status update fails", () => {
        const { getByTestId } = render(
            <SprintView
                {...baseProps}
                statusUpdateError="Unable to update story status. Please try again."
                sprintViewData={{
                    project: { id: "proj-1", name: "Halo" },
                    sprint: {
                        id: "sprint-1",
                        name: "Sprint 1",
                        startdate: "2026-12-01",
                        finishdate: "2026-12-14",
                        status: "in_progress"
                    } as any,
                    sprints: [],
                    sprintBacklogItems: [],
                    emptyReason: null
                }}
            />
        );
        expect(getByTestId("sprint-status-update-error").textContent).toBe(
            "Unable to update story status. Please try again."
        );
    });
});
