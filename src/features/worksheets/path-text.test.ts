import { describe, expect, it } from "vitest";
import { pathStatus } from "./path-text";
import type { GuidedPath } from "./progression";

const path = (p: Partial<GuidedPath>): GuidedPath => ({ level: "easy", mastered: false, streak: 0, recent: [], next: null, nextIsReview: false, ...p });

describe("pathStatus", () => {
  it("explains the first step", () => {
    expect(pathStatus(path({}))).toBe("Start with Easy. Score 75% or more on 3 sets in a row to move up.");
  });

  it("counts down to the next level", () => {
    expect(pathStatus(path({ streak: 2, recent: [0.5, 0.8, 0.9] }))).toBe("2 in a row at 75%+. 1 more to reach Medium.");
    expect(pathStatus(path({ level: "medium", streak: 1, recent: [0.8] }))).toBe("1 in a row at 75%+. 2 more to reach Hard.");
  });

  it("asks for a streak when it's broken", () => {
    expect(pathStatus(path({ recent: [0.5] }))).toBe("Score 75% or more on 3 sets in a row to reach Medium.");
  });

  it("uses the 80% bar and mastery at Hard", () => {
    expect(pathStatus(path({ level: "hard" }))).toBe("You're on Hard. Score 80% or more on 3 sets in a row to master this topic.");
    expect(pathStatus(path({ level: "hard", streak: 2, recent: [0.9, 0.85] }))).toBe("2 in a row at 80%+. 1 more to master this topic.");
    expect(pathStatus(path({ level: "medium" }))).toBe("You're on Medium. Score 75% or more on 3 sets in a row to move up.");
  });

  it("says when the topic is mastered", () => {
    expect(pathStatus(path({ level: "hard", mastered: true }))).toBe("You've mastered this topic. Keep doing Hard sets to stay sharp.");
  });
});
