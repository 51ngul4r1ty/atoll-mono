// externals
import { Draft } from "immer";

// interfaces/types
import type {
    BacklogItemPartAndSprintWithUiState,
    BacklogItemsState,
    EditableBacklogItem,
    SaveableBacklogItem,
    SaveableBacklogItemTask
} from "../backlogItemsReducerTypes";
import type { BacklogItem } from "../../../types/backlogItemTypes";
import type {
    BacklogItemEditableFields,
    BacklogItemInstanceEditableFields,
    BacklogItemMilestonePayload
} from "../../../components/organisms/forms/backlogItemFormTypes";
import type { BacklogItemPart } from "../../../types/backlogItemPartTypes";

// utils
import { mapApiItemToBacklogItem } from "../../../mappers/backlogItemMappers";
import { ApiBacklogItem } from "../../../types/apiModelTypes";
import { rebuildAllItems } from "./allBacklogItemsRebuilder";

export const idsMatch = (item1: BacklogItem, item2: BacklogItemEditableFields): boolean => {
    const item2withInstanceId = item2 as BacklogItemInstanceEditableFields;
    const instanceIdMatch = !!item1.instanceId && item1.instanceId === item2withInstanceId.instanceId;
    const idMatch = !!item1.id && item1.id === item2withInstanceId.id;
    return instanceIdMatch || idMatch;
};

export const updateItemFieldsInAllItems = (draft: Draft<BacklogItemsState>, backlogItem: BacklogItemEditableFields) => {
    const item = draft.allItems.filter((item) => idsMatch(item, backlogItem));
    if (item.length === 1) {
        updateBacklogItemFields(item[0], backlogItem);
    }
};

export const updateBacklogItemFields = (backlogItem: BacklogItem, payload: BacklogItemEditableFields) => {
    backlogItem.acceptanceCriteria = payload.acceptanceCriteria;
    backlogItem.notes = payload.notes;
    backlogItem.estimate = payload.estimate;
    backlogItem.externalId = payload.externalId;
    backlogItem.friendlyId = payload.friendlyId;
    backlogItem.reasonPhrase = payload.reasonPhrase;
    backlogItem.rolePhrase = payload.rolePhrase;
    backlogItem.storyPhrase = payload.storyPhrase;
    backlogItem.startedAt = payload.startedAt;
    backlogItem.finishedAt = payload.finishedAt;
    backlogItem.acceptedAt = payload.acceptedAt;
    backlogItem.releasedAt = payload.releasedAt;
};

export const updateItemByInstanceId = (
    draft: Draft<BacklogItemsState>,
    instanceId: number,
    updateItem: { (addedItem: SaveableBacklogItem) }
): boolean => {
    let changed = false;
    const idx = draft.addedItems.findIndex((item) => item.instanceId === instanceId);
    if (idx >= 0) {
        const item = draft.addedItems[idx];
        const itemBefore = JSON.stringify(item);
        updateItem(item);
        const itemAfter = JSON.stringify(item);
        if (itemAfter !== itemBefore) {
            changed = true;
        }
    }
    return changed;
};

export const updateItemById = (
    draft: Draft<BacklogItemsState>,
    itemId: string,
    updateItem: { (item: EditableBacklogItem) }
): boolean => {
    let changed = false;
    const idx = draft.addedItems.findIndex((item) => item.id === itemId);
    if (idx >= 0) {
        const item = draft.addedItems[idx];
        const itemBefore = JSON.stringify(item);
        updateItem(item);
        const itemAfter = JSON.stringify(item);
        if (itemAfter !== itemBefore) {
            changed = true;
        }
    }
    const idx2 = draft.items.findIndex((item) => item.id === itemId);
    if (idx2 >= 0) {
        const item = draft.items[idx2];
        const itemBefore = JSON.stringify(item);
        updateItem(item);
        const itemAfter = JSON.stringify(item);
        if (itemAfter !== itemBefore) {
            changed = true;
        }
    }
    return changed;
};

export const getBacklogItemPartById = (backlogItems: BacklogItemsState, itemId: string): BacklogItemPart | null => {
    const partAndSprint = backlogItems.currentItemPartsAndSprints.find((item) => item.part.id === itemId);
    if (!partAndSprint) {
        return null;
    }
    return partAndSprint.part;
};

export const updateCurrentItemPartById = (
    draft: Draft<BacklogItemsState>,
    itemId: string,
    updateItem: { (item: BacklogItemPartAndSprintWithUiState) }
): void => {
    const idx = draft.currentItemPartsAndSprints.findIndex((item) => item.part.id === itemId);
    if (idx >= 0) {
        updateItem(draft.currentItemPartsAndSprints[idx] as BacklogItemPartAndSprintWithUiState);
    }
};

export const updateBacklogItemFieldsInItemsAndAddedItems = (
    draft: Draft<BacklogItemsState>,
    payload: BacklogItemInstanceEditableFields
): void => {
    draft.addedItems.forEach((addedItem) => {
        if (idsMatch(addedItem, payload)) {
            updateBacklogItemFields(addedItem, payload);
        }
    });
    draft.items.forEach((addedItem) => {
        if (idsMatch(addedItem, payload)) {
            updateBacklogItemFields(addedItem, payload);
        }
    });
    updateItemFieldsInAllItems(draft, payload);
};

export interface WithIdAndInstanceId {
    id: string;
    instanceId?: number;
}

