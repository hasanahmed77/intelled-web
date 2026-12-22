import { describe, expect, it } from "vitest";
import { pointStatus } from "@/features/marking/answers/written";
import { CASES } from "../../scripts/lib/written-eval-cases";

/**
 * Rules-only check of the written-marking eval cases (no AI calls): the rules may leave a point
 * unsure for the second opinion, but must never rule out a point the examiner would award
 * (a reject catching a correct answer), nor award one the examiner wouldn't.
 */
describe("written eval cases agree with the rules", () => {
  it.each(CASES.map((c, i) => [i, c] as const))("case %i", (_, c) => {
    const statuses = Object.fromEntries(c.points.map((p) => [p.id, pointStatus(p, c.answer)]));
    for (const id of c.met) expect(c.points.map((p) => p.id), `unknown point ${id}`).toContain(id);
    const wronglyRejected = c.met.filter((id) => statuses[id] === "not-met");
    const wronglyAwarded = Object.entries(statuses).filter(([id, s]) => s === "met" && !c.met.includes(id)).map(([id]) => id);
    expect({ wronglyRejected, wronglyAwarded, answer: c.answer }).toEqual({ wronglyRejected: [], wronglyAwarded: [], answer: c.answer });
  });
});
