// actions
import * as ActionTypes from "./actionTypes";

// interfaces/types
import type { BacklogItemStatus } from "../types/backlogItemEnums";

export interface BacklogItemTaskEditableFields {
    id: string;
    friendlyId: string | null;
    title: string;
    hours: number | null;
    status: BacklogItemStatus | null;
    notes: string | null;
}

export interface ToggleBacklogItemTaskDetailPayload {
    taskId: string;
    strictMode: boolean;
}

export interface ToggleBacklogItemTaskDetailAction {
    type: typeof ActionTypes.TOGGLE_BACKLOG_ITEM_TASK_DETAIL;
    payload: ToggleBacklogItemTaskDetailPayload;
}

export const backlogItemTaskDetailClick = (taskId: string, strictMode: boolean): ToggleBacklogItemTaskDetailAction => ({
    type: ActionTypes.TOGGLE_BACKLOG_ITEM_TASK_DETAIL,
    payload: {
        taskId,
        strictMode
    }
});

export interface EditBacklogItemTaskPayload {
    itemId: string;
}

export interface EditBacklogItemTaskAction {
    type: typeof ActionTypes.EDIT_BACKLOG_ITEM_TASK;
    payload: EditBacklogItemTaskPayload;
}

export const editBacklogItemTask = (itemId: string): EditBacklogItemTaskAction => ({
    type: ActionTypes.EDIT_BACKLOG_ITEM_TASK,
    payload: {
        itemId
    }
});

export interface CancelEditBacklogItemTaskPayload {
    itemId: string;
}

export interface CancelEditBacklogItemTaskAction {
    type: typeof ActionTypes.CANCEL_EDIT_BACKLOG_ITEM_TASK;
    payload: CancelEditBacklogItemTaskPayload;
}

export const cancelEditBacklogItemTask = (itemId: string): CancelEditBacklogItemTaskAction => ({
    type: ActionTypes.CANCEL_EDIT_BACKLOG_ITEM_TASK,
    payload: {
        itemId
    }
});

export interface UpdateBacklogItemTaskPayload {
    id: string;
}

export interface UpdateBacklogItemTaskAction {
    type: typeof ActionTypes.UPDATE_BACKLOG_ITEM_TASK;
    payload: UpdateBacklogItemTaskPayload;
}

export const updateBacklogItemTask = (id: string): UpdateBacklogItemTaskAction => ({
    type: ActionTypes.UPDATE_BACKLOG_ITEM_TASK,
    payload: {
        id
    }
});

export interface UpdateBacklogItemTaskFieldsAction {
    type: typeof ActionTypes.UPDATE_BACKLOG_ITEM_TASK_FIELDS;
    payload: BacklogItemTaskEditableFields;
}

export const updateBacklogItemTaskFields = (fields: BacklogItemTaskEditableFields): UpdateBacklogItemTaskFieldsAction => ({
    type: ActionTypes.UPDATE_BACKLOG_ITEM_TASK_FIELDS,
    payload: fields
});

export interface DeleteBacklogItemTaskPayload {
    itemId: string;
}

export interface DeleteBacklogItemTaskAction {
    type: typeof ActionTypes.DELETE_BACKLOG_ITEM_TASK;
    payload: DeleteBacklogItemTaskPayload;
}

export const deleteBacklogItemTask = (itemId: string): DeleteBacklogItemTaskAction => ({
    type: ActionTypes.DELETE_BACKLOG_ITEM_TASK,
    payload: {
        itemId
    }
});

export interface AddNewBacklogItemTaskFormPayload {
    partId: string;
}

export interface AddNewBacklogItemTaskFormAction {
    type: typeof ActionTypes.ADD_NEW_BACKLOG_ITEM_TASK_FORM;
    payload: AddNewBacklogItemTaskFormPayload;
}

export const addNewBacklogItemTaskForm = (partId: string): AddNewBacklogItemTaskFormAction => ({
    type: ActionTypes.ADD_NEW_BACKLOG_ITEM_TASK_FORM,
    payload: {
        partId
    }
});

export interface SaveNewBacklogItemTaskPayload {
    tempTaskId: string;
}

export interface SaveNewBacklogItemTaskAction {
    type: typeof ActionTypes.SAVE_NEW_BACKLOG_ITEM_TASK;
    payload: SaveNewBacklogItemTaskPayload;
}

export const saveNewBacklogItemTask = (tempTaskId: string): SaveNewBacklogItemTaskAction => ({
    type: ActionTypes.SAVE_NEW_BACKLOG_ITEM_TASK,
    payload: {
        tempTaskId
    }
});

export interface CancelUnsavedBacklogItemTaskPayload {
    tempTaskId: string;
}

export interface CancelUnsavedBacklogItemTaskAction {
    type: typeof ActionTypes.CANCEL_UNSAVED_BACKLOG_ITEM_TASK;
    payload: CancelUnsavedBacklogItemTaskPayload;
}

export const cancelUnsavedBacklogItemTask = (tempTaskId: string): CancelUnsavedBacklogItemTaskAction => ({
    type: ActionTypes.CANCEL_UNSAVED_BACKLOG_ITEM_TASK,
    payload: {
        tempTaskId
    }
});

export interface OpenBulkAddBacklogItemTasksFormPayload {
    partId: string;
}

export interface OpenBulkAddBacklogItemTasksFormAction {
    type: typeof ActionTypes.OPEN_BULK_ADD_BACKLOG_ITEM_TASKS_FORM;
    payload: OpenBulkAddBacklogItemTasksFormPayload;
}

export const openBulkAddBacklogItemTasksForm = (partId: string): OpenBulkAddBacklogItemTasksFormAction => ({
    type: ActionTypes.OPEN_BULK_ADD_BACKLOG_ITEM_TASKS_FORM,
    payload: {
        partId
    }
});

export interface CancelBulkAddBacklogItemTasksFormPayload {
    partId: string;
}

export interface CancelBulkAddBacklogItemTasksFormAction {
    type: typeof ActionTypes.CANCEL_BULK_ADD_BACKLOG_ITEM_TASKS_FORM;
    payload: CancelBulkAddBacklogItemTasksFormPayload;
}

export const cancelBulkAddBacklogItemTasksForm = (partId: string): CancelBulkAddBacklogItemTasksFormAction => ({
    type: ActionTypes.CANCEL_BULK_ADD_BACKLOG_ITEM_TASKS_FORM,
    payload: {
        partId
    }
});

export interface SubmitBulkAddBacklogItemTasksPayload {
    partId: string;
    text: string;
}

export interface SubmitBulkAddBacklogItemTasksAction {
    type: typeof ActionTypes.SUBMIT_BULK_ADD_BACKLOG_ITEM_TASKS;
    payload: SubmitBulkAddBacklogItemTasksPayload;
}

export const submitBulkAddBacklogItemTasks = (partId: string, text: string): SubmitBulkAddBacklogItemTasksAction => ({
    type: ActionTypes.SUBMIT_BULK_ADD_BACKLOG_ITEM_TASKS,
    payload: {
        partId,
        text
    }
});