export const idsMatchForMilestone = (item1: WithIdAndInstanceId, item2: WithIdAndInstanceId): boolean => {
    const instanceIdMatch = !!item1.instanceId && item1.instanceId === item2.instanceId;
    const idMatch = !!item1.id && item1.id === item2.id;
    return instanceIdMatch || idMatch;
};

export const updateBacklogItemMilestoneInItemsAndAddedItems = (
    draft: Draft<BacklogItemsState>,
    payload: BacklogItemMilestonePayload
): void => {
    const payloadMatchItem = { id: payload.backlogItemId, instanceId: payload.backlogInstanceId };
    draft.addedItems.forEach((addedItem) => {
        if (idsMatchForMilestone(addedItem, payloadMatchItem)) {
            addedItem.milestoneId = payload.milestoneId;
            addedItem.milestoneText = payload.milestoneName;
        }
    });
    draft.items.forEach((item) => {
        if (idsMatchForMilestone(item, payloadMatchItem)) {
            item.milestoneId = payload.milestoneId;
            item.milestoneText = payload.milestoneName;
        }
    });
    const item = draft.allItems.filter((item) => idsMatchForMilestone(item, payloadMatchItem));
    if (item.length === 1) {
        item[0].milestoneId = payload.milestoneId;
        item[0].milestoneText = payload.milestoneName;
    }
};

export interface BatchBacklogItemMilestoneAssignment {
    backlogItemId: string;
    milestoneId: string | null;
    milestoneName: string | null;
}

export const applyBatchBacklogItemMilestones = (
    draft: Draft<BacklogItemsState>,
    assignments: BatchBacklogItemMilestoneAssignment[]
): void => {
    const assignmentById = new Map<string, BatchBacklogItemMilestoneAssignment>();
    assignments.forEach((assignment) => {
        assignmentById.set(assignment.backlogItemId, assignment);
    });
    const applyToCollection = (collection: Array<{ id?: string; milestoneId?: string | null; milestoneText?: string | null }>) => {
        collection.forEach((item) => {
            if (item.id && assignmentById.has(item.id)) {
                const assignment = assignmentById.get(item.id);
                item.milestoneId = assignment.milestoneId;
                item.milestoneText = assignment.milestoneName;
            }
        });
    };
    applyToCollection(draft.addedItems);
    applyToCollection(draft.items);
    applyToCollection(draft.allItems);
};

export const getBacklogItemTaskById = (backlogItems: BacklogItemsState, taskId: string): SaveableBacklogItemTask | null => {
    for (const partAndSprint of backlogItems.currentItemPartsAndSprints) {
        const task = (partAndSprint.tasks || []).find((t) => t.id === taskId);
        if (task) {
            return task;
        }
    }
    return null;
};

export const updateCurrentItemTaskById = (
    draft: Draft<BacklogItemsState>,
    taskId: string,
    updateTask: { (task: SaveableBacklogItemTask, partAndSprint: BacklogItemPartAndSprintWithUiState): void }
): void => {
    for (const partAndSprint of draft.currentItemPartsAndSprints) {
        const task = (partAndSprint.tasks || []).find((t) => t.id === taskId);
        if (task) {
            updateTask(task as SaveableBacklogItemTask, partAndSprint as BacklogItemPartAndSprintWithUiState);
            return;
        }
    }
};

export const sortTasksByFriendlyId = (tasks: SaveableBacklogItemTask[]): void => {
    tasks.sort((a, b) => (a.friendlyId || "").localeCompare(b.friendlyId || "", undefined, { numeric: true }));
};

export const removeCurrentItemTaskById = (draft: Draft<BacklogItemsState>, taskId: string): void => {
    for (const partAndSprint of draft.currentItemPartsAndSprints) {
        const tasks = partAndSprint.tasks;
        if (tasks) {
            const idx = tasks.findIndex((t) => t.id === taskId);
            if (idx >= 0) {
                tasks.splice(idx, 1);
                return;
            }
        }
    }
};

export const getBacklogItemPartIdForTask = (backlogItems: BacklogItemsState, taskId: string): string | null => {
    for (const partAndSprint of backlogItems.currentItemPartsAndSprints) {
        const task = (partAndSprint.tasks || []).find((t) => t.id === taskId);
        if (task) {
            return partAndSprint.part.id;
        }
    }
    return null;
};

export const replaceCurrentItemTaskById = (
    draft: Draft<BacklogItemsState>,
    taskId: string,
    newTask: SaveableBacklogItemTask
): void => {
    for (const partAndSprint of draft.currentItemPartsAndSprints) {
        const tasks = partAndSprint.tasks;
        if (tasks) {
            const idx = tasks.findIndex((t) => t.id === taskId);
            if (idx >= 0) {
                tasks[idx] = newTask as any;
                sortTasksByFriendlyId(tasks as SaveableBacklogItemTask[]);
                return;
            }
        }
    }
};

export const turnOffEditModeForBacklogItemPart = (draft: Draft<BacklogItemsState>, id: string): void => {
    updateCurrentItemPartById(draft, id, (item) => {
        item.state.editable = false;
    });
    draft.openedDetailMenuBacklogItemPartId = null;
};

export const handleFetchedBacklogItem = (draft: Draft<BacklogItemsState>, payloadBacklogItem: ApiBacklogItem): void => {
    const backlogItem = mapApiItemToBacklogItem(payloadBacklogItem);
    const newItems = [];
    draft.items.forEach((item) => {
        if (item.id === backlogItem.id) {
            item = { ...item, ...backlogItem };
        }
        newItems.push(item);
    });
    draft.items = newItems;
    rebuildAllItems(draft);
};
