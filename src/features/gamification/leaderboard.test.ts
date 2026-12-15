import { describe, expect, it } from "vitest";
import { MAX_PASSED, rankChanges } from "./leaderboard";

describe("rankChanges", () => {
  it("moving up passes the students now below", () => {
    const before = { top: ["a", "b", "c", "me", "d"], myRank: 4 };
    const after = { top: ["a", "me", "b", "c", "d"], myRank: 2 };
    expect(rankChanges("me", before, after)).toEqual({
      movedUp: { from: 4, to: 2 },
      passed: [{ userId: "b", rank: 3 }, { userId: "c", rank: 4 }]
    });
  });

  it("joining the board passes everyone now below who was on it", () => {
    const before = { top: ["a", "b"], myRank: null };
    const after = { top: ["a", "me", "b"], myRank: 2 };
    expect(rankChanges("me", before, after)).toEqual({ movedUp: { from: null, to: 2 }, passed: [{ userId: "b", rank: 3 }] });
  });

  it("staying put or dropping says nothing", () => {
    const board = { top: ["a", "me", "b"], myRank: 2 };
    expect(rankChanges("me", board, board)).toEqual({ movedUp: null, passed: [] });
    expect(rankChanges("me", board, { top: ["a", "b", "me"], myRank: 3 })).toEqual({ movedUp: null, passed: [] });
    expect(rankChanges("me", board, { top: ["a", "b"], myRank: null })).toEqual({ movedUp: null, passed: [] });
  });

  it("only tells students who were above me and are still on the visible board", () => {
    // "x" was below me already; "y" fell out of the top window
    const before = { top: ["a", "y", "me", "x"], myRank: 3 };
    const after = { top: ["me", "a", "x"], myRank: 1 };
    expect(rankChanges("me", before, after).passed).toEqual([{ userId: "a", rank: 2 }]);
  });

  it("caps the passed list and stays quiet far down the board", () => {
    const others = Array.from({ length: 20 }, (_, i) => `u${i}`);
    const before = { top: [...others, "me"], myRank: 21 };
    const after = { top: ["me", ...others], myRank: 1 };
    expect(rankChanges("me", before, after).passed).toHaveLength(MAX_PASSED);
    expect(rankChanges("me", { top: [], myRank: 300 }, { top: [], myRank: 120 })).toEqual({ movedUp: null, passed: [] });
  });
});
