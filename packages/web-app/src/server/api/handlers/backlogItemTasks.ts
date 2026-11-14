// externals
import { Request, Response } from "express";
import * as core from "express-serve-static-core";
import { StatusCodes } from "http-status-codes";
import { Op, CreateOptions, FindOptions, Transaction } from "sequelize";

// libraries
import {
    ApiBacklogItem,
    ApiBacklogItemTask,
    formatNumber
} from "@atoll/shared";

// data access
import { BacklogItemDataModel } from "../../dataaccess/models/BacklogItemDataModel";
import { BacklogItemPartDataModel } from "../../dataaccess/models/BacklogItemPartDataModel";
import { BacklogItemPartTaskDataModel } from "../../dataaccess/models/BacklogItemPartTaskDataModel";
import { BacklogItemTaskDataModel } from "../../dataaccess/models/BacklogItemTaskDataModel";

// consts/enums
import { BACKLOG_ITEM_TASK_RESOURCE_NAME } from "../../resourceNames";

// utils
import { buildResponseWithItem, isRestApiCollectionResult, isRestApiItemResult } from "../utils/responseBuilder";
import { getInvalidPatchMessage, getPatchedItem } from "../utils/patcher";
import { getUpdatedBacklogItemTaskWhenStatusChanges, getUpdatedBacklogItemWhenStatusChanges } from "../utils/statusChangeUtils";
import { mapDbToApiBacklogItem, mapDbToApiBacklogItemTask } from "../../dataaccess/mappers/dataAccessToApiMappers";
import { mapApiToDbBacklogItemTask } from "../../dataaccess/mappers/apiToDataAccessMappers";
import { respondWithError, respondWithFailedValidation, respondWithObj } from "../utils/responder";
import { respondedWithMismatchedItemIds } from "../utils/validationResponders";
import {
    abortWithErrorResponse,
    abortWithFailedValidationResponse,
    abortWithNotFoundResponse,
    beginSerializableTransaction,
    commitWithCreatedResponseIfNotAborted,
    finish,
    HandlerContext,
    handleUnexpectedErrorResponse,
    hasAborted,
    start
} from "./utils/handlerContext";
import { logError } from "./utils/serverLogger";
import { fetchBacklogItemTask, fetchBacklogItemTasks } from "./fetchers/backlogItemTaskFetcher";
import { deleteBacklogItemTask } from "./deleters/backlogItemTaskDeleter";
import { getParamsFromRequest } from "../utils/filterHelper";
import { addIdToBody } from "../utils/uuidHelper";
import { buildSelfLink } from "../../utils/linkBuilder";

export interface BacklogItemTaskGetParams extends core.ParamsDictionary {
    taskId?: string;
    itemId?: string;
}

export const backlogItemTasksGetHandler = async (req: Request, res: Response) => {
    try {
        const params = getParamsFromRequest(req);
        const itemsOrErrorResult = await fetchBacklogItemTasks(params.backlogItemId);
        if (isRestApiCollectionResult(itemsOrErrorResult)) {
            respondWithObj(res, itemsOrErrorResult);
        } else {
            respondWithObj(res, itemsOrErrorResult);
            logError(`backlogItemTasksGetHandler: ${itemsOrErrorResult.message} (error)`);
        }
    } catch (error) {
        respondWithError(res, error, "Unable to fetch backlog item tasks");
    }
};

const computeNextTaskFriendlyId = (
    backlogItemFriendlyId: string,
    existingTasks: BacklogItemTaskDataModel[]
): string => {
    const prefix = `${backlogItemFriendlyId}.`;
    let maxTaskNumber = 0;
    existingTasks.forEach((task) => {
        const taskFriendlyId = task.friendlyId || "";
        if (taskFriendlyId.startsWith(prefix)) {
            const suffix = taskFriendlyId.substring(prefix.length);
            const parsedNumber = parseInt(suffix, 10);
            if (!isNaN(parsedNumber) && parsedNumber > maxTaskNumber) {
                maxTaskNumber = parsedNumber;
            }
        }
    });
    const nextTaskNumber = maxTaskNumber + 1;
    if (nextTaskNumber > 99 && existingTasks.length >= 100) {
        throw new Error(`Maximum of 100 tasks allowed for backlog item "${backlogItemFriendlyId}"`);
    }
    return `${prefix}${formatNumber(nextTaskNumber, 2)}`;
};

