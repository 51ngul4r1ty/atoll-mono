// externals
import { WithTranslation } from "react-i18next";

// interfaces/types
import type { ItemMenuBuilder } from "../../../molecules/menus/menuBuilderTypes";
import type { SaveableBacklogItemTask } from "../../../../reducers/backlogItems/backlogItemsReducerTypes";

export type BacklogItemPartPanelStateProps = {
    buildItemMenu?: ItemMenuBuilder;
    editable?: boolean;
    expanded: boolean;
    formEditable?: boolean;
    hasDetails: boolean;
    openedDetailMenuBacklogItemTaskId?: string | null;
    partId: string;
    partIndex: number;
    percentage?: number | null;
    points?: number | null;
    showDetailMenu?: boolean;
    showDetailMenuToLeft?: boolean;
    sprintName?: string | null;
    strictMode?: boolean;
    tasks?: SaveableBacklogItemTask[];
    totalParts: number;
};

export type BacklogItemPartPanelDispatchProps = {
    onDetailClick: () => void;
    onPointsUpdate: (value: string) => void;
};

export type BacklogItemPartPanelProps = BacklogItemPartPanelStateProps & BacklogItemPartPanelDispatchProps & WithTranslation;
