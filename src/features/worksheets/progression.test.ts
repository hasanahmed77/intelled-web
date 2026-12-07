import { describe, expect, it } from "vitest";
import type { Difficulty } from "@/features/content/template";
import { guidedPath, guidedPathBadges, pathChange, RULES, type PathAttempt, type PathWorksheet } from "./progression";

const sheets: PathWorksheet[] = (["easy", "medium", "hard"] as Difficulty[]).flatMap((d) =>
  Array.from({ length: 4 }, (_, i) => ({ id: `${d}-${i + 1}`, difficulty: d, number: i + 1 }))
);

/** Attempts in order, one minute apart: [worksheetId, percent]. */
function history(...steps: Array<[string, number]>): PathAttempt[] {
  return steps.map(([worksheetId, pct], i) => ({
    worksheetId,
    awarded: pct,
    available: 100,
    submittedAt: new Date(Date.UTC(2026, 11, 7, 10, i)).toISOString()
  }));
}

describe("guidedPath", () => {
  it("starts at Easy with the first worksheet", () => {
    const p = guidedPath(sheets, []);
    expect(p).toMatchObject({ level: "easy", mastered: false, streak: 0, recent: [], nextIsReview: false });
    expect(p.next?.id).toBe("easy-1");
  });

  it("serves the first untried worksheet at the level", () => {
    expect(guidedPath(sheets, history(["easy-1", 50], ["easy-3", 50])).next?.id).toBe("easy-2");
  });

  it(`moves up after ${RULES.UP_STREAK} in a row at 75%+`, () => {
    const two = guidedPath(sheets, history(["easy-1", 80], ["easy-2", 75]));
    expect(two).toMatchObject({ level: "easy", streak: 2, recent: [0.8, 0.75] });
    const three = guidedPath(sheets, history(["easy-1", 80], ["easy-2", 75], ["easy-3", 90]));
    expect(three).toMatchObject({ level: "medium", streak: 0, recent: [] });
    expect(three.next?.id).toBe("medium-1");
  });

  it("a middling score breaks the streak", () => {
    const p = guidedPath(sheets, history(["easy-1", 80], ["easy-2", 60], ["easy-3", 80], ["easy-4", 80]));
    expect(p).toMatchObject({ level: "easy", streak: 2 });
  });

  it(`moves down after ${RULES.DOWN_STREAK} in a row under 40%, never below Easy`, () => {
    const up = history(["easy-1", 80], ["easy-2", 80], ["easy-3", 80]);
    const down = guidedPath(sheets, [...up, ...history(["medium-1", 30], ["medium-2", 10]).map(shift(3))]);
    expect(down.level).toBe("easy");
    // the only untried Easy worksheet is easy-4
    expect(down.next?.id).toBe("easy-4");
    expect(guidedPath(sheets, history(["easy-1", 0], ["easy-2", 0], ["easy-3", 0])).level).toBe("easy");
  });

  it("masters Hard at 80%+ and keeps serving Hard; 75% isn't enough there", () => {
    const toHard = history(
      ["easy-1", 90], ["easy-2", 90], ["easy-3", 90],
      ["medium-1", 90], ["medium-2", 90], ["medium-3", 90]
    );
    const nearly = guidedPath(sheets, [...toHard, ...history(["hard-1", 80], ["hard-2", 76], ["hard-3", 85]).map(shift(6))]);
    expect(nearly).toMatchObject({ level: "hard", mastered: false, streak: 1 });
    const done = guidedPath(sheets, [...toHard, ...history(["hard-1", 80], ["hard-2", 85], ["hard-3", 95]).map(shift(6))]);
    expect(done).toMatchObject({ level: "hard", mastered: true });
    expect(done.next?.id).toBe("hard-4");
  });

  it("only the first try counts until every worksheet at the level is tried", () => {
    // retrying easy-1 three times at 100% doesn't move up
    const retries = guidedPath(sheets, history(["easy-1", 20], ["easy-1", 100], ["easy-1", 100], ["easy-1", 100]));
    expect(retries).toMatchObject({ level: "easy", streak: 0, recent: [0.2] });
    // once all four are tried, retries count
    const tried = history(["easy-1", 50], ["easy-2", 50], ["easy-3", 50], ["easy-4", 50]);
    const after = guidedPath(sheets, [...tried, ...history(["easy-1", 90], ["easy-2", 90], ["easy-3", 90]).map(shift(4))]);
    expect(after.level).toBe("medium");
  });

  it("when every worksheet at the level is tried, reviews the lowest best score", () => {
    const p = guidedPath(sheets, history(["easy-1", 70], ["easy-2", 50], ["easy-3", 60], ["easy-4", 50], ["easy-2", 70]));
    expect(p.nextIsReview).toBe(true);
    expect(p.next?.id).toBe("easy-4");
  });

  it("ignores attempts at other levels and on unknown worksheets", () => {
    const p = guidedPath(sheets, history(["hard-1", 100], ["hard-2", 100], ["hard-3", 100], ["gone-1", 100]));
    expect(p).toMatchObject({ level: "easy", streak: 0 });
  });

  it("orders attempts by time, not by input order", () => {
    const [a, b, c] = history(["easy-1", 80], ["easy-2", 80], ["easy-3", 80]);
    expect(guidedPath(sheets, [c, a, b]).level).toBe("medium");
  });

  it("handles a level with no worksheets", () => {
    const easyOnly = sheets.filter((w) => w.difficulty === "easy");
    const p = guidedPath(easyOnly, history(["easy-1", 80], ["easy-2", 80], ["easy-3", 80]));
    expect(p).toMatchObject({ level: "medium", next: null, nextIsReview: false });
  });

  it("treats a zero-mark attempt as 0%", () => {
    const p = guidedPath(sheets, [{ worksheetId: "easy-1", awarded: 0, available: 0, submittedAt: "2026-12-07T10:00:00Z" }]);
    expect(p.recent).toEqual([0]);
  });
});

