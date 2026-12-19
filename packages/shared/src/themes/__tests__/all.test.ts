import "jest";
import { darkTheme, defaultTheme } from "../all";

describe("Theme sprint progress tokens", () => {
    const requiredTokens = [
        "--sprint-progress-past-color",
        "--sprint-progress-current-color",
        "--sprint-progress-current-gap-color",
        "--sprint-progress-future-color"
    ] as const;

    it("defines all sprint progress tokens in both defaultTheme and darkTheme", () => {
        for (const token of requiredTokens) {
            expect(defaultTheme[token]).toBeTruthy();
            expect(darkTheme[token]).toBeTruthy();
        }
    });

    it("uses distinct colors for past, current, and future states in both themes", () => {
        expect(defaultTheme["--sprint-progress-past-color"]).not.toBe(defaultTheme["--sprint-progress-future-color"]);
        expect(defaultTheme["--sprint-progress-current-color"]).not.toBe(defaultTheme["--sprint-progress-past-color"]);
        expect(defaultTheme["--sprint-progress-current-color"]).not.toBe(
            defaultTheme["--sprint-progress-current-gap-color"]
        );

        expect(darkTheme["--sprint-progress-past-color"]).not.toBe(darkTheme["--sprint-progress-future-color"]);
        expect(darkTheme["--sprint-progress-current-color"]).not.toBe(darkTheme["--sprint-progress-past-color"]);
        expect(darkTheme["--sprint-progress-current-color"]).not.toBe(darkTheme["--sprint-progress-current-gap-color"]);
    });
});
