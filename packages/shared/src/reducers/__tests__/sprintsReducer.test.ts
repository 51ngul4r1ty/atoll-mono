// test related
import "jest";

// externals
import produce from "immer";

// utils
import { DateOnly } from "../../types/dateTypes";

// consts/enums
import { Source } from "../enums";
import * as ActionTypes from "../../actions/actionTypes";
import { BacklogItemStatus } from "../../types/backlogItemEnums";

// interfaces/types
import type { SprintsState } from "../sprints/sprintsReducer";

// consts/enums
import { sprintsReducer, sprintsReducerInitialState } from "../sprints/sprintsReducer";

// code under test
import { rebuildAllItems } from "../sprints/sprintsReducerHelper";

// test utils
import { buildSprintForTesting } from "../../__tests__/objectBuilders";

describe("Sprints Reducer", () => {
    describe("rebuildAllItems", () => {
        it("builds an empty list when nothing has been loaded yet", () => {
            let sprintsState: SprintsState;
            {
                // arrange
                sprintsState = produce(sprintsReducerInitialState, (draft) => {
                    {
                        // act
                        rebuildAllItems(draft);
                    }
                });
            }
            {
                // assert
                expect(sprintsState.allItems).toStrictEqual([]);
            }
        });
        it("builds a sorted list of sprints after a new sprint is added", () => {
            let newState: SprintsState;
            let sprintsState: SprintsState;
            let buildSprint1: { () };
            let buildSprint2: { () };
            {
                // arrange
                buildSprint1 = () => buildSprintForTesting(1, new DateOnly(2021, 5, 4));
                buildSprint2 = () => buildSprintForTesting(1, new DateOnly(2021, 5, 18));
                newState = {
                    ...sprintsReducerInitialState,
                    items: [buildSprint1()],
                    addedItems: [buildSprint2()]
                };
            }
            {
                // act
                sprintsState = produce(newState, (draft) => {
                    rebuildAllItems(draft);
                });
            }
            {
                // assert
                const expectedSprint1 = { ...buildSprint1(), source: Source.Loaded, saved: true };
                const expectedSprint2 = { ...buildSprint2(), source: Source.Added };
                expect(sprintsState.allItems).toStrictEqual([expectedSprint1, expectedSprint2]);
            }
        });
    });

    describe("sprintView story status optimistic update and rollback", () => {
        const stateWithSprintView: SprintsState = {
            ...sprintsReducerInitialState,
            sprintView: {
                loading: false,
                error: null,
                statusUpdateError: null,
                previousStatusByPartId: {},
                focusedMemberId: null,
                data: {
                    project: { id: "proj-1", name: "Halo" },
                    sprint: null,
                    sprints: [],
                    emptyReason: null,
                    sprintBacklogItems: [
                        {
                            id: "story-1",
                            backlogItemPartId: "part-1",
                            friendlyId: "S-1",
                            type: "story",
                            rolePhrase: "As a user",
                            storyPhrase: "drag story",
                            reasonPhrase: "to update status",
                            estimate: 3,
                            displayindex: 0,
                            status: "N",
                            tasks: []
                        }
                    ]
                }
            }
        };

        it("optimistically updates story status on request and clears previous status on success", () => {
            const afterRequest = sprintsReducer(stateWithSprintView, {
                type: ActionTypes.API_PATCH_BACKLOG_ITEM_REQUEST,
                meta: {
                    actionParams: {
                        sprintId: "sprint-1",
                        backlogItemPartId: "part-1",
                        status: BacklogItemStatus.InProgress
                    }
                }
            } as any);

            expect(afterRequest.sprintView.data?.sprintBacklogItems[0].status).toBe("P");
            expect(afterRequest.sprintView.previousStatusByPartId["part-1"]).toBe("N");
            expect(afterRequest.sprintView.statusUpdateError).toBeNull();

            const afterSuccess = sprintsReducer(afterRequest, {
                type: ActionTypes.API_PATCH_BACKLOG_ITEM_SUCCESS,
                meta: {
                    actionParams: {
                        sprintId: "sprint-1",
                        backlogItemPartId: "part-1",
                        status: BacklogItemStatus.InProgress
                    }
                }
            } as any);

            expect(afterSuccess.sprintView.data?.sprintBacklogItems[0].status).toBe("P");
            expect(afterSuccess.sprintView.previousStatusByPartId["part-1"]).toBeUndefined();
            expect(afterSuccess.sprintView.statusUpdateError).toBeNull();
        });

        it("reverts story status and sets statusUpdateError on failure", () => {
            const afterRequest = sprintsReducer(stateWithSprintView, {
                type: ActionTypes.API_PATCH_BACKLOG_ITEM_REQUEST,
                meta: {
                    actionParams: {
                        sprintId: "sprint-1",
                        backlogItemPartId: "part-1",
                        status: BacklogItemStatus.Done
                    }
                }
            } as any);

            expect(afterRequest.sprintView.data?.sprintBacklogItems[0].status).toBe("D");

            const afterFailure = sprintsReducer(afterRequest, {
                type: ActionTypes.API_PATCH_BACKLOG_ITEM_FAILURE,
                payload: { message: "Network error" },
                meta: {
                    actionParams: {
                        sprintId: "sprint-1",
                        backlogItemPartId: "part-1",
                        status: BacklogItemStatus.Done
                    }
                }
            } as any);

            expect(afterFailure.sprintView.data?.sprintBacklogItems[0].status).toBe("N");
            expect(afterFailure.sprintView.previousStatusByPartId["part-1"]).toBeUndefined();
            expect(afterFailure.sprintView.statusUpdateError).toBe("Network error");
        });
    });
});
