// externals
import { StatusCodes } from "http-status-codes";
import { FindOptions, Op, Transaction } from "sequelize";

// libraries
import {
    ApiBacklogItemPart,
    ApiBacklogItemTask,
    ApiSprint,
    DateOnly,
    determineSprintStatus,
    isoDateStringToDate,
    Link,
    slugifySprintName,
    SprintStatus
} from "@atoll/shared";

// consts/enums
import {
    BACKLOG_ITEM_PART_RESOURCE_NAME,
    BACKLOG_ITEM_TASK_RESOURCE_NAME,
    SPRINT_BACKLOG_CHILD_RESOURCE_NAME,
    SPRINT_RESOURCE_NAME
} from "../../../resourceNames";

// data access
import {
    DB_INCLUDE_ALIAS_BACKLOGITEMPARTS,
    DB_INCLUDE_ALIAS_SPRINTBACKLOGITEMS,
    DB_INCLUDE_ALIAS_SPRINT
} from "../../../dataaccess/models/dataModelConsts";
import { SprintDataModel } from "../../../dataaccess/models/SprintDataModel";
import { SprintBacklogItemPartDataModel } from "../../../dataaccess/models/SprintBacklogItemPartDataModel";
import { BacklogItemPartDataModel } from "../../../dataaccess/models/BacklogItemPartDataModel";
import { BacklogItemPartTaskDataModel } from "../../../dataaccess/models/BacklogItemPartTaskDataModel";
import { BacklogItemDataModel } from "../../../dataaccess/models/BacklogItemDataModel";
import { BacklogItemTaskDataModel } from "../../../dataaccess/models/BacklogItemTaskDataModel";

// utils
import { buildLink, buildSelfLink, buildSimpleLink } from "../../../utils/linkBuilder";
import { buildOptionsFromParams, buildOptionsWithTransaction } from "../../utils/sequelizeHelper";
import {
    buildResponseFromCatchError,
    buildResponseWithItem,
    buildResponseWithItems,
    RestApiCollectionResult,
    RestApiErrorResult,
    RestApiItemResult
} from "../../utils/responseBuilder";
import {
    mapDbToApiBacklogItemPart,
    mapDbToApiBacklogItemTask,
    mapDbToApiSprint,
    mapDbToApiSprintBacklogItem
} from "../../../dataaccess/mappers/dataAccessToApiMappers";
import { buildBacklogItemFindOptionsIncludeForNested } from "../helpers/backlogItemHelper";

export type SprintItemsResult = RestApiCollectionResult<ApiSprint>;
export type SprintsResult = SprintItemsResult | RestApiErrorResult;

export type SprintItemResult = RestApiItemResult<ApiSprint>;
export type SprintResult = SprintItemResult | RestApiErrorResult;

export type PartAndSprintInfoForBacklogItem = {
    sprint: ApiSprint;
    backlogItemPart: ApiBacklogItemPart;
    backlogItemTasks?: ApiBacklogItemTask[];
};
export type PartAndSprintInfoForBacklogItemItemResult = RestApiCollectionResult<PartAndSprintInfoForBacklogItem>;
export type PartAndSprintInfoForBacklogItemsResult = PartAndSprintInfoForBacklogItemItemResult | RestApiErrorResult;

const RESOURCE_BASE_PATH = `/api/v1/${SPRINT_RESOURCE_NAME}/`;

export const buildSprintLinks = (sprint: ApiSprint) => {
    const links = [
        buildSelfLink(sprint, RESOURCE_BASE_PATH),
        buildSimpleLink(`${RESOURCE_BASE_PATH}${sprint.id}/${SPRINT_BACKLOG_CHILD_RESOURCE_NAME}`, "related:sprint-backlog-items")
    ];
    return links;
};

export const addLinkToLastSprint = (lastSprint: ApiSprint, sprint: ApiSprint) => {
    if (lastSprint) {
        lastSprint.links!.push(buildLink(sprint, RESOURCE_BASE_PATH, "next-item"));
    }
};

