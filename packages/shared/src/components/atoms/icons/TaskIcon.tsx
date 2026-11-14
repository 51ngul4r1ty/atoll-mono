// externals
import * as React from "react";

// style
import baseCss from "../../common/base.module.css";

// interfaces/types
import { StandardInvertibleComponentProps } from "../../common/types";

// utils
import { getFillAndStrokeClassNames } from "../../common/propUtils";

export type TaskIconProps = StandardInvertibleComponentProps;

export const TaskIcon: React.FC<TaskIconProps> = (props) => {
    const { fillClass, strokeClass } = getFillAndStrokeClassNames(
        props,
        baseCss.fillInverted,
        baseCss.fill,
        baseCss.strokeInverted,
        baseCss.stroke
    );

    return (
        <>
            <svg
                fill="none"
                fillRule="evenodd"
                className={strokeClass}
                stroke="black"
                strokeWidth="0.501"
                strokeLinejoin="bevel"
                strokeMiterlimit="10"
                fontFamily="Times New Roman"
                fontSize="16"
                style={{ fontVariantLigatures: "none" }}
                xmlnsXlink="http://www.w3.org/1999/xlink"
                xmlns="http://www.w3.org/2000/svg"
                version="1.1"
                overflow="visible"
                width="450pt"
                height="450pt"
                viewBox="0 -450 450 450"
            >
                <defs />
                <g id="Layer 1" transform="scale(1 -1)">
                    <path
                        d="M 114.5,31.75 L 336.65,31.75 L 447.75,226.14 L 336.67,420.54 L 114.5,420.54 L 3.44,226.15 L 114.5,31.75 Z M 115,235 L 195,145 L 345,305 L 308,342 L 195,220 L 152,272 L 115,235 Z"
                        className={fillClass}
                        fill="#000000"
                        strokeLinecap="round"
                        strokeWidth="11.108"
                        strokeLinejoin="miter"
                        stroke="none"
                        markerStart="none"
                        markerEnd="none"
                    />
                </g>
            </svg>
        </>
    );
};
