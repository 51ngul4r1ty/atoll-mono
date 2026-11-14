// externals
import * as React from "react";

// interfaces/types
import type { SprintResourceItem, SprintViewSummaryItem } from "@atoll/api-types";

// styles
import styles from "./SprintViewHeader.module.css";

export interface SprintViewHeaderProps {
    projectName: string;
    sprint: SprintResourceItem;
    sprints: SprintViewSummaryItem[];
    onSelectSprint: (sprintSlug: string) => void;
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
    onSelectSprint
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
            </div>
        </div>
    );
};