const resolveTargetBacklogItemPartId = async (
    backlogItemId: string,
    requestedPartId: string | null | undefined,
    transaction: Transaction
): Promise<string | null> => {
    if (requestedPartId) {
        return requestedPartId;
    }
    const parts = await BacklogItemPartDataModel.findAll({
        where: { backlogitemId: backlogItemId },
        order: [["partIndex", "ASC"]],
        transaction
    });
    if (parts.length > 0) {
        return parts[parts.length - 1].id;
    }
    return null;
};

const createTaskInTransaction = async (
    backlogItemId: string,
    backlogItemFriendlyId: string,
    payload: Partial<ApiBacklogItemTask>,
    existingTasks: BacklogItemTaskDataModel[],
    targetBacklogItemPartId: string | null,
    transaction: Transaction
): Promise<{ dbTask: BacklogItemTaskDataModel; apiTask: ApiBacklogItemTask }> => {
    const bodyWithId: ApiBacklogItemTask = {
        ...addIdToBody(payload),
        backlogitemId: backlogItemId
    };

    if (!bodyWithId.friendlyId) {
        bodyWithId.friendlyId = computeNextTaskFriendlyId(backlogItemFriendlyId, existingTasks);
    }

    const updateTaskResult = getUpdatedBacklogItemTaskWhenStatusChanges(null, bodyWithId);
    const newTaskApiItem = updateTaskResult.backlogItemTask;
    const newTaskDbValues = mapApiToDbBacklogItemTask(newTaskApiItem);

    const addedDbTask = await BacklogItemTaskDataModel.create(newTaskDbValues, {
        transaction
    } as CreateOptions);

    if (targetBacklogItemPartId) {
        await BacklogItemPartTaskDataModel.create(
            {
                ...addIdToBody({
                    backlogitempartId: targetBacklogItemPartId,
                    backlogitemtaskId: addedDbTask.id
                })
            },
            { transaction } as CreateOptions
        );
    }

    const mappedTask = mapDbToApiBacklogItemTask(addedDbTask);
    return {
        dbTask: addedDbTask,
        apiTask: {
            ...mappedTask,
            links: [buildSelfLink(mappedTask, `/api/v1/${BACKLOG_ITEM_TASK_RESOURCE_NAME}/`)]
        }
    };
};

