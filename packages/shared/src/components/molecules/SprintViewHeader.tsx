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
    onOpenPermalinkDialog?: () => void;
}

const formatDateRange = (startdate: string, finishdate: string): string => {
    if (!startdate || !finishdate) {
        return "";
    }
    return `${startdate} to ${finishdate}`;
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
                <div className={styles.timeline} aria-label="Sprint timeline">
                    <span className={styles.timelineDot} />
                    <span className={styles.timelineDot} />
                    <span className={styles.timelineDotActive} />
                    <span className={styles.timelineDot} />
                    <span className={styles.timelineDot} />
                </div>
                {onOpenPermalinkDialog && (
                    <button
                        type="button"
                        className={styles.copyPermalinkButton}
                        data-testid="copy-permalink-button"
                        onClick={onOpenPermalinkDialog}
                    >
                        Copy Permalink
                    </button>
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
