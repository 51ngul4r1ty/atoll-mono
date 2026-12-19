// externals
import * as React from "react";
import { render } from "@testing-library/react";

// code under test
import { MilestoneMarker } from "../MilestoneMarker";

describe("MilestoneMarker", () => {
    it("renders uppercase MILESTONE label flanked by two pin icons and left/right drag handles when draggable", () => {
        const { container, getByText, getByTestId } = render(
            <MilestoneMarker milestoneId="m-1" milestoneName="Release Candidate" isDraggable />
        );

        expect(getByText("MILESTONE: RELEASE CANDIDATE")).toBeTruthy();
        const root = getByTestId("milestone-marker-m-1");
        expect(root.getAttribute("data-class")).toBe("milestone-marker");
        expect(root.getAttribute("data-milestone-id")).toBe("m-1");

        const dragButtons = container.querySelectorAll('[data-class="drag-button"]');
        expect(dragButtons.length).toBe(2);
        expect(getByTestId("milestone-marker-drag-left-m-1")).toBeTruthy();
        expect(getByTestId("milestone-marker-drag-right-m-1")).toBeTruthy();

        const pinIcons = container.querySelectorAll('svg[aria-hidden="true"]');
        expect(pinIcons.length).toBe(2);
    });

    it("omits drag handles when not draggable (View mode)", () => {
        const { container, getByText } = render(
            <MilestoneMarker milestoneId="m-1" milestoneName="Beta" isDraggable={false} />
        );

        expect(getByText("MILESTONE: BETA")).toBeTruthy();
        const dragButtons = container.querySelectorAll('[data-class="drag-button"]');
        expect(dragButtons.length).toBe(0);
    });

    it("renders floating overlay styles when offsetTop and width are provided", () => {
        const { getByTestId } = render(
            <MilestoneMarker milestoneId="m-1" milestoneName="Release Candidate" isDraggable offsetTop={120} width={800} />
        );

        const overlay = getByTestId("milestone-marker-overlay-m-1");
        expect(overlay.style.top).toBe("120px");
        expect(overlay.style.width).toBe("800px");
    });

    it("renders placeholder marker without drag buttons", () => {
        const { container, getByTestId } = render(
            <MilestoneMarker milestoneId="m-1" milestoneName="Release Candidate" isDraggable isPlaceholder />
        );

        const placeholder = getByTestId("milestone-marker-placeholder-m-1");
        expect(placeholder.getAttribute("data-class")).toBe("milestone-marker-placeholder");
        expect(container.querySelectorAll('[data-class="drag-button"]').length).toBe(0);
    });
});
