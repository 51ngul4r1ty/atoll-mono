// interfaces/types
import type { ApiResourceItemLink, ServerCollectionResponse, ServerItemResponse } from "./common";

export type SprintResourceItem = {
    id: string;
    projectId: string;
    name: string;
    startdate: string; // e.g. "2022-04-27";
    finishdate: string; // e.g. "2022-05-10";
    plannedPoints: number;
    acceptedPoints: number;
    velocityPoints: number;
    usedSplitPoints: number;
    remainingSplitPoints: number;
    totalPoints: number;
    archived: false;
    createdAt: string;
    updatedAt: string;
    version: number;
    description: string;
    links: ApiResourceItemLink[];
};

export type SprintsServerResponse = ServerCollectionResponse<SprintResourceItem>;

export type SprintServerResponse = ServerItemResponse<SprintResourceItem>;

export type SprintViewSummaryItem = {
    id: string;
    name: string;
    slug: string;
    startdate: string;
    finishdate: string;
    status: string;
};

export type SprintViewTaskItem = {
    id: string;
    backlogItemPartId: string;
    friendlyId: string | null;
    title: string;
    status: string | null;
    hours: number | null;
    assignedToUserId?: string | null;
    startedAt: string | null;
    finishedAt: string | null;
    createdAt: string;
    updatedAt: string;
};

export type SprintViewBacklogItem = {
    id: string;
    backlogItemPartId: string;
    friendlyId: string | null;
    type: string;
    rolePhrase: string | null;
    storyPhrase: string;
    reasonPhrase: string;
    estimate: number | null;
    displayindex: number;
    status: string;
    tasks: SprintViewTaskItem[];
};

export type SprintViewEmptyReason = "NO_CURRENT_SPRINT" | "NO_NEXT_SPRINT" | "NO_SELECTED_PROJECT" | null;

export type SprintViewTriageItem = {
    id: string;
    friendlyId: string | null;
    estimate: number | null;
    category: string | null;
    title: string;
    ageDays: number | null;
};

export type SprintViewTeamMember = {
    id: string;
    displayName: string;
    initials: string;
    avatarUrl?: string | null;
};

export type SprintViewBffData = {
    project: {
        id: string;
        name: string;
    };
    sprint: SprintResourceItem | null;
    sprints: SprintViewSummaryItem[];
    sprintBacklogItems: SprintViewBacklogItem[];
    emptyReason: SprintViewEmptyReason;
    triageItems?: SprintViewTriageItem[];
    teamMembers?: SprintViewTeamMember[];
};
