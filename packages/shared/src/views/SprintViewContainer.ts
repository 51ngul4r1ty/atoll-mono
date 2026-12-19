// externals
import { connect } from "react-redux";
import { Dispatch } from "redux";
import { push } from "connected-react-router";

// components
import { SprintView, SprintViewDispatchProps, SprintViewStateProps } from "./SprintView";
import { StateTree } from "../reducers/rootReducer";

// actions
import { apiBffViewsDefaultSprint, apiBffViewsSprint } from "../actions/apiBffViewsSprint";
import { apiSprintBacklogItemSetStatus } from "../actions/apiSprintBacklog";
import { toggleSprintStandupFocus } from "../actions/sprintActions";

// consts/enums
import { BacklogItemStatus } from "../types/backlogItemEnums";

// selectors
import { getSprintViewState } from "../selectors/sprintSelectors";

// utils
import { isPlatformWindows } from "../utils/osUtils";
import { encodeForUrl } from "../utils/urlUtils";

export interface SprintViewContainerOwnProps {
    match?: {
        params?: {
            projectDisplayId?: string;
            sprintDisplayId?: string;
        };
    };
}

const mapStateToProps = (state: StateTree, ownProps: SprintViewContainerOwnProps): SprintViewStateProps => {
    const sprintViewState = getSprintViewState(state);
    return {
        editMode: state.app.editMode,
        electronClient: state.app.electronClient,
        showWindowTitleBar: !isPlatformWindows(),
        projectDisplayId: ownProps.match?.params?.projectDisplayId || null,
        sprintDisplayId: ownProps.match?.params?.sprintDisplayId || null,
        loading: sprintViewState?.loading || false,
        error: sprintViewState?.error || null,
        statusUpdateError: sprintViewState?.statusUpdateError || null,
        sprintViewData: sprintViewState?.data || null,
        focusedMemberId: sprintViewState?.focusedMemberId || null
    };
};

const mapDispatchToProps = (dispatch: Dispatch): SprintViewDispatchProps => {
    return {
        onLoaded: (projectDisplayId: string, sprintDisplayId: string) => {
            dispatch(apiBffViewsSprint(projectDisplayId, sprintDisplayId));
        },
        onLoadDefaultSprint: () => {
            dispatch(apiBffViewsDefaultSprint());
        },
        onSelectSprint: (projectDisplayId: string, sprintSlug: string) => {
            dispatch(push(`/project/${encodeForUrl(projectDisplayId)}/sprint/${encodeForUrl(sprintSlug)}`));
        },
        onToggleStandupFocus: (memberId: string) => {
            dispatch(toggleSprintStandupFocus(memberId));
        },
        onUpdateStoryStatus: (sprintId: string, backlogItemPartId: string, status: BacklogItemStatus) => {
            dispatch(apiSprintBacklogItemSetStatus(sprintId, backlogItemPartId, status));
        }
    };
};

export const SprintViewContainer = connect(mapStateToProps, mapDispatchToProps)(SprintView);
