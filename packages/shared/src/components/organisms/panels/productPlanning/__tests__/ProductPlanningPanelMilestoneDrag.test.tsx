// externals
import * as React from "react";
import { render, fireEvent } from "@testing-library/react";

// consts/enums
import { EditMode } from "../../../../common/componentEnums";
import { Source } from "../../../../../reducers/enums";
import { BacklogItemStatus } from "../../../../../types/backlogItemEnums";

// interfaces/types
import type { ProductBacklogItemWithSource } from "../../../../../reducers/backlogItems/backlogItemsReducerTypes";

// code under test
import { ProductPlanningPanel } from "../ProductPlanningPanel";

const mockDispatch = jest.fn();
jest.mock("react-redux", () => ({
    useDispatch: () => mockDispatch
}));
jest.mock("react-i18next", () => ({
    withTranslation: () => (Component: any) => {
        Component.defaultProps = { ...Component.defaultProps, t: (k: string) => k };
        return Component;
    }
}));
jest.mock("../../../../molecules/cards/BacklogItemCard", () => {
    const actual = jest.requireActual("../../../../molecules/cards/BacklogItemCard");
    return {
        ...actual,
        BacklogItemCard: (props: any) => (
            <div data-class="backlogitem" data-id={props.internalId}>
                {props.titleText}
            </div>
        )
    };
});

const makeItem = (
    num: number,
    milestoneId: string | null = null,
    milestoneText: string | null = null
): ProductBacklogItemWithSource => ({
    acceptanceCriteria: "",
    notes: "",
    createdAt: new Date(2025, 0, 1),
    estimate: 3,
    externalId: `ext-${num}`,
    friendlyId: `s-${num}`,
    id: `item-${num}`,
    instanceId: null,
    projectId: "proj-1",
    reasonPhrase: null,
    rolePhrase: null,
    saved: true,
    source: Source.Loaded,
    storyPhrase: `Story ${num}`,
    type: "story",
    updatedAt: new Date(2025, 0, 1),
    status: BacklogItemStatus.NotStarted,
    startedAt: null,
    finishedAt: null,
    acceptedAt: null,
    releasedAt: null,
    partIndex: 1,
    storyEstimate: 3,
    totalParts: 1,
    unallocatedParts: 0,
    unallocatedPoints: 0,
    saving: false,
    milestoneId,
    milestoneText
});

