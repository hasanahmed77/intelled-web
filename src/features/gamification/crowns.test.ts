import { describe, expect, it } from "vitest";
import { crownCounts, crownFor } from "./crowns";

describe("topic crowns", () => {
  it("gives no crown before a topic is started", () => {
    expect(crownFor(undefined)).toBeNull();
    expect(crownFor({ level: "easy", mastered: false, started: false })).toBeNull();
  });

  it("follows the guided-path level, with mastered on top", () => {
    expect(crownFor({ level: "medium", mastered: false, started: true })).toBe("medium");
    expect(crownFor({ level: "hard", mastered: true, started: true })).toBe("mastered");
  });

  it("counts crowns across topics", () => {
    expect(
      crownCounts({
        a: { level: "easy", mastered: false, started: true },
        b: { level: "hard", mastered: true, started: true },
        c: { level: "hard", mastered: false, started: true },
        d: { level: "easy", mastered: false, started: false }
      })
    ).toEqual({ easy: 1, medium: 0, hard: 1, mastered: 1 });
  });
});
