// actions
import * as ActionTypes from "./actionTypes";
import * as ApiActionNames from "./apiActionNames";

// config
import { getApiBaseUrl } from "../config";

// consts/enums
import { API } from "../middleware/apiConsts";
import { APPLICATION_JSON } from "../constants";

// interfaces/types
import type {
    ApiAction,
    ApiActionMetaDataRequestMeta,
    ApiActionSuccessPayloadForCollection,
    ApiActionSuccessPayloadForItem,
    NoDataApiAction
} from "../middleware/apiTypes";
import type { ApiBacklogItem, ApiBacklogItemTask, ItemWithId } from "../types/apiModelTypes";
import type { ApiPayloadBase } from "../selectors/apiSelectors";
import type { BacklogItemTask } from "../types/backlogItemTaskTypes";

// utils
import { addStandardMeta, buildActionTypes } from "./utils/apiActionUtils";
import { mapBacklogItemTaskToApiItem } from "../mappers/backlogItemTaskMappers";

export interface ApiGetBacklogItemTaskSuccessAction {
    type: typeof ActionTypes.API_GET_BACKLOG_ITEM_TASK_SUCCESS;
    payload: ApiActionSuccessPayloadForItem<ApiBacklogItemTask>;
    meta: ApiActionMetaDataRequestMeta<{}>;
}

export type ApiGetBacklogItemTaskOptions = {
    payloadOverride?: ApiPayloadBase;
    endpointOverride?: string;
};

export const apiGetBacklogItemTask = (taskId: string, options: ApiGetBacklogItemTaskOptions = {}): NoDataApiAction => {
    const result: NoDataApiAction = {
        type: API,
        payload: {
            ...{
                endpoint: `${getApiBaseUrl()}api/v1/tasks/${taskId}`,
                method: "GET",
                headers: { "Content-Type": APPLICATION_JSON, Accept: APPLICATION_JSON },
                types: buildActionTypes(ApiActionNames.GET_BACKLOG_ITEM_TASK)
            },
            ...options.payloadOverride
        }
    };
    addStandardMeta(result, {}, {});
    if (options?.endpointOverride) {
        result.payload.endpoint = options.endpointOverride;
    }
    return result;
};

export type ApiPutBacklogItemTaskPayload = Partial<ApiBacklogItemTask> & ItemWithId;

export type ApiPutBacklogItemTaskSuccessActionExtra = {
    backlogItem?: ApiBacklogItem;
};

export interface ApiPutBacklogItemTaskRequestAction {
    type: typeof ActionTypes.API_PUT_BACKLOG_ITEM_TASK_REQUEST;
    payload: {
        request: ApiPutBacklogItemTaskPayload;
    };
    meta: ApiActionMetaDataRequestMeta<ApiPutBacklogItemTaskPayload, { taskId: string }, undefined, { taskId: string }>;
}

export interface ApiPutBacklogItemTaskSuccessAction {
    type: typeof ActionTypes.API_PUT_BACKLOG_ITEM_TASK_SUCCESS;
    payload: ApiActionSuccessPayloadForItem<ApiBacklogItemTask, ApiPutBacklogItemTaskSuccessActionExtra>;
    meta: ApiActionMetaDataRequestMeta<ApiPutBacklogItemTaskPayload, { taskId: string }, undefined, { taskId: string }>;
}

export interface ApiPutBacklogItemTaskFailureAction {
    type: typeof ActionTypes.API_PUT_BACKLOG_ITEM_TASK_FAILURE;
    payload: any;
    meta: ApiActionMetaDataRequestMeta<ApiPutBacklogItemTaskPayload, { taskId: string }, undefined, { taskId: string }>;
}

export const apiPutBacklogItemTask = (
    task: Partial<BacklogItemTask> & ItemWithId,
    payloadOverride: ApiPayloadBase = {}
): ApiAction<ApiPutBacklogItemTaskPayload, { taskId: string }> => {
    const data = mapBacklogItemTaskToApiItem(task);
    const result: ApiAction<ApiPutBacklogItemTaskPayload, { taskId: string }> = {
        type: API,
        payload: {
            ...{
                endpoint: `${getApiBaseUrl()}api/v1/tasks/${task.id}`,
                method: "PUT",
                data,
                headers: { "Content-Type": APPLICATION_JSON, Accept: APPLICATION_JSON },
                types: buildActionTypes(ApiActionNames.PUT_BACKLOG_ITEM_TASK)
            },
            ...payloadOverride
        }
    };
    addStandardMeta(result, { taskId: task.id }, { taskId: task.id });
    return result;
};

export interface ApiDeleteBacklogItemTaskSuccessAction {
    type: typeof ActionTypes.API_DELETE_BACKLOG_ITEM_TASK_SUCCESS;
    payload: ApiActionSuccessPayloadForItem<ApiBacklogItemTask>;
    meta: ApiActionMetaDataRequestMeta<{}, { taskId: string }, undefined, { taskId: string }>;
}

export const apiDeleteBacklogItemTask = (
    taskId: string,
    payloadOverride: ApiPayloadBase = {}
): NoDataApiAction => {
    const result: NoDataApiAction = {
        type: API,
        payload: {
            ...{
                endpoint: `${getApiBaseUrl()}api/v1/tasks/${taskId}`,
                method: "DELETE",
                headers: { "Content-Type": APPLICATION_JSON, Accept: APPLICATION_JSON },
                types: buildActionTypes(ApiActionNames.DELETE_BACKLOG_ITEM_TASK)
            },
            ...payloadOverride
        }
    };
    addStandardMeta(result, { taskId }, { taskId });
    return result;
};

