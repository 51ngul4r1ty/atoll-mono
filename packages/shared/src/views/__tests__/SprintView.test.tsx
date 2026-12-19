// externals
import * as React from "react";
import "jest";
import { render } from "@testing-library/react";

// code under test
import { SprintView } from "../SprintView";
import { EditMode } from "../../components/common/componentEnums";

jest.mock("../../containers/TopMenuPanelContainer", () => ({
    TopMenuPanelContainer: () => <div data-testid="top-menu-panel" />
}));

jest.mock("../../components/organisms/SprintBoard", () => ({
    SprintBoard: () => <div data-testid="sprint-board" />
}));

describe("SprintView", () => {
    const baseProps = {
        editMode: EditMode.View,
        electronClient: false,
        showWindowTitleBar: true,
        projectDisplayId: "halo",
        sprintDisplayId: "sprint-26",
        loading: false,
        error: null,
        sprintViewData: null,
        focusedMemberId: null,
        onLoaded: jest.fn(),
        onSelectSprint: jest.fn(),
        onToggleStandupFocus: jest.fn()
    };

    beforeEach(() => {
        jest.clearAllMocks();
    });

    it("calls onLoaded when project and sprint route params are present", () => {
        render(<SprintView {...baseProps} />);
        expect(baseProps.onLoaded).toHaveBeenCalledWith("halo", "sprint-26");
    });

    it("renders NO_CURRENT_SPRINT empty state when project has no active sprint", () => {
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
});
