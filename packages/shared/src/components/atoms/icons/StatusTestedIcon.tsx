// externals
import * as React from "react";

// style
import baseCss from "../../common/base.module.css";

// interfaces/types
import { StandardInvertibleComponentProps } from "../../common/types";

// utils
import { getFillAndStrokeClassNames } from "../../common/propUtils";

export type StatusTestedIconProps = StandardInvertibleComponentProps;

export const StatusTestedIcon: React.FC<StatusTestedIconProps> = (props) => {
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
            <g transform="matrix(0.338731,0,0,0.338731,-156.935524,-49.794349)">
                <g transform="matrix(1,0,0,1,-38,-3)">
                    <path
                        d="M611.079,309.421L600.625,300.464L587.643,302.893L582.981,289.691L569.803,285.053L572.38,271.311L563.3,260.71L571.889,250.673L569.361,237.152L582.024,232.685L586.858,218.968L600.06,221.446L611.079,211.999L621.852,221.225L636.355,218.526L640.992,231.704L654.195,236.342L651.618,250.084L660.722,260.71L651.127,271.9L653.729,285.863L640.035,290.697L635.569,303.36L621.287,300.685L611.079,309.421ZM611.293,298.21L619.152,291.484L630.147,293.544L633.585,283.795L644.127,280.074L642.125,269.324L649.511,260.71L642.502,252.53L644.486,241.95L634.322,238.38L630.752,228.235L619.587,230.313L611.293,223.21L602.811,230.483L592.647,228.575L588.926,239.135L579.177,242.574L581.123,252.983L574.511,260.71L581.501,268.871L579.517,279.45L589.662,283.021L593.252,293.185L603.245,291.314L611.293,298.21Z"
                        strokeLinejoin="miter"
                        stroke="none"
                        className={fillClass}
                        fill="#0d2644"
                    />
                </g>
                <g transform="matrix(6.351697,0,0,6.484837,-2654.056486,-1066.70245)">
                    <path
                        d="M507.547,207.379L505.086,205.273C504.98,205.168 504.949,205.023 505.02,204.957L505.609,204.258C505.68,204.188 505.824,204.219 505.93,204.324L507.449,205.57L510.211,201.305C510.32,201.199 510.465,201.168 510.531,201.238L511.324,201.852C511.395,201.922 511.363,202.066 511.258,202.172L507.871,207.312C507.766,207.418 507.621,207.449 507.547,207.379Z"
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
