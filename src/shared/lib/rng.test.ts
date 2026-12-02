import { describe, expect, it } from "vitest";
import { createRng } from "@/shared/lib/rng";

describe("createRng", () => {
  it("gives the same sequence for the same seed", () => {
    const a = createRng(42);
    const b = createRng(42);
    expect(Array.from({ length: 5 }, () => a.next())).toEqual(Array.from({ length: 5 }, () => b.next()));
  });

  it("gives different sequences for different seeds", () => {
    expect(createRng(1).next()).not.toBe(createRng(2).next());
  });

  it("keeps values in range", () => {
    const rng = createRng(7);
    for (let i = 0; i < 1000; i += 1) {
      const f = rng.next();
      expect(f).toBeGreaterThanOrEqual(0);
      expect(f).toBeLessThan(1);
      const n = rng.int(-3, 3);
      expect(n).toBeGreaterThanOrEqual(-3);
      expect(n).toBeLessThanOrEqual(3);
      expect(Number.isInteger(n)).toBe(true);
    }
  });

  it("covers the whole integer range", () => {
    const rng = createRng(9);
    const seen = new Set(Array.from({ length: 200 }, () => rng.int(1, 6)));
    expect([...seen].sort()).toEqual([1, 2, 3, 4, 5, 6]);
  });

  it("picks, shuffles and flips", () => {
    const rng = createRng(3);
    expect(["a", "b", "c"]).toContain(rng.pick(["a", "b", "c"]));
    const shuffled = rng.shuffle([1, 2, 3, 4, 5]);
    expect([...shuffled].sort()).toEqual([1, 2, 3, 4, 5]);
    expect(typeof rng.bool()).toBe("boolean");
    expect(rng.bool(0)).toBe(false);
    expect(rng.bool(1)).toBe(true);
  });

  it("rejects bad arguments", () => {
    const rng = createRng(1);
    expect(() => rng.int(3, 1)).toThrow();
    expect(() => rng.int(0.5, 2)).toThrow();
    expect(() => rng.pick([])).toThrow();
  });
});