export const fetchSprints = async (projectId: string | null, archived?: string | null): Promise<SprintsResult> => {
    try {
        const options = buildOptionsFromParams({ projectId, archived });
        options.order = [
            ["startdate", "ASC"],
            ["name", "ASC"]
        ];
        const dbSprints = await SprintDataModel.findAll(options);
        const items: ApiSprint[] = [];
        let lastSprint: ApiSprint;
        dbSprints.forEach((dbSprint) => {
            const sprintWithoutLinks = mapDbToApiSprint(dbSprint);
            const sprint: ApiSprint = {
                ...sprintWithoutLinks,
                links: buildSprintLinks(sprintWithoutLinks)
            };
            addLinkToLastSprint(lastSprint, sprint);
            lastSprint = sprint;
            items.push(sprint);
        });
        const result: SprintItemsResult = buildResponseWithItems(items);
        return result;
    } catch (error) {
        return buildResponseFromCatchError(error);
    }
};

export const fetchSprint = async (sprintId: string, transaction?: Transaction): Promise<SprintResult> => {
    try {
        const options = buildOptionsWithTransaction({}, transaction);
        const sprint = await SprintDataModel.findByPk(sprintId, options);
        if (!sprint) {
            return {
                status: StatusCodes.NOT_FOUND,
                message: `Unable to find sprint with ID ${sprintId}.`
            };
        }
        const sprintItem = mapDbToApiSprint(sprint);
        const nextSprint = await fetchNextSprint(sprintItem.projectId, isoDateStringToDate(sprintItem.startdate), transaction);
        const links: Link[] = buildSprintLinks(sprintItem);
        if (nextSprint) {
            const nextSprintItem = mapDbToApiSprint(nextSprint);
            links.push(buildLink(nextSprintItem, RESOURCE_BASE_PATH, "next-item"));
        }
        const item: ApiSprint = {
            ...sprintItem,
            links
        };
        const result: SprintItemResult = buildResponseWithItem(item);
        return result;
    } catch (error) {
        return buildResponseFromCatchError(error);
    }
};

export const fetchNextSprint = async (
    projectId: string | null,
    currentSprintStartDate: Date,
    transaction?: Transaction
): Promise<SprintDataModel | null> => {
    if (!projectId) {
        throw new Error("fetchNextSprint called without providing projectId!");
    }
    if (!currentSprintStartDate) {
        throw new Error("fetchNextSprint called without providing currentSprintStartDate!");
    }
    if (!(currentSprintStartDate instanceof Date)) {
        throw new Error("fetchNextSprint called with currentSprintStartDate that is not a Date!");
    }
    const options: FindOptions = {
        where: {
            startdate: { [Op.gte]: currentSprintStartDate },
            projectId: { [Op.eq]: projectId }
        },
        order: [["startdate", "ASC"]],
        limit: 2
    };
    if (transaction) {
        options.transaction = transaction;
    }
    const sprintItems = await SprintDataModel.findAll(options);
    if (sprintItems.length === 0) {
        throw new Error(`fetchNextSprint unable to find sprint with date provided: ${currentSprintStartDate}`);
    }
    return sprintItems.length > 1 ? sprintItems[1] : null;
};

export const getIdForSprintContainingBacklogItemPart = async (
    backlogItemPartId: string,
    transaction?: Transaction
): Promise<string | null> => {
    const dbSprintBacklogItem = await SprintBacklogItemPartDataModel.findOne({
        where: { backlogitempartId: backlogItemPartId },
        transaction
    });
    const apiSprintBacklogItem = mapDbToApiSprintBacklogItem(dbSprintBacklogItem);
    return apiSprintBacklogItem ? apiSprintBacklogItem.sprintId : null;
};

