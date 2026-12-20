// externals
import * as React from "react";

// interfaces/types
import type { SprintViewBacklogItem, SprintViewTeamMember, SprintViewTriageItem } from "@atoll/api-types";
import type { ApiBacklogItemStatus } from "../../types/apiModelTypes";
import { BacklogItemStatus } from "../../types/backlogItemEnums";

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
    onStoryStatusChange?: (backlogItemPartId: string, newStatus: BacklogItemStatus) => void;
}

type WorkflowColumnKey = "not_started" | "in_progress" | "code_review" | "testing" | "accept" | "ready_to_release" | "released";

type LowercaseApiStatus = Lowercase<ApiBacklogItemStatus>;

const API_STATUS_TO_COLUMN_KEY: Record<LowercaseApiStatus, WorkflowColumnKey> = {
    n: "not_started",
    p: "in_progress",
    d: "code_review",
    c: "testing",
    t: "accept",
    a: "ready_to_release",
    r: "released"
};

const WORKFLOW_COLUMNS: Array<{
    key: WorkflowColumnKey;
    label: string;
    matches: string[];
    storyMatches?: string[];
    targetStatus: BacklogItemStatus | null;
}> = [
    {
        key: "not_started",
        label: "Not Started",
        matches: ["", "n", "not started", "not_started", "todo", "open"],
        targetStatus: BacklogItemStatus.NotStarted
    },
    {
        key: "in_progress",
        label: "In Progress",
        matches: ["i", "p", "in progress", "in_progress", "started", "busy"],
        targetStatus: BacklogItemStatus.InProgress
    },
    {
        key: "code_review",
        label: "Code Review",
        matches: ["c", "code review", "code_review", "review"],
        storyMatches: ["d", "done", "code review", "code_review", "review"],
        targetStatus: BacklogItemStatus.Done
    },
    {
        key: "testing",
        label: "Testing",
        matches: ["t", "testing", "qa"],
        storyMatches: ["c", "code reviewed", "code_reviewed", "reviewed", "testing", "qa"],
        targetStatus: BacklogItemStatus.CodeReviewed
    },
    {
        key: "accept",
        label: "Accept",
        matches: ["a", "accept", "accepted"],
        storyMatches: ["t", "tested", "accept"],
        targetStatus: BacklogItemStatus.Tested
    },
    {
        key: "ready_to_release",
        label: "Ready to Release",
        matches: ["rr", "ready to release", "ready_to_release"],
        storyMatches: ["a", "accepted", "rr", "ready to release", "ready_to_release"],
        targetStatus: BacklogItemStatus.Accepted
    },
    {
        key: "released",
        label: "Released",
        matches: ["r", "d", "done", "released", "closed"],
        storyMatches: ["r", "released", "closed"],
        targetStatus: BacklogItemStatus.Released
    }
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
export const resolveStoryColumnKey = (status: string | null | undefined): WorkflowColumnKey | null => {
    const normalized = (status || "").trim().toLowerCase();
    if (!normalized) {
        return null;
    }
    if (Object.prototype.hasOwnProperty.call(API_STATUS_TO_COLUMN_KEY, normalized)) {
        return API_STATUS_TO_COLUMN_KEY[normalized as LowercaseApiStatus];
    }
    const matched = WORKFLOW_COLUMNS.find((col) => (col.storyMatches ?? col.matches).includes(normalized));
    return matched ? matched.key : null;
};

export const SprintBoard: React.FC<SprintBoardProps> = ({
    backlogItems,
    triageItems = [],
    teamMembers = [],
    onStoryStatusChange
}) => {
    const [draggingStory, setDraggingStory] = React.useState<{
        backlogItemPartId: string;
        sourceColumnKey: string;
    } | null>(null);
    const [dragOverTarget, setDragOverTarget] = React.useState<{
        backlogItemPartId: string;
        columnKey: string;
    } | null>(null);
    const [collapsedItemIds, setCollapsedItemIds] = React.useState<Record<string, boolean>>({});

    const clearDragState = React.useCallback(() => {
        setDraggingStory(null);
        setDragOverTarget(null);
    }, []);

    const toggleItemExpanded = React.useCallback(
        (itemKey: string) => {
            clearDragState();
            setCollapsedItemIds((prev) => ({
                ...prev,
                [itemKey]: !prev[itemKey]
            }));
        },
        [clearDragState]
    );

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
                        <div className={styles.columnHeadersRow}>
                            <div className={styles.columnHeaderGutterSpacer} data-testid="sprint-column-header-gutter" aria-hidden="true" />
                            <div className={styles.columnHeaders}>
                                {WORKFLOW_COLUMNS.map((col) => {
                                    const isDisabledColumn = draggingStory !== null && col.targetStatus === null;
                                    const headerClassName = isDisabledColumn
                                        ? `${styles.columnHeader} ${styles.disabledTarget}`
                                        : styles.columnHeader;
                                    return (
                                        <div
                                            key={col.key}
                                            className={headerClassName}
                                            data-testid={`sprint-column-header-${col.key}`}
                                            aria-disabled={isDisabledColumn || undefined}
                                        >
                                            {col.label}
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                        {backlogItems.map((item, index) => {
                            const itemKey = item.backlogItemPartId || item.id;
                            const itemLabel = item.friendlyId || item.storyPhrase;
                            const tasks = item.tasks || [];
                            const hasTasks = tasks.length > 0;
                            const isExpanded = hasTasks && !collapsedItemIds[itemKey];
                            const showStoryBox = !hasTasks || !isExpanded;
                            const storyColumnKey = showStoryBox ? resolveStoryColumnKey(item.status) : null;
                            return (
                                <div key={itemKey} className={styles.backlogRowContainer} data-testid={`sprint-backlog-row-${itemKey}`}>
                                    <div className={styles.backlogRowGutter}>
                                        <div className={styles.rankBadgeWrapper}>
                                            <span className={styles.rankBadge} data-testid={`sprint-rank-badge-${itemKey}`}>
                                                {index + 1}
                                            </span>
                                        </div>
                                        {hasTasks ? (
                                            <button
                                                type="button"
                                                className={styles.expandToggleButton}
                                                data-testid={`sprint-expand-toggle-${itemKey}`}
                                                data-state={isExpanded ? "expanded" : "collapsed"}
                                                aria-expanded={isExpanded}
                                                aria-label={isExpanded ? `Collapse ${itemLabel} tasks` : `Expand ${itemLabel} tasks`}
                                                onClick={() => toggleItemExpanded(itemKey)}
                                            >
                                                <span className={styles.dashedLineSegment} aria-hidden="true" />
                                                <span className={styles.expandToggleIcons} aria-hidden="true">
                                                    {isExpanded ? (
                                                        <>
                                                            <svg
                                                                className={styles.expandToggleArrow}
                                                                viewBox="0 0 8 6"
                                                                data-arrow="down"
                                                            >
                                                                <polygon points="1,1 7,1 4,5" fill="currentColor" />
                                                            </svg>
                                                            <svg
                                                                className={styles.expandToggleCircle}
                                                                viewBox="0 0 14 14"
                                                                data-icon="minus"
                                                            >
                                                                <circle cx="7" cy="7" r="6.5" fill="currentColor" />
                                                                <line
                                                                    x1="4"
                                                                    y1="7"
                                                                    x2="10"
                                                                    y2="7"
                                                                    stroke="#ffffff"
                                                                    strokeWidth="1.75"
                                                                    strokeLinecap="round"
                                                                />
                                                            </svg>
                                                            <svg
                                                                className={styles.expandToggleArrow}
                                                                viewBox="0 0 8 6"
                                                                data-arrow="up"
                                                            >
                                                                <polygon points="1,5 7,5 4,1" fill="currentColor" />
                                                            </svg>
                                                        </>
                                                    ) : (
                                                        <>
                                                            <svg
                                                                className={styles.expandToggleArrow}
                                                                viewBox="0 0 8 6"
                                                                data-arrow="up"
                                                            >
                                                                <polygon points="1,5 7,5 4,1" fill="currentColor" />
                                                            </svg>
                                                            <svg
                                                                className={styles.expandToggleCircle}
                                                                viewBox="0 0 14 14"
                                                                data-icon="plus"
                                                            >
                                                                <circle cx="7" cy="7" r="6.5" fill="currentColor" />
                                                                <line
                                                                    x1="4"
                                                                    y1="7"
                                                                    x2="10"
                                                                    y2="7"
                                                                    stroke="#ffffff"
                                                                    strokeWidth="1.75"
                                                                    strokeLinecap="round"
                                                                />
                                                                <line
                                                                    x1="7"
                                                                    y1="4"
                                                                    x2="7"
                                                                    y2="10"
                                                                    stroke="#ffffff"
                                                                    strokeWidth="1.75"
                                                                    strokeLinecap="round"
                                                                />
                                                            </svg>
                                                            <svg
                                                                className={styles.expandToggleArrow}
                                                                viewBox="0 0 8 6"
                                                                data-arrow="down"
                                                            >
                                                                <polygon points="1,1 7,1 4,5" fill="currentColor" />
                                                            </svg>
                                                        </>
                                                    )}
                                                </span>
                                                <span className={styles.dashedLineSegment} aria-hidden="true" />
                                            </button>
                                        ) : (
                                            <div
                                                className={styles.disabledDashedLine}
                                                data-testid={`sprint-dashed-line-disabled-${itemKey}`}
                                                aria-hidden="true"
                                            />
                                        )}
                                    </div>
                                    <div className={styles.backlogRow}>
                                        <div className={styles.backlogRowHeader} data-testid={`sprint-backlog-header-${itemKey}`}>
                                            <div className={styles.backlogRowTitle}>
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
                                                    <span>{item.storyPhrase}</span>
                                                    {item.reasonPhrase ? (
                                                        <span
                                                            className={styles.rolePhrase}
                                                            data-testid={`sprint-reason-phrase-${itemKey}`}
                                                        >
                                                            {`, ${item.reasonPhrase}`}
                                                        </span>
                                                    ) : null}
                                                </span>
                                            </div>
                                            <span className={styles.pointsBadge}>
                                                {item.estimate !== null && item.estimate !== undefined ? `${item.estimate} POINTS` : ""}
                                            </span>
                                        </div>
                                        <div className={styles.rowColumns}>
                                            {WORKFLOW_COLUMNS.map((col) => {
                                                const columnTasks = tasks.filter((task) => resolveColumnKey(task.status) === col.key);
                                                const showStoryStatusBlock = showStoryBox && storyColumnKey === col.key;
                                            const isDisabledColumn = draggingStory !== null && col.targetStatus === null;
                                            const isValidDropTarget =
                                                draggingStory !== null &&
                                                col.targetStatus !== null &&
                                                draggingStory.backlogItemPartId === item.backlogItemPartId;
                                            const isActiveDropTarget =
                                                isValidDropTarget &&
                                                dragOverTarget?.backlogItemPartId === item.backlogItemPartId &&
                                                dragOverTarget?.columnKey === col.key &&
                                                col.key !== draggingStory.sourceColumnKey;
                                            const cellClassName = [
                                                styles.statusCell,
                                                isDisabledColumn ? styles.disabledTarget : "",
                                                isActiveDropTarget ? styles.dropTargetActive : ""
                                            ]
                                                .filter(Boolean)
                                                .join(" ");
                                            return (
                                                <div
                                                    key={col.key}
                                                    className={cellClassName}
                                                    data-testid={`sprint-cell-${item.backlogItemPartId}-${col.key}`}
                                                    aria-disabled={isDisabledColumn || undefined}
                                                    onDragOver={(e) => {
                                                        if (!isValidDropTarget) {
                                                            return;
                                                        }
                                                        e.preventDefault();
                                                        if (e.dataTransfer) {
                                                            e.dataTransfer.dropEffect = "move";
                                                        }
                                                        if (
                                                            dragOverTarget?.backlogItemPartId !== item.backlogItemPartId ||
                                                            dragOverTarget?.columnKey !== col.key
                                                        ) {
                                                            setDragOverTarget({
                                                                backlogItemPartId: item.backlogItemPartId,
                                                                columnKey: col.key
                                                            });
                                                        }
                                                    }}
                                                    onDragLeave={() => {
                                                        if (
                                                            dragOverTarget?.backlogItemPartId === item.backlogItemPartId &&
                                                            dragOverTarget?.columnKey === col.key
                                                        ) {
                                                            setDragOverTarget(null);
                                                        }
                                                    }}
                                                    onDrop={(e) => {
                                                        e.preventDefault();
                                                        if (
                                                            isValidDropTarget &&
                                                            col.targetStatus !== null &&
                                                            col.key !== draggingStory.sourceColumnKey
                                                        ) {
                                                            onStoryStatusChange?.(item.backlogItemPartId, col.targetStatus);
                                                        }
                                                        clearDragState();
                                                    }}
                                                >
                                                    {showStoryStatusBlock ? (
                                                        <div
                                                            draggable
                                                            className={styles.storyStatusBlock}
                                                            data-testid={`sprint-story-status-${item.friendlyId || item.id}`}
                                                            onDragStart={(e) => {
                                                                if (e.dataTransfer) {
                                                                    e.dataTransfer.effectAllowed = "move";
                                                                    e.dataTransfer.setData("text/plain", item.backlogItemPartId);
                                                                }
                                                                setDraggingStory({
                                                                    backlogItemPartId: item.backlogItemPartId,
                                                                    sourceColumnKey: col.key
                                                                });
                                                            }}
                                                            onDragEnd={clearDragState}
                                                        />
                                                    ) : !showStoryBox ? (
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
                                                    ) : null}
                                                </div>
                                            );
                                        })}
                                        </div>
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
