import type { SprintViewSummaryItem } from "@atoll/api-types";

export type SprintProgressPositionState = "past" | "current" | "future";

export interface SprintProgressItem {
    sprint: SprintViewSummaryItem;
    positionState: SprintProgressPositionState;
}

export interface SprintProgressWindow {
    items: SprintProgressItem[];
    showLeftEllipsis: boolean;
    showRightEllipsis: boolean;
}

const DEFAULT_MAX_PROGRESS_ITEMS = 10;
const TARGET_BEFORE_COUNT = 4;
const TARGET_AFTER_COUNT = 5;

/**
 * Return a shallow copy of sprints sorted chronologically by `startdate` ascending,
 * preserving relative order when dates are equal or absent.
 */
export const sortSprintsChronologically = (sprints: SprintViewSummaryItem[]): SprintViewSummaryItem[] => {
    return sprints
        .map((sprint, originalIndex) => ({ sprint, originalIndex }))
        .sort((a, b) => {
            const startA = a.sprint.startdate || "";
            const startB = b.sprint.startdate || "";
            if (startA < startB) {
                return -1;
            }
            if (startA > startB) {
                return 1;
            }
            return a.originalIndex - b.originalIndex;
        })
        .map(({ sprint }) => sprint);
};

/**
 * Compute the windowed subset of sprints (up to `maxItems`, default 10) around `currentSprintId`,
 * along with left/right truncation flags for omitted sprints.
 */
export const buildSprintProgressWindow = (
    sprints: SprintViewSummaryItem[],
    currentSprintId: string,
    maxItems: number = DEFAULT_MAX_PROGRESS_ITEMS
): SprintProgressWindow => {
    if (!sprints.length || !currentSprintId || maxItems <= 0) {
        return {
            items: [],
            showLeftEllipsis: false,
            showRightEllipsis: false
        };
    }

    const ordered = sortSprintsChronologically(sprints);
    const currentIndex = ordered.findIndex((item) => item.id === currentSprintId);
    if (currentIndex < 0) {
        return {
            items: [],
            showLeftEllipsis: false,
            showRightEllipsis: false
        };
    }

    const total = ordered.length;
    let startIndex = 0;
    let endIndex = total - 1;

    if (total > maxItems) {
        const targetBefore = maxItems === DEFAULT_MAX_PROGRESS_ITEMS ? TARGET_BEFORE_COUNT : Math.floor((maxItems - 1) / 2);
        const targetAfter = maxItems - 1 - targetBefore;

        if (currentIndex < targetBefore) {
            startIndex = 0;
            endIndex = maxItems - 1;
        } else if (total - 1 - currentIndex < targetAfter) {
            endIndex = total - 1;
            startIndex = total - maxItems;
        } else {
            startIndex = currentIndex - targetBefore;
            endIndex = currentIndex + targetAfter;
        }
    }

    const items: SprintProgressItem[] = ordered.slice(startIndex, endIndex + 1).map((sprint, sliceIdx) => {
        const absoluteIdx = startIndex + sliceIdx;
        const positionState: SprintProgressPositionState =
            absoluteIdx < currentIndex ? "past" : absoluteIdx === currentIndex ? "current" : "future";
        return {
            sprint,
            positionState
        };
    });

    return {
        items,
        showLeftEllipsis: startIndex > 0,
        showRightEllipsis: endIndex < total - 1
    };
};
