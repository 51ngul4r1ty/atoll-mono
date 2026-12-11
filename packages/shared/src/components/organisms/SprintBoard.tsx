// externals
import * as React from "react";

// interfaces/types
import type { SprintViewBacklogItem, SprintViewTeamMember, SprintViewTriageItem } from "@atoll/api-types";

// components
import { SprintTaskCard } from "../molecules/SprintTaskCard";

// styles
import styles from "./SprintBoard.module.css";

export interface SprintBoardProps {
    backlogItems: SprintViewBacklogItem[];
    triageItems?: SprintViewTriageItem[];
    teamMembers?: SprintViewTeamMember[];
}

const WORKFLOW_COLUMNS = [
    { key: "not_started", label: "Not Started", matches: ["", "n", "not started", "not_started", "todo", "open"] },
    { key: "in_progress", label: "In Progress", matches: ["i", "p", "in progress", "in_progress", "started"] },
    { key: "code_review", label: "Code Review", matches: ["cr", "code review", "code_review", "review"] },
    { key: "testing", label: "Testing", matches: ["t", "testing", "qa"] },
    { key: "accept", label: "Accept", matches: ["a", "accept", "accepted"] },
    { key: "ready_to_release", label: "Ready to Release", matches: ["rr", "ready to release", "ready_to_release"] },
    { key: "released", label: "Released", matches: ["r", "d", "done", "released", "closed"] }
];

const resolveColumnKey = (status: string | null | undefined): string => {
    const normalized = (status || "").trim().toLowerCase();
    const matched = WORKFLOW_COLUMNS.find((col) => col.matches.includes(normalized));
    return matched ? matched.key : "not_started";
};

/**
 * Resolves a taskless backlog item's status to a workflow column key,
 * returning null when the status is missing or does not match any column.
 */
export const resolveStoryColumnKey = (status: string | null | undefined): string | null => {
    const normalized = (status || "").trim().toLowerCase();
    if (!normalized) {
        return null;
    }
    const matched = WORKFLOW_COLUMNS.find((col) => col.matches.includes(normalized));
    return matched ? matched.key : null;
};

const formatBacklogItemTitle = (item: SprintViewBacklogItem): string => {
    if (item.rolePhrase && item.reasonPhrase) {
        return `${item.rolePhrase}, ${item.storyPhrase} ${item.reasonPhrase}`.trim();
    }
    if (item.rolePhrase) {
        return `${item.rolePhrase}, ${item.storyPhrase}`.trim();
    }
    return item.storyPhrase;
};

export const SprintBoard: React.FC<SprintBoardProps> = ({ backlogItems, triageItems = [], teamMembers = [] }) => {
    const membersById = React.useMemo(() => {
        const map = new Map<string, SprintViewTeamMember>();
        teamMembers.forEach((m) => map.set(m.id, m));
        return map;
    }, [teamMembers]);

    return (
        <div className={styles.sprintBoardWrapper} data-testid="sprint-board">
            {triageItems.length > 0 && (
                <div className={styles.triageColumn} data-testid="sprint-triage-column">
                    <div className={styles.triageHeader}>Triage</div>
                    {triageItems.map((triage) => (
                        <div key={triage.id} className={styles.triageCard}>
                            <div className={styles.triageCardHeader}>
                                <span>{triage.friendlyId || "ISSUE"}</span>
                                <span>{triage.estimate !== null ? `${triage.estimate} POINTS` : ""}</span>
                            </div>
                            <div className={styles.triageCardBody}>
                                {triage.category ? <div className={styles.triageCardCategory}>{triage.category}</div> : null}
                                <div>{triage.title}</div>
                                {triage.ageDays !== null ? <div className={styles.triageCardAge}>{triage.ageDays}d</div> : null}
                            </div>
                        </div>
                    ))}
                </div>
            )}
            <div className={styles.sprintBoard}>
                {!backlogItems.length ? (
                    <div className={styles.emptyBoard}>No backlog items are planned for this sprint yet.</div>
                ) : (
                    <>
                        <div className={styles.columnHeaders}>
                            {WORKFLOW_COLUMNS.map((col) => (
                                <div key={col.key} className={styles.columnHeader}>
                                    {col.label}
                                </div>
                            ))}
                        </div>
                        {backlogItems.map((item, index) => {
                            const tasks = item.tasks || [];
                            const isTaskless = tasks.length === 0;
                            const storyColumnKey = isTaskless ? resolveStoryColumnKey(item.status) : null;
                            return (
                                <div key={item.backlogItemPartId || item.id} className={styles.backlogRow}>
                                    <div className={styles.backlogRowHeader}>
                                        <div className={styles.backlogRowTitle}>
                                            <span className={styles.rankBadge}>{index + 1}</span>
                                            {item.friendlyId ? <span className={styles.friendlyId}>{item.friendlyId}</span> : null}
                                            <span>{formatBacklogItemTitle(item)}</span>
                                        </div>
                                        <span className={styles.pointsBadge}>
                                            {item.estimate !== null && item.estimate !== undefined ? `${item.estimate} POINTS` : ""}
                                        </span>
                                    </div>
                                    <div className={styles.rowColumns}>
                                        {WORKFLOW_COLUMNS.map((col) => {
                                            const columnTasks = tasks.filter(
                                                (task) => resolveColumnKey(task.status) === col.key
                                            );
                                            const showStoryStatusBlock = isTaskless && storyColumnKey === col.key;
                                            return (
                                                <div key={col.key} className={styles.statusCell}>
                                                    {showStoryStatusBlock ? (
                                                        <div
                                                            className={styles.storyStatusBlock}
                                                            data-testid={`sprint-story-status-${item.friendlyId || item.id}`}
                                                        />
                                                    ) : (
                                                        columnTasks.map((task) => (
                                                            <SprintTaskCard
                                                                key={task.id}
                                                                task={task}
                                                                assignee={
                                                                    task.assignedToUserId
                                                                        ? membersById.get(task.assignedToUserId) || null
                                                                        : null
                                                                }
                                                            />
                                                        ))
                                                    )}
                                                </div>
                                            );
                                        })}
                                    </div>
                                </div>
                            );
                        })}
                    </>
                )}
            </div>
        </div>
    );
};
