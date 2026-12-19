/**
 * Purpose: Orchestrate atomic persistence of milestone assignments when a user drags a milestone marker.
 */

// interfaces/types
import type { StoreTyped } from "../types/reduxHelperTypes";
import type { MoveMilestoneMarkerAction } from "../actions/backlogItemActions";
import type { ApiPutBacklogItemsMilestonesBulkFailureAction } from "../actions/apiBacklogItems";

// actions
import { apiPutBacklogItemsMilestonesBulk } from "../actions/apiBacklogItems";

// utils
import * as logger from "../utils/logger";

export const handleMoveMilestoneMarker = (store: StoreTyped, actionTyped: MoveMilestoneMarkerAction): void => {
    const { milestoneId, updates } = actionTyped.payload;
    if (!updates || updates.length === 0) {
        return;
    }

    const apiUpdates = updates.map((update) => ({
        backlogItemId: update.backlogItemId,
        milestoneIds: update.nextMilestoneId ? [update.nextMilestoneId] : []
    }));

    store.dispatch(
        apiPutBacklogItemsMilestonesBulk(apiUpdates, {
            milestoneId,
            updates
        })
    );
};

export const handleMoveMilestoneMarkerApiFailure = (
    _store: StoreTyped,
    actionTyped: ApiPutBacklogItemsMilestonesBulkFailureAction
): void => {
    const milestoneId = actionTyped.meta?.passthrough?.milestoneId ?? "unknown";
    logger.warn(`Failed to persist milestone marker move for milestone ${milestoneId}; rolled back local state`, [
        "moveMilestoneMarkerActionFlow"
    ]);
};
