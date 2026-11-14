// externals
import * as React from "react";
import { useDispatch, useSelector } from "react-redux";
import { withTranslation } from "react-i18next";

// style
import css from "./BacklogItemPartPanel.module.css";
import commonCss from "../../forms/common/common.module.css";

// interfaces/types
import type { BacklogItemPartPanelProps } from "./backlogItemPartPanelTypes";
import type { StateTree } from "../../../../reducers/rootReducer";

// utils
import { buildClassName } from "../../../../utils/classNameBuilder";
import { isValidStringEstimate } from "../../../../utils/validationUtils";
import { backlogItemTaskMenuBuilder } from "../../../common/itemMenuBuilders";
import type { ItemMenuEventHandlers } from "../../../molecules/menus/menuBuilderTypes";

// components
import { AddButton } from "../../../molecules/buttons/AddButton";
import { AddIcon } from "../../../atoms/icons/AddIcon";
import { BacklogItemCard, BacklogItemTypeEnum } from "../../../molecules/cards/BacklogItemCard";
import { BacklogItemTaskDetailForm } from "../../forms/BacklogItemTaskDetailForm";
import { BulkAddTasksForm } from "../../forms/BulkAddTasksForm";
import { CancelButton } from "../../../molecules/buttons/CancelButton";
import { DoneButton } from "../../../molecules/buttons/DoneButton";
import { ItemDetailButton } from "../../../molecules/buttons/ItemDetailButton";
import { SimpleButton } from "../../../molecules/buttons/SimpleButton";
import { SimpleDivider } from "../../../atoms/dividers/SimpleDivider";
import { StandardInput } from "../../../atoms/inputs/StandardInput";

// actions
import { cancelEditBacklogItemPart, updateBacklogItemPart } from "../../../../actions/backlogItemPartActions";
import {
    addNewBacklogItemTaskForm,
    backlogItemTaskDetailClick,
    cancelBulkAddBacklogItemTasksForm,
    cancelEditBacklogItemTask,
    cancelUnsavedBacklogItemTask,
    deleteBacklogItemTask,
    editBacklogItemTask,
    openBulkAddBacklogItemTasksForm,
    saveNewBacklogItemTask,
    submitBulkAddBacklogItemTasks,
    updateBacklogItemTask,
    updateBacklogItemTaskFields
} from "../../../../actions/backlogItemTaskActions";

