// externals
import * as React from "react";

// style
import css from "./MilestoneMarker.module.css";

// components
import { DragIcon } from "../../atoms/icons/DragIcon";
import { MilestonePinIcon } from "../../atoms/icons/MilestonePinIcon";

// utils
import { buildClassName } from "../../../utils/classNameBuilder";

export interface MilestoneMarkerProps {
    milestoneId: string;
    milestoneName: string;
    isDraggable: boolean;
    hidden?: boolean;
    isPlaceholder?: boolean;
    offsetTop?: number | null;
    width?: number | null;
    className?: string;
}

export const MilestoneMarker: React.FC<MilestoneMarkerProps> = (props) => {
    const isOverlay = props.offsetTop !== undefined && props.offsetTop !== null;
    const outerClassName = buildClassName(
        css.milestoneMarkerOuter,
        isOverlay ? css.dragging : null,
        props.hidden ? css.hidden : null,
        props.className
    );
    const barClassName = buildClassName(css.milestoneMarker, props.isPlaceholder ? css.placeholder : null);

    const outerStyle: React.CSSProperties = {};
    if (isOverlay) {
        outerStyle.top = `${props.offsetTop}px`;
    }
    if (props.width !== undefined && props.width !== null) {
        outerStyle.width = `${props.width}px`;
    }

    const labelText = `MILESTONE: ${(props.milestoneName || "").toUpperCase()}`;

    const renderDragHandle = (side: "left" | "right") => {
        if (!props.isDraggable || props.isPlaceholder) {
            return <div className={css.dragHandleSpacer} aria-hidden="true" />;
        }
        return (
            <div
                data-class="drag-button"
                data-testid={`milestone-marker-drag-${side}-${props.milestoneId}`}
                className={css.dragHandle}
                title="Drag milestone marker"
            >
                <DragIcon invertColors />
            </div>
        );
    };

    return (
        <div
            className={outerClassName}
            data-class={props.isPlaceholder ? "milestone-marker-placeholder" : "milestone-marker"}
            data-milestone-id={props.milestoneId}
            data-testid={
                props.isPlaceholder
                    ? `milestone-marker-placeholder-${props.milestoneId}`
                    : isOverlay
                    ? `milestone-marker-overlay-${props.milestoneId}`
                    : `milestone-marker-${props.milestoneId}`
            }
            style={outerStyle}
        >
            <div className={barClassName}>
                {renderDragHandle("left")}
                <div className={css.labelContainer}>
                    <MilestonePinIcon className={css.pinIcon} invertColors />
                    <span className={css.labelText}>{labelText}</span>
                    <MilestonePinIcon className={css.pinIcon} invertColors />
                </div>
                {renderDragHandle("right")}
            </div>
        </div>
    );
};
