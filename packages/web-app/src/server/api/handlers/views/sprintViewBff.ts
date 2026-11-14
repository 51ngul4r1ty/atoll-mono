// externals
import { Request, Response } from "express";
import { Op } from "sequelize";

// libraries
import { ApiSprint, DateOnly, determineSprintStatus, slugifySprintName, SprintStatus } from "@atoll/shared";
import type { SprintViewBacklogItem, SprintViewBffData, SprintViewSummaryItem, SprintViewTaskItem } from "@atoll/api-types";

// data access
import { BacklogItemPartTaskDataModel } from "../../../dataaccess/models/BacklogItemPartTaskDataModel";
import { BacklogItemTaskDataModel } from "../../../dataaccess/models/BacklogItemTaskDataModel";
import { mapDbToApiBacklogItemTask } from "../../../dataaccess/mappers/dataAccessToApiMappers";

// utils
import { getParamsFromRequest } from "../../utils/filterHelper";
import { projectByDisplayIdFetcher } from "../fetchers/projectFetcher";
import { fetchSprints } from "../fetchers/sprintFetcher";
import { fetchSprintBacklogItemsWithLinks } from "../fetchers/sprintBacklogItemFetcher";
import { isRestApiCollectionResult } from "../../utils/responseBuilder";
import { respondWithError, respondWithNotFound, respondWithObj } from "../../utils/responder";
import { logError } from "../utils/serverLogger";

const buildSprintSummary = (sprint: ApiSprint): SprintViewSummaryItem => ({
    id: sprint.id,
    name: sprint.name,
    slug: slugifySprintName(sprint.name) || sprint.id,
    startdate: sprint.startdate,
    finishdate: sprint.finishdate,
    status: SprintStatus[determineSprintStatus(DateOnly.fromISODate(sprint.startdate), DateOnly.fromISODate(sprint.finishdate))]
});

const resolveSprintByDisplayId = (sprints: ApiSprint[], sprintDisplayId: string): ApiSprint | null => {
    const normalizedTarget = sprintDisplayId.trim().toLowerCase();
    const matchBySlugOrId = sprints.find(
        (sprint) => slugifySprintName(sprint.name) === normalizedTarget || sprint.id.toLowerCase() === normalizedTarget
    );
    return matchBySlugOrId || null;
};

const fetchTasksByPartIds = async (partIds: string[]): Promise<Map<string, SprintViewTaskItem[]>> => {
    const tasksByPartId = new Map<string, SprintViewTaskItem[]>();
    if (partIds.length === 0) {
        return tasksByPartId;
    }
    const partTaskLinks = await BacklogItemPartTaskDataModel.findAll({
        where: { backlogitempartId: { [Op.in]: partIds } }
    });
    if (partTaskLinks.length === 0) {
        return tasksByPartId;
    }
    const taskIds = Array.from(new Set(partTaskLinks.map((link) => link.backlogitemtaskId)));
    const dbTasks = await BacklogItemTaskDataModel.findAll({
        where: { id: { [Op.in]: taskIds } }
    });
    const apiTasksById = new Map<string, ReturnType<typeof mapDbToApiBacklogItemTask>>();
    dbTasks.forEach((dbTask) => {
        const apiTask = mapDbToApiBacklogItemTask(dbTask);
        apiTasksById.set(apiTask.id, apiTask);
    });

    partTaskLinks.forEach((link) => {
        const task = apiTasksById.get(link.backlogitemtaskId);
        if (!task) {
            return;
        }
        const existing = tasksByPartId.get(link.backlogitempartId) || [];
        existing.push({
            id: task.id,
            backlogItemPartId: link.backlogitempartId,
            friendlyId: task.friendlyId || null,
            title: task.title,
            status: task.status || null,
            hours: task.hours ?? null,
            startedAt: task.startedAt ? String(task.startedAt) : null,
            finishedAt: task.finishedAt ? String(task.finishedAt) : null,
            createdAt: String(task.createdAt),
            updatedAt: String(task.updatedAt)
        });
        tasksByPartId.set(link.backlogitempartId, existing);
    });

    tasksByPartId.forEach((tasks) => {
        tasks.sort((a, b) => (a.friendlyId || "").localeCompare(b.friendlyId || "", undefined, { numeric: true }));
    });

    return tasksByPartId;
};

export const sprintViewBffGetHandler = async (req: Request, res: Response) => {
    const params = getParamsFromRequest(req);
    const projectDisplayId = params.projectDisplayId;
    const sprintDisplayId = params.sprintDisplayId;

    const projectFetchResult = await projectByDisplayIdFetcher(projectDisplayId);
    if (!isRestApiCollectionResult(projectFetchResult)) {
        respondWithObj(res, projectFetchResult);
        logError(`sprintViewBffGetHandler: ${projectFetchResult.message} (error retrieving project)`);
        return;
    }
    if (!projectFetchResult || (projectFetchResult.data?.items?.length || 0) === 0) {
        respondWithNotFound(res, `No matching project with display ID "${projectDisplayId}" found.`);
        return;
    }
    if (projectFetchResult.data.items.length > 1) {
        respondWithError(res, `Too many matching projects with display ID "${projectDisplayId}" found.`);
        return;
    }

    const project = projectFetchResult.data.items[0];
    const sprintsResult = await fetchSprints(project.id);
    if (!isRestApiCollectionResult(sprintsResult)) {
        respondWithObj(res, sprintsResult);
        logError(`sprintViewBffGetHandler: ${sprintsResult.message} (error retrieving sprints)`);
        return;
    }

    const sprints = sprintsResult.data.items;
    const sprintSummaries = sprints.map(buildSprintSummary);
    const targetSprint = resolveSprintByDisplayId(sprints, sprintDisplayId);

    if (!targetSprint) {
        respondWithNotFound(res, `Unable to find sprint "${sprintDisplayId}" in project "${project.name}".`);
        return;
    }

    const sprintBacklogResult = await fetchSprintBacklogItemsWithLinks(targetSprint.id);
    if (!isRestApiCollectionResult(sprintBacklogResult)) {
        respondWithObj(res, sprintBacklogResult);
        logError(`sprintViewBffGetHandler: ${sprintBacklogResult.message} (error retrieving sprint backlog items)`);
        return;
    }

    const rawBacklogItems = sprintBacklogResult.data.items;
    const partIds = rawBacklogItems.map((item) => item.backlogItemPartId).filter(Boolean);
    const tasksByPartId = await fetchTasksByPartIds(partIds);

    const sprintBacklogItems: SprintViewBacklogItem[] = rawBacklogItems.map((item) => ({
        id: item.id,
        backlogItemPartId: item.backlogItemPartId,
        friendlyId: item.friendlyId || null,
        type: item.type,
        rolePhrase: item.rolePhrase || null,
        storyPhrase: item.storyPhrase,
        reasonPhrase: item.reasonPhrase,
        estimate: item.estimate ?? null,
        displayindex: item.displayindex,
        status: item.status,
        tasks: tasksByPartId.get(item.backlogItemPartId) || []
    }));

    const data: SprintViewBffData = {
        project: {
            id: project.id,
            name: project.name
        },
        sprint: targetSprint as any,
        sprints: sprintSummaries,
        sprintBacklogItems,
        emptyReason: null
    };

    respondWithObj(res, {
        status: sprintBacklogResult.status,
        data
    });
};