export const InnerBacklogItemPartPanel: React.FC<BacklogItemPartPanelProps> = (props) => {
    const dispatch = useDispatch();
    const bulkAddTasksPartId = useSelector((state: StateTree) => state.backlogItems.bulkAddTasksPartId);
    const bulkAddTasksSaving = useSelector((state: StateTree) => state.backlogItems.bulkAddTasksSaving);
    const isBulkAddingForPart = bulkAddTasksPartId === props.partId;
    const showDetailMenu = props.showDetailMenu && props.buildItemMenu;
    const detailMenu = showDetailMenu ? props.buildItemMenu(props.partId, props.showDetailMenuToLeft) : null;
    const itemDetailMenuElts = !showDetailMenu ? null : (
        <div className={buildClassName(css.partDetailMenu, props.showDetailMenuToLeft ? css.partMenuToLeft : null)}>
            {detailMenu}
        </div>
    );
    const isReadOnly = !props.editable;
    const splitsPanelCollapsedClassName = buildClassName(
        isReadOnly ? commonCss.readOnly : null,
        commonCss.form,
        css.partPanelCollapsed,
        isReadOnly ? css.readOnly : null
    );
    const splitCaption = `Split ${props.partIndex}/${props.totalParts}`;
    const assignedSprintName = props.sprintName || "(unallocated)";
    const collapsedElts = (
        <div className={splitsPanelCollapsedClassName}>
            <div className={css.splitCaption}>{splitCaption}</div>
            <div>{assignedSprintName}</div>
        </div>
    );
    const sprintNameInput = (
        <StandardInput
            inputId="partSprintName"
            labelText="Sprint"
            placeHolder=""
            readOnly={true}
            disabled={!isReadOnly}
            inputValue={props.sprintName}
        />
    );
    const pointsInput = (
        <StandardInput
            inputId="partPoints"
            labelText="Points"
            placeHolder=""
            readOnly={isReadOnly}
            inputValue={props.points}
            required
            onChange={(value) => {
                if (props.onPointsUpdate) {
                    props.onPointsUpdate(value);
                }
            }}
            validator={(value) => {
                return isValidStringEstimate(value);
            }}
        />
    );
    const percentageInput = (
        <StandardInput
            inputId="percentage"
            labelText="Percentage"
            placeHolder=""
            readOnly={true}
            disabled={!isReadOnly}
            inputValue={`${props.percentage}`}
        />
    );
    const splitsPanelExpandedClassName = buildClassName(
        isReadOnly ? commonCss.readOnly : null,
        commonCss.form,
        isReadOnly ? css.readOnly : null
    );
    const actionButtonContainerClassName = buildClassName(css.centerCell, css.actionButtonContainer);
    const handleDoneClick = () => {
        dispatch(updateBacklogItemPart(props.partId));
    };
    const handleCancelClick = () => {
        dispatch(cancelEditBacklogItemPart(props.partId));
    };
    const actionButtonPanel = (
        <div className={css.actionButtonPanel}>
            <div />
            <div className={actionButtonContainerClassName}>
                <DoneButton
                    className={css.actionButton}
                    onClick={() => {
                        handleDoneClick();
                    }}
                />
            </div>
            <div className={actionButtonContainerClassName}>
                <CancelButton
                    className={css.actionButton}
                    onClick={() => {
                        handleCancelClick();
                    }}
                />
            </div>
        </div>
    );
    const inputRow = props.editable ? (
        <div className={buildClassName(css.partPanelContentRow, css.fourCellRow)}>
            {sprintNameInput}
            {pointsInput}
            {percentageInput}
            {actionButtonPanel}
        </div>
    ) : (
        <div className={buildClassName(css.partPanelContentRow, css.threeCellRow)}>
            {sprintNameInput}
            {pointsInput}
            {percentageInput}
        </div>
    );

    const tasks = props.tasks || [];
    const tasksEditable = !!(props.formEditable || props.editable);
    const taskEventHandlers: ItemMenuEventHandlers = {
        handleEvent: (eventName: string, itemId: string) => {
            if (eventName === "onEditItemClick") {
                dispatch(editBacklogItemTask(itemId));
            } else if (eventName === "onRemoveItemClick") {
                dispatch(deleteBacklogItemTask(itemId));
            } else {
                throw Error(`${eventName} is not handled`);
            }
        }
    };
    const taskMenuBuilder = backlogItemTaskMenuBuilder(taskEventHandlers);
    const taskElts =
        tasks.length === 0 ? null : (
            <div className={css.tasksPanel}>
                {tasks.map((task, idx) => (
                    <React.Fragment key={task.id || `task-${idx}`}>
                        <SimpleDivider />
                        {task.editing ? (
                            <BacklogItemTaskDetailForm
                                id={task.id}
                                friendlyId={task.friendlyId}
                                title={task.title}
                                hours={task.hours}
                                status={task.status}
                                notes={task.notes}
                                saving={task.saving}
                                onDataUpdate={(fields) => {
                                    dispatch(updateBacklogItemTaskFields(fields));
                                }}
                                onDoneClick={(taskId) => {
                                    if (task.saved === false) {
                                        dispatch(saveNewBacklogItemTask(taskId));
                                    } else {
                                        dispatch(updateBacklogItemTask(taskId));
                                    }
                                }}
                                onCancelClick={(taskId) => {
                                    if (task.saved === false) {
                                        dispatch(cancelUnsavedBacklogItemTask(taskId));
                                    } else {
                                        dispatch(cancelEditBacklogItemTask(taskId));
                                    }
                                }}
                            />
                        ) : (
                            <BacklogItemCard
                                buildItemMenu={taskMenuBuilder}
                                estimate={task.hours}
                                hasDetails={tasksEditable}
                                internalId={`${task.id}`}
                                isDraggable={false}
                                isSelectable={false}
                                itemId={task.friendlyId}
                                itemType={BacklogItemTypeEnum.Task}
                                marginBelowItem
                                reasonText={null}
                                roleText={null}
                                showDetailMenu={task.id === props.openedDetailMenuBacklogItemTaskId}
                                showDetailMenuToLeft={true}
                                status={task.status}
                                titleText={task.title}
                                onDetailClick={() => {
                                    dispatch(backlogItemTaskDetailClick(task.id, !!props.strictMode));
                                }}
                            />
                        )}
                    </React.Fragment>
                ))}
                <SimpleDivider />
            </div>
        );

    const expandedElts = (
        <div className={splitsPanelExpandedClassName}>
            <div className={css.partPanelExpanded}>
                <div className={css.partPanelTitleRow}>
                    <div className={css.splitCaption}>{splitCaption}</div>
                </div>
                {inputRow}
                {taskElts}
                {tasksEditable && isBulkAddingForPart ? (
                    <BulkAddTasksForm
                        partId={props.partId}
                        saving={bulkAddTasksSaving}
                        onDoneClick={(text) => {
                            dispatch(submitBulkAddBacklogItemTasks(props.partId, text));
                        }}
                        onCancelClick={() => {
                            dispatch(cancelBulkAddBacklogItemTasksForm(props.partId));
                        }}
                    />
                ) : null}
                {tasksEditable && !isBulkAddingForPart ? (
                    <div className={css.taskActionPanel}>
                        <AddButton
                            itemName="task"
                            onClick={() => {
                                dispatch(addNewBacklogItemTaskForm(props.partId));
                            }}
                        />
                        <SimpleButton
                            iconOnLeft
                            icon={<AddIcon />}
                            onClick={() => {
                                dispatch(openBulkAddBacklogItemTasksForm(props.partId));
                            }}
                        >
                            Bulk Add Tasks
                        </SimpleButton>
                    </div>
                ) : null}
            </div>
            <ItemDetailButton
                itemId={props.partId}
                itemType="backlog-item"
                hasDetails={props.hasDetails}
                isLoading={false}
                className={css.partDetailButton}
                onDetailClick={() => props.onDetailClick()}
            />
            {itemDetailMenuElts}
        </div>
    );
    return props.expanded ? expandedElts : collapsedElts;
};

export const BacklogItemPartPanel = withTranslation()(InnerBacklogItemPartPanel);
