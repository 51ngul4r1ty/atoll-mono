// test related
import "jest";

// libraries
import { ApiBacklogItemInSprint, ApiProject, ApiSprint } from "@atoll/shared";

// externals
import { Request, Response } from "express";
import { StatusCodes } from "http-status-codes";

// code under test
import * as sprintViewBff from "../sprintViewBff";

// interfaces/types
import type { ProjectItemsResult } from "../../fetchers/projectFetcher";
import type { SprintItemsResult } from "../../fetchers/sprintFetcher";
import type { SprintBacklogItemsResult } from "../../fetchers/sprintBacklogItemFetcher";
import type { UserPreferencesItemResult } from "../../fetchers/userPreferencesFetcher";
import type { RestApiItemResult } from "../../../utils/responseBuilder";

// mock related
import * as authUtils from "../../../utils/authUtils";
import * as filterHelper from "../../../utils/filterHelper";
import * as projectFetcher from "../../fetchers/projectFetcher";
import * as sprintFetcher from "../../fetchers/sprintFetcher";
import * as sprintBacklogItemFetcher from "../../fetchers/sprintBacklogItemFetcher";
import * as userPreferencesFetcher from "../../fetchers/userPreferencesFetcher";
import { BacklogItemPartTaskDataModel } from "../../../../dataaccess/models/BacklogItemPartTaskDataModel";
import { AppUserDataModel } from "../../../../dataaccess/models/AppUserDataModel";

