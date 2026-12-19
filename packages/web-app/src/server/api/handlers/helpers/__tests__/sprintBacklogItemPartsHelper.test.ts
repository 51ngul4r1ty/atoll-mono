// test related
import "jest";
import { Op, Transaction } from "sequelize";

// data access
import { BacklogItemPartTaskDataModel } from "../../../../dataaccess/models/BacklogItemPartTaskDataModel";
import { BacklogItemTaskDataModel } from "../../../../dataaccess/models/BacklogItemTaskDataModel";

// code under test
import { moveIncompleteTasksToPart } from "../sprintBacklogItemPartsHelper";

describe("moveIncompleteTasksToPart", () => {
    const mockTransaction = {} as Transaction;

    afterEach(() => {
        jest.restoreAllMocks();
    });

    it("moves only incomplete tasks from sourcePartId to targetPartId and leaves done tasks", async () => {
        const partTaskFindAllSpy = jest
            .spyOn(BacklogItemPartTaskDataModel, "findAll")
            .mockResolvedValue([
                { backlogitempartId: "part-2", backlogitemtaskId: "task-not-started" },
                { backlogitempartId: "part-2", backlogitemtaskId: "task-in-progress" },
                { backlogitempartId: "part-2", backlogitemtaskId: "task-null-status" },
                { backlogitempartId: "part-2", backlogitemtaskId: "task-done" }
            ] as any);

        const taskFindAllSpy = jest
            .spyOn(BacklogItemTaskDataModel, "findAll")
            .mockResolvedValue([
                { id: "task-not-started", status: "N" },
                { id: "task-in-progress", status: "P" },
                { id: "task-null-status", status: null },
                { id: "task-done", status: "D" }
            ] as any);

        const partTaskUpdateSpy = jest.spyOn(BacklogItemPartTaskDataModel, "update").mockResolvedValue([3] as any);

        await moveIncompleteTasksToPart("part-2", "part-3", mockTransaction);

        expect(partTaskFindAllSpy).toHaveBeenCalledWith({
            where: { backlogitempartId: "part-2" },
            transaction: mockTransaction
        });
        expect(taskFindAllSpy).toHaveBeenCalledWith({
            where: { id: { [Op.in]: ["task-not-started", "task-in-progress", "task-null-status", "task-done"] } },
            transaction: mockTransaction
        });
        expect(partTaskUpdateSpy).toHaveBeenCalledWith(
            { backlogitempartId: "part-3" },
            {
                where: {
                    backlogitempartId: "part-2",
                    backlogitemtaskId: { [Op.in]: ["task-not-started", "task-in-progress", "task-null-status"] }
                },
                transaction: mockTransaction
            }
        );
    });

    it("does nothing when sourcePartId has no tasks", async () => {
        jest.spyOn(BacklogItemPartTaskDataModel, "findAll").mockResolvedValue([] as any);
        const taskFindAllSpy = jest.spyOn(BacklogItemTaskDataModel, "findAll");
        const partTaskUpdateSpy = jest.spyOn(BacklogItemPartTaskDataModel, "update");

        await moveIncompleteTasksToPart("part-2", "part-3", mockTransaction);

        expect(taskFindAllSpy).not.toHaveBeenCalled();
        expect(partTaskUpdateSpy).not.toHaveBeenCalled();
    });

    it("does not update when all tasks on sourcePartId are done", async () => {
        jest.spyOn(BacklogItemPartTaskDataModel, "findAll").mockResolvedValue([
            { backlogitempartId: "part-2", backlogitemtaskId: "task-done" }
        ] as any);
        jest.spyOn(BacklogItemTaskDataModel, "findAll").mockResolvedValue([{ id: "task-done", status: "D" }] as any);
        const partTaskUpdateSpy = jest.spyOn(BacklogItemPartTaskDataModel, "update");

        await moveIncompleteTasksToPart("part-2", "part-3", mockTransaction);

        expect(partTaskUpdateSpy).not.toHaveBeenCalled();
    });
});
