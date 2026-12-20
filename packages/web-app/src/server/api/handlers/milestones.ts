// externals
import { Request, Response } from "express";
import { StatusCodes } from "http-status-codes";
import { Op, Transaction } from "sequelize";

// libraries
import { ApiMilestone, logger } from "@atoll/shared";

// data access
import { sequelize } from "../../dataaccess/connection";
import { MilestoneDataModel } from "../../dataaccess/models/MilestoneDataModel";
import { BacklogItemMilestoneDataModel } from "../../dataaccess/models/BacklogItemMilestoneDataModel";
import { BacklogItemDataModel } from "../../dataaccess/models/BacklogItemDataModel";

// consts/enums
import { /* fetchMilestone, */ fetchMilestones, fetchMilestonesByBacklogItemId } from "./fetchers/milestoneFetcher";
import { deleteMilestone } from "./deleters/milestoneDeleter";

// utils
import { getParamsFromRequest } from "../utils/filterHelper";
import { addIdToBody, getSimpleUuid } from "../utils/uuidHelper";
import { respondWithError, respondWithFailedValidation, respondWithNotFound, respondWithObj } from "../utils/responder";
import { mapApiToDbMilestone } from "../../dataaccess/mappers/apiToDataAccessMappers";
import { mapDbToApiBacklogItemMilestone } from "../../dataaccess/mappers/dataAccessToApiMappers";
import { mapApiBacklogItemMilestoneToApiMilestone } from "../../dataaccess/mappers/apiToApiMappers";

export const milestonesGetHandler = async (req: Request, res) => {
    const params = getParamsFromRequest(req);
    const result = await fetchMilestones(params.projectId);
    if (result.status === StatusCodes.OK) {
        res.json(result);
    } else {
        res.status(result.status).json({
            status: result.status,
            message: result.message
        });
        console.log(`Unable to fetch milestones: ${result.message}`);
    }
};

export const milestonePostHandler = async (req: Request, res) => {
    const params = getParamsFromRequest(req);
    const milestoneDataObject = mapApiToDbMilestone({ ...addIdToBody(req.body), projectId: params.projectId });
    try {
        const addedMilestone = await MilestoneDataModel.create(milestoneDataObject);
        res.status(StatusCodes.CREATED).json({
            status: StatusCodes.CREATED,
            data: {
                item: addedMilestone
            }
        });
    } catch (err) {
        respondWithError(res, err);
    }
};

export const milestoneDeleteHandler = async (req: Request, res) => {
    const params = getParamsFromRequest(req);
    const result = await deleteMilestone(params.milestoneId);
    if (result.status === StatusCodes.OK) {
        res.json(result);
    } else {
        res.status(result.status).json({
            status: result.status,
            message: result.message
        });
        console.log(`Unable to delete milestone: ${result.message}`);
    }
};

export const milestonePutHandler = async (req: Request, res) => {
    const functionTag = "milestonePutHandler";
    const logContext = logger.info("starting call", [functionTag]);
    const queryParamItemId = req.params.milestoneId;
    if (!queryParamItemId) {
        respondWithFailedValidation(res, "Item ID is required in URI path for this operation");
        return;
    }
    const bodyItemId = req.body.id;
    if (bodyItemId && queryParamItemId != bodyItemId) {
        respondWithFailedValidation(
            res,
            `Item ID in URI path (${queryParamItemId}) should match Item ID in payload (${bodyItemId})`
        );
        return;
    }
    const newDataItem = mapApiToDbMilestone({ ...req.body, id: queryParamItemId });
    let transaction: Transaction;
    try {
        transaction = await sequelize.transaction({ isolationLevel: Transaction.ISOLATION_LEVELS.SERIALIZABLE });

        const milestone = await MilestoneDataModel.findOne({
            where: { id: queryParamItemId },
            transaction
        });
        if (!milestone) {
            if (transaction) {
                await transaction.commit();
                transaction = null;
            }
            respondWithNotFound(res, `Unable to find milestone to update with ID ${req.body.id}`);
        } else {
            await milestone.update(newDataItem, { transaction });
            if (transaction) {
                await transaction.commit();
                transaction = null;
            }
            respondWithObj(res, newDataItem);
        }
        logger.info("completed call", [functionTag]);
    } catch (err) {
        const errLogContext = logger.warn(`handling error "${err}"`, [functionTag], logContext);
        respondWithError(res, err);
    }
};

