// code under test
import {
    computeMilestoneMarkers,
    computeValidMarkerDropRange,
    computeMilestoneMarkerDropUpdates
} from "../milestoneMarkerUtils";
import { Source } from "../../../../../reducers/enums";

describe("milestoneMarkerUtils", () => {
    const catalog = [
        { id: "m-beta", name: "Beta" },
        { id: "m-rc", name: "Release Candidate" }
    ];

    const mkItem = (id: string, milestoneId: string | null = null, milestoneText: string | null = null, source = Source.Loaded) => ({
        id,
        source,
        milestoneId,
        milestoneText
    });

    describe("computeMilestoneMarkers", () => {
        it("returns empty array when no items have a milestone", () => {
            const items = [mkItem("1"), mkItem("2")];
            expect(computeMilestoneMarkers(items, catalog)).toEqual([]);
        });

        it("places a single marker immediately after the last item with that milestone", () => {
            const items = [
                mkItem("1", "m-rc", "Release Candidate"),
                mkItem("2", "m-rc", "Release Candidate"),
                mkItem("3")
            ];
            expect(computeMilestoneMarkers(items, catalog)).toEqual([
                {
                    milestoneId: "m-rc",
                    milestoneName: "Release Candidate",
                    afterItemIndex: 1,
                    afterItemId: "2"
                }
            ]);
        });

        it("handles non-contiguous items sharing a milestone by placing marker after the last one", () => {
            const items = [
                mkItem("1", "m-rc", "Release Candidate"),
                mkItem("2"),
                mkItem("3", "m-rc", "Release Candidate"),
                mkItem("4")
            ];
            expect(computeMilestoneMarkers(items, catalog)).toEqual([
                {
                    milestoneId: "m-rc",
                    milestoneName: "Release Candidate",
                    afterItemIndex: 2,
                    afterItemId: "3"
                }
            ]);
        });

        it("derives separate markers for multiple distinct milestones in backlog order", () => {
            const items = [
                mkItem("1", "m-beta", "Beta"),
                mkItem("2", "m-beta", "Beta"),
                mkItem("3", "m-rc", "Release Candidate"),
                mkItem("4", "m-rc", "Release Candidate")
            ];
            expect(computeMilestoneMarkers(items, catalog)).toEqual([
                {
                    milestoneId: "m-beta",
                    milestoneName: "Beta",
                    afterItemIndex: 1,
                    afterItemId: "2"
                },
                {
                    milestoneId: "m-rc",
                    milestoneName: "Release Candidate",
                    afterItemIndex: 3,
                    afterItemId: "4"
                }
            ]);
        });

        it("ignores Pushed (non-rendered) items when computing marker indices", () => {
            const items = [
                mkItem("1", "m-rc", "Release Candidate"),
                mkItem("2", "m-rc", "Release Candidate", Source.Pushed),
                mkItem("3")
            ];
            expect(computeMilestoneMarkers(items, catalog)).toEqual([
                {
                    milestoneId: "m-rc",
                    milestoneName: "Release Candidate",
                    afterItemIndex: 0,
                    afterItemId: "1"
                }
            ]);
        });
    });

    describe("computeValidMarkerDropRange", () => {
        it("never allows dropping above item 0 (minSlotIndex >= 0)", () => {
            const items = [
                mkItem("1", "m-rc", "Release Candidate"),
                mkItem("2", "m-rc", "Release Candidate"),
                mkItem("3")
            ];
            expect(computeValidMarkerDropRange(items, "m-rc")).toEqual({
                milestoneId: "m-rc",
                fromSlotIndex: 1,
                minSlotIndex: 0,
                maxSlotIndex: 2
            });
        });

        it("prevents downward drops past items belonging to a different milestone", () => {
            const items = [
                mkItem("1", "m-beta", "Beta"),
                mkItem("2"),
                mkItem("3", "m-rc", "Release Candidate"),
                mkItem("4")
            ];
            expect(computeValidMarkerDropRange(items, "m-beta")).toEqual({
                milestoneId: "m-beta",
                fromSlotIndex: 0,
                minSlotIndex: 0,
                maxSlotIndex: 1
            });
        });

        it("prevents upward drops past items belonging to a different milestone", () => {
            const items = [
                mkItem("1", "m-beta", "Beta"),
                mkItem("2"),
                mkItem("3", "m-rc", "Release Candidate"),
                mkItem("4", "m-rc", "Release Candidate")
            ];
            // RC can move up to slot 1 (anchoring unassigned item 2), but NOT to slot 0 (which would collide with Beta on item 1)
            expect(computeValidMarkerDropRange(items, "m-rc")).toEqual({
                milestoneId: "m-rc",
                fromSlotIndex: 3,
                minSlotIndex: 1,
                maxSlotIndex: 3
            });
        });

        it("stops upward scan immediately when another milestone item lies directly above", () => {
            const items = [
                mkItem("1", "m-beta", "Beta"),
                mkItem("2", "m-rc", "Release Candidate"),
                mkItem("3", "m-rc", "Release Candidate")
            ];
            expect(computeValidMarkerDropRange(items, "m-rc")).toEqual({
                milestoneId: "m-rc",
                fromSlotIndex: 2,
                minSlotIndex: 1,
                maxSlotIndex: 2
            });
        });
    });

    describe("computeMilestoneMarkerDropUpdates", () => {
        it("assigns milestone only to items in the downward drag range (leaving gaps above untouched)", () => {
            const items = [
                mkItem("1", "m-rc", "Release Candidate"),
                mkItem("2"), // gap above marker — must remain untouched!
                mkItem("3", "m-rc", "Release Candidate"),
                mkItem("4"),
                mkItem("5"),
                mkItem("6")
            ];
            const updates = computeMilestoneMarkerDropUpdates(items, "m-rc", "Release Candidate", 2, 4);
            expect(updates).toEqual([
                {
                    backlogItemId: "4",
                    previousMilestoneId: null,
                    previousMilestoneName: null,
                    nextMilestoneId: "m-rc",
                    nextMilestoneName: "Release Candidate"
                },
                {
                    backlogItemId: "5",
                    previousMilestoneId: null,
                    previousMilestoneName: null,
                    nextMilestoneId: "m-rc",
                    nextMilestoneName: "Release Candidate"
                }
            ]);
        });

        it("rejects downward drops past another milestone (returns empty updates)", () => {
            const items = [
                mkItem("1", "m-beta", "Beta"),
                mkItem("2"),
                mkItem("3", "m-rc", "Release Candidate")
            ];
            expect(computeMilestoneMarkerDropUpdates(items, "m-beta", "Beta", 0, 2)).toEqual([]);
        });

        it("clears matching milestone on items in the upward drag range while preserving items above", () => {
            const items = [
                mkItem("1", "m-rc", "Release Candidate"),
                mkItem("2", "m-rc", "Release Candidate"),
                mkItem("3", "m-rc", "Release Candidate"),
                mkItem("4", "m-rc", "Release Candidate")
            ];
            const updates = computeMilestoneMarkerDropUpdates(items, "m-rc", "Release Candidate", 3, 1);
            expect(updates).toEqual([
                {
                    backlogItemId: "3",
                    previousMilestoneId: "m-rc",
                    previousMilestoneName: "Release Candidate",
                    nextMilestoneId: null,
                    nextMilestoneName: null
                },
                {
                    backlogItemId: "4",
                    previousMilestoneId: "m-rc",
                    previousMilestoneName: "Release Candidate",
                    nextMilestoneId: null,
                    nextMilestoneName: null
                }
            ]);
        });

        it("anchors the item immediately above the marker when dragged upward above the first item of that milestone", () => {
            const items = [
                mkItem("1"),
                mkItem("2", "m-rc", "Release Candidate"),
                mkItem("3", "m-rc", "Release Candidate")
            ];
            const updates = computeMilestoneMarkerDropUpdates(items, "m-rc", "Release Candidate", 2, 0);
            expect(updates).toEqual([
                {
                    backlogItemId: "1",
                    previousMilestoneId: null,
                    previousMilestoneName: null,
                    nextMilestoneId: "m-rc",
                    nextMilestoneName: "Release Candidate"
                },
                {
                    backlogItemId: "2",
                    previousMilestoneId: "m-rc",
                    previousMilestoneName: "Release Candidate",
                    nextMilestoneId: null,
                    nextMilestoneName: null
                },
                {
                    backlogItemId: "3",
                    previousMilestoneId: "m-rc",
                    previousMilestoneName: "Release Candidate",
                    nextMilestoneId: null,
                    nextMilestoneName: null
                }
            ]);
        });

        it("rejects dropping above the top item (slot -1) and returns empty updates", () => {
            const items = [
                mkItem("1", "m-rc", "Release Candidate"),
                mkItem("2", "m-rc", "Release Candidate")
            ];
            expect(computeMilestoneMarkerDropUpdates(items, "m-rc", "Release Candidate", 1, -1)).toEqual([]);
        });

        it("returns empty updates on no-op drop (same slot)", () => {
            const items = [
                mkItem("1", "m-rc", "Release Candidate"),
                mkItem("2")
            ];
            expect(computeMilestoneMarkerDropUpdates(items, "m-rc", "Release Candidate", 0, 0)).toEqual([]);
        });
    });
});