describe("pathChange", () => {
  const at = (level: Difficulty, mastered = false) => ({ level, mastered, streak: 0, recent: [], next: null, nextIsReview: false });
  it("reports up, down, mastered or nothing", () => {
    expect(pathChange(at("easy"), at("medium"))).toBe("up");
    expect(pathChange(at("hard"), at("medium"))).toBe("down");
    expect(pathChange(at("hard"), at("hard", true))).toBe("mastered");
    expect(pathChange(at("hard", true), at("hard", true))).toBeNull();
  });
});

/** Moves a history later by n minutes, so it follows an earlier one. */
function shift(n: number) {
  return (a: PathAttempt): PathAttempt => ({ ...a, submittedAt: new Date(Date.parse(a.submittedAt) + n * 60_000).toISOString() });
}

describe("guidedPathBadges", () => {
  const [a, b, c, d] = history(["easy-1", 80], ["easy-2", 80], ["easy-3", 80], ["easy-4", 30]);

  it("gives Moving Up for the attempt that moves the student up", () => {
    expect(guidedPathBadges(sheets, [a, b], c)).toEqual(["moving_up"]);
  });

  it("gives nothing when the level doesn't change, or goes down", () => {
    expect(guidedPathBadges(sheets, [a], b)).toEqual([]);
    expect(guidedPathBadges(sheets, [], d)).toEqual([]);
  });

  it("gives Topic Master for the attempt that masters Hard", () => {
    const easy = history(["easy-1", 90], ["easy-2", 90], ["easy-3", 90]);
    const medium = history(["medium-1", 90], ["medium-2", 90], ["medium-3", 90]);
    const hard = history(["hard-1", 90], ["hard-2", 90], ["hard-3", 90]);
    const steps = [...easy, ...medium, ...hard].map((x, i) => ({ ...x, submittedAt: new Date(Date.UTC(2026, 11, 7, 10, i)).toISOString() }));
    expect(guidedPathBadges(sheets, steps.slice(0, 8), steps[8])).toEqual(["topic_master"]);
  });
});
