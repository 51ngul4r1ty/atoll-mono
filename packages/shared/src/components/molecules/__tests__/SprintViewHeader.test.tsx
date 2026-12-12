import * as React from "react";
import "jest";
import { fireEvent, render } from "@testing-library/react";
import type { SprintResourceItem, SprintViewSummaryItem } from "@atoll/api-types";
import { formatDateRange, SprintViewHeader } from "../SprintViewHeader";

const makeSprintSummaries = (count: number): SprintViewSummaryItem[] =>
    Array.from({ length: count }, (_, idx) => {
        const num = idx + 1;
        const month = String(Math.floor(idx / 2) + 1).padStart(2, "0");
        const day = idx % 2 === 0 ? "01" : "15";
        return {
            id: `sprint-${num}`,
            name: `Sprint ${num}`,
            slug: `sprint-${num}`,
            startdate: `2026-${month}-${day}`,
            finishdate: `2026-${month}-${idx % 2 === 0 ? "14" : "28"}`,
            status: "Planned"
        };
    });

const makeSprintResource = (summary: SprintViewSummaryItem): SprintResourceItem => ({
    id: summary.id,
    name: summary.name,
    startdate: summary.startdate,
    finishdate: summary.finishdate,
    projectId: "proj-1",
    archived: false,
    plannedPoints: 10,
    acceptedPoints: 0,
    velocityPoints: 0,
    usedSplitPoints: 0,
    remainingSplitPoints: 0,
    totalPoints: 10,
    createdAt: "2026-01-01T00:00:00.000Z",
    updatedAt: "2026-01-01T00:00:00.000Z",
    version: 1,
    description: "",
    links: []
});

describe("SprintViewHeader timeline progress indicator", () => {
    it("renders dynamic dots and connecting lines for <= 10 sprints with past/current/future states", () => {
        const sprints = makeSprintSummaries(6);
        const { container, queryByTestId, getByTestId } = render(
            <SprintViewHeader projectName="Halo" sprint={makeSprintResource(sprints[2])} sprints={sprints} onSelectSprint={jest.fn()} />
        );

        const dots = container.querySelectorAll('[data-testid^="sprint-timeline-dot-"]');
        expect(dots).toHaveLength(6);
        expect(getByTestId("sprint-timeline-dot-sprint-1").getAttribute("data-state")).toBe("past");
        expect(getByTestId("sprint-timeline-dot-sprint-2").getAttribute("data-state")).toBe("past");
        expect(getByTestId("sprint-timeline-dot-sprint-3").getAttribute("data-state")).toBe("current");
        expect(getByTestId("sprint-timeline-dot-sprint-3").getAttribute("aria-current")).toBe("step");
        expect(getByTestId("sprint-timeline-dot-sprint-4").getAttribute("data-state")).toBe("future");
        expect(queryByTestId("sprint-timeline-left-ellipsis")).toBeNull();
        expect(queryByTestId("sprint-timeline-right-ellipsis")).toBeNull();
    });

    it("renders zero dots or lines after the current sprint when viewing the final sprint", () => {
        const sprints = makeSprintSummaries(4);
        const { container, getByTestId } = render(
            <SprintViewHeader projectName="Halo" sprint={makeSprintResource(sprints[3])} sprints={sprints} onSelectSprint={jest.fn()} />
        );

        const dots = container.querySelectorAll('[data-testid^="sprint-timeline-dot-"]');
        expect(dots).toHaveLength(4);
        expect(getByTestId("sprint-timeline-dot-sprint-4").getAttribute("data-state")).toBe("current");
        expect(container.querySelectorAll('[data-state="future"]')).toHaveLength(0);
        const lines = container.querySelectorAll('[data-testid="sprint-timeline-line"]');
        expect(lines).toHaveLength(3);
    });

    it("displays hover tooltips and switches sprints when clicking a non-current dot", () => {
        const sprints = makeSprintSummaries(5);
        const onSelectSprint = jest.fn();
        const { getByTestId } = render(
            <SprintViewHeader
                projectName="Halo"
                sprint={makeSprintResource(sprints[2])}
                sprints={sprints}
                onSelectSprint={onSelectSprint}
            />
        );

        const pastDot = getByTestId("sprint-timeline-dot-sprint-1");
        expect(pastDot.getAttribute("title")).toBe("Sprint 1");
        expect(pastDot.getAttribute("aria-label")).toBe("Sprint 1");

        fireEvent.click(getByTestId("sprint-timeline-dot-sprint-3"));
        expect(onSelectSprint).not.toHaveBeenCalled();

        fireEvent.click(pastDot);
        expect(onSelectSprint).toHaveBeenCalledTimes(1);
        expect(onSelectSprint).toHaveBeenCalledWith("sprint-1");
    });

    it("caps at 10 dots and renders left/right 3-square ellipsis indicators when > 10 sprints exist", () => {
        const sprints = makeSprintSummaries(20);
        const { container, getByTestId } = render(
            <SprintViewHeader projectName="Halo" sprint={makeSprintResource(sprints[9])} sprints={sprints} onSelectSprint={jest.fn()} />
        );

        const dots = container.querySelectorAll('[data-testid^="sprint-timeline-dot-"]');
        expect(dots).toHaveLength(10);
        expect(getByTestId("sprint-timeline-left-ellipsis").children).toHaveLength(3);
        expect(getByTestId("sprint-timeline-right-ellipsis").children).toHaveLength(3);
    });

    it("renders a link icon button for Copy Permalink with accessible label and click handler", () => {
        const sprints = makeSprintSummaries(3);
        const onOpenPermalinkDialog = jest.fn();
        const { getByTestId } = render(
            <SprintViewHeader
                projectName="Halo"
                sprint={makeSprintResource(sprints[0])}
                sprints={sprints}
                onSelectSprint={jest.fn()}
                onOpenPermalinkDialog={onOpenPermalinkDialog}
            />
        );

        const button = getByTestId("copy-permalink-button");
        expect(button.getAttribute("aria-label")).toBe("Copy Permalink");
        expect(button.getAttribute("title")).toBe("Copy Permalink");
        expect(button.querySelector("svg")).not.toBeNull();
        expect(button.textContent).toBe("");

        fireEvent.click(button);
        expect(onOpenPermalinkDialog).toHaveBeenCalledTimes(1);
    });
});

describe("formatDateRange", () => {
    it("formats same-month ranges compactly with full month name", () => {
        expect(formatDateRange("2026-12-02", "2026-12-15")).toBe("December 2 to 15, 2026");
    });

    it("formats cross-month ranges within the same year", () => {
        expect(formatDateRange("2026-11-18", "2026-12-01")).toBe("November 18 to December 1, 2026");
    });

    it("formats cross-year ranges with both years", () => {
        expect(formatDateRange("2025-12-31", "2026-01-13")).toBe("December 31, 2025 to January 13, 2026");
    });

    it("returns empty string when either date is missing", () => {
        expect(formatDateRange("", "2026-12-15")).toBe("");
        expect(formatDateRange("2026-12-02", "")).toBe("");
    });
});
