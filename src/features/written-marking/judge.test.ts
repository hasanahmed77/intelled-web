import { describe, expect, it, vi } from "vitest";
import { judgeUnsureBoxes, MAX_BOXES_PER_SUBMISSION, type JudgeDeps, type UnsureBox } from "@/features/written-marking/judge";
import { cacheKey, type Verdict } from "@/features/written-marking/second-opinion";

const point = (id: string) => ({ id, text: id, accept: [[id]] });
const box = (questionId: string, ids: string[]): UnsureBox => ({
  questionId,
  boxKey: "a/x",
  question: `question ${questionId}`,
  answer: `answer ${questionId}`,
  points: ids.map(point)
});

function deps(overrides: Partial<JudgeDeps> = {}): JudgeDeps & { written: Array<{ key: string; verdict: Verdict }> } {
  const written: Array<{ key: string; verdict: Verdict }> = [];
  return {
    model: "m",
    readCache: async () => new Map(),
    writeCache: async (rows) => void written.push(...rows),
    allowCall: async () => true,
    ask: async (req) => Object.fromEntries(req.points.map((p) => [p.id, { met: true, quote: "answer" }])),
    log: () => {},
    written,
    ...overrides
  };
}

describe("judgeUnsureBoxes", () => {
  it("does nothing for no boxes", async () => {
    const d = deps({ ask: vi.fn() });
    await expect(judgeUnsureBoxes([], d)).resolves.toEqual({});
    expect(d.ask).not.toHaveBeenCalled();
  });

  it("asks for each box and caches the verdicts", async () => {
    const d = deps();
    const result = await judgeUnsureBoxes([box("q1", ["p", "r"]), box("q2", ["p"])], d);
    expect(result).toEqual({
      q1: { "a/x": { p: { met: true, quote: "answer" }, r: { met: true, quote: "answer" } } },
      q2: { "a/x": { p: { met: true, quote: "answer" } } }
    });
    expect(d.written.map((w) => w.key)).toEqual([
      cacheKey("m", "question q1", point("p"), "answer q1"),
      cacheKey("m", "question q1", point("r"), "answer q1"),
      cacheKey("m", "question q2", point("p"), "answer q2")
    ]);
  });

  it("uses cached verdicts and asks only about the rest", async () => {
    const cachedKey = cacheKey("m", "question q1", point("p"), "answer q1");
    const ask = vi.fn(async () => ({ r: { met: false } }));
    const d = deps({ readCache: async () => new Map([[cachedKey, { met: false }]]), ask });
    const result = await judgeUnsureBoxes([box("q1", ["p", "r"])], d);
    expect(result).toEqual({ q1: { "a/x": { p: { met: false }, r: { met: false } } } });
    expect(ask).toHaveBeenCalledTimes(1);
    expect((ask.mock.calls[0] as unknown as [{ points: Array<{ id: string }> }])[0].points.map((p) => p.id)).toEqual(["r"]);
  });

  it("stops asking once the daily cap is reached", async () => {
    let calls = 0;
    const d = deps({ allowCall: async () => ++calls <= 1 });
    const result = await judgeUnsureBoxes([box("q1", ["p"]), box("q2", ["p"])], d);
    expect(Object.keys(result)).toEqual(["q1"]);
  });

  it("asks about at most MAX_BOXES_PER_SUBMISSION boxes", async () => {
    const ask = vi.fn(async () => ({}));
    const boxes = Array.from({ length: MAX_BOXES_PER_SUBMISSION + 3 }, (_, i) => box(`q${i}`, ["p"]));
    await judgeUnsureBoxes(boxes, deps({ ask }));
    expect(ask).toHaveBeenCalledTimes(MAX_BOXES_PER_SUBMISSION);
  });

  it("leaves points unjudged when OpenAI fails or the cache can't be reached, and never throws", async () => {
    const log = vi.fn();
    const d = deps({
      readCache: async () => {
        throw new Error("down");
      },
      writeCache: async () => {
        throw new Error("down");
      },
      ask: async (req) => {
        if (req.question === "question q1") throw new Error("timeout");
        return { p: { met: true, quote: "answer" } };
      },
      log
    });
    const result = await judgeUnsureBoxes([box("q1", ["p"]), box("q2", ["p"])], d);
    expect(result).toEqual({ q2: { "a/x": { p: { met: true, quote: "answer" } } } });
    expect(log.mock.calls.map((c) => c[0])).toEqual([
      "written marking: cache read failed",
      "written marking: second opinion failed",
      "written marking: cache write failed"
    ]);
  });

  it("logs to the console by default", async () => {
    const spy = vi.spyOn(console, "error").mockImplementation(() => {});
    await judgeUnsureBoxes([box("q1", ["p"])], { ...deps(), log: undefined, ask: async () => Promise.reject(new Error("x")) });
    expect(spy).toHaveBeenCalledWith("written marking: second opinion failed", expect.any(Error));
    spy.mockRestore();
  });
});
