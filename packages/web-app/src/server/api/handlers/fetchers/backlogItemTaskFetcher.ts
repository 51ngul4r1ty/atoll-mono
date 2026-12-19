// externals
import { FindOptions, Transaction } from "sequelize";

// libraries
import { ApiBacklogItemTask } from "@atoll/shared";

// data access
import { BacklogItemTaskDataModel } from "../../../dataaccess/models/BacklogItemTaskDataModel";

// consts/enums
import { BACKLOG_ITEM_TASK_RESOURCE_NAME } from "../../../resourceNames";

// utils
import { addWhereClauseToOptions } from "../../utils/sequelizeHelper";
import {
    buildNotFoundResponse,
    buildResponseFromCatchError,
    buildResponseWithItem,
    buildResponseWithItems,
    RestApiCollectionResult,
    RestApiErrorResult,
    RestApiItemResult
} from "../../utils/responseBuilder";
import { buildSelfLink } from "../../../utils/linkBuilder";
import { mapDbToApiBacklogItemTask } from "../../../dataaccess/mappers/dataAccessToApiMappers";

export type BacklogItemTasksResult = RestApiCollectionResult<ApiBacklogItemTask>;
export type BacklogItemTaskResult = RestApiItemResult<ApiBacklogItemTask>;

const buildBacklogItemTasksResult = (dbBacklogItemTasks): BacklogItemTasksResult => {
    const items = dbBacklogItemTasks.map((item) => {
        const backlogItemTask = mapDbToApiBacklogItemTask(item);
        const result: ApiBacklogItemTask = {
            ...backlogItemTask,
            links: [buildSelfLink(backlogItemTask, `/api/v1/${BACKLOG_ITEM_TASK_RESOURCE_NAME}/`)]
        };
        return result;
    });
    return buildResponseWithItems(items);
};

export const fetchBacklogItemTasks = async (
    backlogItemId: string,
    transaction?: Transaction
): Promise<BacklogItemTasksResult | RestApiErrorResult> => {
    try {
        const options: FindOptions = { order: [["friendlyId", "ASC"]] };
        if (transaction) {
            options.transaction = transaction;
        }
        addWhereClauseToOptions(options, "backlogitemId", backlogItemId);
        const dbBacklogItemTasks = await BacklogItemTaskDataModel.findAll(options);
        const result: BacklogItemTasksResult = buildBacklogItemTasksResult(dbBacklogItemTasks);
        return result;
    } catch (error) {
        return buildResponseFromCatchError(error);
    }
};

export const fetchBacklogItemTask = async (
    backlogItemTaskId: string,
    transaction?: Transaction
): Promise<BacklogItemTaskResult | RestApiErrorResult> => {
    try {
        const options: FindOptions = {};
        if (transaction) {
            options.transaction = transaction;
        }
        const dbBacklogItemTask = await BacklogItemTaskDataModel.findByPk(backlogItemTaskId, options);
        if (!dbBacklogItemTask) {
            return buildNotFoundResponse(`Unable to find backlog item task by ID ${backlogItemTaskId}`);
        }
        const backlogItemTask = mapDbToApiBacklogItemTask(dbBacklogItemTask);
        const result: ApiBacklogItemTask = {
            ...backlogItemTask,
            links: [buildSelfLink(backlogItemTask, `/api/v1/${BACKLOG_ITEM_TASK_RESOURCE_NAME}/`)]
        };
        return buildResponseWithItem(result);
    } catch (error) {
        return buildResponseFromCatchError(error);
    }
};
