// externals
import * as React from "react";

// interfaces/types
import type { SprintResourceItem, SprintViewSummaryItem, SprintViewTeamMember } from "@atoll/api-types";

// utils
import { buildSprintProgressWindow } from "../../utils/sprintProgressUtils";

// styles
import styles from "./SprintViewHeader.module.css";

export interface SprintViewHeaderProps {
    projectName: string;
    sprint: SprintResourceItem;
    sprints: SprintViewSummaryItem[];
    teamMembers?: SprintViewTeamMember[];
    focusedMemberId?: string | null;
    onSelectSprint: (sprintSlug: string) => void;
    onToggleStandupFocus?: (memberId: string) => void;
    onOpenPermalinkDialog?: () => void;
}

const MONTH_NAMES = [
    "January",
    "February",
    "March",
    "April",
    "May",
    "June",
    "July",
    "August",
    "September",
    "October",
    "November",
    "December"
];

interface ParsedIsoDate {
    year: number;
    monthName: string;
    day: number;
}

const parseIsoDate = (dateStr: string): ParsedIsoDate | null => {
    const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(dateStr.trim());
    if (!match) {
        return null;
    }
    const year = Number(match[1]);
    const monthIndex = Number(match[2]) - 1;
    const day = Number(match[3]);
    if (monthIndex < 0 || monthIndex > 11 || day < 1 || day > 31) {
        return null;
    }
    return {
        year,
        monthName: MONTH_NAMES[monthIndex],
        day
    };
};

export const formatDateRange = (startdate: string, finishdate: string): string => {
    if (!startdate || !finishdate) {
        return "";
    }
    const start = parseIsoDate(startdate);
    const finish = parseIsoDate(finishdate);
    if (!start || !finish) {
        return `${startdate} to ${finishdate}`;
    }
    if (start.year !== finish.year) {
        return `${start.monthName} ${start.day}, ${start.year} to ${finish.monthName} ${finish.day}, ${finish.year}`;
    }
    if (start.monthName !== finish.monthName) {
        return `${start.monthName} ${start.day} to ${finish.monthName} ${finish.day}, ${finish.year}`;
    }
    return `${start.monthName} ${start.day} to ${finish.day}, ${finish.year}`;
};

export const SprintViewHeader: React.FC<SprintViewHeaderProps> = ({
    projectName,
    sprint,
    sprints,
    teamMembers = [],
    focusedMemberId = null,
    onSelectSprint,
    onToggleStandupFocus,
    onOpenPermalinkDialog
}) => {
    const selectedSummary = sprints.find((item) => item.id === sprint.id);
    const currentSlug = selectedSummary?.slug || sprint.id;
    const progressWindow = buildSprintProgressWindow(sprints, sprint.id);

    const renderEllipsis = (side: "left" | "right") => (
        <span
            className={`${styles.timelineEllipsis} ${
                side === "left" ? styles.timelineEllipsisLeft : styles.timelineEllipsisRight
            }`}
            data-testid={`sprint-timeline-${side}-ellipsis`}
            aria-hidden="true"
        >
            <span className={styles.timelineEllipsisSquare} />
            <span className={styles.timelineEllipsisSquare} />
            <span className={styles.timelineEllipsisSquare} />
        </span>
    );

    return (
        <div className={styles.sprintHeaderBar} data-testid="sprint-view-header">
            <div className={styles.sprintIdentity}>
                <select
                    aria-label={`Select sprint for ${projectName}`}
                    className={styles.sprintSelect}
                    value={currentSlug}
                    onChange={(e) => onSelectSprint(e.target.value)}
                >
                    {sprints.map((item) => (
                        <option key={item.id} value={item.slug}>
                            {item.name}
                        </option>
                    ))}
                </select>
                {onOpenPermalinkDialog && (
                    <button
                        type="button"
                        className={styles.copyPermalinkButton}
                        data-testid="copy-permalink-button"
                        title="Copy Permalink"
                        aria-label="Copy Permalink"
                        onClick={onOpenPermalinkDialog}
                    >
                        <svg
                            width="16"
                            height="16"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            aria-hidden="true"
                        >
                            <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" />
                            <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" />
                        </svg>
                    </button>
                )}
                <span className={styles.dateRange}>{formatDateRange(sprint.startdate, sprint.finishdate)}</span>
                {progressWindow.items.length > 0 && (
                    <div className={styles.timeline} aria-label="Sprint timeline">
                        {progressWindow.showLeftEllipsis && renderEllipsis("left")}
                        {progressWindow.items.map((item, idx) => {
                            const isCurrent = item.positionState === "current";
                            const dotClassName =
                                item.positionState === "current"
                                    ? styles.timelineDotActive
                                    : item.positionState === "past"
                                      ? `${styles.timelineDot} ${styles.timelineDotPast}`
                                      : `${styles.timelineDot} ${styles.timelineDotFuture}`;
                            const nextItem = progressWindow.items[idx + 1];
                            const lineClassName =
                                nextItem && nextItem.positionState === "future"
                                    ? `${styles.timelineLine} ${styles.timelineLineFuture}`
                                    : `${styles.timelineLine} ${styles.timelineLinePast}`;

                            return (
                                <React.Fragment key={item.sprint.id}>
                                    <button
                                        type="button"
                                        className={dotClassName}
                                        title={item.sprint.name}
                                        aria-label={item.sprint.name}
                                        aria-current={isCurrent ? "step" : undefined}
                                        data-testid={`sprint-timeline-dot-${item.sprint.id}`}
                                        data-state={item.positionState}
                                        onClick={() => {
                                            if (!isCurrent) {
                                                onSelectSprint(item.sprint.slug);
                                            }
                                        }}
                                    />
                                    {nextItem && (
                                        <span
                                            className={lineClassName}
                                            data-testid="sprint-timeline-line"
                                            aria-hidden="true"
                                        />
                                    )}
                                </React.Fragment>
                            );
                        })}
                        {progressWindow.showRightEllipsis && renderEllipsis("right")}
                    </div>
                )}
            </div>
            {teamMembers.length > 0 && (
                <div className={styles.teamRoster} data-testid="sprint-team-roster">
                    {teamMembers.map((member) => {
                        const isFocused = focusedMemberId === member.id;
                        return (
                            <button
                                key={member.id}
                                type="button"
                                title={member.displayName}
                                aria-pressed={isFocused}
                                data-testid={`standup-member-${member.id}`}
                                className={`${styles.rosterAvatarButton} ${
                                    isFocused ? styles.rosterAvatarButtonFocused : ""
                                }`}
                                onClick={() => onToggleStandupFocus && onToggleStandupFocus(member.id)}
                            >
                                {member.avatarUrl ? (
                                    <img src={member.avatarUrl} alt={member.displayName} />
                                ) : (
                                    member.initials
                                )}
                            </button>
                        );
                    })}
                </div>
            )}
        </div>
    );
};
