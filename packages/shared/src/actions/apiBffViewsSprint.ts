// GET_BFF_VIEWS_SPRINT

// actions
import * as ActionTypes from "./actionTypes";
import * as ApiActionNames from "./apiActionNames";

// config
import { getApiBaseUrl } from "../config";

// consts/enums
import { API } from "../middleware/apiConsts";
import { APPLICATION_JSON } from "../constants";

// interfaces/types
import type { NoDataApiAction, ApiActionMetaDataRequestMeta } from "../middleware/apiTypes";
import type { SprintViewBffData } from "@atoll/api-types";

// utils
import { buildActionTypes } from "./utils/apiActionUtils";
import { encodeForUrl } from "../utils/urlUtils";

export interface ApiGetBffViewsSprintResponsePayload {
    response: {
        status: number;
        data: SprintViewBffData;
    };
}

export interface ApiGetBffViewsSprintSuccessAction {
    type: typeof ActionTypes.API_GET_BFF_VIEWS_SPRINT_SUCCESS;
    payload: ApiGetBffViewsSprintResponsePayload;
    meta?: ApiActionMetaDataRequestMeta<{}>;
}

export interface ApiGetBffViewsSprintFailureAction {
    type: typeof ActionTypes.API_GET_BFF_VIEWS_SPRINT_FAILURE;
    payload: {
        status?: number;
        message?: string;
        error?: { message?: string };
    };
    meta?: ApiActionMetaDataRequestMeta<{}>;
}

export const apiBffViewsSprint = (projectDisplayId: string, sprintDisplayId: string): NoDataApiAction => ({
    type: API,
    payload: {
        endpoint: `${getApiBaseUrl()}api/v1/bff/views/project/${encodeForUrl(projectDisplayId)}/sprint/${encodeForUrl(
            sprintDisplayId
        )}`,
        method: "GET",
        headers: { "Content-Type": APPLICATION_JSON, Accept: APPLICATION_JSON },
        types: buildActionTypes(ApiActionNames.GET_BFF_VIEWS_SPRINT)
    }
});

export const apiBffViewsDefaultSprint = (): NoDataApiAction => ({
    type: API,
    payload: {
        endpoint: `${getApiBaseUrl()}api/v1/bff/views/sprint`,
        method: "GET",
        headers: { "Content-Type": APPLICATION_JSON, Accept: APPLICATION_JSON },
        types: buildActionTypes(ApiActionNames.GET_BFF_VIEWS_SPRINT)
    }
});
