import "jest";
import { darkTheme, defaultTheme } from "../all";

describe("Themes", () => {
    it("defines the same set of tokens in both defaultTheme and darkTheme", () => {
        expect(Object.keys(darkTheme).sort()).toEqual(Object.keys(defaultTheme).sort());
    });

    it("uses distinct normal page and pen colors in both themes", () => {
        expect(defaultTheme["--normal-pen-color"]).not.toBe(defaultTheme["--normal-page-color"]);
        expect(darkTheme["--normal-pen-color"]).not.toBe(darkTheme["--normal-page-color"]);
    });
});
