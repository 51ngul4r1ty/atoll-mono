// externals
import * as React from "react";

// interfaces/types
import type { SprintViewBacklogItem, SprintViewTaskItem } from "@atoll/api-types";

// styles
import styles from "./SprintBoard.module.css";

export interface SprintBoardProps {
    backlogItems: SprintViewBacklogItem[];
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

const formatBacklogItemTitle = (item: SprintViewBacklogItem): string => {
    if (item.rolePhrase && item.reasonPhrase) {
        return `${item.rolePhrase}, ${item.storyPhrase} ${item.reasonPhrase}`.trim();
    }
    if (item.rolePhrase) {
        return `${item.rolePhrase}, ${item.storyPhrase}`.trim();
    }
    return item.storyPhrase;
};

const formatTaskEstimate = (hours: number | null): string => {
    if (hours === null || hours === undefined) {
        return "";
    }
    if (hours < 1) {
        return `${Math.round(hours * 60)} MINS`;
    }
    return hours === 1 ? "1 HR" : `${hours} HRS`;
};

const renderTaskCard = (task: SprintViewTaskItem) => (
    <div key={task.id} className={styles.taskCard} data-testid={`sprint-task-${task.friendlyId || task.id}`}>
        <div className={styles.taskCardHeader}>
            <span>{task.friendlyId || "TASK"}</span>
            <span>{formatTaskEstimate(task.hours)}</span>
        </div>
        <div className={styles.taskCardBody}>{task.title}</div>
    </div>
);

export const SprintBoard: React.FC<SprintBoardProps> = ({ backlogItems }) => {
    if (!backlogItems.length) {
        return (
            <div className={styles.sprintBoard}>
                <div className={styles.emptyBoard}>No backlog items are planned for this sprint yet.</div>
            </div>
        );
    }

    return (
        <div className={styles.sprintBoard} data-testid="sprint-board">
            <div className={styles.columnHeaders}>
                {WORKFLOW_COLUMNS.map((col) => (
                    <div key={col.key} className={styles.columnHeader}>
                        {col.label}
                    </div>
                ))}
            </div>
            {backlogItems.map((item, index) => (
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
                            const columnTasks = (item.tasks || []).filter((task) => resolveColumnKey(task.status) === col.key);
                            return (
                                <div key={col.key} className={styles.statusCell}>
                                    {columnTasks.map(renderTaskCard)}
                                </div>
                            );
                        })}
                    </div>
                </div>
            ))}
        </div>
    );
};
