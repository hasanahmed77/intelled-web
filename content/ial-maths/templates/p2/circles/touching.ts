// CI3: values for which two circles touch (pattern catalogue: circles.md).
// Spec: 2C Circles.
import { defineTemplate } from "@/features/content/template";
import type { ExactSpec } from "@/features/marking/types";
import { Q, exactQ, type Pattern } from "../../../lib/common";

/**
 * easy: C₁ centre O radius r₁; C₂ centre (p, q) radius k touches C₁ externally: k = d − r₁.
 * medium: both values of k (externally and internally): d − r₁ and d + r₁.
 * hard: C₂ has centre (t, q) and radius r₂ and touches C₁ externally: t = ±√((r₁ + r₂)² − q²).
 */
type Params = { p: number; q: number; r1: number; r2: number };

const TRIPLES = [[3, 4, 5], [6, 8, 10], [5, 12, 13], [8, 6, 10], [4, 3, 5], [12, 5, 13], [9, 12, 15], [12, 9, 15], [8, 15, 17], [15, 8, 17]];
function surd(n: number): [number, number] { let k = 1, r = n; for (let f = 2; f * f <= r; f++) while (r % (f * f) === 0) { k *= f; r /= f * f; } return [k, r]; }

const pattern: Pattern<Params> = {
  pick(rng, difficulty) {
    const [x, y] = rng.pick(TRIPLES);
    if (difficulty === "hard") return { p: 0, q: rng.pick([-1, 1]) * rng.int(1, 6), r1: rng.int(2, 7), r2: rng.int(1, 6) };
    return { p: rng.pick([-1, 1]) * x, q: rng.pick([-1, 1]) * y, r1: rng.int(1, 4), r2: 0 };
  },
  accept(v, difficulty) {
    if (difficulty !== "hard") return true;
    const s = (v.r1 + v.r2) ** 2 - v.q * v.q;
    return s > 0 && v.r1 !== v.r2;
  },
  build(v, difficulty) {
    const C1 = `x^{2} + y^{2} = ${v.r1 * v.r1}`;
    if (difficulty !== "hard") {
      const d = Math.sqrt(v.p * v.p + v.q * v.q);
      const both = difficulty === "medium";
      const sqL = (c: number, x: string) => `(${x} ${c > 0 ? "-" : "+"} ${Math.abs(c)})^{2}`;
      return {
        stem: `The circle \\(C_{1}\\) has equation \\(${C1}\\). The circle \\(C_{2}\\) has equation \\(${sqL(v.p, "x")} + ${sqL(v.q, "y")} = k^{2}\\), where \\(k > 0\\).`,
        parts: [
          {
            id: "a",
            label: "",
            stem: both ? "Find every value of \\(k\\) for which \\(C_{1}\\) and \\(C_{2}\\) touch." : "Given that \\(C_{1}\\) and \\(C_{2}\\) touch, with each circle outside the other, find \\(k\\).",
            boxes: [
              { id: "d", label: "Distance between the centres:", answer: exactQ(Q(d)) },
              both
                ? { id: "k", label: "\\(k =\\)", answer: { type: "set" as const, items: [exactQ(Q(d - v.r1)), exactQ(Q(d + v.r1))] }, commonErrors: [{ match: { type: "set" as const, items: [exactQ(Q(d - v.r1))] }, feedback: "They can also touch with \\(C_{1}\\) inside \\(C_{2}\\): then \\(k - " + v.r1 + "\\) is the distance between the centres." }] }
                : { id: "k", label: "\\(k =\\)", answer: exactQ(Q(d - v.r1)), commonErrors: [{ match: exactQ(Q(d + v.r1)), feedback: "Touching externally: the radii add up to the distance between the centres." }] }
            ],
            rule: { kind: "final", final: "k", marks: both ? 4 : 3, method: [{ box: "d", marks: 1 }] },
            markScheme: [`M1 (1 mark) for the distance between the centres, \\(\\sqrt{${v.p}^{2} + ${v.q}^{2}} = ${d}\\)`.replace(/(-\d+)\^/g, "($1)^"), both ? `M1 A1 A1 (4 in all) for \\(k = ${d - v.r1}\\) (externally) and \\(k = ${d + v.r1}\\) (internally)` : `M1 A1 (3 in all) for \\(${v.r1} + k = ${d}\\), \\(k = ${d - v.r1}\\)`],
            explanation: `The centres are \\((0, 0)\\) and \\((${v.p}, ${v.q})\\), a distance \\(${d}\\) apart. Touching externally: \\(${v.r1} + k = ${d}\\), so \\(k = ${d - v.r1}\\).${both ? ` Touching internally (\\(C_{1}\\) inside \\(C_{2}\\)): \\(k - ${v.r1} = ${d}\\), so \\(k = ${d + v.r1}\\).` : ""}`
          }
        ]
      };
    }
    const s = (v.r1 + v.r2) ** 2 - v.q * v.q;
    const [k, r] = surd(s);
    const t: ExactSpec = { type: "exact", value: r === 1 ? `${k}` : `${k}*sqrt(${r})`, simplestSurd: true };
    const tn: ExactSpec = { type: "exact", value: r === 1 ? `${-k}` : `${-k}*sqrt(${r})`, simplestSurd: true };
    const tL = r === 1 ? `${k}` : `${k === 1 ? "" : k}\\sqrt{${r}}`;
    return {
      stem: `The circle \\(C_{1}\\) has equation \\(${C1}\\). The circle \\(C_{2}\\) has centre \\((t, ${v.q})\\) and radius \\(${v.r2}\\). \\(C_{1}\\) and \\(C_{2}\\) touch, each outside the other.`,
      parts: [
        {
          id: "a",
          label: "",
          stem: "Find the exact possible values of \\(t\\).",
          boxes: [{ id: "t", label: "\\(t =\\)", answer: { type: "set", items: [t, tn] }, commonErrors: [{ match: { type: "set", items: [t] }, feedback: "\\(t^{2} = " + s + "\\) has a negative root too." }] }],
          rule: { kind: "all", marks: 4 },
          markScheme: [`M1 (on the paper) for the distance between the centres equal to \\(${v.r1} + ${v.r2} = ${v.r1 + v.r2}\\)`, `M1 (on the paper) for \\(t^{2} + ${v.q * v.q} = ${(v.r1 + v.r2) ** 2}\\)`, `A1 A1 (4 marks) for \\(t = \\pm ${tL}\\)`],
          explanation: `Touching externally, the centres are \\(${v.r1} + ${v.r2} = ${v.r1 + v.r2}\\) apart: \\(t^{2} + ${v.q}^{2} = ${v.r1 + v.r2}^{2}\\), so \\(t^{2} = ${s}\\) and \\(t = \\pm ${tL}\\).`.replace(/(-\d+)\^/g, "($1)^")
        }
      ]
    };
  }
};

export default defineTemplate<Params>({
  id: "im2-circles-touching",
  subject: "ial-maths",
  paper: 2,
  topic: "circles",
  specRefs: ["2C"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "CI3: touching circles",
  ...pattern
});
