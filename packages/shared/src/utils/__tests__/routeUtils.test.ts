// test related
import "jest";

// code under test
import * as routeUtils from "../routeUtils";
import { slugifySprintName } from "../sprintSlugUtils";

// consts/enums
import { BACKLOGITEM_VIEW_ROUTE, PROJECT_SPRINT_VIEW_ROUTE } from "../../constants/routes";

describe("Route Utils", () => {
    describe("routeMatches", () => {
        it("should return true for an exact match", () => {
            // arrange
            const currentRoute = "/";
            const route = "/";

            // act
            const actual = routeUtils.routeMatches(currentRoute, route);

            // assert
            expect(actual).toBe(true);
        });
        it("should return false for an obvious mismatch", () => {
            // arrange
            const currentRoute = "/abc";
            const route = "/def";

            // act
            const actual = routeUtils.routeMatches(currentRoute, route);

            // assert
            expect(actual).toBe(false);
        });
        it("should return true for matching template", () => {
            // arrange
            const currentRoute = "/project/atoll/backlog-item/s-137";
            const route = "/project/:projectDisplayId/backlog-item/:backlogItemDisplayId";

            // act
            const actual = routeUtils.routeMatches(currentRoute, route);

            // assert
            expect(actual).toBe(true);
        });
    });
    describe("mapToRouteTemplate", () => {
        it("should map backlog-item URL to BACKLOGITEM_VIEW_ROUTE", () => {
            const currentRoute = "/project/atoll/backlog-item/s-137";
            const actual = routeUtils.mapToRouteTemplate(currentRoute);
            expect(actual).toBe(BACKLOGITEM_VIEW_ROUTE);
        });
        it("should map project sprint URL to PROJECT_SPRINT_VIEW_ROUTE", () => {
            const currentRoute = "/project/halo/sprint/sprint-26";
            const actual = routeUtils.mapToRouteTemplate(currentRoute);
            expect(actual).toBe(PROJECT_SPRINT_VIEW_ROUTE);
        });
    });
    describe("slugifySprintName", () => {
        it("should normalize sprint names to URL slugs", () => {
            expect(slugifySprintName("Sprint 26")).toBe("sprint-26");
            expect(slugifySprintName("  Sprint 192  ")).toBe("sprint-192");
            expect(slugifySprintName(null)).toBe("");
        });
    });
});
