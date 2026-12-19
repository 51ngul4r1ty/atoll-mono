// test related
import "jest";

// code under test
import { backlogItemsReducer } from "../backlogItems/backlogItemsReducer";

// actions
import * as ActionTypes from "../../actions/actionTypes";
import { moveMilestoneMarker, selectProductBacklogItem, unselectProductBacklogItem } from "../../actions/backlogItemActions";

describe("Backlog Items Reducer", () => {
    describe("action SELECT_PRODUCT_BACKLOG_ITEM", () => {
        it("should handle empty array correctly", () => {
            const itemId = "item1";
            const result = backlogItemsReducer(undefined, selectProductBacklogItem(itemId));
            expect(result.selectedItemIds).toHaveLength(1);
            expect(result.selectedItemIds[0]).toEqual("item1");
        });
        it("should handle duplicate item add correctly", () => {
            const itemId = "item1";
            const state = backlogItemsReducer(undefined, selectProductBacklogItem(itemId));
            const result = backlogItemsReducer(state, selectProductBacklogItem(itemId));
            expect(result.selectedItemIds).toHaveLength(1);
            expect(result.selectedItemIds[0]).toEqual("item1");
        });
    });
    describe("action UNSELECT_PRODUCT_BACKLOG_ITEM", () => {
        it("should handle empty array correctly", () => {
            const itemId = "item1";
            backlogItemsReducer(undefined, selectProductBacklogItem(itemId));
            const result = backlogItemsReducer(undefined, unselectProductBacklogItem(itemId));
            expect(result.selectedItemIds).toHaveLength(0);
        });
    });
    describe("milestone marker bulk update and rollback", () => {
        const makeStateWithItems = () => {
            const base = backlogItemsReducer(undefined, { type: "@@INIT" } as any);
            const item1: any = { id: "item-1", milestoneId: "m-rc", milestoneText: "Release Candidate" };
            const item2: any = { id: "item-2", milestoneId: null, milestoneText: null };
            return {
                ...base,
                items: [{ ...item1 }, { ...item2 }],
                allItems: [{ ...item1 }, { ...item2 }],
                addedItems: []
            };
        };

        it("optimistically applies MOVE_MILESTONE_MARKER updates across items and allItems", () => {
            const initialState = makeStateWithItems();
            const action = moveMilestoneMarker("m-rc", [
                {
                    backlogItemId: "item-2",
                    previousMilestoneId: null,
                    previousMilestoneName: null,
                    nextMilestoneId: "m-rc",
                    nextMilestoneName: "Release Candidate"
                }
            ]);

            const nextState = backlogItemsReducer(initialState, action);

            expect(nextState.items[1].milestoneId).toBe("m-rc");
            expect(nextState.items[1].milestoneText).toBe("Release Candidate");
            expect(nextState.allItems[1].milestoneId).toBe("m-rc");
            expect(nextState.allItems[1].milestoneText).toBe("Release Candidate");
            expect(nextState.allItems[0].milestoneId).toBe("m-rc");
        });

        it("rolls back affected items on API_PUT_BACKLOG_ITEMS_MILESTONES_BULK_FAILURE", () => {
            const updates = [
                {
                    backlogItemId: "item-2",
                    previousMilestoneId: null,
                    previousMilestoneName: null,
                    nextMilestoneId: "m-rc",
                    nextMilestoneName: "Release Candidate"
                }
            ];
            const optimisticState = backlogItemsReducer(makeStateWithItems(), moveMilestoneMarker("m-rc", updates));
            expect(optimisticState.allItems[1].milestoneId).toBe("m-rc");

            const rolledBackState = backlogItemsReducer(optimisticState, {
                type: ActionTypes.API_PUT_BACKLOG_ITEMS_MILESTONES_BULK_FAILURE,
                meta: {
                    passthrough: {
                        milestoneId: "m-rc",
                        updates
                    }
                }
            } as any);

            expect(rolledBackState.items[1].milestoneId).toBeNull();
            expect(rolledBackState.items[1].milestoneText).toBeNull();
            expect(rolledBackState.allItems[1].milestoneId).toBeNull();
            expect(rolledBackState.allItems[1].milestoneText).toBeNull();
        });
    });
});