export const backlogItemTasksPostHandler = async (req: Request, res: Response) => {
    const handlerContext = start("backlogItemTasksPostHandler", res);
    const params = getParamsFromRequest(req);
    const backlogItemId = params.backlogItemId || req.body?.backlogitemId;

    if (!backlogItemId) {
        respondWithFailedValidation(res, "Backlog Item ID is required in URI path for this operation");
        finish(handlerContext);
        return;
    }

    if (req.body.backlogitemId && req.body.backlogitemId !== backlogItemId) {
        respondWithFailedValidation(
            res,
            `Backlog Item ID in URI path (${backlogItemId}) should match backlogitemId in payload (${req.body.backlogitemId})`
        );
        finish(handlerContext);
        return;
    }

    try {
        await beginSerializableTransaction(handlerContext);
        const transaction = handlerContext.transactionContext.transaction;

        const dbBacklogItem = await BacklogItemDataModel.findOne({
            where: { id: backlogItemId },
            transaction
        });

        if (!dbBacklogItem) {
            abortWithNotFoundResponse(handlerContext, `Unable to find backlogitem with ID ${backlogItemId}`);
        }

        let addedApiBacklogItemTask: ApiBacklogItemTask;

        if (!hasAborted(handlerContext)) {
            const existingTasks = await BacklogItemTaskDataModel.findAll({
                where: { backlogitemId: backlogItemId },
                transaction
            });

            if (existingTasks.length >= 100) {
                abortWithFailedValidationResponse(
                    handlerContext,
                    `Cannot add more than 100 tasks to backlog item with ID ${backlogItemId}`
                );
            }

            if (!hasAborted(handlerContext)) {
                const requestedPartId = req.body.backlogitempartId;
                const deletePartIdFromTaskPayload = { ...req.body };
                delete deletePartIdFromTaskPayload.backlogitempartId;

                const backlogItemFriendlyId = dbBacklogItem.friendlyId || dbBacklogItem.externalId || dbBacklogItem.id;
                const targetBacklogItemPartId = await resolveTargetBacklogItemPartId(
                    backlogItemId,
                    requestedPartId,
                    transaction
                );
                const created = await createTaskInTransaction(
                    backlogItemId,
                    backlogItemFriendlyId,
                    deletePartIdFromTaskPayload,
                    existingTasks,
                    targetBacklogItemPartId,
                    transaction
                );
                addedApiBacklogItemTask = created.apiTask;
            }
        }

        await commitWithCreatedResponseIfNotAborted(handlerContext, addedApiBacklogItemTask);
        finish(handlerContext);
    } catch (err) {
        await handleUnexpectedErrorResponse(handlerContext, err);
    }
};

export const backlogItemTasksBulkPostHandler = async (req: Request, res: Response) => {
    const handlerContext = start("backlogItemTasksBulkPostHandler", res);
    const params = getParamsFromRequest(req);
    const backlogItemId = params.backlogItemId || req.body?.backlogitemId;

    if (!backlogItemId) {
        respondWithFailedValidation(res, "Backlog Item ID is required in URI path for this operation");
        finish(handlerContext);
        return;
    }

    const rawTitles = req.body?.titles;
    if (!Array.isArray(rawTitles)) {
        respondWithFailedValidation(res, "titles must be an array of task title strings");
        finish(handlerContext);
        return;
    }

    const titles = rawTitles
        .map((title) => (typeof title === "string" ? title.trim() : ""))
        .filter((title) => title.length > 0);

    if (titles.length === 0) {
        respondWithFailedValidation(res, "At least one non-empty task title is required");
        finish(handlerContext);
        return;
    }

    try {
        await beginSerializableTransaction(handlerContext);
        const transaction = handlerContext.transactionContext.transaction;

        const dbBacklogItem = await BacklogItemDataModel.findOne({
            where: { id: backlogItemId },
            transaction
        });

        if (!dbBacklogItem) {
            abortWithNotFoundResponse(handlerContext, `Unable to find backlogitem with ID ${backlogItemId}`);
        }

        const addedApiBacklogItemTasks: ApiBacklogItemTask[] = [];

        if (!hasAborted(handlerContext)) {
            const existingTasks = await BacklogItemTaskDataModel.findAll({
                where: { backlogitemId: backlogItemId },
                transaction
            });

            if (existingTasks.length + titles.length > 100) {
                abortWithFailedValidationResponse(
                    handlerContext,
                    `Cannot add ${titles.length} tasks: maximum of 100 tasks allowed for backlog item with ID ${backlogItemId}`
                );
            }

            if (!hasAborted(handlerContext)) {
                const backlogItemFriendlyId = dbBacklogItem.friendlyId || dbBacklogItem.externalId || dbBacklogItem.id;
                const targetBacklogItemPartId = await resolveTargetBacklogItemPartId(
                    backlogItemId,
                    req.body?.backlogitempartId,
                    transaction
                );
                const allTasks = [...existingTasks];

                for (const title of titles) {
                    const created = await createTaskInTransaction(
                        backlogItemId,
                        backlogItemFriendlyId,
                        { title },
                        allTasks,
                        targetBacklogItemPartId,
                        transaction
                    );
                    allTasks.push(created.dbTask);
                    addedApiBacklogItemTasks.push(created.apiTask);
                }

                await transaction.commit();
                res.status(StatusCodes.CREATED).json({
                    status: StatusCodes.CREATED,
                    data: {
                        items: addedApiBacklogItemTasks
                    }
                });
            }
        }

        finish(handlerContext);
    } catch (err) {
        await handleUnexpectedErrorResponse(handlerContext, err);
    }
};