export const fetchSprintsForBacklogItem = async (backlogItemId: string | null): Promise<SprintsResult> => {
    try {
        const backlogItemPartAlias = "backlogitempart";
        const sprintAlias = "sprint";
        const options = {
            include: [
                {
                    model: BacklogItemPartDataModel,
                    as: backlogItemPartAlias,
                    where: { backlogitemId: backlogItemId }
                },
                {
                    model: SprintDataModel,
                    as: sprintAlias
                }
            ]
        };
        const dbSbisWithSprintAndBacklogItem = await SprintBacklogItemPartDataModel.findAll(options);
        const items: ApiSprint[] = [];
        const sprintResourceBasePath = `/api/v1/${SPRINT_RESOURCE_NAME}/`;
        dbSbisWithSprintAndBacklogItem.forEach((dbSbiWithSprintAndBacklogItem) => {
            const dbSprint = dbSbiWithSprintAndBacklogItem[sprintAlias];
            const sprintWithoutLinks = mapDbToApiSprint(dbSprint);
            const sprint: ApiSprint = {
                ...sprintWithoutLinks,
                links: [buildSelfLink(sprintWithoutLinks, sprintResourceBasePath)]
            };
            items.push(sprint);
        });

        const result: SprintItemsResult = buildResponseWithItems(items);
        return result;
    } catch (error) {
        return buildResponseFromCatchError(error);
    }
};

export const fetchPartAndSprintInfoForBacklogItem = async (
    backlogItemId: string | null,
    transaction?: Transaction
): Promise<PartAndSprintInfoForBacklogItemsResult> => {
    try {
        const includeSprint = true;
        const options = buildOptionsWithTransaction(
            {
                include: buildBacklogItemFindOptionsIncludeForNested(includeSprint)
            },
            transaction
        );
        const dbBacklogItem: BacklogItemDataModel = await BacklogItemDataModel.findByPk(backlogItemId, options);
        const items: PartAndSprintInfoForBacklogItem[] = [];
        const sprintResourceBasePath = `/api/v1/${SPRINT_RESOURCE_NAME}/`;
        const backlogItemPartResourceBasePath = `/api/v1/${BACKLOG_ITEM_PART_RESOURCE_NAME}/`;
        const backlogItemTaskResourceBasePath = `/api/v1/${BACKLOG_ITEM_TASK_RESOURCE_NAME}/`;
        const dbBacklogItemParts: BacklogItemPartDataModel[] = dbBacklogItem[DB_INCLUDE_ALIAS_BACKLOGITEMPARTS] || [];

        const partIds = dbBacklogItemParts.map((part) => part.id);
        const allDbTasksForBacklogItem = await BacklogItemTaskDataModel.findAll(
            buildOptionsWithTransaction({ where: { backlogitemId: backlogItemId } }, transaction)
        );
        const dbPartTaskLinks =
            partIds.length > 0
                ? await BacklogItemPartTaskDataModel.findAll(
                      buildOptionsWithTransaction({ where: { backlogitempartId: { [Op.in]: partIds } } }, transaction)
                  )
                : [];

        const apiTasksById = new Map<string, ApiBacklogItemTask>();
        allDbTasksForBacklogItem.forEach((dbTask) => {
            const taskWithoutLinks = mapDbToApiBacklogItemTask(dbTask);
            apiTasksById.set(taskWithoutLinks.id, {
                ...taskWithoutLinks,
                links: [buildSelfLink(taskWithoutLinks, backlogItemTaskResourceBasePath)]
            });
        });

        const taskIdsByPartId = new Map<string, string[]>();
        const linkedTaskIds = new Set<string>();
        dbPartTaskLinks.forEach((link) => {
            if (!taskIdsByPartId.has(link.backlogitempartId)) {
                taskIdsByPartId.set(link.backlogitempartId, []);
            }
            taskIdsByPartId.get(link.backlogitempartId).push(link.backlogitemtaskId);
            linkedTaskIds.add(link.backlogitemtaskId);
        });

        const sortTasksByFriendlyId = (tasks: ApiBacklogItemTask[]) => {
            tasks.sort((a, b) => (a.friendlyId || "").localeCompare(b.friendlyId || "", undefined, { numeric: true }));
        };

        dbBacklogItemParts.forEach((dbBacklogItemPart) => {
            const backlogItemPartWithoutLinks = mapDbToApiBacklogItemPart(dbBacklogItemPart);
            const backlogItemPart: ApiBacklogItemPart = {
                ...backlogItemPartWithoutLinks,
                links: [buildSelfLink(backlogItemPartWithoutLinks, backlogItemPartResourceBasePath)]
            };
            const partTaskIds = taskIdsByPartId.get(dbBacklogItemPart.id) || [];
            const backlogItemTasks: ApiBacklogItemTask[] = [];
            partTaskIds.forEach((taskId) => {
                const task = apiTasksById.get(taskId);
                if (task) {
                    backlogItemTasks.push(task);
                }
            });
            sortTasksByFriendlyId(backlogItemTasks);
            const dbSprintBacklogItems = dbBacklogItemPart[DB_INCLUDE_ALIAS_SPRINTBACKLOGITEMS];
            const backlogItemCount = dbSprintBacklogItems?.length || 0;
            if (!backlogItemCount) {
                items.push({
                    sprint: null,
                    backlogItemPart,
                    backlogItemTasks
                });
            } else {
                dbSprintBacklogItems.forEach((dbSprintBacklogItem) => {
                    const dbSprint = dbSprintBacklogItem[DB_INCLUDE_ALIAS_SPRINT];
                    if (!dbSprint) {
                        throw new Error(
                            `Unexpected condition- a single sprint should be matched for Backlog Item ID` +
                                ` ${dbSprintBacklogItem.backlogitemId}, but 0 were`
                        );
                    } else {
                        const sprintWithoutLinks = mapDbToApiSprint(dbSprint);
                        const sprint: ApiSprint = {
                            ...sprintWithoutLinks,
                            links: [buildSelfLink(sprintWithoutLinks, sprintResourceBasePath)]
                        };
                        items.push({
                            sprint,
                            backlogItemPart,
                            backlogItemTasks
                        });
                    }
                });
            }
        });

        const unlinkedTasks: ApiBacklogItemTask[] = [];
        apiTasksById.forEach((task, taskId) => {
            if (!linkedTaskIds.has(taskId)) {
                unlinkedTasks.push(task);
            }
        });
        if (unlinkedTasks.length > 0 && items.length > 0) {
            const targetItem = items[items.length - 1];
            targetItem.backlogItemTasks = [...(targetItem.backlogItemTasks || []), ...unlinkedTasks];
            sortTasksByFriendlyId(targetItem.backlogItemTasks);
        }

        const result: PartAndSprintInfoForBacklogItemItemResult = buildResponseWithItems(items);
        return result;
    } catch (error) {
        return buildResponseFromCatchError(error);
    }
};

