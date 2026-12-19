// externals
import * as React from "react";

// atoms
import { SimpleButton, SimpleButtonProps, cleanPassthroughProps } from "./SimpleButton";

// icons
import { StatusCodeReviewedIcon } from "../../atoms/icons/StatusCodeReviewedIcon";

// style
import { PropsWithClassName } from "../../common/types";

export interface BacklogItemCodeReviewedButtonStateProps extends PropsWithClassName {}

export interface BacklogItemCodeReviewedButtonDispatchProps {
    onClick: { () };
}

export type BacklogItemCodeReviewedButtonProps = BacklogItemCodeReviewedButtonStateProps &
    SimpleButtonProps &
    BacklogItemCodeReviewedButtonDispatchProps;

export const BacklogItemCodeReviewedButton: React.FC<BacklogItemCodeReviewedButtonProps> = (props) => {
    return (
        <SimpleButton {...cleanPassthroughProps(props)} iconOnLeft icon={<StatusCodeReviewedIcon />} onClick={props.onClick} noWrap>
            Progress: Reviewed
        </SimpleButton>
    );
};
