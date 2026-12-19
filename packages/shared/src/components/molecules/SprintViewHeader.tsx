// externals
import * as React from "react";

// interfaces/types
import type { SprintResourceItem, SprintViewSummaryItem, SprintViewTeamMember } from "@atoll/api-types";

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
    onToggleStandupFocus
}) => {
    const selectedSummary = sprints.find((item) => item.id === sprint.id);
    const currentSlug = selectedSummary?.slug || sprint.id;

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
                <span className={styles.dateRange}>{formatDateRange(sprint.startdate, sprint.finishdate)}</span>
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