export const backlogItemTaskGetHandler = async (req: Request<BacklogItemTaskGetParams>, res: Response) => {
    try {
        const id = req.params.taskId || req.params.itemId;
        const itemOrErrorResult = await fetchBacklogItemTask(id);
        if (isRestApiItemResult(itemOrErrorResult)) {
            respondWithObj(res, itemOrErrorResult);
        } else {
            respondWithObj(res, itemOrErrorResult);
            logError(`backlogItemTaskGetHandler: ${itemOrErrorResult.message} (error)`);
        }
    } catch (error) {
        respondWithError(res, error, "Unable to fetch backlog item task");
    }
};

export const backlogItemTaskDeleteHandler = async (req: Request<BacklogItemTaskGetParams>, res: Response) => {
    try {
        const id = req.params.taskId || req.params.itemId;
        if (!id) {
            respondWithFailedValidation(res, "Task ID is required in URI path for DELETE");
            return;
        }
        const result = await deleteBacklogItemTask(id);
        if (isRestApiItemResult(result)) {
            respondWithObj(res, result);
        } else {
            respondWithObj(res, result);
            logError(`backlogItemTaskDeleteHandler: ${result.message} (error)`);
        }
    } catch (error) {
        respondWithError(res, error, "Unable to delete backlog item task");
    }
};

export const backlogItemTaskPutHandler = async (req: Request, res: Response) => {
    return backlogItemTaskPatchHandler(req, res);
};

export const backlogItemTaskPatchHandler = async (req: Request, res: Response) => {
    const handlerContext = start("backlogItemTaskPatchHandler", res);

    const queryParamItemId = req.params.taskId || req.params.itemId;

    if (!queryParamItemId) {
        respondWithFailedValidation(res, "Item ID is required in URI path for this operation");
        return;
    }

    const bodyItemId = req.body.id;
    if (respondedWithMismatchedItemIds(res, queryParamItemId, bodyItemId)) {
        return;
    }

    try {
        await beginSerializableTransaction(handlerContext);
        const dbBacklogItemTask = await BacklogItemTaskDataModel.findOne({
            where: { id: queryParamItemId },
            transaction: handlerContext.transactionContext.transaction
        });
        if (!dbBacklogItemTask) {
            abortWithNotFoundResponse(handlerContext, `Unable to find backlogitemtask to patch with ID ${queryParamItemId}`);
        }
        if (!hasAborted(handlerContext)) {
            const backlogItemId = dbBacklogItemTask.backlogitemId;
            const dbBacklogItem = await BacklogItemDataModel.findOne({
                where: { id: backlogItemId },
                transaction: handlerContext.transactionContext.transaction
            });
            if (!dbBacklogItem) {
                abortWithErrorResponse(
                    handlerContext,
                    `Unable to find backlogitem with ID ${backlogItemId}, ` +
                        `needed to patch backlogitemtask with ID ${queryParamItemId}`
                );
            }
            const originalApiBacklogItem = mapDbToApiBacklogItem(dbBacklogItem);

            if (!hasAborted(handlerContext)) {
                const originalApiBacklogItemTask = mapDbToApiBacklogItemTask(dbBacklogItemTask);
                const invalidPatchMessage = getInvalidPatchMessage(originalApiBacklogItemTask, req.body);
                if (invalidPatchMessage) {
                    abortWithFailedValidationResponse(handlerContext, `Unable to update task: ${invalidPatchMessage}`);
                } else if (req.body.title !== undefined && !String(req.body.title).trim()) {
                    abortWithFailedValidationResponse(handlerContext, "Task title cannot be empty");
                } else {
                    const nextFriendlyId =
                        req.body.friendlyId !== undefined ? req.body.friendlyId : originalApiBacklogItemTask.friendlyId;
                    if (nextFriendlyId) {
                        const duplicateTask = await BacklogItemTaskDataModel.findOne({
                            where: {
                                friendlyId: nextFriendlyId,
                                id: { [Op.ne]: queryParamItemId }
                            },
                            include: [
                                {
                                    model: BacklogItemDataModel,
                                    where: { projectId: dbBacklogItem.projectId },
                                    attributes: []
                                }
                            ],
                            transaction: handlerContext.transactionContext.transaction
                        });
                        if (duplicateTask) {
                            abortWithFailedValidationResponse(
                                handlerContext,
                                `A task with friendlyId "${nextFriendlyId}" already exists in this project`
                            );
                        }
                    }
                    if (!hasAborted(handlerContext)) {
                        const newDataItemTask = await patchBacklogItemTask(
                            handlerContext,
                            req.body,
                            originalApiBacklogItemTask,
                            dbBacklogItemTask
                        );

                        const newDataItem = await patchBacklogItem(handlerContext, req.body, originalApiBacklogItem, dbBacklogItem);

                        await handleResponseAndCommit(
                            newDataItemTask,
                            originalApiBacklogItemTask,
                            newDataItem,
                            res,
                            handlerContext
                        );
                    }
                }
            }
        }
        finish(handlerContext);
    } catch (err) {
        await handleUnexpectedErrorResponse(handlerContext, err);
    }
};