describe("Sprint View BFF Handler", () => {
    beforeEach(() => {
        jest.restoreAllMocks();
    });

    it("should return 404 when project is not found without redirecting", async () => {
        const req = {} as Request;
        const sendSpy: any = jest.fn();
        const res = {
            status: (code: number) => res,
            send: sendSpy
        } as Response;

        jest.spyOn(filterHelper, "getParamsFromRequest").mockReturnValueOnce({
            projectDisplayId: "halo",
            sprintDisplayId: "sprint-26"
        });
        const projectsResult: ProjectItemsResult = {
            status: StatusCodes.OK,
            data: { items: [] }
        };
        jest.spyOn(projectFetcher, "projectByDisplayIdFetcher").mockResolvedValueOnce(projectsResult);

        await sprintViewBff.sprintViewBffGetHandler(req, res);

        expect(sendSpy).toHaveBeenCalledWith({
            message: 'No matching project with display ID "halo" found.',
            status: 404
        });
    });

    it("should return 404 when specific sprint is not found", async () => {
        const req = {} as Request;
        const sendSpy: any = jest.fn();
        const res = {
            status: (code: number) => res,
            send: sendSpy
        } as Response;

        jest.spyOn(filterHelper, "getParamsFromRequest").mockReturnValueOnce({
            projectDisplayId: "halo",
            sprintDisplayId: "sprint-999"
        });
        jest.spyOn(projectFetcher, "projectByDisplayIdFetcher").mockResolvedValueOnce({
            status: StatusCodes.OK,
            data: { items: [{ id: "proj-1", name: "Halo" } as ApiProject] }
        });
        jest.spyOn(sprintFetcher, "fetchSprints").mockResolvedValueOnce({
            status: StatusCodes.OK,
            data: {
                items: [
                    {
                        id: "sprint-id-26",
                        projectId: "proj-1",
                        name: "Sprint 26",
                        startdate: "2026-11-01",
                        finishdate: "2026-11-14"
                    } as ApiSprint
                ]
            }
        } as SprintItemsResult);

        await sprintViewBff.sprintViewBffGetHandler(req, res);

        expect(sendSpy).toHaveBeenCalledWith({
            message: 'Unable to find sprint "sprint-999" in project "Halo".',
            status: 404
        });
    });

    it("should resolve specific sprint by slugified name and return aggregated sprint view data", async () => {
        const req = {} as Request;
        const sendSpy: any = jest.fn();
        const res = {
            status: (code: number) => res,
            send: sendSpy
        } as Response;

        jest.spyOn(filterHelper, "getParamsFromRequest").mockReturnValueOnce({
            projectDisplayId: "halo",
            sprintDisplayId: "sprint-26"
        });
        jest.spyOn(projectFetcher, "projectByDisplayIdFetcher").mockResolvedValueOnce({
            status: StatusCodes.OK,
            data: { items: [{ id: "proj-1", name: "Halo" } as ApiProject] }
        });
        jest.spyOn(sprintFetcher, "fetchSprints").mockResolvedValueOnce({
            status: StatusCodes.OK,
            data: {
                items: [
                    {
                        id: "sprint-id-26",
                        projectId: "proj-1",
                        name: "Sprint 26",
                        startdate: "2026-11-01",
                        finishdate: "2026-11-14"
                    } as ApiSprint
                ]
            }
        } as SprintItemsResult);
        jest.spyOn(sprintBacklogItemFetcher, "fetchSprintBacklogItemsWithLinks").mockResolvedValueOnce({
            status: StatusCodes.OK,
            data: {
                items: [
                    {
                        id: "story-1",
                        backlogItemPartId: "part-1",
                        friendlyId: "S-531",
                        type: "story",
                        rolePhrase: "As a developer",
                        storyPhrase: "use the API",
                        reasonPhrase: "so that it works",
                        estimate: 3,
                        displayindex: 1,
                        status: "P"
                    } as ApiBacklogItemInSprint
                ]
            }
        } as SprintBacklogItemsResult);
        jest.spyOn(BacklogItemPartTaskDataModel, "findAll").mockResolvedValueOnce([]);
        jest.spyOn(AppUserDataModel, "findAll").mockResolvedValueOnce([]);

        await sprintViewBff.sprintViewBffGetHandler(req, res);

        expect(sendSpy).toHaveBeenCalledWith(
            expect.objectContaining({
                status: 200,
                data: expect.objectContaining({
                    project: { id: "proj-1", name: "Halo" },
                    sprint: expect.objectContaining({ id: "sprint-id-26", name: "Sprint 26" }),
                    sprints: [expect.objectContaining({ slug: "sprint-26", name: "Sprint 26" })],
                    sprintBacklogItems: [expect.objectContaining({ friendlyId: "S-531", tasks: [] })],
                    emptyReason: null
                })
            })
        );
    });

    it("should resolve --curr-- to the active in-progress sprint without redirecting", async () => {
        const req = {} as Request;
        const sendSpy: any = jest.fn();
        const res = {
            status: (code: number) => res,
            send: sendSpy
        } as Response;

        const now = new Date();
        const yesterday = new Date(now.getTime() - 24 * 60 * 60 * 1000).toISOString().slice(0, 10);
        const tomorrow = new Date(now.getTime() + 24 * 60 * 60 * 1000).toISOString().slice(0, 10);
        const nextWeek = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);
        const twoWeeks = new Date(now.getTime() + 14 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);

        jest.spyOn(filterHelper, "getParamsFromRequest").mockReturnValueOnce({
            projectDisplayId: "halo",
            sprintDisplayId: "--curr--"
        });
        jest.spyOn(projectFetcher, "projectByDisplayIdFetcher").mockResolvedValueOnce({
            status: StatusCodes.OK,
            data: { items: [{ id: "proj-1", name: "Halo" } as ApiProject] }
        });
        jest.spyOn(sprintFetcher, "fetchSprints").mockResolvedValueOnce({
            status: StatusCodes.OK,
            data: {
                items: [
                    {
                        id: "sprint-curr",
                        projectId: "proj-1",
                        name: "Sprint 26",
                        startdate: yesterday,
                        finishdate: tomorrow
                    } as ApiSprint,
                    {
                        id: "sprint-next",
                        projectId: "proj-1",
                        name: "Sprint 27",
                        startdate: nextWeek,
                        finishdate: twoWeeks
                    } as ApiSprint
                ]
            }
        } as SprintItemsResult);
        jest.spyOn(sprintBacklogItemFetcher, "fetchSprintBacklogItemsWithLinks").mockResolvedValueOnce({
            status: StatusCodes.OK,
            data: { items: [] }
        } as SprintBacklogItemsResult);
        jest.spyOn(AppUserDataModel, "findAll").mockResolvedValueOnce([]);

        await sprintViewBff.sprintViewBffGetHandler(req, res);

        expect(sendSpy).toHaveBeenCalledWith(
            expect.objectContaining({
                status: 200,
                data: expect.objectContaining({
                    sprint: expect.objectContaining({ id: "sprint-curr", name: "Sprint 26" }),
                    emptyReason: null
                })
            })
        );
    });

    it("should return NO_CURRENT_SPRINT empty state when --curr-- has no active sprint", async () => {
        const req = {} as Request;
        const sendSpy: any = jest.fn();
        const res = {
            status: (code: number) => res,
            send: sendSpy
        } as Response;

        jest.spyOn(filterHelper, "getParamsFromRequest").mockReturnValueOnce({
            projectDisplayId: "halo",
            sprintDisplayId: "--curr--"
        });
        jest.spyOn(projectFetcher, "projectByDisplayIdFetcher").mockResolvedValueOnce({
            status: StatusCodes.OK,
            data: { items: [{ id: "proj-1", name: "Halo" } as ApiProject] }
        });
        jest.spyOn(sprintFetcher, "fetchSprints").mockResolvedValueOnce({
            status: StatusCodes.OK,
            data: { items: [] }
        } as SprintItemsResult);

        await sprintViewBff.sprintViewBffGetHandler(req, res);

        expect(sendSpy).toHaveBeenCalledWith(
            expect.objectContaining({
                status: 200,
                data: expect.objectContaining({
                    sprint: null,
                    emptyReason: "NO_CURRENT_SPRINT"
                })
            })
        );
    });

    it("should resolve --next-- to the soonest upcoming sprint without redirecting", async () => {
        const req = {} as Request;
        const sendSpy: any = jest.fn();
        const res = {
            status: (code: number) => res,
            send: sendSpy
        } as Response;

        const now = new Date();
        const nextWeek = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);
        const twoWeeks = new Date(now.getTime() + 14 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);

        jest.spyOn(filterHelper, "getParamsFromRequest").mockReturnValueOnce({
            projectDisplayId: "halo",
            sprintDisplayId: "--next--"
        });
        jest.spyOn(projectFetcher, "projectByDisplayIdFetcher").mockResolvedValueOnce({
            status: StatusCodes.OK,
            data: { items: [{ id: "proj-1", name: "Halo" } as ApiProject] }
        });
        jest.spyOn(sprintFetcher, "fetchSprints").mockResolvedValueOnce({
            status: StatusCodes.OK,
            data: {
                items: [
                    {
                        id: "sprint-next",
                        projectId: "proj-1",
                        name: "Sprint 27",
                        startdate: nextWeek,
                        finishdate: twoWeeks
                    } as ApiSprint
                ]
            }
        } as SprintItemsResult);
        jest.spyOn(sprintBacklogItemFetcher, "fetchSprintBacklogItemsWithLinks").mockResolvedValueOnce({
            status: StatusCodes.OK,
            data: { items: [] }
        } as SprintBacklogItemsResult);
        jest.spyOn(AppUserDataModel, "findAll").mockResolvedValueOnce([]);

        await sprintViewBff.sprintViewBffGetHandler(req, res);

        expect(sendSpy).toHaveBeenCalledWith(
            expect.objectContaining({
                status: 200,
                data: expect.objectContaining({
                    sprint: expect.objectContaining({ id: "sprint-next", name: "Sprint 27" }),
                    emptyReason: null
                })
            })
        );
    });

    it("should return NO_NEXT_SPRINT empty state when --next-- has no upcoming sprint", async () => {
        const req = {} as Request;
        const sendSpy: any = jest.fn();
        const res = {
            status: (code: number) => res,
            send: sendSpy
        } as Response;

        jest.spyOn(filterHelper, "getParamsFromRequest").mockReturnValueOnce({
            projectDisplayId: "halo",
            sprintDisplayId: "--next--"
        });
        jest.spyOn(projectFetcher, "projectByDisplayIdFetcher").mockResolvedValueOnce({
            status: StatusCodes.OK,
            data: { items: [{ id: "proj-1", name: "Halo" } as ApiProject] }
        });
        jest.spyOn(sprintFetcher, "fetchSprints").mockResolvedValueOnce({
            status: StatusCodes.OK,
            data: { items: [] }
        } as SprintItemsResult);

        await sprintViewBff.sprintViewBffGetHandler(req, res);

        expect(sendSpy).toHaveBeenCalledWith(
            expect.objectContaining({
                status: 200,
                data: expect.objectContaining({
                    sprint: null,
                    emptyReason: "NO_NEXT_SPRINT"
                })
            })
        );
    });

    it("should resolve selectedProject current sprint for defaultSprintViewBffGetHandler matching --curr--", async () => {
        const req = {} as Request;
        const sendSpy: any = jest.fn();
        const res = {
            status: (code: number) => res,
            send: sendSpy
        } as Response;

        const now = new Date();
        const yesterday = new Date(now.getTime() - 24 * 60 * 60 * 1000).toISOString().slice(0, 10);
        const nextWeek = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);

        jest.spyOn(authUtils, "getLoggedInAppUserId").mockReturnValue("user-1");
        jest.spyOn(userPreferencesFetcher, "getUserPreferences").mockResolvedValueOnce({
            status: StatusCodes.OK,
            data: {
                item: {
                    id: "pref-1",
                    settings: {
                        selectedProject: "proj-1"
                    }
                }
            }
        } as UserPreferencesItemResult);
        jest.spyOn(projectFetcher, "fetchProject").mockResolvedValueOnce({
            status: StatusCodes.OK,
            data: { item: { id: "proj-1", name: "Halo" } as ApiProject }
        } as RestApiItemResult<ApiProject>);
        jest.spyOn(sprintFetcher, "fetchSprints").mockResolvedValueOnce({
            status: StatusCodes.OK,
            data: {
                items: [
                    {
                        id: "sprint-curr",
                        projectId: "proj-1",
                        name: "Sprint 27",
                        startdate: yesterday,
                        finishdate: nextWeek,
                        archived: false
                    } as unknown as ApiSprint
                ]
            }
        } as SprintItemsResult);
        jest.spyOn(sprintBacklogItemFetcher, "fetchSprintBacklogItemsWithLinks").mockResolvedValueOnce({
            status: StatusCodes.OK,
            data: { items: [] }
        } as SprintBacklogItemsResult);
        jest.spyOn(AppUserDataModel, "findAll").mockResolvedValueOnce([]);

        await sprintViewBff.defaultSprintViewBffGetHandler(req, res);

        expect(sendSpy).toHaveBeenCalledWith(
            expect.objectContaining({
                status: 200,
                data: expect.objectContaining({
                    project: { id: "proj-1", name: "Halo" },
                    sprint: expect.objectContaining({ id: "sprint-curr", name: "Sprint 27" }),
                    emptyReason: null
                })
            })
        );
    });

    it("should return NO_SELECTED_PROJECT when user has no selectedProject", async () => {
        const req = {} as Request;
        const sendSpy: any = jest.fn();
        const res = {
            status: (code: number) => res,
            send: sendSpy
        } as Response;

        jest.spyOn(authUtils, "getLoggedInAppUserId").mockReturnValue("user-1");
        jest.spyOn(userPreferencesFetcher, "getUserPreferences").mockResolvedValueOnce({
            status: StatusCodes.OK,
            data: {
                item: {
                    id: "pref-1",
                    settings: {}
                }
            }
        } as UserPreferencesItemResult);

        await sprintViewBff.defaultSprintViewBffGetHandler(req, res);

        expect(sendSpy).toHaveBeenCalledWith(
            expect.objectContaining({
                status: 200,
                data: expect.objectContaining({
                    project: { id: "", name: "" },
                    sprint: null,
                    sprints: [],
                    sprintBacklogItems: [],
                    emptyReason: "NO_SELECTED_PROJECT"
                })
            })
        );
    });

    it("should return NO_CURRENT_SPRINT when selectedProject has no active in-progress sprint", async () => {
        const req = {} as Request;
        const sendSpy: any = jest.fn();
        const res = {
            status: (code: number) => res,
            send: sendSpy
        } as Response;

        jest.spyOn(authUtils, "getLoggedInAppUserId").mockReturnValue("user-1");
        jest.spyOn(userPreferencesFetcher, "getUserPreferences").mockResolvedValueOnce({
            status: StatusCodes.OK,
            data: {
                item: {
                    id: "pref-1",
                    settings: {
                        selectedProject: "proj-1"
                    }
                }
            }
        } as UserPreferencesItemResult);
        jest.spyOn(projectFetcher, "fetchProject").mockResolvedValueOnce({
            status: StatusCodes.OK,
            data: { item: { id: "proj-1", name: "Halo" } as ApiProject }
        } as RestApiItemResult<ApiProject>);
        jest.spyOn(sprintFetcher, "fetchSprints").mockResolvedValueOnce({
            status: StatusCodes.OK,
            data: { items: [] }
        } as SprintItemsResult);

        await sprintViewBff.defaultSprintViewBffGetHandler(req, res);

        expect(sendSpy).toHaveBeenCalledWith(
            expect.objectContaining({
                status: 200,
                data: expect.objectContaining({
                    project: { id: "proj-1", name: "Halo" },
                    sprint: null,
                    emptyReason: "NO_CURRENT_SPRINT"
                })
            })
        );
    });
});
