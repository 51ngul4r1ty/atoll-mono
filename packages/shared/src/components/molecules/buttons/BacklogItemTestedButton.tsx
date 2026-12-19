// externals
import * as React from "react";

// atoms
import { SimpleButton, SimpleButtonProps, cleanPassthroughProps } from "./SimpleButton";

// icons
import { StatusTestedIcon } from "../../atoms/icons/StatusTestedIcon";

// style
import { PropsWithClassName } from "../../common/types";

export interface BacklogItemTestedButtonStateProps extends PropsWithClassName {}

export interface BacklogItemTestedButtonDispatchProps {
    onClick: { () };
}

export type BacklogItemTestedButtonProps = BacklogItemTestedButtonStateProps &
    SimpleButtonProps &
    BacklogItemTestedButtonDispatchProps;

export const BacklogItemTestedButton: React.FC<BacklogItemTestedButtonProps> = (props) => {
    return (
        <SimpleButton {...cleanPassthroughProps(props)} iconOnLeft icon={<StatusTestedIcon />} onClick={props.onClick} noWrap>
            Progress: Tested
        </SimpleButton>
    );
};
