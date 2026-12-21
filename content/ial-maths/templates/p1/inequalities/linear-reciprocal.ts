// IN1: linear and reciprocal inequalities (pattern catalogue: inequalities.md).
// Spec: 1E Linear and quadratic inequalities (1.7).
import { defineTemplate } from "@/features/content/template";
import type { InequalitySpec } from "@/features/marking/types";
import { Q, add, div, fracLatex, joinTerms, type Pattern } from "../../../lib/common";

type Rat = [number, number];
/**
 * linear: p(x + q) + r·x  sign  s·x + t, shown with or without the bracket.
 * reciprocal: k / (x − a)  sign  m, k, m > 0.
 */
type Params =
  | { kind: "linear"; p: number; q: number; s: number; t: number; op: "<" | ">" | "<=" | ">="; bracket: boolean }
  | { kind: "reciprocal"; k: number; a: number; m: number; op: "<" | ">" };

const OPL = { "<": "<", ">": ">", "<=": "\\le", ">=": "\\ge" } as const;
const FLIP = { "<": ">", ">": "<", "<=": ">=", ">=": "<=" } as const;
const rv = (r: Rat) => (r[1] === 1 ? `${r[0]}` : `${r[0]}/${r[1]}`);
const rl = (r: Rat) => fracLatex(r[0], r[1]);

/** x op bound, with the bound and the final op after dividing by (p − s). */
function linearSolution(v: Extract<Params, { kind: "linear" }>) {
  const coef = v.p - v.s; // (p − s)x op t − pq
  const rhs = v.t - v.p * v.q;
  const bound = coef === 0 ? Q(0) : div(Q(rhs), Q(coef));
  const op = coef < 0 ? FLIP[v.op] : v.op;
  return { coef, rhs, bound, op };
}