export const sprintByDisplayIdFetcher = async (projectId: string, sprintDisplayId: string): Promise<SprintResult> => {
    const sprintsResult = await fetchSprints(projectId);
    if (!("data" in sprintsResult)) {
        return sprintsResult;
    }
    const normalizedTarget = sprintDisplayId.trim().toLowerCase();
    const activeSprints = sprintsResult.data.items.filter((sprint) => !sprint.archived);
    let matchingSprint: ApiSprint | undefined;

    if (normalizedTarget === "--curr--") {
        matchingSprint = activeSprints.find(
            (sprint) =>
                determineSprintStatus(DateOnly.fromISODate(sprint.startdate), DateOnly.fromISODate(sprint.finishdate)) ===
                SprintStatus.InProgress
        );
    } else if (normalizedTarget === "--next--") {
        matchingSprint = activeSprints.find(
            (sprint) =>
                determineSprintStatus(DateOnly.fromISODate(sprint.startdate), DateOnly.fromISODate(sprint.finishdate)) ===
                SprintStatus.NotStarted
        );
    } else {
        matchingSprint = sprintsResult.data.items.find(
            (sprint) => slugifySprintName(sprint.name) === normalizedTarget || sprint.id.toLowerCase() === normalizedTarget
        );
    }

    if (!matchingSprint) {
        return {
            status: StatusCodes.NOT_FOUND,
            message: `Unable to find sprint "${sprintDisplayId}".`
        };
    }
    return buildResponseWithItem(matchingSprint);
};
