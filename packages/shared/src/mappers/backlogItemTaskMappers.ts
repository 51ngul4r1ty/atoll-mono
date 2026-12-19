// interfaces/types
import { ApiBacklogItemTask, ApiBacklogItemTaskStatus } from "../types/apiModelTypes";
import { BacklogItemTask } from "../types/backlogItemTaskTypes";

// utils
import { dateToIsoDateString, isoDateStringToDate } from "../utils/apiPayloadConverters";
import { mapApiStatusToBacklogItem, mapBacklogItemStatusToApi } from "./statusMappers";

export const mapApiItemToBacklogItemTask = (apiItem: ApiBacklogItemTask): BacklogItemTask => ({
    id: apiItem.id,
    friendlyId: apiItem.friendlyId,
    title: apiItem.title,
    backlogItemId: apiItem.backlogitemId,
    hours: apiItem.hours,
    notes: apiItem.notes,
    startedAt: isoDateStringToDate(apiItem.startedAt),
    finishedAt: isoDateStringToDate(apiItem.finishedAt),
    status: mapApiStatusToBacklogItem(apiItem.status)
});

export const mapBacklogItemTaskToApiItem = (item: Partial<BacklogItemTask>): ApiBacklogItemTask => ({
    id: item.id,
    friendlyId: item.friendlyId,
    title: item.title,
    backlogitemId: item.backlogItemId,
    hours: item.hours,
    notes: item.notes,
    startedAt: dateToIsoDateString(item.startedAt),
    finishedAt: dateToIsoDateString(item.finishedAt),
    status: mapBacklogItemStatusToApi(item.status) as ApiBacklogItemTaskStatus
});
