// externals
import * as React from "react";
import { useEffect, useState } from "react";
import Helmet from "react-helmet";

// interfaces/types
import type { SprintViewBffData } from "@atoll/api-types";

// components
import { TopMenuPanelContainer } from "../containers/TopMenuPanelContainer";
import { SprintViewHeader } from "../components/molecules/SprintViewHeader";
import { SprintPermalinkDialog } from "../components/molecules/SprintPermalinkDialog";
import { SprintBoard } from "../components/organisms/SprintBoard";

// utils
import { slugifySprintName } from "../utils/sprintSlugUtils";
import { encodeForUrl } from "../utils/urlUtils";

// contexts
import { AppConsumer } from "../contexts/appContextUtil";

// consts/enums
import { EditMode } from "../components/common/componentEnums";
import { BacklogItemStatus } from "../types/backlogItemEnums";

export interface SprintViewStateProps {
    editMode: EditMode;
    electronClient: boolean;
    showWindowTitleBar: boolean;
    projectDisplayId: string | null;
    sprintDisplayId: string | null;
    loading: boolean;
    error: string | null;
    statusUpdateError?: string | null;
    sprintViewData: SprintViewBffData | null;
    focusedMemberId: string | null;
}

export interface SprintViewDispatchProps {
    onLoaded: (projectDisplayId: string, sprintDisplayId: string) => void;
    onLoadDefaultSprint: () => void;
    onSelectSprint: (projectDisplayId: string, sprintSlug: string) => void;
    onToggleStandupFocus: (memberId: string) => void;
    onUpdateStoryStatus?: (sprintId: string, backlogItemPartId: string, status: BacklogItemStatus) => void;
}

export type SprintViewProps = SprintViewStateProps & SprintViewDispatchProps;

export const SprintView: React.FC<SprintViewProps> = (props) => {
    const { projectDisplayId, sprintDisplayId, onLoaded, onLoadDefaultSprint } = props;
    const [isPermalinkDialogOpen, setIsPermalinkDialogOpen] = useState(false);

    useEffect(() => {
        if (projectDisplayId && sprintDisplayId) {
            onLoaded(projectDisplayId, sprintDisplayId);
        } else {
            onLoadDefaultSprint();
        }
    }, [projectDisplayId, sprintDisplayId, onLoaded, onLoadDefaultSprint]);

    const resolvedSprint = props.sprintViewData?.sprint || null;
    const effectiveProjectDisplayId =
        projectDisplayId || (props.sprintViewData?.project?.name ? props.sprintViewData.project.name.toLowerCase() : null);
    const pageTitle = resolvedSprint ? `Sprint View - ${resolvedSprint.name}` : "Sprint View";

    const buildPermalinkUrl = (): string => {
        if (!resolvedSprint || !props.sprintViewData) {
            return "";
        }
        const origin = typeof window !== "undefined" && window.location?.origin ? window.location.origin : "";
        const projectSegment = encodeForUrl(
            (props.sprintViewData.project.name || effectiveProjectDisplayId || "").toLowerCase()
        );
        const selectedSummary = props.sprintViewData.sprints.find((item) => item.id === resolvedSprint.id);
        const sprintSegment = encodeForUrl(
            selectedSummary?.slug || slugifySprintName(resolvedSprint.name) || resolvedSprint.id
        );
        return `${origin}/project/${projectSegment}/sprint/${sprintSegment}`;
    };

    const renderEmptyState = () => {
        const emptyReason = props.sprintViewData?.emptyReason;
        const availableSprints = props.sprintViewData?.sprints || [];
        const message =
            emptyReason === "NO_SELECTED_PROJECT"
                ? "No project is currently selected. Select a project in Plan View to view its current sprint."
                : emptyReason === "NO_CURRENT_SPRINT"
                  ? "No sprint is currently in progress for this project."
                  : emptyReason === "NO_NEXT_SPRINT"
                    ? "No upcoming sprint is scheduled for this project."
                    : "No matching sprint found.";

        return (
            <div style={{ padding: "2rem", textAlign: "center" }} data-testid="sprint-view-empty">
                <p>{message}</p>
                {availableSprints.length > 0 && effectiveProjectDisplayId && (
                    <div style={{ marginTop: "1rem", display: "flex", gap: "0.5rem", justifyContent: "center", flexWrap: "wrap" }}>
                        {availableSprints.map((s) => (
                            <button
                                key={s.id}
                                type="button"
                                onClick={() => props.onSelectSprint(effectiveProjectDisplayId, s.slug)}
                                style={{ padding: "0.35rem 0.75rem", cursor: "pointer" }}
                            >
                                {s.name}
                            </button>
                        ))}
                    </div>
                )}
            </div>
        );
    };

    const renderBody = () => {
        if (props.loading && !props.sprintViewData) {
            return <div style={{ padding: "2rem", textAlign: "center" }}>Loading sprint...</div>;
        }
        if (props.error) {
            return (
                <div style={{ padding: "2rem", textAlign: "center" }} data-testid="sprint-view-error">
                    {props.error}
                </div>
            );
        }
        if (!props.sprintViewData) {
            return null;
        }
        if (!resolvedSprint) {
            return renderEmptyState();
        }
        return (
            <>
                <SprintViewHeader
                    projectName={props.sprintViewData.project.name}
                    sprint={resolvedSprint}
                    sprints={props.sprintViewData.sprints}
                    teamMembers={props.sprintViewData.teamMembers}
                    focusedMemberId={props.focusedMemberId}
                    onSelectSprint={(sprintSlug) => {
                        if (effectiveProjectDisplayId) {
                            props.onSelectSprint(effectiveProjectDisplayId, sprintSlug);
                        }
                    }}
                    onToggleStandupFocus={props.onToggleStandupFocus}
                    onOpenPermalinkDialog={() => setIsPermalinkDialogOpen(true)}
                />
                <SprintPermalinkDialog
                    isOpen={isPermalinkDialogOpen}
                    permalinkUrl={buildPermalinkUrl()}
                    onClose={() => setIsPermalinkDialogOpen(false)}
                />
                {props.statusUpdateError ? (
                    <div
                        role="alert"
                        data-testid="sprint-status-update-error"
                        style={{
                            margin: "0.5rem 1.25rem 0",
                            padding: "0.5rem 0.75rem",
                            backgroundColor: "#fde8e8",
                            color: "#9b1c1c",
                            border: "1px solid #f8b4b4",
                            borderRadius: "2px",
                            fontSize: "0.85rem"
                        }}
                    >
                        {props.statusUpdateError}
                    </div>
                ) : null}
                <SprintBoard
                    backlogItems={props.sprintViewData.sprintBacklogItems}
                    triageItems={props.sprintViewData.triageItems}
                    teamMembers={props.sprintViewData.teamMembers}
                    onStoryStatusChange={(backlogItemPartId, newStatus) => {
                        if (props.onUpdateStoryStatus) {
                            props.onUpdateStoryStatus(resolvedSprint.id, backlogItemPartId, newStatus);
                        }
                    }}
                />
            </>
        );
    };

    return (
        <>
            <Helmet>
                <title>{pageTitle}</title>
                <meta name="description" content="Allows the team to easily work the items in a sprint." />
            </Helmet>
            <AppConsumer>
                {() => (
                    <TopMenuPanelContainer
                        activeTabId="sprint"
                        treatAsElectronTitleBar={props.electronClient && !props.showWindowTitleBar}
                    />
                )}
            </AppConsumer>
            {renderBody()}
        </>
    );
};
