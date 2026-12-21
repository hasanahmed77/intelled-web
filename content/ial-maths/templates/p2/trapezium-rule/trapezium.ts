// TZ1 + TZ2 + TZ3: the trapezium rule from a table, a related integral, and over/under-estimates (pattern catalogue: trapezium-rule.md).
// Spec: 2L The trapezium rule.
import { defineTemplate } from "@/features/content/template";
import { renderValueTable } from "@/features/content/diagrams/table";
import type { ChoiceSpec } from "@/features/marking/types";
import { dp, type Pattern } from "../../../lib/common";

/**
 * easy: a table of 5 values (4 strips) given: h and the estimate to 3 d.p.; then ∫ k·f.
 * medium: 6 strips with h = 0.25 or 0.5: the estimate, then ∫ (f + c).
 * hard: two y values left blank: work them out (4 d.p.), the estimate, then over or under from the curve's shape.
 */
type Params = { fam: number; a: number; lo: number; h4: number; k: number; c: number };

const FAMS: Array<{ f: (x: number, a: number) => number; L: (a: number) => string }> = [
  { f: (x, a) => Math.sqrt(a + x * x * x), L: (a) => `\\sqrt{${a} + x^{3}}` },
  { f: (x, a) => 1 / (a + x * x), L: (a) => `\\frac{1}{${a} + x^{2}}` },
  { f: (x, a) => Math.sqrt(a * x + 1), L: (a) => `\\sqrt{${a === 1 ? "" : a}x + 1}` },
  { f: (x, a) => x / Math.sqrt(a + x), L: (a) => `\\frac{x}{\\sqrt{${a} + x}}` }
];

/** Sign of the second difference on [lo, hi] if it never changes (1 convex, −1 concave), else 0. */
function shape(f: (x: number) => number, lo: number, hi: number): number {
  let s = 0;
  for (let i = 0; i <= 40; i++) {
    const x = lo + ((hi - lo) * i) / 40, e = 1e-3;
    const d2 = f(x + e) - 2 * f(x) + f(x - e);
    const t = d2 > 1e-12 ? 1 : d2 < -1e-12 ? -1 : 0;
    if (t === 0 || (s && t !== s)) return 0;
    s = t;
  }
  return s;
}

