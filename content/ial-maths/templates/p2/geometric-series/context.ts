// GS2 + GS3: geometric models (a fixed percentage change) and the least n (pattern catalogue: geometric-series.md).
// Spec: 2F Geometric sequences and series; 2H logarithms to solve aˣ = b.
import { defineTemplate } from "@/features/content/template";
import { dp, type Pattern } from "../../../lib/common";

/**
 * easy: a value growing by p% a year: the value in year n, then the first year it passes T (r > 1).
 * medium: a value falling by p% a year: the value in year n and the total over N years, then the first year it is below T.
 * hard: production rising by p% a year: the total over N years, then the first year the running total passes T.
 */
type Params = { a: number; pct: number; n: number; N: number; T: number; ctx: number };

const CTX = [
  { thing: "A company's yearly profit", unit: "thousand dollars" },
  { thing: "The yearly output of a mine", unit: "tonnes" },
  { thing: "A town's yearly water use", unit: "megalitres" }
];
const S = (a: number, r: number, n: number) => (a * (r ** n - 1)) / (r - 1);

const pattern: Pattern<Params> = {
  pick(rng, difficulty) {
    const a = rng.int(20, 90) * 10;
    const pct = difficulty === "medium" ? rng.pick([4, 5, 6, 8, 10, 12, 15]) : rng.pick([2, 3, 4, 5, 6, 8]);
    const n = rng.int(5, 12), N = rng.int(8, 20);
    const T = difficulty === "medium" ? Math.round(a * rng.int(20, 60) / 100) : difficulty === "easy" ? a * rng.int(2, 3) : Math.round(a * rng.int(15, 40));
    return { a, pct, n, N, T, ctx: rng.int(0, 2) };
  },
  accept(v, difficulty) {
    const r = difficulty === "medium" ? 1 - v.pct / 100 : 1 + v.pct / 100;
    // avoid boundary cases: the crossing value must not be within 0.5% of the threshold
    if (difficulty === "hard") {
      let n = 1;
      while (S(v.a, r, n) <= v.T && n < 200) n++;
      return n < 60 && Math.abs(S(v.a, r, n) - v.T) / v.T > 0.005 && Math.abs(S(v.a, r, n - 1) - v.T) / v.T > 0.005;
    }
    const n = 1 + Math.log(v.T / v.a) / Math.log(r);
    return n > 2 && n < 60 && Math.abs(n - Math.round(n)) > 0.05;
  },
  build(v, difficulty) {
    const c = CTX[v.ctx];
    const up = difficulty !== "medium";
    const r = up ? 1 + v.pct / 100 : 1 - v.pct / 100;
    const rS = `${r}`;
    const intro = `${c.thing} is modelled as a geometric sequence. In year 1 it is \\(${v.a}\\) ${c.unit}, and it ${up ? "rises" : "falls"} by \\(${v.pct}\\%\\) each year.`;
    const un = v.a * r ** (v.n - 1);
    const unBox = { id: "u", label: `Year ${v.n}:`, answer: dp(un, 1), commonErrors: [{ match: dp(v.a * r ** v.n, 1), feedback: "Year \\(n\\) is \\(ar^{n - 1}\\): year 1 has no change yet." }] };
    const unPart = {
      id: "a",
      label: "(a)",
      stem: `Find the value in year ${v.n}, to 1 decimal place.`,
      boxes: [unBox],
      rule: { kind: "all" as const, marks: 2 },
      markScheme: [`M1 A1 (2 marks) for \\(${v.a} \\times ${rS}^{${v.n - 1}} = ${dp(un, 1).value}\\)`],
      explanation: `The common ratio is \\(${rS}\\). Year ${v.n}: \\(ar^{${v.n - 1}} = ${v.a} \\times ${rS}^{${v.n - 1}} = ${dp(un, 1).value}\\) ${c.unit}.`
    };
    if (difficulty === "hard") {
      const tot = S(v.a, r, v.N);
      let n = 1;
      while (S(v.a, r, n) <= v.T) n++;
      return {
        stem: intro,
        parts: [
          {
            id: "a",
            label: "(a)",
            stem: `Find the total over the first ${v.N} years, to 1 decimal place.`,
            boxes: [{ id: "s", label: "Total:", answer: dp(tot, 1) }],
            rule: { kind: "all", marks: 2 },
            markScheme: [`M1 A1 (2 marks) for \\(\\frac{${v.a}(${rS}^{${v.N}} - 1)}{${rS} - 1} = ${dp(tot, 1).value}\\)`],
            explanation: `\\(S_{${v.N}} = \\frac{a(r^{${v.N}} - 1)}{r - 1} = \\frac{${v.a}(${rS}^{${v.N}} - 1)}{${(r - 1).toFixed(2)}} = ${dp(tot, 1).value}\\).`
          },
          {
            id: "b",
            label: "(b)",
            stem: `Find the first year at the end of which the running total is more than \\(${v.T}\\) ${c.unit}.`,
            boxes: [{ id: "n", label: "Year:", answer: { type: "number", value: n }, commonErrors: [{ match: { type: "number", value: n - 1 }, feedback: "Round up: after that year the total hasn't reached the target yet." }] }],
            rule: { kind: "all", marks: 4 },
            markScheme: [`M1 (on the paper) for \\(\\frac{${v.a}(${rS}^{n} - 1)}{${(r - 1).toFixed(2)}} > ${v.T}\\)`, `M1 (on the paper) for \\(${rS}^{n} > ${(1 + (v.T * (r - 1)) / v.a).toFixed(4)}\\) and taking logs`, `A1 (on the paper) for \\(n > ${(Math.log(1 + (v.T * (r - 1)) / v.a) / Math.log(r)).toFixed(2)}\\)`, `A1 (4 marks) for year ${n}`],
            explanation: `\\(\\frac{${v.a}(${rS}^{n} - 1)}{${(r - 1).toFixed(2)}} > ${v.T}\\) gives \\(${rS}^{n} > ${(1 + (v.T * (r - 1)) / v.a).toFixed(4)}\\), so \\(n > \\frac{\\log ${(1 + (v.T * (r - 1)) / v.a).toFixed(4)}}{\\log ${rS}} = ${(Math.log(1 + (v.T * (r - 1)) / v.a) / Math.log(r)).toFixed(2)}\\). The first whole year is ${n}.`
          }
        ]
      };
    }
    const nT = Math.floor(1 + Math.log(v.T / v.a) / Math.log(r)) + 1;
    const bound = 1 + Math.log(v.T / v.a) / Math.log(r);
    const parts = [unPart];
    if (difficulty === "medium") {
      const tot = (v.a * (1 - r ** v.N)) / (1 - r);
      parts.push({
        id: "b",
        label: "(b)",
        stem: `Find the total over the first ${v.N} years, to 1 decimal place.`,
        boxes: [{ id: "s", label: "Total:", answer: dp(tot, 1), commonErrors: [] }],
        rule: { kind: "all", marks: 2 },
        markScheme: [`M1 A1 (2 marks) for \\(\\frac{${v.a}(1 - ${rS}^{${v.N}})}{1 - ${rS}} = ${dp(tot, 1).value}\\)`],
        explanation: `\\(S_{${v.N}} = \\frac{a(1 - r^{${v.N}})}{1 - r} = \\frac{${v.a}(1 - ${rS}^{${v.N}})}{${(1 - r).toFixed(2)}} = ${dp(tot, 1).value}\\).`
      });
    }
    parts.push({
      id: difficulty === "medium" ? "c" : "b",
      label: difficulty === "medium" ? "(c)" : "(b)",
      stem: `Find the first year in which the value is ${up ? "more" : "less"} than \\(${v.T}\\) ${c.unit}.`,
      boxes: [{ id: "n", label: "Year:", answer: { type: "number", value: nT } as never, commonErrors: [{ match: { type: "number", value: nT - 1 } as never, feedback: "Check the year before: its value hasn't crossed the threshold yet." }] }],
      rule: { kind: "all", marks: 3 },
      markScheme: [`M1 (on the paper) for \\(${v.a} \\times ${rS}^{n - 1} ${up ? ">" : "<"} ${v.T}\\)`, `M1 (on the paper) for taking logs${up ? "" : " (dividing by \\(\\log " + rS + " < 0\\) reverses the inequality)"}`, `A1 (3 marks) for year ${nT}`],
      explanation: `\\(${rS}^{n - 1} ${up ? ">" : "<"} \\frac{${v.T}}{${v.a}}\\), so \\(n - 1 > \\frac{\\log(${v.T}/${v.a})}{\\log ${rS}} = ${(bound - 1).toFixed(2)}\\)${up ? "" : " (the inequality flips because \\(\\log " + rS + "\\) is negative)"}. So \\(n > ${bound.toFixed(2)}\\): year ${nT}.`
    });
    return { stem: intro, parts };
  }
};

export default defineTemplate<Params>({
  id: "im2-geometric-context",
  subject: "ial-maths",
  paper: 2,
  topic: "geometric-series",
  specRefs: ["2F"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "GS2 + GS3: percentage-change models and the least n",
  ...pattern
});