const patchBacklogItemTask = async (
    handlerContext: HandlerContext,
    reqBody: any,
    originalApiBacklogItemTask: ApiBacklogItemTask,
    dbBacklogItemTask: BacklogItemTaskDataModel
) => {
    let newDataItemTask = getPatchedItem(originalApiBacklogItemTask, reqBody);
    const updateBacklogItemTaskResult = getUpdatedBacklogItemTaskWhenStatusChanges(originalApiBacklogItemTask, newDataItemTask);
    newDataItemTask = updateBacklogItemTaskResult.changed ? updateBacklogItemTaskResult.backlogItemTask : newDataItemTask;
    await dbBacklogItemTask.update(newDataItemTask, { transaction: handlerContext.transactionContext.transaction });
    return mapDbToApiBacklogItemTask(dbBacklogItemTask);
};

const patchBacklogItem = async (
    handlerContext: HandlerContext,
    reqBody: any,
    originalApiBacklogItem: ApiBacklogItem,
    dbBacklogItem: BacklogItemDataModel
) => {
    let newDataItem: ApiBacklogItem;
    if (reqBody.status) {
        newDataItem = getPatchedItem(originalApiBacklogItem, { status: reqBody.status });
        const updateBacklogItemResult = getUpdatedBacklogItemWhenStatusChanges(originalApiBacklogItem, newDataItem);
        newDataItem = updateBacklogItemResult.changed ? updateBacklogItemResult.backlogItem : newDataItem;
        await dbBacklogItem.update(newDataItem, {
            transaction: handlerContext.transactionContext.transaction
        });
        return mapDbToApiBacklogItem(dbBacklogItem);
    }
    return originalApiBacklogItem;
};

const handleResponseAndCommit = async (
    newApiBacklogItemTask: ApiBacklogItemTask,
    originalApiBacklogItemTask: ApiBacklogItemTask,
    newApiBacklogItem: ApiBacklogItem,
    res: Response,
    handlerContext: HandlerContext
): Promise<void> => {
    const transaction = handlerContext.transactionContext.transaction;
    if (transaction) {
        await transaction.commit();
        handlerContext.transactionContext.transaction = null;
    }
    const extra = { backlogItem: newApiBacklogItem };
    const meta = originalApiBacklogItemTask ? { original: originalApiBacklogItemTask } : undefined;
    respondWithObj(res, buildResponseWithItem(newApiBacklogItemTask, extra, meta));
};
