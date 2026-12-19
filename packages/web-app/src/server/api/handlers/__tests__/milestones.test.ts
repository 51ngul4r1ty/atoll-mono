// test related
import "jest";

// interfaces/types
import type { Request, Response } from "express";
import { Transaction } from "sequelize";

// mock targets
import { sequelize } from "../../../dataaccess/connection";
import { BacklogItemDataModel } from "../../../dataaccess/models/BacklogItemDataModel";
import { BacklogItemMilestoneDataModel } from "../../../dataaccess/models/BacklogItemMilestoneDataModel";

// code under test
import { backlogItemMilestonesBulkPutHandler } from "../milestones";

describe("Milestones Bulk Handler", () => {
    let sendFn: jest.Mock;
    let statusFn: jest.Mock;
    let commitMock: jest.Mock;
    let rollbackMock: jest.Mock;

    beforeEach(() => {
        sendFn = jest.fn(() => null);
        statusFn = jest.fn(() => ({
            send: sendFn
        }));
        commitMock = jest.fn(async () => undefined);
        rollbackMock = jest.fn(async () => undefined);
        jest.spyOn(sequelize, "transaction").mockResolvedValue({
            commit: commitMock,
            rollback: rollbackMock
        } as unknown as Transaction);
    });

    afterEach(() => {
        jest.restoreAllMocks();
    });

    it("returns 400 when updates array is missing or empty", async () => {
        const req = { body: { updates: [] } } as unknown as Request;
        const res = { status: statusFn, send: sendFn } as unknown as Response;

        await backlogItemMilestonesBulkPutHandler(req, res);

        expect(statusFn).toHaveBeenCalledWith(400);
        expect(sendFn).toHaveBeenCalledWith(
            expect.objectContaining({
                status: 400,
                message: "updates array is required and must contain at least one item"
            })
        );
        expect(commitMock).not.toHaveBeenCalled();
        expect(rollbackMock).not.toHaveBeenCalled();
    });

    it("returns 400 when an update entry has invalid shape", async () => {
        const req = {
            body: {
                updates: [{ backlogItemId: "", milestoneIds: ["m-1"] }]
            }
        } as unknown as Request;
        const res = { status: statusFn, send: sendFn } as unknown as Response;

        await backlogItemMilestonesBulkPutHandler(req, res);

        expect(statusFn).toHaveBeenCalledWith(400);
        expect(commitMock).not.toHaveBeenCalled();
        expect(rollbackMock).not.toHaveBeenCalled();
    });

    it("rolls back and returns 404 when any backlog item does not exist", async () => {
        jest.spyOn(BacklogItemDataModel, "findAll").mockResolvedValue([{ id: "item-1" } as any]);

        const req = {
            body: {
                updates: [
                    { backlogItemId: "item-1", milestoneIds: ["m-1"] },
                    { backlogItemId: "item-missing", milestoneIds: [] }
                ]
            }
        } as unknown as Request;
        const res = { status: statusFn, send: sendFn } as unknown as Response;

        await backlogItemMilestonesBulkPutHandler(req, res);

        expect(rollbackMock).toHaveBeenCalledTimes(1);
        expect(commitMock).not.toHaveBeenCalled();
        expect(statusFn).toHaveBeenCalledWith(404);
        expect(sendFn).toHaveBeenCalledWith(
            expect.objectContaining({
                status: 404,
                message: "Unable to find backlog item(s) to update: item-missing"
            })
        );
    });

    it("atomically adds and removes milestone associations in a single transaction", async () => {
        jest.spyOn(BacklogItemDataModel, "findAll").mockResolvedValue([{ id: "item-1" } as any, { id: "item-2" } as any]);
        const findAllMilestonesSpy = jest
            .spyOn(BacklogItemMilestoneDataModel, "findAll")
            .mockResolvedValueOnce([] as any)
            .mockResolvedValueOnce([{ milestoneId: "m-1" }] as any);
        const createSpy = jest.spyOn(BacklogItemMilestoneDataModel, "create").mockResolvedValue({} as any);
        const destroySpy = jest.spyOn(BacklogItemMilestoneDataModel, "destroy").mockResolvedValue(1 as any);

        const req = {
            body: {
                updates: [
                    { backlogItemId: "item-1", milestoneIds: ["m-1"] },
                    { backlogItemId: "item-2", milestoneIds: [] }
                ]
            }
        } as unknown as Request;
        const res = { status: statusFn, send: sendFn } as unknown as Response;

        await backlogItemMilestonesBulkPutHandler(req, res);

        expect(findAllMilestonesSpy).toHaveBeenCalledTimes(2);
        expect(createSpy).toHaveBeenCalledTimes(1);
        expect(createSpy).toHaveBeenCalledWith(
            expect.objectContaining({ backlogitemId: "item-1", milestoneId: "m-1" }),
            expect.objectContaining({ transaction: expect.anything() })
        );
        expect(destroySpy).toHaveBeenCalledTimes(1);
        expect(destroySpy).toHaveBeenCalledWith(
            expect.objectContaining({
                where: { backlogitemId: "item-2", milestoneId: "m-1" },
                transaction: expect.anything()
            })
        );
        expect(commitMock).toHaveBeenCalledTimes(1);
        expect(rollbackMock).not.toHaveBeenCalled();
        expect(statusFn).toHaveBeenCalledWith(200);
        expect(sendFn).toHaveBeenCalledWith({
            status: 200,
            data: {
                items: [
                    { backlogItemId: "item-1", milestoneIds: ["m-1"] },
                    { backlogItemId: "item-2", milestoneIds: [] }
                ]
            }
        });
    });

    it("rolls back transaction and returns 500 on database error", async () => {
        jest.spyOn(BacklogItemDataModel, "findAll").mockResolvedValue([{ id: "item-1" } as any]);
        jest.spyOn(BacklogItemMilestoneDataModel, "findAll").mockRejectedValue(new Error("DB serialization failure"));

        const req = {
            body: {
                updates: [{ backlogItemId: "item-1", milestoneIds: ["m-1"] }]
            }
        } as unknown as Request;
        const res = { status: statusFn, send: sendFn } as unknown as Response;

        await backlogItemMilestonesBulkPutHandler(req, res);

        expect(rollbackMock).toHaveBeenCalledTimes(1);
        expect(commitMock).not.toHaveBeenCalled();
        expect(statusFn).toHaveBeenCalledWith(500);
    });
});
