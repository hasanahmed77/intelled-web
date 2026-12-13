import { describe, expect, it } from "vitest";
import { stressProblems, stressTemplate } from "@/features/content/stress";
import { defineTemplate } from "@/features/content/template";
import { commonBase } from "@/features/content/test-fixtures";

describe("stressTemplate", () => {
  it("counts distinct questions per difficulty with no failures for a sound template", () => {
    const results = stressTemplate(commonBase, 40);
    expect(results.map((r) => r.difficulty)).toEqual(["easy", "medium", "hard"]);
    for (const r of results) {
      expect(r.errors).toBe(0);
      expect(r.distinct).toBeGreaterThan(5);
    }
    expect(stressProblems(commonBase.id, results)).toEqual([]);
  });

  it("reports failing seeds and too little variety", () => {
    const broken = defineTemplate({ ...commonBase, id: "test-broken", accept: () => false });
    const [easy] = stressTemplate(broken, 3);
    expect(easy).toMatchObject({ difficulty: "easy", distinct: 0, errors: 3 });
    expect(easy.firstError).toMatch(/^seed 1: /);
    const problems = stressProblems("test-broken", [easy]);
    expect(problems[0]).toMatch(/test-broken easy: 3 failing seed/);
    expect(problems[1]).toBe("test-broken easy: only 0 distinct question(s)");
  });
});
