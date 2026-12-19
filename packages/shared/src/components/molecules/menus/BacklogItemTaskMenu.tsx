// externals
import React from "react";
import { WithTranslation, withTranslation } from "react-i18next";

// consts/enums
import { EditMode } from "../../common/componentEnums";

// components
import { ItemMenuPanelCaretPosition, ItemMenuPanel } from "../../atoms/panels/ItemMenuPanel";
import { EditButton } from "../buttons/EditButton";
import { RemoveButton } from "../buttons/RemoveButton";

export interface BacklogItemTaskMenuStateProps {
    renderMobile?: boolean;
    showDetailMenuToLeft?: boolean;
}

export interface BacklogItemTaskMenuDispatchProps {
    onEditItemClick?: { (): void };
    onRemoveItemClick?: { (): void };
}

export type BacklogItemTaskMenuProps = BacklogItemTaskMenuStateProps & BacklogItemTaskMenuDispatchProps;

export type InnerBacklogItemTaskMenuProps = BacklogItemTaskMenuProps & WithTranslation;

export const InnerBacklogItemTaskMenu: React.FC<InnerBacklogItemTaskMenuProps> = (props) => (
    <ItemMenuPanel
        caretPosition={
            props.showDetailMenuToLeft || props.renderMobile
                ? ItemMenuPanelCaretPosition.RightTop
                : ItemMenuPanelCaretPosition.TopCenter
        }
    >
        <EditButton
            mode={EditMode.View}
            suppressSpacing
            onClick={() => {
                if (props.onEditItemClick) {
                    props.onEditItemClick();
                }
            }}
        />
        <RemoveButton
            label="Delete"
            suppressSpacing
            onClick={() => {
                if (props.onRemoveItemClick) {
                    props.onRemoveItemClick();
                }
            }}
        />
    </ItemMenuPanel>
);

export const BacklogItemTaskMenu = withTranslation()(InnerBacklogItemTaskMenu);
