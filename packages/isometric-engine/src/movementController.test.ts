import { describe, expect, it } from "vitest";
import { interpolateTile, stepMovement } from "./movementController";

describe("movementController", () => {
  it("steps toward completion", () => {
    expect(stepMovement({ from: { x: 0, y: 0 }, to: { x: 1, y: 0 }, progress: 0 }, 0.1, 2).progress).toBe(0.2);
  });

  it("interpolates between tiles", () => {
    expect(interpolateTile({ from: { x: 0, y: 0 }, to: { x: 2, y: 0 }, progress: 0.5 })).toEqual({ x: 1, y: 0 });
  });
});