export const backlogItemMilestonesGetHandler = async (req: Request, res) => {
    const params = getParamsFromRequest(req);
    const result = await fetchMilestonesByBacklogItemId(params.backlogItemId);
    if (result.status === StatusCodes.OK) {
        res.json(result);
    } else {
        res.status(result.status).json({
            status: result.status,
            message: result.message
        });
        console.log(`Unable to fetch milestones related to backlog item ID "${params.backlogItemId}": ${result.message}`);
    }
};

export const backlogItemMilestonesPutHandler = async (req: Request, res) => {
    const functionTag = "backlogItemMilestonesPutHandler";
    const logContext = logger.info("starting call", [functionTag]);
    const params = getParamsFromRequest(req);
    if (!params.backlogItemId) {
        respondWithFailedValidation(res, "Backlog Item ID is required in URI path for this operation");
        return;
    }
    let transaction: Transaction;
    try {
        transaction = await sequelize.transaction({ isolationLevel: Transaction.ISOLATION_LEVELS.SERIALIZABLE });

        const backlogItem = await BacklogItemDataModel.findOne({
            where: { id: params.backlogItemId },
            transaction
        });
        if (!backlogItem) {
            if (transaction) {
                await transaction.commit();
                transaction = null;
            }
            respondWithNotFound(res, `Unable to find backlog item to update with ID ${params.backlogItemId}`);
        } else {
            const dbMilestones = await BacklogItemMilestoneDataModel.findAll({
                include: [{ model: MilestoneDataModel }, { model: BacklogItemDataModel, where: { id: params.backlogItemId } }],
                transaction
            });
            const existingMilestoneIds = dbMilestones.map((item) => {
                //                console.log(JSON.stringify(item, null, 2));
                const milestoneWithBacklogItem = mapDbToApiBacklogItemMilestone(item);
                const milestone = mapApiBacklogItemMilestoneToApiMilestone(milestoneWithBacklogItem);
                return milestone.id;
            });
            const requestedMilestoneIds = req.body.map((milestone) => milestone.milestoneId);
            const requestedMilestoneIdSet = new Set<string>(requestedMilestoneIds);
            const existingMilestoneIdSet = new Set<string>(existingMilestoneIds);
            const milestonesInRequest: string[] = requestedMilestoneIds;
            for (const milestoneId of milestonesInRequest) {
                if (!existingMilestoneIdSet.has(milestoneId)) {
                    await BacklogItemMilestoneDataModel.create(
                        {
                            id: getSimpleUuid(),
                            backlogitemId: params.backlogItemId,
                            milestoneId: milestoneId
                        },
                        {
                            transaction
                        }
                    );
                }
            }
            for (const milestoneId of existingMilestoneIds) {
                if (!requestedMilestoneIdSet.has(milestoneId)) {
                    await BacklogItemMilestoneDataModel.destroy({
                        where: {
                            backlogitemId: params.backlogItemId,
                            milestoneId: milestoneId
                        },
                        transaction
                    });
                }
            }
            if (transaction) {
                await transaction.commit();
                transaction = null;
            }
            const newDataItem = requestedMilestoneIds.map((milestoneId: string) => ({ milestoneId }));
            respondWithObj(res, newDataItem);
            logger.info("completed call", [functionTag]);
        }
    } catch (err) {
        const errLogContext = logger.warn(`handling error "${err}"`, [functionTag], logContext);
        respondWithError(res, err);
    }
};

