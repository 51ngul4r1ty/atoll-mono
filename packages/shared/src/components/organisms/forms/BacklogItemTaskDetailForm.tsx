// externals
import React from "react";

// components
import { CancelButton } from "../../molecules/buttons/CancelButton";
import { DoneButton } from "../../molecules/buttons/DoneButton";
import { DropDownList, DropDownListItem } from "../../molecules/dropdowns/DropDownList";
import { StandardInput } from "../../atoms/inputs/StandardInput";
import { StandardTextArea } from "../../atoms/inputs/StandardTextArea";

// style
import commonCss from "./common/common.module.css";
import css from "./BacklogItemTaskDetailForm.module.css";

// utils
import { buildClassName } from "../../../utils/classNameBuilder";
import { isValidStringEstimate } from "../../../utils/validationUtils";

// interfaces/types
import type { BacklogItemTaskEditableFields } from "../../../actions/backlogItemTaskActions";
import { BacklogItemStatus } from "../../../types/backlogItemEnums";

const TASK_STATUS_ITEMS: DropDownListItem[] = [
    { id: `${BacklogItemStatus.NotStarted}`, value: "Not Started" },
    { id: `${BacklogItemStatus.InProgress}`, value: "In Progress" },
    { id: `${BacklogItemStatus.Done}`, value: "Done" }
];

export type BacklogItemTaskDetailFormProps = BacklogItemTaskEditableFields & {
    className?: string;
    saving: boolean;
    onDataUpdate?: (fields: BacklogItemTaskEditableFields) => void;
    onDoneClick?: (id: string) => void;
    onCancelClick?: (id: string) => void;
};

export const BacklogItemTaskDetailForm: React.FC<BacklogItemTaskDetailFormProps> = (props) => {
    const formRef = React.useRef<HTMLDivElement>(null);
    const hoursValue = props.hours !== null && props.hours !== undefined ? `${props.hours}` : "";
    const prevData: BacklogItemTaskEditableFields = {
        id: props.id,
        friendlyId: props.friendlyId,
        title: props.title,
        hours: props.hours,
        status: props.status ?? BacklogItemStatus.NotStarted,
        notes: props.notes
    };

    const handleDataUpdate = (fields: BacklogItemTaskEditableFields) => {
        if (props.onDataUpdate) {
            props.onDataUpdate(fields);
        }
    };

    const handleDoneClick = () => {
        if (!props.title || !props.title.trim()) {
            const titleInput = formRef.current?.querySelector(`#taskTitle_${props.id}`) as HTMLInputElement | null;
            if (titleInput) {
                titleInput.reportValidity();
            }
            return;
        }
        if (props.onDoneClick) {
            props.onDoneClick(props.id);
        }
    };

    const handleCancelClick = () => {
        if (props.onCancelClick) {
            props.onCancelClick(props.id);
        }
    };

    const selectedStatusId = `${props.status ?? BacklogItemStatus.NotStarted}`;
    const selectedStatusItem = TASK_STATUS_ITEMS.find((item) => item.id === selectedStatusId) || TASK_STATUS_ITEMS[0];

    return (
        <div
            ref={formRef}
            data-task-id={props.id}
            className={buildClassName(commonCss.form, css.form, props.className)}
        >
            <div className={buildClassName(css.topRow, css.formRow)}>
                <StandardInput
                    inputId={`taskFriendlyId_${props.id}`}
                    labelText="ID"
                    inputValue={props.friendlyId || ""}
                    disabled={props.saving}
                    onChange={(value) => {
                        handleDataUpdate({ ...prevData, friendlyId: value });
                    }}
                />
                <StandardInput
                    inputId={`taskTitle_${props.id}`}
                    labelText="Title"
                    placeHolder="Task title"
                    inputValue={props.title || ""}
                    disabled={props.saving}
                    required
                    onChange={(value) => {
                        handleDataUpdate({ ...prevData, title: value });
                    }}
                />
                <StandardInput
                    inputId={`taskHours_${props.id}`}
                    labelText="Hours"
                    size={4}
                    inputValue={hoursValue}
                    disabled={props.saving}
                    onChange={(value) => {
                        const trimmed = value.trim();
                        const hours = trimmed ? parseFloat(trimmed) : null;
                        handleDataUpdate({ ...prevData, hours: isNaN(hours as number) ? null : hours });
                    }}
                    validator={(value) => isValidStringEstimate(value)}
                />
                <DropDownList
                    opened={false}
                    labelText="Status"
                    listItems={TASK_STATUS_ITEMS}
                    selectedId={selectedStatusItem.id}
                    selectedValue={selectedStatusItem.value}
                    disabled={props.saving}
                    onItemSelect={(itemId: string) => {
                        const status = parseInt(itemId, 10) as BacklogItemStatus;
                        handleDataUpdate({ ...prevData, status });
                    }}
                />
            </div>
            <div className={buildClassName(css.bottomRow, css.formRow)}>
                <StandardTextArea
                    inputId={`taskNotes_${props.id}`}
                    labelText="Notes"
                    inputValue={props.notes || ""}
                    rows={2}
                    disabled={props.saving}
                    onChange={(value) => {
                        handleDataUpdate({ ...prevData, notes: value });
                    }}
                />
                <div className={css.actionButtonPanel}>
                    <div className={buildClassName(css.centerCell, css.actionButtonContainer)}>
                        <DoneButton
                            busy={props.saving}
                            className={css.actionButton}
                            disabled={props.saving}
                            onClick={handleDoneClick}
                        />
                    </div>
                    <div className={buildClassName(css.centerCell, css.actionButtonContainer)}>
                        <CancelButton
                            className={css.actionButton}
                            disabled={props.saving}
                            onClick={handleCancelClick}
                        />
                    </div>
                </div>
            </div>
        </div>
    );
};