const pattern: Pattern<Params> = {
  pick(rng) {
    return { fam: rng.int(0, FAMS.length - 1), a: rng.int(1, 9), lo: rng.int(0, 2), h4: rng.pick([1, 2]), k: rng.int(2, 5), c: rng.int(1, 6) };
  },
  accept(v, difficulty) {
    const fam = FAMS[v.fam];
    const strips = difficulty === "easy" ? 4 : 6, h = difficulty === "easy" ? v.h4 * 0.5 : v.h4 * 0.25;
    const ys = Array.from({ length: strips + 1 }, (_, i) => Number(fam.f(v.lo + i * h, v.a).toFixed(4)));
    const est = (h / 2) * (ys[0] + ys[strips] + 2 * ys.slice(1, strips).reduce((t, y) => t + y, 0));
    if (Math.abs((((est * 1000) % 1) + 1) % 1 - 0.5) < 0.05) return false; // not near a rounding edge
    if (difficulty !== "hard") return true;
    return shape((x) => fam.f(x, v.a), v.lo, v.lo + v.h4 * 0.25 * 6) !== 0;
  },
  build(v, difficulty) {
    const fam = FAMS[v.fam];
    const strips = difficulty === "easy" ? 4 : 6;
    const h = difficulty === "easy" ? v.h4 * 0.5 : v.h4 * 0.25;
    const xs = Array.from({ length: strips + 1 }, (_, i) => v.lo + i * h);
    const ys = xs.map((x) => Number(fam.f(x, v.a).toFixed(4)));
    const blanks = difficulty === "hard" ? [1, strips - 1] : [];
    const est = (h / 2) * (ys[0] + ys[strips] + 2 * ys.slice(1, strips).reduce((s, y) => s + y, 0));
    const fL = fam.L(v.a);
    const svg = renderValueTable({ rows: [{ label: "x", values: xs.map((x) => Number(x.toFixed(2))) }, { label: "y", values: ys.map((y, i) => (blanks.includes(i) ? null : y.toFixed(4))) }] });
    const hi = xs[strips];
    const inner = ys.slice(1, strips).map((y) => y.toFixed(4)).join(" + ");
    const estPart = {
      id: "a", label: "(a)",
      stem: `${blanks.length ? "Work out the missing values. Then e" : "E"}stimate \\(\\int_{${v.lo}}^{${hi}} ${fL}\\,dx\\) by the trapezium rule, with one strip between each pair of neighbouring table values. Round your answer to 3 decimal places.`,
      boxes: [
        ...blanks.map((i) => ({ id: `y${i}`, label: `\\(y\\) at \\(x = ${xs[i]}\\) (4 d.p.):`, answer: dp(ys[i], 4) })),
        { id: "h", label: "Strip width \\(h =\\)", answer: { type: "number" as const, value: h } },
        { id: "e", label: "Estimate:", answer: dp(est, 3) }
      ],
      rule: { kind: "final" as const, final: "e", marks: blanks.length ? 6 : 4, method: [...blanks.map((i) => ({ box: `y${i}`, marks: 1 })), { box: "h", marks: 1 }] },
      markScheme: [
        ...(blanks.length ? ["B1 B1 (1 mark each) for the missing \\(y\\) values"] : []),
        `B1 (1 mark) for \\(h = ${h}\\)`,
        `M1 (on the paper) for \\(\\frac{${h}}{2}\\{${ys[0].toFixed(4)} + ${ys[strips].toFixed(4)} + 2(\\ldots)\\}\\) with the right structure`,
        `A1 A1 (${blanks.length ? 6 : 4} in all) for \\(${dp(est, 3).value}\\)`
      ],
      explanation: `${blanks.length ? `First the missing values: ${blanks.map((i) => `\\(x = ${xs[i]}\\) gives \\(y = ${ys[i].toFixed(4)}\\)`).join(", ")}. ` : ""}There are ${strips} strips of width \\(h = ${h}\\). Estimate \\(= \\frac{${h}}{2}\\{${ys[0].toFixed(4)} + ${ys[strips].toFixed(4)} + 2(${inner})\\} = ${est.toFixed(5)}\\ldots \\approx ${dp(est, 3).value}\\).`
    };
    let partB;
    if (difficulty === "easy") {
      partB = {
        id: "b", label: "(b)",
        stem: `From your part (a) result, estimate \\(\\int_{${v.lo}}^{${hi}} ${v.k}${fL.startsWith("\\frac") ? `\\left(${fL}\\right)` : fL}\\,dx\\).`,
        boxes: [{ id: "e", label: "Estimate:", answer: dp(v.k * Number(est.toFixed(3)), 3) }],
        rule: { kind: "all" as const, marks: 1 },
        markScheme: [`B1 (1 mark) for \\(${v.k} \\times ${dp(est, 3).value} = ${dp(v.k * Number(est.toFixed(3)), 3).value}\\)`],
        explanation: `A constant factor comes out of the integral: \\(${v.k} \\times ${dp(est, 3).value} = ${dp(v.k * Number(est.toFixed(3)), 3).value}\\).`
      };
    } else if (difficulty === "medium") {
      const extra = v.c * (hi - v.lo);
      const ans = Number(est.toFixed(3)) + extra;
      partB = {
        id: "b", label: "(b)",
        stem: `From your part (a) result, estimate \\(\\int_{${v.lo}}^{${hi}} \\left(${fL} + ${v.c}\\right)dx\\).`,
        boxes: [{ id: "e", label: "Estimate:", answer: dp(ans, 3) }],
        rule: { kind: "all" as const, marks: 2 },
        markScheme: [`M1 A1 (2 marks) for \\(${dp(est, 3).value} + ${v.c} \\times ${Number((hi - v.lo).toFixed(2))} = ${dp(ans, 3).value}\\)`],
        explanation: `\\(\\int_{${v.lo}}^{${hi}} ${v.c}\\,dx = ${v.c} \\times ${Number((hi - v.lo).toFixed(2))} = ${Number(extra.toFixed(2))}\\), so the estimate is \\(${dp(est, 3).value} + ${Number(extra.toFixed(2))} = ${dp(ans, 3).value}\\).`
      };
    } else {
      const sh = shape((x) => fam.f(x, v.a), v.lo, hi);
      const over = sh > 0;
      const choice: ChoiceSpec = {
        type: "choice", fixedOrder: true,
        options: [
          { id: "over", text: "An overestimate: the curve bends upwards, so each trapezium's top lies above the curve" },
          { id: "under", text: "An underestimate: the curve bends downwards, so each trapezium's top lies below the curve" }
        ],
        answer: over ? "over" : "under"
      };
      partB = {
        id: "b", label: "(b)",
        stem: `On this interval the graph of \\(y = ${fL}\\) ${over ? "curves upwards (it is convex)" : "curves downwards (it is concave)"}. Is your answer to part (a) an overestimate or an underestimate?`,
        boxes: [{ id: "c", label: "Answer:", answer: choice }],
        rule: { kind: "all" as const, marks: 1 },
        markScheme: [`B1 (1 mark) for ${over ? "an overestimate" : "an underestimate"} with the reason`],
        explanation: `Each strip's straight top joins two points on the curve. ${over ? "Where the curve bends upwards the chord lies above it, so the trapeziums hold a little too much area: an overestimate." : "Where the curve bends downwards the chord lies below it, so the trapeziums miss a little area: an underestimate."}`
      };
    }
    return {
      stem: `Some points on the curve \\(y = ${fL}\\) are listed in the table, with \\(y\\) rounded to 4 decimal places.${blanks.length ? " Two of the \\(y\\) values are missing." : ""}`,
      diagram: { svg, alt: `Table of x and y values for y = ${fL} from x = ${v.lo} to x = ${hi} in steps of ${h}.` },
      parts: [estPart, partB]
    };
  }
};

export default defineTemplate<Params>({
  id: "im2-trapezium-rule",
  subject: "ial-maths",
  paper: 2,
  topic: "trapezium-rule",
  specRefs: ["2L"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "TZ1 + TZ2 + TZ3: trapezium rule, related integral, over or under",
  ...pattern
});