describe("ProductPlanningPanel Milestone Marker Drag-and-Drop", () => {
    const milestones = [
        { id: "m-beta", name: "Beta" },
        { id: "m-rc", name: "Release Candidate" }
    ];

    const mockCardGeometry = (container: HTMLElement) => {
        const cards = container.querySelectorAll('[data-class="backlogitem"]');
        cards.forEach((card, idx) => {
            (card as HTMLElement).getBoundingClientRect = () =>
                ({ top: idx * 100, bottom: idx * 100 + 50, left: 0, right: 500, width: 500, height: 50 } as DOMRect);
        });
    };

    it("drags a milestone marker downward and invokes onMoveMilestoneMarker with only the crossed items", () => {
        const items = [
            makeItem(1, "m-rc", "Release Candidate"),
            makeItem(2, null, null),
            makeItem(3, null, null)
        ];
        const onMoveMilestoneMarker = jest.fn();

        const { container, getByTestId } = render(
            <ProductPlanningPanel
                allItems={items}
                busyJoiningUnallocatedParts={false}
                busySplittingStory={false}
                editMode={EditMode.Edit}
                onAddNewBacklogItemForm={() => {}}
                onReorderBacklogItems={() => {}}
                onMoveMilestoneMarker={onMoveMilestoneMarker}
                openedDetailMenuBacklogItemId={null}
                renderMobile={false}
                strictMode={false}
                milestones={milestones}
            />
        );

        mockCardGeometry(container);
        const markerElt = getByTestId("milestone-marker-m-rc");
        markerElt.getBoundingClientRect = () =>
            ({ top: 60, bottom: 90, left: 0, right: 500, width: 500, height: 30 } as DOMRect);

        const leftHandle = getByTestId("milestone-marker-drag-left-m-rc");
        const panel = container.firstChild as HTMLElement;

        // Drag from y=70 down by +110px (documentTop 60 -> 170 => slot 1, right after item 2)
        fireEvent.mouseDown(leftHandle, { clientY: 70 });
        fireEvent.mouseMove(panel, { clientY: 180 });
        fireEvent.mouseUp(panel);

        expect(onMoveMilestoneMarker).toHaveBeenCalledTimes(1);
        expect(onMoveMilestoneMarker).toHaveBeenCalledWith("m-rc", [
            {
                backlogItemId: "item-2",
                previousMilestoneId: null,
                previousMilestoneName: null,
                nextMilestoneId: "m-rc",
                nextMilestoneName: "Release Candidate"
            }
        ]);
    });

    it("drags a milestone marker upward above the first item of that milestone and anchors the item above", () => {
        const items = [
            makeItem(1, null, null),
            makeItem(2, "m-rc", "Release Candidate"),
            makeItem(3, "m-rc", "Release Candidate")
        ];
        const onMoveMilestoneMarker = jest.fn();

        const { container, getByTestId } = render(
            <ProductPlanningPanel
                allItems={items}
                busyJoiningUnallocatedParts={false}
                busySplittingStory={false}
                editMode={EditMode.Edit}
                onAddNewBacklogItemForm={() => {}}
                onReorderBacklogItems={() => {}}
                onMoveMilestoneMarker={onMoveMilestoneMarker}
                openedDetailMenuBacklogItemId={null}
                renderMobile={false}
                strictMode={false}
                milestones={milestones}
            />
        );

        mockCardGeometry(container);
        const markerElt = getByTestId("milestone-marker-m-rc");
        markerElt.getBoundingClientRect = () =>
            ({ top: 260, bottom: 290, left: 0, right: 500, width: 500, height: 30 } as DOMRect);

        const rightHandle = getByTestId("milestone-marker-drag-right-m-rc");
        const panel = container.firstChild as HTMLElement;

        // Drag from y=270 up by -200px (documentTop 260 -> 60 => slot 0, right after item 1)
        fireEvent.mouseDown(rightHandle, { clientY: 270 });
        fireEvent.mouseMove(panel, { clientY: 70 });
        fireEvent.mouseUp(panel);

        expect(onMoveMilestoneMarker).toHaveBeenCalledTimes(1);
        expect(onMoveMilestoneMarker).toHaveBeenCalledWith("m-rc", [
            {
                backlogItemId: "item-1",
                previousMilestoneId: null,
                previousMilestoneName: null,
                nextMilestoneId: "m-rc",
                nextMilestoneName: "Release Candidate"
            },
            {
                backlogItemId: "item-2",
                previousMilestoneId: "m-rc",
                previousMilestoneName: "Release Candidate",
                nextMilestoneId: null,
                nextMilestoneName: null
            },
            {
                backlogItemId: "item-3",
                previousMilestoneId: "m-rc",
                previousMilestoneName: "Release Candidate",
                nextMilestoneId: null,
                nextMilestoneName: null
            }
        ]);
    });

    it("prevents dropping above the top item in the backlog", () => {
        const items = [
            makeItem(1, "m-rc", "Release Candidate"),
            makeItem(2, "m-rc", "Release Candidate")
        ];
        const onMoveMilestoneMarker = jest.fn();

        const { container, getByTestId } = render(
            <ProductPlanningPanel
                allItems={items}
                busyJoiningUnallocatedParts={false}
                busySplittingStory={false}
                editMode={EditMode.Edit}
                onAddNewBacklogItemForm={() => {}}
                onReorderBacklogItems={() => {}}
                onMoveMilestoneMarker={onMoveMilestoneMarker}
                openedDetailMenuBacklogItemId={null}
                renderMobile={false}
                strictMode={false}
                milestones={milestones}
            />
        );

        mockCardGeometry(container);
        const markerElt = getByTestId("milestone-marker-m-rc");
        markerElt.getBoundingClientRect = () =>
            ({ top: 160, bottom: 190, left: 0, right: 500, width: 500, height: 30 } as DOMRect);

        const leftHandle = getByTestId("milestone-marker-drag-left-m-rc");
        const panel = container.firstChild as HTMLElement;

        // Drag above item 1 midpoint (documentTop 160 -> 10 => rawSlot -1, invalid)
        fireEvent.mouseDown(leftHandle, { clientY: 170 });
        fireEvent.mouseMove(panel, { clientY: 20 });
        fireEvent.mouseUp(panel);

        expect(onMoveMilestoneMarker).not.toHaveBeenCalled();
    });

    it("cancels an active milestone marker drag when Escape is pressed", () => {
        const items = [
            makeItem(1, "m-rc", "Release Candidate"),
            makeItem(2, null, null)
        ];
        const onMoveMilestoneMarker = jest.fn();

        const { container, getByTestId } = render(
            <ProductPlanningPanel
                allItems={items}
                busyJoiningUnallocatedParts={false}
                busySplittingStory={false}
                editMode={EditMode.Edit}
                onAddNewBacklogItemForm={() => {}}
                onReorderBacklogItems={() => {}}
                onMoveMilestoneMarker={onMoveMilestoneMarker}
                openedDetailMenuBacklogItemId={null}
                renderMobile={false}
                strictMode={false}
                milestones={milestones}
            />
        );

        mockCardGeometry(container);
        const markerElt = getByTestId("milestone-marker-m-rc");
        markerElt.getBoundingClientRect = () =>
            ({ top: 60, bottom: 90, left: 0, right: 500, width: 500, height: 30 } as DOMRect);

        const leftHandle = getByTestId("milestone-marker-drag-left-m-rc");
        const panel = container.firstChild as HTMLElement;

        fireEvent.mouseDown(leftHandle, { clientY: 70 });
        fireEvent.mouseMove(panel, { clientY: 180 });
        fireEvent.keyDown(window, { key: "Escape" });
        fireEvent.mouseUp(panel);

        expect(onMoveMilestoneMarker).not.toHaveBeenCalled();
    });
});
