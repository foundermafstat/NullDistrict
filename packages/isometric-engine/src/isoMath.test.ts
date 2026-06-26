import { describe, expect, it } from "vitest";
import { diamondHitTest, screenToTile, tileCenterLocalPoint, tileToScreen } from "./isoMath";

describe("isoMath", () => {
  it("roundtrips tile centers", () => {
    for (let y = -5; y <= 5; y += 1) {
      for (let x = -5; x <= 5; x += 1) {
        expect(screenToTile(tileToScreen({ x, y }))).toEqual({ x, y });
      }
    }
  });

  it("detects points inside a diamond", () => {
    expect(diamondHitTest({ x: 0, y: 0 })).toBe(true);
    expect(diamondHitTest({ x: 31, y: 0 })).toBe(true);
    expect(diamondHitTest({ x: 34, y: 0 })).toBe(false);
  });

  it("computes local point from tile center", () => {
    const tile = { x: 4, y: 7 };
    expect(tileCenterLocalPoint(tileToScreen(tile), tile)).toEqual({ x: 0, y: 0 });
  });
});
