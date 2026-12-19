// externals
import * as React from "react";

// interfaces/types
import type { SprintViewTaskItem, SprintViewTeamMember } from "@atoll/api-types";

// components
import { TaskIcon } from "../atoms/icons/TaskIcon";

// styles
import styles from "./SprintTaskCard.module.css";

export interface SprintTaskCardProps {
    task: SprintViewTaskItem;
    assignee?: SprintViewTeamMember | null;
}

const formatTaskEstimate = (hours: number | null): string => {
    if (hours === null || hours === undefined) {
        return "";
    }
    if (hours < 1) {
        return `${Math.round(hours * 60)} MINS`;
    }
    return hours === 1 ? "1 HR" : `${hours} HRS`;
};

const formatElapsedTime = (startedAt: string | null): string => {
    if (!startedAt) {
        return "";
    }
    const startMs = Date.parse(startedAt);
    if (Number.isNaN(startMs)) {
        return "";
    }
    const diffMinutes = Math.max(0, Math.floor((Date.now() - startMs) / 60000));
    if (diffMinutes < 60) {
        return `${diffMinutes} mins`;
    }
    const diffHours = Math.floor(diffMinutes / 60);
    if (diffHours < 24) {
        return `${diffHours}h`;
    }
    const diffDays = Math.floor(diffHours / 24);
    return `${diffDays}d`;
};

export const SprintTaskCard: React.FC<SprintTaskCardProps> = ({ task, assignee }) => {
    const elapsed = formatElapsedTime(task.startedAt);
    return (
        <div className={styles.taskCard} data-testid={`sprint-task-${task.friendlyId || task.id}`}>
            <div className={styles.taskCardHeader}>
                <span className={styles.taskCardHeaderLeft}>
                    <span className={styles.taskIcon} data-testid="sprint-task-icon" aria-hidden="true">
                        <TaskIcon invertColors />
                    </span>
                    <span>{task.friendlyId || "TASK"}</span>
                </span>
                <span>{formatTaskEstimate(task.hours)}</span>
            </div>
            <div className={styles.taskCardBody}>{task.title}</div>
            {(elapsed || assignee) && (
                <div className={styles.taskCardFooter}>
                    <span>{elapsed}</span>
                    {assignee ? (
                        <span className={styles.assigneeAvatar} title={assignee.displayName}>
                            {assignee.avatarUrl ? <img src={assignee.avatarUrl} alt={assignee.displayName} /> : assignee.initials}
                        </span>
                    ) : null}
                </div>
            )}
        </div>
    );
};
