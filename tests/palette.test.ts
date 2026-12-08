import { describe, expect, it } from "vitest";
import { palette } from "../src/styles/palette";

function srgbToLinear(channel: number): number {
    const c = channel / 255;
    return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
}

function relativeLuminance(hex: string): number {
    const r = parseInt(hex.slice(1, 3), 16);
    const g = parseInt(hex.slice(3, 5), 16);
    const b = parseInt(hex.slice(5, 7), 16);
    return (
        0.2126 * srgbToLinear(r) +
        0.7152 * srgbToLinear(g) +
        0.0722 * srgbToLinear(b)
    );
}

function contrastRatio(first: string, second: string): number {
    const l1 = relativeLuminance(first);
    const l2 = relativeLuminance(second);
    return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
}

describe("cyberdeck palette accessibility", () => {
    const readablePairs = [
        ["text", "background"],
        ["text", "surface"],
        ["text", "raised"],
        ["muted", "background"],
        ["muted", "surface"],
        ["phosphor", "background"],
        ["phosphor", "surface"],
        ["cyan", "background"],
        ["magenta", "background"],
        ["amber", "background"],
        ["ink", "phosphor"],
        ["ink", "cyan"],
        ["ink", "magenta"],
    ] as const;

    for (const [foreground, background] of readablePairs) {
        it(`${foreground} on ${background} meets 4.5:1`, () => {
            expect(
                contrastRatio(palette[foreground], palette[background]),
            ).toBeGreaterThanOrEqual(4.5);
        });
    }

    it("meaningful borders meet 3:1 against the page", () => {
        expect(
            contrastRatio(palette.border, palette.background),
        ).toBeGreaterThanOrEqual(3);
    });
});