export interface BulkBacklogItemMilestoneUpdate {
    backlogItemId: string;
    milestoneIds: string[];
}

export const backlogItemMilestonesBulkPutHandler = async (req: Request, res: Response) => {
    const functionTag = "backlogItemMilestonesBulkPutHandler";
    const logContext = logger.info("starting call", [functionTag]);
    const updates: BulkBacklogItemMilestoneUpdate[] = req.body?.updates;

    if (!Array.isArray(updates) || updates.length === 0) {
        respondWithFailedValidation(res, "updates array is required and must contain at least one item");
        return;
    }

    for (const update of updates) {
        if (
            !update ||
            typeof update.backlogItemId !== "string" ||
            !update.backlogItemId.trim() ||
            !Array.isArray(update.milestoneIds) ||
            !update.milestoneIds.every((id) => typeof id === "string" && id.trim().length > 0)
        ) {
            respondWithFailedValidation(
                res,
                "Each update must contain a non-empty backlogItemId string and an array of milestoneId strings"
            );
            return;
        }
    }

    let transaction: Transaction | null = null;
    try {
        transaction = await sequelize.transaction({ isolationLevel: Transaction.ISOLATION_LEVELS.SERIALIZABLE });

        const uniqueBacklogItemIds = Array.from(new Set(updates.map((u) => u.backlogItemId)));
        const existingBacklogItems = await BacklogItemDataModel.findAll({
            where: { id: { [Op.in]: uniqueBacklogItemIds } },
            transaction
        });
        const foundIds = new Set<string>(existingBacklogItems.map((item) => item.id));
        const missingIds = uniqueBacklogItemIds.filter((id) => !foundIds.has(id));
        if (missingIds.length > 0) {
            await transaction.rollback();
            transaction = null;
            respondWithNotFound(res, `Unable to find backlog item(s) to update: ${missingIds.join(", ")}`);
            return;
        }

        const resultItems: BulkBacklogItemMilestoneUpdate[] = [];
        for (const update of updates) {
            const dbMilestones = await BacklogItemMilestoneDataModel.findAll({
                where: { backlogitemId: update.backlogItemId },
                transaction
            });
            const existingMilestoneIds: string[] = dbMilestones.map((row) =>
                typeof row.getDataValue === "function" ? row.getDataValue("milestoneId") : (row as any).milestoneId
            );
            const existingMilestoneIdSet = new Set<string>(existingMilestoneIds);
            const requestedMilestoneIds = Array.from(new Set(update.milestoneIds));
            const requestedMilestoneIdSet = new Set<string>(requestedMilestoneIds);

            for (const milestoneId of requestedMilestoneIds) {
                if (!existingMilestoneIdSet.has(milestoneId)) {
                    await BacklogItemMilestoneDataModel.create(
                        {
                            id: getSimpleUuid(),
                            backlogitemId: update.backlogItemId,
                            milestoneId
                        },
                        { transaction }
                    );
                }
            }

            for (const milestoneId of existingMilestoneIds) {
                if (!requestedMilestoneIdSet.has(milestoneId)) {
                    await BacklogItemMilestoneDataModel.destroy({
                        where: {
                            backlogitemId: update.backlogItemId,
                            milestoneId
                        },
                        transaction
                    });
                }
            }

            resultItems.push({
                backlogItemId: update.backlogItemId,
                milestoneIds: requestedMilestoneIds
            });
        }

        await transaction.commit();
        transaction = null;

        respondWithObj(res, {
            status: StatusCodes.OK,
            data: {
                items: resultItems
            }
        });
        logger.info("completed call", [functionTag], logContext);
    } catch (err) {
        if (transaction) {
            try {
                await transaction.rollback();
            } catch (rollbackErr) {
                logger.warn(`rollback error "${rollbackErr}"`, [functionTag], logContext);
            }
            transaction = null;
        }
        logger.warn(`handling error "${err}"`, [functionTag], logContext);
        respondWithError(res, err);
    }
};