export type ApiPostBacklogItemTaskPayload = Partial<ApiBacklogItemTask> & {
    backlogitempartId?: string | null;
};

export interface ApiPostBacklogItemTaskRequestAction {
    type: typeof ActionTypes.API_POST_BACKLOG_ITEM_TASK_REQUEST;
    payload: {
        request: ApiPostBacklogItemTaskPayload;
    };
    meta: ApiActionMetaDataRequestMeta<
        ApiPostBacklogItemTaskPayload,
        { tempTaskId: string },
        undefined,
        { tempTaskId: string }
    >;
}

export interface ApiPostBacklogItemTaskSuccessAction {
    type: typeof ActionTypes.API_POST_BACKLOG_ITEM_TASK_SUCCESS;
    payload: ApiActionSuccessPayloadForItem<ApiBacklogItemTask>;
    meta: ApiActionMetaDataRequestMeta<
        ApiPostBacklogItemTaskPayload,
        { tempTaskId: string },
        undefined,
        { tempTaskId: string }
    >;
}

export interface ApiPostBacklogItemTaskFailureAction {
    type: typeof ActionTypes.API_POST_BACKLOG_ITEM_TASK_FAILURE;
    payload: any;
    meta: ApiActionMetaDataRequestMeta<
        ApiPostBacklogItemTaskPayload,
        { tempTaskId: string },
        undefined,
        { tempTaskId: string }
    >;
}

export const apiPostBacklogItemTask = (
    backlogItemId: string,
    task: Partial<BacklogItemTask>,
    backlogItemPartId: string | null,
    tempTaskId: string,
    payloadOverride: ApiPayloadBase = {}
): ApiAction<ApiPostBacklogItemTaskPayload, { tempTaskId: string }> => {
    const taskWithoutId: Partial<BacklogItemTask> = {
        friendlyId: task.friendlyId ? task.friendlyId : null,
        title: task.title,
        hours: task.hours,
        status: task.status,
        notes: task.notes
    };
    const data: ApiPostBacklogItemTaskPayload = {
        ...mapBacklogItemTaskToApiItem(taskWithoutId),
        ...(backlogItemPartId ? { backlogitempartId: backlogItemPartId } : {})
    };
    const result: ApiAction<ApiPostBacklogItemTaskPayload, { tempTaskId: string }> = {
        type: API,
        payload: {
            ...{
                endpoint: `${getApiBaseUrl()}api/v1/backlog-items/${backlogItemId}/tasks`,
                method: "POST",
                data,
                headers: { "Content-Type": APPLICATION_JSON, Accept: APPLICATION_JSON },
                types: buildActionTypes(ApiActionNames.POST_BACKLOG_ITEM_TASK)
            },
            ...payloadOverride
        }
    };
    addStandardMeta(result, { tempTaskId }, { tempTaskId });
    return result;
};

export type ApiPostBacklogItemTasksBulkPayload = {
    titles: string[];
    backlogitempartId?: string | null;
};

export interface ApiPostBacklogItemTasksBulkRequestAction {
    type: typeof ActionTypes.API_POST_BACKLOG_ITEM_TASKS_BULK_REQUEST;
    payload: {
        request: ApiPostBacklogItemTasksBulkPayload;
    };
    meta: ApiActionMetaDataRequestMeta<
        ApiPostBacklogItemTasksBulkPayload,
        { partId: string },
        undefined,
        { partId: string }
    >;
}

export interface ApiPostBacklogItemTasksBulkSuccessAction {
    type: typeof ActionTypes.API_POST_BACKLOG_ITEM_TASKS_BULK_SUCCESS;
    payload: ApiActionSuccessPayloadForCollection<ApiBacklogItemTask>;
    meta: ApiActionMetaDataRequestMeta<
        ApiPostBacklogItemTasksBulkPayload,
        { partId: string },
        undefined,
        { partId: string }
    >;
}

export interface ApiPostBacklogItemTasksBulkFailureAction {
    type: typeof ActionTypes.API_POST_BACKLOG_ITEM_TASKS_BULK_FAILURE;
    payload: any;
    meta: ApiActionMetaDataRequestMeta<
        ApiPostBacklogItemTasksBulkPayload,
        { partId: string },
        undefined,
        { partId: string }
    >;
}

export const apiPostBacklogItemTasksBulk = (
    backlogItemId: string,
    partId: string,
    titles: string[],
    payloadOverride: ApiPayloadBase = {}
): ApiAction<ApiPostBacklogItemTasksBulkPayload, { partId: string }> => {
    const data: ApiPostBacklogItemTasksBulkPayload = {
        titles,
        backlogitempartId: partId
    };
    const result: ApiAction<ApiPostBacklogItemTasksBulkPayload, { partId: string }> = {
        type: API,
        payload: {
            ...{
                endpoint: `${getApiBaseUrl()}api/v1/backlog-items/${backlogItemId}/tasks/bulk`,
                method: "POST",
                data,
                headers: { "Content-Type": APPLICATION_JSON, Accept: APPLICATION_JSON },
                types: buildActionTypes(ApiActionNames.POST_BACKLOG_ITEM_TASKS_BULK)
            },
            ...payloadOverride
        }
    };
    addStandardMeta(result, { partId }, { partId });
    return result;
};
