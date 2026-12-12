import "jest";
import type { SprintViewSummaryItem } from "@atoll/api-types";
import { buildSprintProgressWindow, sortSprintsChronologically } from "../sprintProgressUtils";

const makeSprints = (count: number): SprintViewSummaryItem[] =>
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

describe("sortSprintsChronologically", () => {
    it("sorts sprints by startdate ascending without mutating input", () => {
        const sprints = makeSprints(3);
        const reversed = [sprints[2], sprints[0], sprints[1]];
        const sorted = sortSprintsChronologically(reversed);
        expect(sorted.map((s) => s.id)).toEqual(["sprint-1", "sprint-2", "sprint-3"]);
        expect(reversed.map((s) => s.id)).toEqual(["sprint-3", "sprint-1", "sprint-2"]);
    });
});

describe("buildSprintProgressWindow", () => {
    it("returns empty window when sprints array is empty or currentSprintId is not found", () => {
        expect(buildSprintProgressWindow([], "sprint-1")).toEqual({
            items: [],
            showLeftEllipsis: false,
            showRightEllipsis: false
        });
        expect(buildSprintProgressWindow(makeSprints(3), "missing")).toEqual({
            items: [],
            showLeftEllipsis: false,
            showRightEllipsis: false
        });
    });

    it("handles a single sprint with no ellipsis and only current state", () => {
        const result = buildSprintProgressWindow(makeSprints(1), "sprint-1");
        expect(result.showLeftEllipsis).toBe(false);
        expect(result.showRightEllipsis).toBe(false);
        expect(result.items).toHaveLength(1);
        expect(result.items[0].positionState).toBe("current");
    });

    it("shows all sprints for <= 10 sprints with accurate past/current/future states", () => {
        const result = buildSprintProgressWindow(makeSprints(6), "sprint-3");
        expect(result.showLeftEllipsis).toBe(false);
        expect(result.showRightEllipsis).toBe(false);
        expect(result.items.map((item) => item.positionState)).toEqual([
            "past",
            "past",
            "current",
            "future",
            "future",
            "future"
        ]);
    });

    it("shows zero future items when viewing the final sprint", () => {
        const result = buildSprintProgressWindow(makeSprints(5), "sprint-5");
        expect(result.showLeftEllipsis).toBe(false);
        expect(result.showRightEllipsis).toBe(false);
        expect(result.items.map((item) => item.positionState)).toEqual(["past", "past", "past", "past", "current"]);
    });

    it("centers 4 before, current, 5 after when >10 sprints and both sides exceed capacity", () => {
        const result = buildSprintProgressWindow(makeSprints(20), "sprint-10");
        expect(result.items).toHaveLength(10);
        expect(result.showLeftEllipsis).toBe(true);
        expect(result.showRightEllipsis).toBe(true);
        expect(result.items.map((item) => item.sprint.id)).toEqual([
            "sprint-6",
            "sprint-7",
            "sprint-8",
            "sprint-9",
            "sprint-10",
            "sprint-11",
            "sprint-12",
            "sprint-13",
            "sprint-14",
            "sprint-15"
        ]);
        expect(result.items.filter((i) => i.positionState === "past")).toHaveLength(4);
        expect(result.items.filter((i) => i.positionState === "current")).toHaveLength(1);
        expect(result.items.filter((i) => i.positionState === "future")).toHaveLength(5);
    });

    it("clamps to start with no left ellipsis when near the beginning of >10 sprints", () => {
        const result = buildSprintProgressWindow(makeSprints(15), "sprint-2");
        expect(result.items).toHaveLength(10);
        expect(result.showLeftEllipsis).toBe(false);
        expect(result.showRightEllipsis).toBe(true);
        expect(result.items[0].sprint.id).toBe("sprint-1");
        expect(result.items[9].sprint.id).toBe("sprint-10");
        expect(result.items.filter((i) => i.positionState === "past")).toHaveLength(1);
        expect(result.items.filter((i) => i.positionState === "future")).toHaveLength(8);
    });

    it("clamps to end with no right ellipsis when near or at the end of >10 sprints", () => {
        const nearEnd = buildSprintProgressWindow(makeSprints(15), "sprint-12");
        expect(nearEnd.items).toHaveLength(10);
        expect(nearEnd.showLeftEllipsis).toBe(true);
        expect(nearEnd.showRightEllipsis).toBe(false);
        expect(nearEnd.items.filter((i) => i.positionState === "past")).toHaveLength(6);
        expect(nearEnd.items.filter((i) => i.positionState === "future")).toHaveLength(3);

        const atEnd = buildSprintProgressWindow(makeSprints(15), "sprint-15");
        expect(atEnd.items).toHaveLength(10);
        expect(atEnd.showLeftEllipsis).toBe(true);
        expect(atEnd.showRightEllipsis).toBe(false);
        expect(atEnd.items.filter((i) => i.positionState === "past")).toHaveLength(9);
        expect(atEnd.items.filter((i) => i.positionState === "future")).toHaveLength(0);
    });
});
