// interfaces/types
import type { BacklogItemDetailFormMilestonesProp } from "../../forms/BacklogItemDetailForm";
import type { ProductBacklogItemWithSource } from "../../../../reducers/backlogItems/backlogItemsReducerTypes";
import type { BacklogItemMilestoneUpdate } from "./productPlanningPanelTypes";
import { Source } from "../../../../reducers/enums";

export type MilestoneMarkerItemLike = Pick<ProductBacklogItemWithSource, "id" | "source" | "milestoneId" | "milestoneText">;

export interface DerivedMilestoneMarker {
    milestoneId: string;
    milestoneName: string;
    afterItemIndex: number;
    afterItemId: string;
}

export interface MarkerDropRange {
    milestoneId: string;
    fromSlotIndex: number;
    minSlotIndex: number;
    maxSlotIndex: number;
}

export const isRenderedProductBacklogItem = (item: Pick<ProductBacklogItemWithSource, "source">): boolean =>
    item.source === Source.Added || item.source === Source.Loaded;

const hasDifferentMilestone = (item: MilestoneMarkerItemLike, milestoneId: string): boolean =>
    Boolean(item.milestoneId && item.milestoneId !== milestoneId);

/**
 * Derives one milestone marker per distinct milestone assigned to at least one
 * rendered product backlog item, positioned immediately after the LAST item
 * carrying that milestone.
 */
export const computeMilestoneMarkers = (
    items: MilestoneMarkerItemLike[],
    milestonesCatalog: BacklogItemDetailFormMilestonesProp = []
): DerivedMilestoneMarker[] => {
    const milestoneNameById = new Map<string, string>();
    milestonesCatalog.forEach((m) => {
        if (m && m.id) {
            milestoneNameById.set(m.id, m.name);
        }
    });

    const visibleItems = items.filter(isRenderedProductBacklogItem);
    const lastIndexByMilestoneId = new Map<string, DerivedMilestoneMarker>();

    visibleItems.forEach((item, index) => {
        if (item.milestoneId) {
            const resolvedName = milestoneNameById.get(item.milestoneId) || item.milestoneText || "";
            lastIndexByMilestoneId.set(item.milestoneId, {
                milestoneId: item.milestoneId,
                milestoneName: resolvedName,
                afterItemIndex: index,
                afterItemId: item.id
            });
        }
    });

    return Array.from(lastIndexByMilestoneId.values()).sort((a, b) => a.afterItemIndex - b.afterItemIndex);
};

/**
 * Computes the inclusive valid slot range [minSlotIndex, maxSlotIndex] for dragging
 * the given milestone marker.
 *
 * Slot index `k` (0 <= k < visibleItems.length) represents the boundary immediately
 * AFTER `visibleItems[k]`.
 *
 * Boundary rules (FR-005):
 * - Dropping above the first (top) item (slot -1) is never allowed (`minSlotIndex >= 0`).
 * - Dropping past any item belonging to a different milestone is prevented in both
 *   upward and downward directions.
 */
export const computeValidMarkerDropRange = (
    items: MilestoneMarkerItemLike[],
    milestoneId: string
): MarkerDropRange | null => {
    const visibleItems = items.filter(isRenderedProductBacklogItem);
    let fromSlotIndex = -1;
    for (let i = 0; i < visibleItems.length; i++) {
        if (visibleItems[i].milestoneId === milestoneId) {
            fromSlotIndex = i;
        }
    }
    if (fromSlotIndex < 0) {
        return null;
    }

    // Scan upward from fromSlotIndex
    let minSlotIndex = fromSlotIndex;
    while (minSlotIndex > 0) {
        // Moving from slot `minSlotIndex` up to `minSlotIndex - 1` crosses visibleItems[minSlotIndex].
        if (hasDifferentMilestone(visibleItems[minSlotIndex], milestoneId)) {
            break;
        }
        const candidateSlot = minSlotIndex - 1;
        // If no items in 0..candidateSlot carry this milestone, upward anchoring will assign
        // visibleItems[candidateSlot] to this milestone; prevent colliding with a different milestone.
        let hasRemainingAbove = false;
        for (let j = 0; j <= candidateSlot; j++) {
            if (visibleItems[j].milestoneId === milestoneId) {
                hasRemainingAbove = true;
                break;
            }
        }
        if (!hasRemainingAbove && hasDifferentMilestone(visibleItems[candidateSlot], milestoneId)) {
            break;
        }
        minSlotIndex = candidateSlot;
    }

    // Scan downward from fromSlotIndex
    let maxSlotIndex = fromSlotIndex;
    while (maxSlotIndex < visibleItems.length - 1) {
        // Moving from slot `maxSlotIndex` down to `maxSlotIndex + 1` crosses visibleItems[maxSlotIndex + 1].
        if (hasDifferentMilestone(visibleItems[maxSlotIndex + 1], milestoneId)) {
            break;
        }
        maxSlotIndex++;
    }

    return {
        milestoneId,
        fromSlotIndex,
        minSlotIndex,
        maxSlotIndex
    };
};

