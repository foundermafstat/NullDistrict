import { describe, expect, it } from "vitest";
import { getChunkCoord, getVisibleChunkKeys } from "./chunkManager";

describe("chunkManager", () => {
  it("maps tiles to 16x16 chunks", () => {
    expect(getChunkCoord({ x: 0, y: 0 })).toEqual({ x: 0, y: 0 });
    expect(getChunkCoord({ x: 16, y: 31 })).toEqual({ x: 1, y: 1 });
  });

  it("bounds visible chunks to map extents", () => {
    const keys = getVisibleChunkKeys({ x: 1, y: 1 }, { width: 32, height: 32 }, 2);
    expect([...keys].sort()).toEqual(["0:0", "0:1", "1:0", "1:1"]);
  });
});
