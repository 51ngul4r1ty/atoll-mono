// externals
import * as React from "react";

// style
import baseCss from "../../common/base.module.css";

// interfaces/types
import { StandardInvertibleComponentProps } from "../../common/types";

// utils
import { getFillAndStrokeClassNames } from "../../common/propUtils";

export type StatusCodeReviewedIconProps = StandardInvertibleComponentProps;

export const StatusCodeReviewedIcon: React.FC<StatusCodeReviewedIconProps> = (props) => {
    const { fillClass, strokeClass } = getFillAndStrokeClassNames(
        props,
        baseCss.fillInverted,
        baseCss.fill,
        baseCss.strokeInverted,
        baseCss.stroke
    );

    return (
        <svg
            fill="none"
            className={strokeClass}
            fillRule="evenodd"
            clipRule="evenodd"
            stroke="black"
            strokeWidth="0.501"
            strokeLinejoin="bevel"
            strokeMiterlimit="10"
            fontFamily="Times New Roman"
            fontSize="16"
            xmlnsXlink="http://www.w3.org/1999/xlink"
            xmlns="http://www.w3.org/2000/svg"
            version="1.1"
            overflow="visible"
            width="100%"
            height="100%"
            viewBox="0 0 75 75"
        >
            <defs></defs>
            <g transform="matrix(0.548996,0,0,0.543436,-16.91174,-219.0935)">
                <g transform="matrix(4.692655,0,0,4.840037,-2286.394904,-515.589713)">
                    <path
                        d="M507.547,207.379L505.086,205.273C504.98,205.168 504.949,205.023 505.02,204.957L505.609,204.258C505.68,204.188 505.824,204.219 505.93,204.324L507.449,205.57L510.211,201.305C510.32,201.199 510.465,201.168 510.531,201.238L511.324,201.852C511.395,201.922 511.363,202.066 511.258,202.172L507.871,207.312C507.766,207.418 507.621,207.449 507.547,207.379Z"
                        strokeLinejoin="miter"
                        stroke="none"
                        className={fillClass}
                        fill="#0d2644"
                    />
                </g>
                <g transform="matrix(1,0,0,1,1.234286,0)">
                    <path
                        d="M113.319,441.806L122.674,451.283L122.674,502.531L73.08,502.531L73.08,441.806L113.319,441.806ZM116.503,454.587L110.047,448.041L79.251,448.041L79.251,496.296L116.503,496.296L116.503,454.587Z"
                        strokeLinejoin="miter"
                        stroke="none"
                        className={fillClass}
                        fill="#0d2644"
                    />
                </g>
            </g>
        </svg>
    );
};