/**
 * Computes the exact minimal list of backlog item milestone updates for dropping a
 * milestone marker from `fromSlotIndex` to `toSlotIndex`.
 *
 * Rules (FR-007, FR-008, FR-009, FR-011):
 * - No-op or out-of-range drops return [].
 * - Dragged downward: associates `milestoneId` with items in (fromSlotIndex + 1 .. toSlotIndex).
 * - Dragged upward: clears milestone on items in (toSlotIndex + 1 .. fromSlotIndex) ONLY if
 *   their current milestone matches `milestoneId`. If no items remain with `milestoneId` in
 *   (0 .. toSlotIndex), anchors `visibleItems[toSlotIndex]` with `milestoneId`.
 */
export const computeMilestoneMarkerDropUpdates = (
    items: MilestoneMarkerItemLike[],
    milestoneId: string,
    milestoneName: string,
    fromSlotIndex: number,
    toSlotIndex: number
): BacklogItemMilestoneUpdate[] => {
    const range = computeValidMarkerDropRange(items, milestoneId);
    if (!range) {
        return [];
    }
    if (toSlotIndex === fromSlotIndex || toSlotIndex < range.minSlotIndex || toSlotIndex > range.maxSlotIndex) {
        return [];
    }

    const visibleItems = items.filter(isRenderedProductBacklogItem);
    const updates: BacklogItemMilestoneUpdate[] = [];

    if (toSlotIndex > fromSlotIndex) {
        // Dragged downward: assign milestone to every item in the drag range
        for (let i = fromSlotIndex + 1; i <= toSlotIndex; i++) {
            const item = visibleItems[i];
            if (item.milestoneId !== milestoneId) {
                updates.push({
                    backlogItemId: item.id,
                    previousMilestoneId: item.milestoneId || null,
                    previousMilestoneName: item.milestoneText || null,
                    nextMilestoneId: milestoneId,
                    nextMilestoneName: milestoneName
                });
            }
        }
        return updates;
    }

    // Dragged upward: clear matching milestone on items in the drag range
    for (let i = toSlotIndex + 1; i <= fromSlotIndex; i++) {
        const item = visibleItems[i];
        if (item.milestoneId === milestoneId) {
            updates.push({
                backlogItemId: item.id,
                previousMilestoneId: item.milestoneId || null,
                previousMilestoneName: item.milestoneText || null,
                nextMilestoneId: null,
                nextMilestoneName: null
            });
        }
    }

    // Check if any item at or above `toSlotIndex` still has `milestoneId`
    let hasRemainingAbove = false;
    for (let i = 0; i <= toSlotIndex; i++) {
        if (visibleItems[i].milestoneId === milestoneId) {
            hasRemainingAbove = true;
            break;
        }
    }

    if (!hasRemainingAbove) {
        const anchorItem = visibleItems[toSlotIndex];
        updates.unshift({
            backlogItemId: anchorItem.id,
            previousMilestoneId: anchorItem.milestoneId || null,
            previousMilestoneName: anchorItem.milestoneText || null,
            nextMilestoneId: milestoneId,
            nextMilestoneName: milestoneName
        });
    }

    return updates;
};