const pattern: Pattern<Params> = {
  pick(rng, difficulty) {
    const op = rng.pick(["<", ">", "<=", ">="] as const);
    if (difficulty === "easy") return { kind: "linear", p: rng.int(2, 9), q: 0, s: rng.int(-5, 9), t: rng.int(-20, 20), op, bracket: false };
    if (difficulty === "medium") return { kind: "linear", p: rng.pick([-4, -3, -2, 2, 3, 4, 5]), q: rng.pick([-5, -4, -3, -2, -1, 1, 2, 3, 4, 5]), s: rng.int(-6, 8), t: rng.int(-15, 15), op, bracket: true };
    return { kind: "reciprocal", k: rng.int(1, 12), a: rng.int(-4, 4), m: rng.int(1, 6), op: rng.pick(["<", ">"] as const) };
  },
  accept(v, difficulty) {
    if (v.kind === "reciprocal") return v.k % v.m !== 0 || v.a !== 0;
    const { coef, bound } = linearSolution(v);
    if (coef === 0 || bound[0] === 0 || bound[1] > 6) return false;
    // easy: one divide by a positive number; medium has a negative divisor about half the time
    if (difficulty === "easy") return coef > 1;
    return Math.abs(coef) > 1 && v.p !== v.s;
  },
  build(v) {
    if (v.kind === "linear") {
      const { coef, rhs, bound, op } = linearSolution(v);
      const lhs = v.bracket ? `${v.p}(${joinTerms([[1, "x"], [v.q, ""]])})` : `${v.p}x`;
      const right = joinTerms([[v.s, "x"], [v.t, ""]]);
      const spec: InequalitySpec = { type: "inequality", variable: "x", value: `x ${op} ${rv(bound)}` };
      const unflipped: InequalitySpec = { type: "inequality", variable: "x", value: `x ${FLIP[op]} ${rv(bound)}` };
      return {
        stem: "",
        parts: [
          {
            id: "a",
            label: "",
            stem: `Find the set of values of \\(x\\) for which\n\\(${lhs} ${OPL[v.op]} ${right}\\)`,
            boxes: [{ id: "x", label: "", answer: spec, commonErrors: coef < 0 ? [{ match: unflipped, feedback: "Dividing both sides by a negative number reverses the inequality sign." }] : [] }],
            rule: { kind: "all", marks: 2 },
            markScheme: [`2 marks for \\(x ${OPL[op]} ${rl(bound)}\\) (M1 collecting the \\(x\\) terms, A1 on the paper)`],
            explanation: `${v.bracket ? `Expand: \\(${joinTerms([[v.p, "x"], [v.p * v.q, ""]])} ${OPL[v.op]} ${right}\\). ` : ""}Collect the \\(x\\) terms on one side: \\(${coef}x ${OPL[v.op]} ${rhs}\\). Divide by \\(${coef}\\)${coef < 0 ? ", which reverses the sign because it is negative" : ""}: \\(x ${OPL[op]} ${rl(bound)}\\).`
          }
        ]
      };
    }
    // k/(x − a) < m ⇔ x < a or x > a + k/m;  k/(x − a) > m ⇔ a < x < a + k/m
    const edge = add(Q(v.a), div(Q(v.k), Q(v.m)));
    const aR = Q(v.a);
    const den = v.a === 0 ? "x" : `x ${v.a < 0 ? "+" : "-"} ${Math.abs(v.a)}`;
    const value = v.op === "<" ? `x < ${v.a} or x > ${rv(edge)}` : `${v.a} < x < ${rv(edge)}`;
    const regionL = v.op === "<" ? `x < ${v.a} \\text{ or } x > ${rl(edge)}` : `${v.a} < x < ${rl(edge)}`;
    const naive: InequalitySpec = { type: "inequality", variable: "x", value: v.op === "<" ? `x > ${rv(edge)}` : `x < ${rv(edge)}` };
    const P = v.a === 0 ? "x" : `(${den})`;
    const sq = v.a === 0 ? "x^{2}" : `(${den})^{2}`;
    const kP = `${v.k === 1 ? "" : v.k}${P}`;
    const mP = `${v.m === 1 ? "" : v.m}${P}`;
    return {
      stem: "",
      parts: [
        {
          id: "a",
          label: "",
          stem: `Find the set of values of \\(x\\) for which\n\\(\\frac{${v.k}}{${den}} ${v.op} ${v.m}\\), \\(x \\ne ${v.a}\\)`,
          boxes: [
            { id: "crit", label: "Critical values of \\(x\\):", answer: { type: "set", items: [{ type: "exact", value: rv(aR) }, { type: "exact", value: rv(edge) }] } },
            { id: "x", label: "Set of values:", answer: { type: "inequality", variable: "x", value }, commonErrors: [{ match: naive, feedback: `Multiplying by \\(${den}\\) can reverse the sign when it is negative. Multiply by \\(${sq}\\), which is positive, instead.` }] }
          ],
          rule: { kind: "final", final: "x", marks: 4, method: [{ box: "crit", marks: 2 }] },
          markScheme: [
            `M1 A1 (2 marks) for multiplying by \\(${sq}\\) and finding the critical values \\(x = ${v.a}\\) and \\(x = ${rl(edge)}\\)`,
            `M1 A1 (4 in all) for \\(${regionL}\\)`
          ],
          explanation: `Multiply both sides by \\(${sq}\\), which is positive: \\(${kP} ${v.op} ${v.m === 1 ? "" : v.m}${sq}\\), so \\(${v.m === 1 ? "" : v.m}${sq} - ${kP} ${v.op === "<" ? ">" : "<"} 0\\), i.e. \\(${P}(${mP} - ${v.k}) ${v.op === "<" ? ">" : "<"} 0\\). The critical values are \\(x = ${v.a}\\) and \\(x = ${rl(edge)}\\); this quadratic is ${v.op === "<" ? "positive outside" : "negative between"} them, so \\(${regionL}\\).`
        }
      ]
    };
  }
};

export default defineTemplate<Params>({
  id: "im1-inequalities-linear-reciprocal",
  subject: "ial-maths",
  paper: 1,
  topic: "inequalities",
  specRefs: ["1E"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "IN1: linear and reciprocal inequalities",
  ...pattern
});
