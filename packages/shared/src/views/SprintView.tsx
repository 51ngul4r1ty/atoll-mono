// externals
import * as React from "react";
import { useEffect } from "react";
import Helmet from "react-helmet";

// interfaces/types
import type { SprintViewBffData } from "@atoll/api-types";

// components
import { TopMenuPanelContainer } from "../containers/TopMenuPanelContainer";
import { SprintViewHeader } from "../components/molecules/SprintViewHeader";
import { SprintBoard } from "../components/organisms/SprintBoard";

// contexts
import { AppConsumer } from "../contexts/appContextUtil";

// consts/enums
import { EditMode } from "../components/common/componentEnums";

export interface SprintViewStateProps {
    editMode: EditMode;
    electronClient: boolean;
    showWindowTitleBar: boolean;
    projectDisplayId: string | null;
    sprintDisplayId: string | null;
    loading: boolean;
    error: string | null;
    sprintViewData: SprintViewBffData | null;
}

export interface SprintViewDispatchProps {
    onLoaded: (projectDisplayId: string, sprintDisplayId: string) => void;
    onSelectSprint: (projectDisplayId: string, sprintSlug: string) => void;
}

export type SprintViewProps = SprintViewStateProps & SprintViewDispatchProps;

export const SprintView: React.FC<SprintViewProps> = (props) => {
    const { projectDisplayId, sprintDisplayId, onLoaded } = props;

    useEffect(() => {
        if (projectDisplayId && sprintDisplayId) {
            onLoaded(projectDisplayId, sprintDisplayId);
        }
    }, [projectDisplayId, sprintDisplayId, onLoaded]);

    const resolvedSprint = props.sprintViewData?.sprint || null;
    const pageTitle = resolvedSprint ? `Sprint View - ${resolvedSprint.name}` : "Sprint View";

    const renderBody = () => {
        if (!projectDisplayId || !sprintDisplayId) {
            return (
                <div style={{ padding: "2rem", textAlign: "center" }}>
                    Select a project sprint URL (e.g. /project/halo/sprint/sprint-26) to view sprint details.
                </div>
            );
        }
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
            return (
                <div style={{ padding: "2rem", textAlign: "center" }} data-testid="sprint-view-empty">
                    No matching sprint found.
                </div>
            );
        }
        return (
            <>
                <SprintViewHeader
                    projectName={props.sprintViewData.project.name}
                    sprint={resolvedSprint}
                    sprints={props.sprintViewData.sprints}
                    onSelectSprint={(sprintSlug) => props.onSelectSprint(projectDisplayId, sprintSlug)}
                />
                <SprintBoard backlogItems={props.sprintViewData.sprintBacklogItems} />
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
