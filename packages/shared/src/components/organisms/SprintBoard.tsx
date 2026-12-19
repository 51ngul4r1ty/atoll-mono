// externals
import * as React from "react";

// interfaces/types
import type { SprintViewBacklogItem, SprintViewTeamMember, SprintViewTriageItem } from "@atoll/api-types";

// components
import { IssueIcon } from "../atoms/icons/IssueIcon";
import { StoryIcon } from "../atoms/icons/StoryIcon";
import { SprintTaskCard } from "../molecules/SprintTaskCard";

// styles
import styles from "./SprintBoard.module.css";

export interface SprintBoardProps {
    backlogItems: SprintViewBacklogItem[];
    triageItems?: SprintViewTriageItem[];
    teamMembers?: SprintViewTeamMember[];
}

type WorkflowColumnKey = "not_started" | "in_progress" | "code_review" | "testing" | "accept" | "ready_to_release" | "released";

const WORKFLOW_COLUMNS: Array<{
    key: WorkflowColumnKey;
    label: string;
    matches: string[];
}> = [
    {
        key: "not_started",
        label: "Not Started",
        matches: ["", "n", "not started", "not_started", "todo", "open"]
    },
    {
        key: "in_progress",
        label: "In Progress",
        matches: ["i", "p", "in progress", "in_progress", "started", "busy"]
    },
    {
        key: "code_review",
        label: "Code Review",
        matches: ["c", "code review", "code_review", "review"]
    },
    {
        key: "testing",
        label: "Testing",
        matches: ["t", "testing", "qa"]
    },
    {
        key: "accept",
        label: "Accept",
        matches: ["a", "accept", "accepted"]
    },
    {
        key: "ready_to_release",
        label: "Ready to Release",
        matches: ["rr", "ready to release", "ready_to_release"]
    },
    {
        key: "released",
        label: "Released",
        matches: ["r", "d", "done", "released", "closed"]
    }
];

const resolveColumnKey = (status: string | null | undefined): string => {
    const normalized = (status || "").trim().toLowerCase();
    const matched = WORKFLOW_COLUMNS.find((col) => col.matches.includes(normalized));
    return matched ? matched.key : "not_started";
};

const formatBacklogItemBody = (item: SprintViewBacklogItem): string => {
    if (item.reasonPhrase) {
        return `${item.storyPhrase} ${item.reasonPhrase}`.trim();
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
                                <div
                                    key={col.key}
                                    className={styles.columnHeader}
                                    data-testid={`sprint-column-header-${col.key}`}
                                >
                                    {col.label}
                                </div>
                            ))}
                        </div>
                        {backlogItems.map((item, index) => {
                            const itemKey = item.backlogItemPartId || item.id;
                            const tasks = item.tasks || [];
                            return (
                                <div key={itemKey} className={styles.backlogRow} data-testid={`sprint-backlog-row-${itemKey}`}>
                                    <div className={styles.backlogRowHeader} data-testid={`sprint-backlog-header-${itemKey}`}>
                                        <div className={styles.backlogRowTitle}>
                                            <span className={styles.rankBadge} data-testid={`sprint-rank-badge-${itemKey}`}>
                                                {index + 1}
                                            </span>
                                            <span
                                                className={styles.backlogItemIcon}
                                                data-testid={`sprint-item-icon-${itemKey}`}
                                                data-item-type={item.type?.toLowerCase() === "issue" ? "issue" : "story"}
                                                aria-hidden="true"
                                            >
                                                {item.type?.toLowerCase() === "issue" ? (
                                                    <IssueIcon invertColors />
                                                ) : (
                                                    <StoryIcon invertColors />
                                                )}
                                            </span>
                                            {item.friendlyId ? <span className={styles.friendlyId}>{item.friendlyId}</span> : null}
                                            <span className={styles.backlogItemTitleText}>
                                                {item.rolePhrase ? (
                                                    <span
                                                        className={styles.rolePhrase}
                                                        data-testid={`sprint-role-phrase-${itemKey}`}
                                                    >
                                                        {`${item.rolePhrase}, `}
                                                    </span>
                                                ) : null}
                                                <span>{formatBacklogItemBody(item)}</span>
                                            </span>
                                        </div>
                                        <span className={styles.pointsBadge}>
                                            {item.estimate !== null && item.estimate !== undefined ? `${item.estimate} POINTS` : ""}
                                        </span>
                                    </div>
                                    <div className={styles.rowColumns}>
                                        {WORKFLOW_COLUMNS.map((col) => {
                                            const columnTasks = tasks.filter((task) => resolveColumnKey(task.status) === col.key);
                                            return (
                                                <div
                                                    key={col.key}
                                                    className={styles.statusCell}
                                                    data-testid={`sprint-cell-${item.backlogItemPartId}-${col.key}`}
                                                >
                                                    {columnTasks.map((task) => (
                                                        <SprintTaskCard
                                                            key={task.id}
                                                            task={task}
                                                            assignee={
                                                                task.assignedToUserId
                                                                    ? membersById.get(task.assignedToUserId) || null
                                                                    : null
                                                            }
                                                        />
                                                    ))}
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
