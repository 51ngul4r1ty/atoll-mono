// externals
import React, { useRef, useState } from "react";

// components
import { CancelButton } from "../../molecules/buttons/CancelButton";
import { DoneButton } from "../../molecules/buttons/DoneButton";
import { StandardTextArea } from "../../atoms/inputs/StandardTextArea";

// style
import commonCss from "./common/common.module.css";
import css from "./BulkAddTasksForm.module.css";

// utils
import { buildClassName } from "../../../utils/classNameBuilder";

export interface BulkAddTasksFormProps {
    className?: string;
    partId: string;
    saving: boolean;
    onDoneClick?: (text: string) => void;
    onCancelClick?: () => void;
}

export const BulkAddTasksForm: React.FC<BulkAddTasksFormProps> = (props) => {
    const [text, setText] = useState("");
    const formRef = useRef<HTMLDivElement>(null);
    const inputId = `bulkAddTasks_${props.partId}`;

    const handleDoneClick = () => {
        const hasNonEmptyLine = text
            .split(/\r?\n/)
            .some((line) => line.trim().length > 0);
        if (!hasNonEmptyLine) {
            const textArea = formRef.current?.querySelector(`#${inputId}`) as HTMLTextAreaElement | null;
            if (textArea) {
                textArea.reportValidity();
            }
            return;
        }
        if (props.onDoneClick) {
            props.onDoneClick(text);
        }
    };

    return (
        <div ref={formRef} className={buildClassName(commonCss.form, css.form, props.className)}>
            <StandardTextArea
                inputId={inputId}
                labelText="Tasks (one per line)"
                placeHolder="Enter one task title per line"
                inputValue={text}
                rows={5}
                allowVerticalResize
                disabled={props.saving}
                required
                onChange={(value) => {
                    setText(value);
                }}
            />
            <div className={css.actionButtonPanelContainer}>
                <div className={css.actionButtonPanel}>
                    <div />
                    <DoneButton busy={props.saving} disabled={props.saving} onClick={handleDoneClick} />
                    <CancelButton
                        disabled={props.saving}
                        onClick={() => {
                            if (props.onCancelClick) {
                                props.onCancelClick();
                            }
                        }}
                    />
                </div>
            </div>
        </div>
    );
};
