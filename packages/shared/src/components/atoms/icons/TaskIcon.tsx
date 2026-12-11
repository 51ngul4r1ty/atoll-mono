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
                        d="M114.017,29L337.225,29L448.3,223.79L336.225,418.357L114.017,418.357L0,220.79L114.017,29ZM225,29L180.497,193.7L56.009,317.684L225,268.237L394.234,316.684L269.745,193.7L225,29Z"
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
