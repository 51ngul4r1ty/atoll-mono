// externals
import { StatusCodes } from "http-status-codes";
import { DestroyOptions, FindOptions, InstanceDestroyOptions, Transaction } from "sequelize";

// data access
import { BacklogItemPartTaskDataModel } from "../../../dataaccess/models/BacklogItemPartTaskDataModel";
import { BacklogItemTaskDataModel } from "../../../dataaccess/models/BacklogItemTaskDataModel";

// utils
import { buildOptionsWithTransaction } from "../../utils/sequelizeHelper";
import { buildResponseFromCatchError, buildResponseWithItem } from "../../utils/responseBuilder";
import { mapDbToApiBacklogItemTask } from "../../../dataaccess/mappers/dataAccessToApiMappers";

export const deleteBacklogItemTask = async (taskId: string | null, transaction?: Transaction) => {
    try {
        const findItemOptions: FindOptions = buildOptionsWithTransaction({ where: { id: taskId } }, transaction);
        const item = await BacklogItemTaskDataModel.findOne(findItemOptions);
        if (!item) {
            return {
                status: StatusCodes.NOT_FOUND,
                message: `Backlog item task ${taskId} was not found`
            };
        }
        const backlogItemTask = mapDbToApiBacklogItemTask(item);
        const partTaskDestroyOptions: DestroyOptions = buildOptionsWithTransaction(
            { where: { backlogitemtaskId: taskId } },
            transaction
        );
        await BacklogItemPartTaskDataModel.destroy(partTaskDestroyOptions);
        const destroyOptions: InstanceDestroyOptions = buildOptionsWithTransaction(undefined, transaction);
        await item.destroy(destroyOptions);
        return buildResponseWithItem(backlogItemTask);
    } catch (error) {
        return buildResponseFromCatchError(error);
    }
};
